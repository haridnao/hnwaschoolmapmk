import { Moon, Sun, Sunrise } from 'lucide-react';
import { computeDayNightLighting, formatHourTh } from '../map/campusData';

interface TimeControlBarProps {
  timeHour: number;
  onChangeTime: (hour: number) => void;
}

export default function TimeControlBar({
  timeHour,
  onChangeTime,
}: TimeControlBarProps) {
  const lighting = computeDayNightLighting(timeHour);
  const isNight = lighting.isNight;

  const panelSurface = isNight
    ? 'bg-slate-900/95 text-slate-100 border-slate-700/80'
    : 'bg-white/95 text-slate-900 border-slate-200';

  const mutedText = isNight ? 'text-slate-400' : 'text-slate-500';

  const presets = [
    { label: 'กลางวัน', hour: 12, icon: Sun, activeBg: 'bg-amber-500 text-slate-950' },
    { label: 'เย็น', hour: 18, icon: Sunrise, activeBg: 'bg-orange-500 text-white' },
    { label: 'กลางคืน', hour: 21, icon: Moon, activeBg: 'bg-indigo-600 text-white' },
  ];

  return (
    <aside
      aria-label="แถบปรับเวลา กลางวันและกลางคืน"
      className={`fixed right-3 bottom-3 sm:bottom-auto sm:top-20 sm:right-4 z-30 w-52 sm:w-56 rounded-2xl border shadow-xl p-3 sm:p-3.5 space-y-2.5 sm:space-y-3 transition-colors duration-200 ${panelSurface}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {isNight ? (
            <Moon className="w-4 h-4 text-amber-300 shrink-0" />
          ) : lighting.duskFactor > 0.45 ? (
            <Sunrise className="w-4 h-4 text-orange-500 shrink-0" />
          ) : (
            <Sun className="w-4 h-4 text-amber-500 shrink-0" />
          )}
          <span className="text-xs font-bold">เวลาของวัน</span>
        </div>
        <span className="text-xs font-bold tabular-nums text-sky-600 dark:text-sky-400">
          {formatHourTh(timeHour)}
        </span>
      </div>

      {/* Time Range Slider */}
      <div className="space-y-1.5">
        <label htmlFor="day-night-slider" className="sr-only">
          ปรับเวลา กลางวัน หรือ กลางคืน
        </label>
        <input
          id="day-night-slider"
          type="range"
          min={6}
          max={23}
          step={0.25}
          value={timeHour}
          onChange={(e) => onChangeTime(parseFloat(e.target.value))}
          className="time-slider w-full"
          style={{
            background:
              'linear-gradient(90deg, #FDBA74 0%, #38BDF8 35%, #F59E0B 70%, #1E293B 100%)',
            borderRadius: '9999px',
            height: '8px',
          }}
        />
        <div className={`flex items-center justify-between text-[11px] ${mutedText}`}>
          <span>06:00</span>
          <span className="font-semibold">{lighting.phaseLabelTh}</span>
          <span>23:00</span>
        </div>
      </div>

      {/* Quick Presets */}
      <div
        className={`grid grid-cols-3 gap-1 p-1 rounded-xl ${
          isNight ? 'bg-slate-800' : 'bg-slate-100'
        }`}
      >
        {presets.map((preset) => {
          const Icon = preset.icon;
          const isCurrent = Math.abs(timeHour - preset.hour) < 1.2;
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => onChangeTime(preset.hour)}
              className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ${
                isCurrent
                  ? preset.activeBg
                  : isNight
                    ? 'text-slate-300 hover:bg-slate-700'
                    : 'text-slate-700 hover:bg-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{preset.label}</span>
            </button>
          );
        })}
      </div>

      <p className={`text-[11px] leading-relaxed ${mutedText}`}>
        {isNight
          ? 'ไฟอาคารเรียนและเสาไฟถนนสว่างอัตโนมัติในเวลากลางคืน'
          : 'เลื่อนแถบเวลาเพื่อชมแสงยามเย็นและไฟส่องสว่างตอนกลางคืน'}
      </p>
    </aside>
  );
}
