import React, { useEffect, useRef } from 'react';
import { Navigation, ArrowUpRight, Clock, Stethoscope } from 'lucide-react';
import { FloorId, FLOOR_META, RoomItem } from '../types';

interface FloorViewProps {
  activeFloor: FloorId;
  rooms: RoomItem[];
  highlightedRoomId: string | null;
  searchQuery: string;
  onSelectRoom: (room: RoomItem) => void;
  onShowPath: (room: RoomItem) => void;
}

export const FloorView: React.FC<FloorViewProps> = ({
  activeFloor,
  rooms,
  highlightedRoomId,
  searchQuery,
  onSelectRoom,
  onShowPath,
}) => {
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const floorRooms = rooms.filter((r) => r.floor === activeFloor);
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const isRoomMatched = (room: RoomItem) => {
    if (highlightedRoomId === room.id) return true;
    if (!normalizedQuery) return false;
    return (
      room.name.toLowerCase().includes(normalizedQuery) ||
      room.doctorName.toLowerCase().includes(normalizedQuery) ||
      room.speciality.toLowerCase().includes(normalizedQuery) ||
      room.roomNumber.toLowerCase().includes(normalizedQuery)
    );
  };

  useEffect(() => {
    if (highlightedRoomId && cardRefs.current[highlightedRoomId]) {
      cardRefs.current[highlightedRoomId]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [highlightedRoomId, activeFloor]);

  return (
    <section className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 sm:p-7">
      {/* Floor Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg">
              {FLOOR_META[activeFloor].levelNumber}
            </span>
            <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900">
              {FLOOR_META[activeFloor].label} — Interactive 3D Deck
            </h2>
          </div>
          <p className="text-sm text-slate-500 mt-1">{FLOOR_META[activeFloor].tagline}</p>
        </div>

        {/* Status Legend */}
        <div className="flex items-center gap-4 text-xs font-medium text-slate-600 shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
            Open
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500" aria-hidden="true" />
            Closed
          </span>
        </div>
      </div>

      {/* 3D Perspective Floor Deck Container */}
      <div className="mt-6 perspective-3d">
        <div className="bg-gradient-to-br from-slate-50 via-blue-50/40 to-slate-50 rounded-3xl border border-slate-200/80 p-4 sm:p-6">
          {/* Corridor Reference Bar */}
          <div className="flex items-center justify-between text-xs text-slate-500 mb-4 px-1">
            <span>West Wing · Lift &amp; Stairs Access</span>
            <span className="font-mono tabular-nums">{floorRooms.length} Zones</span>
            <span>East Wing</span>
          </div>

          {/* Room Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {floorRooms.map((room) => {
              const matched = isRoomMatched(room);

              return (
                <div
                  key={room.id}
                  ref={(el) => {
                    cardRefs.current[room.id] = el;
                  }}
                  onClick={() => onSelectRoom(room)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectRoom(room);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  className={`group relative rounded-2xl p-5 transition-all duration-200 cursor-pointer flex flex-col justify-between text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    matched
                      ? 'bg-amber-50 border-2 border-amber-400 ring-4 ring-amber-300/60 shadow-lg shadow-amber-500/10 -translate-y-0.5'
                      : 'bg-white border border-slate-200/90 hover:border-blue-400 hover:shadow-md hover:-translate-y-0.5'
                  }`}
                >
                  <div>
                    {/* Top Row: Room Emoji + Number + Open/Closed Status */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${room.gradient} flex items-center justify-center text-2xl shadow-sm shrink-0`}
                        >
                          <span aria-hidden="true">{room.emoji}</span>
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span className="font-mono tabular-nums font-medium">Rm {room.roomNumber}</span>
                            {matched && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-semibold text-amber-700">Search Match</span>
                              </>
                            )}
                          </div>
                          <h3 className="font-display font-bold text-lg text-slate-900 truncate mt-0.5">
                            {room.name}
                          </h3>
                        </div>
                      </div>

                      {/* Green/Red Dot + Explicit Text Status */}
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 pt-1">
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${
                            room.isOpen ? 'bg-emerald-500' : 'bg-red-500'
                          }`}
                          aria-hidden="true"
                        />
                        <span className={room.isOpen ? 'text-emerald-700' : 'text-red-600'}>
                          {room.isOpen ? 'Open' : 'Closed'}
                        </span>
                      </div>
                    </div>

                    {/* Details Line */}
                    <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <span className="inline-flex items-center gap-1.5 text-slate-700 font-medium truncate">
                          <Stethoscope className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span className="truncate">{room.doctorName}</span>
                        </span>
                        {room.fees !== null && room.fees > 0 && (
                          <span className="font-mono tabular-nums text-xs font-semibold text-blue-700 shrink-0">
                            {room.feesLabel}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{room.timing}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Action Row */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onShowPath(room);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                        matched
                          ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'
                          : 'bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white'
                      }`}
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Show Path</span>
                    </button>

                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 group-hover:text-blue-600 transition-colors">
                      <span>Details</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
