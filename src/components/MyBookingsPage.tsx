import React from 'react';
import { CalendarX2, Navigation, ArrowLeft, CalendarCheck, Trash2 } from 'lucide-react';
import { Booking, FLOOR_META, RoomItem } from '../types';
import { formatFriendlyDate } from '../utils/storage';

interface MyBookingsPageProps {
  bookings: Booking[];
  allRooms: RoomItem[];
  onCancelBooking: (bookingId: string) => void;
  onShowPath: (room: RoomItem) => void;
  onBackToNavigator: () => void;
}

export const MyBookingsPage: React.FC<MyBookingsPageProps> = ({
  bookings,
  allRooms,
  onCancelBooking,
  onShowPath,
  onBackToNavigator,
}) => {
  const confirmedCount = bookings.filter((b) => b.status === 'Confirmed').length;

  return (
    <div className="space-y-6">
      {/* Header */}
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
          <h1 className="font-display font-bold text-2xl text-slate-900">My Bookings</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {bookings.length === 0
              ? 'No appointments scheduled yet.'
              : `Showing ${bookings.length} saved appointment${bookings.length > 1 ? 's' : ''} (${confirmedCount} confirmed).`}
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToNavigator}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm shadow-blue-600/20 transition-colors cursor-pointer whitespace-nowrap"
        >
          <CalendarCheck className="w-4 h-4" />
          <span>Book Another Doctor</span>
        </button>
      </div>

      {/* Empty State vs List */}
      {bookings.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-10 text-center">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">
            <CalendarX2 className="w-7 h-7" />
          </div>
          <h2 className="font-display font-bold text-lg text-slate-900">No Bookings Found</h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto mt-1.5">
            Select any specialist clinic from the 3D Hospital View and click Book Doctor to reserve a time slot.
          </p>
          <button
            type="button"
            onClick={onBackToNavigator}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Explore 3D Hospital Map
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bookings.map((booking) => {
            const room = allRooms.find((r) => r.id === booking.roomId);
            const isConfirmed = booking.status === 'Confirmed';

            return (
              <article
                key={booking.id}
                className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 sm:p-6 flex flex-col justify-between gap-4"
              >
                <div>
                  {/* Booking ID & Status */}
                  <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
                    <span className="font-mono font-bold text-sm text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg">
                      {booking.id}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                        isConfirmed ? 'text-emerald-700' : 'text-red-600'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${isConfirmed ? 'bg-emerald-500' : 'bg-red-500'}`}
                        aria-hidden="true"
                      />
                      Status: {booking.status}
                    </span>
                  </div>

                  {/* Doctor & Schedule */}
                  <div className="mt-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display font-bold text-lg text-slate-900">{booking.doctorName}</h3>
                        <p className="text-xs text-slate-500">
                          {booking.speciality} · {FLOOR_META[booking.floor].label} (Rm {booking.roomNumber})
                        </p>
                      </div>
                      <span className="font-mono text-xs font-semibold text-slate-700 shrink-0">
                        {booking.feesLabel}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
                      <div className="bg-slate-50 rounded-xl p-2.5">
                        <span className="text-slate-500 block">Date</span>
                        <span className="font-semibold text-slate-900">{formatFriendlyDate(booking.date)}</span>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-2.5">
                        <span className="text-slate-500 block">Time</span>
                        <span className="font-semibold font-mono text-slate-900">{booking.timeSlot}</span>
                      </div>
                    </div>

                    <div className="text-xs text-slate-600 pt-1">
                      <span className="font-semibold text-slate-700">Patient:</span> {booking.patientName} ({booking.phoneNumber})
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  {room ? (
                    <button
                      type="button"
                      onClick={() => onShowPath(room)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Show Path</span>
                    </button>
                  ) : (
                    <span />
                  )}

                  {isConfirmed ? (
                    <button
                      type="button"
                      onClick={() => onCancelBooking(booking.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Cancel Booking</span>
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400 font-medium">Cancelled</span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
