import React, { useState, useRef, useEffect } from 'react';
import { Search, AlertCircle, CalendarCheck, ShieldCheck, X, MapPin } from 'lucide-react';
import { AppView, FLOOR_META, RoomItem } from '../types';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSelectSearchResult: (room: RoomItem) => void;
  allRooms: RoomItem[];
  onOpenEmergency: () => void;
  bookingsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onNavigate,
  searchQuery,
  onSearchChange,
  onSelectSearchResult,
  allRooms,
  onOpenEmergency,
  bookingsCount,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const matches = normalizedQuery
    ? allRooms.filter(
        (r) =>
          r.name.toLowerCase().includes(normalizedQuery) ||
          r.doctorName.toLowerCase().includes(normalizedQuery) ||
          r.speciality.toLowerCase().includes(normalizedQuery) ||
          r.roomNumber.toLowerCase().includes(normalizedQuery)
      )
    : [];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && matches.length > 0) {
      e.preventDefault();
      onSelectSearchResult(matches[0]);
      setDropdownOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 sm:py-3 flex flex-wrap lg:flex-nowrap items-center justify-between gap-3 lg:gap-6">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => onNavigate('navigator')}
          className="flex items-center gap-2.5 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg shrink-0"
        >
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm shadow-blue-600/25 group-hover:bg-blue-700 transition-colors">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M3 9l9-6 9 6v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9z" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M12 8v8M8 12h8" strokeLinecap="round" />
            </svg>
          </div>
          <span className="font-display font-bold text-lg sm:text-xl tracking-tight text-slate-900 whitespace-nowrap">
            MediMap <span className="text-blue-600">3D</span>
          </span>
        </button>

        {/* Action buttons on mobile right / desktop right */}
        <div className="flex items-center gap-2 lg:order-3 shrink-0">
          <button
            type="button"
            onClick={onOpenEmergency}
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white font-semibold text-xs sm:text-sm shadow-sm shadow-red-600/25 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Emergency</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate(activeView === 'bookings' ? 'navigator' : 'bookings')}
            className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'bookings'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300 hover:text-blue-600'
            }`}
          >
            <CalendarCheck className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">My Bookings</span>
            <span className="sm:hidden">Bookings</span>
            {bookingsCount > 0 && (
              <span
                className={`font-mono tabular-nums text-xs font-semibold px-1.5 py-0.5 rounded-md ${
                  activeView === 'bookings' ? 'bg-blue-500 text-white' : 'bg-blue-50 text-blue-700'
                }`}
              >
                {bookingsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate(activeView === 'admin' ? 'navigator' : 'admin')}
            className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'admin'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Admin</span>
          </button>
        </div>

        {/* Search Bar */}
        <div ref={searchRef} className="relative w-full lg:flex-1 lg:max-w-md lg:order-2">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setDropdownOpen(true)}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setDropdownOpen(true);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Search Cardiology, Blood Test, Pharmacy, Dr..."
              aria-label="Search rooms, specialities, or doctors"
              className="w-full pl-10 pr-9 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  setDropdownOpen(false);
                }}
                aria-label="Clear search"
                className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-600 rounded-md cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {dropdownOpen && normalizedQuery && (
            <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden z-50">
              {matches.length > 0 ? (
                <ul className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                  {matches.map((room) => (
                    <li key={room.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectSearchResult(room);
                          setDropdownOpen(false);
                        }}
                        className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-blue-50/70 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-xl shrink-0" aria-hidden="true">
                            {room.emoji}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate">
                              {room.name}{' '}
                              <span className="font-mono text-xs font-normal text-slate-500">
                                · Rm {room.roomNumber}
                              </span>
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {FLOOR_META[room.floor].label} · {room.doctorName}
                            </p>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 shrink-0">
                          <MapPin className="w-3.5 h-3.5" />
                          Locate
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="px-4 py-4 text-sm text-slate-500 text-center">
                  No rooms or doctors found for "{searchQuery}".
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
