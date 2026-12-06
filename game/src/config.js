// Rules and constants for The Tea House at the End of the Rain.
// Logical canvas is 1280x800; everything is positioned in that space and
// the renderer scales it to the window.
export const W = 1280;
export const H = 800;

// The three tea tins. Only one tastes like the first rain of spring.
export const TINS = [
  { id: 'jasmine', name: 'Jasmine', smell: 'smells of spring rain', right: true },
  { id: 'mint', name: 'Mint', smell: 'sharp as winter air', right: false },
  { id: 'chrysanthemum', name: 'Chrysanthemum', smell: 'tastes of late summer', right: false },
];

// Hotspots: rects in logical space. Labels are always drawn so the spots
// read as usable in a still screenshot, and they glow on hover.
export const HOTSPOTS = [
  { id: 'shelf', label: 'Tea Shelf', x: 88, y: 150, w: 210, h: 150 },
  { id: 'kettle', label: 'Brass Kettle', x: 950, y: 430, w: 150, h: 130 },
  { id: 'guest', label: 'Rain Guest', x: 560, y: 250, w: 180, h: 260 },
  { id: 'cat', label: 'Momo the Cat', x: 180, y: 540, w: 170, h: 80 },
  { id: 'rack', label: 'Coat Rack', x: 1120, y: 180, w: 110, h: 300 },
];

// Phases of one serving. No fail state: a wrong tin just costs points.
export const PHASE_GREET = 'greet';
export const PHASE_CHOOSE = 'choose';
export const PHASE_BOIL = 'boil';
export const PHASE_BREW = 'brew';
export const PHASE_SERVE = 'serve';
export const PHASE_DAWN = 'dawn';

// The kettle takes this long to come to the boil once it is lit.
export const BOIL_SECONDS = 4;

// Dialogue. The guest's request is the puzzle; the cat's hint solves it.
export const LINES = {
  intro: 'Mina: Another rainy night. The tea house only opens when it rains — and someone always finds the door.',
  guestAsk: 'Rain Guest: "Please… the tea that tastes like the first rain of spring. I have walked a long way in the wet."',
  noTin: 'Mina: The kettle is cold. Pick a tea from the shelf first.',
  heating: 'Mina: There it goes — the kettle is singing already.',
  boiled: 'Mina: Boiling! Now, pour it over the leaves.',
  brewed: 'Mina: That smell… that is spring rain, in a cup.',
  wrongTin: 'Rain Guest: "Oh — no. This one tastes of summer dust. Not the spring rain. Please… try again?"',
  catHint: 'Momo: *mrrp.* Mina: "Momo only purrs at the jasmine. He can smell spring rain."',
  umbrella: 'Mina: An old umbrella, from the rack. Someone always forgets one here.',
  served: 'Rain Guest: "Yes… yes! The first rain of spring. Thank you, keeper."',
  dawn: 'Dawn breaks over the wet roofs. The guest is gone, the cup is empty, and Momo is asleep in the first sunbeam.',
};
