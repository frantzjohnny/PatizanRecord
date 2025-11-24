import React, { useState, useEffect } from 'react';
import { Service, Booking } from '../types';
import { TIME_SLOTS } from '../constants';
import { DataManager } from '../utils/storage';
import {
  format, addDays, startOfToday, startOfMonth, endOfMonth,
  startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth,
  isSameDay, addMonths, subMonths, isBefore
} from 'date-fns';
import { X, ChevronLeft, ChevronRight, Check, Calendar as CalendarIcon, Clock, CreditCard, User, Mail, Phone, Mic2 } from 'lucide-react';

interface BookingWizardProps {
  isOpen: boolean;
  onClose: () => void;
  initialServiceId?: string;
}

export const BookingWizard: React.FC<BookingWizardProps> = ({ isOpen, onClose, initialServiceId }) => {
  const [step, setStep] = useState<number>(1);
  const [selectedService, setSelectedService] = useState<Service | undefined>(
    DataManager.getServices().find(s => s.id === initialServiceId)
  );

  // Date & Calendar State
  const [selectedDate, setSelectedDate] = useState<Date>(addDays(startOfToday(), 1));
  const [currentMonth, setCurrentMonth] = useState<Date>(startOfToday());
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [duration, setDuration] = useState<number>(2);

  // Client Info State
  const [clientInfo, setClientInfo] = useState({
    name: '',
    artistName: '',
    email: '',
    phone: '',
    project: '',
    genre: '',
    notes: ''
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [bookingId, setBookingId] = useState('');

  useEffect(() => {
    if (initialServiceId) {
      const s = DataManager.getServices().find(srv => srv.id === initialServiceId);
      if (s) {
        setSelectedService(s);
        setDuration(s.minHours);
        setStep(2);
      }
    }
  }, [initialServiceId]);

  useEffect(() => {
    if (selectedService && duration < selectedService.minHours) {
      setDuration(selectedService.minHours);
    }
  }, [selectedService]);

  if (!isOpen) return null;

  const handleNext = () => setStep(prev => prev + 1);
  const handleBack = () => setStep(prev => prev - 1);

  const calculateTotal = () => {
    if (!selectedService) return 0;
    const subtotal = selectedService.pricePerHour * duration;
    const tax = subtotal * 0.1;
    return subtotal + tax;
  };

  const handleConfirm = () => {
    setIsProcessing(true);

    // Generate Booking ID
    const newId = `#PR-${Math.floor(1000 + Math.random() * 9000)}`;
    setBookingId(newId);

    // Create Booking Object matching Dashboard structure
    const newBooking = {
      id: newId,
      client: clientInfo.name,
      email: clientInfo.email,
      phone: clientInfo.phone,
      service: selectedService?.title || 'Unknown',
      date: format(selectedDate, 'MMM d, yyyy'), // Format used in Dashboard
      time: selectedTime,
      duration: `${duration}h`,
      status: 'Pending', // Default status for new public bookings
      amount: calculateTotal(),
      notes: `Project: ${clientInfo.project}. Genre: ${clientInfo.genre}. Notes: ${clientInfo.notes}`
    };

    setTimeout(() => {
      // Save to LocalStorage via DataManager
      DataManager.saveBooking(newBooking);

      setIsProcessing(false);
      setIsConfirmed(true);
    }, 1500);
  };

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const renderStepIndicator = () => (
    <div className="flex justify-between mb-8 relative px-4">
      <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-200 -z-10" />
      {[1, 2, 3, 4].map(i => (
        <div key={i} className={`flex flex-col items-center gap-2 ${i <= step ? 'text-primary' : 'text-gray-400'}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${i <= step ? 'bg-gradient-primary text-white shadow-lg shadow-purple-500/30' : 'bg-white border border-gray-200'
            }`}>
            {i < step ? <Check size={16} /> : i}
          </div>
          <span className="text-xs font-medium hidden sm:block">
            {i === 1 ? 'Service' : i === 2 ? 'Date' : i === 3 ? 'Details' : 'Info & Pay'}
          </span>
        </div>
      ))}
    </div>
  );

  const renderContent = () => {
    if (isConfirmed) {
      return (
        <div className="text-center py-12 animate-fade-in">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 text-green-500 shadow-lg shadow-green-500/20">
            <Check size={40} />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Booking Confirmed!</h2>
          <p className="text-gray-600 mb-8 max-w-md mx-auto">
            Thanks {clientInfo.name.split(' ')[0]}! Your session for <span className="font-semibold text-gray-900">{clientInfo.project}</span> is locked in. We've sent a confirmation to {clientInfo.email}.
          </p>
          <div className="bg-gray-50 p-6 rounded-2xl mb-8 text-left max-w-md mx-auto border border-gray-100 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-purple-100 to-transparent rounded-bl-full opacity-50"></div>
            <div className="flex justify-between mb-3 relative z-10">
              <span className="text-gray-500 text-sm">Booking ID</span>
              <span className="font-mono font-bold text-gray-700">{bookingId}</span>
            </div>
            <div className="flex justify-between mb-2 relative z-10">
              <span className="text-gray-500 text-sm">Service</span>
              <span className="font-medium">{selectedService?.title}</span>
            </div>
            <div className="flex justify-between mb-2 relative z-10">
              <span className="text-gray-500 text-sm">Date & Time</span>
              <span className="font-medium">{format(selectedDate, 'MMM d, yyyy')} @ {selectedTime}</span>
            </div>
            <div className="flex justify-between mb-2 relative z-10">
              <span className="text-gray-500 text-sm">Duration</span>
              <span className="font-medium">{duration} Hours</span>
            </div>
            <div className="flex justify-between pt-4 border-t border-gray-200 mt-4 relative z-10">
              <span className="font-bold text-gray-900">Total Paid</span>
              <span className="font-bold text-primary text-lg">${calculateTotal()}</span>
            </div>
          </div>
          <button onClick={onClose} className="bg-gray-900 text-white px-10 py-3 rounded-full hover:bg-gray-800 transition shadow-lg hover:shadow-xl hover:-translate-y-0.5 transform">
            Return to Home
          </button>
        </div>
      );
    }

    switch (step) {
      case 1:
        return (
          <div className="space-y-4 animate-slide-up">
            <h3 className="text-xl font-bold text-gray-900 mb-4 px-1">Select a Service</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {DataManager.getServices().map(service => (
                <div
                  key={service.id}
                  onClick={() => {
                    setSelectedService(service);
                    setDuration(service.minHours);
                  }}
                  className={`p-5 rounded-2xl border-2 cursor-pointer transition-all duration-200 group relative overflow-hidden ${selectedService?.id === service.id
                    ? 'border-primary bg-purple-50/50 shadow-md'
                    : 'border-transparent bg-gray-50 hover:bg-gray-100 hover:border-gray-200'
                    }`}
                >
                  <div className="flex justify-between items-start mb-2 relative z-10">
                    <h4 className={`font-bold text-lg ${selectedService?.id === service.id ? 'text-primary' : 'text-gray-900'}`}>{service.title}</h4>
                    <span className="text-gray-900 font-bold bg-white px-2 py-1 rounded-lg text-sm shadow-sm">${service.pricePerHour}<span className="text-gray-400 font-normal text-xs">/hr</span></span>
                  </div>
                  <p className="text-sm text-gray-500 mb-3 relative z-10">{service.description}</p>
                  <div className="flex items-center gap-2 text-xs font-medium text-gray-400 relative z-10">
                    <Clock size={14} /> Min. {service.minHours} hours
                  </div>
                  {/* Hover Effect Background */}
                  <div className={`absolute inset-0 bg-gradient-to-br from-purple-100/50 to-transparent opacity-0 transition-opacity duration-300 ${selectedService?.id === service.id ? 'opacity-100' : 'group-hover:opacity-100'}`} />
                </div>
              ))}
            </div>
          </div>
        );

      case 2:
        // Calendar Logic
        const days = eachDayOfInterval({
          start: startOfWeek(startOfMonth(currentMonth)),
          end: endOfWeek(endOfMonth(currentMonth)),
        });

        return (
          <div className="space-y-6 animate-slide-up">
            <div className="flex flex-col lg:flex-row gap-8">
              {/* Calendar Section */}
              <div className="flex-1">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold flex items-center gap-2 text-gray-900">
                    <CalendarIcon size={20} className="text-primary" />
                    Select Date
                  </h3>
                  <div className="flex items-center gap-2 bg-gray-100 rounded-full p-1">
                    <button onClick={prevMonth} disabled={isBefore(currentMonth, startOfMonth(startOfToday()))} className="p-1 hover:bg-white rounded-full transition-colors disabled:opacity-30">
                      <ChevronLeft size={16} />
                    </button>
                    <span className="text-sm font-bold min-w-[100px] text-center">{format(currentMonth, 'MMMM yyyy')}</span>
                    <button onClick={nextMonth} className="p-1 hover:bg-white rounded-full transition-colors">
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
                  <div className="grid grid-cols-7 gap-1 text-center mb-2">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => <div key={d} className="text-xs font-bold text-gray-400">{d}</div>)}
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {days.map((day, dayIdx) => {
                      const isSelected = isSameDay(day, selectedDate);
                      const isToday = isSameDay(day, startOfToday());
                      const isPast = isBefore(day, startOfToday());
                      const isDifferentMonth = !isSameMonth(day, currentMonth);

                      return (
                        <button
                          key={day.toString()}
                          onClick={() => !isPast && setSelectedDate(day)}
                          disabled={isPast}
                          className={`
                                        h-10 w-full rounded-lg text-sm font-medium transition-all relative
                                        ${isSelected
                              ? 'bg-gradient-primary text-white shadow-md scale-105 z-10'
                              : isPast
                                ? 'text-gray-300 cursor-not-allowed'
                                : 'text-gray-700 hover:bg-gray-100 hover:text-primary'
                            }
                                        ${isDifferentMonth && !isSelected ? 'opacity-30' : ''}
                                        ${isToday && !isSelected ? 'ring-1 ring-primary text-primary' : ''}
                                    `}
                        >
                          {format(day, 'd')}
                          {isSelected && <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full"></div>}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="mt-3 text-center text-sm font-medium text-primary bg-purple-50 py-2 rounded-lg">
                  Selected: {format(selectedDate, 'EEEE, MMMM do, yyyy')}
                </div>
              </div>

              {/* Time Selection */}
              <div className="flex-1">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-gray-900">
                  <Clock size={20} className="text-primary" /> Available Slots
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  {TIME_SLOTS.map(time => (
                    <button
                      key={time}
                      onClick={() => setSelectedTime(time)}
                      className={`py-3 px-2 text-sm font-semibold rounded-xl border transition-all ${selectedTime === time
                        ? 'border-primary bg-primary text-white shadow-lg shadow-purple-500/20'
                        : 'border-gray-200 hover:border-purple-300 hover:bg-purple-50 text-gray-600'
                        }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
                <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-100">
                  <p className="text-xs text-blue-700 leading-relaxed">
                    <span className="font-bold">Note:</span> Please arrive 15 minutes before your scheduled time. Setup time is included in your booking duration.
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6 animate-slide-up">
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
              <label className="block text-sm font-bold text-gray-700 mb-2">Session Duration</label>
              <div className="flex items-center gap-4">
                <select
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="flex-1 p-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary/50 outline-none font-medium"
                >
                  {[...Array(8)].map((_, i) => {
                    const val = (selectedService?.minHours || 1) + i;
                    return <option key={val} value={val}>{val} Hours</option>
                  })}
                </select>
                <div className="text-right">
                  <div className="text-xs text-gray-500 uppercase font-bold">Total Cost</div>
                  <div className="text-xl font-bold text-primary">${selectedService ? selectedService.pricePerHour * duration : 0}</div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-2">Project Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase">Project Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Summer Hits EP"
                    value={clientInfo.project}
                    onChange={e => setClientInfo({ ...clientInfo, project: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/50 outline-none transition-all focus:bg-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase">Genre</label>
                  <input
                    type="text"
                    placeholder="e.g. Hip Hop, R&B"
                    value={clientInfo.genre}
                    onChange={e => setClientInfo({ ...clientInfo, genre: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/50 outline-none transition-all focus:bg-white"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase">Session Goals / Notes</label>
                <textarea
                  placeholder="Describe what you want to achieve or any special requirements..."
                  value={clientInfo.notes}
                  onChange={e => setClientInfo({ ...clientInfo, notes: e.target.value })}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/50 outline-none h-32 resize-none transition-all focus:bg-white"
                />
              </div>
            </div>
          </div>
        );

      case 4:
        const total = calculateTotal();
        return (
          <div className="space-y-8 animate-slide-up">

            {/* Personal Info Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <User size={20} className="text-primary" /> Personal Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                  <User className="absolute left-3 top-3.5 text-gray-400" size={18} />
                  <input
                    type="text"
                    placeholder="Full Name *"
                    value={clientInfo.name}
                    onChange={e => setClientInfo({ ...clientInfo, name: e.target.value })}
                    className="w-full pl-10 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/50 outline-none"
                  />
                </div>
                <div className="relative">
                  <Mic2 className="absolute left-3 top-3.5 text-gray-400" size={18} />
                  <input
                    type="text"
                    placeholder="Artist / Band Name (Optional)"
                    value={clientInfo.artistName}
                    onChange={e => setClientInfo({ ...clientInfo, artistName: e.target.value })}
                    className="w-full pl-10 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/50 outline-none"
                  />
                </div>
                <div className="relative">
                  <Mail className="absolute left-3 top-3.5 text-gray-400" size={18} />
                  <input
                    type="email"
                    placeholder="Email Address *"
                    value={clientInfo.email}
                    onChange={e => setClientInfo({ ...clientInfo, email: e.target.value })}
                    className="w-full pl-10 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/50 outline-none"
                  />
                </div>
                <div className="relative">
                  <Phone className="absolute left-3 top-3.5 text-gray-400" size={18} />
                  <input
                    type="tel"
                    placeholder="Phone Number *"
                    value={clientInfo.phone}
                    onChange={e => setClientInfo({ ...clientInfo, phone: e.target.value })}
                    className="w-full pl-10 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/50 outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="h-px bg-gray-100" />

            {/* Summary & Payment */}
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1 bg-gray-50 p-6 rounded-2xl border border-gray-200">
                <h3 className="text-sm font-bold text-gray-500 uppercase mb-4">Booking Summary</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between"><span className="text-gray-600">Service</span><span className="font-bold">{selectedService?.title}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">Date</span><span className="font-bold">{format(selectedDate, 'MMM d, yyyy')}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">Time</span><span className="font-bold">{selectedTime}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">Duration</span><span className="font-bold">{duration} Hours</span></div>
                  <div className="h-px bg-gray-200 my-2" />
                  <div className="flex justify-between text-base"><span className="font-bold text-gray-900">Total</span><span className="font-bold text-primary">${total.toFixed(2)}</span></div>
                </div>
              </div>

              <div className="flex-1 space-y-4">
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <CreditCard size={20} className="text-primary" /> Payment Method
                </h3>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors group">
                    <input type="radio" name="payment" defaultChecked className="w-5 h-5 text-primary border-gray-300 focus:ring-primary" />
                    <div className="flex-1">
                      <span className="block font-bold text-gray-900">Credit / Debit Card</span>
                      <span className="text-xs text-gray-500">Secure checkout via Stripe</span>
                    </div>
                    <div className="flex gap-1 opacity-50 grayscale group-hover:grayscale-0 transition-all">
                      <div className="w-8 h-5 bg-gray-300 rounded"></div>
                      <div className="w-8 h-5 bg-gray-300 rounded"></div>
                    </div>
                  </label>
                  <label className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                    <input type="radio" name="payment" className="w-5 h-5 text-primary border-gray-300 focus:ring-primary" />
                    <div className="flex-1">
                      <span className="block font-bold text-gray-900">PayPal</span>
                      <span className="text-xs text-gray-500">Fast and secure</span>
                    </div>
                  </label>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gray-900/70 backdrop-blur-sm transition-opacity" onClick={onClose} />
      <div className="relative bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-slide-up">
        {/* Header */}
        <div className="px-8 py-5 border-b border-gray-100 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-20">
          <div>
            <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600">
              {isConfirmed ? 'Success' : 'Book Session'}
            </h2>
            {!isConfirmed && <p className="text-xs text-gray-400 font-medium tracking-wide uppercase mt-0.5">Patizan Records</p>}
          </div>
          {!isConfirmed && (
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <X size={24} className="text-gray-400 hover:text-gray-600" />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto flex-1 bg-white scroll-smooth">
          {!isConfirmed && renderStepIndicator()}
          {renderContent()}
        </div>

        {/* Footer */}
        {!isConfirmed && (
          <div className="px-8 py-5 border-t border-gray-100 bg-gray-50/80 backdrop-blur-sm flex justify-between items-center sticky bottom-0 z-20">
            {step > 1 ? (
              <button
                onClick={handleBack}
                className="flex items-center gap-2 text-gray-500 font-bold hover:text-gray-900 px-4 py-2 rounded-lg hover:bg-gray-200/50 transition-colors"
              >
                <ChevronLeft size={20} /> Back
              </button>
            ) : (
              <div />
            )}

            <button
              onClick={step === 4 ? handleConfirm : handleNext}
              disabled={
                (step === 1 && !selectedService) ||
                (step === 2 && !selectedTime) ||
                (step === 4 && (!clientInfo.name || !clientInfo.email || !clientInfo.phone))
              }
              className={`flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold text-white shadow-lg transition-all transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none ${isProcessing
                ? 'bg-gray-400 cursor-wait'
                : 'bg-gradient-primary hover:shadow-purple-500/40'
                }`}
            >
              {isProcessing ? 'Processing...' : step === 4 ? `Confirm & Pay` : 'Continue'}
              {!isProcessing && <ChevronRight size={20} />}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};