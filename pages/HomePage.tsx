import React, { useState, useEffect } from 'react';
import { HeroSlider } from '../components/HeroSlider';
import { BookingWizard } from '../components/BookingWizard';
import { TESTIMONIALS } from '../constants';
import { DataManager } from '../utils/storage';
import * as Icons from 'lucide-react';
import { Star, ArrowRight, Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Service } from '../types';

export const HomePage: React.FC = () => {
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<string | undefined>(undefined);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [services, setServices] = useState<Service[]>(DataManager.getServices());

  useEffect(() => {
    const handleServicesUpdate = () => setServices(DataManager.getServices());
    window.addEventListener('storage-update-services', handleServicesUpdate);
    return () => window.removeEventListener('storage-update-services', handleServicesUpdate);
  }, []);

  const openWizard = (serviceId?: string) => {
    setSelectedServiceId(serviceId);
    setIsWizardOpen(true);
  };

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  // Helper to dynamically render Lucide icons
  const renderIcon = (iconName: string, size = 24, className = '') => {
    const Icon = (Icons as any)[iconName];
    return Icon ? <Icon size={size} className={className} /> : null;
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-dark">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-40 transition-all duration-300 bg-white/80 backdrop-blur-lg border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center text-white font-bold">P</div>
              <span className="text-xl font-bold tracking-tight">Patizan<span className="text-primary">Records</span></span>
            </div>

            <div className="hidden md:flex items-center gap-8">
              <button onClick={() => scrollToSection('services')} className="text-sm font-medium hover:text-primary transition">Services</button>
              <button onClick={() => scrollToSection('about')} className="text-sm font-medium hover:text-primary transition">About</button>
              <button onClick={() => scrollToSection('testimonials')} className="text-sm font-medium hover:text-primary transition">Testimonials</button>
              <Link to="/login" className="text-sm font-medium text-gray-400 hover:text-gray-900">Admin</Link>
            </div>

            <div className="hidden md:flex items-center gap-4">
              <button
                onClick={() => openWizard()}
                className="px-5 py-2.5 rounded-full bg-dark text-white text-sm font-medium hover:bg-primary hover:shadow-lg hover:shadow-purple-500/30 transition-all duration-300"
              >
                Book Now
              </button>
            </div>

            <button className="md:hidden p-2" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 absolute w-full">
            <div className="px-4 py-4 space-y-3 flex flex-col">
              <button onClick={() => scrollToSection('services')} className="text-left font-medium hover:text-primary py-2">Services</button>
              <button onClick={() => scrollToSection('about')} className="text-left font-medium hover:text-primary py-2">About</button>
              <button onClick={() => scrollToSection('testimonials')} className="text-left font-medium hover:text-primary py-2">Testimonials</button>
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="py-2 font-medium">Admin Dashboard</Link>
              <button onClick={() => { openWizard(); setMobileMenuOpen(false); }} className="w-full text-left font-bold text-primary py-2">Book Now</button>
            </div>
          </div>
        )}
      </nav>

      <div className="pt-20"> {/* Spacer for fixed nav */}
        <HeroSlider onBookNow={() => openWizard()} />

        {/* Services Section */}
        <section id="services" className="py-20 px-4 max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-primary font-semibold tracking-wider text-sm uppercase">Our Expertise</span>
            <h2 className="text-3xl md:text-5xl font-bold mt-2 mb-4">Professional Services</h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              Choose from our range of high-end audio services designed to take your music to the next level.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service, idx) => (
              <div
                key={service.id}
                className="group relative bg-white rounded-2xl p-6 border border-gray-100 hover:border-primary/30 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/10 hover:-translate-y-2"
              >
                <div className="w-14 h-14 bg-gray-50 rounded-xl flex items-center justify-center text-primary mb-6 group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                  {renderIcon(service.icon, 28)}
                </div>
                <h3 className="text-xl font-bold mb-2">{service.title}</h3>
                <p className="text-gray-500 text-sm mb-6 leading-relaxed">
                  {service.description}
                </p>
                <div className="flex items-end gap-1 mb-6">
                  <span className="text-2xl font-bold text-dark">${service.pricePerHour}</span>
                  <span className="text-gray-400 text-sm mb-1">/hour</span>
                </div>

                <ul className="space-y-2 mb-8">
                  {service.features.slice(0, 2).map((feat, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs text-gray-500">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                      {feat}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => openWizard(service.id)}
                  className="w-full py-3 rounded-lg border border-gray-200 text-sm font-semibold hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-2 group-hover:bg-primary group-hover:text-white group-hover:border-primary"
                >
                  Book Service <ArrowRight size={16} />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Why Choose Us (About Section) */}
        <section id="about" className="bg-dark text-white py-24 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 to-pink-900/20 pointer-events-none" />
          <div className="max-w-7xl mx-auto px-4 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                <h2 className="text-3xl md:text-5xl font-bold mb-6">Why Patizan Records?</h2>
                <div className="space-y-8">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                      <Icons.Mic2 className="text-secondary" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold mb-2">Industry Standard Gear</h4>
                      <p className="text-gray-400">Access to a collection of vintage and modern microphones, preamps, and outboard gear.</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                      <Icons.Headphones className="text-primary" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold mb-2">Acoustic Excellence</h4>
                      <p className="text-gray-400">Rooms tuned by world-renowned acousticians to ensure accurate monitoring and recording.</p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                      <Icons.Users className="text-tertiary" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold mb-2">Experienced Engineers</h4>
                      <p className="text-gray-400">Our team has worked with platinum-selling artists and knows how to get the best out of you.</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-primary rounded-2xl opacity-30 blur-2xl animate-pulse-glow" />
                <img
                  src="https://images.unsplash.com/photo-1598653222000-6b7b7a552625?auto=format&fit=crop&q=80&w=1000"
                  alt="Studio Interior"
                  className="relative rounded-2xl shadow-2xl border border-white/10"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section id="testimonials" className="py-20 px-4 max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-16">What Artists Say</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TESTIMONIALS.map(t => (
              <div key={t.id} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl transition-shadow">
                <div className="flex gap-1 mb-4 text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={16} fill={i < t.rating ? "currentColor" : "none"} />
                  ))}
                </div>
                <p className="text-gray-600 mb-6 italic">"{t.content}"</p>
                <div className="flex items-center gap-4">
                  <img src={t.avatar} alt={t.name} className="w-12 h-12 rounded-full object-cover" />
                  <div>
                    <div className="font-bold text-sm">{t.name}</div>
                    <div className="text-xs text-gray-400">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 py-12 px-4">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 bg-gradient-primary rounded flex items-center justify-center text-white text-xs font-bold">P</div>
                <span className="text-lg font-bold">Patizan</span>
              </div>
              <p className="text-sm text-gray-500">
                Premium recording services for the modern artist.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Services</h4>
              <ul className="space-y-2 text-sm text-gray-500">
                <li><button onClick={() => scrollToSection('services')} className="hover:text-primary">Mixing</button></li>
                <li><button onClick={() => scrollToSection('services')} className="hover:text-primary">Mastering</button></li>
                <li><button onClick={() => scrollToSection('services')} className="hover:text-primary">Recording</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-gray-500">
                <li><button onClick={() => scrollToSection('about')} className="hover:text-primary">About Us</button></li>
                <li><a href="#" className="hover:text-primary">Contact</a></li>
                <li><a href="#" className="hover:text-primary">Terms</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">Connect</h4>
              <div className="flex gap-4 text-gray-400">
                <Icons.Instagram size={20} className="hover:text-primary cursor-pointer" />
                <Icons.Twitter size={20} className="hover:text-primary cursor-pointer" />
                <Icons.Youtube size={20} className="hover:text-primary cursor-pointer" />
              </div>
            </div>
          </div>
          <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-400">
            <div>© 2025 Patizan Records. All rights reserved.</div>
            <div>Developed by <span className="text-gray-600 font-medium">Johnny Frantz T Rene</span></div>
          </div>
        </footer>
      </div>

      <BookingWizard
        isOpen={isWizardOpen}
        onClose={() => {
          setIsWizardOpen(false);
          setSelectedServiceId(undefined);
        }}
        initialServiceId={selectedServiceId}
      />
    </div>
  );
};