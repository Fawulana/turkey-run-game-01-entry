// Gobble & Bolt — every character and prop, drawn in code on the canvas.
// One clear job per function: the turkey, the farmer, the oven, the flying
// carving knife, the pitchfork, the fence, the hay bale to hide in, the
// corn and pumpkins to grab, and the scrolling autumn backdrop.

import { GROUND_Y, VIEW_WIDTH } from './config.js';

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

// The hero. frame drives the leg cycle; ducking squashes the body low;
// flapping lifts the little wings when the turkey double-jumps.
export function drawTurkey(ctx, x, y, options) {
  const { frame = 0, ducking = false, flapping = false, invulnerable = false } = options;
  ctx.save();
  if (invulnerable && Math.floor(performance.now() / 90) % 2 === 0) ctx.globalAlpha = 0.35;
  const squash = ducking ? 0.68 : 1;
  ctx.translate(x, y);
  ctx.scale(1, squash);
  // tail fan: five feathers in autumn reds and golds
  const fan = ['#b3402a', '#d96c2c', '#e9a13b', '#d96c2c', '#b3402a'];
  for (let i = 0; i < 5; i++) {
    const angle = -0.9 + i * 0.42;
    ctx.save();
    ctx.translate(-16, -34);
    ctx.rotate(angle);
    ellipse(ctx, -16, 0, 20, 7.5, fan[i]);
    ctx.restore();
  }
  // legs, alternating with the run cycle
  ctx.strokeStyle = '#e08a1e';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const legSwing = Math.sin(frame * 0.55) * 10;
  ctx.beginPath();
  ctx.moveTo(-4, -14); ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(8, -14); ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();
  // plump body
  ellipse(ctx, 0, -30, 27, 21, '#8a5a33');
  ellipse(ctx, 4, -26, 19, 14, '#a9713f');
  // wing: tucked, or spread wide while flapping
  ctx.save();
  ctx.translate(-2, -32);
  ctx.rotate(flapping ? -0.85 + Math.sin(frame * 0.9) * 0.3 : 0.25);
  ellipse(ctx, -8, 0, 15, 7, '#6f4525');
  ctx.restore();
  // long neck and head, stretched forward in a panic
  ctx.strokeStyle = '#7d94a6';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(18, -40);
  ctx.quadraticCurveTo(30, -52, 36, -50);
  ctx.stroke();
  ellipse(ctx, 39, -50, 10, 8.5, '#8fa9ba');
  // wattle and beak
  ellipse(ctx, 42, -43, 3.4, 6, '#d23b2e');
  ctx.fillStyle = '#f2a71b';
  ctx.beginPath();
  ctx.moveTo(47, -52); ctx.lineTo(58, -49); ctx.lineTo(47, -46);
  ctx.closePath(); ctx.fill();
  // wide panicked eye
  ellipse(ctx, 41, -52, 3.4, 3.4, '#ffffff');
  ellipse(ctx, 42.4, -52, 1.8, 1.8, '#1c1710');
  ctx.restore();
}

// The villain: overalls, boots, and a carving knife already in hand.
// reach is 0..1 — how close his grab is to landing.
export function drawFarmer(ctx, x, y, options) {
  const { frame = 0, reach = 0 } = options;
  ctx.save();
  ctx.translate(x, y);
  const bob = Math.abs(Math.sin(frame * 0.5)) * 4;
  ctx.translate(0, -bob);
  // boots and legs, pounding the dirt
  ctx.strokeStyle = '#3c4a63';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  const stride = Math.sin(frame * 0.5) * 13;
  ctx.beginPath();
  ctx.moveTo(-6, -34); ctx.lineTo(-6 + stride, 0);
  ctx.moveTo(8, -34); ctx.lineTo(8 - stride, 0);
  ctx.stroke();
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(-14 + stride, -4, 15, 6);
  ctx.fillRect(1 - stride, -4, 15, 6);
  // overalls and shirt
  roundRect(ctx, -17, -78, 36, 48, 7, '#3c5a8a');
  roundRect(ctx, -17, -96, 36, 24, 7, '#c94f30');
  // reaching arm with the carving knife
  ctx.strokeStyle = '#e8b48c';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(14, -88);
  ctx.lineTo(30 + reach * 16, -74);
  ctx.stroke();
  drawKnifeBlade(ctx, 34 + reach * 16, -76, 0.5);
  // trailing arm pumping
  ctx.beginPath();
  ctx.moveTo(-14, -88);
  ctx.lineTo(-28, -66 + Math.sin(frame * 0.5) * 6);
  ctx.stroke();
  // head, straw hat, furious face
  ellipse(ctx, 1, -108, 13, 12, '#e8b48c');
  ctx.fillStyle = '#e9c46a';
  ctx.fillRect(-18, -120, 38, 6);
  roundRect(ctx, -10, -130, 22, 11, 3, '#e9c46a');
  ctx.strokeStyle = '#5b3a1e';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); // angry brows
  ctx.moveTo(-6, -111); ctx.lineTo(0, -108);
  ctx.moveTo(9, -111); ctx.lineTo(3, -108);
  ctx.stroke();
  ellipse(ctx, -2, -106, 1.7, 1.7, '#1c1710');
  ellipse(ctx, 6, -106, 1.7, 1.7, '#1c1710');
  ctx.beginPath(); // open shouting mouth
  ctx.ellipse(2, -99, 4, 3, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#7a2d20';
  ctx.fill();
  ctx.restore();
}

// A standalone carving-knife blade, handle first, used by the farmer's
// hand and by the flying knives the player must duck.
export function drawKnifeBlade(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(-4, -3, 10, 6); // handle
  const blade = ctx.createLinearGradient(6, 0, 34, 0);
  blade.addColorStop(0, '#dfe6ec');
  blade.addColorStop(1, '#9fb2c1');
  ctx.fillStyle = blade;
  ctx.beginPath();
  ctx.moveTo(6, -5);
  ctx.lineTo(30, -4);
  ctx.quadraticCurveTo(38, 0, 30, 4);
  ctx.lineTo(6, 5);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawFlyingKnife(ctx, x, y, spin) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(spin) * 0.25);
  drawKnifeBlade(ctx, 0, 0, 0);
  ctx.restore();
}

// The oven: squat, iron-black, fire glowing in its open mouth. Jump it —
// its chimney is too hot to land on and its door is worse.
export function drawOven(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  roundRect(ctx, -30, -64, 62, 64, 6, '#33393f');
  roundRect(ctx, -30, -64, 62, 12, 6, '#4a545e');
  ctx.fillStyle = '#22282d';
  ctx.fillRect(14, -88, 12, 26); // chimney
  const flicker = Math.sin(time * 0.02 + x) * 3;
  ctx.fillStyle = 'rgba(160,160,160,0.5)'; // smoke puff
  ctx.beginPath();
  ctx.ellipse(20, -96 + flicker * 0.4, 8 + flicker, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // firebox mouth with live flames
  roundRect(ctx, -20, -42, 42, 34, 5, '#160f0a');
  ctx.fillStyle = '#e25822';
  ctx.beginPath();
  ctx.moveTo(-16, -9);
  ctx.quadraticCurveTo(-10, -30 - flicker, -4, -12);
  ctx.quadraticCurveTo(1, -34 - flicker, 7, -13);
  ctx.quadraticCurveTo(12, -27, 17, -9);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f6a821';
  ctx.beginPath();
  ctx.moveTo(-8, -9);
  ctx.quadraticCurveTo(-3, -22 - flicker * 0.6, 2, -11);
  ctx.quadraticCurveTo(6, -20, 10, -9);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', 1, -56 + 40);
  ctx.restore();
}

export function drawPitchfork(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-4, -52); ctx.stroke();
  ctx.strokeStyle = '#c8d2da';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-13, -46); ctx.lineTo(-13, -66);
  ctx.moveTo(-4, -52); ctx.lineTo(-4, -70);
  ctx.moveTo(5, -46); ctx.lineTo(5, -66);
  ctx.moveTo(-13, -46); ctx.quadraticCurveTo(-4, -40, 5, -46);
  ctx.stroke();
  ctx.restore();
}

export function drawFence(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#a9713f';
  ctx.fillRect(-24, -34, 50, 7);
  ctx.fillRect(-24, -18, 50, 7);
  ctx.fillStyle = '#8a5a2b';
  for (const px of [-22, -2, 18]) {
    ctx.beginPath();
    ctx.moveTo(px, 0); ctx.lineTo(px, -44); ctx.lineTo(px + 5, -50); ctx.lineTo(px + 10, -44); ctx.lineTo(px + 10, 0);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// A hay bale: hop on it, or hold Down beside it to hide — the farmer
// loses the scent while the turkey is tucked inside the straw.
export function drawHayBale(ctx, x, y, hiding) {
  ctx.save();
  ctx.translate(x, y);
  ellipse(ctx, 0, -22, 34, 24, '#e3b94e');
  ellipse(ctx, 0, -22, 25, 17, '#eec95f');
  ctx.strokeStyle = '#c79a35';
  ctx.lineWidth = 2;
  for (const r of [8, 14, 20]) {
    ctx.beginPath(); ctx.ellipse(0, -22, r + 6, r, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = '#b3402a';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-30, -30); ctx.lineTo(30, -30); ctx.stroke();
  if (hiding) {
    ctx.fillStyle = '#5b3a1e';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('shhh…', 0, -58);
  }
  ctx.restore();
}

export function drawCorn(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 0.005 + x * 0.05) * 3);
  ctx.rotate(0.5);
  ellipse(ctx, 0, 0, 7, 15, '#f6c945');
  ctx.fillStyle = '#e9a13b';
  for (let row = -10; row <= 10; row += 5) {
    ctx.fillRect(-6, row, 3, 3); ctx.fillRect(1, row, 3, 3);
  }
  ctx.strokeStyle = '#5e8c3f';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-4, 12); ctx.quadraticCurveTo(-12, 20, -6, 24); ctx.stroke();
  ctx.restore();
}

export function drawPumpkin(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 0.004 + x * 0.04) * 2);
  ellipse(ctx, 0, -12, 17, 13, '#e07a1f');
  ctx.strokeStyle = '#b85c12';
  ctx.lineWidth = 2;
  for (const off of [-9, 0, 9]) {
    ctx.beginPath(); ctx.ellipse(off, -12, 5, 12, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#5e8c3f';
  ctx.fillRect(-2.5, -29, 5, 7);
  ctx.restore();
}

// The freedom gate at the end of the run: an open barn door with daylight
// and a "FREE!" banner strung over it.
export function drawFreedomGate(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#fff3c4';
  ctx.fillRect(-6, -150, 96, 150);
  ctx.fillStyle = '#b3402a';
  ctx.fillRect(-16, -160, 10, 160);
  ctx.fillRect(90, -160, 10, 160);
  ctx.fillRect(-16, -160, 116, 10);
  ctx.save();
  ctx.rotate(0.5);
  ctx.fillStyle = '#a33327';
  ctx.fillRect(-24, -148, 52, 140);
  ctx.restore();
  ctx.fillStyle = '#2e7d46';
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREE!', 42, -168);
  ctx.restore();
}

// Scrolling backdrop: sky gradient, sun, far hills, a barn and windmill in
// the farmyard, pumpkins in the patch, and the farmhouse kitchen looming
// in the last zone — then the dirt track with its dashed centre line.
export function drawBackground(ctx, zone, scrollX, distance) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, zone.sky);
  sky.addColorStop(1, '#f9d976');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_WIDTH, GROUND_Y);
  ellipse(ctx, 852, 74, 34, 34, '#ffe9a3'); // low autumn sun
  ellipse(ctx, 852, 74, 26, 26, '#ffd23e');
  // far hills, slow parallax
  ctx.fillStyle = zone.hill;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_WIDTH; x += 40) {
    const hillX = x + (scrollX * 0.25 % 40);
    ctx.lineTo(x, GROUND_Y - 92 - Math.sin((hillX + x) * 0.012) * 26);
  }
  ctx.lineTo(VIEW_WIDTH, GROUND_Y);
  ctx.closePath(); ctx.fill();
  drawLandmarks(ctx, scrollX, distance);
  // ground
  ctx.fillStyle = zone.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 540 - GROUND_Y);
  ctx.fillStyle = 'rgba(255,235,190,0.35)';
  const dashOffset = -(scrollX % 64);
  for (let x = dashOffset; x < VIEW_WIDTH; x += 64) ctx.fillRect(x, GROUND_Y + 34, 34, 5);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 4);
}

function drawLandmarks(ctx, scrollX, distance) {
  const spacing = 620;
  const base = -Math.floor(scrollX / spacing) * 0 + -(scrollX % spacing);
  for (let i = -1; i < 3; i++) {
    const x = base + i * spacing + 300;
    if (distance < 380) drawBarn(ctx, x, GROUND_Y);
    else if (distance < 780) drawPumpkinPatchSign(ctx, x, GROUND_Y);
    else drawFarmhouse(ctx, x, GROUND_Y);
  }
}

function drawBarn(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#a33327';
  ctx.fillRect(-52, -86, 104, 86);
  ctx.fillStyle = '#7e271e';
  ctx.beginPath();
  ctx.moveTo(-62, -86); ctx.lineTo(0, -126); ctx.lineTo(62, -86);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#f3e2c7';
  ctx.lineWidth = 4;
  ctx.strokeRect(-18, -52, 36, 52);
  ctx.beginPath(); ctx.moveTo(-18, -52); ctx.lineTo(18, 0); ctx.moveTo(18, -52); ctx.lineTo(-18, 0); ctx.stroke();
  ctx.restore();
}

function drawPumpkinPatchSign(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(-4, -64, 8, 64);
  roundRect(ctx, -62, -96, 124, 34, 5, '#a9713f');
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PUMPKIN PATCH', 0, -74);
  drawPumpkin(ctx, -34, 0, 0);
  drawPumpkin(ctx, 30, 0, 900);
  ctx.restore();
}

function drawFarmhouse(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#e8dcc3';
  ctx.fillRect(-58, -104, 116, 104);
  ctx.fillStyle = '#54324a';
  ctx.beginPath();
  ctx.moveTo(-70, -104); ctx.lineTo(0, -148); ctx.lineTo(70, -104);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffb347'; // warm kitchen windows — danger glows inside
  ctx.fillRect(-40, -78, 24, 24);
  ctx.fillRect(18, -78, 24, 24);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(-9, -62, 18, 62);
  ctx.restore();
}
