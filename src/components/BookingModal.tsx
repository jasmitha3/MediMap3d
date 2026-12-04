import React, { useState, useMemo } from 'react';
import { X, CheckCircle2, Calendar, Clock, Phone, User, FileText, Navigation } from 'lucide-react';
import { Booking, FLOOR_META, RoomItem, TIME_SLOTS } from '../types';
import { formatFriendlyDate, generateBookingId, getTodayDateLabel, getTomorrowDateLabel } from '../utils/storage';

interface BookingModalProps {
  isOpen: boolean;
  initialRoom: RoomItem | null;
  allRooms: RoomItem[];
  onClose: () => void;
  onConfirmBooking: (booking: Booking) => void;
  onShowPath: (room: RoomItem) => void;
}

/** Deterministic SVG QR-style matrix generated from a Booking ID */
const QrPassBox: React.FC<{ code: string }> = ({ code }) => {
  const cells = useMemo(() => {
    const grid: boolean[] = [];
    let seed = 0;
    for (let i = 0; i < code.length; i++) {
      seed = (seed * 31 + code.charCodeAt(i)) % 9973;
    }
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        // Corner finder markers
        const inTopLeft = r < 3 && c < 3;
        const inTopRight = r < 3 && c > 5;
        const inBottomLeft = r > 5 && c < 3;
        if (inTopLeft || inTopRight || inBottomLeft) {
          const isBorder =
            (inTopLeft && (r === 0 || r === 2 || c === 0 || c === 2 || (r === 1 && c === 1))) ||
            (inTopRight && (r === 0 || r === 2 || c === 6 || c === 8 || (r === 1 && c === 7))) ||
            (inBottomLeft && (r === 6 || r === 8 || c === 0 || c === 2 || (r === 7 && c === 1)));
          grid.push(Boolean(isBorder));
        } else {
          seed = (seed * 73 + r * 17 + c * 29 + 11) % 1009;
          grid.push(seed % 2 === 0);
        }
      }
    }
    return grid;
  }, [code]);

  return (
    <div className="inline-flex flex-col items-center bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
      <svg viewBox="0 0 90 90" className="w-24 h-24" aria-label={`QR pass for booking ${code}`}>
        {cells.map((filled, idx) => {
          if (!filled) return null;
          const x = (idx % 9) * 10;
          const y = Math.floor(idx / 9) * 10;
          return <rect key={idx} x={x + 1} y={y + 1} width="8" height="8" rx="1.5" fill="#0f172a" />;
        })}
      </svg>
      <span className="mt-2 font-mono text-xs font-bold text-blue-700 tracking-wider">{code}</span>
    </div>
  );
};

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  initialRoom,
  allRooms,
  onClose,
  onConfirmBooking,
  onShowPath,
}) => {
  const doctorRooms = useMemo(() => allRooms.filter((r) => r.isDoctorRoom), [allRooms]);

  const defaultRoomId = useMemo(() => {
    if (initialRoom && initialRoom.isDoctorRoom) return initialRoom.id;
    return doctorRooms[0]?.id ?? allRooms[0]?.id ?? '';
  }, [initialRoom, doctorRooms, allRooms]);

  const [selectedRoomId, setSelectedRoomId] = useState<string>(defaultRoomId);
  const [patientName, setPatientName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [date, setDate] = useState(getTomorrowDateLabel());
  const [timeSlot, setTimeSlot] = useState<string>('10 AM');
  const [problemDescription, setProblemDescription] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  // Keep selectedRoomId synced when initialRoom changes
  React.useEffect(() => {
    if (isOpen) {
      setSelectedRoomId(defaultRoomId);
      setConfirmedBooking(null);
      setErrorMsg('');
    }
  }, [isOpen, defaultRoomId]);

  if (!isOpen) return null;

  const selectedRoom = allRooms.find((r) => r.id === selectedRoomId) || doctorRooms[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim()) {
      setErrorMsg('Please enter the patient name.');
      return;
    }
    if (!phoneNumber.trim() || phoneNumber.trim().length < 7) {
      setErrorMsg('Please enter a valid phone number.');
      return;
    }
    if (!selectedRoom) {
      setErrorMsg('Please select a doctor.');
      return;
    }

    const newBooking: Booking = {
      id: generateBookingId(),
      roomId: selectedRoom.id,
      doctorName: selectedRoom.doctorName,
      speciality: selectedRoom.name,
      roomNumber: selectedRoom.roomNumber,
      floor: selectedRoom.floor,
      feesLabel: selectedRoom.feesLabel,
      patientName: patientName.trim(),
      phoneNumber: phoneNumber.trim(),
      date,
      timeSlot,
      problemDescription: problemDescription.trim() || 'General consultation',
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
    };

    onConfirmBooking(newBooking);
    setConfirmedBooking(newBooking);
    setPatientName('');
    setPhoneNumber('');
    setProblemDescription('');
    setErrorMsg('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="px-6 py-4 bg-blue-600 text-white flex items-center justify-between">
          <div>
            <h2 id="booking-modal-title" className="font-display font-bold text-lg">
              {confirmedBooking ? 'Appointment Confirmed' : 'Book Doctor Appointment'}
            </h2>
            <p className="text-xs text-blue-100 mt-0.5">
              {confirmedBooking
                ? 'Present this QR pass at Reception or Clinic Desk'
                : 'Instant slot confirmation · Saved automatically'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking modal"
            className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedBooking ? (
          /* Success Screen with QR Style Box */
          <div className="p-6 space-y-5">
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-display font-bold text-slate-900 text-base">
                  Booking Confirmed for {confirmedBooking.doctorName} on{' '}
                  {formatFriendlyDate(confirmedBooking.date)} {confirmedBooking.timeSlot}
                </p>
                <p className="text-xs text-emerald-800 mt-1">
                  Booking ID: <span className="font-mono font-bold">{confirmedBooking.id}</span> ·{' '}
                  {FLOOR_META[confirmedBooking.floor].label}, Room {confirmedBooking.roomNumber}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-5 bg-slate-50 rounded-2xl p-5 border border-slate-200/80">
              <QrPassBox code={confirmedBooking.id} />

              <div className="flex-1 w-full space-y-2 text-sm">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Patient</span>
                  <span className="font-semibold text-slate-900 text-right">{confirmedBooking.patientName}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Phone</span>
                  <span className="font-mono text-slate-900 text-right">{confirmedBooking.phoneNumber}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Department</span>
                  <span className="font-semibold text-slate-900 text-right">{confirmedBooking.speciality}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Schedule</span>
                  <span className="font-semibold text-blue-700 text-right">
                    {formatFriendlyDate(confirmedBooking.date)}, {confirmedBooking.timeSlot}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Consultation Fee</span>
                  <span className="font-mono font-semibold text-slate-900 text-right">{confirmedBooking.feesLabel}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  const rm = allRooms.find((r) => r.id === confirmedBooking.roomId);
                  onClose();
                  if (rm) onShowPath(rm);
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-blue-600 text-blue-600 hover:bg-blue-50 font-semibold text-sm transition-colors cursor-pointer"
              >
                <Navigation className="w-4 h-4" />
                <span>Show Room Path</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          /* Booking Form */
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {errorMsg && (
              <div className="px-4 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                {errorMsg}
              </div>
            )}

            <div>
              <label htmlFor="booking-doctor" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Doctor &amp; Department
              </label>
              <select
                id="booking-doctor"
                value={selectedRoomId}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                {doctorRooms.map((rm) => (
                  <option key={rm.id} value={rm.id}>
                    {rm.doctorName} — {rm.name} ({rm.feesLabel}) · Rm {rm.roomNumber}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="patient-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Patient Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="patient-name"
                    type="text"
                    required
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="e.g. Ananya Rao"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="patient-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="patient-phone"
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+91 98765 00000"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="booking-date" className="text-xs font-semibold text-slate-700">
                    Date
                  </label>
                  <div className="flex items-center gap-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setDate(getTodayDateLabel())}
                      className={`font-medium cursor-pointer ${
                        date === getTodayDateLabel() ? 'text-blue-600 underline' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Today
                    </button>
                    <span className="text-slate-300">/</span>
                    <button
                      type="button"
                      onClick={() => setDate(getTomorrowDateLabel())}
                      className={`font-medium cursor-pointer ${
                        date === getTomorrowDateLabel() ? 'text-blue-600 underline' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      Tomorrow
                    </button>
                  </div>
                </div>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="booking-date"
                    type="date"
                    required
                    min={getTodayDateLabel()}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="booking-time" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Time Slot
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    id="booking-time"
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="problem-desc" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Problem Description
              </label>
              <div className="relative">
                <FileText className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                <textarea
                  id="problem-desc"
                  rows={2}
                  value={problemDescription}
                  onChange={(e) => setProblemDescription(e.target.value)}
                  placeholder="Briefly describe symptoms or reason for visit..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 resize-none"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm shadow-blue-600/25 transition-colors cursor-pointer"
              >
                Confirm Booking
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
