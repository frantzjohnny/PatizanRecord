import { Service, Testimonial } from './types';

export const SERVICES: Service[] = [
  {
    id: 'mixing',
    title: 'Mixing',
    description: 'Professional audio mixing. Multi-track mixing, EQ, compression, and effects.',
    pricePerHour: 250,
    minHours: 2,
    icon: 'Sliders',
    features: ['Unlimited revisions', 'Stems delivery included', 'Analog gear processing']
  },
  {
    id: 'mastering',
    title: 'Mastering',
    description: 'Final polish for your tracks. Optimization for all streaming platforms.',
    pricePerHour: 250,
    minHours: 1,
    icon: 'Music',
    features: ['Loudness normalization', 'Metadata encoding', 'High-res delivery']
  },
  {
    id: 'vocals',
    title: 'Vocals',
    description: 'Pristine vocal recording in our acoustically treated isolation booth.',
    pricePerHour: 250,
    minHours: 2,
    icon: 'Mic',
    features: ['Neumann microphones', 'Vocal coaching', 'Comping included']
  },
  {
    id: 'production',
    title: 'Beat Production',
    description: 'Full beat production from concept to final arrangement with expert producers.',
    pricePerHour: 250,
    minHours: 3,
    icon: 'Piano',
    features: ['Custom sound design', 'Live instrumentation', 'Exclusive rights']
  },
  {
    id: 'video-shoot',
    title: 'Video Shoot',
    description: '4K/8K music video production, interviews, and live session recording.',
    pricePerHour: 350,
    minHours: 4,
    icon: 'Video',
    features: ['Cinema Cameras', 'Professional Lighting', 'Green Screen', 'Director included']
  },
  {
    id: 'photoshoot',
    title: 'Photoshoot',
    description: 'High-end editorial and promotional photography for album covers and press kits.',
    pricePerHour: 200,
    minHours: 2,
    icon: 'Camera',
    features: ['Professional Retouching', 'Multiple Backdrops', 'Styling Consultation']
  }
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: '1',
    name: 'Sarah Johnson',
    role: 'Indie Artist',
    content: 'The sound quality coming out of Patizan is unmatched. The engineers really understood my vision.',
    avatar: 'https://picsum.photos/100/100?random=1',
    rating: 5
  },
  {
    id: '2',
    name: 'Marcus Cole',
    role: 'Producer',
    content: 'State of the art gear and a vibe that just inspires creativity. My go-to spot in LA.',
    avatar: 'https://picsum.photos/100/100?random=2',
    rating: 5
  },
  {
    id: '3',
    name: 'Elara V.',
    role: 'Voice Actor',
    content: 'Professional, clean, and efficient. The vocal booth is dead silent and perfect for voiceovers.',
    avatar: 'https://picsum.photos/100/100?random=3',
    rating: 4
  }
];

export const TIME_SLOTS = [
  '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', 
  '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00'
];