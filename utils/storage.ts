import { Service, Booking } from '../types';
import { SERVICES } from '../constants';

const KEYS = {
  SERVICES: 'patizan_services',
  BOOKINGS: 'patizan_bookings',
  ADMIN_PROFILE: 'patizan_admin_profile',
  BLOCKED_DATES: 'patizan_blocked_dates'
};

const DEFAULT_PROFILE = {
  name: 'Johnny Doe',
  email: 'admin@patizan.com',
  role: 'Studio Administrator',
  avatar: 'https://ui-avatars.com/api/?name=Johnny+Doe&background=8B5CF6&color=fff',
  bio: 'Senior sound engineer and studio manager with 10+ years of experience.'
};

export const DataManager = {
  // Services
  getServices: (): Service[] => {
    try {
      const saved = localStorage.getItem(KEYS.SERVICES);
      return saved ? JSON.parse(saved) : SERVICES;
    } catch (e) {
      console.error('Error reading services', e);
      return SERVICES;
    }
  },

  saveServices: (services: Service[]) => {
    localStorage.setItem(KEYS.SERVICES, JSON.stringify(services));
    // Dispatch event for real-time updates across components
    window.dispatchEvent(new Event('storage-update-services'));
  },

  // Bookings
  getBookings: (): any[] => {
    try {
      const saved = localStorage.getItem(KEYS.BOOKINGS);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error('Error reading bookings', e);
      return [];
    }
  },

  saveBooking: (booking: any) => {
    const bookings = DataManager.getBookings();
    const existingIndex = bookings.findIndex((b: any) => b.id === booking.id);
    
    let updatedBookings;
    if (existingIndex >= 0) {
      updatedBookings = [...bookings];
      updatedBookings[existingIndex] = booking;
    } else {
      updatedBookings = [booking, ...bookings];
    }
    
    localStorage.setItem(KEYS.BOOKINGS, JSON.stringify(updatedBookings));
    window.dispatchEvent(new Event('storage-update-bookings'));
  },

  deleteBooking: (id: string) => {
    const bookings = DataManager.getBookings();
    const updatedBookings = bookings.filter((b: any) => b.id !== id);
    localStorage.setItem(KEYS.BOOKINGS, JSON.stringify(updatedBookings));
    window.dispatchEvent(new Event('storage-update-bookings'));
  },

  // Profile
  getProfile: () => {
    try {
      const saved = localStorage.getItem(KEYS.ADMIN_PROFILE);
      return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
    } catch (e) {
      return DEFAULT_PROFILE;
    }
  },

  saveProfile: (profile: any) => {
    localStorage.setItem(KEYS.ADMIN_PROFILE, JSON.stringify(profile));
    window.dispatchEvent(new Event('storage-update-profile'));
  },

  // Availability
  getBlockedDates: (): string[] => {
    try {
      const saved = localStorage.getItem(KEYS.BLOCKED_DATES);
      return saved ? JSON.parse(saved) : ['2024-12-25', '2025-01-01'];
    } catch (e) {
      return [];
    }
  },

  toggleBlockedDate: (dateStr: string) => {
    const dates = DataManager.getBlockedDates();
    let newDates;
    if (dates.includes(dateStr)) {
      newDates = dates.filter(d => d !== dateStr);
    } else {
      newDates = [...dates, dateStr];
    }
    localStorage.setItem(KEYS.BLOCKED_DATES, JSON.stringify(newDates));
    window.dispatchEvent(new Event('storage-update-availability'));
    return newDates;
  }
};
