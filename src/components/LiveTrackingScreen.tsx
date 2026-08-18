import React, { useState } from 'react';
import { IncidentState, ScreenId, IncidentStatus, AppRole } from '../types';
import { SafeStepMap } from './SafeStepMap';

interface LiveTrackingScreenProps {
  incident: IncidentState;
  currentRole?: AppRole;
  onNavigate: (screen: ScreenId) => void;
  onUpdateStatus?: (status: IncidentStatus) => void;
  onContactUnit: () => void;
  onCall911: () => void;
}

export const LiveTrackingScreen: React.FC<LiveTrackingScreenProps> = ({
  incident,
  currentRole = 'citizen',
  onNavigate,
  onUpdateStatus,
  onContactUnit,
  onCall911,
}) => {
  const currentStatus = incident.status;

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

  const currentLevel = statusLevels[currentStatus] ?? 3;
  const [showCompleteModal, setShowCompleteModal] = useState(false);

  const handleNextResponderStep = () => {
    if (!onUpdateStatus) return;
    if (currentStatus === 'alert_sent') {
      onUpdateStatus('accepted');
    } else if (currentStatus === 'responder_accepted' || currentStatus === 'accepted') {
      onUpdateStatus('en_route');
    } else if (currentStatus === 'responder_en_route' || currentStatus === 'en_route') {
      onUpdateStatus('responder_arrived');
    } else if (currentStatus === 'responder_arrived') {
      onUpdateStatus('hospital_arrived');
    } else if (currentStatus === 'hospital_arrived') {
      setShowCompleteModal(true);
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
    <main className="w-full max-w-5xl mx-auto min-h-screen flex flex-col relative pt-14 pb-20 md:pb-8">
      {/* Live Map Area with Full Simulation */}
      <section className="flex-grow p-3 md:p-4">
        <SafeStepMap
          incident={incident}
          currentStatus={currentStatus}
          heightClass="min-h-[46vh] md:min-h-[52vh]"
          onNavigate={onNavigate}
          onStatusChange={onUpdateStatus}
        />
      </section>

      {/* Information Panel Bottom Sheet */}
      <section className="bg-white rounded-t-2xl md:rounded-2xl -mt-2 z-30 shadow-xl border border-[#c5c6cf] flex flex-col w-full md:max-w-4xl md:mx-auto md:mt-2 pb-6">
        {/* Drag Handle for Mobile */}
        <div className="w-full flex justify-center pt-3 pb-1 md:hidden">
          <div className="w-12 h-1.5 bg-[#c5c6cf] rounded-full"></div>
        </div>

        <div className="px-5 md:px-8 pt-2 flex flex-col gap-5">
          {/* Status Header */}
          <div className="flex flex-col gap-1 items-start w-full border-b border-[#efedf0] pb-4">
            <div
              key={currentStatus + '-badge'}
              className="inline-flex items-center gap-2 bg-[#d3e4fe] text-[#0b1c30] px-3.5 py-1 rounded-full transition-all duration-300 status-pop-anim status-badge-transition shadow-xs font-bold"
            >
              <span className="text-sm">🚗</span>
              <span className="text-xs font-extrabold uppercase tracking-wider">
                {(currentStatus === 'en_route' || currentStatus === 'responder_en_route') && 'ON THE WAY'}
                {(currentStatus === 'responder_accepted' || currentStatus === 'accepted') && 'RESPONSE ACCEPTED'}
                {currentStatus === 'responder_arrived' && 'ARRIVED AT SCENE'}
                {currentStatus === 'hospital_arrived' && 'HOSPITAL ARRIVED'}
                {currentStatus === 'completed' && 'COMPLETED'}
                {currentStatus === 'alert_sent' && 'ALERT SENT'}
              </span>
            </div>

            <div className="flex justify-between w-full items-end mt-2">
              <div>
                <h2 className="text-xl md:text-2xl font-bold text-[#1b1b1e] transition-colors duration-300">
                  Safe Responder #{incident.assignedResponder?.unitNumber || '284'}
                </h2>
                <div className="text-sm text-[#44474e] flex items-center gap-2 mt-0.5 transition-all duration-300">
                  <span className="material-symbols-outlined text-[18px] text-[#031636]">
                    location_on
                  </span>
                  <span key={currentStatus + '-location'} className="status-pop-anim font-semibold text-[#1b1b1e]">
                    {currentLevel >= 4
                      ? 'On scene with victims'
                      : currentLevel === 3
                      ? 'Distance: 1.2 km → 100 m (Tracking active)'
                      : 'Awaiting responder departure'}
                  </span>
                  <span className="text-[#c5c6cf]">•</span>
                  <span className="text-xs text-[#166534] font-semibold transition-colors duration-300">
                    {currentLevel >= 4 ? 'Triage Active' : currentLevel === 3 ? 'Beacon Active' : 'Sector Alerted'}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-[#44474e] block uppercase tracking-wider transition-colors duration-300">
                  {currentLevel >= 4 ? 'Status' : 'ETA'}
                </span>
                <span
                  key={currentStatus + '-eta'}
                  className="text-3xl md:text-4xl font-extrabold text-[#031636] leading-none status-pop-anim inline-block"
                >
                  {currentLevel >= 5 ? (
                    'At Trauma'
                  ) : currentLevel >= 4 ? (
                    'On Scene'
                  ) : currentLevel === 3 ? (
                    '4 min'
                  ) : (
                    '--'
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Synchronized Timeline */}
          <div className="flex flex-col gap-3 w-full">
            <h3 className="text-xs font-bold text-[#44474e] uppercase tracking-wider">
              Response Lifecycle Progress
            </h3>
            <div className="relative pl-6 border-l-2 border-[#efedf0] space-y-4 pb-1 ml-2">
              {/* Step 1: Alert Sent */}
              <div className="relative">
                <div className="absolute -left-[31px] top-0.5 w-5 h-5 bg-[#16a34a] text-white rounded-full flex items-center justify-center shadow-xs">
                  <span className="material-symbols-outlined text-[12px] font-bold">check</span>
                </div>
                <h4 className="text-xs md:text-sm font-semibold text-[#1b1b1e]">Alert Sent ✓</h4>
                <p className="text-xs text-[#44474e]">Broadcast to sector responders</p>
              </div>

              {/* Step 2: Responder Accepted */}
              <div className="relative">
                <div
                  className={`absolute -left-[31px] top-0.5 w-5 h-5 rounded-full flex items-center justify-center shadow-xs ${
                    currentLevel >= 2
                      ? 'bg-[#16a34a] text-white'
                      : 'bg-white border border-[#c5c6cf]'
                  }`}
                >
                  {currentLevel >= 2 ? (
                    <span className="material-symbols-outlined text-[12px] font-bold">check</span>
                  ) : (
                    <span className="w-1.5 h-1.5 bg-[#c5c6cf] rounded-full"></span>
                  )}
                </div>
                <h4
                  className={`text-xs md:text-sm font-semibold ${
                    currentLevel >= 2 ? 'text-[#1b1b1e]' : 'text-[#75777f]'
                  }`}
                >
                  Responder Accepted ✓
                </h4>
                <p className="text-xs text-[#44474e]">
                  Unit #{incident.assignedResponder?.unitNumber || '284'} (Rajesh Kumar)
                </p>
              </div>

              {/* Step 3: On The Way */}
              <div className="relative">
                <div
                  className={`absolute -left-[31px] top-0.5 w-5 h-5 rounded-full flex items-center justify-center shadow-xs ${
                    currentLevel > 3
                      ? 'bg-[#16a34a] text-white'
                      : currentLevel === 3
                      ? 'bg-[#031636] text-white ring-4 ring-[#d3e4fe]'
                      : 'bg-white border border-[#c5c6cf]'
                  }`}
                >
                  {currentLevel > 3 ? (
                    <span className="material-symbols-outlined text-[12px] font-bold">check</span>
                  ) : currentLevel === 3 ? (
                    <span className="w-2 h-2 bg-white rounded-full pulse-dot"></span>
                  ) : (
                    <span className="w-1.5 h-1.5 bg-[#c5c6cf] rounded-full"></span>
                  )}
                </div>
                <h4
                  className={`text-xs md:text-sm font-semibold ${
                    currentLevel >= 3 ? 'text-[#1b1b1e] font-bold' : 'text-[#75777f]'
                  }`}
                >
                  On The Way ✓
                </h4>
                <p className="text-xs text-[#44474e]">Approaching with emergency beacon</p>
              </div>

              {/* Step 4: Arrived */}
              <div className="relative">
                <div
                  className={`absolute -left-[31px] top-0.5 w-5 h-5 rounded-full flex items-center justify-center shadow-xs ${
                    currentLevel > 4
                      ? 'bg-[#16a34a] text-white'
                      : currentLevel === 4
                      ? 'bg-[#031636] text-white ring-4 ring-[#d3e4fe]'
                      : 'bg-white border border-[#c5c6cf]'
                  }`}
                >
                  {currentLevel > 4 ? (
                    <span className="material-symbols-outlined text-[12px] font-bold">check</span>
                  ) : currentLevel === 4 ? (
                    <span className="w-2 h-2 bg-white rounded-full pulse-dot"></span>
                  ) : (
                    <span className="w-1.5 h-1.5 bg-[#c5c6cf] rounded-full"></span>
                  )}
                </div>
                <h4
                  className={`text-xs md:text-sm font-semibold ${
                    currentLevel >= 4 ? 'text-[#1b1b1e] font-bold' : 'text-[#75777f]'
                  }`}
                >
                  Arrived ✓
                </h4>
                <p className="text-xs text-[#44474e]">Stabilization & Golden Hour triage</p>
              </div>

              {/* Step 5: Hospital Arrived */}
              <div className="relative">
                <div
                  className={`absolute -left-[31px] top-0.5 w-5 h-5 rounded-full flex items-center justify-center shadow-xs ${
                    currentLevel >= 5
                      ? 'bg-[#16a34a] text-white ring-4 ring-[#dcfce7]'
                      : 'bg-white border border-[#c5c6cf]'
                  }`}
                >
                  {currentLevel >= 5 ? (
                    <span className="material-symbols-outlined text-[12px] font-bold">check</span>
                  ) : (
                    <span className="w-1.5 h-1.5 bg-[#c5c6cf] rounded-full"></span>
                  )}
                </div>
                <h4
                  className={`text-xs md:text-sm font-semibold ${
                    currentLevel >= 5 ? 'text-[#1b1b1e] font-bold' : 'text-[#75777f]'
                  }`}
                >
                  Hospital Arrived ✓
                </h4>
                <p className="text-xs text-[#44474e]">Trauma Center handover</p>
              </div>
            </div>
          </div>

          {/* Primary Action Buttons Bar */}
          <div className="flex flex-col gap-3 w-full mt-1">
            {/* Bystander Utility Actions */}
            <div className="flex flex-col sm:flex-row gap-3 w-full">
              <button
                onClick={onCall911}
                className="flex-1 bg-[#efedf0] text-[#1b1b1e] text-sm font-bold py-3.5 rounded-xl border border-[#c5c6cf] hover:bg-[#e4e2e5] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-lg text-[#ba1a1a]">call</span> Call 112 / 911
              </button>
              <button
                onClick={onContactUnit}
                className="flex-1 bg-[#031636] text-white text-sm font-bold py-3.5 rounded-xl shadow-xs hover:bg-[#1a2b4c] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-lg">chat</span> Contact Unit #284
              </button>
            </div>

            {/* Responder Step Controller (Visible ONLY to Verified Safe Responders) */}
            {currentRole === 'responder' && (
              <div className="p-3.5 bg-[#f5f3f6] rounded-xl border border-[#c5c6cf] flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-lg text-[#031636]">
                    published_with_changes
                  </span>
                  <span className="text-xs font-bold text-[#1b1b1e]">
                    {currentLevel === 3 && 'Responder Action: ARRIVE AT SCENE'}
                    {currentLevel === 4 && 'Responder Action: TRANSFER TO HOSPITAL'}
                    {currentLevel === 5 && 'Responder Action: COMPLETE HANDOVER'}
                    {currentLevel < 3 && 'Responder Action: ADVANCE DISPATCH'}
                    {currentLevel >= 6 && 'Mission Finished'}
                  </span>
                </div>

                <button
                  onClick={handleNextResponderStep}
                  className="w-full sm:w-auto px-5 py-2.5 bg-[#16a34a] hover:bg-[#15803d] text-white text-xs md:text-sm font-bold rounded-lg shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider"
                >
                  {currentStatus === 'alert_sent' && (
                    <>
                      <span className="material-symbols-outlined text-sm">check_circle</span>
                      <span>ACCEPT & RESPOND</span>
                    </>
                  )}
                  {(currentStatus === 'responder_accepted' || currentStatus === 'accepted') && (
                    <>
                      <span className="material-symbols-outlined text-sm">directions_car</span>
                      <span>START RESPONDING</span>
                    </>
                  )}
                  {(currentStatus === 'responder_en_route' || currentStatus === 'en_route') && (
                    <>
                      <span className="material-symbols-outlined text-sm">location_on</span>
                      <span>I HAVE ARRIVED</span>
                    </>
                  )}
                  {currentStatus === 'responder_arrived' && (
                    <>
                      <span className="material-symbols-outlined text-sm">local_hospital</span>
                      <span>CONFIRM HOSPITAL ARRIVAL</span>
                    </>
                  )}
                  {currentStatus === 'hospital_arrived' && (
                    <>
                      <span className="material-symbols-outlined text-sm">verified</span>
                      <span>COMPLETE INCIDENT</span>
                    </>
                  )}
                  {currentStatus === 'completed' && (
                    <>
                      <span className="material-symbols-outlined text-sm">check</span>
                      <span>MISSION COMPLETED</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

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
    </main>
  );
};
