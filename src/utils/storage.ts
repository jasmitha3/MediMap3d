import { Booking, RoomItem } from '../types';

const BOOKINGS_KEY = 'medimap_3d_bookings_v1';
const CUSTOM_DOCTORS_KEY = 'medimap_3d_custom_doctors_v1';
const BOOKING_COUNTER_KEY = 'medimap_3d_booking_counter_v1';

export function loadBookings(): Booking[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBookings(bookings: Booking[]): void {
  try {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadCustomDoctors(): RoomItem[] {
  try {
    const raw = localStorage.getItem(CUSTOM_DOCTORS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomDoctors(rooms: RoomItem[]): void {
  try {
    localStorage.setItem(CUSTOM_DOCTORS_KEY, JSON.stringify(rooms));
  } catch {
    // Ignore storage quota errors
  }
}

export function generateBookingId(): string {
  try {
    const raw = localStorage.getItem(BOOKING_COUNTER_KEY);
    const current = raw ? parseInt(raw, 10) : 103;
    const next = Number.isNaN(current) ? 104 : current + 1;
    localStorage.setItem(BOOKING_COUNTER_KEY, String(next));
    return `MEDI-${next}`;
  } catch {
    return `MEDI-${Math.floor(104 + Math.random() * 890)}`;
  }
}

function formatLocalIsoDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTomorrowDateLabel(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return formatLocalIsoDate(d);
}

export function getTodayDateLabel(): string {
  return formatLocalIsoDate(new Date());
}

export function formatFriendlyDate(isoDate: string): string {
  if (!isoDate) return 'Tomorrow';
  const today = getTodayDateLabel();
  const tomorrow = getTomorrowDateLabel();
  if (isoDate === today) return 'Today';
  if (isoDate === tomorrow) return 'Tomorrow';
  try {
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return isoDate;
  }
}
