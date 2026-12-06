// The painter: one room, drawn fresh every frame on a 2D canvas.
// The scene is the whole game — it must read in a still screenshot, so
// every hotspot carries a label, the dialogue box is always visible in
// play, and the inventory strip is always on screen.
import { H, HOTSPOTS, TINS, W } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_DAWN = 'dawn';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  fit();
  window.addEventListener('resize', fit);

  // ---- room ------------------------------------------------------------
  function drawRoom(s) {
    // Walls: warm wood, darker at the edges.
    const wall = ctx.createLinearGradient(0, 0, 0, H);
    wall.addColorStop(0, '#7a5233');
    wall.addColorStop(0.75, '#5d3d24');
    wall.addColorStop(1, '#4a2f1c');
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, H);
    // Floor boards.
    ctx.fillStyle = '#3d2716';
    ctx.fillRect(0, 620, W, 180);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    for (let y = 640; y < H; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    // Beams.
    ctx.fillStyle = '#4a2f1c';
    ctx.fillRect(0, 0, W, 26);
    ctx.fillRect(0, 330, W, 14);

    drawWindow(s);
    drawShelf(s);
    drawRack(s);
    drawCounter(s);
    drawStove(s);
    drawTable(s);
    drawCat(s);
    drawMina(s);
    drawGhost(s);
    drawLanterns(s);
  }

  function drawWindow(s) {
    // Arched window: the rainy night outside, dawn gold when the game ends.
    const cx = 640;
    const top = 56;
    const w = 260;
    const h = 280;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, top + h);
    ctx.lineTo(cx - w / 2, top + 90);
    ctx.quadraticCurveTo(cx - w / 2, top, cx, top);
    ctx.quadraticCurveTo(cx + w / 2, top, cx + w / 2, top + 90);
    ctx.lineTo(cx + w / 2, top + h);
    ctx.closePath();
    ctx.clip();
    const dawn = s.screen === SCREEN_DAWN ? s.dawnT : 0;
    const sky = ctx.createLinearGradient(0, top, 0, top + h);
    if (dawn > 0.5) {
      sky.addColorStop(0, '#f7c873');
      sky.addColorStop(1, '#e8905a');
    } else {
      sky.addColorStop(0, '#16233f');
      sky.addColorStop(1, '#2c4a72');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(cx - w / 2, top, w, h);
    // Moon, or the rising sun at dawn.
    ctx.fillStyle = dawn > 0.5 ? '#fff3c4' : '#e8eef7';
    ctx.beginPath();
    ctx.arc(cx + 62, top + 62, dawn > 0.5 ? 34 : 24, 0, Math.PI * 2);
    ctx.fill();
    // Rooftops across the street.
    ctx.fillStyle = dawn > 0.5 ? '#7a4a3a' : '#101a2c';
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, top + h);
    ctx.lineTo(cx - w / 2, top + 230);
    ctx.lineTo(cx - 60, top + 190);
    ctx.lineTo(cx + 10, top + 235);
    ctx.lineTo(cx + 80, top + 200);
    ctx.lineTo(cx + w / 2, top + 240);
    ctx.lineTo(cx + w / 2, top + h);
    ctx.closePath();
    ctx.fill();
    // Rain, clipped to the window.
    if (dawn < 0.5) {
      ctx.strokeStyle = 'rgba(190,212,245,0.75)';
      ctx.lineWidth = 1.5;
      for (const d of s.windowRain) {
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 3, d.y + d.len);
        ctx.stroke();
      }
    }
    ctx.restore();
    // Frame and mullions.
    ctx.strokeStyle = '#33200f';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, top + h);
    ctx.lineTo(cx - w / 2, top + 90);
    ctx.quadraticCurveTo(cx - w / 2, top, cx, top);
    ctx.quadraticCurveTo(cx + w / 2, top, cx + w / 2, top + 90);
    ctx.lineTo(cx + w / 2, top + h);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, top + 8);
    ctx.lineTo(cx, top + h);
    ctx.moveTo(cx - w / 2, top + 170);
    ctx.lineTo(cx + w / 2, top + 170);
    ctx.stroke();
  }

  function drawShelf(s) {
    // Left wall: two shelves, three tea tins, a jar of honey.
    ctx.fillStyle = '#4a2f1c';
    ctx.fillRect(76, 210, 234, 12);
    ctx.fillRect(76, 300, 234, 12);
    const tins = [
      { x: 100, color: '#7fae7a', label: 'Jasmine' },
      { x: 165, color: '#4f7d6b', label: 'Mint' },
      { x: 230, color: '#c9a24b', label: 'Chrysanthemum' },
    ];
    tins.forEach((t, i) => {
      const chosen = s.tin === TINS[i].id;
      ctx.fillStyle = t.color;
      rr(ctx, t.x, 150, 52, 60, 6);
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(t.x, 150, 52, 10);
      ctx.fillStyle = '#f5e9d0';
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(t.label.slice(0, 5), t.x + 26, 185);
      if (chosen) {
        ctx.strokeStyle = '#ffd97a';
        ctx.lineWidth = 3;
        rr(ctx, t.x - 4, 146, 60, 68, 8);
        ctx.stroke();
      }
    });
    // Honey jar on the lower shelf.
    ctx.fillStyle = '#d98e32';
    rr(ctx, 120, 258, 44, 42, 8);
    ctx.fill();
    ctx.fillStyle = '#8a5a1d';
    ctx.fillRect(120, 258, 44, 10);
    // A small hanging scroll: a painted plum branch.
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(330, 150, 60, 130);
    ctx.strokeStyle = '#5a3a22';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(340, 270);
    ctx.quadraticCurveTo(360, 220, 380, 180);
    ctx.stroke();
    ctx.fillStyle = '#c65a7a';
    for (const [px, py] of [[352, 225], [368, 205], [378, 190]]) {
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawRack(s) {
    // Coat rack on the right wall, with a dripping coat and the umbrella.
    ctx.strokeStyle = '#33200f';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(1175, 180);
    ctx.lineTo(1175, 480);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1140, 200);
    ctx.lineTo(1210, 200);
    ctx.stroke();
    // The guest's dripping coat.
    ctx.fillStyle = '#3a4a63';
    rr(ctx, 1140, 210, 70, 130, 10);
    ctx.fill();
    // Umbrella, if not yet taken.
    if (!s.umbrella) {
      ctx.strokeStyle = '#8a2f2f';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(1200, 230);
      ctx.lineTo(1200, 330);
      ctx.stroke();
      ctx.fillStyle = '#a83c3c';
      ctx.beginPath();
      ctx.moveTo(1200, 230);
      ctx.quadraticCurveTo(1170, 260, 1178, 330);
      ctx.lineTo(1222, 330);
      ctx.quadraticCurveTo(1230, 260, 1200, 230);
      ctx.fill();
    }
    // A puddle under the coat.
    ctx.fillStyle = 'rgba(120,160,220,0.35)';
    ctx.beginPath();
    ctx.ellipse(1175, 486, 46, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCounter(s) {
    // The long wooden counter Mina stands behind.
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(330, 470, 620, 26);
    ctx.fillStyle = '#54341a';
    ctx.fillRect(330, 496, 620, 110);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(330, 470, 620, 6);
    // A tray, a teapot and two cups waiting on the counter.
    ctx.fillStyle = '#2f4a5a';
    rr(ctx, 700, 440, 120, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#e8e2d0';
    ctx.beginPath();
    ctx.arc(730, 432, 12, 0, Math.PI * 2);
    ctx.arc(790, 432, 12, 0, Math.PI * 2);
    ctx.fill();
    // The brewed cup appears on the tray once the tea is made.
    if (s.brewed || s.served) {
      ctx.fillStyle = '#d98e32';
      ctx.beginPath();
      ctx.arc(760, 428, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(760, 420, 6, Math.PI, 0);
      ctx.stroke();
    }
  }

  function drawStove(s) {
    // The little stove and the brass kettle on the right.
    ctx.fillStyle = '#2b2b2b';
    rr(ctx, 940, 500, 170, 60, 8);
    ctx.fill();
    ctx.fillStyle = '#c65a2e';
    ctx.fillRect(955, 520, 40, 8);
    ctx.fillRect(1055, 520, 40, 8);
    // Kettle: brass body, spout, handle, lid.
    const kx = 1025;
    const ky = 452;
    ctx.fillStyle = '#c9a24b';
    ctx.beginPath();
    ctx.ellipse(kx, ky, 52, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a8842f';
    ctx.beginPath();
    ctx.moveTo(kx - 48, ky - 8);
    ctx.quadraticCurveTo(kx - 78, ky - 22, kx - 70, ky - 44);
    ctx.lineTo(kx - 58, ky - 40);
    ctx.quadraticCurveTo(kx - 62, ky - 20, kx - 44, ky - 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a6d1f';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(kx + 20, ky - 34, 26, -0.4, Math.PI * 0.7);
    ctx.stroke();
    ctx.fillStyle = '#8a6d1f';
    ctx.beginPath();
    ctx.arc(kx, ky - 40, 10, 0, Math.PI * 2);
    ctx.fill();
    // Steam, rising while the kettle boils or the tea sits brewed.
    if (s.steam > 0.05) {
      const t = s.time;
      for (let i = 0; i < 6; i++) {
        const ph = (t * 0.5 + i / 6) % 1;
        const sx = kx - 62 + Math.sin(ph * 9 + i) * 8;
        const sy = ky - 44 - ph * 90;
        ctx.fillStyle = `rgba(255,255,255,${(1 - ph) * 0.5 * s.steam})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 6 + ph * 12, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Fire glow under the kettle while it heats.
    if (s.kettleLit) {
      const flick = 0.6 + 0.4 * Math.sin(s.time * 9);
      ctx.fillStyle = `rgba(255,140,40,${0.35 * flick})`;
      ctx.beginPath();
      ctx.ellipse(kx, 500, 46, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawTable(s) {
    // The guest's low table, between the counter and the window.
    ctx.fillStyle = '#54341a';
    ctx.fillRect(560, 540, 200, 14);
    ctx.fillRect(580, 554, 12, 60);
    ctx.fillRect(728, 554, 12, 60);
    // A paper lantern on the table.
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.ellipse(600, 520, 18, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a5a1d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(600, 496);
    ctx.lineTo(600, 488);
    ctx.stroke();
    // The served cup on the table at dawn.
    if (s.served) {
      ctx.fillStyle = '#e8e2d0';
      ctx.beginPath();
      ctx.arc(700, 532, 12, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawCat(s) {
    // Momo, an orange tabby curled on a cushion, purring when clicked.
    const cx = 265;
    const cy = 580;
    const purr = s.catPurr > 0 ? Math.sin(s.time * 22) * 2 * s.catPurr : 0;
    ctx.fillStyle = '#7a4a5a';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 26, 86, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e08a3c';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 66, 30 + purr, 0, 0, Math.PI * 2);
    ctx.fill();
    // Head, ears, tail.
    ctx.beginPath();
    ctx.arc(cx + 52, cy - 12, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 38, cy - 28);
    ctx.lineTo(cx + 44, cy - 44);
    ctx.lineTo(cx + 54, cy - 30);
    ctx.closePath();
    ctx.moveTo(cx + 58, cy - 30);
    ctx.lineTo(cx + 66, cy - 44);
    ctx.lineTo(cx + 70, cy - 26);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e08a3c';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(cx - 60, cy + 8);
    ctx.quadraticCurveTo(cx - 92, cy - 6, cx - 78, cy - 26);
    ctx.stroke();
    // Stripes and a shut, content eye.
    ctx.strokeStyle = '#a85a1d';
    ctx.lineWidth = 3;
    for (const dx of [-30, -12, 6]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, cy - 26);
      ctx.lineTo(cx + dx, cy - 8);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx + 52, cy - 12, 6, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    if (s.catPurr > 0.3) {
      ctx.fillStyle = '#5a3a22';
      ctx.font = '16px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText('mrrp…', cx + 80, cy - 34);
    }
  }

  function drawMina(s) {
    // Mina, the keeper: hair bun, warm apron, behind the counter.
    const x = 430;
    const y = 400;
    // Body / apron.
    ctx.fillStyle = '#7a4a3a';
    ctx.beginPath();
    ctx.moveTo(x - 34, y + 90);
    ctx.quadraticCurveTo(x - 40, y + 10, x, y);
    ctx.quadraticCurveTo(x + 40, y + 10, x + 34, y + 90);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath();
    ctx.moveTo(x - 22, y + 18);
    ctx.lineTo(x + 22, y + 18);
    ctx.lineTo(x + 28, y + 90);
    ctx.lineTo(x - 28, y + 90);
    ctx.closePath();
    ctx.fill();
    // Head and bun.
    ctx.fillStyle = '#f2c9a0';
    ctx.beginPath();
    ctx.arc(x, y - 22, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b1d12';
    ctx.beginPath();
    ctx.arc(x, y - 30, 24, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y - 52, 10, 0, Math.PI * 2);
    ctx.fill();
    // Eyes and a small smile.
    ctx.fillStyle = '#2b1d12';
    ctx.beginPath();
    ctx.arc(x - 9, y - 22, 2.5, 0, Math.PI * 2);
    ctx.arc(x + 9, y - 22, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2b1d12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y - 14, 7, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    // An arm resting on the counter, holding a cloth.
    ctx.strokeStyle = '#7a4a3a';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(x + 30, y + 30);
    ctx.quadraticCurveTo(x + 62, y + 52, x + 74, y + 66);
    ctx.stroke();
  }

  function drawGhost(s) {
    // The rain guest: pale, translucent, coat dripping, seated at the table.
    if (s.screen === SCREEN_DAWN && s.dawnT > 0.6) return; // she has gone home
    const x = 650;
    const y = 330;
    const alpha = s.screen === SCREEN_DAWN ? 1 - s.dawnT * 0.7 : 0.92;
    const bob = Math.sin(s.time * 1.2) * 3;
    ctx.save();
    ctx.globalAlpha = alpha;
    // Glow.
    const glow = ctx.createRadialGradient(x, y + 60, 10, x, y + 60, 150);
    glow.addColorStop(0, 'rgba(180,210,255,0.25)');
    glow.addColorStop(1, 'rgba(180,210,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 150, y - 90, 300, 300);
    // Coat and hood.
    ctx.fillStyle = '#bcd6f2';
    ctx.beginPath();
    ctx.moveTo(x - 52, y + 180);
    ctx.quadraticCurveTo(x - 58, y + 20, x, y);
    ctx.quadraticCurveTo(x + 58, y + 20, x + 52, y + 180);
    ctx.closePath();
    ctx.fill();
    // Hood and face: pale, two dark eyes, no mouth — she speaks softly.
    ctx.fillStyle = '#d7e8fb';
    ctx.beginPath();
    ctx.arc(x, y + 18, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#bcd6f2';
    ctx.beginPath();
    ctx.arc(x, y + 6, 36, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#1d2b4a';
    ctx.beginPath();
    ctx.arc(x - 12, y + 20 + bob * 0.2, 4, 0, Math.PI * 2);
    ctx.arc(x + 12, y + 20 + bob * 0.2, 4, 0, Math.PI * 2);
    ctx.fill();
    // Drips from the hem.
    ctx.fillStyle = 'rgba(160,190,240,0.8)';
    for (let i = 0; i < 3; i++) {
      const dy = ((s.time * 60 + i * 47) % 90) + y + 180;
      ctx.beginPath();
      ctx.arc(x - 30 + i * 30, dy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawLanterns(s) {
    // Two hanging paper lanterns, swaying almost imperceptibly.
    for (const [lx, ly, r] of [[180, 90, 26], [1100, 80, 22]]) {
      const sway = Math.sin(s.time * 0.7 + lx) * 3;
      ctx.strokeStyle = '#33200f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lx, 26);
      ctx.lineTo(lx + sway, ly - r);
      ctx.stroke();
      const glow = ctx.createRadialGradient(lx + sway, ly, 4, lx + sway, ly, r * 3.2);
      glow.addColorStop(0, 'rgba(255,179,71,0.5)');
      glow.addColorStop(1, 'rgba(255,179,71,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(lx + sway - r * 3.2, ly - r * 3.2, r * 6.4, r * 6.4);
      ctx.fillStyle = '#ffb347';
      ctx.beginPath();
      ctx.ellipse(lx + sway, ly, r, r * 1.15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(138,90,29,0.7)';
      ctx.lineWidth = 1.5;
      for (const dy of [-12, 0, 12]) {
        ctx.beginPath();
        ctx.moveTo(lx + sway - r + 4, ly + dy);
        ctx.lineTo(lx + sway + r - 4, ly + dy);
        ctx.stroke();
      }
    }
  }

  // ---- chrome: hotspots, dialogue, inventory ---------------------------
  function drawHotspots(s, hover) {
    ctx.textAlign = 'center';
    for (const h of HOTSPOTS) {
      const isHover = hover && hover.id === h.id;
      if (isHover) {
        ctx.strokeStyle = 'rgba(255,217,122,0.9)';
        ctx.lineWidth = 3;
        rr(ctx, h.x - 4, h.y - 4, h.w + 8, h.h + 8, 12);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,217,122,0.12)';
        rr(ctx, h.x - 4, h.y - 4, h.w + 8, h.h + 8, 12);
        ctx.fill();
      }
      // The label pill: always on, so the spot reads as usable in a photo.
      // Labels that would run into the dialogue box go above the spot.
      const label = h.label;
      ctx.font = '13px Georgia, serif';
      const tw = ctx.measureText(label).width;
      const px = h.x + h.w / 2 - tw / 2 - 10;
      let py = h.y + h.h + 6;
      if (py + 22 > 628) py = h.y - 28;
      ctx.fillStyle = 'rgba(20,12,6,0.78)';
      rr(ctx, px, py, tw + 20, 22, 11);
      ctx.fill();
      ctx.fillStyle = isHover ? '#ffd97a' : '#f5e9d0';
      ctx.fillText(label, h.x + h.w / 2, py + 15);
      // A small hand cursor dot above the label.
      ctx.fillStyle = isHover ? '#ffd97a' : 'rgba(245,233,208,0.85)';
      ctx.beginPath();
      ctx.arc(h.x + h.w / 2, py - 6, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.textAlign = 'left';
  }

  function drawDialogue(s) {
    // The dialogue box: always visible while playing.
    ctx.fillStyle = 'rgba(16,10,5,0.82)';
    rr(ctx, 60, 632, 1160, 78, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,217,122,0.45)';
    ctx.lineWidth = 1.5;
    rr(ctx, 60, 632, 1160, 78, 12);
    ctx.stroke();
    ctx.fillStyle = '#f5e9d0';
    ctx.font = '19px Georgia, serif';
    const shown = s.dialogue.slice(0, Math.floor(s.dialogueShown));
    // Wrap to two lines inside the box.
    const words = shown.split(' ');
    let line = '';
    let y = 662;
    for (const w of words) {
      if (ctx.measureText(line + w + ' ').width > 1100 && line) {
        ctx.fillText(line, 84, y);
        line = '';
        y += 26;
      }
      line += w + ' ';
    }
    ctx.fillText(line, 84, y);
    // "Click to continue" hint while the typewriter runs.
    if (s.dialogueShown < s.dialogue.length) {
      ctx.fillStyle = 'rgba(245,233,208,0.6)';
      ctx.font = '13px Georgia, serif';
      ctx.fillText('▸ click to read on', 1080, 700);
    }
  }

  function drawInventory(s) {
    // The inventory strip: two slots, always on screen.
    ctx.fillStyle = 'rgba(16,10,5,0.82)';
    rr(ctx, 60, 722, 1160, 62, 12);
    ctx.fill();
    ctx.fillStyle = '#c9b48a';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('INVENTORY', 84, 760);
    const slots = [
      { x: 210, item: s.tin ? TINS.find((t) => t.id === s.tin) : null, empty: '— empty —' },
      { x: 480, item: s.umbrella ? { name: 'Rain Umbrella' } : null, empty: '— empty —' },
    ];
    for (const slot of slots) {
      ctx.strokeStyle = 'rgba(245,233,208,0.5)';
      ctx.lineWidth = 1.5;
      rr(ctx, slot.x, 732, 240, 42, 8);
      ctx.stroke();
      ctx.fillStyle = '#f5e9d0';
      ctx.font = '16px Georgia, serif';
      if (slot.item) {
        // A tiny painted icon: a tin, or an umbrella.
        if (slot.item.id) {
          ctx.fillStyle = '#7fae7a';
          rr(ctx, slot.x + 10, 742, 22, 22, 4);
          ctx.fill();
          ctx.fillStyle = '#f5e9d0';
          ctx.fillText(`${slot.item.name} Tea`, slot.x + 42, 759);
        } else {
          ctx.fillStyle = '#a83c3c';
          ctx.beginPath();
          ctx.arc(slot.x + 21, 752, 12, Math.PI, 0);
          ctx.fill();
          ctx.fillRect(slot.x + 20, 752, 2, 12);
          ctx.fillStyle = '#f5e9d0';
          ctx.fillText('Rain Umbrella', slot.x + 42, 759);
        }
      } else {
        ctx.fillStyle = 'rgba(245,233,208,0.55)';
        ctx.fillText(slot.empty, slot.x + 12, 759);
      }
    }
    // Objective reminder on the right of the strip.
    ctx.fillStyle = '#ffd97a';
    ctx.font = '14px Georgia, serif';
    ctx.textAlign = 'right';
    const goal =
      s.phase === 'greet'
        ? 'Talk to the guest who came in from the rain'
        : s.phase === 'choose'
          ? 'Choose a tea from the shelf'
          : s.phase === 'boil'
            ? 'The kettle is heating…'
            : s.phase === 'brew'
              ? 'Pour the boiling water over the leaves'
              : s.phase === 'serve'
                ? 'Serve the tea to the guest'
                : 'Dawn breaks';
    ctx.fillText(goal, 1196, 760);
    ctx.textAlign = 'left';
    // Score, in the strip between the slots and the goal.
    ctx.fillStyle = 'rgba(245,233,208,0.75)';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(`Score ${s.score}`, 748, 760);
  }

  // ---- screens ---------------------------------------------------------
  function drawTitle(s) {
    drawRoom(s);
    ctx.fillStyle = 'rgba(10,6,3,0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.fillText('The Tea House', 640, 260);
    ctx.fillText('at the End of the Rain', 640, 330);
    ctx.fillStyle = '#f5e9d0';
    ctx.font = '20px Georgia, serif';
    ctx.fillText('A tiny tea house that only opens when it rains.', 640, 380);
    ctx.fillText('One guest. One pot of tea. One right answer.', 640, 412);
    ctx.fillStyle = '#ffd97a';
    ctx.font = '22px Georgia, serif';
    const blink = 0.65 + 0.35 * Math.sin(s.time * 3);
    ctx.globalAlpha = blink;
    ctx.fillText('Click anywhere to begin — or press Enter', 640, 500);
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(245,233,208,0.8)';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Mouse: click the labelled spots · Keys 1/2/3: pick a tea · Space: read on · P: pause · M: mute', 640, 560);
    ctx.textAlign = 'left';
  }

  function drawDawn(s) {
    drawRoom(s);
    // Golden morning light washing over the room.
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, `rgba(247,200,115,${0.35 * s.dawnT})`);
    g.addColorStop(1, `rgba(232,144,90,${0.15 * s.dawnT})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    if (s.dawnT > 0.4) {
      ctx.fillStyle = 'rgba(16,10,5,0.82)';
      rr(ctx, 240, 632, 800, 78, 12);
      ctx.fill();
      ctx.fillStyle = '#f5e9d0';
      ctx.font = '19px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Dawn breaks over the wet roofs. The guest is gone,', 640, 664);
      const second = s.umbrella
        ? 'the cup is empty — and she took the umbrella home.'
        : 'the cup is empty, and Momo sleeps in the first sunbeam.';
      ctx.fillText(second, 640, 692);
      ctx.fillStyle = '#ffd97a';
      ctx.font = 'bold 20px Georgia, serif';
      ctx.fillText(`Score ${s.score}  ·  Press R to serve another rainy night`, 640, 740);
      ctx.textAlign = 'left';
    }
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(10,6,3,0.7)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f5e9d0';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.fillText('Paused', 640, 380);
    ctx.font = '18px Georgia, serif';
    ctx.fillText('Press P or Esc to keep pouring', 640, 420);
    ctx.textAlign = 'left';
  }

  function draw(state, hover) {
    ctx.clearRect(0, 0, W, H);
    if (state.screen === SCREEN_TITLE) drawTitle(state);
    else if (state.screen === SCREEN_DAWN) drawDawn(state);
    else if (state.screen === SCREEN_PAUSED) {
      drawRoom(state);
      drawHotspots(state, hover);
      drawDialogue(state);
      drawInventory(state);
      drawPaused();
    } else {
      drawRoom(state);
      drawHotspots(state, hover);
      drawDialogue(state);
      drawInventory(state);
    }
  }

  return { draw };
}
