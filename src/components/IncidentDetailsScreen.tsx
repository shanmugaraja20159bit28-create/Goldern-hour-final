import React from 'react';
import { IncidentState, ScreenId, IncidentStatus } from '../types';
import { IncidentStatusStepper } from './IncidentStatusStepper';

interface IncidentDetailsScreenProps {
  incident: IncidentState;
  onNavigate: (screen: ScreenId) => void;
  onUpdateStatus?: (status: IncidentStatus) => void;
  onBack: () => void;
}

export const IncidentDetailsScreen: React.FC<IncidentDetailsScreenProps> = ({
  incident,
  onNavigate,
  onUpdateStatus,
  onBack,
}) => {
  const currentStatus = incident.status;
  const isAccepted = currentStatus !== 'alert_sent' && currentStatus !== 'reported';

  const [showCompleteModal, setShowCompleteModal] = React.useState(false);

  const handleAccept = () => {
    if (onUpdateStatus) {
      onUpdateStatus('accepted');
    }
  };

  const handleStartResponding = () => {
    if (onUpdateStatus) {
      onUpdateStatus('en_route');
    }
    onNavigate('live_tracking');
  };

  const handleArrived = () => {
    if (onUpdateStatus) {
      onUpdateStatus('responder_arrived');
    }
  };

  const handleHospitalArrived = () => {
    if (onUpdateStatus) {
      onUpdateStatus('hospital_arrived');
    }
  };

  const handleConfirmComplete = () => {
    if (onUpdateStatus) {
      onUpdateStatus('completed');
    }
    setShowCompleteModal(false);
    onNavigate('completion_success');
  };

  return (
    <div className="bg-[#fbf8fc] text-[#1b1b1e] font-sans h-screen w-full overflow-hidden flex flex-col relative antialiased">
      {/* Header */}
      <header className="flex items-center justify-between px-4 md:px-8 h-14 bg-white z-40 relative border-b border-[#c5c6cf] shadow-xs shrink-0">
        <button
          onClick={onBack}
          className="flex items-center justify-center w-10 h-10 -ml-2 rounded-full hover:bg-[#efedf0] transition-colors text-[#1b1b1e] cursor-pointer"
        >
          <span className="material-symbols-outlined text-2xl">arrow_back</span>
        </button>
        <h1 className="text-xl font-bold text-[#1b1b1e] truncate">Incident details</h1>
        <button
          onClick={() => onNavigate('golden_hour')}
          className="flex items-center justify-center w-10 h-10 -mr-2 rounded-full hover:bg-[#efedf0] transition-colors text-[#1b1b1e] cursor-pointer"
          title="Triage Checklist"
        >
          <span className="material-symbols-outlined text-2xl">healing</span>
        </button>
      </header>

      {/* Main Content Area: Map on top + Scrollable Details Below */}
      <div className="flex-1 flex flex-col overflow-y-auto pb-28">
        {/* Map Canvas Area */}
        <div className="relative h-56 sm:h-64 md:h-72 w-full bg-[#efedf0] overflow-hidden shrink-0">
          {/* Map Grid Pattern */}
          <div
            className="absolute inset-0 bg-[#e4e2e5]"
            style={{
              backgroundImage:
                'radial-gradient(#c5c6cf 1.5px, transparent 1.5px), linear-gradient(to right, #dbd9dd 1px, transparent 1px), linear-gradient(to bottom, #dbd9dd 1px, transparent 1px)',
              backgroundSize: '24px 24px, 72px 72px, 72px 72px',
            }}
          >
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              {/* Main Highway Route */}
              <path
                d="M 50,220 L 280,150 L 520,90 L 950,40"
                stroke="#ffffff"
                strokeWidth="24"
                fill="none"
              />
              {/* Calculated Route line */}
              <path
                d="M 280,150 L 520,90"
                stroke="#031636"
                strokeWidth="7"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 280,150 L 520,90"
                stroke="#b6c6f0"
                strokeWidth="3"
                strokeDasharray="6,6"
                fill="none"
              />
            </svg>
          </div>

          {/* Location Markers */}
          <div className="absolute top-[32%] left-[58%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
            <div className="w-6 h-6 bg-[#ba1a1a] rounded-full shadow-lg border-2 border-white pulse-dot flex items-center justify-center text-white">
              <span className="w-2 h-2 bg-white rounded-full"></span>
            </div>
            <span className="text-xs font-bold text-[#ba1a1a] bg-white px-2.5 py-0.5 rounded-full shadow-md mt-1 border border-[#ffdad6]">
              Incident ({incident.id})
            </span>
          </div>

          <div className="absolute top-[68%] left-[28%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
            <div className="w-8 h-8 bg-[#031636] text-white rounded-full shadow-md border-2 border-white flex items-center justify-center">
              <span className="material-symbols-outlined text-sm">directions_car</span>
            </div>
            <span className="text-xs font-bold text-[#031636] bg-white px-2 py-0.5 rounded-full shadow-sm mt-1 border border-[#c5c6cf]">
              Your Position
            </span>
          </div>

          {/* Gradient Overlay for bottom sheet transition */}
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/15 to-transparent pointer-events-none"></div>
        </div>

        {/* Incident Details Section */}
        <div className="w-full bg-white rounded-t-3xl -mt-4 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] z-30 flex flex-col pt-3">
          {/* Drag Handle Indicator */}
          <div className="w-12 h-1.5 bg-[#c5c6cf] rounded-full mx-auto mb-3"></div>

          <div className="px-5 md:px-8 flex flex-col gap-4 max-w-2xl mx-auto w-full">
            {/* Header Section */}
            <div className="flex justify-between items-start">
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-2 text-[#ba1a1a]">
                  <span className="material-symbols-outlined icon-fill text-2xl">emergency</span>
                  <h2 className="text-xl font-bold tracking-tight text-[#ba1a1a]">ACCIDENT DETAILS</h2>
                </div>
                <p className="text-xs font-bold text-[#44474e] uppercase tracking-wider">
                  ID: {incident.id} • {incident.locationName}
                </p>
              </div>
              <div className="bg-[#efedf0] px-3 py-1 rounded-full border border-[#c5c6cf] flex items-center gap-1.5 transition-all duration-300 status-pop-anim">
                <span className="w-2 h-2 rounded-full bg-[#ba1a1a] animate-pulse"></span>
                <span className="text-xs font-bold text-[#1b1b1e]">Live Dispatch</span>
              </div>
            </div>

            {/* Bento Grid Stats */}
            <div className="grid grid-cols-2 gap-3">
              {/* Stat Card: Route */}
              <div className="bg-[#f5f3f6] border border-[#c5c6cf] rounded-2xl p-4 flex items-center gap-3 shadow-xs transition-all duration-300 hover:shadow-sm">
                <div className="w-11 h-11 rounded-full bg-[#d8e2ff] text-[#071b3b] flex items-center justify-center shrink-0 transition-transform duration-300">
                  <span className="material-symbols-outlined text-2xl">route</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-[#44474e]">Route</span>
                  <span className="text-xl font-extrabold text-[#1b1b1e]">1.2 km</span>
                </div>
              </div>

              {/* Stat Card: Victims */}
              <div className="bg-[#f5f3f6] border border-[#c5c6cf] rounded-2xl p-4 flex items-center gap-3 shadow-xs transition-all duration-300 hover:shadow-sm">
                <div className="w-11 h-11 rounded-full bg-[#e0e3e5] text-[#191c1e] flex items-center justify-center shrink-0 transition-transform duration-300">
                  <span className="material-symbols-outlined text-2xl">group</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-[#44474e]">Victims</span>
                  <span className="text-xl font-extrabold text-[#1b1b1e]">{incident.injuredCount}</span>
                </div>
              </div>

              {/* Critical Alert Card (Full Width) */}
              <div className="col-span-2 bg-[#ffdad6] text-[#93000a] border border-[#ba1a1a]/20 rounded-2xl p-4 flex items-center justify-between shadow-xs transition-all duration-300">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined icon-fill text-3xl flex-shrink-0">
                    personal_injury
                  </span>
                  <div className="flex flex-col">
                    <span className="text-base font-bold">
                      {incident.hasUnconscious ? 'Unconscious: 1 Victim' : 'Conscious'} •{' '}
                      {incident.hasHeavyBleeding ? 'Heavy Bleeding' : 'No Major Bleeding'}
                    </span>
                    <span className="text-xs md:text-sm opacity-90">
                      Immediate Golden Hour triage & airway stabilization protocol required.
                    </span>
                  </div>
                </div>
                <span className="material-symbols-outlined opacity-60 text-2xl">warning</span>
              </div>
            </div>

            {/* Visual Stepper Component: Vertical Progress Timeline */}
            <IncidentStatusStepper incident={incident} className="mt-1" />
          </div>
        </div>
      </div>

      {/* Fixed Action Bar (Stateful matching exact lifecycle step) */}
      <div className="fixed bottom-0 w-full bg-white border-t border-[#c5c6cf] px-4 md:px-8 py-3.5 z-40 shadow-lg">
        <div className="max-w-2xl mx-auto w-full">
          {(currentStatus === 'reported' || currentStatus === 'alert_sent') && (
            <button
              onClick={handleAccept}
              className="w-full h-14 bg-[#031636] text-white font-bold text-sm md:text-base uppercase tracking-wider rounded-2xl shadow-md hover:bg-[#1a2b4c] active:scale-98 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-xl">check_circle</span>
              ACCEPT & RESPOND
            </button>
          )}

          {(currentStatus === 'responder_accepted' || currentStatus === 'accepted') && (
            <div className="flex flex-col gap-2.5 w-full status-pop-anim">
              <div className="bg-[#f0fdf4] border border-[#86efac] rounded-xl px-4 py-2.5 flex items-center justify-between shadow-2xs">
                <div className="flex items-center gap-2">
                  <span className="text-base">🟢</span>
                  <div className="flex flex-col">
                    <span className="text-xs font-extrabold text-[#166534] tracking-wide uppercase">
                      RESPONSE ACCEPTED
                    </span>
                    <span className="text-xs text-[#166534]/90 font-medium">
                      “Safe Responder #{incident.assignedResponder?.unitNumber || '284'} has accepted this incident.”
                    </span>
                  </div>
                </div>
                <span className="material-symbols-outlined text-[#16a34a] icon-fill text-lg">
                  verified
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleStartResponding}
                  className="flex-1 h-13 bg-[#031636] text-white font-bold text-sm uppercase tracking-wider rounded-xl shadow-md hover:bg-[#1a2b4c] active:scale-98 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-xl">directions_car</span>
                  START RESPONDING
                </button>
                <button
                  onClick={() => onNavigate('golden_hour')}
                  className="h-13 px-4 bg-[#ba1a1a] text-white font-bold text-sm rounded-xl shadow-md hover:bg-[#93000a] transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-xl">healing</span>
                  <span>Triage</span>
                </button>
              </div>
            </div>
          )}

          {(currentStatus === 'responder_en_route' || currentStatus === 'en_route') && (
            <div className="flex gap-2 w-full status-pop-anim">
              <button
                onClick={handleArrived}
                className="flex-1 h-14 bg-[#16a34a] text-white font-bold text-sm md:text-base uppercase tracking-wider rounded-2xl shadow-md hover:bg-[#15803d] active:scale-98 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-xl">location_on</span>
                I HAVE ARRIVED
              </button>
              <button
                onClick={() => onNavigate('live_tracking')}
                className="h-14 px-5 bg-[#031636] text-white font-bold text-sm rounded-2xl shadow-md hover:bg-[#1a2b4c] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-xl">map</span>
                <span>Live Map</span>
              </button>
            </div>
          )}

          {currentStatus === 'responder_arrived' && (
            <div className="flex gap-2 w-full status-pop-anim">
              <button
                onClick={handleHospitalArrived}
                className="flex-1 h-14 bg-[#16a34a] text-white font-bold text-sm md:text-base uppercase tracking-wider rounded-2xl shadow-md hover:bg-[#15803d] active:scale-98 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-xl">local_hospital</span>
                CONFIRM HOSPITAL ARRIVAL
              </button>
              <button
                onClick={() => onNavigate('golden_hour')}
                className="h-14 px-4 bg-[#ba1a1a] text-white font-bold text-sm rounded-2xl shadow-md hover:bg-[#93000a] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-xl">healing</span>
                <span>Triage</span>
              </button>
            </div>
          )}

          {currentStatus === 'hospital_arrived' && (
            <button
              onClick={() => setShowCompleteModal(true)}
              className="w-full h-14 bg-[#16a34a] text-white font-bold text-sm md:text-base uppercase tracking-wider rounded-2xl shadow-md hover:bg-[#15803d] active:scale-98 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-xl">verified</span>
              COMPLETE INCIDENT
            </button>
          )}

          {currentStatus === 'completed' && (
            <button
              onClick={() => onNavigate('responder_home')}
              className="w-full h-14 bg-[#031636] text-white font-bold text-sm md:text-base uppercase tracking-wider rounded-2xl shadow-md hover:bg-[#1a2b4c] active:scale-98 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-xl">home</span>
              BACK TO DASHBOARD
            </button>
          )}
        </div>
      </div>

      {/* Confirmation Modal for Complete Incident */}
      {showCompleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-[fadeIn_0.15s_ease-out]">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#c5c6cf] flex flex-col gap-4 text-center">
            <div className="w-14 h-14 rounded-full bg-[#dcfce7] text-[#166534] flex items-center justify-center mx-auto shadow-xs">
              <span className="material-symbols-outlined text-3xl icon-fill">verified</span>
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#1b1b1e]">Complete Incident?</h3>
              <p className="text-sm text-[#44474e] mt-1 leading-relaxed">
                Confirm that all victims have been successfully transferred and the Golden Hour emergency response is concluded.
              </p>
            </div>
            <div className="flex gap-3 mt-2">
              <button
                type="button"
                onClick={() => setShowCompleteModal(false)}
                className="flex-1 py-3 bg-[#efedf0] text-[#1b1b1e] font-bold text-sm rounded-xl hover:bg-[#e4e2e5] transition-colors cursor-pointer"
              >
                CANCEL
              </button>
              <button
                type="button"
                onClick={handleConfirmComplete}
                className="flex-1 py-3 bg-[#16a34a] text-white font-bold text-sm rounded-xl hover:bg-[#15803d] shadow-md transition-all cursor-pointer uppercase tracking-wider"
              >
                YES, COMPLETE
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

