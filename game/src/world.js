// The world: one room, one guest, one pot of tea. The state machine is
// small on purpose — every click does something the player can see.
// Screens: title, play, paused, dawn. Phases inside play: greet, choose,
// boil, brew, serve.
import {
  BOIL_SECONDS,
  HOTSPOTS,
  LINES,
  PHASE_BOIL,
  PHASE_BREW,
  PHASE_CHOOSE,
  PHASE_DAWN,
  PHASE_GREET,
  PHASE_SERVE,
  TINS,
} from './config.js';

export const EVENT_BOILED = 'boiled';
export const EVENT_SERVED = 'served';

export function createWorld(random) {
  // Rain drops are fixed per seed so a screenshot is reproducible.
  const drops = [];
  for (let i = 0; i < 90; i++) {
    drops.push({
      x: random() * 1280,
      y: random() * 800,
      len: 14 + random() * 22,
      speed: 420 + random() * 260,
    });
  }
  // Rain seen through the arched window (x 510–770, y 56–336): denser, so
  // the night outside reads as rain even in a still screenshot.
  const windowRain = [];
  for (let i = 0; i < 42; i++) {
    windowRain.push({
      x: 510 + random() * 260,
      y: 56 + random() * 280,
      len: 12 + random() * 16,
      speed: 380 + random() * 220,
    });
  }

  const state = {
    screen: 'title',
    phase: PHASE_GREET,
    dialogue: LINES.intro,
    dialogueShown: 0, // typewriter: how many chars are visible
    tin: null, // the tin id in inventory slot 1
    umbrella: false, // inventory slot 2
    kettleLit: false,
    boilLeft: 0,
    brewed: false,
    served: false,
    wrongTries: 0,
    hintGiven: false,
    score: 0,
    time: 0,
    rain: drops,
    windowRain,
    steam: 0, // 0..1, how much steam the kettle gives off
    catPurr: 0,
    dawnT: 0,
  };

  function say(line) {
    state.dialogue = line;
    state.dialogueShown = 0;
  }

  function advanceDialogue() {
    if (state.dialogueShown < state.dialogue.length) {
      state.dialogueShown = state.dialogue.length;
      return;
    }
    // Fully shown: nothing more to say right now.
  }

  function pickTin(index) {
    const tin = TINS[index];
    if (!tin || state.screen !== 'play') return;
    if (state.phase === PHASE_GREET) return; // talk to the guest first
    // Changing the tin while the kettle heats cancels the boil: the pot
    // holds the old leaves, and the keeper starts over.
    if (state.phase === PHASE_BOIL) {
      state.kettleLit = false;
      state.boilLeft = 0;
      state.phase = PHASE_CHOOSE;
    }
    state.tin = tin.id;
    state.brewed = false;
    if (state.phase === PHASE_SERVE || state.phase === PHASE_BREW) state.phase = PHASE_CHOOSE;
    say(`Mina: ${tin.name} tea — it ${tin.smell}.`);
    return 'picked';
  }

  function clickHotspot(id) {
    if (state.screen !== 'play') return null;
    if (id === 'guest') {
      if (state.phase === PHASE_GREET) {
        state.phase = PHASE_CHOOSE;
        say(LINES.guestAsk);
        return 'asked';
      }
      if (state.phase === PHASE_SERVE) {
        // Serve the cup. The guest tastes it.
        const tin = TINS.find((t) => t.id === state.tin);
        if (tin && tin.right) {
          state.served = true;
          state.score = state.wrongTries === 0 ? 100 : state.wrongTries === 1 ? 70 : 40;
          say(LINES.served);
          state.screen = 'dawn';
          state.phase = PHASE_DAWN;
          return EVENT_SERVED;
        }
        state.wrongTries += 1;
        state.phase = PHASE_CHOOSE;
        state.tin = null;
        state.brewed = false;
        say(LINES.wrongTin);
        return 'wrong';
      }
      // Any other phase: the guest waits, patient as rain.
      say(LINES.guestAsk);
      return 'asked';
    }
    if (id === 'shelf') {
      if (state.phase === PHASE_GREET) {
        say('Mina: The tea shelf can wait — first, see who came in from the rain.');
        return null;
      }
      // The shelf cycles the tin on each click; keys 1/2/3 pick directly.
      const current = TINS.findIndex((t) => t.id === state.tin);
      return pickTin((current + 1) % TINS.length);
    }
    if (id === 'kettle') {
      if (!state.tin) {
        say(LINES.noTin);
        return null;
      }
      if (state.phase === PHASE_CHOOSE) {
        state.phase = PHASE_BOIL;
        state.kettleLit = true;
        state.boilLeft = BOIL_SECONDS;
        say(LINES.heating);
        return 'lit';
      }
      if (state.phase === PHASE_BREW) {
        state.brewed = true;
        state.phase = PHASE_SERVE;
        say(LINES.brewed);
        return 'brewed';
      }
      return null;
    }
    if (id === 'cat') {
      state.catPurr = 1;
      if (!state.hintGiven) {
        state.hintGiven = true;
        say(LINES.catHint);
      } else {
        say('Momo: *mrrp.* (He is asleep again. The jasmine tin is the one.)');
      }
      return 'hint';
    }
    if (id === 'rack') {
      if (!state.umbrella) {
        state.umbrella = true;
        say(LINES.umbrella);
        return 'umbrella';
      }
      say('Mina: The rack holds coats and one umbrella — mine, now. It will go home with the guest at dawn.');
      return null;
    }
    return null;
  }

  function hotspotAt(x, y) {
    for (const h of HOTSPOTS) {
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }

  function update(dt) {
    state.time += dt;
    // Rain always falls, in every screen.
    for (const d of state.rain) {
      d.y += d.speed * dt;
      d.x += 40 * dt;
      if (d.y > 800) {
        d.y = -20;
        d.x = Math.random() * 1280;
      }
    }
    for (const d of state.windowRain) {
      d.y += d.speed * dt;
      d.x += 30 * dt;
      if (d.y > 336) {
        d.y = 56;
        d.x = 510 + Math.random() * 260;
      }
    }
    // Typewriter: 45 chars a second.
    if (state.dialogueShown < state.dialogue.length) {
      state.dialogueShown = Math.min(
        state.dialogue.length,
        state.dialogueShown + 45 * dt,
      );
    }
    if (state.catPurr > 0) state.catPurr = Math.max(0, state.catPurr - dt * 0.4);
    if (state.phase === PHASE_BOIL && state.kettleLit) {
      state.boilLeft -= dt;
      state.steam = Math.min(1, state.steam + dt * 0.7);
      if (state.boilLeft <= 0) {
        state.kettleLit = false;
        state.phase = PHASE_BREW;
        say(LINES.boiled);
        return EVENT_BOILED;
      }
    } else if (state.phase === PHASE_BREW) {
      state.steam = Math.min(1, state.steam + dt * 0.3);
    } else {
      state.steam = Math.max(0, state.steam - dt * 0.5);
    }
    if (state.screen === 'dawn') state.dawnT = Math.min(1, state.dawnT + dt * 0.25);
    return null;
  }

  function start() {
    state.screen = 'play';
    state.phase = PHASE_GREET;
    say(LINES.intro);
  }

  function restart() {
    const fresh = createWorld(random);
    Object.assign(state, fresh.state);
  }

  return {
    state,
    say,
    advanceDialogue,
    pickTin,
    clickHotspot,
    hotspotAt,
    update,
    start,
    restart,
  };
}
