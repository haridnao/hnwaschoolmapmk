import * as THREE from 'three';
import { CAMPUS_BUILDINGS, DayNightLightingState } from './campusData';
import { createCampusTextures, CampusTextureSet } from './campusTextures';

export interface BuiltCampusScene {
  root: THREE.Group;
  interactables: THREE.Object3D[];
  buildingAnchors: Map<string, THREE.Vector3>;
  updateLighting: (state: DayNightLightingState) => void;
  updateAnimation: (elapsedSec: number) => void;
  dispose: () => void;
}

export function buildMueangKhongCampus(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): BuiltCampusScene {
  const root = new THREE.Group();
  scene.add(root);

  const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const textures: CampusTextureSet = createCampusTextures(maxAnisotropy);

  const disposableGeometries: THREE.BufferGeometry[] = [];
  const disposableMaterials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposableGeometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposableMaterials.push(m);
    return m;
  };

  // Shared Low-Poly Materials (varied roughness >= 0.25 between adjacent parts)
  const matCreamWall = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfdf6e3, roughness: 0.78, metalness: 0.02, flatShading: true })
  );
  const matWarmWhite = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72, metalness: 0.04, flatShading: true })
  );
  const matBlueWall = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.74, metalness: 0.05, flatShading: true })
  );
  const matBlueTrim = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.45, metalness: 0.12, flatShading: true })
  );
  const matYellowRoof = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.48, metalness: 0.08, flatShading: true })
  );
  const matTerracottaRoof = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd9534f, roughness: 0.52, metalness: 0.06, flatShading: true })
  );
  const matGreenRoof = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.48, metalness: 0.08, flatShading: true })
  );
  const matBrownRoof = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.55, metalness: 0.06, flatShading: true })
  );
  const matSlateRoof = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.44, metalness: 0.15, flatShading: true })
  );
  const matConcrete = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85, metalness: 0.02, flatShading: true })
  );
  const matPillar = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.7, metalness: 0.05, flatShading: true })
  );
  const matSteel = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.65, flatShading: true })
  );
  const matGold = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.72, flatShading: true })
  );
  const matWood = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78, metalness: 0.02, flatShading: true })
  );
  const matDarkTire = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85, metalness: 0.05, flatShading: true })
  );

  // Night-reactive emissive materials
  const matWindow = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0xffdf7a,
      emissiveIntensity: 0,
      roughness: 0.18,
      metalness: 0.25,
    })
  );
  const matLampBulb = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xffd166,
      emissiveIntensity: 0,
      roughness: 0.2,
      metalness: 0.1,
    })
  );
  const matHeadlight = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfef08a,
      emissiveIntensity: 0,
      roughness: 0.15,
    })
  );
  const matLampGlowCone = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const matLampPool = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
  );

  // =========================================================================
  // 1. Lighting Rig (Key sun + Hemisphere fill + Ambient + Night PointLights)
  // =========================================================================
  const hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x65a30d, 1.05);
  hemiLight.position.set(0, 80, 0);
  root.add(hemiLight);

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.32);
  root.add(ambientLight);

  const sunLight = new THREE.DirectionalLight(0xfff3d6, 2.2);
  sunLight.position.set(60, 100, 55);
  sunLight.castShadow = !isSoftwareGl;
  if (!isSoftwareGl) {
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 280;
    sunLight.shadow.camera.left = -115;
    sunLight.shadow.camera.right = 115;
    sunLight.shadow.camera.top = 90;
    sunLight.shadow.camera.bottom = -90;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
  }
  root.add(sunLight);

  // 5 strategic night PointLights (within 4-6 PointLight budget)
  const nightPointLights: THREE.PointLight[] = [];
  const lightPositions: Array<[number, number, number, number]> = [
    [-22, 9, 48, 55], // Gate 1 & Ruen Khuen Rang
    [4, 9.5, 0, 60], // Dome interior & Building 5 plaza
    [26, 10, 8, 55], // Flagpole & Building 3/4 plaza
    [86, 9, -18, 50], // Gate 2 & East road
    [-40, 10, -4, 55], // Building 1 & Bus garage
  ];
  for (const [lx, ly, lz, dist] of lightPositions) {
    const pl = new THREE.PointLight(0xffd27d, 0, dist, 1.4);
    pl.position.set(lx, ly, lz);
    root.add(pl);
    nightPointLights.push(pl);
  }

  // Stars & Moon for night sky
  const starCount = 320;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.42;
    const r = 195 + Math.random() * 25;
    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = Math.max(28, r * Math.cos(phi));
    starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = trackGeo(new THREE.BufferGeometry());
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = trackMat(
    new THREE.PointsMaterial({
      color: 0xf8fafc,
      size: 1.6,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      fog: false,
    })
  );
  const stars = new THREE.Points(starGeo, starMat);
  root.add(stars);

  const moonMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xfef3c7, transparent: true, opacity: 0, fog: false })
  );
  const moonMesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(5.5, 14, 14)), moonMat);
  moonMesh.position.set(-85, 110, -110);
  root.add(moonMesh);

  // =========================================================================
  // 2. Ground, Campus Lawn, Walkways, Fence & Curved Main Highway (ถนนใหญ่)
  // =========================================================================
  // Extended countryside terrain (prevents floating box-in-void)
  const outerGroundMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x74b843, roughness: 0.95, metalness: 0 })
  );
  const outerGround = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(520, 520)), outerGroundMat);
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.04;
  outerGround.receiveShadow = true;
  root.add(outerGround);

  // Campus inner manicured grass
  const campusGrassMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x84cc4f, roughness: 0.9, metalness: 0 })
  );
  const campusGrass = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(184, 102)), campusGrassMat);
  campusGrass.rotation.x = -Math.PI / 2;
  campusGrass.position.set(-2, 0.0, 0);
  campusGrass.receiveShadow = true;
  root.add(campusGrass);

  // Internal campus paved roads / courtyards (offset >= 0.025 on Y to prevent Z-fighting)
  const campusRoadMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xdbe2ea, roughness: 0.84, metalness: 0.02 })
  );
  const addPavedRect = (x: number, z: number, w: number, d: number, y = 0.03) => {
    const m = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.05, d)), campusRoadMat);
    m.position.set(x, y, z);
    m.receiveShadow = true;
    root.add(m);
  };
  // West-East internal spine road north of main buildings
  addPavedRect(18, -22, 138, 6);
  // South internal road inside Gate 1
  addPavedRect(-8, 22, 92, 5.5);
  // North-South avenue between Building 1 and Building 5
  addPavedRect(-30, 10, 6, 70);
  // Central open courtyard (between Dome & Building 3, where old building 4 was removed + flagpole)
  addPavedRect(25, 2, 16, 48);
  // East walkway between Building 3 and Building 4
  addPavedRect(52, 2, 6, 48);
  // East gate entrance apron
  addPavedRect(78, -18, 22, 6);
  // Gate 1 entrance apron
  addPavedRect(-26, 47, 12, 14);
  // Walkway from Gate 1 avenue to Buddha shrine plaza
  addPavedRect(-36.5, 36, 9, 3.5);

  // Main Curved Highway (ถนนใหญ่): South (z=56) curving North on East (x=98)
  const highwayMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.asphaltRoad,
      color: 0xffffff,
      roughness: 0.85,
      metalness: 0.02,
    })
  );

  // South straight segment
  const southHighway = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(240, 10)), highwayMat);
  southHighway.rotation.x = -Math.PI / 2;
  southHighway.position.set(-40, 0.04, 57);
  southHighway.receiveShadow = true;
  root.add(southHighway);

  // East straight segment
  const eastHighwayMat = highwayMat.clone();
  trackMat(eastHighwayMat);
  const eastHighwayTex = textures.asphaltRoad.clone();
  eastHighwayTex.colorSpace = THREE.SRGBColorSpace;
  eastHighwayTex.repeat.set(14, 1);
  eastHighwayTex.needsUpdate = true;
  eastHighwayMat.map = eastHighwayTex;
  disposableMaterials.push(eastHighwayMat);

  const eastHighway = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(160, 10)), eastHighwayMat);
  eastHighway.rotation.x = -Math.PI / 2;
  eastHighway.rotation.z = Math.PI / 2;
  eastHighway.position.set(100, 0.04, -42);
  eastHighway.receiveShadow = true;
  root.add(eastHighway);

  // Smooth 90-degree SE corner curve connecting (80, 57) to (100, 37)
  const curveSegments = 16;
  const innerR = 15;
  const outerR = 25;
  const cornerCenterX = 80;
  const cornerCenterZ = 37;
  const curvePositions: number[] = [];
  const curveUvs: number[] = [];
  const curveIndices: number[] = [];
  for (let i = 0; i <= curveSegments; i++) {
    const t = i / curveSegments;
    const angle = Math.PI / 2 - t * (Math.PI / 2); // PI/2 (South) -> 0 (East)
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    curvePositions.push(cornerCenterX + cos * innerR, 0.04, cornerCenterZ + sin * innerR);
    curvePositions.push(cornerCenterX + cos * outerR, 0.04, cornerCenterZ + sin * outerR);
    curveUvs.push(t * 2.5, 0);
    curveUvs.push(t * 2.5, 1);
    if (i < curveSegments) {
      const base = i * 2;
      curveIndices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }
  const curveGeo = trackGeo(new THREE.BufferGeometry());
  curveGeo.setAttribute('position', new THREE.Float32BufferAttribute(curvePositions, 3));
  curveGeo.setAttribute('uv', new THREE.Float32BufferAttribute(curveUvs, 2));
  curveGeo.setIndex(curveIndices);
  curveGeo.computeVertexNormals();
  const cornerHighwayMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.asphaltRoad,
      color: 0xffffff,
      roughness: 0.85,
      side: THREE.DoubleSide,
    })
  );
  const cornerHighway = new THREE.Mesh(curveGeo, cornerHighwayMat);
  cornerHighway.receiveShadow = true;
  root.add(cornerHighway);

  // Crosswalks at Gate 1 & Gate 2
  const crosswalkMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.crosswalk, color: 0xffffff, roughness: 0.82 })
  );
  const cw1 = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(7, 9.6)), crosswalkMat);
  cw1.rotation.x = -Math.PI / 2;
  cw1.position.set(-26, 0.06, 57);
  root.add(cw1);

  const cw2 = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(9.6, 7)), crosswalkMat);
  cw2.rotation.x = -Math.PI / 2;
  cw2.rotation.z = Math.PI / 2;
  cw2.position.set(100, 0.06, -18);
  root.add(cw2);

  // School Perimeter Fence
  const fenceWallMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.78, flatShading: true })
  );
  const fenceRailMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.5, metalness: 0.35 })
  );
  const addFenceSegment = (x1: number, z1: number, x2: number, z2: number) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const group = new THREE.Group();
    group.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
    group.rotation.y = angle;

    const baseWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 1.0, len)), fenceWallMat);
    baseWall.position.y = 0.5;
    baseWall.castShadow = true;
    group.add(baseWall);

    const topRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.85, len)), fenceRailMat);
    topRail.position.y = 1.45;
    group.add(topRail);

    root.add(group);
  };

  // South fence (with opening at Gate 1: x=-31..-21)
  addFenceSegment(-94, 49, -32, 49);
  addFenceSegment(-20, 49, 86, 49);
  // West fence
  addFenceSegment(-94, -50, -94, 49);
  // North fence
  addFenceSegment(-94, -50, 90, -50);
  // East fence (with opening at Gate 2: z=-22..-14)
  addFenceSegment(90, -50, 90, -23);
  addFenceSegment(90, -13, 90, 46);

  // =========================================================================
  // 3. Helper Builders for Composite Low-Poly Buildings & Vehicles
  // =========================================================================
  const interactables: THREE.Object3D[] = [];
  const buildingAnchors = new Map<string, THREE.Vector3>();

  function registerInteractable(
    id: string,
    cx: number,
    cy: number,
    cz: number,
    w: number,
    h: number,
    d: number
  ) {
    const proxy = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w, h, d)),
      trackMat(new THREE.MeshBasicMaterial({ visible: false }))
    );
    proxy.position.set(cx, cy, cz);
    proxy.userData.buildingId = id;
    root.add(proxy);
    interactables.push(proxy);
  }

  function addGableRoof(
    parent: THREE.Group,
    width: number,
    length: number,
    height: number,
    yBase: number,
    roofMat: THREE.Material
  ) {
    const shape = new THREE.Shape();
    const hw = width / 2 + 0.8;
    shape.moveTo(-hw, 0);
    shape.lineTo(hw, 0);
    shape.lineTo(0, height);
    shape.closePath();

    const extrudeGeo = trackGeo(
      new THREE.ExtrudeGeometry(shape, {
        depth: length + 1.2,
        bevelEnabled: false,
      })
    );
    extrudeGeo.translate(0, 0, -(length + 1.2) / 2);

    const roof = new THREE.Mesh(extrudeGeo, roofMat);
    roof.position.y = yBase;
    roof.castShadow = true;
    roof.receiveShadow = true;
    parent.add(roof);

    // Ridge cap accent
    const ridge = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.55, 0.35, length + 1.4)),
      matWarmWhite
    );
    ridge.position.y = yBase + height + 0.05;
    parent.add(ridge);
  }

  function addWindowRow(
    parent: THREE.Group,
    xPos: number,
    yPos: number,
    length: number,
    count: number,
    facingAxis: 'x' | 'z'
  ) {
    const span = length - 3;
    const step = span / Math.max(1, count - 1);
    const frameGeo = trackGeo(new THREE.BoxGeometry(0.18, 1.45, 2.0));
    const paneGeo = trackGeo(new THREE.BoxGeometry(0.24, 1.2, 1.7));

    for (let i = 0; i < count; i++) {
      const offset = count === 1 ? 0 : -span / 2 + i * step;
      const frame = new THREE.Mesh(frameGeo, matWarmWhite);
      const pane = new THREE.Mesh(paneGeo, matWindow);
      if (facingAxis === 'x') {
        frame.position.set(xPos, yPos, offset);
        pane.position.set(xPos, yPos, offset);
      } else {
        frame.rotation.y = Math.PI / 2;
        pane.rotation.y = Math.PI / 2;
        frame.position.set(offset, yPos, xPos);
        pane.position.set(offset, yPos, xPos);
      }
      parent.add(frame, pane);
    }
  }

  function buildStiltBuilding(opts: {
    x: number;
    z: number;
    width: number;
    length: number;
    stiltHeight: number;
    upperFloors: number;
    floorHeight: number;
    wallMat: THREE.Material;
    roofMat: THREE.Material;
    trimMat: THREE.Material;
    windowsPerSide: number;
    benchCount?: number;
  }): THREE.Group {
    const g = new THREE.Group();
    g.position.set(opts.x, 0, opts.z);

    // Plinth
    const plinth = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(opts.width + 1.2, 0.35, opts.length + 1.2)),
      matConcrete
    );
    plinth.position.y = 0.175;
    plinth.receiveShadow = true;
    g.add(plinth);

    const upperBaseY = 0.35 + opts.stiltHeight;

    // Stilts (ใต้ถุน) if stiltHeight > 0
    if (opts.stiltHeight > 0) {
      const colRows = Math.max(4, Math.round(opts.length / 5.5));
      const colGeo = trackGeo(new THREE.BoxGeometry(0.65, opts.stiltHeight, 0.65));
      for (let i = 0; i < colRows; i++) {
        const cz = -opts.length / 2 + 1.0 + (i * (opts.length - 2.0)) / (colRows - 1);
        for (const cx of [-opts.width / 2 + 0.7, opts.width / 2 - 0.7]) {
          const col = new THREE.Mesh(colGeo, matPillar);
          col.position.set(cx, 0.35 + opts.stiltHeight / 2, cz);
          col.castShadow = true;
          g.add(col);
        }
      }

      // Cute wooden benches under the stilts
      const benches = opts.benchCount ?? 3;
      for (let b = 0; b < benches; b++) {
        const bz = -opts.length * 0.3 + (b * opts.length * 0.6) / Math.max(1, benches - 1);
        const table = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.8, 0.65, 2.4)), matWood);
        table.position.set(0, 0.68, bz);
        g.add(table);
      }
    }

    // Upper floor body
    const upperHeight = opts.upperFloors * opts.floorHeight;
    const body = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(opts.width, upperHeight, opts.length)),
      opts.wallMat
    );
    body.position.y = upperBaseY + upperHeight / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // Floor slab balcony strips & trim
    for (let f = 0; f <= opts.upperFloors; f++) {
      const fy = upperBaseY + f * opts.floorHeight;
      const band = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(opts.width + 0.8, 0.32, opts.length + 0.8)),
        opts.trimMat
      );
      band.position.y = fy;
      g.add(band);

      if (f < opts.upperFloors) {
        addWindowRow(g, opts.width / 2 + 0.05, fy + opts.floorHeight * 0.55, opts.length, opts.windowsPerSide, 'x');
        addWindowRow(g, -opts.width / 2 - 0.05, fy + opts.floorHeight * 0.55, opts.length, opts.windowsPerSide, 'x');
      }
    }

    // Exterior staircase wing at south or north end
    const stairTower = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.0, upperBaseY + upperHeight - 0.5, 3.2)),
      opts.wallMat
    );
    stairTower.position.set(opts.width / 2 - 1.5, (upperBaseY + upperHeight - 0.5) / 2, opts.length / 2 + 1.4);
    stairTower.castShadow = true;
    g.add(stairTower);

    // Roof
    addGableRoof(g, opts.width, opts.length, 3.2, upperBaseY + upperHeight, opts.roofMat);

    root.add(g);
    return g;
  }

  // =========================================================================
  // 4. Construct Every Specific Mueang Khong School Building
  // =========================================================================

  // --- WEST ZONE: Building 1 (4 floors, Blue, NO stilts), Bus Garage, Sports Field ---
  // อาคาร 1: 4 ชั้น ตึกสีฟ้า ไม่มีใต้ถุน
  buildStiltBuilding({
    x: -41,
    z: 1,
    width: 9.5,
    length: 38,
    stiltHeight: 0,
    upperFloors: 4,
    floorHeight: 3.3,
    wallMat: matBlueWall,
    roofMat: matSlateRoof,
    trimMat: matBlueTrim,
    windowsPerSide: 10,
  });

  // พระพุทธรูปขนาดเล็ก "หลวงปู่คง" ตรงหน้าอาคาร 1
  {
    const lpGroup = new THREE.Group();
    lpGroup.position.set(-34.4, 0, 12);
    lpGroup.rotation.y = Math.PI * 0.35;

    const patio = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 0.16, 2.8)), matConcrete);
    patio.position.y = 0.08;
    patio.receiveShadow = true;
    lpGroup.add(patio);

    const step1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.0, 0.36, 2.0)), matWarmWhite);
    step1.position.y = 0.34;
    step1.castShadow = true;
    lpGroup.add(step1);

    const step2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 0.34, 1.5)), matWarmWhite);
    step2.position.y = 0.69;
    step2.castShadow = true;
    lpGroup.add(step2);

    const trim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.62, 0.12, 1.62)), matGold);
    trim.position.y = 0.9;
    lpGroup.add(trim);

    const lotus = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.72, 0.85, 0.24, 10)), matGold);
    lotus.position.y = 1.08;
    lotus.castShadow = true;
    lpGroup.add(lotus);

    const legs = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.68, 0.74, 0.32, 10)), matGold);
    legs.scale.set(1.12, 1, 0.76);
    legs.position.set(0, 1.36, 0.04);
    legs.castShadow = true;
    lpGroup.add(legs);

    const torso = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.36, 0.48, 0.85, 8)), matGold);
    torso.scale.set(1.1, 1, 0.74);
    torso.position.set(0, 1.9, -0.02);
    torso.castShadow = true;
    lpGroup.add(torso);

    const shoulders = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.44, 0)), matGold);
    shoulders.scale.set(1.18, 0.52, 0.64);
    shoulders.position.set(0, 2.26, -0.02);
    lpGroup.add(shoulders);

    const head = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(0.32, 1)), matGold);
    head.position.set(0, 2.72, 0.02);
    head.castShadow = true;
    lpGroup.add(head);

    const finial = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.12, 0.36, 8)), matGold);
    finial.position.set(0, 3.12, 0.02);
    lpGroup.add(finial);

    // Pair of miniature lantern posts
    for (const lx of [-1.1, 1.1]) {
      const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.07, 0.09, 0.9, 6)), matWarmWhite);
      post.position.set(lx, 0.6, 1.1);
      lpGroup.add(post);
      const bulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.15, 8, 8)), matLampBulb);
      bulb.position.set(lx, 1.1, 1.1);
      lpGroup.add(bulb);
    }

    root.add(lpGroup);
  }

  // โรงจอดรถบัสโรงเรียน (North of Building 1) + 2 cute low-poly school buses
  {
    const g = new THREE.Group();
    g.position.set(-41, 0, -32);
    const pad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(18, 0.25, 13)), matConcrete);
    pad.position.y = 0.125;
    pad.receiveShadow = true;
    g.add(pad);

    for (const px of [-8.2, 0, 8.2]) {
      for (const pz of [-5.6, 5.6]) {
        const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.22, 5.2, 8)), matSteel);
        post.position.set(px, 2.7, pz);
        post.castShadow = true;
        g.add(post);
      }
    }
    const shedRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(19, 0.45, 14)), matSlateRoof);
    shedRoof.position.y = 5.4;
    shedRoof.rotation.x = 0.08;
    shedRoof.castShadow = true;
    g.add(shedRoof);

    // 2 Cute Low-Poly School Buses
    for (const bx of [-4.2, 4.2]) {
      const bus = new THREE.Group();
      bus.position.set(bx, 0.25, 0.4);
      const chassis = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.1, 2.1, 8.2)), matYellowRoof);
      chassis.position.y = 1.65;
      chassis.castShadow = true;
      bus.add(chassis);
      const stripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.18, 0.4, 8.24)), matBlueTrim);
      stripe.position.y = 1.45;
      bus.add(stripe);
      const windshield = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.7, 0.9, 0.2)), matWindow);
      windshield.position.set(0, 2.05, 4.05);
      bus.add(windshield);
      for (const wx of [-1.4, 1.4]) {
        for (const wz of [-2.4, 2.4]) {
          const wheel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 12)), matDarkTire);
          wheel.rotation.z = Math.PI / 2;
          wheel.position.set(wx, 0.55, wz);
          bus.add(wheel);
        }
      }
      for (const hx of [-0.95, 0.95]) {
        const hl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 0.28, 0.15)), matHeadlight);
        hl.position.set(hx, 0.95, 4.12);
        bus.add(hl);
      }
      g.add(bus);
    }
    root.add(g);
  }

  // สนามกีฬาโรงเรียน (Sports Stadium on Far West)
  {
    const g = new THREE.Group();
    g.position.set(-71, 0, 2);
    const fieldBase = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(34, 72)),
      trackMat(new THREE.MeshStandardMaterial({ map: textures.sportsField, color: 0xffffff, roughness: 0.88 }))
    );
    fieldBase.rotation.x = -Math.PI / 2;
    fieldBase.position.y = 0.04;
    fieldBase.receiveShadow = true;
    g.add(fieldBase);

    // 2 Soccer goals
    for (const gz of [-21.5, 21.5]) {
      const goal = new THREE.Group();
      goal.position.set(0, 0.05, gz);
      const bar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.8, 0.18, 0.18)), matWarmWhite);
      bar.position.y = 1.8;
      goal.add(bar);
      for (const gx of [-2.3, 2.3]) {
        const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 1.8, 0.18)), matWarmWhite);
        post.position.set(gx, 0.9, 0);
        goal.add(post);
      }
      g.add(goal);
    }

    // Small spectator bleachers on east edge of track
    for (let step = 0; step < 3; step++) {
      const tier = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 0.55 * (step + 1), 18)), matConcrete);
      tier.position.set(17.5 + step * 1.1, 0.275 * (step + 1), 0);
      tier.castShadow = true;
      g.add(tier);
    }
    root.add(g);
  }

  // --- CENTER ZONE: Building 5, Dome + Basketball Court, Flagpole, 35-Year Hall, Cafeteria ---
  // อาคาร 5: สีครีม 3 ชั้น ใต้ถุนสูง 3 เมตร (หลังคาสีเหลืองสดใส)
  buildStiltBuilding({
    x: -18,
    z: 0,
    width: 9.5,
    length: 36,
    stiltHeight: 3.0,
    upperFloors: 2,
    floorHeight: 3.3,
    wallMat: matCreamWall,
    roofMat: matYellowRoof,
    trimMat: matGold,
    windowsPerSide: 9,
    benchCount: 4,
  });

  // โดมอเนกประสงค์ (Multipurpose Dome + Basketball Court inside)
  {
    const g = new THREE.Group();
    g.position.set(4, 0, 0);

    // Court slab
    const court = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(22, 0.25, 32)),
      trackMat(new THREE.MeshStandardMaterial({ map: textures.basketballCourt, color: 0xffffff, roughness: 0.72 }))
    );
    court.position.y = 0.125;
    court.receiveShadow = true;
    g.add(court);

    // Basketball hoops
    for (const hz of [-12.5, 12.5]) {
      const hoop = new THREE.Group();
      hoop.position.set(0, 0.25, hz);
      const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.18, 3.3, 8)), matSteel);
      pole.position.y = 1.65;
      hoop.add(pole);
      const board = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.0, 1.3, 0.14)), matWarmWhite);
      board.position.set(0, 3.2, hz < 0 ? 0.5 : -0.5);
      hoop.add(board);
      const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.35, 0.06, 6, 12)), matTerracottaRoof);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(0, 2.85, hz < 0 ? 0.9 : -0.9);
      hoop.add(rim);
      g.add(hoop);
    }

    // 10 Tall Dome Pillars
    for (let i = 0; i < 5; i++) {
      const pz = -14 + i * 7;
      for (const px of [-10.8, 10.8]) {
        const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.36, 8.2, 8)), matSteel);
        col.position.set(px, 4.2, pz);
        col.castShadow = true;
        g.add(col);
      }
    }

    // Vaulted Arched Terracotta Roof
    const archShape = new THREE.Shape();
    archShape.moveTo(-12.5, 0);
    archShape.quadraticCurveTo(0, 7.2, 12.5, 0);
    archShape.lineTo(11.6, -0.6);
    archShape.quadraticCurveTo(0, 6.2, -11.6, -0.6);
    archShape.closePath();

    const domeGeo = trackGeo(new THREE.ExtrudeGeometry(archShape, { depth: 34, bevelEnabled: false }));
    domeGeo.translate(0, 0, -17);
    const domeRoof = new THREE.Mesh(domeGeo, matTerracottaRoof);
    domeRoof.position.y = 8.2;
    domeRoof.castShadow = true;
    domeRoof.receiveShadow = true;
    g.add(domeRoof);

    // Interior night lights hanging under Dome arch
    for (const lz of [-9, 0, 9]) {
      const fixture = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.55, 0.8, 0.4, 8)), matLampBulb);
      fixture.position.set(0, 10.6, lz);
      g.add(fixture);
    }

    root.add(g);
  }

  // เสาธงชาติ (Flagpole Plaza)
  let flagGeometry: THREE.PlaneGeometry;
  let flagBasePositions: Float32Array;
  {
    const g = new THREE.Group();
    g.position.set(23, 0, 10);

    // 3-stepped circular plaza pedestal
    for (let s = 0; s < 3; s++) {
      const step = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(3.4 - s * 0.75, 3.6 - s * 0.75, 0.35, 16)),
        matWarmWhite
      );
      step.position.y = 0.175 + s * 0.35;
      step.receiveShadow = true;
      g.add(step);
    }

    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.24, 14, 10)), matWarmWhite);
    pole.position.y = 7.9;
    pole.castShadow = true;
    g.add(pole);

    const finial = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.32, 10, 10)), matGold);
    finial.position.y = 15.0;
    g.add(finial);

    flagGeometry = trackGeo(new THREE.PlaneGeometry(4.2, 2.6, 14, 4));
    flagGeometry.translate(2.1, 0, 0);
    flagBasePositions = new Float32Array(flagGeometry.attributes.position.array);
    const flagMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.thaiFlag,
        color: 0xffffff,
        roughness: 0.65,
        side: THREE.DoubleSide,
      })
    );
    const flagMesh = new THREE.Mesh(flagGeometry, flagMat);
    flagMesh.position.set(0.1, 13.4, 0);
    flagMesh.castShadow = true;
    g.add(flagMesh);

    root.add(g);
  }

  // หอประชุม 35 ปี (North/above Dome, 3m stilts + grand front steps)
  {
    const hall = buildStiltBuilding({
      x: 2,
      z: -33,
      width: 22,
      length: 14,
      stiltHeight: 3.0,
      upperFloors: 2,
      floorHeight: 3.4,
      wallMat: matCreamWall,
      roofMat: matTerracottaRoof,
      trimMat: matTerracottaRoof,
      windowsPerSide: 5,
      benchCount: 3,
    });
    // Grand front stairs facing South toward Dome
    const stairs = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.5, 3.2, 3.2)), matConcrete);
    stairs.position.set(0, 1.6, 8.2);
    stairs.castShadow = true;
    hall.add(stairs);
  }

  // โรงอาหาร (East of 35-Year Hall) & ห้องน้ำ (2 neat restroom pavilions)
  buildStiltBuilding({
    x: 21,
    z: -33,
    width: 11,
    length: 13,
    stiltHeight: 0,
    upperFloors: 1,
    floorHeight: 4.2,
    wallMat: matWarmWhite,
    roofMat: matTerracottaRoof,
    trimMat: matGold,
    windowsPerSide: 4,
  });

  for (const rx of [36, 48]) {
    buildStiltBuilding({
      x: rx,
      z: -33,
      width: 8,
      length: 6,
      stiltHeight: 0,
      upperFloors: 1,
      floorHeight: 3.4,
      wallMat: matWarmWhite,
      roofMat: matGreenRoof,
      trimMat: matConcrete,
      windowsPerSide: 2,
    });
  }

  // --- SOUTH / FRONT ZONE: Gate 1 + School Sign, Ruen Khuen Rang, Art Building + Parking 1, Home Econ, Accounting ---
  // ประตู 1 + ป้อมยาม + ป้ายโรงเรียนเมืองคง
  {
    const g = new THREE.Group();
    g.position.set(-26, 0, 49);

    // Ornate Gate 1 Pillars & Archway
    for (const gx of [-4.6, 4.6]) {
      const pillar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.4, 5.4, 1.4)), matCreamWall);
      pillar.position.set(gx, 2.7, 0);
      pillar.castShadow = true;
      g.add(pillar);

      const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.2, 1.3, 4)), matTerracottaRoof);
      cap.rotation.y = Math.PI / 4;
      cap.position.set(gx, 6.0, 0);
      g.add(cap);
    }
    const archBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.2, 1.1, 1.2)), matCreamWall);
    archBeam.position.set(0, 5.2, 0);
    archBeam.castShadow = true;
    g.add(archBeam);

    const archPeak = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(3.2, 1.8, 4)), matGold);
    archPeak.rotation.y = Math.PI / 4;
    archPeak.scale.set(1.6, 1, 0.5);
    archPeak.position.set(0, 6.5, 0);
    g.add(archPeak);

    // Guardhouse (ป้อมยาม)
    const guardHouse = new THREE.Group();
    guardHouse.position.set(4.5, 0, -4.5);
    const ghBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 2.6, 2.6)), matWarmWhite);
    ghBody.position.y = 1.3;
    ghBody.castShadow = true;
    guardHouse.add(ghBody);
    const ghWin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.7, 0.9, 1.5)), matWindow);
    ghWin.position.y = 1.6;
    guardHouse.add(ghWin);
    const ghRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(2.3, 1.2, 4)), matTerracottaRoof);
    ghRoof.rotation.y = Math.PI / 4;
    ghRoof.position.y = 3.2;
    guardHouse.add(ghRoof);
    g.add(guardHouse);

    // Monument School Sign "โรงเรียนเมืองคง" on the LEFT side of Gate 1 facing the main road
    const signGroup = new THREE.Group();
    signGroup.position.set(-14.5, 0, 1.2);
    const signBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(15.5, 1.1, 1.2)), matCreamWall);
    signBase.position.y = 0.55;
    signGroup.add(signBase);

    const signBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(14.5, 3.6, 0.55)),
      trackMat(new THREE.MeshStandardMaterial({ map: textures.schoolSignMain, color: 0xffffff, roughness: 0.4 }))
    );
    signBoard.position.y = 2.9;
    signBoard.castShadow = true;
    signGroup.add(signBoard);
    g.add(signBoard.parent!);

    root.add(g);
  }

  // พระพุทธรูปประจำโรงเรียน + บ่อน้ำเล็กๆ (ด้านหลังป้ายโรงเรียน ประตู 1 ก่อนถึงอาคาร 1)
  {
    // 1) ลานพระพุทธรูป
    const buddhaGroup = new THREE.Group();
    buddhaGroup.position.set(-40.5, 0, 36);

    const patio = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.2, 0.22, 7.2)), matConcrete);
    patio.position.y = 0.11;
    patio.receiveShadow = true;
    buddhaGroup.add(patio);

    // 3-stepped Thai pedestal (ฐานชุกชี)
    const base1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.4, 0.55, 4.4)), matWarmWhite);
    base1.position.y = 0.49;
    base1.castShadow = true;
    buddhaGroup.add(base1);

    const base2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.4, 0.5, 3.4)), matWarmWhite);
    base2.position.y = 1.02;
    base2.castShadow = true;
    buddhaGroup.add(base2);

    const goldTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.6, 0.18, 3.6)), matGold);
    goldTrim.position.y = 1.32;
    buddhaGroup.add(goldTrim);

    // Lotus cushion (ฐานบัว)
    const lotusPad = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.45, 1.65, 0.38, 12)), matGold);
    lotusPad.position.y = 1.6;
    lotusPad.castShadow = true;
    buddhaGroup.add(lotusPad);

    // Seated crossed legs (หน้าตัก)
    const legs = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.25, 1.35, 0.52, 10)), matGold);
    legs.scale.set(1.15, 1, 0.78);
    legs.position.set(0, 2.04, 0.05);
    legs.castShadow = true;
    buddhaGroup.add(legs);

    // Torso & shoulders (องค์พระ)
    const torso = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.62, 0.84, 1.45, 8)), matGold);
    torso.scale.set(1.12, 1, 0.72);
    torso.position.set(0, 2.95, -0.05);
    torso.castShadow = true;
    buddhaGroup.add(torso);

    // Shoulders
    const shoulders = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.75, 0)), matGold);
    shoulders.scale.set(1.22, 0.55, 0.65);
    shoulders.position.set(0, 3.55, -0.05);
    buddhaGroup.add(shoulders);

    // Head (พระเศียร) + Flame Ushnisha (พระเกตุมาลา)
    const head = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(0.52, 1)), matGold);
    head.position.set(0, 4.28, 0.02);
    head.castShadow = true;
    buddhaGroup.add(head);

    const ushnisha = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.24, 0.68, 8)), matGold);
    ushnisha.position.set(0, 4.95, 0.02);
    buddhaGroup.add(ushnisha);

    // Subtle golden halo behind head
    const halo = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.95, 0.07, 6, 18)), matGold);
    halo.position.set(0, 4.25, -0.45);
    buddhaGroup.add(halo);

    // 2 small garden lantern posts flanking the front corners (glow at night)
    for (const lx of [-2.8, 2.8]) {
      const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.12, 0.16, 1.5, 6)), matWarmWhite);
      post.position.set(lx, 0.95, 2.8);
      buddhaGroup.add(post);
      const bulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 8, 8)), matLampBulb);
      bulb.position.set(lx, 1.8, 2.8);
      buddhaGroup.add(bulb);
    }

    root.add(buddhaGroup);

    // 2) บ่อน้ำเล็กๆ ข้างพระพุทธรูป
    const pondGroup = new THREE.Group();
    pondGroup.position.set(-50.5, 0, 35);

    const matWater = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        roughness: 0.14,
        metalness: 0.24,
        flatShading: true,
      })
    );
    const matRock = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.88, flatShading: true })
    );
    const matLotusPink = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.55, flatShading: true })
    );
    const matLilyPad = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.65, flatShading: true })
    );

    // Stone pond rim (oval)
    const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(3.4, 0.42, 7, 14)), matRock);
    rim.rotation.x = Math.PI / 2;
    rim.scale.set(1.18, 0.88, 1);
    rim.position.y = 0.25;
    rim.castShadow = true;
    rim.receiveShadow = true;
    pondGroup.add(rim);

    // Turquoise water surface
    const water = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(3.35, 3.35, 0.24, 14)), matWater);
    water.scale.set(1.16, 1, 0.86);
    water.position.y = 0.16;
    water.receiveShadow = true;
    pondGroup.add(water);

    // Decorative rocks around the edge
    const rockAngles = [0.2, 0.9, 1.8, 2.7, 3.6, 4.4, 5.4];
    for (let i = 0; i < rockAngles.length; i++) {
      const a = rockAngles[i];
      const rScale = 0.35 + (i % 3) * 0.14;
      const rock = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(rScale, 0)), matRock);
      rock.position.set(Math.cos(a) * 3.9, rScale * 0.65, Math.sin(a) * 2.95);
      rock.rotation.set(i, i * 0.7, 0);
      rock.castShadow = true;
      pondGroup.add(rock);
    }

    // Floating lily pads & lotus flowers
    const padCoords: Array<[number, number, boolean]> = [
      [-1.3, 0.6, true],
      [1.2, -0.7, true],
      [0.3, 1.0, false],
      [-0.6, -1.1, false],
    ];
    for (const [px, pz, hasFlower] of padCoords) {
      const pad = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.52, 0.52, 0.06, 8)), matLilyPad);
      pad.position.set(px, 0.3, pz);
      pondGroup.add(pad);
      if (hasFlower) {
        const flower = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.22, 0)), matLotusPink);
        flower.position.set(px, 0.44, pz);
        pondGroup.add(flower);
      }
    }

    root.add(pondGroup);
  }

  // อาคารเรือนคืนรัง (Front left of Dome / inside Gate 1)
  buildStiltBuilding({
    x: -19,
    z: 34,
    width: 9,
    length: 13,
    stiltHeight: 0,
    upperFloors: 1,
    floorHeight: 3.6,
    wallMat: matCreamWall,
    roofMat: matTerracottaRoof,
    trimMat: matWood,
    windowsPerSide: 3,
  });

  // โรงจอดรถ 1 + อาคารเรียนศิลปะ (South of Dome)
  {
    // โรงจอดรถ 1
    const p1 = new THREE.Group();
    p1.position.set(-9, 0, 34);
    const p1Pad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.5, 0.2, 13)), matConcrete);
    p1Pad.position.y = 0.1;
    p1.add(p1Pad);
    const p1Roof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7, 0.35, 13.5)), matSlateRoof);
    p1Roof.position.y = 3.2;
    p1Roof.castShadow = true;
    p1.add(p1Roof);
    for (const pz of [-5.5, 0, 5.5]) {
      const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.15, 0.15, 3.1, 6)), matSteel);
      col.position.set(0, 1.6, pz);
      p1.add(col);
    }
    root.add(p1);

    // อาคารเรียนศิลปะ (colorful roof trim + bright studio)
    const artGroup = buildStiltBuilding({
      x: 6,
      z: 34,
      width: 16,
      length: 12,
      stiltHeight: 0,
      upperFloors: 1,
      floorHeight: 3.8,
      wallMat: matWarmWhite,
      roofMat: matTerracottaRoof,
      trimMat: matYellowRoof,
      windowsPerSide: 4,
    });
    // Cute colorful easel/palette sign on south wall
    const paletteSign = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.4, 1.4, 0.3, 12)), matYellowRoof);
    paletteSign.rotation.x = Math.PI / 2;
    paletteSign.position.set(0, 2.3, 6.15);
    artGroup.add(paletteSign);
  }

  // อาคารฝ่ายช่างกล (2 ชั้น ฝั่งซ้าย) + อาคารคหกรรม (1 ชั้น ฝั่งขวา) + อาคารบัญชี 1 & 2 (South-East front)
  {
    // อาคารฝ่ายช่างกล (2 ชั้น)
    const mech = new THREE.Group();
    mech.position.set(29.5, 0, 40);
    const mechBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.5, 6.6, 7.5)), matCreamWall);
    mechBody.position.y = 3.3;
    mechBody.castShadow = true;
    mechBody.receiveShadow = true;
    mech.add(mechBody);
    // Floor trim band between 1st and 2nd floor
    const midBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(12.1, 0.34, 8.1)), matBrownRoof);
    midBand.position.y = 3.3;
    mech.add(midBand);
    const topBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(12.1, 0.34, 8.1)), matBrownRoof);
    topBand.position.y = 6.6;
    mech.add(topBand);
    // Windows on both floors (front & back)
    addWindowRow(mech, 3.8, 1.75, 11.5, 3, 'z');
    addWindowRow(mech, -3.8, 1.75, 11.5, 3, 'z');
    addWindowRow(mech, 3.8, 5.05, 11.5, 3, 'z');
    addWindowRow(mech, -3.8, 5.05, 11.5, 3, 'z');
    const mechRoofGroup = new THREE.Group();
    mechRoofGroup.rotation.y = Math.PI / 2;
    addGableRoof(mechRoofGroup, 7.5, 11.5, 2.4, 6.6, matBrownRoof);
    mech.add(mechRoofGroup);
    root.add(mech);

    // อาคารคหกรรม (1 ชั้น เหมือนเดิม ฝั่งขวา)
    const homeEcon = new THREE.Group();
    homeEcon.position.set(43, 0, 40);
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11, 3.8, 7.5)), matWarmWhite);
    body.position.y = 1.9;
    body.castShadow = true;
    body.receiveShadow = true;
    homeEcon.add(body);
    addWindowRow(homeEcon, 3.8, 2.1, 11, 3, 'z');
    addWindowRow(homeEcon, -3.8, 2.1, 11, 3, 'z');
    // Pitched roof rotated 90 deg (East-West)
    const roofGroup = new THREE.Group();
    roofGroup.rotation.y = Math.PI / 2;
    addGableRoof(roofGroup, 7.5, 11, 2.3, 3.8, matBrownRoof);
    homeEcon.add(roofGroup);
    root.add(homeEcon);

    for (const ax of [57, 73]) {
      const acc = new THREE.Group();
      acc.position.set(ax, 0, 40);
      const abody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11, 3.6, 7.5)), matCreamWall);
      abody.position.y = 1.8;
      abody.castShadow = true;
      acc.add(abody);
      addWindowRow(acc, 3.8, 2.0, 11, 3, 'z');
      const rGroup = new THREE.Group();
      rGroup.rotation.y = Math.PI / 2;
      addGableRoof(rGroup, 7.5, 11, 2.2, 3.6, matGreenRoof);
      acc.add(rGroup);
      root.add(acc);
    }
  }

  // --- EAST ZONE: Building 3 (2 floors, stilts, green roof), Building 4 (2 floors, brown roof), Parking 2 & 3, Gate 2 ---
  // อาคาร 3: 2 ชั้น มีใต้ถุน 1 ชั้น หลังคาสีเขียว
  buildStiltBuilding({
    x: 42,
    z: 1,
    width: 9.2,
    length: 34,
    stiltHeight: 3.0,
    upperFloors: 1,
    floorHeight: 3.5,
    wallMat: matWarmWhite,
    roofMat: matGreenRoof,
    trimMat: matGreenRoof,
    windowsPerSide: 8,
    benchCount: 3,
  });

  // อาคาร 4: 2 ชั้น หลังคาสีน้ำตาล
  buildStiltBuilding({
    x: 62,
    z: 1,
    width: 9.2,
    length: 32,
    stiltHeight: 0,
    upperFloors: 2,
    floorHeight: 3.3,
    wallMat: matCreamWall,
    roofMat: matBrownRoof,
    trimMat: matBrownRoof,
    windowsPerSide: 8,
  });

  // โรงจอดรถ 2 (ข้างอาคาร 4) & โรงจอดรถ 3 (มุมตะวันออกเฉียงเหนือ)
  {
    const addParkingShed = (px: number, pz: number, w: number, l: number) => {
      const g = new THREE.Group();
      g.position.set(px, 0, pz);
      const pad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.2, l)), matConcrete);
      pad.position.y = 0.1;
      g.add(pad);
      const roof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.6, 0.3, l + 0.6)), matSlateRoof);
      roof.position.y = 3.1;
      roof.castShadow = true;
      g.add(roof);
      for (const cx of [-w * 0.4, w * 0.4]) {
        for (const cz of [-l * 0.4, l * 0.4]) {
          const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 3.0, 6)), matSteel);
          post.position.set(cx, 1.6, cz);
          g.add(post);
        }
      }
      root.add(g);
    };
    addParkingShed(75, 2, 5.5, 16);
    addParkingShed(71, -32, 18, 8);
  }

  // ประตู 2 + ป้ายโรงเรียนฝั่งตะวันออก
  {
    const g = new THREE.Group();
    g.position.set(89, 0, -18);
    g.rotation.y = -Math.PI / 2;

    for (const gx of [-4.0, 4.0]) {
      const pillar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.2, 4.8, 1.2)), matCreamWall);
      pillar.position.set(gx, 2.4, 0);
      pillar.castShadow = true;
      g.add(pillar);
    }
    const archBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.6, 0.95, 1.1)), matCreamWall);
    archBeam.position.set(0, 4.6, 0);
    g.add(archBeam);

    const sign2 = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(9.2, 2.4, 0.45)),
      trackMat(new THREE.MeshStandardMaterial({ map: textures.schoolSignGate2, color: 0xffffff, roughness: 0.42 }))
    );
    sign2.position.set(9.8, 2.3, 0.8);
    sign2.castShadow = true;
    g.add(sign2);

    root.add(g);
  }

  // Register invisible raycast proxies & floating label anchors for every building
  for (const b of CAMPUS_BUILDINGS) {
    const [bx, by, bz] = b.position;
    const [lx, ly, lz] = b.labelOffset;
    buildingAnchors.set(b.id, new THREE.Vector3(bx + lx, by + ly, bz + lz));

    // Custom hit sizes per building
    let hw = 14;
    let hh = 12;
    let hd = 14;
    if (b.id === 'dome') {
      hw = 24;
      hh = 15;
      hd = 34;
    } else if (b.id === 'building_1' || b.id === 'building_5' || b.id === 'building_3' || b.id === 'building_4') {
      hw = 12;
      hh = 18;
      hd = 36;
    } else if (b.id === 'sports_field') {
      hw = 32;
      hh = 5;
      hd = 64;
    } else if (b.id === 'hall_35') {
      hw = 22;
      hh = 14;
      hd = 16;
    } else if (b.id === 'guardhouse') {
      hw = 5;
      hh = 5;
      hd = 5;
    } else if (b.id === 'buddha_statue') {
      hw = 8;
      hh = 7;
      hd = 8;
    } else if (b.id === 'pond') {
      hw = 9;
      hh = 3;
      hd = 7;
    } else if (b.id === 'luang_pu_khong') {
      hw = 4.5;
      hh = 5;
      hd = 4.5;
    } else if (b.id === 'restroom_1' || b.id === 'restroom_2') {
      hw = 9;
      hh = 7;
      hd = 8;
    } else if (b.id === 'ruen_khuen_rang') {
      hw = 10;
      hh = 9;
      hd = 14;
    } else if (b.id === 'parking_1') {
      hw = 8;
      hh = 6;
      hd = 14;
    } else if (b.id === 'art_building') {
      hw = 17;
      hh = 10;
      hd = 14;
    } else if (b.id === 'mechanical_building') {
      hw = 12;
      hh = 10;
      hd = 9;
    } else if (b.id === 'home_econ') {
      hw = 12;
      hh = 7;
      hd = 9;
    } else if (b.id === 'parking_2') {
      hw = 8;
      hh = 6;
      hd = 18;
    } else if (b.id === 'parking_3') {
      hw = 20;
      hh = 6;
      hd = 10;
    }
    registerInteractable(b.id, bx, hh / 2, bz, hw, hh, hd);
  }

  // =========================================================================
  // 5. Instanced Low-Poly Trees Around Campus Fence & Countryside
  // =========================================================================
  const treeCoords: Array<[number, number]> = [];
  // Fence perimeter trees (West, North, South, East)
  for (let z = -46; z <= 46; z += 9) {
    treeCoords.push([-91, z]);
    if (Math.abs(z + 18) > 7) treeCoords.push([86, z]);
  }
  for (let x = -86; x <= 82; x += 11) {
    treeCoords.push([x, -47]);
    if (x < -34 || (x > 2 && x < 24) || x > 80) {
      treeCoords.push([x, 46.5]);
    }
  }
  // Decorative courtyard trees
  const courtyardTrees: Array<[number, number]> = [
    [-28, -28],
    [-28, 22],
    [-10, -24],
    [16, -24],
    [29, -14],
    [29, 22],
    [52, -16],
    [52, 22],
    [76, 22],
    [-55, -36],
    [-55, 38],
    [-128, 20],
    [-120, -40],
    [-70, -85],
    [15, -85],
    [75, -80],
    [130, -45],
    [130, 15],
    [-100, 80],
    [-20, 82],
    [55, 82],
    [125, 72],
  ];
  treeCoords.push(...courtyardTrees);

  const treeCount = treeCoords.length;
  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.42, 2.2, 6));
  const crownLowGeo = trackGeo(new THREE.DodecahedronGeometry(1.9, 0));
  const crownTopGeo = trackGeo(new THREE.DodecahedronGeometry(1.35, 0));

  const trunkInst = new THREE.InstancedMesh(trunkGeo, matWood, treeCount);
  const crownMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78, flatShading: true })
  );
  const crownLowInst = new THREE.InstancedMesh(crownLowGeo, crownMat, treeCount);
  const crownTopInst = new THREE.InstancedMesh(crownTopGeo, crownMat, treeCount);

  trunkInst.castShadow = !isSoftwareGl;
  crownLowInst.castShadow = !isSoftwareGl;
  crownTopInst.castShadow = !isSoftwareGl;

  const dummy = new THREE.Object3D();
  const colorPalette = [
    new THREE.Color(0x4ade80),
    new THREE.Color(0x22c55e),
    new THREE.Color(0x16a34a),
    new THREE.Color(0x84cc16),
  ];

  for (let i = 0; i < treeCount; i++) {
    const [tx, tz] = treeCoords[i];
    const scaleJitter = 0.85 + ((i * 37) % 30) / 100; // ±15%
    const rotY = ((i * 53) % 360) * (Math.PI / 180);

    dummy.position.set(tx, 1.1 * scaleJitter, tz);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.setScalar(scaleJitter);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, 3.0 * scaleJitter, tz);
    dummy.scale.set(scaleJitter, scaleJitter * 0.95, scaleJitter);
    dummy.updateMatrix();
    crownLowInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, 4.45 * scaleJitter, tz);
    dummy.scale.setScalar(scaleJitter * 0.92);
    dummy.updateMatrix();
    crownTopInst.setMatrixAt(i, dummy.matrix);

    const tint = colorPalette[i % colorPalette.length];
    crownLowInst.setColorAt(i, tint);
    crownTopInst.setColorAt(i, tint.clone().offsetHSL(0.01, 0, 0.05));
  }
  trunkInst.instanceMatrix.needsUpdate = true;
  crownLowInst.instanceMatrix.needsUpdate = true;
  crownTopInst.instanceMatrix.needsUpdate = true;
  if (crownLowInst.instanceColor) crownLowInst.instanceColor.needsUpdate = true;
  if (crownTopInst.instanceColor) crownTopInst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  crownLowInst.computeBoundingSphere();
  crownTopInst.computeBoundingSphere();
  root.add(trunkInst, crownLowInst, crownTopInst);

  // =========================================================================
  // 6. Street Lamps (ไฟถนนใหญ่ & ไฟทางเดินในโรงเรียน)
  // =========================================================================
  const lampCoords: Array<[number, number, number]> = [];
  // Along South Main Highway
  for (let x = -85; x <= 75; x += 20) {
    lampCoords.push([x, 51.5, Math.PI]);
  }
  // Along East Main Highway
  for (let z = -45; z <= 30; z += 18) {
    lampCoords.push([94, z, -Math.PI / 2]);
  }
  // Along internal campus spine & central plaza
  for (const [lx, lz, rot] of [
    [-26, 26, Math.PI / 2],
    [-26, 8, Math.PI / 2],
    [-26, -12, Math.PI / 2],
    [25, 22, 0],
    [25, -14, 0],
    [52, 18, Math.PI / 2],
    [52, -10, Math.PI / 2],
  ] as Array<[number, number, number]>) {
    lampCoords.push([lx, lz, rot]);
  }

  for (const [lx, lz, rot] of lampCoords) {
    const lamp = new THREE.Group();
    lamp.position.set(lx, 0, lz);
    lamp.rotation.y = rot;

    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.16, 4.8, 6)), matSteel);
    pole.position.y = 2.4;
    lamp.add(pole);

    const arm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.14, 1.3)), matSteel);
    arm.position.set(0, 4.75, 0.55);
    lamp.add(arm);

    const bulb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.55, 0.25, 0.75)), matLampBulb);
    bulb.position.set(0, 4.62, 1.1);
    lamp.add(bulb);

    const glowCone = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(2.6, 4.4, 10, 1, true)), matLampGlowCone);
    glowCone.position.set(0, 2.3, 1.1);
    lamp.add(glowCone);

    const lightPool = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(3.6, 14)), matLampPool);
    lightPool.rotation.x = -Math.PI / 2;
    lightPool.position.set(0, 0.08, 1.1);
    lamp.add(lightPool);

    root.add(lamp);
  }

  // Cute Low-Poly Moving Cars on Main Road (animated gently on GPU)
  const carColors = [0xef4444, 0x3b82f6, 0xf59e0b];
  const roadCars: Array<{ mesh: THREE.Group; offset: number; speed: number }> = [];
  for (let c = 0; c < 3; c++) {
    const car = new THREE.Group();
    const carBody = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.2, 1.15, 2.1)),
      trackMat(new THREE.MeshStandardMaterial({ color: carColors[c], roughness: 0.35, metalness: 0.2, flatShading: true }))
    );
    carBody.position.y = 0.8;
    carBody.castShadow = true;
    car.add(carBody);

    const cabin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.2, 0.85, 1.85)), matWarmWhite);
    cabin.position.set(-0.2, 1.65, 0);
    car.add(cabin);

    for (const wx of [-1.3, 1.3]) {
      for (const wz of [-0.95, 0.95]) {
        const wheel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 10)), matDarkTire);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(wx, 0.4, wz);
        car.add(wheel);
      }
    }
    for (const hz of [-0.65, 0.65]) {
      const hl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.15, 0.22, 0.35)), matHeadlight);
      hl.position.set(2.12, 0.82, hz);
      car.add(hl);
    }

    car.position.set(-80 + c * 55, 0.06, 59.2);
    root.add(car);
    roadCars.push({ mesh: car, offset: c * 0.33, speed: 0.025 });
  }

  // =========================================================================
  // 7. Dynamic Lighting & Animation Updaters
  // =========================================================================
  const updateLighting = (state: DayNightLightingState) => {
    scene.background = new THREE.Color(state.skyColorHex);
    scene.fog = new THREE.FogExp2(state.fogColorHex, 0.0024);
    scene.environmentIntensity = 0.92 - state.nightFactor * 0.82;

    sunLight.color.set(state.sunColorHex);
    sunLight.intensity = state.sunIntensity * (1 - state.nightFactor * 0.45);
    sunLight.position.set(...state.sunPosition);

    hemiLight.color.set(state.hemiSkyHex);
    hemiLight.groundColor.set(state.hemiGroundHex);
    hemiLight.intensity = state.hemiIntensity * (1 - state.nightFactor * 0.52);
    ambientLight.intensity = state.ambientLightIntensity * (1 - state.nightFactor * 0.55);

    matWindow.emissiveIntensity = state.windowEmissiveIntensity * 1.45;
    matLampBulb.emissiveIntensity = state.lampIntensity > 0 ? 2.4 + state.lampIntensity * 0.45 : 0;
    matHeadlight.emissiveIntensity = state.lampIntensity > 0 ? 2.6 : 0;
    matLampGlowCone.opacity = Math.min(0.28, state.lampIntensity * 0.065);
    matLampPool.opacity = Math.min(0.32, state.lampIntensity * 0.075);

    for (const pl of nightPointLights) {
      pl.intensity = state.lampIntensity * 26;
    }

    starMat.opacity = state.starOpacity;
    moonMat.opacity = state.starOpacity * 0.95;
  };

  const updateAnimation = (elapsedSec: number) => {
    // Gentle ripple on Thai Flag
    const pos = flagGeometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = flagBasePositions[i * 3];
      const y = flagBasePositions[i * 3 + 1];
      const wave = Math.sin(elapsedSec * 3.4 - x * 1.4) * (x / 4.2) * 0.35;
      const lift = Math.cos(elapsedSec * 2.2 - x * 0.9) * (x / 4.2) * 0.08;
      pos.setXYZ(i, x, y + lift, wave);
    }
    pos.needsUpdate = true;

    // Gentle traffic along main South road (-110 to +75)
    for (const rc of roadCars) {
      const t = (elapsedSec * rc.speed + rc.offset) % 1;
      rc.mesh.position.x = -110 + t * 185;
    }
  };

  const dispose = () => {
    textures.dispose();
    for (const g of disposableGeometries) g.dispose();
    for (const m of disposableMaterials) m.dispose();
  };

  return {
    root,
    interactables,
    buildingAnchors,
    updateLighting,
    updateAnimation,
    dispose,
  };
}
