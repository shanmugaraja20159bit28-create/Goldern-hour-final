import React from 'react';
import { ScreenId, IncidentState } from '../types';

interface CitizenHomeScreenProps {
  incident?: IncidentState;
  onNavigate: (screen: ScreenId) => void;
  onOpenHospitals: () => void;
  onOpenContacts: () => void;
  onOpenRights: () => void;
  onImAtAccident?: () => void;
}

export const CitizenHomeScreen: React.FC<CitizenHomeScreenProps> = ({
  incident,
  onNavigate,
  onOpenHospitals,
  onOpenContacts,
  onOpenRights,
  onImAtAccident,
}) => {
  const hasActiveIncident = incident && incident.status !== 'reported' && incident.status !== 'completed';

  const handleImAtAccidentClick = () => {
    if (onImAtAccident) {
      onImAtAccident();
    } else {
      onNavigate('report_accident');
    }
  };

  return (
    <main className="flex-grow w-full max-w-6xl mx-auto px-4 md:px-10 pt-20 pb-24 md:pb-12 flex flex-col gap-8">
      {/* Active Incident Status Bar if an emergency has been reported */}
      {hasActiveIncident && (
        <section aria-label="Active Incident Tracker">
          <div className="bg-[#d8e2ff] border-2 border-[#031636] rounded-2xl p-4 md:p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-[#031636] text-white flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-2xl icon-fill animate-pulse">
                  emergency
                </span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#031636]">
                    Active Emergency Report
                  </span>
                  <span className="bg-[#031636] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    ID: {incident.id}
                  </span>
                </div>
                <p className="text-xs md:text-sm font-semibold text-[#1b1b1e] mt-0.5">
                  {incident.status === 'alert_sent' && '✓ Alert sent to nearby verified Safe Responders'}
                  {incident.status === 'responder_accepted' && '✓ Safe Responder accepted your alert'}
                  {incident.status === 'responder_en_route' && '✓ Safe Responder is on the way (3 min ETA)'}
                  {incident.status === 'responder_arrived' && '✓ Safe Responder arrived at scene'}
                  {incident.status === 'hospital_arrived' && '✓ Admitted to Emergency Trauma Center'}
                </p>
              </div>
            </div>
            <button
              onClick={() => onNavigate('alert_sent')}
              className="w-full sm:w-auto px-5 py-2.5 bg-[#031636] hover:bg-[#1a2b4c] text-white text-xs md:text-sm font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wide"
            >
              <span>Track Incident Status</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          </div>
        </section>
      )}

      {/* Emergency Actions Section */}
      <section aria-label="Emergency Actions" className="flex flex-col gap-4 w-full">
        <h1 className="text-2xl md:text-3xl font-bold text-[#031636] tracking-tight">
          Emergency Response
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Report Accident Button */}
          <button
            onClick={() => onNavigate('report_accident')}
            aria-label="Report an accident"
            className="bg-[#ba1a1a] text-white w-full rounded-2xl shadow-md p-6 flex flex-col items-center justify-center gap-3 transition-all active:scale-95 border-2 border-transparent hover:border-white focus:outline-none focus:ring-4 focus:ring-[#ffdad6] min-h-[160px] cursor-pointer group hover:bg-[#a01616]"
          >
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-5xl icon-fill group-hover:scale-110 transition-transform"
            >
              emergency
            </span>
            <span className="text-xl md:text-2xl font-bold tracking-wide text-center uppercase">
              REPORT ACCIDENT
            </span>
            <span className="text-xs text-white/80 font-medium">
              Submit location, victim count & scene details
            </span>
          </button>

          {/* I'm At An Accident Button */}
          <button
            onClick={handleImAtAccidentClick}
            aria-label="I am at an accident"
            className="bg-[#f59e0b] text-white w-full rounded-2xl shadow-md p-6 flex flex-col items-center justify-center gap-3 transition-all active:scale-95 border-2 border-transparent hover:border-white focus:outline-none focus:ring-4 focus:ring-amber-200 min-h-[160px] cursor-pointer group hover:bg-[#d97706]"
          >
            <span
              aria-hidden="true"
              className="material-symbols-outlined text-5xl icon-fill group-hover:scale-110 transition-transform"
            >
              sos
            </span>
            <span className="text-xl md:text-2xl font-bold tracking-wide text-center uppercase">
              I'M AT AN ACCIDENT
            </span>
            <span className="text-xs text-white/90 font-medium">
              Request immediate emergency help & dispatch
            </span>
          </button>
        </div>
      </section>

      {/* Quick Help Grid */}
      <section aria-label="Quick Help Resources" className="flex flex-col gap-4">
        <h2 className="text-xl md:text-2xl font-bold text-[#1b1b1e]">Quick Help & Resources</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">

          {/* Emergency Contacts */}
          <button
            onClick={onOpenContacts}
            className="bg-white border border-[#c5c6cf] rounded-xl p-4 flex items-center gap-4 shadow-xs hover:shadow-md hover:border-[#031636] transition-all focus:outline-none focus:ring-2 focus:ring-[#031636] h-20 text-left cursor-pointer"
          >
            <div className="bg-[#d3e4fe] text-[#0b1c30] p-2.5 rounded-full flex-shrink-0 flex items-center justify-center">
              <span aria-hidden="true" className="material-symbols-outlined icon-fill text-2xl">
                call
              </span>
            </div>
            <span className="text-sm font-bold text-[#1b1b1e] uppercase tracking-wide">
              EMERGENCY CONTACTS
            </span>
            <span aria-hidden="true" className="material-symbols-outlined text-[#75777f] ml-auto">
              chevron_right
            </span>
          </button>

          {/* Nearby Hospitals */}
          <button
            onClick={onOpenHospitals}
            className="bg-white border border-[#c5c6cf] rounded-xl p-4 flex items-center gap-4 shadow-xs hover:shadow-md hover:border-[#031636] transition-all focus:outline-none focus:ring-2 focus:ring-[#031636] h-20 text-left cursor-pointer"
          >
            <div className="bg-[#d8e2ff] text-[#071b3b] p-2.5 rounded-full flex-shrink-0 flex items-center justify-center">
              <span aria-hidden="true" className="material-symbols-outlined icon-fill text-2xl">
                local_hospital
              </span>
            </div>
            <span className="text-sm font-bold text-[#1b1b1e] uppercase tracking-wide">
              NEARBY HOSPITALS
            </span>
            <span aria-hidden="true" className="material-symbols-outlined text-[#75777f] ml-auto">
              chevron_right
            </span>
          </button>
        </div>
      </section>
    </main>
  );
};
