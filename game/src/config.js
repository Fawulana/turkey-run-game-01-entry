// Gobble & Bolt — tuning constants for the whole game.
// Everything that decides how fast, how far and how hard lives here so the
// other modules stay about behaviour, not magic numbers.

export const VIEW_WIDTH = 960;
export const VIEW_HEIGHT = 540;
export const GROUND_Y = 452; // y of the dirt line the runners stand on

export const ESCAPE_DISTANCE = 1200; // metres to the open gate: run this far and you are free
export const START_LIVES = 3;

export const GRAVITY = 2400; // px per second squared, snappy arcade fall
export const JUMP_VELOCITY = -880; // first hop
export const DOUBLE_JUMP_VELOCITY = -760; // mid-air flap hop, a little weaker
export const FAST_FALL_VELOCITY = 1150; // pressing down mid-air slams the turkey home

export const BASE_SPEED = 265; // world scroll, px per second at the gun
export const MAX_SPEED = 560; // world scroll once the kitchen run is in full panic
export const SPEED_RAMP = 0.055; // extra px/s of scroll for every metre covered
export const DASH_MULTIPLIER = 1.55; // scroll burst while dashing
export const DASH_SECONDS = 0.32;
export const DASH_COOLDOWN = 1.15;

export const FARMER_START_GAP = 0.62; // 0 = caught, 1 = farmer lost far behind
export const FARMER_BASE_GAIN = 0.011; // gap the farmer claws back per second, grows with distance
export const FARMER_STUMBLE_COST = 0.16; // gap lost when the turkey trips on an obstacle
export const FARMER_HIDE_REGAIN = 0.30; // gap regained per second hidden in a hay bale
export const FARMER_DASH_REGAIN = 0.10; // gap regained per second while dashing

export const SCORE_PER_METRE = 1;
export const CORN_SCORE = 25;
export const PUMPKIN_SCORE = 100;

export const ZONES = [
  { until: 400, name: 'The Farmyard', sky: '#f7b267', hill: '#e07a3f', ground: '#8a5a2b' },
  { until: 800, name: 'Pumpkin Patch', sky: '#f4845f', hill: '#c94f30', ground: '#74391d' },
  { until: ESCAPE_DISTANCE + 1, name: 'The Kitchen Run', sky: '#7a4a63', hill: '#54324a', ground: '#40222e' },
];

export function zoneAt(distance) {
  for (const zone of ZONES) if (distance < zone.until) return zone;
  return ZONES[ZONES.length - 1];
}
