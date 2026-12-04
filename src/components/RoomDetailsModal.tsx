import React from 'react';
import { X, Navigation, CalendarPlus, Clock, IndianRupee, CheckCircle2, XCircle, MapPin } from 'lucide-react';
import { FLOOR_META, RoomItem } from '../types';

interface RoomDetailsModalProps {
  room: RoomItem | null;
  onClose: () => void;
  onShowPath: (room: RoomItem) => void;
  onBookDoctor: (room: RoomItem) => void;
}

export const RoomDetailsModal: React.FC<RoomDetailsModalProps> = ({
  room,
  onClose,
  onShowPath,
  onBookDoctor,
}) => {
  if (!room) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="room-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Room Photo Gradient Placeholder */}
        <div className={`relative h-44 bg-gradient-to-br ${room.gradient} p-6 flex flex-col justify-between text-white`}>
          {/* Architectural subtle pattern */}
          <div
            className="absolute inset-0 opacity-15 pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.6) 1px, transparent 0)',
              backgroundSize: '20px 20px',
            }}
          />

          <div className="relative flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/20 backdrop-blur-md px-3 py-1 rounded-lg">
              <MapPin className="w-3.5 h-3.5" />
              {FLOOR_META[room.floor].label} · Room {room.roomNumber}
            </span>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close room details"
              className="p-1.5 rounded-xl bg-black/20 hover:bg-black/35 text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative flex items-end gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-4xl shadow-lg">
              <span aria-hidden="true">{room.emoji}</span>
            </div>
            <div>
              <h2 id="room-modal-title" className="font-display font-bold text-2xl leading-tight">
                {room.name}
              </h2>
              <p className="text-sm text-white/90 mt-0.5">{room.speciality}</p>
            </div>
          </div>
        </div>

        {/* Details Body */}
        <div className="p-6 space-y-5">
          <p className="text-sm text-slate-600 leading-relaxed">{room.description}</p>

          <div className="grid grid-cols-2 gap-3.5 bg-slate-50 rounded-2xl p-4 border border-slate-100">
            <div>
              <p className="text-xs text-slate-500">Doctor / Lead</p>
              <p className="text-sm font-semibold text-slate-900 mt-0.5">{room.doctorName}</p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Speciality</p>
              <p className="text-sm font-semibold text-slate-900 mt-0.5">{room.speciality}</p>
            </div>

            <div>
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <IndianRupee className="w-3 h-3" /> Fees
              </p>
              <p className="text-sm font-semibold font-mono tabular-nums text-blue-700 mt-0.5">
                {room.feesLabel}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <Clock className="w-3 h-3" /> Timing
              </p>
              <p className="text-sm font-semibold text-slate-900 mt-0.5">{room.timing}</p>
            </div>

            <div className="col-span-2 pt-2 border-t border-slate-200/80 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600">Available Today</span>
              {room.availableToday ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Yes — Walk-in &amp; Appointments Open
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-red-600">
                  <XCircle className="w-4 h-4 text-red-500" />
                  No — Restricted Access
                </span>
              )}
            </div>
          </div>

          {/* Action Buttons: Show Path & Book Doctor */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                onShowPath(room);
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-blue-600 text-blue-600 hover:bg-blue-50 font-semibold text-sm transition-colors cursor-pointer"
            >
              <Navigation className="w-4 h-4" />
              <span>Show Path</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onBookDoctor(room);
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm shadow-blue-600/25 transition-colors cursor-pointer"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>Book Doctor</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
