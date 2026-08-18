import React, { useState, useEffect, useRef } from 'react';
import { FIRST_AID_GUIDES } from '../data/mockData';
import { FirstAidGuide } from '../types';

interface FirstAidGuideScreenProps {
  onCall112: () => void;
}

export const FirstAidGuideScreen: React.FC<FirstAidGuideScreenProps> = ({ onCall112 }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('HEAVY BLEEDING');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isMetronomePlaying, setIsMetronomePlaying] = useState<boolean>(false);
  const [metronomeBeat, setMetronomeBeat] = useState<boolean>(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const metronomeIntervalRef = useRef<number | null>(null);

  const currentGuide: FirstAidGuide =
    FIRST_AID_GUIDES[selectedCategory] || FIRST_AID_GUIDES['HEAVY BLEEDING'];

  // CPR Metronome (105 BPM)
  const toggleMetronome = () => {
    if (isMetronomePlaying) {
      if (metronomeIntervalRef.current) clearInterval(metronomeIntervalRef.current);
      setIsMetronomePlaying(false);
    } else {
      try {
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
        const ctx = audioContextRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume();
        }

        const intervalMs = (60 / 105) * 1000; // ~105 BPM
        setIsMetronomePlaying(true);

        const playBeep = () => {
          setMetronomeBeat(true);
          setTimeout(() => setMetronomeBeat(false), 120);

          try {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(880, ctx.currentTime); // High pitch tone
            gain.gain.setValueAtTime(0.3, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.08);
          } catch (e) {
            // Audio context fallback
          }
        };

        playBeep();
        metronomeIntervalRef.current = window.setInterval(playBeep, intervalMs);
      } catch (e) {
        setIsMetronomePlaying(false);
      }
    }
  };

  useEffect(() => {
    return () => {
      if (metronomeIntervalRef.current) clearInterval(metronomeIntervalRef.current);
      if (audioContextRef.current) audioContextRef.current.close();
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.toLowerCase();
    if (query.includes('cpr') || query.includes('heart') || query.includes('cardiac') || query.includes('breath')) {
      setSelectedCategory('CPR');
    } else if (query.includes('bleed') || query.includes('blood') || query.includes('cut')) {
      setSelectedCategory('HEAVY BLEEDING');
    } else if (query.includes('faint') || query.includes('unconscious') || query.includes('awake') || query.includes('pass out')) {
      setSelectedCategory('UNCONSCIOUS');
    } else if (query.includes('bone') || query.includes('fracture') || query.includes('break') || query.includes('arm') || query.includes('leg')) {
      setSelectedCategory('FRACTURE');
    } else if (query.includes('burn') || query.includes('fire') || query.includes('scald') || query.includes('heat')) {
      setSelectedCategory('BURNS');
    }
  };

  const categories = [
    { key: 'HEAVY BLEEDING', icon: 'water_drop', isError: true },
    { key: 'CPR', icon: 'cardiology', isError: false },
    { key: 'UNCONSCIOUS', icon: 'airline_seat_flat', isError: false },
    { key: 'FRACTURE', icon: 'format_h4', isError: false },
    { key: 'BURNS', icon: 'local_fire_department', isError: true },
  ];

  return (
    <main className="pt-20 px-4 md:px-10 max-w-6xl mx-auto space-y-6 pb-24 md:pb-12">
      {/* Emergency Button Banner */}
      <section className="w-full">
        <button
          onClick={onCall112}
          className="w-full bg-[#ba1a1a] text-white py-4 px-6 rounded-2xl shadow-md hover:bg-[#93000a] transition-all active:scale-98 flex items-center justify-center gap-3 border-2 border-transparent focus:border-white focus:ring-4 focus:ring-[#ffdad6] cursor-pointer"
        >
          <span className="material-symbols-outlined text-3xl icon-fill">emergency</span>
          <span className="text-lg md:text-xl font-bold tracking-wide uppercase">
            CALL EMERGENCY SERVICES (112)
          </span>
        </button>
      </section>

      {/* Page Header */}
      <header className="border-b border-[#c5c6cf] pb-4 flex items-center justify-between">
        <h1 className="text-2xl md:text-3xl font-bold text-[#1b1b1e] flex items-center gap-3">
          <span className="material-symbols-outlined text-[#ba1a1a] icon-fill text-3xl">
            favorite
          </span>
          FIRST AID GUIDE
        </h1>
        <span className="text-xs font-semibold bg-[#efedf0] text-[#44474e] px-3 py-1 rounded-full">
          Standard Protocols
        </span>
      </header>

      {/* AI Assistant Search */}
      <section className="bg-[#efedf0] rounded-2xl p-3 md:p-4 shadow-xs border border-[#c5c6cf] flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-[#031636] text-white flex items-center justify-center flex-shrink-0">
          <span className="material-symbols-outlined text-xl">smart_toy</span>
        </div>
        <form onSubmit={handleSearchSubmit} className="flex-1 flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="How can I help? (e.g., severe bleeding, stopped breathing, burn, broken leg)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-[#c5c6cf] rounded-xl py-3 px-4 pl-11 text-[#1b1b1e] text-sm focus:outline-none focus:ring-2 focus:ring-[#031636] focus:border-[#031636] transition-all"
            />
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#75777f]">
              search
            </span>
          </div>
          <button
            type="submit"
            className="bg-[#031636] text-white px-5 py-3 rounded-xl text-xs md:text-sm font-bold hover:bg-[#1a2b4c] transition-all active:scale-95 cursor-pointer whitespace-nowrap"
          >
            Ask
          </button>
        </form>
      </section>

      {/* Main Content Area: Categories + Active Guide */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Categories Sidebar */}
        <aside className="lg:col-span-4 space-y-3">
          <h2 className="text-lg font-bold text-[#1b1b1e]">Emergency Categories</h2>
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-2.5">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  onClick={() => setSelectedCategory(cat.key)}
                  className={`flex flex-col lg:flex-row items-center lg:justify-start gap-3 p-3.5 rounded-xl border transition-all text-left w-full relative overflow-hidden cursor-pointer ${
                    isSelected
                      ? 'bg-[#1a2b4c] text-white border-transparent shadow-md'
                      : 'bg-white text-[#1b1b1e] border-[#c5c6cf] shadow-xs hover:bg-[#efedf0]'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-2xl ${
                      cat.isError ? 'text-[#ba1a1a]' : isSelected ? 'text-white' : 'text-[#44474e]'
                    }`}
                  >
                    {cat.icon}
                  </span>
                  <span className="text-xs md:text-sm font-bold uppercase tracking-wider text-center lg:text-left z-10">
                    {cat.key}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Interactive CPR Metronome Widget */}
          {selectedCategory === 'CPR' && (
            <div className="mt-4 p-4 bg-[#d8e2ff] border border-[#b6c6f0] rounded-2xl flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#071b3b] uppercase">CPR Metronome (105 BPM)</span>
                <span
                  className={`w-3 h-3 rounded-full ${
                    metronomeBeat ? 'bg-[#ba1a1a] scale-150' : 'bg-[#75777f]'
                  } transition-transform`}
                ></span>
              </div>
              <p className="text-xs text-[#031636]">
                Follow this rhythmic beat for optimal chest compression depth and frequency.
              </p>
              <button
                type="button"
                onClick={toggleMetronome}
                className={`py-2 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                  isMetronomePlaying
                    ? 'bg-[#ba1a1a] text-white hover:bg-[#93000a]'
                    : 'bg-[#031636] text-white hover:bg-[#1a2b4c]'
                }`}
              >
                <span className="material-symbols-outlined text-base">
                  {isMetronomePlaying ? 'stop' : 'play_arrow'}
                </span>
                <span>{isMetronomePlaying ? 'Stop Metronome' : 'Start CPR Audio Beat'}</span>
              </button>
            </div>
          )}
        </aside>

        {/* Active Guide Content */}
        <section className="lg:col-span-8 bg-white border border-[#c5c6cf] rounded-2xl shadow-xs p-6 md:p-8 relative overflow-hidden flex flex-col gap-6">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#ffdad6] rounded-full blur-3xl opacity-20 -mr-20 -mt-20 pointer-events-none"></div>

          <header className="flex items-center gap-4 border-b border-[#c5c6cf] pb-5">
            <div className="bg-[#ffdad6] p-3 rounded-full flex items-center justify-center">
              <span className="material-symbols-outlined text-[#ba1a1a] text-3xl icon-fill">
                {currentGuide.icon}
              </span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-[#1b1b1e] mb-0.5">{currentGuide.name}</h2>
              <p className="text-sm text-[#44474e]">{currentGuide.subtitle}</p>
            </div>
          </header>

          <div className="space-y-4 relative z-10">
            {currentGuide.steps.map((step) => (
              <div
                key={step.stepNumber}
                className={`flex gap-4 items-start p-4 rounded-2xl border transition-all ${
                  step.isCritical
                    ? 'bg-[#ffdad6]/60 border-[#ba1a1a]/30'
                    : 'bg-[#efedf0] border-[#c5c6cf]/60 hover:bg-[#e9e7eb]'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0 shadow-xs ${
                    step.isCritical
                      ? 'bg-[#ba1a1a] text-white'
                      : 'bg-[#031636] text-white'
                  }`}
                >
                  {step.stepNumber}
                </div>
                <div className="flex-1">
                  <h3
                    className={`text-base font-bold flex items-center gap-2 mb-1 ${
                      step.isCritical ? 'text-[#93000a]' : 'text-[#1b1b1e]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-lg">{step.icon}</span>
                    {step.title}
                  </h3>
                  <p
                    className={`text-sm leading-relaxed ${
                      step.isCritical ? 'text-[#93000a]' : 'text-[#44474e]'
                    }`}
                  >
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};
