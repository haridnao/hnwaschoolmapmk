import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import {
  BuildingInfo,
  CAMPUS_BUILDINGS,
  CAMPUS_ZONES,
  CampusZoneId,
} from '../map/campusData';

interface BuildingMenuProps {
  selectedBuildingId: string | null;
  onSelectBuilding: (buildingId: string | null) => void;
  onOverview: () => void;
  isNight: boolean;
  isOpen: boolean;
  onToggleOpen: () => void;
}

export default function BuildingMenu({
  selectedBuildingId,
  onSelectBuilding,
  onOverview,
  isNight,
  isOpen,
  onToggleOpen,
}: BuildingMenuProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeZone, setActiveZone] = useState<CampusZoneId | 'all'>('all');

  const filteredBuildings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CAMPUS_BUILDINGS.filter((b) => {
      if (activeZone !== 'all' && b.zone !== activeZone) return false;
      if (!q) return true;
      return (
        b.nameTh.toLowerCase().includes(q) ||
        b.shortLabel.toLowerCase().includes(q) ||
        b.summaryTh.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, activeZone]);

  const groupedByZone = useMemo(() => {
    return CAMPUS_ZONES.map((zone) => ({
      zone,
      items: filteredBuildings.filter((b) => b.zone === zone.id),
    })).filter((group) => group.items.length > 0);
  }, [filteredBuildings]);

  const panelSurface = isNight
    ? 'bg-slate-900/95 text-slate-100 border-slate-700/80'
    : 'bg-white/95 text-slate-900 border-slate-200';

  const mutedText = isNight ? 'text-slate-400' : 'text-slate-500';
  const inputSurface = isNight
    ? 'bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-400'
    : 'bg-slate-100 border-slate-200 text-slate-900 placeholder:text-slate-500';

  if (!isOpen) {
    return (
      <div className="fixed left-4 top-20 z-30">
        <button
          type="button"
          onClick={onToggleOpen}
          aria-label="เปิดเมนูรายชื่ออาคาร"
          className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl border shadow-lg text-sm font-semibold transition-colors whitespace-nowrap ${panelSurface} hover:border-sky-500`}
        >
          <MapPin className="w-4 h-4 text-sky-500 shrink-0" />
          <span>รายชื่ออาคาร ({CAMPUS_BUILDINGS.length})</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="เมนูเลือกดูอาคารโรงเรียนเมืองคง"
      className={`fixed left-4 top-20 bottom-4 z-30 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border shadow-xl flex flex-col overflow-hidden transition-colors duration-200 ${panelSurface}`}
    >
      {/* Header */}
      <div
        className={`px-4 py-3 border-b flex items-center justify-between gap-2 ${
          isNight ? 'border-slate-800' : 'border-slate-100'
        }`}
      >
        <div className="min-w-0">
          <h2 className="text-sm font-bold truncate">สำรวจอาคารสถานที่</h2>
          <p className={`text-xs truncate ${mutedText}`}>
            {CAMPUS_BUILDINGS.length} จุดสำคัญ · คลิกเพื่อซูมดู
          </p>
        </div>
        <button
          type="button"
          onClick={onToggleOpen}
          aria-label="ซ่อนเมนูด้านซ้าย"
          className={`p-1.5 rounded-lg transition-colors shrink-0 ${
            isNight
              ? 'hover:bg-slate-800 text-slate-300'
              : 'hover:bg-slate-100 text-slate-600'
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Overview Button + Search */}
      <div className="p-3 space-y-2.5">
        <button
          type="button"
          onClick={onOverview}
          className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
            selectedBuildingId === null
              ? 'bg-sky-600 text-white shadow-sm'
              : isNight
                ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                : 'bg-sky-50 text-sky-800 hover:bg-sky-100'
          }`}
        >
          <Compass className="w-4 h-4 shrink-0" />
          <span>ภาพรวมทั้งโรงเรียน</span>
        </button>

        <div className="relative">
          <Search
            className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${mutedText}`}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาชื่ออาคาร หรือ ประตู..."
            aria-label="ค้นหาอาคารในโรงเรียนเมืองคง"
            className={`w-full pl-8 pr-8 py-1.5 text-xs rounded-lg border focus:outline-none focus:ring-2 focus:ring-sky-500 ${inputSurface}`}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="ล้างคำค้นหา"
              className={`absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded ${mutedText}`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Zone Filter Tabs */}
        <div
          className={`grid grid-cols-5 gap-1 p-1 rounded-lg text-[11px] font-medium ${
            isNight ? 'bg-slate-800' : 'bg-slate-100'
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveZone('all')}
            className={`py-1 rounded-md transition-colors whitespace-nowrap ${
              activeZone === 'all'
                ? isNight
                  ? 'bg-slate-700 text-white'
                  : 'bg-white text-slate-900 shadow-sm'
                : mutedText
            }`}
          >
            ทั้งหมด
          </button>
          {CAMPUS_ZONES.map((z) => {
            const label =
              z.id === 'south'
                ? 'หน้า'
                : z.id === 'center'
                  ? 'กลาง'
                  : z.id === 'west'
                    ? 'ตก'
                    : 'ออก';
            return (
              <button
                key={z.id}
                type="button"
                onClick={() => setActiveZone(z.id)}
                className={`py-1 rounded-md transition-colors whitespace-nowrap ${
                  activeZone === z.id
                    ? isNight
                      ? 'bg-slate-700 text-white'
                      : 'bg-white text-slate-900 shadow-sm'
                    : mutedText
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Building List */}
      <nav
        aria-label="รายการอาคารและสถานที่"
        className="flex-1 overflow-y-auto campus-scroll px-3 pb-3 space-y-4"
      >
        {groupedByZone.length === 0 ? (
          <p className={`text-xs text-center py-8 ${mutedText}`}>
            ไม่พบอาคารที่ตรงกับคำค้นหา
          </p>
        ) : (
          groupedByZone.map(({ zone, items }) => (
            <div key={zone.id} className="space-y-1.5">
              <div className="px-1 flex items-center justify-between text-[11px] font-semibold">
                <span style={{ color: zone.accentHex }}>{zone.nameTh}</span>
                <span className={mutedText}>{zone.directionTh}</span>
              </div>
              <div className="space-y-1">
                {items.map((b: BuildingInfo) => {
                  const isActive = selectedBuildingId === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => onSelectBuilding(b.id)}
                      className={`w-full text-left px-3 py-2 rounded-xl border transition-colors ${
                        isActive
                          ? isNight
                            ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                            : 'bg-sky-50 border-sky-400 text-sky-950'
                          : isNight
                            ? 'bg-slate-800/70 border-transparent hover:bg-slate-800 text-slate-200'
                            : 'bg-slate-50/90 border-transparent hover:bg-slate-100 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold truncate">
                          {b.nameTh}
                        </span>
                        {b.floors && (
                          <span className={`text-[10px] shrink-0 ${mutedText}`}>
                            {b.floors.split(' ')[0]} {b.floors.split(' ')[1] ?? ''}
                          </span>
                        )}
                      </div>
                      <p className={`text-[11px] truncate mt-0.5 ${mutedText}`}>
                        {b.summaryTh}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </nav>
    </aside>
  );
}
