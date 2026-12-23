// The inks of every world; dye.js turns every colour into one of them.
export const INKS = [ // from dark to light, one row a world
  ['#3a1d2c', '#8f3a2f', '#d2653a', '#ef9d50', '#f8ce84', '#fdf0cf'], // canyon
  ['#0f2f33', '#1b5b4d', '#3f8f5c', '#93bf62', '#e8dc8c', '#fbf4d2'], // jungle
  ['#1b2a4c', '#345b8e', '#6fa5c6', '#b3d6e0', '#f3d9c8', '#fffaf0'], // antarctica
  ['#150f24', '#3b1d42', '#7d2a47', '#cb4f3a', '#f3963d', '#ffdb80'], // cave
  ['#0b1028', '#212a58', '#503f88', '#b45590', '#f28b6b', '#ffe2ac'], // space
  ['#2b2348', '#1f6c78', '#4fa39a', '#e8683f', '#f8bd5c', '#fff4da'], // nursery
  ['#2a2c50', '#2d6a7a', '#dd5f3b', '#f3ac3c', '#fbd877', '#fff5d8'], // kitchen
  ['#0d1032', '#232660', '#46439a', '#8c6fc2', '#f2a86b', '#ffeab4'], // lights out
  ['#120b2d', '#3b1762', '#8b1f7a', '#ea3a8b', '#ff8c6b', '#9ff2f5'], // neon city
  ['#3a1936', '#9d2441', '#e3503c', '#f59b4b', '#fbd37d', '#fff3d6'], // fun fair
  ['#0a2a47', '#0f5672', '#1f8f98', '#62c4aa', '#f3d581', '#fff3cf'], // under water
  ['#2e3b72', '#5d73b6', '#e27a61', '#f5b99c', '#f9ddc6', '#fffaf0'], // clouds
  ['#110f28', '#2b2652', '#4d407f', '#8c609c', '#e9a25b', '#ffeaa8'], // haunted castle
  ['#5a1f47', '#25817f', '#ee6389', '#f8a3ab', '#fbd9c0', '#fff8e8'], // candy land
  ['#2b2a40', '#8b402d', '#dd6b2f', '#f3ae40', '#d5dcc9', '#fbf3dc'], // building site
  ['#16314c', '#1f7088', '#41b1a5', '#f18b5b', '#fbd07d', '#fff5d6'], // south sea
  ['#22304f', '#3f66a8', '#e2674a', '#f0b94c', '#d3dee6', '#fbf7ea'], // sketchbook
  ['#14213f', '#1f4f74', '#c9353f', '#f08a3a', '#ffcf55', '#fff2cf'], // pinball
  ['#12291f', '#1f4b3c', '#2f6a54', '#5d9c86', '#b9dccb', '#f7f4e6'], // blackboard
];
// how light becomes ink: weight of red, green, blue, then the darkest and the brightest tone of the painting
export const TONES = [
  [0.3, 0.59, 0.11, 0.08, 1.09], [0.3, 0.59, 0.11, 0.05, 0.98], [0.8, 0.2, 0, 0.2, 1], [0.45, 0.45, 0.1, 0.02, 0.72], [0.35, 0.45, 0.2, 0.0, 0.72], [0.5, 0.5, 0, 0.0, 1.02],
  [0.3, 0.59, 0.11, 0.1, 1], [0.3, 0.4, 0.3, 0.03, 0.62], [0.4, 0.4, 0.2, 0.03, 0.85], [0.3, 0.59, 0.11, 0.1, 1], [0.3, 0.59, 0.11, 0.08, 1], [0.85, 0.15, 0, 0.28, 1.13],
  [0.35, 0.35, 0.3, 0.04, 0.62], [0.05, 0.95, 0, 0.26, 1.08], [0, 0.55, 0.45, 0.1, 1.12], [0.6, 0.4, 0, 0.1, 1.1],
  [0.3, 0.59, 0.11, 0, 1], [0.3, 0.59, 0.11, 0, 1], [0.3, 0.59, 0.11, 0, 1],
];
export const DEEP = { far: 0.05, mid: -0.05, prop: -0.03, floor: 0 }; // near things are printed darker than far ones
// the air of every world: all scenery fades into it. Only what one can ride on or hit keeps its full colour.
export const AIR = [
  '#f9d192', '#e3ebae', '#cfe6ee', '#341a3e', '#1f2756', '#4fa79d', '#fbe09a', '#222661',
  '#371660', '#fbcfae', '#0f5a75', '#e6e2f2', '#29244f', '#fddfd3', '#dbe2d0', '#ffdcb4',
  '#fbf7ea', '#1c4a70', '#1f4b3c',
];
export const PALE = { far: 0.62, mid: 0.58, prop: 0.45, floor: 0.45 }; // how much of it, the farther the more
