import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { readDemoStorage, writeDemoStorage } from "@/lib/demo-storage";

export type AiLayout = "badge" | "horizontal" | "stacked";

export type AiArt = {
  text: string;
  tagline: string;
  icon: string;
  color: string;
  layout: AiLayout;
  showIcon: boolean;
  showText: boolean;
  objectOffset: { x: number; y: number };
};

export type AiView = {
  zoom: number;
  pan: { x: number; y: number };
};

export type AiDocument = {
  id: string;
  title: string;
  minimized: boolean;
  present: AiArt;
  past: AiArt[];
  future: AiArt[];
  view: AiView;
};

export type IllustratorState = {
  docs: AiDocument[];
  activeId: string;
  tool: string;
  editingField: "text" | "tagline" | null;
};

export const AI_INITIAL: AiArt = {
  text: "ASIF",
  tagline: "CREATIVE",
  icon: "spark",
  color: "#5eead4",
  layout: "badge",
  showIcon: true,
  showText: true,
  objectOffset: { x: 0, y: 0 },
};

const VIEW_INITIAL: AiView = { zoom: 1, pan: { x: 0, y: 0 } };
const STORAGE_KEY = "illustrator-redux-v2";
const MAX_HISTORY = 30;
const MAX_DOCS = 6;

function cloneArt(art: AiArt): AiArt {
  return JSON.parse(JSON.stringify(art)) as AiArt;
}

let docSeq = 1;

function makeDoc(
  partial?: Partial<AiDocument> & { present?: AiArt },
): AiDocument {
  // Prefer caller-provided ids; sequential ids only when opening docs (event path)
  const id = partial?.id ?? `ai-${docSeq++}`;
  return {
    id,
    title: partial?.title ?? "Untitled-1",
    minimized: partial?.minimized ?? false,
    present: cloneArt(partial?.present ?? AI_INITIAL),
    past: partial?.past ?? [],
    future: partial?.future ?? [],
    view: partial?.view ? { ...partial.view } : { ...VIEW_INITIAL },
  };
}

function active(state: IllustratorState): AiDocument {
  return (
    state.docs.find((d) => d.id === state.activeId) ??
    state.docs[0] ??
    makeDoc()
  );
}

function loadStored(): Partial<IllustratorState> | null {
  return readDemoStorage<Partial<IllustratorState>>(STORAGE_KEY);
}

function persist(state: IllustratorState) {
  writeDemoStorage(STORAGE_KEY, {
    docs: state.docs.map((d) => ({
      ...d,
      past: d.past.slice(-MAX_HISTORY),
      future: d.future.slice(-MAX_HISTORY),
    })),
    activeId: state.activeId,
    tool: state.tool,
  });
}

function defaultState(): IllustratorState {
  const doc = makeDoc({ id: "ai-logo-1", title: "Logo-1" });
  return {
    docs: [doc],
    activeId: doc.id,
    tool: "select",
    editingField: null,
  };
}

/** Pure default for SSR / first paint — hydrate from storage after mount. */
function bootstrap(): IllustratorState {
  return defaultState();
}

export function hydrateIllustratorFromStorage(): IllustratorState | null {
  if (typeof window === "undefined") return null;
  const saved = loadStored();
  if (saved?.docs && Array.isArray(saved.docs) && saved.docs.length > 0) {
    return {
      docs: saved.docs.slice(0, MAX_DOCS),
      activeId: saved.activeId || saved.docs[0].id,
      tool: saved.tool ?? "select",
      editingField: null,
    };
  }
  const legacy = readDemoStorage<{
    present?: AiArt;
    past?: AiArt[];
    future?: AiArt[];
    tool?: string;
  }>("illustrator-redux-v1");
  if (legacy?.present) {
    const doc = makeDoc({
      id: "ai-logo-1",
      title: "Logo-1",
      present: legacy.present,
      past: legacy.past ?? [],
      future: legacy.future ?? [],
    });
    return {
      docs: [doc],
      activeId: doc.id,
      tool: legacy.tool ?? "select",
      editingField: null,
    };
  }
  return null;
}

const initialState: IllustratorState = bootstrap();

const illustratorSlice = createSlice({
  name: "illustrator",
  initialState,
  reducers: {
    hydrateFromStorage(state) {
      const next = hydrateIllustratorFromStorage();
      if (!next) return;
      state.docs = next.docs;
      state.activeId = next.activeId;
      state.tool = next.tool;
      state.editingField = null;
    },
    setTool(state, action: PayloadAction<string>) {
      state.tool = action.payload;
      if (action.payload === "type") state.editingField = "text";
      else state.editingField = null;
      persist(state);
    },
    setEditingField(
      state,
      action: PayloadAction<"text" | "tagline" | null>,
    ) {
      state.editingField = action.payload;
      if (action.payload) state.tool = "type";
    },
    openDocument(
      state,
      action: PayloadAction<
        { title?: string; art?: Partial<AiArt>; blank?: boolean } | undefined
      >,
    ) {
      if (state.docs.length >= MAX_DOCS) return;
      const count = state.docs.length + 1;
      const blank = Boolean(action.payload?.blank);
      const art = blank
        ? {
            ...AI_INITIAL,
            text: "",
            tagline: "",
            showIcon: false,
            showText: true,
            icon: "mark",
            objectOffset: { x: 0, y: 0 },
            ...(action.payload?.art ?? {}),
          }
        : { ...AI_INITIAL, ...(action.payload?.art ?? {}) };
      const doc = makeDoc({
        title: action.payload?.title ?? (blank ? `Untitled-${count}` : `Logo-${count}`),
        present: art,
      });
      state.docs.forEach((d) => {
        d.minimized = false;
      });
      state.docs.push(doc);
      state.activeId = doc.id;
      persist(state);
    },
    selectDocument(state, action: PayloadAction<string>) {
      const doc = state.docs.find((d) => d.id === action.payload);
      if (!doc) return;
      doc.minimized = false;
      state.activeId = doc.id;
      persist(state);
    },
    minimizeDocument(state, action: PayloadAction<string>) {
      const doc = state.docs.find((d) => d.id === action.payload);
      if (!doc) return;
      doc.minimized = true;
      if (state.activeId === doc.id) {
        const next = state.docs.find((d) => !d.minimized && d.id !== doc.id);
        if (next) state.activeId = next.id;
      }
      persist(state);
    },
    restoreDocument(state, action: PayloadAction<string>) {
      const doc = state.docs.find((d) => d.id === action.payload);
      if (!doc) return;
      doc.minimized = false;
      state.activeId = doc.id;
      persist(state);
    },
    closeDocument(state, action: PayloadAction<string>) {
      if (state.docs.length <= 1) return;
      const idx = state.docs.findIndex((d) => d.id === action.payload);
      if (idx < 0) return;
      state.docs.splice(idx, 1);
      if (state.activeId === action.payload) {
        const fallback =
          state.docs.find((d) => !d.minimized) ?? state.docs[0];
        state.activeId = fallback.id;
        fallback.minimized = false;
      }
      persist(state);
    },
    commitArt(state, action: PayloadAction<Partial<AiArt>>) {
      const doc = active(state);
      const prev = cloneArt(doc.present);
      const next = { ...doc.present, ...action.payload };
      try {
        if (JSON.stringify(next) === JSON.stringify(prev)) return;
      } catch {
        /* continue */
      }
      doc.past.push(prev);
      if (doc.past.length > MAX_HISTORY) doc.past.shift();
      doc.present = next;
      doc.future = [];
      if (action.payload.text) {
        doc.title = next.text.slice(0, 12) || doc.title;
      }
      persist(state);
    },
    patchArt(state, action: PayloadAction<Partial<AiArt>>) {
      const doc = active(state);
      doc.present = { ...doc.present, ...action.payload };
    },
    checkpoint(state) {
      const doc = active(state);
      doc.past.push(cloneArt(doc.present));
      if (doc.past.length > MAX_HISTORY) doc.past.shift();
      doc.future = [];
      persist(state);
    },
    finishDrag(state) {
      persist(state);
    },
    undo(state) {
      const doc = active(state);
      if (doc.past.length === 0) return;
      const previous = doc.past.pop()!;
      doc.future.unshift(cloneArt(doc.present));
      if (doc.future.length > MAX_HISTORY) doc.future.pop();
      doc.present = previous;
      persist(state);
    },
    redo(state) {
      const doc = active(state);
      if (doc.future.length === 0) return;
      const next = doc.future.shift()!;
      doc.past.push(cloneArt(doc.present));
      if (doc.past.length > MAX_HISTORY) doc.past.shift();
      doc.present = next;
      persist(state);
    },
    setZoom(state, action: PayloadAction<number>) {
      active(state).view.zoom = Math.min(8, Math.max(0.25, action.payload));
    },
    setPan(state, action: PayloadAction<{ x: number; y: number }>) {
      active(state).view.pan = action.payload;
    },
    zoomByStep(state, action: PayloadAction<1 | -1>) {
      const doc = active(state);
      const factor = action.payload > 0 ? 1.2 : 1 / 1.2;
      doc.view.zoom = Math.min(8, Math.max(0.25, doc.view.zoom * factor));
      doc.view.pan = { x: 0, y: 0 };
    },
    fitView(state) {
      const doc = active(state);
      doc.view.zoom = 1;
      doc.view.pan = { x: 0, y: 0 };
      doc.past.push(cloneArt(doc.present));
      if (doc.past.length > MAX_HISTORY) doc.past.shift();
      doc.present.objectOffset = { x: 0, y: 0 };
      doc.future = [];
      persist(state);
    },
    centerView(state) {
      const doc = active(state);
      doc.view.pan = { x: 0, y: 0 };
      doc.past.push(cloneArt(doc.present));
      if (doc.past.length > MAX_HISTORY) doc.past.shift();
      doc.present.objectOffset = { x: 0, y: 0 };
      doc.future = [];
      persist(state);
    },
    resetArt(state) {
      const doc = active(state);
      doc.past = [];
      doc.future = [];
      doc.present = cloneArt(AI_INITIAL);
      doc.view = { ...VIEW_INITIAL };
      persist(state);
    },
  },
});

export const {
  hydrateFromStorage,
  setTool,
  setEditingField,
  openDocument,
  selectDocument,
  minimizeDocument,
  restoreDocument,
  closeDocument,
  commitArt,
  patchArt,
  checkpoint,
  finishDrag,
  undo,
  redo,
  setZoom,
  setPan,
  zoomByStep,
  fitView,
  centerView,
  resetArt,
} = illustratorSlice.actions;

export default illustratorSlice.reducer;

/** Selectors */
export const selectActiveDoc = (s: { illustrator: IllustratorState }) =>
  s.illustrator.docs.find((d) => d.id === s.illustrator.activeId) ??
  s.illustrator.docs[0];

export const selectPresent = (s: { illustrator: IllustratorState }) =>
  selectActiveDoc(s)?.present ?? AI_INITIAL;

export const selectView = (s: { illustrator: IllustratorState }) =>
  selectActiveDoc(s)?.view ?? VIEW_INITIAL;

export const selectCanUndo = (s: { illustrator: IllustratorState }) =>
  (selectActiveDoc(s)?.past.length ?? 0) > 0;

export const selectCanRedo = (s: { illustrator: IllustratorState }) =>
  (selectActiveDoc(s)?.future.length ?? 0) > 0;

export const selectActiveMinimized = (s: { illustrator: IllustratorState }) => {
  const doc = selectActiveDoc(s);
  return Boolean(doc?.minimized) || s.illustrator.docs.every((d) => d.minimized);
};
