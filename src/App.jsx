import { Component, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { loadTemple } from './world/loadTemple.js';
import { PlayerController } from './player/PlayerController.js';
import { TempleScene } from './components/TempleScene.jsx';
import { MapCanvas } from './components/MapCanvas.jsx';
import { Joystick } from './components/Joystick.jsx';
import { createAmbientAudio } from './audio.js';
import lotus from '../lotus.svg';

const initialLanguage = () => new URLSearchParams(location.search).get('lang') === 'en' ? 0 : 1;

class SceneBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { console.error(error); this.props.onError?.(error); }
  render() {
    if (this.state.error) return <div className="webgl-message"><p>3D දර්ශනය ආරම්භ කරන්න බැරි වුණා.</p>
      <button className="textButton" onClick={() => location.reload()}>නැවත උත්සාහ කරන්න · Retry</button></div>;
    return this.props.children;
  }
}

function Icon({ paths, name }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true" dangerouslySetInnerHTML={{ __html: paths[name] || '' }} />;
}

function InfoDialog({ model, player, modal, lang, onClose, onAbout }) {
  const ref = useRef(null), t = key => model.copy[key][lang];
  const place = model.sites[modal.index ?? model.nearest(player)];
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, []);
  useEffect(() => { ref.current.scrollTop = 0; }, [modal]);
  const headings = { 0: 'section1', 6: 'section2', 11: 'section3', 15: 'section4', 21: 'section5' };
  function places(from, to) {
    return model.sites.slice(from, to).map((site, offset) => {
      const index = from + offset;
      return <div className="place-entry" key={index}>
        {headings[index] && <div className="section">{t(headings[index])}</div>}
        <button className={index === model.nearest(player) ? 'current' : ''} onClick={() => onAbout(index)}>
          <b>{String(index + 1).padStart(2, '0')}</b>{site.name[lang]}
        </button>
      </div>;
    });
  }
  const source = place.source.startsWith('https://') ? place.source : `https://sridaladamaligawa.lk/${place.source}/`;
  return <dialog id="panel" ref={ref} className={modal.type === 'map' ? 'directory' : ''} aria-labelledby="dialogTitle" onClose={onClose}
    onClick={event => {
      if (event.target !== event.currentTarget) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
    }}>
    <button id="close" className="round" aria-label={t('close')} onClick={onClose}><Icon paths={model.iconPaths} name="close" /></button>
    <div className="eyebrow" id="kicker">{t('title')}</div>
    <h2 id="dialogTitle">{modal.type === 'about' ? place.name[lang] : t(modal.type)}</h2>
    <div id="details">
      {modal.type === 'map' ? <>
        <div id="list" className="placeGrid">{places(0, 15)}</div>
        <div id="extension">
          <div id="plan"><MapCanvas model={model} player={player} large onPlace={onAbout} /></div>
          <div id="morePlaces" className="placeGrid">{places(15, 25)}</div>
        </div>
      </> : modal.type === 'about' ? <>
        <p>{place.story[lang]}</p>
        <a target="_blank" rel="noopener noreferrer" href={source}>{t('reference')} ({t('online')})</a>
        <p className="note">{t('note')}</p>
        <button className="textButton" onClick={onClose}>{t('back')}</button>
      </> : <>
        <div className="row"><span>{t('walk')}</span><b>W A S D · Joystick</b></div>
        <div className="row"><span>{t('look2')}</span><b>{t('mouse')}</b></div>
        <div className="row"><span>{lang ? 'වේගයෙන් ඇවිදින්න' : 'Walk faster'}</span><b>Shift</b></div>
        <div className="row"><span>{t('map')}</span><b>M</b></div>
        <div className="row"><span>{t('camera')}</span><b>C</b></div>
        <div className="row"><span>{t('door')}</span><b>{t('doorControl')}</b></div>
        <div className="row"><span>{t('start')}</span><b>R</b></div>
        <p className="note">{t('tip')}</p><p className="note">{t('note')}</p>
      </>}
    </div>
  </dialog>;
}

function Game({ model, resources, lang, setLang, onReady, onError }) {
  const player = useMemo(() => {
    const params = new URLSearchParams(location.search);
    const index = Number(location.hash.slice(1) || params.get('place')) - 1;
    const controller = new PlayerController(model, model.sites[Number.isInteger(index) && model.sites[index] ? index : 0].view);
    controller.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    return controller;
  }, [model]);
  const [place, setPlace] = useState(() => model.nearest(player));
  const [modal, setModal] = useState(null), [evening, setEvening] = useState(false);
  const [sounding, setSounding] = useState(false), [photo, setPhoto] = useState(false), [full, setFull] = useState(false);
  const [notice, setNotice] = useState('');
  const [doorState, setDoorState] = useState({id:null,near:false,open:false,moving:false});
  const audio = useRef(null), toastTimer = useRef(null);
  const t = key => model.copy[key][lang];
  const icon = name => <Icon paths={model.iconPaths} name={name} />;
  const tell = useCallback(message => {
    clearTimeout(toastTimer.current); setNotice(message); toastTimer.current = setTimeout(() => setNotice(''), 2400);
  }, []);
  const open = useCallback((type, index) => { player.clear(); setModal({ type, index }); }, [player]);
  const close = useCallback(() => { player.clear(); setModal(null); }, [player]);
  const height = useCallback(() => { player.high = !player.high; player.updateHeight(); }, [player]);
  const reset = useCallback(() => { player.clear(); player.setView(model.sites[0].view); setPlace(model.nearest(player)); }, [model, player]);
  const updateDoorState = useCallback(next => setDoorState(previous => previous.id===next.id&&previous.near===next.near&&previous.open===next.open&&previous.moving===next.moving?previous:next), []);
  const interactDoor = useCallback(requested => {
    const door=requested??player.nearbyDoor();
    if (!door?.canInteract(player)) return;
    door.toggle(player);
    updateDoorState({id:door.spec.id,near:true,open:door.target===1,moving:door.moving});
  }, [player,updateDoorState]);
  const ready = useCallback(data => {
    if (import.meta.env.DEV || new URLSearchParams(location.search).has('debug')) window.__TEMPLE__ = { ...data, ready: true };
    onReady();
  }, [onReady]);

  useEffect(() => {
    document.documentElement.lang = lang ? 'si' : 'en';
    document.title = t('title') + ' · Kandy Walk 3D';
  }, [lang]);
  useEffect(() => {
    audio.current = createAmbientAudio(() => ['lower', 'upper'].includes(model.regionAt(player.x, player.z)?.key));
    return () => { audio.current.dispose(); clearTimeout(toastTimer.current); player.clear(); delete window.__TEMPLE__; };
  }, [model, player]);
  useEffect(() => {
    const update = () => setFull(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);
  useEffect(() => {
    const movement = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift', 'q', 'e', 'pageup', 'pagedown', 'i', 'k']);
    function down(event) {
      if (event.ctrlKey || event.metaKey || event.altKey || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName) || event.target.isContentEditable) return;
      const key = event.key.toLowerCase();
      if (modal) return;
      if (movement.has(key)) { event.preventDefault(); player.keys.add(key); return; }
      if (event.repeat) return;
      if (key === 'm') open('map');
      if (key === 'c') height();
      if (key === 'r') reset();
      if (key === 'f') interactDoor();
      if (key === '?' || key === '/') open('help');
      if (key === 'h') setPhoto(value => !value);
      if (key === 'escape') { player.clear(); setPhoto(false); }
    }
    const up = event => player.keys.delete(event.key.toLowerCase());
    const clear = () => player.clear();
    window.addEventListener('keydown', down); window.addEventListener('keyup', up);
    window.addEventListener('blur', clear); document.addEventListener('visibilitychange', clear);
    return () => {
      window.removeEventListener('keydown', down); window.removeEventListener('keyup', up);
      window.removeEventListener('blur', clear); document.removeEventListener('visibilitychange', clear);
    };
  }, [modal, open, player, height, reset, interactDoor]);
  useEffect(() => { document.body.classList.toggle('photo', photo); return () => document.body.classList.remove('photo'); }, [photo]);
  const doorActionSuffix=doorState.id==='canopy'?'CanopyDoor':doorState.id==='library'?'LibraryDoor':doorState.id==='upper'?'UpperDoor':'Door';
  const doorActionLabel=t((doorState.open?'close':'open')+doorActionSuffix);

  return <main id="tour">
    <SceneBoundary onError={onError}><TempleScene model={model} resources={resources} player={player} evening={evening} paused={Boolean(modal)}
      onPlace={setPlace} onReady={ready} onError={onError} onDoorState={updateDoorState} onDoorInteract={interactDoor} label={t('scene')} /></SceneBoundary>
    <div className="shade" />
    <header className="hud">
      <div className="identity"><img src={lotus} alt="" /><div><h1>{t('title')}</h1><div className="eyebrow">{t('city')}</div></div></div>
      <nav aria-label={lang ? 'සංචාර සැකසුම්' : 'Tour settings'}>
        <button id="language" className="round glass" aria-label={lang ? 'English' : 'සිංහල'} title={lang ? 'English' : 'සිංහල'} onClick={() => setLang(1 - lang)}>{lang ? 'EN' : 'සිං'}</button>
        <button id="time" className="round glass" aria-label={t(evening ? 'day' : 'evening')} onClick={() => setEvening(value => !value)}>{icon(evening ? 'moon' : 'sun')}</button>
        <button id="sound" className="round glass" aria-label={t(sounding ? 'mute' : 'listen')} onClick={async () => {
          try { setSounding(await audio.current.toggle()); } catch { tell(t('noAudio')); }
        }}>{icon(sounding ? 'music' : 'muted')}</button>
        {document.fullscreenEnabled && <button id="expand" className="round glass" aria-label={t(full ? 'window' : 'full')} onClick={async () => {
          try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch { tell(t('noFull')); }
        }}>{icon(full ? 'shrink' : 'expand')}</button>}
        <button id="help" className="round glass" aria-label={t('help')} onClick={() => open('help')}>{icon('help')}</button>
      </nav>
    </header>
    <div id="place" className={'hud' + (model.sites[place].name[lang].length > (lang ? 18 : 21) ? ' longName' : '')}>
      <div className="counter"><span>{icon('pin')}</span><span>{t('point')}</span><span id="count">{String(place + 1).padStart(2, '0')}<b>/</b>25</span></div>
      <button id="about" aria-label={model.sites[place].name[lang] + ' · ' + t('more')} onClick={() => open('about', place)}><span id="placeName">{model.sites[place].name[lang]}</span>{icon('info')}</button>
    </div>
    <div id="keys" className="hud">
      <span className="set"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><span>{t('walk')}</span></span>
      <span className="set">{icon('mouse')}<span>{t('look')}</span></span>
      <button className="set" id="camera" aria-label={t('angle')} onClick={height}><kbd>C</kbd><span>{t('camera')}</span></button>
    </div>
    <Joystick player={player} label={t('walk')} />
    {doorState.near&&!modal&&!photo&&<button id="doorAction" className="textButton glass hud" onClick={()=>interactDoor()}
      aria-label={doorActionLabel} aria-pressed={doorState.open}>
      {icon('door')}<span>{doorActionLabel}</span><kbd>F</kbd>
    </button>}
    <button id="map" className="hud" aria-label={t('map')} onClick={() => open('map')}>
      <MapCanvas model={model} player={player} />
      <span className="mapSymbol">{icon('map')}<span>{t('allPlaces')}</span></span>
    </button>
    <button id="highCam" className="round glass hud" aria-label={t('angle')} onClick={height}>{icon('camera')}</button>
    <button id="exitPhoto" className="round glass" aria-label={t('show')} hidden={!photo} onClick={() => setPhoto(false)}>{icon('eye')}</button>
    <div id="notice" className={notice ? 'on' : ''} role="status" aria-live="polite">{notice}</div>
    {modal && <InfoDialog model={model} player={player} modal={modal} lang={lang} onClose={close} onAbout={index => open('about', index)} />}
  </main>;
}

export default function App() {
  const [lang, setLang] = useState(initialLanguage), [loaded, setLoaded] = useState(null);
  const [progress, setProgress] = useState(0), [error, setError] = useState(null), [ready, setReady] = useState(false);
  const done = useCallback(() => setReady(true), []);
  const failed = useCallback(reason => { setError(reason); setReady(false); }, []);
  useEffect(() => {
    let active = true;
    loadTemple((_, value) => { if (active) setProgress(value); })
      .then(data => { if (active) setLoaded(data); })
      .catch(reason => { console.error(reason); if (active) setError(reason); });
    return () => { active = false; };
  }, []);
  return <>
    {loaded && <Game {...loaded} lang={lang} setLang={setLang} onReady={done} onError={failed} />}
    {!ready && <div id="loading">
      <img src={lotus} alt="" /><b>{lang ? 'ශ්‍රී දළදා මාලිගාව' : 'Sri Dalada Maligawa'}</b>
      <div className="eyebrow">{lang ? 'මහනුවර, ශ්‍රී ලංකාව' : 'Kandy, Sri Lanka'}</div>
      <div className="track"><div id="progress" style={{ width: progress + '%' }} /></div>
      {error ? <><p role="alert">{lang ? 'සංචාරය ආරම්භ කරන්න බැරි වුණා.' : 'The tour could not start.'}</p>
        <button className="textButton" onClick={() => location.reload()}>{lang ? 'නැවත උත්සාහ කරන්න' : 'Try again'}</button></>
        : <p id="loadingLabel">{lang ? 'සංචාරය සූදානම් කරමින්…' : 'Preparing your walk…'}</p>}
    </div>}
  </>;
}
