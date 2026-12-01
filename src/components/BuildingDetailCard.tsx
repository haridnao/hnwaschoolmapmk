import { ChevronLeft, ChevronRight, Compass, X } from 'lucide-react';
import {
  BuildingInfo,
  CAMPUS_BUILDINGS,
  CAMPUS_ZONES,
} from '../map/campusData';

interface BuildingDetailCardProps {
  building: BuildingInfo;
  isNight: boolean;
  onSelectBuilding: (buildingId: string) => void;
  onOverview: () => void;
}

export default function BuildingDetailCard({
  building,
  isNight,
  onSelectBuilding,
  onOverview,
}: BuildingDetailCardProps) {
  const zoneMeta = CAMPUS_ZONES.find((z) => z.id === building.zone);
  const currentIdx = CAMPUS_BUILDINGS.findIndex((b) => b.id === building.id);
  const prevBuilding =
    CAMPUS_BUILDINGS[
      (currentIdx - 1 + CAMPUS_BUILDINGS.length) % CAMPUS_BUILDINGS.length
    ];
  const nextBuilding =
    CAMPUS_BUILDINGS[(currentIdx + 1) % CAMPUS_BUILDINGS.length];

  const cardSurface = isNight
    ? 'bg-slate-900/95 text-slate-100 border-slate-700'
    : 'bg-white/95 text-slate-900 border-slate-200';
  const mutedText = isNight ? 'text-slate-300' : 'text-slate-600';

  return (
    <section
      aria-label={`รายละเอียด ${building.nameTh}`}
      className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-30 w-[min(460px,calc(100vw-2rem))] rounded-2xl border shadow-xl p-4 transition-colors duration-200 ${cardSurface}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span style={{ color: zoneMeta?.accentHex }}>
              {zoneMeta?.nameTh}
            </span>
            {building.floors && (
              <>
                <span aria-hidden="true" className={mutedText}>
                  ·
                </span>
                <span className={mutedText}>{building.floors}</span>
              </>
            )}
          </div>
          <h3 className="text-base font-bold leading-snug">{building.nameTh}</h3>
        </div>
        <button
          type="button"
          onClick={onOverview}
          aria-label="ปิดรายละเอียดและกลับสู่มุมมองรวม"
          className={`p-1.5 rounded-lg transition-colors shrink-0 ${
            isNight
              ? 'hover:bg-slate-800 text-slate-400'
              : 'hover:bg-slate-100 text-slate-500'
          }`}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className={`text-xs leading-relaxed mt-2 ${mutedText}`}>
        {building.detailsTh}
      </p>

      <div
        className={`mt-3 pt-2.5 border-t flex items-center justify-between gap-2 ${
          isNight ? 'border-slate-800' : 'border-slate-100'
        }`}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSelectBuilding(prevBuilding.id)}
            aria-label={`ไปยัง ${prevBuilding.nameTh}`}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              isNight
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>ก่อนหน้า</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectBuilding(nextBuilding.id)}
            aria-label={`ไปยัง ${nextBuilding.nameTh}`}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              isNight
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <span>ถัดไป</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onOverview}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 transition-colors whitespace-nowrap"
        >
          <Compass className="w-3.5 h-3.5" />
          <span>ภาพรวมโรงเรียน</span>
        </button>
      </div>
    </section>
  );
}
