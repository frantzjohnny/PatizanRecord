import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Minimize2, Maximize2, Music } from 'lucide-react';

const PLAYLIST = [
    {
        id: 1,
        title: "Patizan Vibes",
        artist: "Patizan Records",
        url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
        cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&q=80"
    },
    {
        id: 2,
        title: "Studio Session",
        artist: "Patizan Records",
        url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
        cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&q=80"
    },
    {
        id: 3,
        title: "Late Night Mix",
        artist: "Patizan Records",
        url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
        cover: "https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=300&q=80"
    }
];

export const MusicPlayer: React.FC = () => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
    const [isMinimized, setIsMinimized] = useState(false);
    const [volume, setVolume] = useState(0.5);
    const [isMuted, setIsMuted] = useState(false);

    const audioRef = useRef<HTMLAudioElement>(null);
    const currentTrack = PLAYLIST[currentTrackIndex];

    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = isMuted ? 0 : volume;
        }
    }, [volume, isMuted]);

    useEffect(() => {
        if (isPlaying && audioRef.current) {
            audioRef.current.play().catch(e => console.log("Autoplay prevented", e));
        }
    }, [currentTrackIndex]);

    const togglePlay = () => {
        if (audioRef.current) {
            if (isPlaying) {
                audioRef.current.pause();
            } else {
                audioRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    const playNext = () => {
        setCurrentTrackIndex((prev) => (prev + 1) % PLAYLIST.length);
        setIsPlaying(true);
    };

    const playPrev = () => {
        setCurrentTrackIndex((prev) => (prev - 1 + PLAYLIST.length) % PLAYLIST.length);
        setIsPlaying(true);
    };

    return (
        <div className={`fixed bottom-4 right-4 z-50 transition-all duration-300 ${isMinimized ? 'w-auto' : 'w-80'}`}>
            <audio
                ref={audioRef}
                src={currentTrack.url}
                onEnded={playNext}
            />

            <div className="bg-white/90 backdrop-blur-md border border-gray-200 shadow-2xl rounded-2xl overflow-hidden">
                {/* Header / Minimized View */}
                <div className="flex items-center justify-between p-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white">
                    <div className="flex items-center gap-2">
                        <div className={`p-1.5 bg-white/20 rounded-lg ${isPlaying ? 'animate-pulse' : ''}`}>
                            <Music size={16} />
                        </div>
                        {!isMinimized && <span className="text-xs font-bold tracking-wider uppercase">Patizan Radio</span>}
                    </div>
                    <button
                        onClick={() => setIsMinimized(!isMinimized)}
                        className="p-1 hover:bg-white/20 rounded-lg transition-colors"
                    >
                        {isMinimized ? <Maximize2 size={14} /> : <Minimize2 size={14} />}
                    </button>
                </div>

                {!isMinimized && (
                    <div className="p-4">
                        <div className="flex gap-4 items-center mb-4">
                            <div className="w-16 h-16 rounded-xl overflow-hidden shadow-md shrink-0">
                                <img
                                    src={currentTrack.cover}
                                    alt={currentTrack.title}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="min-w-0">
                                <h4 className="font-bold text-gray-900 truncate">{currentTrack.title}</h4>
                                <p className="text-xs text-gray-500 truncate">{currentTrack.artist}</p>
                            </div>
                        </div>

                        <div className="flex flex-col gap-3">
                            {/* Controls */}
                            <div className="flex items-center justify-center gap-4">
                                <button onClick={playPrev} className="text-gray-400 hover:text-gray-900 transition-colors">
                                    <SkipBack size={20} />
                                </button>
                                <button
                                    onClick={togglePlay}
                                    className="w-10 h-10 bg-gray-900 text-white rounded-full flex items-center justify-center hover:scale-105 transition-transform shadow-lg shadow-gray-900/20"
                                >
                                    {isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
                                </button>
                                <button onClick={playNext} className="text-gray-400 hover:text-gray-900 transition-colors">
                                    <SkipForward size={20} />
                                </button>
                            </div>

                            {/* Volume */}
                            <div className="flex items-center gap-2 px-2">
                                <button onClick={() => setIsMuted(!isMuted)} className="text-gray-400 hover:text-gray-600">
                                    {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                                </button>
                                <input
                                    type="range"
                                    min="0"
                                    max="1"
                                    step="0.01"
                                    value={isMuted ? 0 : volume}
                                    onChange={(e) => {
                                        setVolume(parseFloat(e.target.value));
                                        setIsMuted(false);
                                    }}
                                    className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
