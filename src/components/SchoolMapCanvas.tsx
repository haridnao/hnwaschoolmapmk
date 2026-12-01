import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  BuildingInfo,
  CAMPUS_BUILDINGS,
  OVERVIEW_CAMERA,
  computeDayNightLighting,
} from '../map/campusData';
import { buildMueangKhongCampus, BuiltCampusScene } from '../map/campusBuilder';

interface SchoolMapCanvasProps {
  selectedBuildingId: string | null;
  overviewNonce: number;
  timeHour: number;
  onSelectBuilding: (buildingId: string | null) => void;
  showLabels: boolean;
}

const _projVec = new THREE.Vector3();
const _desiredPos = new THREE.Vector3(...OVERVIEW_CAMERA.position);
const _desiredTarget = new THREE.Vector3(...OVERVIEW_CAMERA.target);

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export default function SchoolMapCanvas({
  selectedBuildingId,
  overviewNonce,
  timeHour,
  onSelectBuilding,
  showLabels,
}: SchoolMapCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [webglError, setWebglError] = useState(false);

  const onSelectRef = useRef(onSelectBuilding);
  onSelectRef.current = onSelectBuilding;

  const selectedIdRef = useRef(selectedBuildingId);
  selectedIdRef.current = selectedBuildingId;

  const showLabelsRef = useRef(showLabels);
  showLabelsRef.current = showLabels;

  // Imperative bridge refs to avoid tearing down WebGL on React state updates
  const sceneCtrlRef = useRef<{
    applyTime: (hour: number) => void;
    flyToBuilding: (buildingId: string | null) => void;
    requestDraw: () => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const handleContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();

    // Mandatory studio environment map for PBR sheen and metallic trims
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.5, 650);
    camera.position.set(...OVERVIEW_CAMERA.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...OVERVIEW_CAMERA.target);
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.screenSpacePanning = false;
    controls.minDistance = 16;
    controls.maxDistance = 240;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minPolarAngle = 0.14;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.update();

    const campus: BuiltCampusScene = buildMueangKhongCampus(scene, renderer, isSoftwareGl);
    const initialLighting = computeDayNightLighting(timeHour);
    campus.updateLighting(initialLighting);
    campus.updateAnimation(0.5);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Camera fly-to state
    let flyActive = false;
    let frameId = 0;
    let timerId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    const startMs = performance.now();
    let prevMs = startMs;

    const updateFloatingLabels = () => {
      const cw = container.clientWidth || window.innerWidth;
      const ch = container.clientHeight || window.innerHeight;
      const labelsVisible = showLabelsRef.current;

      for (const b of CAMPUS_BUILDINGS) {
        const el = labelRefs.current.get(b.id);
        if (!el) continue;

        const isSelected = selectedIdRef.current === b.id;
        if (!labelsVisible || (!b.showFloatingLabel && !isSelected)) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        const anchor = campus.buildingAnchors.get(b.id);
        if (!anchor) continue;

        _projVec.copy(anchor).project(camera);
        if (_projVec.z < -1 || _projVec.z > 1) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        const sx = (_projVec.x * 0.5 + 0.5) * cw;
        const sy = (-_projVec.y * 0.5 + 0.5) * ch;

        if (sx < -40 || sx > cw + 40 || sy < -30 || sy > ch + 30) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';
      }
    };

    const advanceCameraFly = (dt: number) => {
      if (!flyActive) return false;
      const alpha = 1 - Math.exp(-5.8 * dt);
      camera.position.lerp(_desiredPos, alpha);
      controls.target.lerp(_desiredTarget, alpha);
      if (
        camera.position.distanceTo(_desiredPos) < 0.18 &&
        controls.target.distanceTo(_desiredTarget) < 0.12
      ) {
        camera.position.copy(_desiredPos);
        controls.target.copy(_desiredTarget);
        flyActive = false;
      }
      return flyActive;
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      if (!sync) {
        timerId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          timerId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          timerId = window.setTimeout(cb, 80);
        }
      };
      timerId = window.setTimeout(poll, 5);
    };

    // Coalesced on-demand renderer (used on Software WebGL so browser never stalls)
    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const stillFlying = advanceCameraFly(isSoftwareGl ? 0.24 : 0.08);
        controls.update();
        renderer.render(scene, camera);
        updateFloatingLabels();

        const done = () => {
          renderBusy = false;
          if (stillFlying || renderDirty) {
            requestRender();
          }
        };
        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    };

    // Continuous 60fps loop for GPU devices
    const tickGpu = () => {
      if (disposed) return;
      const nowMs = performance.now();
      const delta = Math.min((nowMs - prevMs) / 1000, 0.08);
      prevMs = nowMs;
      const elapsed = (nowMs - startMs) / 1000;
      advanceCameraFly(delta);
      controls.update();
      campus.updateAnimation(elapsed);
      renderer.render(scene, camera);
      updateFloatingLabels();
      frameId = requestAnimationFrame(tickGpu);
    };

    // Cancel automatic camera fly when user manually grabs the camera
    controls.addEventListener('start', () => {
      flyActive = false;
    });
    controls.addEventListener('change', () => {
      if (isSoftwareGl) requestRender();
    });

    // Raycasting on canvas click (distinguishing tap vs drag)
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const handlePointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 6) return; // Dragged orbit, not a click

      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(campus.interactables, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.buildingId as string | undefined;
        if (hitId) {
          onSelectRef.current(hitId);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    const handleResize = () => {
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      renderer.render(scene, camera);
      updateFloatingLabels();
      if (isSoftwareGl) {
        requestRender();
      }
    };
    window.addEventListener('resize', handleResize);

    sceneCtrlRef.current = {
      applyTime: (hour: number) => {
        campus.updateLighting(computeDayNightLighting(hour));
        if (isSoftwareGl) {
          if (!renderBusy) {
            renderer.render(scene, camera);
            updateFloatingLabels();
          } else {
            requestRender();
          }
        }
      },
      flyToBuilding: (buildingId: string | null) => {
        if (!buildingId) {
          _desiredPos.set(...OVERVIEW_CAMERA.position);
          _desiredTarget.set(...OVERVIEW_CAMERA.target);
          flyActive = true;
          if (isSoftwareGl) requestRender();
          return;
        }
        const b = CAMPUS_BUILDINGS.find((item) => item.id === buildingId);
        if (!b) return;
        _desiredPos.set(
          b.position[0] + b.cameraOffset[0],
          b.position[1] + b.cameraOffset[1],
          b.position[2] + b.cameraOffset[2]
        );
        _desiredTarget.set(
          b.position[0] + b.focusTargetOffset[0],
          b.position[1] + b.focusTargetOffset[1],
          b.position[2] + b.focusTargetOffset[2]
        );
        flyActive = true;
        if (isSoftwareGl) requestRender();
      },
      requestDraw: () => {
        if (isSoftwareGl) requestRender();
      },
    };

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      updateFloatingLabels();
      requestRender();
    } else {
      tickGpu();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      campus.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneCtrlRef.current = null;
    };
    // Mount once; updates flow through sceneCtrlRef
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync time-of-day updates to Three.js lights
  useEffect(() => {
    sceneCtrlRef.current?.applyTime(timeHour);
  }, [timeHour]);

  const didMountFlyRef = useRef(false);
  // Sync selected building camera fly-to
  useEffect(() => {
    if (!didMountFlyRef.current) {
      didMountFlyRef.current = true;
      return;
    }
    sceneCtrlRef.current?.flyToBuilding(selectedBuildingId);
  }, [selectedBuildingId, overviewNonce]);

  // Sync floating label visibility
  useEffect(() => {
    sceneCtrlRef.current?.requestDraw();
  }, [showLabels]);

  const lighting = computeDayNightLighting(timeHour);

  return (
    <div className="relative w-full h-full overflow-hidden select-none">
      {/* Dedicated WebGL Mount Container */}
      <div
        ref={mountRef}
        data-testid="school-map-canvas"
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* Floating Interactive Thai Building Name Labels */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
        {CAMPUS_BUILDINGS.map((b: BuildingInfo) => {
          const isSelected = selectedBuildingId === b.id;
          return (
            <button
              key={b.id}
              ref={(el) => {
                if (el) labelRefs.current.set(b.id, el);
                else labelRefs.current.delete(b.id);
              }}
              type="button"
              onClick={() => onSelectBuilding(b.id)}
              aria-label={`ดูข้อมูล ${b.nameTh}`}
              className={`absolute top-0 left-0 px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shadow-md border transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
                isSelected
                  ? 'bg-amber-500 text-slate-950 border-amber-300 z-20'
                  : lighting.isNight
                    ? 'bg-slate-900/90 text-amber-100 border-amber-400/50 hover:bg-amber-500 hover:text-slate-950'
                    : 'bg-white/95 text-slate-900 border-slate-200 hover:bg-sky-600 hover:text-white hover:border-sky-500'
              }`}
              style={{ opacity: 0, willChange: 'transform, opacity' }}
            >
              {b.shortLabel}
            </button>
          );
        })}
      </div>

      {webglError && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-900/90 text-white p-6 text-center">
          <div className="max-w-md space-y-2">
            <h2 className="text-lg font-bold">ไม่สามารถเปิดการแสดงผล 3 มิติได้</h2>
            <p className="text-sm text-slate-300">
              เบราว์เซอร์หรืออุปกรณ์นี้ปิดการทำงานของ WebGL กรุณาเปิด Hardware Acceleration หรือรีเฟรชหน้าเว็บ
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
