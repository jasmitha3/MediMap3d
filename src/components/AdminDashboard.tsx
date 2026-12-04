import React, { useState } from 'react';
import { ShieldCheck, Eye, EyeOff, Lock, UserPlus, Trash2, ArrowLeft, CheckCircle2, Users, Calendar } from 'lucide-react';
import { Booking, FloorId, FLOOR_META, RoomItem } from '../types';
import { formatFriendlyDate, getTodayDateLabel } from '../utils/storage';

interface AdminDashboardProps {
  isAuthenticated: boolean;
  onLoginSuccess: () => void;
  onLogout: () => void;
  bookings: Booking[];
  allRooms: RoomItem[];
  onCancelBooking: (bookingId: string) => void;
  onAddDoctor: (input: { name: string; speciality: string; fees: number; floor: FloorId }) => void;
  onBackToNavigator: () => void;
  onInspectFloor: (floor: FloorId) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  isAuthenticated,
  onLoginSuccess,
  onLogout,
  bookings,
  allRooms,
  onCancelBooking,
  onAddDoctor,
  onBackToNavigator,
  onInspectFloor,
}) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  // Add New Doctor form state
  const [docName, setDocName] = useState('');
  const [docSpeciality, setDocSpeciality] = useState('');
  const [docFees, setDocFees] = useState('500');
  const [docFloor, setDocFloor] = useState<FloorId>('first');
  const [addedBanner, setAddedBanner] = useState<string | null>(null);

  const todayIso = getTodayDateLabel();
  const bookingsTodayCount = bookings.filter(
    (b) => b.status === 'Confirmed' && (b.date === todayIso || b.createdAt.startsWith(todayIso))
  ).length;
  const activeConfirmedCount = bookings.filter((b) => b.status === 'Confirmed').length;
  const doctorCount = allRooms.filter((r) => r.isDoctorRoom).length;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'admin123') {
      setAuthError('');
      setPassword('');
      onLoginSuccess();
    } else {
      setAuthError('Incorrect password. Please enter admin123.');
    }
  };

  const handleCreateDoctor = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = docName.trim();
    const trimmedSpec = docSpeciality.trim();
    const parsedFees = parseInt(docFees, 10);

    if (!trimmedName || !trimmedSpec || Number.isNaN(parsedFees) || parsedFees < 0) {
      return;
    }

    const formattedName = trimmedName.startsWith('Dr.') ? trimmedName : `Dr. ${trimmedName}`;
    onAddDoctor({
      name: formattedName,
      speciality: trimmedSpec,
      fees: parsedFees,
      floor: docFloor,
    });

    setAddedBanner(`${formattedName} (${trimmedSpec}) added to ${FLOOR_META[docFloor].label}.`);
    setDocName('');
    setDocSpeciality('');
    setDocFees('500');
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto my-8 bg-white rounded-3xl border border-slate-200/90 shadow-md p-6 sm:p-8">
        <button
          type="button"
          onClick={onBackToNavigator}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 mb-5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to 3D Hospital View</span>
        </button>

        <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center mb-4">
          <Lock className="w-5 h-5" />
        </div>
        <h1 className="font-display font-bold text-2xl text-slate-900">Admin Login</h1>
        <p className="text-sm text-slate-500 mt-1">
          Enter administrator credentials to manage bookings and add doctors.
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          {authError && (
            <div className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
              {authError}
            </div>
          )}

          <div>
            <label htmlFor="admin-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Admin Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password (admin123)"
                required
                className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Sign In to Admin Dashboard
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Admin Top Summary Bar */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBackToNavigator}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to 3D Hospital View</span>
          </button>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-blue-600" />
            <h1 className="font-display font-bold text-2xl text-slate-900">Hospital Admin Dashboard</h1>
          </div>
          <p className="text-sm text-slate-500 mt-0.5">Manage patient appointments and directory clinicians.</p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold transition-colors cursor-pointer self-start sm:self-center"
        >
          Log Out
        </button>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Bookings Today</span>
            <Calendar className="w-4 h-4 text-blue-600" />
          </div>
          <p className="font-display font-bold font-mono tabular-nums text-3xl text-slate-900 mt-2">
            {bookingsTodayCount}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Confirmed Bookings</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="font-display font-bold font-mono tabular-nums text-3xl text-slate-900 mt-2">
            {activeConfirmedCount}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Active Doctors &amp; Clinics</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <p className="font-display font-bold font-mono tabular-nums text-3xl text-slate-900 mt-2">
            {doctorCount}
          </p>
        </div>
      </div>

      {/* Main Split: Bookings Table + Add Doctor Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Bookings Table */}
        <section className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-slate-900">All Patient Bookings</h2>
            <span className="font-mono tabular-nums text-xs font-medium text-slate-500">
              {bookings.length} Total
            </span>
          </div>

          {bookings.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No bookings recorded yet. Patient bookings made from the 3D Navigator will appear here.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                    <th className="py-3 px-4">Booking ID</th>
                    <th className="py-3 px-4">Patient</th>
                    <th className="py-3 px-4">Doctor</th>
                    <th className="py-3 px-4">Schedule</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4 font-mono font-semibold text-blue-700 whitespace-nowrap">
                        {b.id}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-900">{b.patientName}</p>
                        <p className="font-mono text-xs text-slate-500">{b.phoneNumber}</p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-slate-900">{b.doctorName}</p>
                        <p className="text-xs text-slate-500">{b.speciality}</p>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <p className="text-slate-900">{formatFriendlyDate(b.date)}</p>
                        <p className="font-mono text-xs text-slate-500">{b.timeSlot}</p>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`text-xs font-semibold ${
                            b.status === 'Confirmed' ? 'text-emerald-700' : 'text-red-600'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {b.status === 'Confirmed' ? (
                          <button
                            type="button"
                            onClick={() => onCancelBooking(b.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Cancel</span>
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Add New Doctor Form */}
        <section className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <UserPlus className="w-5 h-5 text-blue-600" />
            <h2 className="font-display font-bold text-lg text-slate-900">Add New Doctor</h2>
          </div>

          {addedBanner && (
            <div className="mb-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 space-y-1.5">
              <p className="font-semibold">{addedBanner}</p>
              <button
                type="button"
                onClick={() => onInspectFloor(docFloor)}
                className="font-semibold text-blue-700 hover:underline cursor-pointer"
              >
                View on 3D Floor Map →
              </button>
            </div>
          )}

          <form onSubmit={handleCreateDoctor} className="space-y-4">
            <div>
              <label htmlFor="doc-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Doctor Name
              </label>
              <input
                id="doc-name"
                type="text"
                required
                value={docName}
                onChange={(e) => setDocName(e.target.value)}
                placeholder="e.g. Dr. Kavita Menon"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label htmlFor="doc-speciality" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Speciality / Department
              </label>
              <input
                id="doc-speciality"
                type="text"
                required
                value={docSpeciality}
                onChange={(e) => setDocSpeciality(e.target.value)}
                placeholder="e.g. Dermatology"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="doc-fees" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Fees (Rs)
                </label>
                <input
                  id="doc-fees"
                  type="number"
                  min="0"
                  required
                  value={docFees}
                  onChange={(e) => setDocFees(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label htmlFor="doc-floor" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Floor
                </label>
                <select
                  id="doc-floor"
                  value={docFloor}
                  onChange={(e) => setDocFloor(e.target.value as FloorId)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                >
                  <option value="ground">Ground Floor</option>
                  <option value="first">1st Floor</option>
                  <option value="second">2nd Floor</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm shadow-blue-600/20 transition-colors cursor-pointer"
            >
              Add Doctor to Floor Map
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
