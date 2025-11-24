import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const SLIDES = [
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&q=80&w=2000',
    title: 'World-Class Recording Studio',
    subtitle: 'Where your sound comes to life with industry-standard equipment.',
    cta: 'Book Your Session'
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1516280440614-6697288d5d38?auto=format&fit=crop&q=80&w=2000',
    title: 'Professional Vocal Recording',
    subtitle: 'Capture every nuance in our acoustically treated vocal booths.',
    cta: 'Start Recording'
  },
  {
    id: 3,
    image: 'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?auto=format&fit=crop&q=80&w=2000',
    title: 'Expert Mixing & Mastering',
    subtitle: 'Polish your tracks to perfection with our award-winning engineers.',
    cta: 'Get Mixed'
  },
  {
    id: 4,
    image: 'https://images.unsplash.com/photo-1535016120720-40c6874c3b1c?auto=format&fit=crop&q=80&w=2000',
    title: 'Cinematic Video Production',
    subtitle: 'Create stunning music videos and live sessions in 4K resolution.',
    cta: 'Shoot Video'
  },
  {
    id: 5,
    image: 'https://images.unsplash.com/photo-1520390138845-fd2d229dd552?auto=format&fit=crop&q=80&w=2000',
    title: 'Professional Photography',
    subtitle: 'Iconic imagery for your album covers, press kits, and social media.',
    cta: 'Book Photoshoot'
  }
];

export const HeroSlider: React.FC<{ onBookNow: () => void }> = ({ onBookNow }) => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent(prev => (prev === SLIDES.length - 1 ? 0 : prev + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const next = () => setCurrent(prev => (prev === SLIDES.length - 1 ? 0 : prev + 1));
  const prev = () => setCurrent(prev => (prev === 0 ? SLIDES.length - 1 : prev - 1));

  return (
    <div className="relative h-[65vh] md:h-[75vh] w-full overflow-hidden bg-gray-900 group">
      {SLIDES.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            index === current ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        >
          {/* Background Image with Ken Burns effect simulation via transform-gpu generally, but simple scaling here */}
          <div 
            className={`absolute inset-0 bg-cover bg-center transition-transform duration-[10000ms] ease-linear ${index === current ? 'scale-110' : 'scale-100'}`}
            style={{ backgroundImage: `url(${slide.image})` }}
          />
          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-dark" />
          
          {/* Content */}
          <div className="absolute inset-0 flex items-center justify-center p-6">
            <div className={`max-w-4xl text-center text-white transition-all duration-1000 transform ${index === current ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
              <div className="inline-block px-3 py-1 mb-4 text-xs font-bold tracking-widest text-primary uppercase border border-primary/50 rounded-full bg-primary/10 backdrop-blur-md">
                Professional Studio
              </div>
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 tracking-tight leading-tight">
                {slide.title}
              </h1>
              <p className="text-lg md:text-xl text-gray-200 mb-8 max-w-2xl mx-auto font-light">
                {slide.subtitle}
              </p>
              <button
                onClick={onBookNow}
                className="px-8 py-4 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/30 rounded-full text-white font-semibold transition-all hover:scale-105 hover:shadow-[0_0_20px_rgba(139,92,246,0.5)] flex items-center gap-2 mx-auto"
              >
                {slide.cta} <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>
      ))}

      {/* Controls */}
      <button onClick={prev} className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md text-white opacity-0 group-hover:opacity-100 transition-all">
        <ChevronLeft size={24} />
      </button>
      <button onClick={next} className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md text-white opacity-0 group-hover:opacity-100 transition-all">
        <ChevronRight size={24} />
      </button>

      {/* Indicators */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-3">
        {SLIDES.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrent(idx)}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              idx === current ? 'w-8 bg-primary shadow-[0_0_10px_#8B5CF6]' : 'bg-white/50 hover:bg-white'
            }`}
          />
        ))}
      </div>
    </div>
  );
};