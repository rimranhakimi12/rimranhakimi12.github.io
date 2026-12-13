import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { flushSync } from 'react-dom';

export type LightboxImage = { thumb: string; full: string; alt: string; caption?: string };

const FOCUSABLE = 'button:not([disabled]), a[href]';
const MAX_ZOOM = 4;

/** Scale plus top-left offset (transform-origin 0 0) of the zoomed image. */
type View = { s: number; x: number; y: number };
const IDENTITY: View = { s: 1, x: 0, y: 0 };
type Point = { x: number; y: number };

/** Midpoint and spread of the first two touches, for pinch zoom. */
function pinchOf(pointers: Map<number, Point>): { mid: Point; dist: number } {
  const [a, b] = [...pointers.values()];
  return { mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, dist: Math.hypot(a.x - b.x, a.y - b.y) };
}

/** Zoom to scale `s`, keeping point (px, py) of a w×h frame fixed, and keep the image covering the frame. */
function zoomAt(v: View, s: number, px: number, py: number, w: number, h: number): View {
  return zoomMove(v, s, { x: px, y: py }, { x: px, y: py }, w, h);
}
/** Zoom to scale `s` and carry the image point under `from` to `to` (a pinch whose fingers also slide). */
function zoomMove(v: View, s: number, from: Point, to: Point, w: number, h: number): View {
  const scale = Math.min(MAX_ZOOM, Math.max(1, s));
  const x = to.x - ((from.x - v.x) / v.s) * scale;
  const y = to.y - ((from.y - v.y) / v.s) * scale;
  return clamp({ s: scale, x, y }, w, h);
}
function clamp(v: View, w: number, h: number): View {
  return { s: v.s, x: Math.min(0, Math.max(w - w * v.s, v.x)), y: Math.min(0, Math.max(h - h * v.s, v.y)) };
}

export default function Lightbox({ images }: { images: LightboxImage[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<Point | null>(null);
  // Pointers currently down on the frame; two of them make a pinch.
  const pointersRef = useRef(new Map<number, Point>());
  const [dragging, setDragging] = useState(false);
  const [index, setIndex] = useState(0);
  const [view, setView] = useState<View>(IDENTITY);
  const current = images[index];

  const open = (i: number, opener: HTMLButtonElement) => {
    openerRef.current = opener;
    // Commit the new index before showing, or the dialog flashes the last-viewed image.
    flushSync(() => {
      setIndex(i);
      setView(IDENTITY);
    });
    dialogRef.current?.showModal();
    closeRef.current?.focus();
  };
  const close = () => dialogRef.current?.close();
  const go = (delta: 1 | -1) => {
    setIndex((i) => Math.min(images.length - 1, Math.max(0, i + delta)));
    setView(IDENTITY);
  };
  /** Zoom by a factor around a frame point (defaults to the centre). */
  const zoomBy = (factor: number, px?: number, py?: number) => {
    const frame = frameRef.current;
    if (!frame) return;
    const { width: w, height: h } = frame.getBoundingClientRect();
    setView((v) => zoomAt(v, v.s * factor, px ?? w / 2, py ?? h / 2, w, h));
  };

  // Wheel zoom needs a non-passive listener so it can cancel the scroll.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = frame.getBoundingClientRect();
      setView((v) => zoomAt(v, v.s * Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top, r.width, r.height));
    };
    frame.addEventListener('wheel', onWheel, { passive: false });
    return () => frame.removeEventListener('wheel', onWheel);
  }, []);

  // One pointer pans a zoomed image; two pinch to zoom (the frame is touch-none, so the
  // browser's own pinch never reaches the page).
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const pointers = pointersRef.current;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    // Captured even when not panning, so its pointerup always clears it from the map.
    e.currentTarget.setPointerCapture(e.pointerId);
    if (pointers.size === 1 && view.s === 1) return;
    dragRef.current = pointers.size === 1 ? { x: e.clientX, y: e.clientY } : null;
    setDragging(true);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const pointers = pointersRef.current;
    const prev = pointers.get(e.pointerId);
    if (!prev) return;
    const r = e.currentTarget.getBoundingClientRect();
    if (pointers.size >= 2) {
      const before = pinchOf(pointers);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const after = pinchOf(pointers);
      if (!before.dist) return;
      const from = { x: before.mid.x - r.left, y: before.mid.y - r.top };
      const to = { x: after.mid.x - r.left, y: after.mid.y - r.top };
      setView((v) => zoomMove(v, (v.s * after.dist) / before.dist, from, to, r.width, r.height));
      return;
    }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const start = dragRef.current;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    dragRef.current = { x: e.clientX, y: e.clientY };
    setView((v) => clamp({ s: v.s, x: v.x + dx, y: v.y + dy }, r.width, r.height));
  };
  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    const pointers = pointersRef.current;
    pointers.delete(e.pointerId);
    // Lifting one finger of a pinch carries on as a pan from the finger still down.
    const [rest] = pointers.values();
    dragRef.current = rest ?? null;
    if (!rest) setDragging(false);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === '+' || e.key === '=') zoomBy(1.25);
    else if (e.key === '-') zoomBy(0.8);
    else if (e.key === '0') setView(IDENTITY);
    else if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'Tab') {
      // Keep focus cycling inside the dialog.
      const items = [...(dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])];
      if (!items.length) return;
      const pos = items.indexOf(document.activeElement as HTMLElement);
      const nextPos = e.shiftKey ? (pos <= 0 ? items.length - 1 : pos - 1) : pos === items.length - 1 ? 0 : pos + 1;
      e.preventDefault();
      items[nextPos].focus();
    }
  };

  // aria-disabled (not disabled) so a focused button keeps focus at the first/last image.
  const navClass =
    'grid h-11 w-11 place-items-center rounded-full border border-white/30 text-white transition-colors hover:bg-white/10 aria-disabled:cursor-not-allowed aria-disabled:opacity-30';

  return (
    <>
      {/* Thumbnails as prints on cream mats, alternately tilted, captions handwritten. */}
      <ul className="grid grid-cols-2 gap-6 md:grid-cols-3 md:gap-8">
        {images.map((img, i) => (
          <li key={img.full} className={i % 2 ? 'rotate-1 md:translate-y-2' : '-rotate-1'}>
            <button
              type="button"
              onClick={(e) => open(i, e.currentTarget)}
              className="group block w-full bg-postcard p-2 pb-1.5 shadow-[0_14px_26px_-14px_rgb(55_53_62/0.45)] ring-1 ring-ink/5"
            >
              <span className="block overflow-hidden">
                <img
                  src={img.thumb}
                  alt={img.alt}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
                />
              </span>
              {img.caption && <span className="block pt-1 text-center font-hand text-[1.375rem] leading-tight text-slate">{img.caption}</span>}
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialogRef}
        aria-label={current.alt}
        onKeyDown={onKeyDown}
        onClose={() => openerRef.current?.focus()}
        onClick={(e) => e.target === dialogRef.current && close()}
        className="m-auto max-h-[98dvh] w-[min(1500px,96vw)] max-w-none bg-transparent p-0 backdrop:bg-ink/90"
      >
        <div className="flex flex-col gap-3 text-white">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm" aria-live="polite">
              {index + 1} / {images.length}
              {current.caption && <span className="ml-3 text-mist">{current.caption}</span>}
            </p>
            <button ref={closeRef} type="button" onClick={close} className={navClass} aria-label="Close">
              <span aria-hidden="true">✕</span>
            </button>
          </div>
          {/* Scroll or pinch to zoom, drag to pan, double-click to reset. */}
          <div
            ref={frameRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onDoubleClick={() => setView(IDENTITY)}
            className={`touch-none select-none overflow-hidden rounded-sm ${
              view.s === 1 ? 'cursor-zoom-in' : 'cursor-grab active:cursor-grabbing'
            }`}
          >
            {/* Keyed so a new image gets a fresh element instead of showing the old bitmap while it loads. */}
            {/* The cached thumbnail sits behind it as an instant placeholder. */}
            <img
              key={current.full}
              src={current.full}
              alt={current.alt}
              draggable={false}
              style={{
                backgroundImage: `url(${current.thumb})`,
                transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})`,
                transformOrigin: '0 0',
              }}
              // Ease between zoom steps (CSS retargets mid-transition, so rapid wheel ticks glide);
              // no easing while dragging, so the image stays under the pointer.
              className={`block max-h-[85dvh] w-full bg-contain bg-center bg-no-repeat object-contain ${
                dragging ? '' : 'transition-transform duration-200 ease-out motion-reduce:transition-none'
              }`}
            />
          </div>
          <div className="flex items-center justify-center gap-3">
            <button type="button" onClick={() => go(-1)} aria-disabled={index === 0} className={navClass} aria-label="Previous image">
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-disabled={index === images.length - 1}
              className={navClass}
              aria-label="Next image"
            >
              <span aria-hidden="true">→</span>
            </button>
            <p className="ml-3 hidden text-xs text-mist sm:block">
              {view.s === 1 ? 'Scroll to zoom' : `${Math.round(view.s * 100)}% · drag to move · double-click to reset`}
            </p>
          </div>
        </div>
      </dialog>
    </>
  );
}
