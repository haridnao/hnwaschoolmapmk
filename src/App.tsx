import { useCallback, useEffect, useMemo, useState } from 'react';
import { Compass, Eye, EyeOff, MapPin, Tag } from 'lucide-react';
import SchoolMapCanvas from './components/SchoolMapCanvas';
import BuildingMenu from './components/BuildingMenu';
import TimeControlBar from './components/TimeControlBar';
import BuildingDetailCard from './components/BuildingDetailCard';
import { CAMPUS_BUILDINGS, computeDayNightLighting } from './map/campusData';

export default function App() {
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);
  const [overviewNonce, setOverviewNonce] = useState(0);
  const [timeHour, setTimeHour] = useState<number>(12.5);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 768;
    }
    return true;
  });
  const [zenMode, setZenMode] = useState<boolean>(false);

  const lighting = useMemo(() => computeDayNightLighting(timeHour), [timeHour]);
  const isNight = lighting.isNight;

  const selectedBuilding = useMemo(
    () => CAMPUS_BUILDINGS.find((b) => b.id === selectedBuildingId) ?? null,
    [selectedBuildingId]
  );

  const handleSelectBuilding = useCallback((buildingId: string | null) => {
    setSelectedBuildingId(buildingId);
  }, []);

  const handleOverview = useCallback(() => {
    setSelectedBuildingId(null);
    setOverviewNonce((n) => n + 1);
  }, []);

  // Keyboard shortcut: Escape returns to overview, H toggles Zen mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'Escape') {
        handleOverview();
      } else if (e.key.toLowerCase() === 'h') {
        setZenMode((z) => !z);
      }
    };
    const onResize = () => {
      if (window.innerWidth < 768) {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [handleOverview]);

  const headerSurface = isNight
    ? 'bg-slate-900/95 text-slate-100 border-slate-700/80'
    : 'bg-white/95 text-slate-900 border-slate-200';

  return (
    <main
      data-time-phase={lighting.phaseLabelTh}
      data-selected-building={selectedBuildingId ?? 'overview'}
      className="relative w-screen h-screen overflow-hidden bg-sky-100"
    >
      {/* Full-Viewport 3D Interactive School Map */}
      <SchoolMapCanvas
        selectedBuildingId={selectedBuildingId}
        overviewNonce={overviewNonce}
        timeHour={timeHour}
        onSelectBuilding={handleSelectBuilding}
        showLabels={showLabels}
      />

      {/* Top Header Bar */}
      <header
        className={`fixed top-3 left-4 right-4 z-30 h-14 px-4 rounded-2xl border shadow-lg flex items-center justify-between gap-4 transition-colors duration-200 ${headerSurface}`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <MapPin className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-bold leading-tight truncate">
              โรงเรียนเมืองคง
            </h1>
            <p
              className={`text-[11px] truncate ${
                isNight ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              แผนที่โรงเรียน 3 มิติแบบโต้ตอบได้ · ทิศเหนือ (N ↑)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowLabels((s) => !s)}
            aria-pressed={showLabels}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap ${
              showLabels
                ? isNight
                  ? 'bg-sky-600/25 border-sky-500 text-sky-300'
                  : 'bg-sky-50 border-sky-300 text-sky-800'
                : isNight
                  ? 'bg-slate-800 border-slate-700 text-slate-300'
                  : 'bg-slate-100 border-slate-200 text-slate-600'
            }`}
          >
            <Tag className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">ป้ายชื่ออาคาร</span>
          </button>

          <button
            type="button"
            onClick={handleOverview}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap ${
              isNight
                ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                : 'bg-slate-100 border-slate-200 text-slate-800 hover:bg-slate-200'
            }`}
          >
            <Compass className="w-3.5 h-3.5 shrink-0 text-sky-500" />
            <span className="hidden sm:inline">มุมมองรวม</span>
          </button>

          <button
            type="button"
            onClick={() => setZenMode((z) => !z)}
            aria-label={zenMode ? 'แสดงเมนูทั้งหมด' : 'ซ่อนเมนูเพื่อดูแผนที่เต็มจอ'}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap ${
              zenMode
                ? 'bg-amber-500 border-amber-400 text-slate-950'
                : isNight
                  ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                  : 'bg-slate-100 border-slate-200 text-slate-800 hover:bg-slate-200'
            }`}
          >
            {zenMode ? (
              <Eye className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <EyeOff className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="hidden md:inline">
              {zenMode ? 'แสดงเมนู' : 'ซ่อนเมนู'}
            </span>
          </button>
        </div>
      </header>

      {/* Left Menu: Select Building */}
      {!zenMode && (
        <BuildingMenu
          selectedBuildingId={selectedBuildingId}
          onSelectBuilding={handleSelectBuilding}
          onOverview={handleOverview}
          isNight={isNight}
          isOpen={isMenuOpen}
          onToggleOpen={() => setIsMenuOpen((o) => !o)}
        />
      )}

      {/* Right Control: Day / Night Time Slider */}
      {!zenMode && (
        <TimeControlBar timeHour={timeHour} onChangeTime={setTimeHour} />
      )}

      {/* Bottom Center: Focused Building Info Card */}
      {!zenMode && selectedBuilding && (
        <BuildingDetailCard
          building={selectedBuilding}
          isNight={isNight}
          onSelectBuilding={(id) => handleSelectBuilding(id)}
          onOverview={handleOverview}
        />
      )}

      {/* Subtle Controls Hint (bottom-right on desktop when idle) */}
      {!zenMode && (
        <div
          className={`hidden lg:flex fixed right-4 bottom-4 z-20 px-3 py-1.5 rounded-xl border text-[11px] font-medium shadow-md pointer-events-none transition-colors ${
            isNight
              ? 'bg-slate-900/90 border-slate-700 text-slate-300'
              : 'bg-white/90 border-slate-200 text-slate-600'
          }`}
        >
          ลากเมาส์หมุน 360° · เลื่อนลูกกลิ้งซูม · คลิกป้ายชื่อหรือตัวอาคาร
        </div>
      )}
    </main>
  );
}
