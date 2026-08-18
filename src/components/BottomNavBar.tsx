import React from 'react';
import { AppRole, ScreenId } from '../types';

interface BottomNavBarProps {
  currentScreen: ScreenId;
  currentRole: AppRole;
  onNavigate: (screen: ScreenId) => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  currentScreen,
  currentRole,
  onNavigate,
}) => {
  // Suppress on transactional emergency forms if requested, but keep available for seamless navigation
  const isSuppressed =
    currentScreen === 'role_select' ||
    currentScreen === 'citizen_login' ||
    currentScreen === 'responder_login' ||
    currentScreen === 'golden_hour' ||
    currentScreen === 'completion_success';

  if (isSuppressed) return null;

  const isCitizen = currentRole === 'citizen';

  return (
    <nav
      aria-label="Bottom Navigation"
      className="md:hidden fixed bottom-0 w-full z-40 flex justify-around items-center bg-[#fbf8fc] py-2 px-3 h-16 border-t border-[#c5c6cf] shadow-lg"
    >
      {/* Home Tab */}
      <button
        onClick={() => onNavigate(isCitizen ? 'citizen_home' : 'responder_home')}
        className={`flex flex-col items-center justify-center rounded-xl px-3 py-1 transition-all active:scale-95 duration-150 ${
          currentScreen === 'citizen_home' || currentScreen === 'responder_home'
            ? 'bg-[#1a2b4c] text-white'
            : 'text-[#44474e] hover:bg-[#e4e2e5]'
        }`}
      >
        <span
          className={`material-symbols-outlined text-xl ${
            currentScreen === 'citizen_home' || currentScreen === 'responder_home'
              ? 'icon-fill'
              : ''
          }`}
        >
          home
        </span>
        <span className="text-[11px] font-semibold tracking-wide mt-0.5">Home</span>
      </button>

      {/* Incidents / Status Tab */}
      <button
        onClick={() => onNavigate(isCitizen ? 'alert_sent' : 'responder_details')}
        className={`flex flex-col items-center justify-center rounded-xl px-3 py-1 transition-all active:scale-95 duration-150 ${
          currentScreen === 'alert_sent' ||
          currentScreen === 'live_tracking' ||
          currentScreen === 'report_accident' ||
          currentScreen === 'responder_details'
            ? 'bg-[#1a2b4c] text-white'
            : 'text-[#44474e] hover:bg-[#e4e2e5]'
        }`}
      >
        <span
          className={`material-symbols-outlined text-xl ${
            currentScreen === 'alert_sent' ||
            currentScreen === 'live_tracking' ||
            currentScreen === 'report_accident' ||
            currentScreen === 'responder_details'
              ? 'icon-fill'
              : ''
          }`}
        >
          emergency_share
        </span>
        <span className="text-[11px] font-semibold tracking-wide mt-0.5">
          {isCitizen ? 'Status' : 'Callouts'}
        </span>
      </button>

      {/* Profile Tab (Visible only for Safe Responders) */}
      {!isCitizen && (
        <button
          onClick={() => onNavigate('responder_profile')}
          className={`flex flex-col items-center justify-center rounded-xl px-3 py-1 transition-all active:scale-95 duration-150 ${
            currentScreen === 'responder_profile'
              ? 'bg-[#1a2b4c] text-white'
              : 'text-[#44474e] hover:bg-[#e4e2e5]'
          }`}
        >
          <span
            className={`material-symbols-outlined text-xl ${
              currentScreen === 'responder_profile' ? 'icon-fill' : ''
            }`}
          >
            badge
          </span>
          <span className="text-[11px] font-semibold tracking-wide mt-0.5">Unit Badge</span>
        </button>
      )}
    </nav>
  );
};
