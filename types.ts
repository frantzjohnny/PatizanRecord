export interface Service {
  id: string;
  title: string;
  description: string;
  pricePerHour: number;
  minHours: number;
  icon: string; // Using string to identify Lucide icon
  features: string[];
}

export interface Booking {
  id: string;
  serviceId: string;
  date: Date;
  startTime: string; // "14:00"
  duration: number;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  projectName: string;
  status: 'confirmed' | 'pending' | 'completed' | 'cancelled';
  totalPrice: number;
  createdAt: Date;
}

export interface TimeSlot {
  time: string;
  available: boolean;
}

export type BookingStep = 1 | 2 | 3 | 4;

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  content: string;
  avatar: string;
  rating: number;
}

export interface BlockedDate {
  date: string; // YYYY-MM-DD
  reason?: string;
}