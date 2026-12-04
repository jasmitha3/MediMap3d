export type FloorId = 'ground' | 'first' | 'second';

export type PathMode = 'wheelchair' | 'stairs';

export type AppView = 'navigator' | 'bookings' | 'admin';

export interface RoomPathInfo {
  wheelchairTime: string;
  stairsTime: string;
  wing: 'left' | 'right' | 'center';
  corridorX: number; // 0-100 on schematic map
  corridorY: number; // 0-100 on schematic map
  wheelchairSteps: string[];
  stairsSteps: string[];
}

export interface RoomItem {
  id: string;
  floor: FloorId;
  roomNumber: string;
  name: string;
  emoji: string;
  subtitle: string;
  doctorName: string;
  speciality: string;
  fees: number | null;
  feesLabel: string;
  timing: string;
  isOpen: boolean;
  availableToday: boolean;
  isDoctorRoom: boolean;
  gradient: string;
  description: string;
  path: RoomPathInfo;
}

export interface Booking {
  id: string;
  roomId: string;
  doctorName: string;
  speciality: string;
  roomNumber: string;
  floor: FloorId;
  feesLabel: string;
  patientName: string;
  phoneNumber: string;
  date: string;
  timeSlot: string;
  problemDescription: string;
  status: 'Confirmed' | 'Cancelled';
  createdAt: string;
}

export const FLOOR_META: Record<
  FloorId,
  {
    id: FloorId;
    label: string;
    shortLabel: string;
    levelNumber: string;
    tagline: string;
  }
> = {
  ground: {
    id: 'ground',
    label: 'Ground Floor',
    shortLabel: 'Ground',
    levelNumber: 'L0',
    tagline: 'Emergency, Diagnostics & Outpatient Intake',
  },
  first: {
    id: 'first',
    label: '1st Floor',
    shortLabel: '1st Floor',
    levelNumber: 'L1',
    tagline: 'Specialist Consultation Wing & Outpatient Clinics',
  },
  second: {
    id: 'second',
    label: '2nd Floor',
    shortLabel: '2nd Floor',
    levelNumber: 'L2',
    tagline: 'Surgical Suite, Critical Care & Recovery Wards',
  },
};

export const TIME_SLOTS = ['9 AM', '10 AM', '11 AM', '12 PM', '4 PM', '5 PM'] as const;
