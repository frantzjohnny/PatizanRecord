import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard, Calendar, Users, Settings,
  DollarSign, TrendingUp, Clock, MoreVertical,
  Search, Bell, LogOut, Plus, Edit2, Trash2, X, Check,
  ChevronDown, Filter, Download, ChevronLeft, ChevronRight, Lock, Unlock, Phone, Mail, User
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as ChartTooltip, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import { SERVICES } from '../constants';
import { Service, BlockedDate } from '../types';
import { Link, useNavigate } from 'react-router-dom';
import * as Icons from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, startOfWeek, endOfWeek, isSameMonth, isSameDay, addMonths, subMonths, isBefore, startOfToday } from 'date-fns';
import { DataManager } from '../utils/storage';

const MOCK_DATA = [
  { name: 'Mon', revenue: 4000 },
  { name: 'Tue', revenue: 3000 },
  { name: 'Wed', revenue: 2000 },
  { name: 'Thu', revenue: 2780 },
  { name: 'Fri', revenue: 1890 },
  { name: 'Sat', revenue: 6390 },
  { name: 'Sun', revenue: 3490 },
];

const INITIAL_BOOKINGS = [
  { id: '#1234', client: 'John Doe', email: 'john@example.com', phone: '+1 234 567 890', service: 'Mixing', date: 'Dec 15, 2024', time: '14:00', duration: '2h', status: 'Confirmed', amount: 550, notes: 'Needs autotune on vocals.' },
  { id: '#1235', client: 'Jane Smith', email: 'jane@music.com', phone: '+1 987 654 321', service: 'Vocals', date: 'Dec 15, 2024', time: '16:00', duration: '2h', status: 'Pending', amount: 350, notes: '' },
  { id: '#1236', client: 'Mike Ross', email: 'mike@suits.com', phone: '+1 555 123 444', service: 'Beat Prod', date: 'Dec 16, 2024', time: '10:00', duration: '3h', status: 'Confirmed', amount: 750, notes: 'Bringing his own producer.' },
  { id: '#1237', client: 'Sarah Connor', email: 'sarah@skynet.com', phone: '+1 101 010 101', service: 'Mastering', date: 'Dec 16, 2024', time: '18:00', duration: '1h', status: 'Completed', amount: 250, notes: 'Urgent delivery needed.' },
  { id: '#1238', client: 'David Guetta', email: 'david@dj.com', phone: '+1 333 444 555', service: 'Mixing', date: 'Dec 17, 2024', time: '14:00', duration: '4h', status: 'Confirmed', amount: 1200, notes: 'VIP Client.' },
];

const AVAILABLE_ICONS = ['Mic', 'Music', 'Sliders', 'Piano', 'Headphones', 'Speaker', 'Radio', 'Disc', 'Video', 'Camera'];

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'bookings' | 'services' | 'availability'>('overview');

  // Profile State
  const [adminProfile, setAdminProfile] = useState(DataManager.getProfile());

  // Services State
  const [services, setServices] = useState<Service[]>(DataManager.getServices());
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [serviceForm, setServiceForm] = useState<Partial<Service>>({
    title: '',
    description: '',
    pricePerHour: 0,
    minHours: 1,
    icon: 'Music',
    features: []
  });

  // Bookings State
  const [bookings, setBookings] = useState<any[]>(DataManager.getBookings());
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);

  // Availability State
  const [currentDate, setCurrentDate] = useState(new Date());
  const [blockedDates, setBlockedDates] = useState<string[]>(DataManager.getBlockedDates());

  // Listen for storage updates (in case of multi-tab usage or component updates)
  useEffect(() => {
    const handleProfileUpdate = () => setAdminProfile(DataManager.getProfile());
    const handleServicesUpdate = () => setServices(DataManager.getServices());
    const handleBookingsUpdate = () => setBookings(DataManager.getBookings());
    const handleAvailabilityUpdate = () => setBlockedDates(DataManager.getBlockedDates());

    window.addEventListener('storage-update-profile', handleProfileUpdate);
    window.addEventListener('storage-update-services', handleServicesUpdate);
    window.addEventListener('storage-update-bookings', handleBookingsUpdate);
    window.addEventListener('storage-update-availability', handleAvailabilityUpdate);

    return () => {
      window.removeEventListener('storage-update-profile', handleProfileUpdate);
      window.removeEventListener('storage-update-services', handleServicesUpdate);
      window.removeEventListener('storage-update-bookings', handleBookingsUpdate);
      window.removeEventListener('storage-update-availability', handleAvailabilityUpdate);
    };
  }, []);

  const handleLogout = () => {
    navigate('/');
  };

  // Helper to render icons dynamically
  const renderIcon = (iconName: string, size = 20, className = '') => {
    const Icon = (Icons as any)[iconName] || Icons.HelpCircle;
    return <Icon size={size} className={className} />;
  };

  // Service CRUD Operations
  const handleOpenServiceModal = (service?: Service) => {
    if (service) {
      setEditingService(service);
      setServiceForm(service);
    } else {
      setEditingService(null);
      setServiceForm({
        title: '',
        description: '',
        pricePerHour: 0,
        minHours: 1,
        icon: 'Music',
        features: []
      });
    }
    setIsServiceModalOpen(true);
  };

  const handleSaveService = () => {
    if (!serviceForm.title || !serviceForm.pricePerHour) return;

    let updatedServices;
    if (editingService) {
      // Edit
      updatedServices = services.map(s => s.id === editingService.id ? { ...s, ...serviceForm } as Service : s);
    } else {
      // Add
      const newService: Service = {
        ...serviceForm as Service,
        id: Math.random().toString(36).substr(2, 9),
        features: serviceForm.features || []
      };
      updatedServices = [...services, newService];
    }
    DataManager.saveServices(updatedServices);
    setIsServiceModalOpen(false);
  };

  const handleDeleteService = (id: string) => {
    if (window.confirm('Are you sure you want to delete this service?')) {
      const updatedServices = services.filter(s => s.id !== id);
      DataManager.saveServices(updatedServices);
    }
  };

  // Booking CRUD
  const handleOpenBookingModal = (booking: any) => {
    setSelectedBooking({ ...booking });
    setIsBookingModalOpen(true);
  };

  const handleNewBooking = () => {
    const newId = `#PR-${Math.floor(1000 + Math.random() * 9000)}`;
    const today = format(new Date(), 'MMM d, yyyy');

    setSelectedBooking({
      id: newId,
      client: '',
      email: '',
      phone: '',
      service: services[0]?.title || 'Service',
      date: today,
      time: '10:00',
      duration: '2',
      status: 'Confirmed',
      amount: 0,
      notes: ''
    });
    setIsBookingModalOpen(true);
  };

  const handleSaveBooking = () => {
    if (selectedBooking) {
      DataManager.saveBooking(selectedBooking);
      setIsBookingModalOpen(false);
      setSelectedBooking(null);
    }
  };

  const handleDeleteBooking = (id: string) => {
    if (window.confirm("Are you sure you want to delete this booking?")) {
      DataManager.deleteBooking(id);
    }
  }

  // Availability Logic
  const toggleDateAvailability = (dateStr: string) => {
    DataManager.toggleBlockedDate(dateStr);
  };

  const renderOverview = () => (
    <div className="space-y-8 animate-fade-in max-w-7xl mx-auto">
      {/* Welcome Section */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Dashboard Overview</h2>
          <p className="text-gray-500 mt-1">Here's what's happening at Patizan Records today.</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 shadow-sm">
            <Download size={16} /> Export Report
          </button>
          <button
            onClick={handleNewBooking}
            className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 shadow-lg shadow-gray-900/20"
          >
            <Plus size={16} /> New Booking
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Revenue', value: `$${bookings.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0).toLocaleString()}`, icon: DollarSign, color: 'text-emerald-500', bg: 'bg-emerald-500/10', trend: '+12%' },
          { label: 'Total Bookings', value: bookings.length.toString(), icon: Calendar, color: 'text-purple-500', bg: 'bg-purple-500/10', trend: '+8%' },
          { label: 'Active Clients', value: '124', icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10', trend: '+15%' },
          { label: 'Avg. Session', value: '3.2h', icon: Clock, color: 'text-orange-500', bg: 'bg-orange-500/10', trend: '+2%' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow-[0_2px_10px_-2px_rgba(0,0,0,0.05)] border border-gray-100 transition-transform hover:-translate-y-1">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                <stat.icon size={22} />
              </div>
              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                <TrendingUp size={12} /> {stat.trend}
              </span>
            </div>
            <div>
              <h3 className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</h3>
              <p className="text-gray-500 text-sm font-medium">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts & Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-[0_2px_10px_-2px_rgba(0,0,0,0.05)] border border-gray-100">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="font-bold text-lg text-gray-900">Revenue Analytics</h3>
              <p className="text-sm text-gray-500">Income over the last 7 days</p>
            </div>
            <select className="text-sm border-none bg-gray-50 hover:bg-gray-100 transition-colors rounded-lg px-3 py-2 outline-none cursor-pointer font-medium text-gray-600">
              <option>This Week</option>
              <option>Last Week</option>
              <option>This Month</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MOCK_DATA}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 12 }} dx={-10} tickFormatter={(val) => `$${val}`} />
                <ChartTooltip
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                  formatter={(value) => [`$${value}`, 'Revenue']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#8B5CF6" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Schedule */}
        <div className="bg-white p-8 rounded-2xl shadow-[0_2px_10px_-2px_rgba(0,0,0,0.05)] border border-gray-100 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-lg text-gray-900">Today's Schedule</h3>
            <span className="text-xs font-medium bg-gray-100 px-2 py-1 rounded text-gray-500">{format(new Date(), 'MMM d')}</span>
          </div>
          <div className="flex-1 space-y-0 relative">
            <div className="absolute top-2 bottom-2 left-[59px] w-px bg-gray-100"></div>
            {bookings.slice(0, 4).map((booking, i) => (
              <div key={i} className="flex gap-4 items-center py-3 relative group">
                <div className="font-mono text-xs font-semibold text-gray-400 w-12 text-right">{booking.time}</div>
                <div className={`flex-1 p-3 rounded-xl transition-all hover:shadow-md cursor-pointer border-l-4 ${i % 3 === 0 ? 'border-purple-500 bg-purple-50/50' : i % 3 === 1 ? 'border-pink-500 bg-pink-50/50' : 'border-blue-500 bg-blue-50/50'
                  }`}>
                  <div className="font-semibold text-sm text-gray-900">{booking.service}</div>
                  <div className="text-xs text-gray-500 flex items-center gap-1">
                    <Users size={10} />
                    {booking.client}
                  </div>
                </div>
              </div>
            ))}
            {bookings.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 text-sm">
                No bookings for today
              </div>
            )}
          </div>
          <button className="w-full mt-4 py-2 text-sm text-purple-600 font-medium hover:bg-purple-50 rounded-lg transition-colors">
            View Full Calendar
          </button>
        </div>
      </div>

      {/* Recent Bookings Table */}
      <div className="bg-white rounded-2xl shadow-[0_2px_10px_-2px_rgba(0,0,0,0.05)] border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div>
            <h3 className="font-bold text-lg text-gray-900">Recent Bookings</h3>
            <p className="text-sm text-gray-500">Latest transactions and reservations</p>
          </div>
          <div className="flex gap-2">
            <button className="p-2 bg-white border border-gray-200 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-50">
              <Filter size={18} />
            </button>
            <button onClick={() => setActiveTab('bookings')} className="flex items-center gap-1 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:text-primary hover:border-primary/30 transition-all">
              View All <ChevronDown size={14} />
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/80 text-gray-500 text-xs uppercase font-semibold tracking-wider">
              <tr>
                <th className="p-4 pl-6">ID</th>
                <th className="p-4">Client</th>
                <th className="p-4">Service</th>
                <th className="p-4">Date</th>
                <th className="p-4">Status</th>
                <th className="p-4">Amount</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {bookings.slice(0, 5).map((booking, i) => (
                <tr key={i} onClick={() => handleOpenBookingModal(booking)} className="hover:bg-gray-50/80 transition-colors group cursor-pointer">
                  <td className="p-4 pl-6 font-mono text-xs font-medium text-gray-400 group-hover:text-primary transition-colors">{booking.id}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">
                        {booking.client.charAt(0) || '?'}
                      </div>
                      <span className="font-medium text-gray-900">{booking.client}</span>
                    </div>
                  </td>
                  <td className="p-4 text-sm text-gray-600">
                    <span className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                      {booking.service}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-gray-500">{booking.date}</td>
                  <td className="p-4">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${booking.status === 'Confirmed' ? 'bg-green-50 text-green-600 border-green-200' :
                      booking.status === 'Pending' ? 'bg-amber-50 text-amber-600 border-amber-200' :
                        'bg-gray-100 text-gray-600 border-gray-200'
                      }`}>
                      {booking.status}
                    </span>
                  </td>
                  <td className="p-4 font-medium text-gray-900">${booking.amount}</td>
                  <td className="p-4 text-right">
                    <button onClick={(e) => { e.stopPropagation(); handleOpenBookingModal(booking); }} className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition-colors">
                      <MoreVertical size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderServices = () => (
    <div className="space-y-6 animate-fade-in relative max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Services Management</h2>
          <p className="text-gray-500">Manage your studio offerings and pricing.</p>
        </div>
        <button
          onClick={() => handleOpenServiceModal()}
          className="bg-primary text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-purple-700 flex items-center gap-2 shadow-lg shadow-purple-500/30 transition-all hover:scale-105"
        >
          <Plus size={18} /> Add New Service
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map(service => (
          <div key={service.id} className="bg-white p-6 rounded-2xl border border-gray-100 flex gap-5 transition-all hover:shadow-xl hover:shadow-purple-500/5 hover:border-primary/30 group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-gray-50 to-transparent rounded-bl-full -z-0 opacity-50 group-hover:opacity-100 transition-opacity"></div>

            <div className="w-14 h-14 bg-gray-50 rounded-xl flex items-center justify-center text-gray-600 font-bold group-hover:bg-gradient-to-br group-hover:from-purple-500 group-hover:to-pink-500 group-hover:text-white transition-all shadow-inner group-hover:shadow-lg">
              {renderIcon(service.icon, 28)}
            </div>

            <div className="flex-1 z-10">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-xl text-gray-900">{service.title}</h3>
                <span className="text-xs font-bold bg-green-100 text-green-700 px-2.5 py-1 rounded-full border border-green-200">Active</span>
              </div>
              <p className="text-gray-500 text-sm mb-5 leading-relaxed line-clamp-2">{service.description}</p>

              <div className="flex items-center gap-6">
                <div className="flex flex-col">
                  <span className="text-xs text-gray-400 uppercase font-semibold">Rate</span>
                  <span className="font-bold text-gray-900 text-lg">${service.pricePerHour}<span className="text-sm font-normal text-gray-500">/hr</span></span>
                </div>
                <div className="w-px h-8 bg-gray-200"></div>
                <div className="flex flex-col">
                  <span className="text-xs text-gray-400 uppercase font-semibold">Min</span>
                  <span className="font-bold text-gray-900 text-lg">{service.minHours}h</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 z-10 justify-center border-l border-gray-100 pl-4">
              <button onClick={() => handleOpenServiceModal(service)} className="p-2 bg-white border border-gray-200 rounded-lg text-gray-500 hover:text-primary hover:border-primary transition-colors shadow-sm"><Edit2 size={18} /></button>
              <button onClick={() => handleDeleteService(service.id)} className="p-2 bg-white border border-gray-200 rounded-lg text-gray-500 hover:text-red-500 hover:border-red-500 transition-colors shadow-sm"><Trash2 size={18} /></button>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Service Modal */}
      {isServiceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity" onClick={() => setIsServiceModalOpen(false)}></div>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg z-10 overflow-hidden animate-slide-up transform transition-all">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h3 className="font-bold text-xl text-gray-900">{editingService ? 'Edit Service' : 'Add New Service'}</h3>
              <button onClick={() => setIsServiceModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><X size={20} className="text-gray-400 hover:text-gray-600" /></button>
            </div>
            <div className="p-8 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Service Title</label>
                <input
                  type="text"
                  value={serviceForm.title}
                  onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })}
                  className="w-full p-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description</label>
                <textarea
                  value={serviceForm.description}
                  onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                  className="w-full p-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none h-28 resize-none transition-all"
                />
              </div>
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Price / Hour ($)</label>
                  <input
                    type="number"
                    value={serviceForm.pricePerHour}
                    onChange={(e) => setServiceForm({ ...serviceForm, pricePerHour: Number(e.target.value) })}
                    className="w-full p-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Min. Duration (Hrs)</label>
                  <input
                    type="number"
                    value={serviceForm.minHours}
                    onChange={(e) => setServiceForm({ ...serviceForm, minHours: Number(e.target.value) })}
                    className="w-full p-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  />
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-100 bg-gray-50/50 flex justify-end gap-3">
              <button
                onClick={() => setIsServiceModalOpen(false)}
                className="px-6 py-2.5 rounded-xl text-gray-600 hover:bg-gray-200 font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveService}
                className="px-8 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold hover:shadow-lg hover:shadow-purple-500/25 transition-all transform hover:scale-105"
              >
                Save Service
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderAvailability = () => {
    // Calendar Logic (Existing)
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const days = eachDayOfInterval({ start: startDate, end: endDate });

    return (
      <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Studio Availability</h2>
            <p className="text-gray-500">Click on dates to block/unblock them for bookings.</p>
          </div>
          <div className="flex items-center gap-4 bg-white p-2 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center gap-2 px-3">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="text-sm font-medium text-gray-600">Available</span>
            </div>
            <div className="w-px h-6 bg-gray-200"></div>
            <div className="flex items-center gap-2 px-3">
              <div className="w-3 h-3 rounded-full bg-red-400"></div>
              <span className="text-sm font-medium text-gray-600">Closed/Blocked</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><ChevronLeft size={20} /></button>
            <h3 className="text-xl font-bold text-gray-800">{format(currentDate, 'MMMM yyyy')}</h3>
            <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><ChevronRight size={20} /></button>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-7 gap-4 mb-4 text-center">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="text-sm font-semibold text-gray-400 uppercase tracking-wider">{day}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-4">
              {days.map(day => {
                const dateStr = format(day, 'yyyy-MM-dd');
                const isBlocked = blockedDates.includes(dateStr);
                const isCurrentMonth = isSameMonth(day, monthStart);
                const isToday = isSameDay(day, startOfToday());

                return (
                  <button
                    key={day.toString()}
                    onClick={() => toggleDateAvailability(dateStr)}
                    className={`
                                        h-24 rounded-xl border flex flex-col items-start justify-between p-3 transition-all relative overflow-hidden group
                                        ${!isCurrentMonth ? 'opacity-30 bg-gray-50 border-gray-100' : ''}
                                        ${isBlocked
                        ? 'bg-red-50 border-red-100 text-red-600 hover:bg-red-100'
                        : 'bg-white border-gray-200 text-gray-700 hover:border-purple-300 hover:shadow-md'
                      }
                                        ${isToday ? 'ring-2 ring-purple-500 ring-offset-2' : ''}
                                    `}
                  >
                    <div className="flex justify-between w-full">
                      <span className={`font-bold text-lg ${!isCurrentMonth ? 'text-gray-400' : ''}`}>{format(day, 'd')}</span>
                      {isBlocked ? <Lock size={16} /> : <Unlock size={16} className="text-gray-300 group-hover:text-green-500" />}
                    </div>

                    <div className="mt-auto w-full">
                      <span className={`text-xs font-bold px-2 py-1 rounded-full w-full block text-center ${isBlocked
                        ? 'bg-red-200 text-red-700'
                        : 'bg-green-100 text-green-700 group-hover:bg-green-200'
                        }`}>
                        {isBlocked ? 'Closed' : 'Open'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-[#F3F4F6] font-sans text-gray-900 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-gray-200 hidden md:flex flex-col shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-10">
        <div className="p-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-purple-500/20">P</div>
            <div>
              <span className="text-xl font-bold tracking-tight block leading-none">Patizan</span>
              <span className="text-xs font-semibold text-gray-400 tracking-widest uppercase">Records</span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-4 space-y-1.5">
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 ${activeTab === 'overview'
              ? 'bg-gradient-to-r from-purple-50 to-white text-purple-600 border-l-4 border-purple-600 shadow-sm'
              : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900 border-l-4 border-transparent'
              }`}
          >
            <LayoutDashboard size={20} className={activeTab === 'overview' ? 'text-purple-600' : 'text-gray-400'} />
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('bookings')}
            className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 ${activeTab === 'bookings'
              ? 'bg-gradient-to-r from-purple-50 to-white text-purple-600 border-l-4 border-purple-600 shadow-sm'
              : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900 border-l-4 border-transparent'
              }`}
          >
            <Calendar size={20} className={activeTab === 'bookings' ? 'text-purple-600' : 'text-gray-400'} />
            Bookings
          </button>
          <button
            onClick={() => setActiveTab('services')}
            className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 ${activeTab === 'services'
              ? 'bg-gradient-to-r from-purple-50 to-white text-purple-600 border-l-4 border-purple-600 shadow-sm'
              : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900 border-l-4 border-transparent'
              }`}
          >
            <Settings size={20} className={activeTab === 'services' ? 'text-purple-600' : 'text-gray-400'} />
            Services
          </button>
          <button
            onClick={() => setActiveTab('availability')}
            className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 ${activeTab === 'availability'
              ? 'bg-gradient-to-r from-purple-50 to-white text-purple-600 border-l-4 border-purple-600 shadow-sm'
              : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900 border-l-4 border-transparent'
              }`}
          >
            <Clock size={20} className={activeTab === 'availability' ? 'text-purple-600' : 'text-gray-400'} />
            Availability
          </button>
        </nav>

        <div className="p-4 m-4 bg-gray-50 rounded-2xl border border-gray-100 cursor-pointer hover:bg-gray-100 transition-colors">
          <Link to="/admin/profile" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-200 shrink-0">
              <img src={adminProfile.avatar} alt="Profile" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-900 truncate">{adminProfile.name}</p>
              <p className="text-xs text-gray-500 truncate">{adminProfile.role}</p>
            </div>
            <button onClick={(e) => { e.preventDefault(); handleLogout(); }} className="p-2 text-gray-400 hover:text-red-500 hover:bg-white rounded-lg transition-all shadow-sm">
              <LogOut size={18} />
            </button>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#F3F4F6]">
        {/* Top Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-20">
          <div className="flex flex-col">
            <h1 className="text-2xl font-bold text-gray-900 capitalize">{activeTab}</h1>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative hidden lg:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search anything..."
                className="pl-10 pr-4 py-2.5 bg-gray-100 border-transparent rounded-xl text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-purple-100 focus:border-purple-200 w-80 transition-all"
              />
            </div>

            <div className="h-8 w-px bg-gray-200 hidden lg:block"></div>

            <button className="relative p-2.5 text-gray-500 hover:bg-gray-100 rounded-xl transition-colors">
              <Bell size={22} />
              <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-8 scroll-smooth">
          <div className="max-w-7xl mx-auto pb-10">
            {activeTab === 'overview' && renderOverview()}
            {activeTab === 'services' && renderServices()}
            {activeTab === 'availability' && renderAvailability()}
            {activeTab === 'bookings' && (
              <div className="bg-white rounded-2xl shadow-[0_2px_10px_-2px_rgba(0,0,0,0.05)] border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                  <div>
                    <h3 className="font-bold text-lg text-gray-900">All Bookings Database</h3>
                    <p className="text-sm text-gray-500">Manage and filter all studio reservations</p>
                  </div>
                  <button className="bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 shadow-sm flex items-center gap-2">
                    <Download size={16} /> Export CSV
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50/80 text-gray-500 text-xs uppercase font-semibold tracking-wider">
                      <tr>
                        <th className="p-4 pl-6">ID</th>
                        <th className="p-4">Client</th>
                        <th className="p-4">Service</th>
                        <th className="p-4">Date</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Amount</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {bookings.map((booking, i) => (
                        <tr key={i} onClick={() => handleOpenBookingModal(booking)} className="hover:bg-gray-50/80 transition-colors group cursor-pointer">
                          <td className="p-4 pl-6 font-mono text-xs font-medium text-gray-400 group-hover:text-purple-600 transition-colors">{booking.id}</td>
                          <td className="p-4 font-medium text-gray-900">{booking.client}</td>
                          <td className="p-4 text-sm text-gray-600">{booking.service}</td>
                          <td className="p-4 text-sm text-gray-500">{booking.date}</td>
                          <td className="p-4">
                            <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${booking.status === 'Confirmed' ? 'bg-green-50 text-green-600 border-green-200' :
                              booking.status === 'Pending' ? 'bg-amber-50 text-amber-600 border-amber-200' :
                                'bg-gray-100 text-gray-600 border-gray-200'
                              }`}>
                              {booking.status}
                            </span>
                          </td>
                          <td className="p-4 font-medium text-gray-900">${booking.amount}</td>
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button onClick={(e) => { e.stopPropagation(); handleOpenBookingModal(booking); }} className="text-gray-400 hover:text-purple-600 p-2 hover:bg-purple-50 rounded-lg transition-colors">
                                <Edit2 size={16} />
                              </button>
                              <button onClick={(e) => { e.stopPropagation(); handleDeleteBooking(booking.id); }} className="text-gray-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-lg transition-colors">
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Booking Detail/Edit Modal */}
        {isBookingModalOpen && selectedBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity" onClick={() => setIsBookingModalOpen(false)}></div>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl z-10 overflow-hidden animate-slide-up transform transition-all max-h-[90vh] flex flex-col">
              <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <div className="flex items-center gap-3">
                  <h3 className="font-bold text-xl text-gray-900">Booking Details</h3>
                  <span className="font-mono text-sm bg-gray-200 px-2 py-0.5 rounded text-gray-600">{selectedBooking.id}</span>
                </div>
                <button onClick={() => setIsBookingModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><X size={20} className="text-gray-400 hover:text-gray-600" /></button>
              </div>

              <div className="p-8 overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Client Information</label>
                      <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 space-y-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
                            {selectedBooking.client.charAt(0) || '?'}
                          </div>
                          <div>
                            <input
                              type="text"
                              value={selectedBooking.client}
                              onChange={(e) => setSelectedBooking({ ...selectedBooking, client: e.target.value })}
                              className="font-bold text-gray-900 bg-transparent border-b border-transparent hover:border-gray-300 focus:border-purple-500 outline-none w-full"
                              placeholder="Client Name"
                            />
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Mail size={16} className="text-gray-400" />
                          <input
                            value={selectedBooking.email}
                            onChange={(e) => setSelectedBooking({ ...selectedBooking, email: e.target.value })}
                            className="bg-transparent border-b border-transparent hover:border-gray-300 focus:border-purple-500 outline-none w-full"
                            placeholder="Email Address"
                          />
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Phone size={16} className="text-gray-400" />
                          <input
                            value={selectedBooking.phone}
                            onChange={(e) => setSelectedBooking({ ...selectedBooking, phone: e.target.value })}
                            className="bg-transparent border-b border-transparent hover:border-gray-300 focus:border-purple-500 outline-none w-full"
                            placeholder="Phone Number"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Session Details</label>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs text-gray-500 mb-1 block">Date</label>
                          <input
                            type="text"
                            value={selectedBooking.date}
                            onChange={(e) => setSelectedBooking({ ...selectedBooking, date: e.target.value })}
                            className="w-full p-2 bg-gray-50 rounded border border-gray-200 text-sm font-medium focus:ring-2 focus:ring-purple-100 outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-500 mb-1 block">Time</label>
                          <input
                            type="text"
                            value={selectedBooking.time}
                            onChange={(e) => setSelectedBooking({ ...selectedBooking, time: e.target.value })}
                            className="w-full p-2 bg-gray-50 rounded border border-gray-200 text-sm font-medium focus:ring-2 focus:ring-purple-100 outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-500 mb-1 block">Duration</label>
                          <input
                            type="text"
                            value={selectedBooking.duration}
                            onChange={(e) => setSelectedBooking({ ...selectedBooking, duration: e.target.value })}
                            className="w-full p-2 bg-gray-50 rounded border border-gray-200 text-sm font-medium focus:ring-2 focus:ring-purple-100 outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-500 mb-1 block">Service</label>
                          <select
                            value={selectedBooking.service}
                            onChange={(e) => setSelectedBooking({ ...selectedBooking, service: e.target.value })}
                            className="w-full p-2 bg-gray-50 rounded border border-gray-200 text-sm font-medium focus:ring-2 focus:ring-purple-100 outline-none"
                          >
                            {SERVICES.map(s => <option key={s.id} value={s.title}>{s.title}</option>)}
                          </select>
                        </div>
                        <div className="col-span-2">
                          <label className="text-xs text-gray-500 mb-1 block">Amount ($)</label>
                          <input
                            type="number"
                            value={selectedBooking.amount}
                            onChange={(e) => setSelectedBooking({ ...selectedBooking, amount: Number(e.target.value) })}
                            className="w-full p-2 bg-gray-50 rounded border border-gray-200 text-sm font-medium focus:ring-2 focus:ring-purple-100 outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Booking Status</label>
                      <div className="flex flex-col gap-2">
                        {['Confirmed', 'Pending', 'Completed', 'Cancelled'].map(status => (
                          <label key={status} className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${selectedBooking.status === status
                            ? status === 'Confirmed' ? 'bg-green-50 border-green-200 text-green-700' :
                              status === 'Pending' ? 'bg-amber-50 border-amber-200 text-amber-700' :
                                status === 'Completed' ? 'bg-blue-50 border-blue-200 text-blue-700' :
                                  'bg-red-50 border-red-200 text-red-700'
                            : 'bg-white border-gray-100 hover:bg-gray-50'
                            }`}>
                            <div className="flex items-center gap-2">
                              <input
                                type="radio"
                                name="status"
                                checked={selectedBooking.status === status}
                                onChange={() => setSelectedBooking({ ...selectedBooking, status })}
                                className="hidden"
                              />
                              <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${selectedBooking.status === status ? 'border-current' : 'border-gray-300'
                                }`}>
                                {selectedBooking.status === status && <div className="w-2 h-2 rounded-full bg-current"></div>}
                              </div>
                              <span className="font-medium text-sm">{status}</span>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Admin Notes</label>
                      <textarea
                        value={selectedBooking.notes || ''}
                        onChange={(e) => setSelectedBooking({ ...selectedBooking, notes: e.target.value })}
                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-100 focus:border-purple-400 outline-none h-24 resize-none text-sm"
                        placeholder="Add notes about this session..."
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-gray-100 bg-gray-50/50 flex justify-between items-center">
                <div className="text-lg font-bold text-gray-900">
                  Total: <span className="text-purple-600">${selectedBooking.amount}</span>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setIsBookingModalOpen(false)}
                    className="px-6 py-2.5 rounded-xl text-gray-600 hover:bg-gray-200 font-semibold transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveBooking}
                    className="px-8 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold hover:shadow-lg hover:shadow-purple-500/25 transition-all transform hover:scale-105"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};