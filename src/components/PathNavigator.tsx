import React, { useEffect, useRef } from 'react';
import { Accessibility, Footprints, Clock, X, CalendarPlus, CheckCircle2 } from 'lucide-react';
import { FLOOR_META, PathMode, RoomItem } from '../types';

interface PathNavigatorProps {
  room: RoomItem;
  pathMode: PathMode;
  onChangePathMode: (mode: PathMode) => void;
  onClose: () => void;
  onBookDoctor: (room: RoomItem) => void;
}

export const PathNavigator: React.FC<PathNavigatorProps> = ({
  room,
  pathMode,
  onChangePathMode,
  onClose,
  onBookDoctor,
}) => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [room.id]);

  const isGround = room.floor === 'ground';
  const steps = pathMode === 'wheelchair' ? room.path.wheelchairSteps : room.path.stairsSteps;
  const walkTime = pathMode === 'wheelchair' ? room.path.wheelchairTime : room.path.stairsTime;

  // Compute SVG path coordinates on a 560x240 architectural schematic
  const entryX = 64;
  const entryY = 196;
  const hubX = pathMode === 'wheelchair' ? 215 : 295;
  const hubY = 122;

  const targetX = room.path.wing === 'left' ? 115 : room.path.wing === 'right' ? 455 : 280;
  const targetY = isGround ? (room.path.wing === 'center' ? 120 : 62) : room.path.corridorY < 50 ? 54 : 180;

  const svgPath = isGround
    ? `M ${entryX} ${entryY} L ${entryX} 122 L ${targetX} 122 L ${targetX} ${targetY}`
    : `M ${entryX} ${entryY} L ${entryX} ${hubY} L ${hubX} ${hubY} L ${targetX} ${hubY} L ${targetX} ${targetY}`;

  return (
    <section
      ref={sectionRef}
      aria-label="Step-by-step indoor path navigator"
      className="bg-white rounded-3xl border-2 border-blue-200 shadow-md p-5 sm:p-7"
    >
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-600">
            <span>Live Indoor Wayfinding</span>
            <span aria-hidden="true">·</span>
            <span>{FLOOR_META[room.floor].label}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">Rm {room.roomNumber}</span>
          </div>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900 mt-1">
            Route to {room.emoji} {room.name}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Total Time */}
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-50 text-blue-700 font-semibold text-sm">
            <Clock className="w-4 h-4" />
            <span className="font-mono tabular-nums">{walkTime}</span>
          </div>

          {/* Wheelchair vs Stairs Segmented Toggle */}
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-xl" role="group" aria-label="Route mode">
            <button
              type="button"
              onClick={() => onChangePathMode('wheelchair')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                pathMode === 'wheelchair'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Accessibility className="w-3.5 h-3.5" />
              <span>Wheelchair Path (Lift Only)</span>
            </button>
            <button
              type="button"
              onClick={() => onChangePathMode('stairs')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                pathMode === 'stairs'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Footprints className="w-3.5 h-3.5" />
              <span>Stairs Path</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close path navigator"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Map + Steps Grid */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Animated Blue Dotted Route SVG Map */}
        <div className="lg:col-span-7 bg-slate-50 rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span className="font-medium text-slate-700">
              Interactive Path Map ({pathMode === 'wheelchair' ? 'Step-free Lift Route' : 'Stairwell Route'})
            </span>
            <span className="font-mono">{FLOOR_META[room.floor].shortLabel} Schematic</span>
          </div>

          <svg
            viewBox="0 0 560 240"
            className="w-full h-auto rounded-xl bg-white border border-slate-100"
            role="img"
            aria-label={`Animated blue dotted path from Main Entrance to ${room.name}`}
          >
            {/* Architectural grid */}
            <defs>
              <pattern id="mapGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#f1f5f9" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="560" height="240" fill="url(#mapGrid)" />

            {/* Hospital Wing Blocks */}
            <rect x="28" y="24" width="160" height="62" rx="10" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.5" />
            <text x="108" y="43" textAnchor="middle" fontSize="10" fill="#64748b" fontWeight="600">
              WEST WING
            </text>

            <rect x="372" y="24" width="160" height="62" rx="10" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.5" />
            <text x="452" y="43" textAnchor="middle" fontSize="10" fill="#64748b" fontWeight="600">
              EAST WING
            </text>

            <rect x="372" y="154" width="160" height="62" rx="10" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.5" />
            <text x="452" y="204" textAnchor="middle" fontSize="10" fill="#64748b" fontWeight="600">
              SOUTH CORRIDOR
            </text>

            {/* Main Corridor Band */}
            <rect x="44" y="106" width="472" height="32" rx="8" fill="#eff6ff" stroke="#dbeafe" strokeWidth="1" />

            {/* Lift & Stairs Hubs */}
            <g transform="translate(215, 122)">
              <rect
                x="-26"
                y="-14"
                width="52"
                height="28"
                rx="7"
                fill={pathMode === 'wheelchair' && !isGround ? '#2563eb' : '#ffffff'}
                stroke="#93c5fd"
                strokeWidth="1.5"
              />
              <text
                x="0"
                y="4"
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill={pathMode === 'wheelchair' && !isGround ? '#ffffff' : '#1e40af'}
              >
                LIFT
              </text>
            </g>

            <g transform="translate(295, 122)">
              <rect
                x="-28"
                y="-14"
                width="56"
                height="28"
                rx="7"
                fill={pathMode === 'stairs' && !isGround ? '#2563eb' : '#ffffff'}
                stroke="#93c5fd"
                strokeWidth="1.5"
              />
              <text
                x="0"
                y="4"
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill={pathMode === 'stairs' && !isGround ? '#ffffff' : '#1e40af'}
              >
                STAIRS
              </text>
            </g>

            {/* Static Soft Path Underlay */}
            <path
              d={svgPath}
              fill="none"
              stroke="#bfdbfe"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Animated Blue Dotted Path Line */}
            <path
              d={svgPath}
              fill="none"
              stroke="#2563EB"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="8 10"
              className="animate-dash-flow"
            />

            {/* Main Entrance Start Marker */}
            <g transform={`translate(${entryX}, ${entryY})`}>
              <circle r="10" fill="#0f172a" />
              <circle r="4" fill="#ffffff" />
              <rect x="-38" y="14" width="88" height="20" rx="6" fill="#0f172a" />
              <text x="6" y="27" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ffffff">
                MAIN ENTRANCE
              </text>
            </g>

            {/* Destination Pin */}
            <g transform={`translate(${targetX}, ${targetY})`}>
              <circle r="16" fill="#2563EB" opacity="0.16" />
              <circle r="10" fill="#2563EB" stroke="#ffffff" strokeWidth="2.5" />
              <rect x="-54" y="-34" width="108" height="20" rx="6" fill="#2563EB" />
              <text x="0" y="-21" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ffffff">
                {room.name.toUpperCase()} ({room.roomNumber})
              </text>
            </g>
          </svg>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>Blue dotted line indicates active indoor path</span>
            <span className="font-mono text-slate-700">Destination: Room {room.roomNumber}</span>
          </div>
        </div>

        {/* Step-by-Step Instructions */}
        <div className="lg:col-span-5 flex flex-col justify-between bg-slate-50/70 rounded-2xl border border-slate-200/80 p-5">
          <div>
            <h3 className="font-display font-bold text-base text-slate-900 mb-4">
              Step-by-Step Directions
            </h3>

            <ol className="space-y-3.5">
              {steps.map((step, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-xl bg-blue-600 text-white font-mono tabular-nums text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 shadow-sm shadow-blue-600/20">
                    {index + 1}
                  </span>
                  <div className="text-sm text-slate-700 leading-relaxed">
                    <span className="font-semibold text-slate-900">Step {index + 1}:</span> {step}
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-5 pt-4 border-t border-slate-200/80 flex items-center gap-2 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {pathMode === 'wheelchair'
                  ? 'Step-free wheelchair & stretcher accessible route verified.'
                  : 'Fastest stairwell route selected.'}
              </span>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200/80 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-500">{room.doctorName}</p>
              <p className="text-sm font-semibold text-slate-900 font-mono tabular-nums">{room.feesLabel}</p>
            </div>
            <button
              type="button"
              onClick={() => onBookDoctor(room)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm shadow-blue-600/20 transition-colors cursor-pointer whitespace-nowrap"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>Book Doctor</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
