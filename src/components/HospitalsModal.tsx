import React from 'react';
import { NEARBY_HOSPITALS } from '../data/mockData';

interface HospitalsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HospitalsModal: React.FC<HospitalsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-[fadeIn_0.15s_ease-out]">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-[#c5c6cf] flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#efedf0] pb-3">
          <div className="flex items-center gap-2 text-[#031636]">
            <span className="material-symbols-outlined text-2xl text-[#ba1a1a]">local_hospital</span>
            <h2 className="text-xl font-bold">Nearby Trauma Centers & Hospitals</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-[#75777f] hover:bg-[#efedf0] hover:text-[#1b1b1e] transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <p className="text-xs text-[#44474e]">
          Real-time bed availability and critical care trauma units near Madurai NH-44 corridor:
        </p>

        <div className="space-y-4">
          {NEARBY_HOSPITALS.map((hosp) => (
            <div
              key={hosp.id}
              className="bg-[#f5f3f6] border border-[#c5c6cf]/80 rounded-2xl p-4 flex flex-col gap-2.5 shadow-xs"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-base font-bold text-[#1b1b1e]">{hosp.name}</h3>
                  <p className="text-xs font-semibold text-[#031636]">{hosp.type}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-[#166534] bg-[#dcfce7] px-2.5 py-0.5 rounded-full block">
                    {hosp.emergencyBeds} Beds Avail.
                  </span>
                  <span className="text-[11px] text-[#44474e] mt-0.5 block">{hosp.distance} ({hosp.timeAway})</span>
                </div>
              </div>

              <p className="text-xs text-[#75777f] flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">location_on</span>
                {hosp.address}
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {hosp.specialties.map((spec, i) => (
                  <span
                    key={i}
                    className="text-[10px] bg-white border border-[#c5c6cf] px-2 py-0.5 rounded-md font-semibold text-[#44474e]"
                  >
                    {spec}
                  </span>
                ))}
              </div>

              <div className="flex gap-2 pt-2 border-t border-[#c5c6cf]/40 mt-1">
                <a
                  href={`tel:${hosp.phone.replace(/\s+/g, '')}`}
                  className="flex-1 py-2 bg-[#031636] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 hover:bg-[#1a2b4c]"
                >
                  <span className="material-symbols-outlined text-sm">call</span>
                  Call Emergency Desk
                </a>
                <button
                  onClick={() => alert(`Navigating to ${hosp.name} via GPS route...`)}
                  className="py-2 px-3 bg-white border border-[#031636] text-[#031636] text-xs font-bold rounded-xl flex items-center justify-center gap-1 hover:bg-[#d8e2ff]"
                >
                  <span className="material-symbols-outlined text-sm">directions</span>
                  Route
                </button>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 bg-[#efedf0] text-[#1b1b1e] text-xs font-bold rounded-xl hover:bg-[#e4e2e5] transition-colors"
        >
          Close Directory
        </button>
      </div>
    </div>
  );
};
