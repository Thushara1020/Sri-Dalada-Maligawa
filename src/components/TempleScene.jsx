import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { TempleDoor } from './TempleDoor.jsx';

function Environment({ resources, evening }) {
  const { scene } = useThree();
  useEffect(() => {
    const texture = resources.sky(evening);
    scene.background = texture;
    scene.environment = texture;
    scene.environmentIntensity = evening ? .45 : .8;
    scene.fog = new THREE.Fog(evening ? '#263b52' : '#91b5b2', 110, 300);
    for (const tree of resources.billboards) {
      tree.material.uniforms.evening.value = evening ? 1 : 0;
      tree.material.uniforms.fogColor.value.copy(scene.fog.color);
    }
  }, [scene, resources, evening]);
  return null;
}

function Lighting({ model, player, evening }) {
  const sun = useRef(), points = useRef([]), elapsed = useRef(1);
  const target = useMemo(() => new THREE.Object3D(), []);
  useFrame((_, dt) => {
    if (sun.current) {
      sun.current.position.set(player.x - 20, 32, -player.z + 15);
      target.position.set(player.x, 0, -player.z);
      target.updateMatrixWorld();
    }
    elapsed.current += dt;
    if (elapsed.current < .3) return;
    elapsed.current = 0;
    const closest = model.lights.map(light => ({ light, distance: Math.hypot(light[0] - player.x, light[1] - player.y, light[2] - player.z) }))
      .filter(item => item.distance < 20).sort((a, b) => a.distance - b.distance).slice(0, 8);
    points.current.forEach((point, i) => {
      if (!point) return;
      const source = closest[i]?.light;
      if (!source) { point.intensity = 0; return; }
      point.position.set(source[0], source[1], -source[2]);
      point.intensity = evening ? 15 : 9;
    });
  });
  return <>
    <hemisphereLight args={['#c6e5f0', '#897056', evening ? .65 : 1.35]} />
    <ambientLight intensity={evening ? .35 : .65} color={evening ? '#bac0e7' : '#fff1db'} />
    <primitive object={target} />
    <directionalLight ref={sun} target={target} color={evening ? '#ffb17e' : '#fff1d2'} intensity={evening ? 1.1 : 2.1}
      castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024}
      shadow-camera-left={-28} shadow-camera-right={28} shadow-camera-top={28} shadow-camera-bottom={-28}
      shadow-camera-near={1} shadow-camera-far={85} shadow-bias={-.0003} shadow-normalBias={.045} />
    {Array.from({ length: 8 }, (_, i) => <pointLight key={i} ref={point => { points.current[i] = point; }}
      color="#ffc779" intensity={0} distance={14} decay={2} />)}
  </>;
}

function CameraController({ model, resources, player, paused, onPlace, onReady, onDoorState }) {
  const { camera, gl, size, scene } = useThree();
  const counter = useRef(0), projection = useRef('');
  useEffect(() => {
    camera.rotation.order = 'YXZ';
    gl.domElement.dataset.engine = 'react-three-fiber';
    onReady({ camera, renderer: gl, scene, player, model, counts: resources.counts });
  }, [camera, gl, model, onReady, player, resources, scene]);
  useFrame((_, delta) => {
    if (!paused && !document.hidden) player.update(delta);
    camera.position.set(player.x, player.y, -player.z);
    camera.rotation.set(-player.pitch, -player.yaw, 0, 'YXZ');
    const focal = player.focal * (size.width / size.height < .85 ? .78 : 1);
    const key = focal + ':' + size.width + ':' + size.height;
    if (projection.current !== key) {
      projection.current = key;
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(.5 / focal));
      camera.aspect = size.width / size.height;
      camera.updateProjectionMatrix();
    }
    counter.current += delta;
    if (counter.current > .1) {
      counter.current = 0; onPlace(model.nearest(player));
      const door=player.nearbyDoor();
      onDoorState({id:door?.spec.id??null,near:Boolean(door),open:door?.target===1,moving:door?.moving??false});
    }
  }, -2);
  return null;
}

function WebGLFallback({ onError }) {
  useEffect(() => { onError(new Error('WebGL is unavailable')); }, [onError]);
  return null;
}

export function TempleScene({ model, resources, player, evening, paused, onPlace, onReady, onError, onDoorState, onDoorInteract, label }) {
  const drag = useRef(null), eventSource = useRef(null);
  const stopDrag = event => {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };
  useEffect(() => { if (paused) drag.current = null; }, [paused]);
  return <div id="scene" ref={eventSource} role="application" aria-label={label} tabIndex={0}
    onPointerDown={event => {
      if (paused || event.button !== 0 || drag.current) return;
      drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY, moved: false };
      event.currentTarget.setPointerCapture(event.pointerId);
    }}
    onPointerMove={event => {
      const last = drag.current;
      if (!last || last.id !== event.pointerId || paused) return;
      if (!last.moved && Math.hypot(event.clientX-last.startX,event.clientY-last.startY)<5) return;
      last.moved = true;
      player.look(event.clientX - last.x, event.clientY - last.y, event.currentTarget.clientHeight);
      last.x = event.clientX; last.y = event.clientY;
    }}
    onPointerUp={stopDrag} onPointerCancel={stopDrag} onLostPointerCapture={() => { drag.current = null; }}
    onWheel={event => { player.focal = THREE.MathUtils.clamp(player.focal * Math.exp(-.001 * event.deltaY), .46, 1.45); }}>
    <Canvas shadows eventSource={eventSource} eventPrefix="client" dpr={[1, 1.5]} camera={{ near: .08, far: 550, fov: 60 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      fallback={<WebGLFallback onError={onError} />}
      onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; }}>
      <Environment resources={resources} evening={evening} />
      <Lighting model={model} player={player} evening={evening} />
      <group name="Dalada Maligawa · continuous world">
        {resources.meshes.map(mesh => <mesh key={mesh.key} name={'campus-' + mesh.key} geometry={mesh.geometry}
          material={mesh.material} castShadow={!mesh.water} receiveShadow={!mesh.water} dispose={null} />)}
        {resources.billboards.map(mesh => <mesh key={'trees-' + mesh.key} geometry={mesh.geometry}
          material={mesh.material} frustumCulled={false} dispose={null} />)}
      </group>
      {player.doors.map(door=><TempleDoor key={door.spec.id} door={door} player={player} resources={resources} paused={paused} onInteract={onDoorInteract} />)}
      <CameraController model={model} resources={resources} player={player} paused={paused} onPlace={onPlace} onReady={onReady} onDoorState={onDoorState} />
    </Canvas>
  </div>;
}
