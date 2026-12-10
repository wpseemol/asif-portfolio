"use client";

import type { RefObject } from "react";
import MagneticButton from "@/components/MagneticButton";
import DemoEditorSwitch, {
  type DemoTab,
} from "@/components/demos/DemoEditorSwitch";
import UndoRedoButtons from "@/components/demos/UndoRedoButtons";

type Props = {
  switcher?: { tab: DemoTab; onChange: (id: DemoTab) => void };
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  fileRef: RefObject<HTMLInputElement | null>;
  onUploadClick: () => void;
  onRemoveBg: () => void;
  hasImage: boolean;
  tool: string;
  cropActive: boolean;
  onCancelCrop: () => void;
  onApplyCrop: () => void;
  applyCropDisabled: boolean;
  onDownload: () => void;
  onFileChange: (file: File | undefined) => void;
};

export default function PsTopBar({
  switcher,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  fileRef,
  onUploadClick,
  onRemoveBg,
  hasImage,
  tool,
  cropActive,
  onCancelCrop,
  onApplyCrop,
  applyCropDisabled,
  onDownload,
  onFileChange,
}: Props) {
  return (
  <>
      <div className="demo-topbar flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-3 py-2.5 md:px-4">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-sm bg-[#31a8ff]/20 font-[family-name:var(--font-display)] text-sm text-[#31a8ff]">
            Ps
          </span>
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.22em] text-[#31a8ff]">
              Photoshop demo
            </p>
            <p className="truncate text-sm text-white/70">
              Space move · Ctrl zoom in · Alt zoom out
            </p>
          </div>
          {switcher ? (
            <DemoEditorSwitch
              tab={switcher.tab}
              onChange={switcher.onChange}
              accent="#31a8ff"
            />
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <UndoRedoButtons
            accent="#31a8ff"
            canUndo={canUndo}
            canRedo={canRedo}
            onUndo={onUndo}
            onRedo={onRedo}
          />
          <MagneticButton
            onClick={onUploadClick}
            variant="fill"
            className="px-3 py-2 text-xs font-medium tracking-wide"
          >
            Upload
          </MagneticButton>
          <MagneticButton
            onClick={onRemoveBg}
            disabled={!hasImage}
            variant="stroke"
            className="px-3 py-2 text-xs tracking-wide"
          >
            Remove BG
          </MagneticButton>
          {tool === "crop" && cropActive ? (
            <div className="flex items-center overflow-hidden rounded-sm border border-white/15">
              <button
                type="button"
                title="Cancel crop (Esc)"
                aria-label="Cancel crop"
                onClick={onCancelCrop}
                className="flex size-8 items-center justify-center text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden>
                  <path
                    d="M4 4l8 8M12 4 4 12"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
              <button
                type="button"
                title="Confirm crop (Enter)"
                aria-label="Confirm crop"
                onClick={onApplyCrop}
                className="flex size-8 items-center justify-center border-l border-white/15 text-[#31a8ff] transition hover:bg-[#31a8ff]/15"
              >
                <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden>
                  <path
                    d="M3.5 8.2 6.6 11.2 12.5 4.8"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          ) : (
            <MagneticButton
              onClick={onApplyCrop}
              disabled={applyCropDisabled}
              variant="stroke"
              className="px-3 py-2 text-xs tracking-wide"
            >
              Apply crop
            </MagneticButton>
          )}
          <MagneticButton
            onClick={onDownload}
            disabled={!hasImage}
            variant="stroke"
            className="px-3 py-2 text-xs tracking-wide"
          >
            Download
          </MagneticButton>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            onFileChange(file);
          }}
        />
      </div>
    </>
  );
}