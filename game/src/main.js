// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game
// moves between four screens: title, play, paused and dawn.
// ?seed=N fixes the rain. ?shot=cover|talk|brew|dawn (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot. The #state element carries the
// world as JSON each frame, because headless browsers isolate window
// properties from the automation world.
import { createRandom } from './random.js';
import { createWorld, EVENT_BOILED, EVENT_SERVED } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_DAWN, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const STEP = 1 / 60;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const stateEl = document.getElementById('state');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const input = createInput(canvas, {});
const audio = createAudio();

function publishState() {
  const s = world.state;
  const out = {
    screen: s.screen,
    phase: s.phase,
    dialogue: s.dialogue,
    tin: s.tin,
    umbrella: s.umbrella,
    brewed: s.brewed,
    served: s.served,
    score: s.score,
    wrongTries: s.wrongTries,
  };
  stateEl.textContent = JSON.stringify(out);
  stateEl.dataset.ready = '1';
  status.textContent = `${s.screen}: ${s.dialogue}`;
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, null);
    publishState();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function handleAction(action) {
  const s = world.state;
  if (action === ACTION_MUTE) {
    audio.toggleMute();
    return;
  }
  if (action === ACTION_RESTART) {
    world.restart();
    return;
  }
  if (action === ACTION_PAUSE) {
    if (s.screen === SCREEN_PLAY) s.screen = SCREEN_PAUSED;
    else if (s.screen === SCREEN_PAUSED) s.screen = SCREEN_PLAY;
    return;
  }
  if (action === ACTION_CONFIRM) {
    audio.unlock();
    if (s.screen === SCREEN_TITLE) {
      world.start();
      audio.chime();
    } else if (s.screen === SCREEN_DAWN) {
      world.restart();
      world.start();
    } else if (s.screen === SCREEN_PLAY) {
      world.advanceDialogue();
    }
    return;
  }
  if (typeof action === 'string' && action.startsWith('tin')) {
    const index = Number.parseInt(action.slice(3), 10);
    if (world.pickTin(index)) audio.chime();
  }
}

function handleClick(x, y) {
  audio.unlock();
  const s = world.state;
  if (s.screen === SCREEN_TITLE) {
    world.start();
    audio.chime();
    return;
  }
  if (s.screen === SCREEN_DAWN) {
    world.restart();
    world.start();
    return;
  }
  if (s.screen !== SCREEN_PLAY) return;
  // Clicking the dialogue box reads the line on.
  if (y >= 632 && y <= 710) {
    world.advanceDialogue();
    return;
  }
  const hotspot = world.hotspotAt(x, y);
  if (!hotspot) {
    world.advanceDialogue();
    return;
  }
  const event = world.clickHotspot(hotspot.id);
  if (event === 'picked' || event === 'umbrella' || event === 'hint') audio.chime();
  else if (event === 'lit') audio.whistle();
  else if (event === 'brewed') audio.pour();
  else if (event === EVENT_SERVED) audio.dawn();
}

if (shot) {
  runShot(shot);
} else {
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const dt = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    acc += dt;
    for (const event of input.drain()) {
      if (event.type === 'click') handleClick(event.x, event.y);
      else if (event.type === 'key') handleAction(event.action);
    }
    while (acc >= STEP) {
      const event = world.update(STEP);
      if (event === EVENT_BOILED) audio.whistle();
      acc -= STEP;
    }
    const hover = world.state.screen === SCREEN_PLAY ? world.hotspotAt(input.mouse().x, input.mouse().y) : null;
    renderer.draw(world.state, hover);
    publishState();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
