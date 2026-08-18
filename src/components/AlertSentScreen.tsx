import React from 'react';
import { IncidentState, ScreenId, IncidentStatus } from '../types';
import { SafeStepMap } from './SafeStepMap';

interface AlertSentScreenProps {
  incident: IncidentState;
  onNavigate: (screen: ScreenId) => void;
  onUpdateStatus?: (status: IncidentStatus) => void;
  onCancelAlert: () => void;
  onSwitchToResponder?: () => void;
}

export const AlertSentScreen: React.FC<AlertSentScreenProps> = ({
  incident,
  onNavigate,
  onUpdateStatus,
  onCancelAlert,
}) => {
  const currentStatus = incident.status;

  // Milestone order for status calculation
  const statusLevels: Record<IncidentStatus, number> = {
    reported: 0,
    alert_sent: 1,
    accepted: 2,
    responder_accepted: 2,
    en_route: 3,
    responder_en_route: 3,
    arrived: 4,
    assisting: 4,
    responder_arrived: 4,
    hospital_arrived: 5,
    completed: 6,
  };

  const currentLevel = statusLevels[currentStatus] ?? 1;

  // Step definitions
  const steps = [
    {
      id: 'reported',
      level: 0,
      name: 'Accident Reported',
      desc: 'System received your initial emergency data and GPS location.',
    },
    {
      id: 'alert_sent',
      level: 1,
      name: 'Alert Sent',
      desc: 'Dispatch center and nearest verified Safe Responders alerted.',
    },
    {
      id: 'responder_accepted',
      level: 2,
      name: 'Responder Accepted',
      desc:
        currentLevel >= 2
          ? `Safe Responder #${incident.assignedResponder?.unitNumber || '284'} (${incident.assignedResponder?.name || 'Rajesh Kumar'}) assigned.`
          : 'Awaiting acceptance from nearest emergency responders.',
    },
    {
      id: 'responder_en_route',
      level: 3,
      name: 'Responder On The Way',
      desc:
        currentLevel >= 3
          ? 'Safe Responder is en route to your location with active emergency beacon.'
          : 'Pending responder dispatch.',
    },
    {
      id: 'responder_arrived',
      level: 4,
      name: 'Responder Arrived',
      desc:
        currentLevel >= 4
          ? 'Safe Responder arrived at scene. Medical triage in progress.'
          : 'Pending arrival at scene.',
    },
    {
      id: 'hospital_arrived',
      level: 5,
      name: 'Hospital Arrived',
      desc:
        currentLevel >= 5
          ? 'Patient safely transported and admitted to Emergency Trauma Center.'
          : 'Pending hospital admission.',
    },
    {
      id: 'completed',
      level: 6,
      name: 'Incident Completed',
      desc:
        currentLevel >= 6
          ? 'Golden hour emergency handover successfully completed.'
          : 'Pending emergency conclusion.',
    },
  ];

  return (
    <main className="flex-grow flex flex-col items-center px-4 md:px-10 pt-20 pb-24 md:pb-12 max-w-4xl mx-auto w-full">
      {/* Dynamic Status Banner */}
      <div
        className={`w-full text-white p-4 md:p-5 rounded-2xl flex items-center justify-between gap-4 mb-6 shadow-md border-2 transition-all duration-500 ease-in-out status-badge-transition ${
          currentLevel >= 5
            ? 'bg-[#166534] border-[#14532d]'
            : currentLevel >= 2
            ? 'bg-[#16a34a] border-[#15803d]'
            : 'bg-[#16a34a] border-[#15803d]'
        }`}
      >
        <div className="flex items-center gap-4">
          <span
            key={currentStatus + '-icon'}
            className="material-symbols-outlined text-4xl icon-fill flex-shrink-0 status-pop-anim"
          >
            {currentLevel >= 5
              ? 'local_hospital'
              : currentLevel >= 4
              ? 'verified'
              : currentLevel >= 3
              ? 'airport_shuttle'
              : currentLevel >= 2
              ? 'handshake'
              : 'check_circle'}
          </span>
          <div>
            <h1
              key={currentStatus + '-title'}
              className="text-xl md:text-2xl font-bold tracking-wide uppercase status-pop-anim transition-all duration-300"
            >
              {currentStatus === 'alert_sent' && 'ALERT SENT ✓'}
              {currentStatus === 'responder_accepted' && 'RESPONDER ACCEPTED ✓'}
              {currentStatus === 'responder_en_route' && 'RESPONDER ON THE WAY ✓'}
              {currentStatus === 'responder_arrived' && 'RESPONDER ARRIVED ✓'}
              {currentStatus === 'hospital_arrived' && 'HOSPITAL ARRIVED ✓'}
              {currentStatus === 'completed' && 'INCIDENT COMPLETED ✓'}
              {currentStatus === 'reported' && 'ACCIDENT REPORTED ✓'}
            </h1>
            <p
              key={currentStatus + '-desc'}
              className="text-sm md:text-base opacity-95 mt-0.5 transition-opacity duration-300"
            >
              {currentStatus === 'alert_sent' &&
                'Your emergency report is active. Responders in your sector are reviewing the alert.'}
              {currentStatus === 'responder_accepted' &&
                `Safe Responder #${incident.assignedResponder?.unitNumber || '284'} has accepted and is preparing dispatch.`}
              {currentStatus === 'responder_en_route' &&
                `Safe Responder #${incident.assignedResponder?.unitNumber || '284'} is en route to your location.`}
              {currentStatus === 'responder_arrived' &&
                'Safe Responder has arrived at the scene and is providing emergency first aid.'}
              {currentStatus === 'hospital_arrived' &&
                'Patient has safely arrived at the trauma hospital for emergency care.'}
              {currentStatus === 'completed' &&
                'Golden Hour response has successfully concluded.'}
            </p>
          </div>
        </div>

        {/* Action Button to track live if responder is active */}
        {currentLevel >= 2 && currentLevel < 6 && (
          <button
            onClick={() => onNavigate('live_tracking')}
            className="hidden sm:flex px-4 py-2.5 bg-[#031636] hover:bg-[#1a2b4c] text-white text-xs md:text-sm font-bold rounded-xl shadow-md transition-all duration-300 hover:scale-105 active:scale-95 items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <span>Live Map</span>
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </button>
        )}
      </div>

      {/* Incident Details Container */}
      <div className="w-full bg-white border border-[#c5c6cf] rounded-2xl p-6 md:p-8 shadow-md">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-[#efedf0] pb-5 mb-6 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#031636] mb-1">INCIDENT STATUS</h2>
            <p className="text-sm md:text-base text-[#44474e] flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">tag</span>
              Incident ID: <strong className="text-[#1b1b1e]">{incident.id}</strong>
              <span className="text-[#c5c6cf]">•</span>
              <span className="material-symbols-outlined text-sm text-[#ba1a1a]">location_on</span>
              <span className="truncate max-w-[200px] md:max-w-xs">{incident.locationName}</span>
            </p>
          </div>
          <div className="flex flex-col md:items-end">
            <span className="text-xs font-semibold text-[#44474e] uppercase mb-1">
              Priority Level
            </span>
            <span className="bg-[#ba1a1a] text-white px-3.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1.5 shadow-xs">
              <span className="material-symbols-outlined text-xs icon-fill">warning</span> High Priority
            </span>
          </div>
        </div>

        {/* Live Interactive SAFESTEP Map */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-[#031636] uppercase tracking-wider flex items-center gap-1.5">
              <span className="material-symbols-outlined text-base text-[#ba1a1a]">map</span>
              Live Incident & Responder Map
            </h3>
            <button
              onClick={() => onNavigate('live_tracking')}
              className="text-xs font-bold text-[#031636] hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              <span>Full Screen Map</span>
              <span className="material-symbols-outlined text-xs">open_in_new</span>
            </button>
          </div>
          <SafeStepMap
            incident={incident}
            currentStatus={currentStatus}
            heightClass="min-h-[320px] md:min-h-[380px]"
            onNavigate={onNavigate}
            onStatusChange={onUpdateStatus}
          />
        </div>

        {/* Progress Timeline (Exact 7-Step Lifecycle: Completed = ✓, Pending = ○) */}
        <div className="mt-4">
          {currentStatus === 'completed' && (
            <div className="w-full bg-[#dcfce7] border-2 border-[#166534] rounded-2xl p-4 md:p-5 mb-5 text-center shadow-sm">
              <div className="inline-flex items-center gap-1.5 text-[#166534] font-bold text-xs md:text-sm uppercase tracking-wider mb-1">
                <span className="material-symbols-outlined text-base">verified</span>
                ✓ ALL STEPS SUCCESSFULLY COMPLETED
              </div>
              <h3 className="text-2xl md:text-3xl font-extrabold text-[#031636]">🎉 CONGRATULATIONS!</h3>
              <p className="text-xs md:text-sm text-[#44474e] mt-1">
                Golden hour response successfully completed. Life-saving medical coordination achieved.
              </p>
            </div>
          )}

          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg md:text-xl font-bold text-[#031636] flex items-center gap-2">
              <span className="material-symbols-outlined">timeline</span>
              Incident Progress Lifecycle
            </h3>
            <span className="text-xs font-bold text-[#44474e] bg-[#efedf0] px-3 py-1 rounded-full transition-all duration-300">
              {currentLevel >= 6 ? '7 of 7 Complete' : `${Math.min(currentLevel + 1, 7)} of 7 Completed`}
            </span>
          </div>

          <div className="relative ml-3 border-l-2 border-[#efedf0] space-y-6 pb-2">
            {steps.map((s) => {
              const isDone = s.level <= currentLevel;
              const isCurrent = s.level === currentLevel;
              const isPending = !isDone;

              // Title formatting with ✓ for completed, ○ for pending
              const displayTitle = isDone ? `✓ ${s.name}` : `○ ${s.name}`;

              return (
                <div
                  key={s.id}
                  className={`relative pl-6 transition-all duration-300 ${
                    isCurrent
                      ? 'bg-[#f0fdf4] border border-[#86efac] rounded-xl p-3.5 -ml-3.5 shadow-xs'
                      : 'p-1'
                  }`}
                >
                  {isDone ? (
                    <div
                      className={`absolute top-2 w-4 h-4 rounded-full bg-[#16a34a] text-white flex items-center justify-center shadow-xs transition-all duration-300 status-pop-anim ${
                        isCurrent ? '-left-[1px]' : '-left-[9px]'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[11px] font-bold">check</span>
                    </div>
                  ) : (
                    <div
                      className={`absolute top-2 w-4 h-4 rounded-full bg-white border-2 border-[#c5c6cf] flex items-center justify-center transition-all duration-300 ${
                        isCurrent ? '-left-[1px]' : '-left-[9px]'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#c5c6cf]"></span>
                    </div>
                  )}

                  <div className="flex items-baseline justify-between gap-2">
                    <h4
                      className={`text-sm md:text-base font-bold transition-colors duration-300 ${
                        isCurrent
                          ? 'text-[#15803d] font-extrabold'
                          : isDone
                          ? 'text-[#16a34a]'
                          : 'text-[#75777f] font-semibold'
                      }`}
                    >
                      {displayTitle}
                    </h4>
                    {isCurrent && (
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#166534] bg-[#dcfce7] border border-[#bbf7d0] px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-2xs">
                        <span className="w-2 h-2 rounded-full bg-[#16a34a] animate-pulse"></span>
                        CURRENT STATUS
                      </span>
                    )}
                    {isDone && !isCurrent && (
                      <span className="text-[11px] font-bold text-[#16a34a] flex items-center gap-0.5 transition-all duration-300 status-pop-anim">
                        <span className="material-symbols-outlined text-xs">done_all</span> Done
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-xs md:text-sm mt-0.5 leading-relaxed transition-colors duration-300 ${
                      isCurrent
                        ? 'text-[#1b1b1e] font-medium'
                        : isDone
                        ? 'text-[#44474e]'
                        : 'text-[#75777f]'
                    }`}
                  >
                    {s.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Navigation Buttons for Citizen */}
      <div className="w-full flex flex-col sm:flex-row justify-between items-center mt-6 gap-3">
        <button
          onClick={onCancelAlert}
          className="text-[#ba1a1a] hover:underline text-sm font-bold flex items-center gap-1 cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm">close</span>
          Cancel Emergency Alert
        </button>
        <div className="flex gap-3">
          <button
            onClick={() => onNavigate('golden_hour')}
            className="px-5 py-2.5 bg-white border-2 border-[#031636] text-[#031636] text-sm font-bold rounded-xl hover:bg-[#efedf0] transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">healing</span>
            <span>First Aid Guidance</span>
          </button>
          <button
            onClick={() => onNavigate('live_tracking')}
            className="px-5 py-2.5 bg-[#031636] text-white text-sm font-bold rounded-xl hover:bg-[#1a2b4c] transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">navigation</span>
            <span>Live Map & Tracking</span>
          </button>
        </div>
      </div>
    </main>
  );
};
