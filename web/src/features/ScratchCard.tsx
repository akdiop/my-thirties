import { useEffect, useRef } from 'react';

type Props = { text: string; domain: string; revealed: boolean; onReveal: () => void };

/** Une carte à gratter du doigt : l'intention apparaît quand la moitié est grattée. */
export function ScratchCard({ text, domain, revealed, onReveal }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const moves = useRef(0);

  useEffect(() => {
    const c = canvas.current; if (!c || revealed) return;
    const ratio = window.devicePixelRatio || 1;
    c.width = c.offsetWidth * ratio; c.height = c.offsetHeight * ratio;
    const ctx = c.getContext('2d'); if (!ctx) return;
    ctx.scale(ratio, ratio);
    ctx.fillStyle = '#BFCCC0'; ctx.fillRect(0, 0, c.offsetWidth, c.offsetHeight);
    ctx.fillStyle = '#695243'; ctx.font = '600 15px Calibri, Carlito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Gratte ici', c.offsetWidth / 2, c.offsetHeight / 2);
  }, [revealed]);

  const cleared = (ctx: CanvasRenderingContext2D, c: HTMLCanvasElement) => {
    const px = ctx.getImageData(0, 0, c.width, c.height).data;
    let empty = 0, total = 0;
    for (let i = 3; i < px.length; i += 64) { total++; if (px[i] === 0) empty++; }
    return empty / total;
  };

  const scratch = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.type === 'pointermove' && e.buttons === 0 && e.pointerType === 'mouse') return;
    const c = canvas.current, ctx = c?.getContext('2d'); if (!c || !ctx) return;
    const r = c.getBoundingClientRect();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(e.clientX - r.left, e.clientY - r.top, 22, 0, Math.PI * 2); ctx.fill();
    if (++moves.current % 8 === 0 && cleared(ctx, c) > 0.5) onReveal();
  };

  return <div className="scratch">
    <div className="scratch-face"><small>{domain}</small><strong>{text}</strong></div>
    {!revealed && <>
      <canvas ref={canvas} className="scratch-cover" aria-hidden="true" onPointerDown={scratch} onPointerMove={scratch} />
      <button className="scratch-skip" onClick={onReveal}>Révéler sans gratter</button>
    </>}
  </div>;
}
