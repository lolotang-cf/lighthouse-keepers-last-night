// Render: every painted pixel. The scenes are drawn on one canvas with
// gradients, layered silhouettes and warm light — a painted look, no
// image files. The keeper, the hotspots and the weather are drawn here
// too, so a screenshot is the game itself, nothing else.
import { GROUND_Y, SCENES, VIEW, mulberry32 } from './config.js';
import { sceneHotspots } from './scenes.js';

const rand = mulberry32(1897);
const RAINDROPS = Array.from({ length: 90 }, () => ({
  x: rand() * VIEW.width, y: rand() * VIEW.height, len: 10 + rand() * 14, speed: 480 + rand() * 260,
}));
const STARS = Array.from({ length: 70 }, () => ({ x: rand() * VIEW.width, y: rand() * 260, r: 0.6 + rand() * 1.4 }));

function sky(ctx, top, mid, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function stars(ctx) {
  ctx.fillStyle = '#dfe8ff';
  for (const s of STARS) {
    ctx.globalAlpha = 0.35 + (s.r % 0.5);
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function moon(ctx, x, y) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, 60);
  g.addColorStop(0, 'rgba(235, 238, 210, 0.95)');
  g.addColorStop(0.35, 'rgba(220, 226, 190, 0.55)');
  g.addColorStop(1, 'rgba(220, 226, 190, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e9edcf';
  ctx.beginPath();
  ctx.arc(x, y, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d3d8b4';
  ctx.beginPath();
  ctx.arc(x - 7, y - 4, 5, 0, Math.PI * 2);
  ctx.arc(x + 8, y + 7, 4, 0, Math.PI * 2);
  ctx.fill();
}

function sea(ctx, y, base, foam) {
  const g = ctx.createLinearGradient(0, y, 0, VIEW.height);
  g.addColorStop(0, base);
  g.addColorStop(1, '#0a1220');
  ctx.fillStyle = g;
  ctx.fillRect(0, y, VIEW.width, VIEW.height - y);
  ctx.strokeStyle = foam;
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    const yy = y + 18 + row * 26;
    ctx.globalAlpha = 0.5 - row * 0.09;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 32) {
      const wave = Math.sin((x + row * 140) / 90) * 5;
      if (x === 0) ctx.moveTo(x, yy + wave);
      else ctx.lineTo(x, yy + wave);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function rain(ctx, dt, t) {
  ctx.strokeStyle = 'rgba(190, 205, 230, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (const d of RAINDROPS) {
    const y = (d.y + t * d.speed) % VIEW.height;
    ctx.moveTo(d.x, y);
    ctx.lineTo(d.x - 3, y + d.len);
  }
  ctx.stroke();
}

/** The keeper: a cloaked silhouette with a lantern, walking with a bob. */
function keeper(ctx, x, y, facing, bob, lit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  const sway = Math.sin(bob) * 2;
  // cloak
  ctx.fillStyle = '#1d2436';
  ctx.beginPath();
  ctx.moveTo(-13, 0);
  ctx.quadraticCurveTo(-16, -42, -6, -52);
  ctx.lineTo(6, -52);
  ctx.quadraticCurveTo(16, -42, 13, 0);
  ctx.closePath();
  ctx.fill();
  // head + hood
  ctx.fillStyle = '#232c42';
  ctx.beginPath();
  ctx.arc(0, -58, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath();
  ctx.arc(4, -59, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // legs
  ctx.strokeStyle = '#141a28';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -12);
  ctx.lineTo(-6 + sway, 0);
  ctx.moveTo(4, -12);
  ctx.lineTo(6 - sway, 0);
  ctx.stroke();
  // lantern arm
  ctx.strokeStyle = '#2a3247';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(8, -40);
  ctx.lineTo(20, -30);
  ctx.stroke();
  // lantern glow
  const g = ctx.createRadialGradient(22, -26, 2, 22, -26, 34);
  g.addColorStop(0, lit ? 'rgba(255, 214, 120, 0.95)' : 'rgba(255, 190, 90, 0.55)');
  g.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(22, -26, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2c14';
  ctx.fillRect(18, -34, 8, 14);
  ctx.fillStyle = '#ffd678';
  ctx.fillRect(20, -31, 4, 8);
  ctx.restore();
}

function hotspotRing(ctx, x, y, r, t, hovered, label) {
  const pulse = 1 + Math.sin(t * 3 + x) * 0.08;
  ctx.strokeStyle = hovered ? '#ffe9a8' : 'rgba(255, 214, 120, 0.75)';
  ctx.lineWidth = hovered ? 4 : 2.5;
  ctx.beginPath();
  ctx.arc(x, y, r * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = hovered ? 'rgba(255, 214, 120, 0.25)' : 'rgba(255, 214, 120, 0.08)';
  ctx.beginPath();
  ctx.arc(x, y, r * pulse, 0, Math.PI * 2);
  ctx.fill();
  if (label) {
    ctx.font = '600 15px Georgia, serif';
    const w = ctx.measureText(label).width + 18;
    ctx.fillStyle = 'rgba(12, 16, 28, 0.85)';
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - r - 34, w, 24, 6);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y - r - 22);
  }
}

function lighthouse(ctx, x, baseY, height, lit) {
  // body: warm white with red bands, tapering
  const wBottom = 92, wTop = 58;
  ctx.fillStyle = '#e8ddc8';
  ctx.beginPath();
  ctx.moveTo(x - wBottom / 2, baseY);
  ctx.lineTo(x - wTop / 2, baseY - height);
  ctx.lineTo(x + wTop / 2, baseY - height);
  ctx.lineTo(x + wBottom / 2, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a83a32';
  for (const band of [0.22, 0.52]) {
    const y0 = baseY - height * band;
    const y1 = baseY - height * (band + 0.12);
    const w0 = wBottom + (wTop - wBottom) * band;
    const w1 = wBottom + (wTop - wBottom) * (band + 0.12);
    ctx.beginPath();
    ctx.moveTo(x - w0 / 2, y0);
    ctx.lineTo(x - w1 / 2, y1);
    ctx.lineTo(x + w1 / 2, y1);
    ctx.lineTo(x + w0 / 2, y0);
    ctx.closePath();
    ctx.fill();
  }
  // gallery + lamp room
  ctx.fillStyle = '#2a2f3a';
  ctx.fillRect(x - 44, baseY - height - 26, 88, 26);
  ctx.fillStyle = lit ? '#ffe9a8' : '#3d4454';
  ctx.fillRect(x - 30, baseY - height - 58, 60, 32);
  ctx.strokeStyle = '#2a2f3a';
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 30, baseY - height - 58, 60, 32);
  ctx.beginPath();
  ctx.moveTo(x - 34, baseY - height - 58);
  ctx.lineTo(x, baseY - height - 76);
  ctx.lineTo(x + 34, baseY - height - 58);
  ctx.closePath();
  ctx.fillStyle = '#a83a32';
  ctx.fill();
  if (lit) {
    const g = ctx.createRadialGradient(x, baseY - height - 42, 6, x, baseY - height - 42, 130);
    g.addColorStop(0, 'rgba(255, 232, 160, 0.9)');
    g.addColorStop(1, 'rgba(255, 232, 160, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, baseY - height - 42, 130, 0, Math.PI * 2);
    ctx.fill();
  }
  // door + warm window
  ctx.fillStyle = '#3d2c1c';
  ctx.beginPath();
  ctx.roundRect(x - 16, baseY - 52, 32, 52, 8);
  ctx.fill();
  ctx.fillStyle = '#ffcf6e';
  ctx.fillRect(x - 26, baseY - 150, 14, 20);
  ctx.fillRect(x + 12, baseY - 150, 14, 20);
}

function cottage(ctx, x, baseY) {
  ctx.fillStyle = '#4a3a28';
  ctx.fillRect(x - 110, baseY - 120, 220, 120);
  ctx.beginPath();
  ctx.moveTo(x - 126, baseY - 118);
  ctx.lineTo(x, baseY - 176);
  ctx.lineTo(x + 126, baseY - 118);
  ctx.closePath();
  ctx.fillStyle = '#33261a';
  ctx.fill();
  ctx.fillStyle = '#ffcf6e';
  ctx.fillRect(x - 88, baseY - 96, 30, 36);
  ctx.fillRect(x + 58, baseY - 96, 30, 36);
  ctx.strokeStyle = '#2c2114';
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 88, baseY - 96, 30, 36);
  ctx.strokeRect(x + 58, baseY - 96, 30, 36);
  ctx.fillStyle = '#3d2c1c';
  ctx.beginPath();
  ctx.roundRect(x - 18, baseY - 62, 36, 62, 8);
  ctx.fill();
  // chimney + smoke
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(x + 66, baseY - 196, 22, 50);
  ctx.fillStyle = 'rgba(200, 205, 215, 0.35)';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(x + 77 + i * 8, baseY - 210 - i * 16, 9 + i * 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintCliff(ctx, state, t, hoveredId, showAllRings) {
  sky(ctx, '#0d1526', '#1c2a44', '#3a2f33');
  stars(ctx);
  moon(ctx, 1060, 110);
  sea(ctx, 470, '#16283e', 'rgba(180, 205, 230, 0.5)');
  // rocks
  ctx.fillStyle = '#131a24';
  ctx.beginPath();
  ctx.moveTo(760, 470);
  ctx.lineTo(830, 400);
  ctx.lineTo(900, 470);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(980, 470);
  ctx.lineTo(1050, 420);
  ctx.lineTo(1120, 470);
  ctx.closePath();
  ctx.fill();
  // rowboat
  ctx.fillStyle = '#5a3a26';
  ctx.beginPath();
  ctx.moveTo(790, 545);
  ctx.quadraticCurveTo(830, 575, 880, 545);
  ctx.lineTo(868, 530);
  ctx.lineTo(802, 530);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a2416';
  ctx.lineWidth = 3;
  ctx.stroke();
  // gull
  ctx.strokeStyle = '#dfe8ff';
  ctx.lineWidth = 2.5;
  const gy = 150 + Math.sin(t * 1.4) * 6;
  ctx.beginPath();
  ctx.moveTo(606, gy);
  ctx.quadraticCurveTo(614, gy - 8, 622, gy);
  ctx.quadraticCurveTo(630, gy - 8, 638, gy);
  ctx.stroke();
  // ground
  ctx.fillStyle = '#232a1e';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.quadraticCurveTo(640, 520, 1280, 560);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e3626';
  ctx.beginPath();
  ctx.moveTo(0, 596);
  ctx.quadraticCurveTo(640, 566, 1280, 596);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  // buildings
  lighthouse(ctx, 250, 600, 330, state.flags.lampLit);
  cottage(ctx, 1010, 600);
  // light beam when lit
  if (state.flags.lampLit) {
    const angle = Math.sin(t * 0.5) * 0.5;
    ctx.save();
    ctx.translate(250, 600 - 330 - 42);
    ctx.rotate(angle);
    const g = ctx.createLinearGradient(0, 0, 700, 0);
    g.addColorStop(0, 'rgba(255, 232, 160, 0.55)');
    g.addColorStop(1, 'rgba(255, 232, 160, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(700, -90);
    ctx.lineTo(700, 90);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  rain(ctx, 0.016, t);
  keeper(ctx, state.keeper.x, GROUND_Y, state.keeper.facing, state.keeper.bob, state.flags.lampLit);
  drawHotspots(ctx, state, t, hoveredId, showAllRings);
}

function paintCottage(ctx, state, t, hoveredId, showAllRings) {
  // warm interior
  sky(ctx, '#2a1d12', '#3d2817', '#241708');
  ctx.fillStyle = '#4a3320';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#3a2818';
  for (let x = 0; x < VIEW.width; x += 90) ctx.fillRect(x, 0, 4, VIEW.height);
  // window with rain + sill the cat sleeps on
  ctx.fillStyle = '#0d1526';
  ctx.beginPath();
  ctx.roundRect(900, 120, 200, 180, 10);
  ctx.fill();
  ctx.strokeStyle = '#6a4a28';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.fillStyle = '#6a4a28';
  ctx.fillRect(888, 300, 224, 12);
  ctx.strokeStyle = 'rgba(190, 205, 230, 0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i += 1) {
    const rx = 920 + ((i * 37) % 160);
    const ry = 140 + ((i * 53 + Math.floor(t * 300)) % 140);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 3, ry + 14);
    ctx.stroke();
  }
  // the rag on its peg by the fire (until taken)
  if (!state.flags.ragTaken) {
    ctx.fillStyle = '#6a5a34';
    ctx.beginPath();
    ctx.arc(235, 352, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9b896';
    ctx.beginPath();
    ctx.moveTo(222, 356);
    ctx.lineTo(248, 356);
    ctx.lineTo(246, 394);
    ctx.lineTo(224, 394);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(60, 55, 40, 0.6)';
    ctx.beginPath();
    ctx.moveTo(228, 366);
    ctx.lineTo(242, 366);
    ctx.moveTo(227, 378);
    ctx.lineTo(241, 378);
    ctx.stroke();
  }
  // floor
  ctx.fillStyle = '#33241a';
  ctx.fillRect(0, 560, VIEW.width, 160);
  // fireplace
  const fire = 0.7 + Math.sin(t * 7) * 0.15 + Math.sin(t * 13) * 0.08;
  const fg = ctx.createRadialGradient(330, 470, 10, 330, 470, 150);
  fg.addColorStop(0, `rgba(255, 170, 60, ${0.55 * fire})`);
  fg.addColorStop(1, 'rgba(255, 170, 60, 0)');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(330, 470, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(270, 380, 120, 180);
  ctx.fillStyle = '#1a0f08';
  ctx.beginPath();
  ctx.roundRect(295, 450, 70, 90, 8);
  ctx.fill();
  ctx.fillStyle = `rgba(255, ${140 + Math.floor(fire * 60)}, 40, 0.95)`;
  ctx.beginPath();
  ctx.moveTo(310, 540);
  ctx.quadraticCurveTo(320, 490 - fire * 20, 330, 500);
  ctx.quadraticCurveTo(340, 490 - fire * 20, 350, 540);
  ctx.closePath();
  ctx.fill();
  // Tomas, dozing in his chair beside the fire
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.roundRect(400, 400, 70, 120, 12);
  ctx.fill();
  ctx.fillStyle = '#6a5a44';
  ctx.beginPath();
  ctx.arc(435, 395, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8cdb8';
  ctx.beginPath();
  ctx.arc(435, 388, 16, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath();
  ctx.arc(442, 396, 2, 0, Math.PI * 2);
  ctx.fill();
  // rug + wall candle, for warmth
  ctx.fillStyle = '#5a2a26';
  ctx.beginPath();
  ctx.ellipse(640, 648, 180, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a3a30';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 648, 150, 18, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#6a4a28';
  ctx.fillRect(696, 220, 8, 26);
  const cg = ctx.createRadialGradient(700, 208, 2, 700, 208, 30);
  cg.addColorStop(0, 'rgba(255, 200, 90, 0.9)');
  cg.addColorStop(1, 'rgba(255, 200, 90, 0)');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(700, 208, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd678';
  ctx.beginPath();
  ctx.ellipse(700, 210, 4, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // table + fish
  ctx.fillStyle = '#4a3520';
  ctx.fillRect(740, 500, 180, 16);
  ctx.fillRect(760, 516, 12, 60);
  ctx.fillRect(888, 516, 12, 60);
  if (!state.flags.fishTaken) {
    ctx.fillStyle = '#b8c4c9';
    ctx.beginPath();
    ctx.ellipse(830, 492, 26, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a6a72';
    ctx.beginPath();
    ctx.moveTo(856, 492);
    ctx.lineTo(870, 482);
    ctx.lineTo(870, 502);
    ctx.closePath();
    ctx.fill();
  }
  // drawer
  ctx.fillStyle = '#5a3d22';
  ctx.fillRect(580, 440, 90, 110);
  ctx.strokeStyle = '#33241a';
  ctx.lineWidth = 3;
  ctx.strokeRect(580, 440, 90, 110);
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(592, 452, 66, 34);
  ctx.fillRect(592, 496, 66, 34);
  // barrel
  ctx.fillStyle = '#6a4a28';
  ctx.beginPath();
  ctx.ellipse(160, 560, 46, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(114, 470, 92, 92);
  ctx.beginPath();
  ctx.ellipse(160, 470, 46, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2a16';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(114, 500);
  ctx.lineTo(206, 500);
  ctx.moveTo(114, 530);
  ctx.lineTo(206, 530);
  ctx.stroke();
  // logbook on the desk
  ctx.fillStyle = '#7a2a22';
  ctx.fillRect(1100, 280, 60, 44);
  ctx.fillStyle = '#e8ddc8';
  ctx.fillRect(1106, 286, 48, 32);
  // cat on the windowsill (until fed)
  if (!state.flags.catFed) {
    ctx.fillStyle = '#3a3a44';
    ctx.beginPath();
    ctx.ellipse(985, 296, 34, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(1014, 284, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(1006, 274);
    ctx.lineTo(1008, 262);
    ctx.lineTo(1014, 272);
    ctx.closePath();
    ctx.fill();
    // the crank handle under the cat
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(960, 310);
    ctx.lineTo(1000, 310);
    ctx.stroke();
  }
  // the crank handle, left on the sill once Pip has gone to the fire
  if (state.flags.catFed && !state.flags.crankTaken) {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(960, 310);
    ctx.lineTo(1000, 310);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(962, 306, 5, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Pip by the fire once fed, purring where Tomas can reach her
  if (state.flags.catFed) {
    ctx.fillStyle = '#3a3a44';
    ctx.beginPath();
    ctx.ellipse(452, 588, 28, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(476, 580, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(470, 572);
    ctx.lineTo(472, 562);
    ctx.lineTo(477, 571);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3a3a44';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(426, 586);
    ctx.quadraticCurveTo(410, 578, 416, 564);
    ctx.stroke();
  }
  // door out
  ctx.fillStyle = '#2c2114';
  ctx.beginPath();
  ctx.roundRect(70, 300, 64, 260, 10);
  ctx.fill();
  keeper(ctx, state.keeper.x, GROUND_Y, state.keeper.facing, state.keeper.bob, false);
  drawHotspots(ctx, state, t, hoveredId, showAllRings);
}

function paintLamp(ctx, state, t, hoveredId, showAllRings) {
  // round lamp room
  sky(ctx, '#1a2436', '#28364e', '#333a48');
  ctx.fillStyle = '#3d4757';
  ctx.beginPath();
  ctx.arc(640, 360, 330, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1a2029';
  ctx.lineWidth = 10;
  ctx.stroke();
  // great window
  ctx.fillStyle = '#0a1220';
  ctx.beginPath();
  ctx.roundRect(1000, 140, 180, 220, 12);
  ctx.fill();
  ctx.strokeStyle = '#4a5568';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(180, 205, 230, 0.5)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row += 1) {
    ctx.beginPath();
    for (let x = 1010; x <= 1170; x += 20) {
      const y = 300 + row * 24 + Math.sin((x + t * 40) / 40) * 4;
      if (x === 1010) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // the midnight ship, safe in the beam once the lamp burns
  if (state.flags.lampLit) {
    ctx.fillStyle = '#0e1622';
    ctx.beginPath();
    ctx.moveTo(1030, 300);
    ctx.lineTo(1150, 300);
    ctx.lineTo(1132, 318);
    ctx.lineTo(1048, 318);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(1082, 268, 6, 34);
    ctx.fillRect(1062, 282, 34, 18);
    ctx.fillStyle = '#ffd678';
    for (const px of [1048, 1072, 1096, 1120]) {
      ctx.beginPath();
      ctx.arc(px, 309, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // floor
  ctx.fillStyle = '#1e242e';
  ctx.beginPath();
  ctx.ellipse(640, 620, 330, 60, 0, 0, Math.PI * 2);
  ctx.fill();
  // the great lamp: brass base + Fresnel lens
  ctx.fillStyle = '#6a5a34';
  ctx.fillRect(590, 480, 100, 60);
  ctx.fillStyle = '#8a743f';
  ctx.fillRect(570, 460, 140, 22);
  const lit = state.flags.lampLit;
  const lens = ctx.createRadialGradient(640, 330, 10, 640, 330, 150);
  if (lit) {
    lens.addColorStop(0, 'rgba(255, 240, 180, 0.98)');
    lens.addColorStop(0.5, 'rgba(255, 210, 100, 0.5)');
    lens.addColorStop(1, 'rgba(255, 210, 100, 0)');
  } else {
    lens.addColorStop(0, 'rgba(120, 140, 170, 0.5)');
    lens.addColorStop(1, 'rgba(120, 140, 170, 0)');
  }
  ctx.fillStyle = lens;
  ctx.beginPath();
  ctx.arc(640, 330, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = lit ? '#fff3c4' : '#5a6a80';
  ctx.beginPath();
  ctx.arc(640, 330, 78, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a3a44';
  ctx.lineWidth = 5;
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(640 + Math.cos(a) * 78, 330 + Math.sin(a) * 78);
    ctx.lineTo(640 + Math.cos(a) * 96, 330 + Math.sin(a) * 96);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(640, 330, 96, 0, Math.PI * 2);
  ctx.stroke();
  // glass highlights on the lens, so the dark lamp still reads as glass
  ctx.strokeStyle = 'rgba(220, 230, 245, 0.35)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(596, 372);
  ctx.lineTo(636, 288);
  ctx.moveTo(622, 386);
  ctx.lineTo(664, 306);
  ctx.stroke();
  // soot: black streaks across the lens until someone wipes it clean
  if (!state.flags.lensClean && !lit) {
    ctx.fillStyle = 'rgba(18, 16, 12, 0.55)';
    for (const [sx, sy, sr] of [[610, 300, 22], [660, 280, 18], [640, 350, 26], [690, 330, 16], [600, 360, 14]]) {
      ctx.beginPath();
      ctx.ellipse(sx, sy, sr, sr * 0.6, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // a wiped lens shines: one bright diagonal sheen
  if (state.flags.lensClean && !lit) {
    ctx.strokeStyle = 'rgba(230, 240, 255, 0.6)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(600, 380);
    ctx.lineTo(668, 282);
    ctx.stroke();
  }
  if (lit) {
    // rotating beam
    const angle = t * 0.6;
    ctx.save();
    ctx.translate(640, 330);
    ctx.rotate(angle);
    const g = ctx.createLinearGradient(0, 0, 640, 0);
    g.addColorStop(0, 'rgba(255, 232, 160, 0.6)');
    g.addColorStop(1, 'rgba(255, 232, 160, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(640, -110);
    ctx.lineTo(640, 110);
    ctx.lineTo(0, 18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // crank socket
  ctx.fillStyle = '#4a5568';
  ctx.fillRect(400, 500, 60, 50);
  if (state.flags.crankInstalled) {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(430, 500, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(430, 500);
    ctx.lineTo(470, 470);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#1a2029';
    ctx.beginPath();
    ctx.arc(430, 500, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  // reservoir
  ctx.fillStyle = '#3a4a5a';
  ctx.beginPath();
  ctx.roundRect(820, 470, 90, 80, 8);
  ctx.fill();
  if (state.flags.lampFilled) {
    ctx.fillStyle = '#2a1f0e';
    ctx.fillRect(828, 500, 74, 42);
  }
  // stairs down: a lit doorway with steps
  ctx.fillStyle = '#4a5568';
  ctx.beginPath();
  ctx.roundRect(100, 500, 70, 120, 10);
  ctx.fill();
  ctx.strokeStyle = '#6a7688';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(108, 530 + i * 20);
    ctx.lineTo(162, 530 + i * 20);
    ctx.stroke();
  }
  keeper(ctx, state.keeper.x, GROUND_Y, state.keeper.facing, state.keeper.bob, lit);
  drawHotspots(ctx, state, t, hoveredId, showAllRings);
}

function drawHotspots(ctx, state, t, hoveredId, showAllRings) {
  for (const h of sceneHotspots(state.scene, state)) {
    const hovered = h.id === hoveredId;
    if (showAllRings || hovered) {
      hotspotRing(ctx, h.x, h.y, h.r, t, hovered, hovered || showAllRings ? h.label : null);
    }
  }
}

/** Paint the whole frame for `state` at time `t` (seconds). */
export function render(ctx, state, t, hoveredId, showAllRings) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (state.scene === SCENES.CLIFF) paintCliff(ctx, state, t, hoveredId, showAllRings);
  else if (state.scene === SCENES.COTTAGE) paintCottage(ctx, state, t, hoveredId, showAllRings);
  else paintLamp(ctx, state, t, hoveredId, showAllRings);
  if (state.flags.won) {
    ctx.fillStyle = 'rgba(10, 14, 24, 0.45)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '700 54px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE SHIP IS SAVED', 640, 300);
    ctx.font = '400 22px Georgia, serif';
    ctx.fillStyle = '#e8ddc8';
    const seconds = state.wonAt ? Math.round((state.wonAt - state.startedAt) / 1000) : 0;
    ctx.fillText(`The lamp burns again — lit in ${seconds} seconds. Click to play again.`, 640, 348);
  }
}
