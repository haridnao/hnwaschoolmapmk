import * as THREE from 'three';

export interface CampusTextureSet {
  schoolSignMain: THREE.CanvasTexture;
  schoolSignGate2: THREE.CanvasTexture;
  sportsField: THREE.CanvasTexture;
  basketballCourt: THREE.CanvasTexture;
  thaiFlag: THREE.CanvasTexture;
  asphaltRoad: THREE.CanvasTexture;
  crosswalk: THREE.CanvasTexture;
  dispose: () => void;
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

function createSignTexture(
  title: string,
  subtitle: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Rich royal navy-maroon gradient sign board
  const grad = ctx.createLinearGradient(0, 0, 1024, 256);
  grad.addColorStop(0, '#1E293B');
  grad.addColorStop(0.5, '#0F172A');
  grad.addColorStop(1, '#1E293B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 256);

  // Gold double border
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 14;
  ctx.strokeRect(12, 12, 1000, 232);
  ctx.strokeStyle = '#FDE68A';
  ctx.lineWidth = 4;
  ctx.strokeRect(26, 26, 972, 204);

  // Decorative emblem circle on left
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.arc(118, 128, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1E3A8A';
  ctx.beginPath();
  ctx.arc(118, 128, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FDE047';
  ctx.font = 'bold 42px "Noto Sans Thai", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ม.ค.', 118, 130);

  // Main Thai school name
  ctx.fillStyle = '#FDE68A';
  ctx.font = 'bold 72px "Noto Sans Thai", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 560, subtitle ? 105 : 130);

  if (subtitle) {
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '600 32px "Noto Sans Thai", sans-serif';
    ctx.fillText(subtitle, 560, 178);
  }

  return finalizeColorTexture(canvas, maxAnisotropy);
}

function createSportsFieldTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Base green grass
  ctx.fillStyle = '#5CB85C';
  ctx.fillRect(0, 0, 512, 1024);

  // Outer red running track rounded rectangle
  const trackPadX = 48;
  const trackPadY = 64;
  const trackW = 512 - trackPadX * 2;
  const trackH = 1024 - trackPadY * 2;
  const outerR = trackW / 2;

  ctx.fillStyle = '#D9654C';
  ctx.beginPath();
  ctx.roundRect(trackPadX, trackPadY, trackW, trackH, outerR);
  ctx.fill();

  // White track lanes
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 4; i++) {
    const inset = i * 16;
    ctx.beginPath();
    ctx.roundRect(
      trackPadX + inset,
      trackPadY + inset,
      trackW - inset * 2,
      trackH - inset * 2,
      Math.max(20, outerR - inset)
    );
    ctx.stroke();
  }

  // Inner soccer field green
  const fieldInset = 82;
  ctx.fillStyle = '#4CAF50';
  ctx.beginPath();
  ctx.roundRect(
    trackPadX + fieldInset,
    trackPadY + fieldInset,
    trackW - fieldInset * 2,
    trackH - fieldInset * 2,
    Math.max(20, outerR - fieldInset)
  );
  ctx.fill();

  // Alternating mowed grass stripes inside pitch
  const pitchX = trackPadX + fieldInset + 22;
  const pitchY = trackPadY + fieldInset + 90;
  const pitchW = trackW - (fieldInset + 22) * 2;
  const pitchH = trackH - (fieldInset + 90) * 2;

  ctx.save();
  ctx.beginPath();
  ctx.rect(pitchX, pitchY, pitchW, pitchH);
  ctx.clip();
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#55B957' : '#46A049';
    ctx.fillRect(pitchX, pitchY + (pitchH / 10) * i, pitchW, pitchH / 10);
  }
  ctx.restore();

  // White pitch markings
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 4;
  ctx.strokeRect(pitchX, pitchY, pitchW, pitchH);
  // Halfway line
  ctx.beginPath();
  ctx.moveTo(pitchX, pitchY + pitchH / 2);
  ctx.lineTo(pitchX + pitchW, pitchY + pitchH / 2);
  ctx.stroke();
  // Center circle
  ctx.beginPath();
  ctx.arc(pitchX + pitchW / 2, pitchY + pitchH / 2, 42, 0, Math.PI * 2);
  ctx.stroke();
  // Penalty boxes
  ctx.strokeRect(pitchX + pitchW * 0.22, pitchY, pitchW * 0.56, 66);
  ctx.strokeRect(pitchX + pitchW * 0.22, pitchY + pitchH - 66, pitchW * 0.56, 66);

  return finalizeColorTexture(canvas, maxAnisotropy);
}

function createBasketballCourtTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d')!;

  // Concrete apron
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(0, 0, 512, 768);

  // Court surface (teal-blue + terracotta paint keys)
  const cx = 44;
  const cy = 56;
  const cw = 424;
  const ch = 656;
  ctx.fillStyle = '#0EA5E9';
  ctx.fillRect(cx, cy, cw, ch);

  // Inner play court
  ctx.fillStyle = '#2563EB';
  ctx.fillRect(cx + 16, cy + 16, cw - 32, ch - 32);

  // Keys
  ctx.fillStyle = '#EA580C';
  ctx.fillRect(cx + cw / 2 - 58, cy + 16, 116, 130);
  ctx.fillRect(cx + cw / 2 - 58, cy + ch - 146, 116, 130);

  // White lines
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 5;
  ctx.strokeRect(cx + 16, cy + 16, cw - 32, ch - 32);
  ctx.beginPath();
  ctx.moveTo(cx + 16, cy + ch / 2);
  ctx.lineTo(cx + cw - 16, cy + ch / 2);
  ctx.stroke();

  // Center circle
  ctx.beginPath();
  ctx.arc(cx + cw / 2, cy + ch / 2, 52, 0, Math.PI * 2);
  ctx.stroke();

  // 3-point arcs
  ctx.beginPath();
  ctx.arc(cx + cw / 2, cy + 48, 125, 0.12 * Math.PI, 0.88 * Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + cw / 2, cy + ch - 48, 125, 1.12 * Math.PI, 1.88 * Math.PI);
  ctx.stroke();

  return finalizeColorTexture(canvas, maxAnisotropy);
}

function createThaiFlagTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 168;
  const ctx = canvas.getContext('2d')!;

  // Thai Flag proportions 1:1:2:1:1
  const unit = 168 / 6;
  ctx.fillStyle = '#A51931'; // Red
  ctx.fillRect(0, 0, 256, unit);
  ctx.fillStyle = '#F4F5F8'; // White
  ctx.fillRect(0, unit, 256, unit);
  ctx.fillStyle = '#2D2A4A'; // Navy Blue
  ctx.fillRect(0, unit * 2, 256, unit * 2);
  ctx.fillStyle = '#F4F5F8'; // White
  ctx.fillRect(0, unit * 4, 256, unit);
  ctx.fillStyle = '#A51931'; // Red
  ctx.fillRect(0, unit * 5, 256, unit);

  return finalizeColorTexture(canvas, maxAnisotropy);
}

function createAsphaltRoadTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle asphalt grain
  for (let i = 0; i < 650; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.12)';
    ctx.fillRect(x, y, 2, 2);
  }

  // White edge lines
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(0, 12, 256, 6);
  ctx.fillRect(0, 238, 256, 6);

  // Yellow dashed centerline
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(16, 124, 92, 8);
  ctx.fillRect(144, 124, 92, 8);

  return finalizeColorTexture(canvas, maxAnisotropy, 18, 1);
}

function createCrosswalkTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = '#F8FAFC';
  for (let y = 18; y < 240; y += 44) {
    ctx.fillRect(20, y, 216, 24);
  }

  return finalizeColorTexture(canvas, maxAnisotropy);
}

export function createCampusTextures(maxAnisotropy: number): CampusTextureSet {
  const schoolSignMain = createSignTexture(
    'โรงเรียนเมืองคง',
    'MUEANG KHONG SCHOOL · ประตู 1',
    maxAnisotropy
  );
  const schoolSignGate2 = createSignTexture(
    'โรงเรียนเมืองคง',
    'ประตูทางเข้า 2 · ฝั่งตะวันออก',
    maxAnisotropy
  );
  const sportsField = createSportsFieldTexture(maxAnisotropy);
  const basketballCourt = createBasketballCourtTexture(maxAnisotropy);
  const thaiFlag = createThaiFlagTexture(maxAnisotropy);
  const asphaltRoad = createAsphaltRoadTexture(maxAnisotropy);
  const crosswalk = createCrosswalkTexture(maxAnisotropy);

  return {
    schoolSignMain,
    schoolSignGate2,
    sportsField,
    basketballCourt,
    thaiFlag,
    asphaltRoad,
    crosswalk,
    dispose: () => {
      schoolSignMain.dispose();
      schoolSignGate2.dispose();
      sportsField.dispose();
      basketballCourt.dispose();
      thaiFlag.dispose();
      asphaltRoad.dispose();
      crosswalk.dispose();
    },
  };
}
