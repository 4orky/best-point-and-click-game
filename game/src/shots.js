// Staged screenshot scenes. Each one sets the world to a fixed,
// recognisable moment, paints it twice and reports ready — so the four
// screenshots are real renders of the game's own code, deterministic
// under ?shot=<name>&seed=1.
import { LINES } from './config.js';

export function stageShot(name, world) {
  const s = world.state;
  if (name === 'cover') {
    // Title screen over the painted room: rain, guest, cat, lanterns.
    s.screen = 'title';
    s.time = 3;
    return { screen: 'title' };
  }
  if (name === 'talk') {
    // The guest's request in the dialogue box, hotspots labelled,
    // inventory empty — the puzzle as the player first meets it.
    world.start();
    world.clickHotspot('guest');
    s.dialogueShown = s.dialogue.length;
    s.time = 5;
    return { screen: 'play' };
  }
  if (name === 'brew') {
    // Kettle steaming, jasmine tin and umbrella both in the inventory,
    // "pour the water" moment.
    world.start();
    world.clickHotspot('guest');
    world.pickTin(0);
    world.clickHotspot('rack');
    world.clickHotspot('kettle');
    // Fast-forward the boil.
    s.boilLeft = 0;
    world.update(0.01);
    s.steam = 1;
    s.dialogueShown = s.dialogue.length;
    s.time = 9;
    return { screen: 'play' };
  }
  if (name === 'dawn') {
    // The ending: dawn light, served tea, the guest gone home.
    world.start();
    world.clickHotspot('guest');
    world.pickTin(0);
    world.clickHotspot('rack');
    world.clickHotspot('kettle');
    s.boilLeft = 0;
    world.update(0.01);
    world.clickHotspot('kettle');
    world.clickHotspot('guest');
    s.dawnT = 1;
    s.time = 14;
    return { screen: 'dawn' };
  }
  // Unknown shot: the title screen.
  s.screen = 'title';
  return { screen: 'title' };
}
