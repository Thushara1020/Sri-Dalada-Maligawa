import { useEffect, useRef } from 'react';

export function MapCanvas({ model, player, large = false, onPlace }) {
  const ref = useRef(null), markers = useRef([]);
  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext('2d');
    const width = canvas.width, height = canvas.height;
    let frame, previous = -Infinity;
    function draw(time) {
      frame = requestAnimationFrame(draw);
      if (time - previous < 90) return;
      previous = time;
      const scale = large ? Math.min(width / 370, height / 455) : width / 100;
      const X = x => large ? (x + 315) * scale + (width - 370 * scale) / 2 : width / 2 + (x - player.x) * scale;
      const Z = z => large ? (405 - z) * scale + (height - 455 * scale) / 2 : height / 2 - (z - player.z) * scale;
      ctx.fillStyle = '#38594a'; ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#cfb78d';
      for (const [l, n, r, f] of model.roads) ctx.fillRect(X(l), Z(f), (r - l) * scale, (f - n) * scale);
      ctx.fillStyle = '#a07a52';
      for (const region of model.regions) {
        const bounds = region.key === 'lower' ? [-10.7, 18, 10.7, 49.5]
          : region.key === 'upper' ? [-.8, 47.3, 9.12, 67.55]
          : region.key === 'canopy' ? [-29.5,21.42,-18.5,42.42]
          : region.key === 'library' ? [16.3, 27.22, 25.7, 36.62]
          : [region.x - 18, region.z - 20, region.x + 18, region.z + 20];
        ctx.fillRect(X(bounds[0]), Z(bounds[3]), (bounds[2] - bounds[0]) * scale, (bounds[3] - bounds[1]) * scale);
      }
      const access=model.libraryAccess;
      ctx.fillStyle='#d6b785';ctx.fillRect(X(access.start),Z(access.z+access.halfWidth),(access.landingEnd-access.start)*scale,access.halfWidth*2*scale);
      const west=model.canopyAccess;
      ctx.fillRect(X(-west.landingEnd),Z(west.z+west.halfWidth),(west.landingEnd-west.start)*scale,west.halfWidth*2*scale);
      const nearest = model.nearest(player), labels = [];
      ctx.font = `bold ${large ? 20 : 11}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const [i, site] of model.sites.entries()) {
        const originX = X(site.view[0]), originZ = Z(site.view[2]); let x = originX, z = originZ;
        if (large) for (let ring = 0; ring < 5; ring++) {
          let found = false;
          for (let j = 0; j < (ring ? 8 : 1); j++) {
            const angle = j * Math.PI / 4, cx = originX + ring * 34 * Math.cos(angle), cz = originZ + ring * 34 * Math.sin(angle);
            if (cx < 16 || cx > width - 16 || cz < 16 || cz > height - 16 || labels.some(p => Math.hypot(p.x - cx, p.z - cz) < 33)) continue;
            x = cx; z = cz; found = true; break;
          }
          if (found) break;
        }
        if (large && Math.hypot(x - originX, z - originZ) > 1) {
          ctx.strokeStyle = '#ffebbd99'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(originX, originZ); ctx.lineTo(x, z); ctx.stroke();
        }
        labels.push({ x, z, index: i });
        ctx.fillStyle = i === nearest ? '#ffdf8f' : '#153539'; ctx.beginPath(); ctx.arc(x, z, large ? 15 : 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = i === nearest ? '#153539' : '#fff8dc'; ctx.fillText(String(i + 1), x, z);
      }
      markers.current = labels;
      ctx.save(); ctx.translate(X(player.x), Z(player.z)); ctx.rotate(player.yaw);
      ctx.fillStyle = '#fff6ce'; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(8, 8); ctx.lineTo(0, 4); ctx.lineTo(-8, 8); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    draw(0);
    return () => cancelAnimationFrame(frame);
  }, [model, player, large]);
  return <canvas ref={ref} id={large ? 'bigMap' : 'mini'} width={large ? 740 : 330} height={large ? 910 : 330}
    aria-hidden={!large} role={large ? 'img' : undefined} aria-label={large ? 'Map of 25 places and your current position' : undefined}
    onClick={large ? event => {
      const rect = event.currentTarget.getBoundingClientRect();
      const x = (event.clientX - rect.left) * 740 / rect.width, z = (event.clientY - rect.top) * 910 / rect.height;
      let best = 28, index = -1;
      for (const p of markers.current) { const d = Math.hypot(x - p.x, z - p.z); if (d < best) { best = d; index = p.index; } }
      if (index >= 0) onPlace(index);
    } : undefined} />;
}
