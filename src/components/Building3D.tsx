import React from 'react';
import { FloorId, FLOOR_META, RoomItem } from '../types';

interface Building3DProps {
  activeFloor: FloorId;
  onSelectFloor: (floor: FloorId) => void;
  rooms: RoomItem[];
}

const FLOOR_ORDER: FloorId[] = ['second', 'first', 'ground'];

export const Building3D: React.FC<Building3DProps> = ({ activeFloor, onSelectFloor, rooms }) => {
  const getFloorStats = (floor: FloorId) => {
    const floorRooms = rooms.filter((r) => r.floor === floor);
    const openCount = floorRooms.filter((r) => r.isOpen).length;
    return { total: floorRooms.length, openCount };
  };

  return (
    <aside className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 sm:p-6 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-display font-bold text-base text-slate-900">3D Hospital Block</h2>
            <p className="text-xs text-slate-500 mt-0.5">Click any floor level to inspect</p>
          </div>
          <span className="font-mono text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
            {FLOOR_META[activeFloor].levelNumber} Active
          </span>
        </div>

        {/* Isometric 3D Building SVG Illustration */}
        <div className="relative w-full py-2 flex items-center justify-center">
          <svg
            viewBox="0 0 320 330"
            className="w-full max-w-[290px] h-auto select-none"
            role="img"
            aria-label="3D isometric illustration of the 3-floor MediMap hospital building"
          >
            <defs>
              <linearGradient id="roofGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#eff6ff" />
                <stop offset="100%" stopColor="#dbeafe" />
              </linearGradient>
              <linearGradient id="activeTop" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#2563eb" />
              </linearGradient>
              <linearGradient id="inactiveTop" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f8fafc" />
                <stop offset="100%" stopColor="#e2e8f0" />
              </linearGradient>
              <filter id="softDrop" x="-15%" y="-15%" width="130%" height="140%">
                <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#1e3a8a" floodOpacity="0.12" />
              </filter>
            </defs>

            {/* Ground Shadow */}
            <ellipse cx="160" cy="300" rx="115" ry="18" fill="#cbd5e1" opacity="0.4" />

            {/* Render floors bottom-to-top so upper floors naturally overlap lower ones */}
            {(['ground', 'first', 'second'] as FloorId[]).map((floorId, idx) => {
              const isActive = activeFloor === floorId;
              // yOffset: ground = 215, first = 145, second = 75
              const baseY = 215 - idx * 68;
              const liftOffset = isActive ? -6 : 0;
              const y = baseY + liftOffset;

              return (
                <g
                  key={floorId}
                  onClick={() => onSelectFloor(floorId)}
                  className="cursor-pointer transition-transform duration-200"
                  filter={isActive ? 'url(#softDrop)' : undefined}
                >
                  {/* Left face */}
                  <polygon
                    points={`50,${y + 38} 160,${y + 78} 160,${y + 106} 50,${y + 66}`}
                    fill={isActive ? '#1d4ed8' : '#cbd5e1'}
                    stroke={isActive ? '#1e40af' : '#94a3b8'}
                    strokeWidth="1.2"
                  />
                  {/* Right face */}
                  <polygon
                    points={`160,${y + 78} 270,${y + 38} 270,${y + 66} 160,${y + 106}`}
                    fill={isActive ? '#2563eb' : '#94a3b8'}
                    stroke={isActive ? '#1e40af' : '#64748b'}
                    strokeWidth="1.2"
                  />
                  {/* Top deck */}
                  <polygon
                    points={`160,${y} 270,${y + 38} 160,${y + 78} 50,${y + 38}`}
                    fill={isActive ? 'url(#activeTop)' : 'url(#inactiveTop)'}
                    stroke={isActive ? '#1d4ed8' : '#94a3b8'}
                    strokeWidth="1.5"
                  />

                  {/* Subtle architectural grid lines on top deck */}
                  <line
                    x1="105"
                    y1={y + 19}
                    x2="215"
                    y2={y + 58}
                    stroke={isActive ? '#93c5fd' : '#cbd5e1'}
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <line
                    x1="215"
                    y1={y + 19}
                    x2="105"
                    y2={y + 58}
                    stroke={isActive ? '#93c5fd' : '#cbd5e1'}
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />

                  {/* Windows on Left Face */}
                  {[0, 1, 2].map((w) => {
                    const wx = 66 + w * 28;
                    const wy = y + 51 + w * 10;
                    return (
                      <polygon
                        key={w}
                        points={`${wx},${wy} ${wx + 14},${wy + 5} ${wx + 14},${wy + 16} ${wx},${wy + 11}`}
                        fill={isActive ? '#dbeafe' : '#f1f5f9'}
                        opacity="0.9"
                      />
                    );
                  })}

                  {/* Windows on Right Face */}
                  {[0, 1, 2].map((w) => {
                    const wx = 178 + w * 28;
                    const wy = y + 71 - w * 10;
                    return (
                      <polygon
                        key={w}
                        points={`${wx},${wy} ${wx + 14},${wy - 5} ${wx + 14},${wy + 6} ${wx},${wy + 11}`}
                        fill={isActive ? '#bfdbfe' : '#e2e8f0'}
                        opacity="0.9"
                      />
                    );
                  })}

                  {/* Floor Label Tag */}
                  <g transform={`translate(160, ${y + 39})`}>
                    <rect
                      x="-38"
                      y="-12"
                      width="76"
                      height="22"
                      rx="7"
                      fill={isActive ? '#ffffff' : '#0f172a'}
                      opacity={isActive ? '0.96' : '0.82'}
                    />
                    <text
                      x="0"
                      y="3"
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight="700"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                      fill={isActive ? '#1d4ed8' : '#ffffff'}
                    >
                      {FLOOR_META[floorId].shortLabel}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* Rooftop Medical Cross Helipad / Beacon */}
            <g transform="translate(160, 42)">
              <rect x="-15" y="-12" width="30" height="24" rx="6" fill="#2563eb" />
              <path d="M0 -6V6M-6 0H6" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" />
            </g>

            {/* Entrance Canopy Indicator at Ground Level */}
            <g transform="translate(102, 282)">
              <rect x="-28" y="0" width="56" height="18" rx="6" fill="#0f172a" />
              <text
                x="0"
                y="12"
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="600"
                fill="#ffffff"
                fontFamily="DM Sans, sans-serif"
              >
                MAIN ENTRY
              </text>
            </g>
          </svg>
        </div>
      </div>

      {/* Floor Quick Stack Breakdown */}
      <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
        {FLOOR_ORDER.map((floorId) => {
          const stats = getFloorStats(floorId);
          const isActive = activeFloor === floorId;
          return (
            <button
              key={floorId}
              type="button"
              onClick={() => onSelectFloor(floorId)}
              className={`w-full px-3.5 py-2.5 rounded-2xl flex items-center justify-between text-left transition-all cursor-pointer ${
                isActive
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`font-mono text-xs font-semibold px-1.5 py-0.5 rounded-md ${
                    isActive ? 'bg-blue-500 text-white' : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  {FLOOR_META[floorId].levelNumber}
                </span>
                <span className="text-sm font-semibold">{FLOOR_META[floorId].label}</span>
              </div>
              <span className={`font-mono tabular-nums text-xs ${isActive ? 'text-blue-100' : 'text-slate-500'}`}>
                {stats.openCount}/{stats.total} Open
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
};
