interface HexShellHeaderProps {
  username: string;
  avatarId: string;
  level: number;
  exp: number;
  credits: number;
  water: number;
  maxWater: number;
  energy: number;
  maxEnergy: number;
  waterPerSec: number;
  energyPerSec: number;
  radiationLevel: number;
  fertilizer: number;
}

function formatRate(rate: number): string {
  const sign = rate >= 0 ? '+' : '';
  const val = Number.isInteger(rate) ? rate.toString() : rate.toFixed(1);
  return `${sign}${val}`;
}

const NeonFrame = ({
  r, g, b,
  children,
  className = ''
}: {
  r: number; g: number; b: number;
  children: React.ReactNode;
  className?: string;
}) => (
  <div
    className={`rounded-[5px] px-1.5 py-[2px] bg-black/30 ${className}`}
    style={{
      border: `1px solid rgba(${r},${g},${b},0.5)`,
      boxShadow: `0 0 6px rgba(${r},${g},${b},0.35), 0 0 12px rgba(${r},${g},${b},0.12)`,
    }}
  >
    {children}
  </div>
);

const HexShellHeader: React.FC<HexShellHeaderProps> = ({
  username, avatarId, level, exp, credits,
  water, maxWater, energy, maxEnergy,
  waterPerSec, energyPerSec, radiationLevel, fertilizer
}) => {
  const expForNextLevel = 80 + level * 8 + Math.pow(level, 0.65) * 12;
  const expProgress = Math.min(100, (exp / expForNextLevel) * 100);

  const radR = radiationLevel > 60 ? 239 : radiationLevel > 30 ? 234 : 156;
  const radG = radiationLevel > 60 ? 68 : radiationLevel > 30 ? 179 : 163;
  const radB = radiationLevel > 60 ? 68 : radiationLevel > 30 ? 8 : 175;

  return (
    <header className="fixed top-0 left-0 w-full z-40 h-20 bg-gradient-to-b from-[#0e0e0f] to-[#0e0e0f]/95 backdrop-blur-xl border-b border-[#00f3ff]/10 shadow-[0_4px_30px_rgba(0,0,0,0.8)] rounded-bl-[20px] rounded-br-[20px]">
      {/* Subtle grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(rgba(0,243,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(0,243,255,0.5) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      <div className="relative max-w-md mx-auto h-full flex items-center">
        {/* ─── AVATAR — full height, flush top/bottom ─── */}
        <div className="w-[80px] h-full flex-shrink-0 relative">
          <div
            className="absolute inset-0 rounded-full"
            style={{
              boxShadow: [
                '0 0 10px rgba(0,243,255,0.9)',
                '0 0 25px rgba(0,243,255,0.5)',
              ].join(', '),
              border: '2px solid rgba(0,243,255,0.9)',
            }}
          >
            <img
              src={`/images/avatars/avatar-${avatarId}.svg`}
              alt="avatar"
              loading="eager"
              decoding="async"
              draggable={false}
              className="w-full h-full object-cover rounded-full user-asset"
            />
          </div>
        </div>

        {/* ─── CONTENT next to avatar ─── */}
        <div className="flex items-center flex-1 min-w-0 pr-3 pl-1.5">

          {/* LEFT: Name + Level */}
          <div className="flex flex-col min-w-0 gap-[2px] self-center max-w-[90px]">
            <span
              className="text-[13px] font-semibold truncate leading-tight text-pink-300"
              style={{ textShadow: '0 0 10px rgba(255,36,228,0.5), 0 0 20px rgba(255,36,228,0.2)' }}
            >
              {username}
            </span>
            <div className="bg-black/40 backdrop-blur-md border border-white/[0.06] rounded-md px-2 py-[3px]">
              <span className="font-mono text-[10px] text-cyan-400 font-semibold">LVL {level}</span>
              <div className="h-[3px] bg-gray-800/60 rounded-full mt-[2px] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-cyan-300 to-purple-500"
                  style={{ width: `${expProgress}%` }}
                />
              </div>
            </div>
          </div>

          {/* RIGHT: Resources pushed to right edge */}
          <div className="flex flex-col justify-center gap-[4px] ml-auto">
            {/* Row 1: Water + Energy */}
            <div className="flex items-center gap-1.5 justify-end">
              <NeonFrame r={0} g={243} b={255}>
                <div className="flex items-center gap-1 text-[9px] font-mono leading-tight">
                  <span className="text-cyan-300">💧</span>
                  <span className="text-white font-medium">{Math.round(water)}</span>
                  <span className="text-gray-500">/{maxWater}</span>
                  <span className={waterPerSec >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                    {formatRate(waterPerSec)}/s
                  </span>
                </div>
              </NeonFrame>
              <NeonFrame r={255} g={184} b={0}>
                <div className="flex items-center gap-1 text-[9px] font-mono leading-tight">
                  <span className="text-amber-300">⚡</span>
                  <span className="text-white font-medium">{Math.round(energy)}</span>
                  <span className="text-gray-500">/{maxEnergy}</span>
                  <span className={energyPerSec >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                    {formatRate(energyPerSec)}/s
                  </span>
                </div>
              </NeonFrame>
            </div>

            {/* Row 2: Radiation + Fertilizer + Credits (credits at bottom right) */}
            <div className="flex items-center gap-1.5 justify-end">
              <NeonFrame r={radR} g={radG} b={radB}>
                <span className="text-[9px] font-mono leading-tight whitespace-nowrap">
                  ☢️ {Math.round(radiationLevel)}
                </span>
              </NeonFrame>
              <NeonFrame r={74} g={222} b={128}>
                <span className="text-[9px] font-mono leading-tight whitespace-nowrap">
                  🌱 {fertilizer}
                </span>
              </NeonFrame>
              <NeonFrame r={54} g={253} b={15}>
                <span className="text-[9px] font-mono leading-tight text-emerald-400 whitespace-nowrap">
                  💲{credits.toLocaleString()}
                </span>
              </NeonFrame>
            </div>
          </div>

        </div>
      </div>

      {/* ─── BOTTOM: Jagged neon border with rounded corners ─── */}
      <div
        className="absolute bottom-0 left-0 w-full h-[6px] animate-pulse"
        style={{
          background: 'linear-gradient(90deg, transparent 0%, rgba(0,243,255,0.9) 25%, rgba(0,243,255,1) 50%, rgba(0,243,255,0.9) 75%, transparent 100%)',
          clipPath: 'polygon(' +
            '0% 70%, 0.3% 45%, 0.7% 25%, 1.2% 40%, 2% 65%, 2.5% 85%, ' +
            '3% 100%, 4.5% 20%, 6% 100%, 7.5% 50%, 9% 100%, ' +
            '10.5% 30%, 12% 100%, 13.5% 60%, 15% 100%, 16.5% 20%, 18% 100%, ' +
            '19.5% 45%, 21% 100%, 22.5% 25%, 24% 100%, 25.5% 55%, 27% 100%, ' +
            '28.5% 35%, 30% 100%, 31.5% 65%, 33% 100%, 34.5% 15%, 36% 100%, ' +
            '37.5% 50%, 39% 100%, 40.5% 30%, 42% 100%, 43.5% 60%, 45% 100%, ' +
            '46.5% 20%, 48% 100%, 49.5% 45%, 51% 100%, 52.5% 25%, 54% 100%, ' +
            '55.5% 55%, 57% 100%, 58.5% 35%, 60% 100%, 61.5% 65%, 63% 100%, ' +
            '64.5% 15%, 66% 100%, 67.5% 50%, 69% 100%, 70.5% 30%, 72% 100%, ' +
            '73.5% 60%, 75% 100%, 76.5% 20%, 78% 100%, 79.5% 45%, 81% 100%, ' +
            '82.5% 25%, 84% 100%, 85.5% 55%, 87% 100%, 88.5% 35%, 90% 100%, ' +
            '91.5% 65%, 93% 100%, 94.5% 15%, 96% 100%, 97% 100%, ' +
            '97.5% 85%, 98% 65%, 98.8% 40%, 99.3% 25%, 99.7% 45%, 100% 70%' +
          ')',
          filter: 'drop-shadow(0 0 6px rgba(0,243,255,0.9)) drop-shadow(0 0 12px rgba(0,243,255,0.5))',
        }}
      />
    </header>
  );
};

export default HexShellHeader;
