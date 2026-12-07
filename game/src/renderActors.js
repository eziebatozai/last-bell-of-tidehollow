// Silhouette-first painted actors (Maren Voss, Old Rook, Watchmaker Ivo) & dialogue portraits.

export function renderMarenVoss(ctx, player, time) {
  const { x, y, facing, walking, walkPhase } = player;
  const bob = walking ? Math.abs(Math.sin(walkPhase * 2)) * 4.5 : Math.sin(time * 2.2) * 1.4;
  const stride = walking ? Math.sin(walkPhase * 2) * 9 : 0;

  ctx.save();
  ctx.translate(x, y);

  // Ground contact shadow
  ctx.fillStyle = 'rgba(4, 8, 15, 0.52)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 28, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(facing, 1);
  ctx.translate(0, -bob);

  // Boots
  ctx.fillStyle = '#181c26';
  ctx.beginPath();
  ctx.roundRect(-11 + stride * 0.6, -18, 9, 20, 4);
  ctx.roundRect(2 - stride * 0.6, -18, 9, 20, 4);
  ctx.fill();

  // Flared storm-warden cloak (distinctive silhouette)
  const cloakGrad = ctx.createLinearGradient(0, -110, 0, -14);
  cloakGrad.addColorStop(0, '#2a5a68');
  cloakGrad.addColorStop(0.55, '#1b3e4c');
  cloakGrad.addColorStop(1, '#10242f');
  ctx.fillStyle = cloakGrad;
  ctx.beginPath();
  ctx.moveTo(-10, -108);
  ctx.lineTo(13, -106);
  ctx.quadraticCurveTo(24, -64, 25 + stride * 0.25, -16);
  ctx.lineTo(-28 - stride * 0.2, -14);
  ctx.quadraticCurveTo(-22, -62, -10, -108);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(229, 187, 114, 0.5)';
  ctx.stroke();

  // Warm ochre scarf & satchel strap
  ctx.fillStyle = '#d38a3b';
  ctx.beginPath();
  ctx.moveTo(-11, -110);
  ctx.quadraticCurveTo(2, -102, 13, -108);
  ctx.lineTo(15, -97);
  ctx.quadraticCurveTo(0, -90, -24, -95);
  ctx.closePath();
  ctx.fill();

  // Glowing harbor lantern satchel at hip
  ctx.fillStyle = '#5b3922';
  ctx.fillRect(-19, -58, 14, 18);
  ctx.fillStyle = '#ffd67a';
  ctx.beginPath();
  ctx.arc(-12, -49, 4, 0, Math.PI * 2);
  ctx.fill();
  const glow = ctx.createRadialGradient(-12, -49, 2, -12, -49, 24);
  glow.addColorStop(0, 'rgba(255, 210, 110, 0.35)');
  glow.addColorStop(1, 'rgba(255, 210, 110, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(-12, -49, 24, 0, Math.PI * 2);
  ctx.fill();

  // Head & Warden cap
  ctx.fillStyle = '#ecc5a4';
  ctx.beginPath();
  ctx.arc(2, -123, 12.5, 0, Math.PI * 2);
  ctx.fill();

  // Hair & brass-trimmed warden cap
  ctx.fillStyle = '#2b2024';
  ctx.beginPath();
  ctx.arc(-2, -125, 13, Math.PI * 0.65, Math.PI * 1.9);
  ctx.fill();

  ctx.fillStyle = '#182b37';
  ctx.beginPath();
  ctx.ellipse(2, -133, 15, 6, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e4b35a';
  ctx.fillRect(-4, -134, 15, 2.5);

  // Expressive eye
  ctx.fillStyle = '#141923';
  ctx.beginPath();
  ctx.arc(8, -123, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function renderOldRook(ctx, x, y, time, hovered) {
  const sway = Math.sin(time * 1.6) * 1.5;
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = 'rgba(4, 8, 15, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 30, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  if (hovered) {
    ctx.shadowColor = 'rgba(115, 226, 200, 0.7)';
    ctx.shadowBlur = 16;
  }

  // Boat-hook pole
  ctx.strokeStyle = '#6f4e34';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(26, 2);
  ctx.lineTo(22, -148);
  ctx.stroke();
  ctx.strokeStyle = '#d8b26a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(27, -150, 7, Math.PI * 0.9, Math.PI * 2.1);
  ctx.stroke();

  // Heavy yellow oilskin slicker
  ctx.fillStyle = '#b47b27';
  ctx.beginPath();
  ctx.moveTo(-22, -14);
  ctx.quadraticCurveTo(-24, -74, -13, -104);
  ctx.lineTo(14, -102);
  ctx.quadraticCurveTo(24, -68, 21, -14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4e3112';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Boots
  ctx.fillStyle = '#18181f';
  ctx.fillRect(-14, -16, 10, 17);
  ctx.fillRect(3, -16, 10, 17);

  // Face & white sea-beard
  ctx.translate(0, sway);
  ctx.fillStyle = '#d9a483';
  ctx.beginPath();
  ctx.arc(0, -118, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e7e4db';
  ctx.beginPath();
  ctx.moveTo(-10, -114);
  ctx.quadraticCurveTo(0, -96, 10, -114);
  ctx.closePath();
  ctx.fill();

  // Wide sou'wester hat (unmistakable silhouette)
  ctx.fillStyle = '#c98d2e';
  ctx.beginPath();
  ctx.moveTo(-24, -124);
  ctx.quadraticCurveTo(0, -142, 22, -125);
  ctx.quadraticCurveTo(2, -118, -24, -124);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -130, 12, Math.PI, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function renderWatchmakerIvo(ctx, x, y, time, hovered) {
  const nod = Math.sin(time * 2.1) * 1.4;
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = 'rgba(8, 5, 4, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 29, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  if (hovered) {
    ctx.shadowColor = 'rgba(245, 202, 109, 0.75)';
    ctx.shadowBlur = 16;
  }

  // Trousers & shoes
  ctx.fillStyle = '#1e1b22';
  ctx.fillRect(-12, -24, 9, 24);
  ctx.fillRect(3, -24, 9, 24);

  // Burgundy waistcoat & leather clockmaker apron
  ctx.fillStyle = '#5c2429';
  ctx.beginPath();
  ctx.roundRect(-18, -104, 36, 78, 10);
  ctx.fill();
  ctx.fillStyle = '#3c291f';
  ctx.beginPath();
  ctx.roundRect(-13, -94, 26, 72, 6);
  ctx.fill();

  // Brass pocket chain
  ctx.strokeStyle = '#e7bd61';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -68, 9, 0.2, Math.PI - 0.2);
  ctx.stroke();

  // Head + silver hair + brass monocle visor
  ctx.translate(-2, nod);
  ctx.fillStyle = '#e5bca0';
  ctx.beginPath();
  ctx.arc(0, -118, 12.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#d9d8dc';
  ctx.beginPath();
  ctx.arc(3, -121, 13, Math.PI * 0.85, Math.PI * 2.15);
  ctx.fill();

  // Brass magnifying loupe
  ctx.strokeStyle = '#f2c45e';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(-6, -118, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(130, 232, 224, 0.45)';
  ctx.fill();

  ctx.restore();
}

export function renderSpeakerPortrait(ctx, portraitId, x, y, size) {
  ctx.save();
  ctx.translate(x, y);

  // Portrait frame
  ctx.beginPath();
  ctx.roundRect(0, 0, size, size, 10);
  ctx.fillStyle = portraitId === 'ivo' ? '#2c1b18' : portraitId === 'rook' ? '#132833' : '#122432';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#d6a456';
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(2, 2, size - 4, size - 4, 8);
  ctx.clip();

  const cx = size / 2;
  const cy = size / 2 + 8;

  if (portraitId === 'maren') {
    ctx.fillStyle = '#1b4150';
    ctx.beginPath();
    ctx.arc(cx, size + 4, size * 0.45, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d38a3b';
    ctx.fillRect(cx - 16, cy + 12, 32, 10);
    ctx.fillStyle = '#ecc5a4';
    ctx.beginPath();
    ctx.arc(cx, cy - 6, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#182b37';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 20, 19, 7, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e4b35a';
    ctx.fillRect(cx - 10, cy - 21, 20, 3);
  } else if (portraitId === 'rook') {
    ctx.fillStyle = '#b47b27';
    ctx.beginPath();
    ctx.arc(cx, size + 6, size * 0.46, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a483';
    ctx.beginPath();
    ctx.arc(cx, cy - 5, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eae6dc';
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - 1);
    ctx.quadraticCurveTo(cx, cy + 19, cx + 12, cy - 1);
    ctx.fill();
    ctx.fillStyle = '#c98d2e';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 16, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#5c2429';
    ctx.beginPath();
    ctx.arc(cx, size + 6, size * 0.46, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e5bca0';
    ctx.beginPath();
    ctx.arc(cx, cy - 6, 14.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9d8dc';
    ctx.beginPath();
    ctx.arc(cx, cy - 12, 15, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f2c45e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx - 5, cy - 7, 6.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(130, 232, 224, 0.45)';
    ctx.fill();
  }

  ctx.restore();
  ctx.restore();
}
