import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { createDoorArtwork } from '../world/doorGeometry.js';

export function TempleDoor({ door, player, resources, paused, onInteract }) {
  const hinges = useRef({}), { gl, events } = useThree();
  const artwork = useMemo(() => createDoorArtwork(door.spec, resources.textures), [door, resources]);
  useEffect(() => () => { artwork.dispose(); gl.domElement.style.cursor = ''; }, [artwork, gl]);
  useFrame(() => {
    for (const side of [-1, 1]) if (hinges.current[side]) hinges.current[side].rotation.y = door.angle(side);
    if (door.moving) events.update();
  }, -1);
  return <group name="Interactive carved temple door" onClick={event => {
    if (event.delta > 5 || paused || !door.canInteract(player)) return;
    event.stopPropagation(); onInteract();
  }} onPointerOver={event => {
    if (paused || !door.canInteract(player)) return;
    event.stopPropagation(); gl.domElement.style.cursor = 'pointer';
  }} onPointerOut={() => { gl.domElement.style.cursor = ''; }}>
    {artwork.leaves.map(leaf => <group key={leaf.side} ref={group => { hinges.current[leaf.side] = group; }}
      name={leaf.side < 0 ? 'Temple door · left leaf' : 'Temple door · right leaf'}
      position={[door.spec.x + leaf.side * door.spec.width / 2, door.spec.base, -door.spec.z]}>
      {leaf.meshes.map(mesh => <mesh key={mesh.name} name={`temple-door-${leaf.side}-${mesh.name}`}
        geometry={mesh.geometry} material={mesh.material} castShadow receiveShadow dispose={null} />)}
    </group>)}
  </group>;
}
