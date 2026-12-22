import React, { useMemo } from 'react';
import qrcode from 'qrcode-generator';

/** A real, scannable QR code. */
export default function QR({ text, size = 150, label = 'QR code' }) {
  const { n, d } = useMemo(() => {
    const q = qrcode(0, 'M');
    q.addData(text);
    q.make();
    const count = q.getModuleCount();
    let path = '';
    for (let y = 0; y < count; y++) for (let x = 0; x < count; x++) if (q.isDark(y, x)) path += `M${x} ${y}h1v1h-1z`;
    return { n: count, d: path };
  }, [text]);
  return (
    <svg width={size} height={size} viewBox={`-2 -2 ${n + 4} ${n + 4}`} role="img" aria-label={label} shapeRendering="crispEdges" style={{ display: 'block', background: '#fff', borderRadius: 10 }}>
      <path d={d} fill="#1c1c1c" />
    </svg>
  );
}

export const shareUrl = (query) => `${window.location.origin}${window.location.pathname}?${query}`;
