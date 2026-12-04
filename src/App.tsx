import { useState, useEffect, useMemo, useCallback } from 'react';
import { Layers } from 'lucide-react';
import { AppView, Booking, FloorId, FLOOR_META, PathMode, RoomItem } from './types';
import { INITIAL_ROOMS, buildCustomDoctorRoom } from './data/hospitalData';
import {
  loadBookings,
  saveBookings,
  loadCustomDoctors,
  saveCustomDoctors,
} from './utils/storage';
import { Navbar } from './components/Navbar';
import { Building3D } from './components/Building3D';
import { FloorView } from './components/FloorView';
import { PathNavigator } from './components/PathNavigator';
import { RoomDetailsModal } from './components/RoomDetailsModal';
import { BookingModal } from './components/BookingModal';
import { EmergencyModal } from './components/EmergencyModal';
import { MyBookingsPage } from './components/MyBookingsPage';
import { AdminDashboard } from './components/AdminDashboard';

const FLOOR_TABS: FloorId[] = ['ground', 'first', 'second'];

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('navigator');
  const [activeFloor, setActiveFloor] = useState<FloorId>('ground');
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedRoomId, setHighlightedRoomId] = useState<string | null>(null);

  const [customDoctors, setCustomDoctors] = useState<RoomItem[]>(() => loadCustomDoctors());
  const [bookings, setBookings] = useState<Booking[]>(() => loadBookings());

  const [selectedRoomForModal, setSelectedRoomForModal] = useState<RoomItem | null>(null);
  const [pathRoom, setPathRoom] = useState<RoomItem | null>(null);
  const [pathMode, setPathMode] = useState<PathMode>('wheelchair');

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingInitialRoom, setBookingInitialRoom] = useState<RoomItem | null>(null);

  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);

  const allRooms = useMemo(() => [...INITIAL_ROOMS, ...customDoctors], [customDoctors]);

  // Persist bookings and custom doctors to localStorage
  useEffect(() => {
    saveBookings(bookings);
  }, [bookings]);

  useEffect(() => {
    saveCustomDoctors(customDoctors);
  }, [customDoctors]);

  // Smart live search: auto-switch floor and highlight + scroll to top match
  const handleSearchChange = useCallback(
    (query: string) => {
      setSearchQuery(query);
      const q = query.trim().toLowerCase();
      if (q.length < 2) {
        setHighlightedRoomId(null);
        return;
      }

      const matches = allRooms.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.doctorName.toLowerCase().includes(q) ||
          r.speciality.toLowerCase().includes(q) ||
          r.roomNumber.toLowerCase().includes(q)
      );

      if (matches.length > 0) {
        const topMatch = matches[0];
        setActiveView('navigator');
        setActiveFloor(topMatch.floor);
        setHighlightedRoomId(topMatch.id);
      } else {
        setHighlightedRoomId(null);
      }
    },
    [allRooms]
  );

  const handleSelectSearchResult = useCallback((room: RoomItem) => {
    setActiveView('navigator');
    setActiveFloor(room.floor);
    setHighlightedRoomId(room.id);
    setSearchQuery(room.name);
  }, []);

  const handleShowPath = useCallback((room: RoomItem) => {
    setActiveView('navigator');
    setActiveFloor(room.floor);
    setHighlightedRoomId(room.id);
    setPathRoom(room);
  }, []);

  const handleOpenBookDoctor = useCallback((room: RoomItem | null) => {
    setBookingInitialRoom(room);
    setBookingModalOpen(true);
  }, []);

  const handleConfirmBooking = useCallback((newBooking: Booking) => {
    setBookings((prev) => [newBooking, ...prev]);
  }, []);

  const handleCancelBooking = useCallback((bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: 'Cancelled' } : b))
    );
  }, []);

  const handleAddDoctor = useCallback(
    (input: { name: string; speciality: string; fees: number; floor: FloorId }) => {
      const countOnFloor = allRooms.filter((r) => r.floor === input.floor).length;
      const newRoom = buildCustomDoctorRoom({
        ...input,
        existingCountOnFloor: countOnFloor,
      });
      setCustomDoctors((prev) => [...prev, newRoom]);
    },
    [allRooms]
  );

  const activeBookingsCount = useMemo(
    () => bookings.filter((b) => b.status === 'Confirmed').length,
    [bookings]
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar
        activeView={activeView}
        onNavigate={setActiveView}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onSelectSearchResult={handleSelectSearchResult}
        allRooms={allRooms}
        onOpenEmergency={() => setEmergencyModalOpen(true)}
        bookingsCount={activeBookingsCount}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {activeView === 'navigator' && (
          <>
            {/* Floor Selector Bar */}
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="font-display font-bold text-lg sm:text-xl text-slate-900 text-balance">
                    Smart 3D Hospital Floor Navigator
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Select a floor to explore clinics, view live indoor routes, or book a doctor.
                  </p>
                </div>
              </div>

              {/* 3 Floor Selector Buttons */}
              <div
                className="inline-flex items-center p-1.5 bg-slate-100 rounded-2xl self-start md:self-auto"
                role="tablist"
                aria-label="Hospital floor selector"
              >
                {FLOOR_TABS.map((floorId) => {
                  const isActive = activeFloor === floorId;
                  return (
                    <button
                      key={floorId}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setActiveFloor(floorId);
                        if (highlightedRoomId) {
                          const highlightedRoom = allRooms.find((r) => r.id === highlightedRoomId);
                          if (highlightedRoom && highlightedRoom.floor !== floorId) {
                            setHighlightedRoomId(null);
                          }
                        }
                      }}
                      className={`px-3.5 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/25'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {FLOOR_META[floorId].label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3D Building + Floor Room Cards Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-4">
                <Building3D
                  activeFloor={activeFloor}
                  onSelectFloor={setActiveFloor}
                  rooms={allRooms}
                />
              </div>

              <div className="lg:col-span-8">
                <FloorView
                  activeFloor={activeFloor}
                  rooms={allRooms}
                  highlightedRoomId={highlightedRoomId}
                  searchQuery={searchQuery}
                  onSelectRoom={setSelectedRoomForModal}
                  onShowPath={handleShowPath}
                />
              </div>
            </div>

            {/* Animated Show Path Section */}
            {pathRoom && (
              <PathNavigator
                room={pathRoom}
                pathMode={pathMode}
                onChangePathMode={setPathMode}
                onClose={() => setPathRoom(null)}
                onBookDoctor={(rm) => handleOpenBookDoctor(rm)}
              />
            )}
          </>
        )}

        {activeView === 'bookings' && (
          <MyBookingsPage
            bookings={bookings}
            allRooms={allRooms}
            onCancelBooking={handleCancelBooking}
            onShowPath={handleShowPath}
            onBackToNavigator={() => setActiveView('navigator')}
          />
        )}

        {activeView === 'admin' && (
          <AdminDashboard
            isAuthenticated={isAdminAuthenticated}
            onLoginSuccess={() => setIsAdminAuthenticated(true)}
            onLogout={() => setIsAdminAuthenticated(false)}
            bookings={bookings}
            allRooms={allRooms}
            onCancelBooking={handleCancelBooking}
            onAddDoctor={handleAddDoctor}
            onBackToNavigator={() => setActiveView('navigator')}
            onInspectFloor={(floor) => {
              setActiveFloor(floor);
              setActiveView('navigator');
            }}
          />
        )}
      </main>

      {/* Modals */}
      <RoomDetailsModal
        room={selectedRoomForModal}
        onClose={() => setSelectedRoomForModal(null)}
        onShowPath={handleShowPath}
        onBookDoctor={(rm) => handleOpenBookDoctor(rm)}
      />

      <BookingModal
        isOpen={bookingModalOpen}
        initialRoom={bookingInitialRoom}
        allRooms={allRooms}
        onClose={() => setBookingModalOpen(false)}
        onConfirmBooking={handleConfirmBooking}
        onShowPath={handleShowPath}
      />

      <EmergencyModal
        isOpen={emergencyModalOpen}
        onClose={() => setEmergencyModalOpen(false)}
        onOpenEmergencyFloor={() => {
          const emergencyRoom = allRooms.find((r) => r.id === 'emergency');
          setActiveView('navigator');
          setActiveFloor('ground');
          if (emergencyRoom) {
            setHighlightedRoomId(emergencyRoom.id);
            setPathRoom(emergencyRoom);
          }
        }}
      />

      <footer className="border-t border-slate-200 bg-white py-4 px-4 sm:px-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>MediMap 3D · Smart Hospital Wayfinding &amp; Clinic Appointments</span>
          <span>24x7 Emergency Helpline: +91 98765 43210</span>
        </div>
      </footer>
    </div>
  );
}
