import React, { useEffect, useState } from 'react';
import { IncidentState, ScreenId, IncidentStatus } from '../types';
import { api } from '../utils/socketService';
import { SafeStepMap } from './SafeStepMap';

interface ResponderHomeScreenProps {
  incident: IncidentState;
  onNavigate: (screen: ScreenId) => void;
  onUpdateStatus?: (status: IncidentStatus) => void;
  showAlertOverlay?: boolean;
  responderId?: string;
  responderName?: string;
  responderUnit?: string;
  onDutyChange?: (value:boolean) => void;
}

export const ResponderHomeScreen: React.FC<ResponderHomeScreenProps> = ({
  incident,
  onNavigate,
  onUpdateStatus,
  showAlertOverlay = false,
  responderId = '',
  responderName = 'Responder',
  responderUnit = '284',
  onDutyChange,
}) => {
  const [isAvailable, setIsAvailable] = useState(showAlertOverlay);
  const [showAlert, setShowAlert] = useState(false);
  const hasActiveIncident =
    Boolean(incident.accidentId) &&
    ['alert_sent','accepted','responder_accepted','en_route','responder_en_route','responder_arrived','hospital_arrived'].includes(incident.status) &&
    !(incident.status === 'alert_sent' && incident.alertResponded);

  const incidentDistanceLabel =
    incident.assignedResponder?.distance ||
    'Distance calculated by dispatch';

  useEffect(() => {
    if (!showAlertOverlay) setShowAlert(false);
  }, [showAlertOverlay]);

  useEffect(() => {
    if (
      showAlertOverlay &&
      incident.accidentId &&
      incident.status === 'alert_sent' &&
      !incident.alertResponded
    ) {
      setShowAlert(true);
    }
  }, [incident.accidentId, incident.status, incident.alertResponded, showAlertOverlay]);
  useEffect(() => {
    if (!showAlertOverlay || !incident.accidentId || incident.status !== 'alert_sent' || incident.alertResponded) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type='sine'; osc.frequency.value=880; gain.gain.value=0.12;
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.35);
      osc.onended=()=>ctx.close();
    } catch {}
  }, [incident.accidentId, showAlertOverlay, incident.status, incident.alertResponded]);

  const handleDeclineAlert = async () => {
    const accidentId = incident.accidentId || incident.id;
    setShowAlert(false);
    if (!accidentId) return;
    try {
      const base = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:5000`;
      await fetch(`${base}/api/incidents/${accidentId}/decline`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ responderId }),
      });
    } catch (e) {
      console.error('Decline update failed', e);
    }
  };

  const handleAcceptAlert = () => {
    if (onUpdateStatus) {
      onUpdateStatus('accepted');
    }
    setShowAlert(false);
    onNavigate('responder_details');
  };

  return (
    <div className="bg-[#fbf8fc] text-[#1b1b1e] min-h-screen w-full flex flex-col relative pt-14 pb-20 md:pb-8">
      {/* Background Dashboard Layer */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-10 py-6 flex flex-col gap-6">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-[#c5c6cf] pb-5">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-[#031636] tracking-tight">
              Welcome, {responderName}
            </h1>
            <div className="flex items-center gap-1.5 mt-1 text-[#44474e]">
              <span className="material-symbols-outlined text-[#16a34a] icon-fill text-lg">
                verified
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#031636]">
                VERIFIED SAFE RESPONDER (SR-{responderUnit})
              </span>
            </div>
          </div>

          {/* Availability Toggle */}
          <div className="flex items-center gap-3 bg-[#e9e7eb] p-2 px-3 rounded-xl border border-[#c5c6cf] transition-all duration-300">
            <span className="text-xs font-bold text-[#1b1b1e]">Duty Status:</span>
            <div
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-white transition-all duration-300 status-badge-transition shadow-xs ${
                isAvailable ? 'bg-[#16a34a] scale-100' : 'bg-[#75777f] scale-95'
              }`}
            >
              <span className="material-symbols-outlined text-xs">
                {isAvailable ? 'check_circle' : 'do_not_disturb_on'}
              </span>
              <span>{isAvailable ? 'AVAILABLE' : 'OFF DUTY'}</span>
            </div>
            {/* Toggle Switch */}
            <button
              type="button"
              onClick={() => { const next=!isAvailable; setIsAvailable(next); onDutyChange?.(next); }}
              className={`w-12 h-6 rounded-full relative flex items-center px-1 transition-colors duration-300 cursor-pointer ${
                isAvailable ? 'bg-[#16a34a]' : 'bg-[#75777f]'
              }`}
            >
              <div
                className={`w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform duration-300 ${
                  isAvailable ? 'translate-x-6' : 'translate-x-0'
                }`}
              ></div>
            </button>
          </div>
        </div>

        {/* Trigger Demo Alert Pill if alert was closed */}
        {!showAlert && hasActiveIncident && (
          <div className="bg-[#ffdad6] border border-[#ba1a1a]/30 p-3.5 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs transition-all duration-300 status-pop-anim">
            <div className="flex items-center gap-2.5 text-[#93000a] text-sm font-bold">
              <span className="material-symbols-outlined icon-fill text-xl animate-pulse">notifications_active</span>
              <span>
                1 High-Priority Incident near you • ID: {incident.accidentId || incident.id} ({incidentDistanceLabel})
              </span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowAlert(true)}
                className="bg-[#ba1a1a] text-white text-xs font-bold px-3.5 py-1.5 rounded-lg hover:bg-[#93000a] transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer"
              >
                Show Alert
              </button>
              <button
                onClick={() => onNavigate('responder_details')}
                className="bg-[#031636] text-white text-xs font-bold px-3.5 py-1.5 rounded-lg hover:bg-[#1a2b4c] transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer"
              >
                Incident Details
              </button>
            </div>
          </div>
        )}

        {/* Active Incidents Section */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-[#031636]">Assigned Sector & Callouts</h2>
            <button
              onClick={() => onNavigate('responder_details')}
              className="text-xs font-bold text-[#031636] hover:underline cursor-pointer"
            >
              View Active Dispatch &rarr;
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Incident Callout Card */}
            {hasActiveIncident && <div
              onClick={() => onNavigate('responder_details')}
              className="bg-white rounded-2xl border-2 border-[#ba1a1a] p-5 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 bg-[#ffdad6] text-[#ba1a1a] rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#ba1a1a] animate-ping"></span>
                    ACTIVE EMERGENCY
                  </span>
                  <span className="text-xs font-bold text-[#44474e]">{incident.id}</span>
                </div>
                <h3 className="text-base font-bold text-[#1b1b1e] group-hover:text-[#ba1a1a] transition-colors">
                  Road Accident - {incident.injuredCount} Victims
                </h3>
                <p className="text-xs text-[#44474e] mt-1 flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs text-[#ba1a1a]">location_on</span>
                  {incident.locationName} ({incidentDistanceLabel})
                </p>
                <div className="mt-3 flex gap-2 flex-wrap">
                  {incident.hasUnconscious && (
                    <span className="text-[11px] bg-[#efedf0] text-[#031636] px-2 py-0.5 rounded font-semibold">
                      1 Unconscious
                    </span>
                  )}
                  {incident.hasHeavyBleeding && (
                    <span className="text-[11px] bg-[#ffdad6] text-[#93000a] px-2 py-0.5 rounded font-semibold">
                      Severe Bleeding
                    </span>
                  )}
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[#efedf0] flex items-center justify-between text-xs font-bold text-[#031636]">
                <span>Respond to Incident</span>
                <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">
                  arrow_forward
                </span>
              </div>
            </div>}

            {/* Quick Stats Widget 1 */}
            <div className="bg-white rounded-2xl border border-[#c5c6cf] p-5 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#44474e] uppercase">Your Golden Hour Score</span>
                <span className="material-symbols-outlined text-[#031636]">timer</span>
              </div>
              <div className="my-2">
                <span className="text-3xl font-extrabold text-[#031636]">4.2 min</span>
                <p className="text-xs text-[#166534] font-semibold mt-0.5 flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs">trending_up</span> Top 5% in sector
                </p>
              </div>
              <div className="w-full bg-[#efedf0] h-2 rounded-full overflow-hidden">
                <div className="bg-[#16a34a] h-full w-[88%] rounded-full"></div>
              </div>
            </div>

            {/* Quick Stats Widget 2 */}
            <div className="bg-white rounded-2xl border border-[#c5c6cf] p-5 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#44474e] uppercase">Missions Handled</span>
                <span className="material-symbols-outlined text-[#031636]">military_tech</span>
              </div>
              <div className="my-2">
                <span className="text-3xl font-extrabold text-[#031636]">18</span>
                <p className="text-xs text-[#44474e] mt-0.5">100% successful medical handovers</p>
              </div>
              <button
                onClick={() => onNavigate('responder_profile')}
                className="text-xs font-bold text-[#031636] hover:underline text-left cursor-pointer"
              >
                View Certifications & Badge &rarr;
              </button>
            </div>
          </div>
        </section>

        {/* Sector Map Preview */}
        <section className="bg-white rounded-2xl border border-[#c5c6cf] p-5 shadow-xs flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#031636]">Active Sector Coverage</h3>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#44474e]">GPS Accuracy: ± 3m</span>
              {isAvailable && (
                <button
                  type="button"
                  onClick={async () => {
                    if (!responderId) return;
                    const lat = prompt('Enter responder latitude:');
                    const lng = prompt('Enter responder longitude:');
                    const latitude=Number(lat), longitude=Number(lng);
                    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
                      alert('Please enter valid latitude and longitude.');
                      return;
                    }
                    try {
                      await api('/api/responders/location',{method:'POST',body:JSON.stringify({responderId,latitude,longitude})});
                      alert(`Responder location updated: ${latitude}, ${longitude}`);
                    } catch(e:any) { alert(e.message || 'Location update failed'); }
                  }}
                  className="text-xs font-bold text-white bg-[#031636] px-3 py-1.5 rounded-lg cursor-pointer"
                >
                  UPDATE LOCATION
                </button>
              )}
            </div>
          </div>

          <div className="h-60 rounded-xl overflow-hidden border border-[#c5c6cf]">
            <SafeStepMap
              incident={incident}
              currentStatus={incident.status}
              heightClass="h-60 min-h-0"
              onNavigate={(screen) => onNavigate(screen)}
              onStatusChange={onUpdateStatus}
              responderId={responderId}
            />
          </div>
        </section>
      </main>

      {/* OVERLAY: Urgent Emergency Alert Modal */}
      {showAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-[fadeIn_0.2s_ease-out]">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border-2 border-[#ba1a1a] overflow-hidden flex flex-col animate-[slideUp_0.3s_ease-out]">
            {/* Alert Header Banner */}
            <div className="bg-[#ba1a1a] text-white p-4 flex items-center gap-3">
              <span className="material-symbols-outlined text-3xl icon-fill animate-pulse">
                warning
              </span>
              <h2 className="text-base md:text-lg font-bold tracking-wide uppercase">
                NEW ACCIDENT ALERT
              </h2>
            </div>

            {/* Alert Content */}
            <div className="p-6 flex flex-col gap-4 bg-white">
              {/* Primary Info */}
              <div className="flex flex-col gap-2">
                <h3 className="text-xl md:text-2xl font-bold text-[#1b1b1e]">
                  Road accident reported near you
                </h3>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <div className="flex items-center gap-1 text-[#44474e] bg-[#f5f3f6] px-3 py-1.5 rounded-full border border-[#c5c6cf]">
                    <span className="material-symbols-outlined text-[#031636] text-lg">
                      location_on
                    </span>
                    <span className="text-xs font-bold">{incidentDistanceLabel}</span>
                  </div>
                  <div className="flex items-center gap-1 text-[#44474e] bg-[#f5f3f6] px-3 py-1.5 rounded-full border border-[#c5c6cf]">
                    <span className="material-symbols-outlined text-[#031636] text-lg">timer</span>
                    <span className="text-xs font-bold">~{incident.assignedResponder?.etaMinutes || 0} min ETA</span>
                  </div>
                </div>
              </div>

              {/* Details Bento Grid */}
              <div className="grid grid-cols-2 gap-3 mt-1">
                <div className="bg-[#f5f3f6] p-3 rounded-xl border border-[#c5c6cf] flex items-start gap-2">
                  <span className="material-symbols-outlined text-[#ba1a1a] text-xl mt-0.5">
                    group
                  </span>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-[#44474e]">Victims</span>
                    <span className="text-lg font-bold text-[#1b1b1e]">{incident.injuredCount}</span>
                  </div>
                </div>

                <div className="bg-[#ffdad6] p-3 rounded-xl border border-[#ba1a1a]/20 flex items-start gap-2">
                  <span className="material-symbols-outlined text-[#ba1a1a] text-xl mt-0.5">
                    personal_injury
                  </span>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-[#93000a]">Condition</span>
                    <span className="text-sm font-bold text-[#93000a]">
                      {incident.hasUnconscious ? '1 Unconscious' : 'Conscious'}
                    </span>
                  </div>
                </div>

                <div className="col-span-2 bg-[#ffdad6] p-3 rounded-xl border border-[#ba1a1a]/20 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#ba1a1a] text-xl">
                    water_drop
                  </span>
                  <span className="text-sm font-bold text-[#93000a]">
                    {incident.hasHeavyBleeding ? 'Heavy bleeding reported' : 'Airway triage required'}
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="p-4 bg-[#f5f3f6] border-t border-[#c5c6cf] flex flex-col sm:flex-row gap-3 sm:justify-end">
              <button
                type="button"
                onClick={handleDeclineAlert}
                className="w-full sm:w-auto h-12 px-6 rounded-xl text-sm font-bold text-[#44474e] border-2 border-[#c5c6cf] hover:bg-[#e4e2e5] transition-colors cursor-pointer"
              >
                DECLINE
              </button>
              <button
                type="button"
                onClick={handleAcceptAlert}
                className="w-full sm:w-auto h-12 px-8 rounded-xl text-sm font-bold bg-[#031636] text-white hover:bg-[#1a2b4c] transition-all shadow-md active:scale-95 cursor-pointer uppercase tracking-wider flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-lg">check_circle</span>
                <span>ACCEPT & RESPOND</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
