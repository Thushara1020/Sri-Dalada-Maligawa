import { useRef, useState } from 'react';

export function Joystick({ player, label }) {
  const active = useRef(null), [offset, setOffset] = useState({ x: 0, y: 0 });
  function steer(event) {
    if (active.current !== event.pointerId) return;
    const rect = event.currentTarget.getBoundingClientRect();
    let x = event.clientX - rect.left - rect.width / 2, y = event.clientY - rect.top - rect.height / 2;
    const factor = Math.max(1, Math.hypot(x, y) / 32); x /= factor; y /= factor;
    player.stick.x = x / 32; player.stick.z = -y / 32;
    setOffset({ x, y });
  }
  function release(event) {
    if (event && active.current !== event.pointerId) return;
    active.current = null; player.stick.x = player.stick.z = 0; setOffset({ x: 0, y: 0 });
  }
  return <div id="touchPad" className="glass hud" aria-label={label}
    onPointerDown={event => {
      if (active.current !== null) return;
      active.current = event.pointerId; event.currentTarget.setPointerCapture(event.pointerId); steer(event);
    }} onPointerMove={steer} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
    <span style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }} /><i />
  </div>;
}
