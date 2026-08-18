import React, { useState } from 'react';
import { ScreenId } from '../types';

interface GoldenHourScreenProps {
  onArrived: () => void;
  onBack: () => void;
}

export const GoldenHourScreen: React.FC<GoldenHourScreenProps> = ({ onArrived, onBack }) => {
  const [step1, setStep1] = useState<boolean | null>(true);
  const [step2, setStep2] = useState<boolean | null>(false);
  const [step3, setStep3] = useState<boolean | null>(true);

  return (
    <div className="min-h-screen bg-[#fbf8fc] text-[#1b1b1e] flex flex-col font-sans antialiased pb-28">
      {/* Status Banner (Emergency Context) */}
      <div className="w-full bg-[#ba1a1a] text-white py-4 px-4 md:px-10 flex items-center justify-between fixed top-0 z-50 shadow-md">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-3xl icon-fill animate-pulse">
            warning
          </span>
          <div>
            <h1 className="text-lg md:text-xl font-bold tracking-wider">GOLDEN HOUR MODE</h1>
            <p className="text-xs md:text-sm opacity-90">Stay calm. Follow the steps.</p>
          </div>
        </div>
        <button
          onClick={onBack}
          className="text-white/80 hover:text-white text-xs font-semibold px-3 py-1 rounded-md bg-black/20 hover:bg-black/40 transition-colors"
        >
          Exit Mode
        </button>
      </div>

      {/* Main Content Canvas */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 md:px-10 pt-24 md:pt-28 flex flex-col gap-6">
        <div className="flex flex-col gap-4">
          {/* Step 1 */}
          <div className="bg-white border-2 border-[#c5c6cf] rounded-2xl p-5 md:p-6 flex flex-col gap-4 shadow-xs hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-[#1a2b4c] text-white rounded-full flex items-center justify-center text-xl font-bold flex-shrink-0 shadow-xs">
                1
              </div>
              <div className="flex-1">
                <h2 className="text-xl md:text-2xl font-bold text-[#1b1b1e] mb-4">
                  Is the scene safe?
                </h2>
                <div className="flex gap-4 w-full">
                  <button
                    type="button"
                    onClick={() => setStep1(true)}
                    className={`flex-1 h-12 border-2 text-sm md:text-base font-bold rounded-xl transition-all cursor-pointer ${
                      step1 === true
                        ? 'border-[#031636] bg-[#031636] text-white shadow-sm'
                        : 'border-[#031636] text-[#031636] hover:bg-[#efedf0]'
                    }`}
                  >
                    YES
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep1(false)}
                    className={`flex-1 h-12 text-sm md:text-base font-bold rounded-xl transition-all cursor-pointer ${
                      step1 === false
                        ? 'bg-[#ba1a1a] text-white shadow-sm ring-2 ring-[#ba1a1a]'
                        : 'bg-[#ba1a1a] text-white hover:bg-[#93000a]'
                    }`}
                  >
                    NO
                  </button>
                </div>
                {step1 === false && (
                  <p className="mt-3 text-xs md:text-sm text-[#ba1a1a] font-semibold bg-[#ffdad6] p-2.5 rounded-lg">
                    ⚠️ Evacuate to a safe perimeter and ensure bystander protection before approaching.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="bg-white border-2 border-[#c5c6cf] rounded-2xl p-5 md:p-6 flex flex-col gap-4 shadow-xs hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-[#1a2b4c] text-white rounded-full flex items-center justify-center text-xl font-bold flex-shrink-0 shadow-xs">
                2
              </div>
              <div className="flex-1">
                <h2 className="text-xl md:text-2xl font-bold text-[#1b1b1e] mb-4">
                  Does the person respond?
                </h2>
                <div className="flex gap-4 w-full">
                  <button
                    type="button"
                    onClick={() => setStep2(true)}
                    className={`flex-1 h-12 border-2 text-sm md:text-base font-bold rounded-xl transition-all cursor-pointer ${
                      step2 === true
                        ? 'border-[#031636] bg-[#031636] text-white shadow-sm'
                        : 'border-[#031636] text-[#031636] hover:bg-[#efedf0]'
                    }`}
                  >
                    YES
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep2(false)}
                    className={`flex-1 h-12 text-sm md:text-base font-bold rounded-xl transition-all cursor-pointer ${
                      step2 === false
                        ? 'bg-[#ba1a1a] text-white shadow-sm ring-2 ring-[#ba1a1a]'
                        : 'bg-[#ba1a1a] text-white hover:bg-[#93000a]'
                    }`}
                  >
                    NO
                  </button>
                </div>
                {step2 === false && (
                  <p className="mt-3 text-xs md:text-sm text-[#ba1a1a] font-semibold bg-[#ffdad6] p-2.5 rounded-lg">
                    🚨 Victim is unconscious. Check airway and prepare for recovery position / CPR.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="bg-white border-2 border-[#ba1a1a] rounded-2xl p-5 md:p-6 flex flex-col gap-4 shadow-sm pulse-border">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-[#ba1a1a] text-white rounded-full flex items-center justify-center text-xl font-bold flex-shrink-0 shadow-sm">
                3
              </div>
              <div className="flex-1">
                <h2 className="text-xl md:text-2xl font-bold text-[#1b1b1e] mb-4">
                  Is there severe bleeding?
                </h2>
                <div className="flex gap-4 w-full">
                  <button
                    type="button"
                    onClick={() => setStep3(true)}
                    className={`flex-1 h-12 text-sm md:text-base font-bold rounded-xl transition-all cursor-pointer ${
                      step3 === true
                        ? 'bg-[#ba1a1a] text-white shadow-sm ring-2 ring-[#ba1a1a]'
                        : 'border-2 border-[#ba1a1a] text-[#ba1a1a] hover:bg-[#ffdad6]'
                    }`}
                  >
                    YES
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep3(false)}
                    className={`flex-1 h-12 border-2 text-sm md:text-base font-bold rounded-xl transition-all cursor-pointer ${
                      step3 === false
                        ? 'border-[#031636] bg-[#031636] text-white shadow-sm'
                        : 'border-[#031636] text-[#031636] hover:bg-[#efedf0]'
                    }`}
                  >
                    NO
                  </button>
                </div>
                {step3 === true && (
                  <p className="mt-3 text-xs md:text-sm text-[#ba1a1a] font-semibold bg-[#ffdad6] p-2.5 rounded-lg">
                    🩸 Immediate direct pressure required on wound with clean cloth or sterile dressing.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Action Area */}
      <div className="fixed bottom-0 left-0 w-full bg-white border-t border-[#c5c6cf] p-4 md:p-6 z-40 flex justify-center shadow-[0_-4px_12px_rgba(0,0,0,0.08)]">
        <div className="w-full max-w-2xl">
          <button
            onClick={onArrived}
            className="w-full h-16 bg-[#031636] text-white text-lg md:text-xl font-bold rounded-2xl flex items-center justify-center gap-3 hover:bg-[#1a2b4c] active:scale-98 transition-all shadow-md cursor-pointer uppercase tracking-wider"
          >
            <span className="material-symbols-outlined text-2xl icon-fill">location_on</span>
            I HAVE ARRIVED
          </button>
        </div>
      </div>
    </div>
  );
};
