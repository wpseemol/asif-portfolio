"use client";

import type { CropHandle, CropRect } from "./psTypes";
import { CROP_HANDLE_LAYOUT, HANDLE_CURSOR_CSS } from "./psTypes";

type Props = {
  crop: CropRect;
  onHandlePointerDown: (
    handle: CropHandle,
    e: React.PointerEvent<HTMLButtonElement>,
  ) => void;
  onHandlePointerMove: (e: React.PointerEvent<HTMLButtonElement>) => void;
  onHandlePointerUp: () => void;
  isActiveResize: (handle: CropHandle) => boolean;
};

export default function PsCropHandles({
  crop,
  onHandlePointerDown,
  onHandlePointerMove,
  onHandlePointerUp,
  isActiveResize,
}: Props) {
  return (
    <div
      className="pointer-events-none absolute z-20"
      style={{
        left: crop.x,
        top: crop.y,
        width: Math.max(1, crop.w),
        height: Math.max(1, crop.h),
      }}
    >
      {CROP_HANDLE_LAYOUT.map((h) => (
        <button
          key={h.id}
          type="button"
          aria-label={`Resize crop ${h.id}`}
          title={`Resize ${h.id}`}
          className="pointer-events-auto absolute z-30 size-6 border-2 border-[#31a8ff] bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.45)] hover:brightness-110"
          style={{
            left: h.left,
            top: h.top,
            transform: h.transform,
            cursor: HANDLE_CURSOR_CSS[h.id],
            touchAction: "none",
          }}
          onPointerDown={(e) => onHandlePointerDown(h.id, e)}
          onPointerMove={(e) => {
            if (!isActiveResize(h.id)) return;
            onHandlePointerMove(e);
          }}
          onPointerUp={onHandlePointerUp}
          onPointerCancel={onHandlePointerUp}
        />
      ))}
    </div>
  );
}