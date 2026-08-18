import React, { useEffect } from 'react';
import { IncidentState } from '../types';

interface SuccessScreenProps {
  incident?: IncidentState;
  onBackHome: () => void;
}

export const SuccessScreen: React.FC<SuccessScreenProps> = ({ incident, onBackHome }) => {
  useEffect(() => {
    // Generate subtle celebratory falling confetti elements
    const colors = ['#dcfce7', '#166534', '#031636', '#d8e2ff', '#fbbf24'];
    const container = document.body;
    const elements: HTMLDivElement[] = [];

    for (let i = 0; i < 45; i++) {
      const confetti = document.createElement('div');
      confetti.style.position = 'fixed';
      confetti.style.width = Math.random() * 8 + 6 + 'px';
      confetti.style.height = Math.random() * 14 + 8 + 'px';
      confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      confetti.style.left = Math.random() * 100 + 'vw';
      confetti.style.top = '-5vh';
      confetti.style.opacity = (Math.random() * 0.7 + 0.3).toString();
      confetti.style.zIndex = '50';
      confetti.style.pointerEvents = 'none';
      confetti.style.borderRadius = '2px';
      confetti.style.animation = `fall ${Math.random() * 3 + 2.5}s linear forwards`;
      confetti.style.transform = `rotate(${Math.random() * 360}deg)`;

      container.appendChild(confetti);
      elements.push(confetti);
    }

    return () => {
      elements.forEach((el) => el.remove());
    };
  }, []);

  const summarySteps = [
    { title: 'Accident Reported ✓', desc: 'Incident location & victim count logged' },
    { title: 'Alert Sent ✓', desc: 'Sector Safe Responders and EMS notified' },
    { title: 'Responder Accepted ✓', desc: 'Unit #284 (Rajesh Kumar) assigned' },
    { title: 'On The Way ✓', desc: 'Emergency transit & siren beacon active' },
    { title: 'Arrived at Scene ✓', desc: 'Golden Hour triage & bleeding control' },
    { title: 'Hospital Arrived ✓', desc: 'Admitted to Apollo Trauma Emergency Center' },
    { title: 'Complete Handover ✓', desc: 'Medical transfer successfully documented' },
  ];

  return (
    <main className="flex-grow pt-20 px-4 md:px-10 pb-16 max-w-4xl mx-auto w-full flex flex-col items-center justify-center text-center relative z-10 min-h-screen">
      {/* Success Hero Graphic */}
      <div className="mb-6 relative">
        <div className="w-28 h-28 md:w-36 md:h-36 bg-[#dcfce7] rounded-full flex items-center justify-center shadow-lg mx-auto border-4 border-[#166534]/20 animate-bounce">
          <span className="material-symbols-outlined text-[#166534] text-6xl md:text-7xl icon-fill">
            check_circle
          </span>
        </div>
      </div>

      {/* Typography Hierarchy */}
      <div className="space-y-2 max-w-2xl mb-8">
        <h2 className="text-xs md:text-sm font-bold text-[#166534] uppercase tracking-widest flex items-center justify-center gap-1.5">
          <span className="material-symbols-outlined text-base">verified</span>
          ALL LIFECYCLE STEPS SUCCESSFULLY COMPLETED
        </h2>
        <h1 className="text-3xl md:text-5xl font-extrabold text-[#031636] tracking-tight">
          🎉 CONGRATULATIONS!
        </h1>
        <p className="text-base md:text-lg text-[#44474e] leading-relaxed pt-1">
          Thank you for taking rapid action during the Golden Hour. Your immediate coordination
          and timely response made a life-saving difference.
        </p>
      </div>

      {/* Incident Summary Checklist */}
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-md border border-[#c5c6cf] p-6 mb-8 text-left">
        <div className="flex items-center justify-between border-b border-[#efedf0] pb-3 mb-4">
          <h3 className="text-lg font-bold text-[#1b1b1e] flex items-center gap-2">
            <span className="material-symbols-outlined text-[#166534]">verified_user</span>
            Incident Resolution Summary
          </h3>
          <span className="text-xs font-bold text-[#44474e] bg-[#efedf0] px-2.5 py-1 rounded-full">
            ID: {incident?.id || 'GS-1024'}
          </span>
        </div>

        <ul className="space-y-2.5">
          {summarySteps.map((step, idx) => (
            <li
              key={idx}
              className="flex items-center gap-3.5 p-3 bg-[#dcfce7]/40 rounded-xl border border-[#dcfce7]"
            >
              <div className="bg-[#166534] text-white rounded-full p-1 shadow-xs shrink-0 flex items-center justify-center">
                <span className="material-symbols-outlined text-sm icon-fill font-bold">check</span>
              </div>
              <div className="flex flex-col flex-grow">
                <span className="text-sm font-bold text-[#1b1b1e]">{step.title}</span>
                <span className="text-xs text-[#44474e]">{step.desc}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Primary Action Button */}
      <button
        onClick={onBackHome}
        className="inline-flex items-center justify-center gap-2 bg-[#031636] hover:bg-[#1a2b4c] text-white font-bold text-sm md:text-base uppercase tracking-wider px-8 h-13 min-w-[220px] rounded-xl shadow-md active:scale-95 transition-all cursor-pointer"
      >
        <span className="material-symbols-outlined text-xl icon-fill">home</span>
        BACK TO HOME
      </button>
    </main>
  );
};
