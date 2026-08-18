import React, { useState } from 'react';
import { ScreenId, AppRole } from '../types';

interface ScreenSwitcherDrawerProps {
  currentScreen: ScreenId;
  currentRole: AppRole;
  onSelectScreen: (screen: ScreenId) => void;
  onSelectRole: (role: AppRole) => void;
}

export const ScreenSwitcherDrawer: React.FC<ScreenSwitcherDrawerProps> = ({
  currentScreen,
  currentRole,
  onSelectScreen,
  onSelectRole,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const screens: { id: ScreenId; label: string; role: string; icon: string }[] = [
    { id: 'role_select', label: '1. Role Selection', role: 'System', icon: 'splitscreen' },
    { id: 'citizen_login', label: '2. Citizen Login & OTP', role: 'Citizen', icon: 'login' },
    { id: 'citizen_home', label: '3. Citizen Home Hub', role: 'Citizen', icon: 'home' },
    { id: 'report_accident', label: '4. Report Accident', role: 'Citizen', icon: 'report_problem' },
    { id: 'golden_hour', label: '5. Golden Hour Triage Mode', role: 'Citizen', icon: 'warning' },
    { id: 'alert_sent', label: '6. Alert Sent & Progress', role: 'Citizen', icon: 'check_circle' },
    { id: 'live_tracking', label: '7. Live Map & Responder ETA', role: 'Citizen', icon: 'map' },
    { id: 'responder_login', label: '9. Responder Login & OTP', role: 'Responder', icon: 'verified_user' },
    { id: 'responder_home', label: '10. Responder Dashboard & Alert', role: 'Responder', icon: 'notifications_active' },
    { id: 'responder_details', label: '11. Incident Details & Route', role: 'Responder', icon: 'emergency' },
    { id: 'responder_profile', label: '12. Responder Profile & Badges', role: 'Responder', icon: 'badge' },
    { id: 'completion_success', label: '13. Mission Completed Success', role: 'Both', icon: 'verified' },
  ];

  return (
    <>
      {/* Floating Demo Launcher Pill */}
      <div className="fixed bottom-20 right-4 z-40 md:bottom-6">
        <button
          onClick={() => setIsOpen(true)}
          className="bg-[#031636] hover:bg-[#1a2b4c] text-white text-xs font-bold px-3.5 py-2.5 rounded-full shadow-xl border border-white/30 flex items-center gap-2 transition-transform active:scale-95 cursor-pointer backdrop-blur-md"
        >
          <span className="material-symbols-outlined text-base">dashboard_customize</span>
          <span className="hidden sm:inline">Screen Gallery</span>
          <span className="bg-white/20 text-[10px] px-1.5 py-0.5 rounded-full">12</span>
        </button>
      </div>

      {/* Screen Selection Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-[fadeIn_0.15s_ease-out]">
          <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-[#c5c6cf] flex flex-col max-h-[88vh] overflow-hidden">
            <div className="p-5 bg-[#031636] text-white flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">SAFESTEP Application Flow & Screens</h2>
                <p className="text-xs text-[#b6c6f0]">
                  Jump instantly to any screen corresponding to your design specifications.
                </p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/10"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-2 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {screens.map((s) => {
                  const isCurrent = currentScreen === s.id;
                  return (
                    <button
                      key={s.id}
                      onClick={() => {
                        onSelectScreen(s.id);
                        if (s.role === 'Citizen') onSelectRole('citizen');
                        if (s.role === 'Responder') onSelectRole('responder');
                        setIsOpen(false);
                      }}
                      className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-[#d8e2ff] border-[#031636] text-[#071b3b] shadow-xs'
                          : 'bg-[#f5f3f6] border-[#c5c6cf]/80 text-[#1b1b1e] hover:bg-[#efedf0]'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                          isCurrent ? 'bg-[#031636] text-white' : 'bg-white text-[#44474e]'
                        }`}
                      >
                        <span className="material-symbols-outlined text-lg">{s.icon}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold truncate">{s.label}</div>
                        <div className="text-[10px] text-[#75777f] uppercase font-semibold">
                          {s.role} Screen
                        </div>
                      </div>
                      {isCurrent && (
                        <span className="material-symbols-outlined text-sm text-[#031636]">
                          check_circle
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-4 bg-[#efedf0] border-t border-[#c5c6cf] flex justify-between items-center text-xs">
              <span className="text-[#44474e] font-medium">
                Active Role: <strong className="uppercase text-[#031636]">{currentRole}</strong>
              </span>
              <button
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 bg-[#031636] text-white font-bold rounded-lg hover:bg-[#1a2b4c]"
              >
                Close Switcher
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
