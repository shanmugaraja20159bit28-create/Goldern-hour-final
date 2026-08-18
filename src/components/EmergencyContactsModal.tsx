import React from 'react';
import { EMERGENCY_CONTACTS } from '../data/mockData';

interface EmergencyContactsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EmergencyContactsModal: React.FC<EmergencyContactsModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-[fadeIn_0.15s_ease-out]">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#c5c6cf] flex flex-col gap-4 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#efedf0] pb-3">
          <div className="flex items-center gap-2 text-[#ba1a1a]">
            <span className="material-symbols-outlined text-2xl icon-fill">call</span>
            <h2 className="text-xl font-bold text-[#031636]">Emergency Contacts</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-[#75777f] hover:bg-[#efedf0] hover:text-[#1b1b1e] transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <p className="text-xs text-[#44474e]">
          Direct toll-free hotlines for prompt response dispatch:
        </p>

        <div className="space-y-2.5">
          {EMERGENCY_CONTACTS.map((svc, i) => (
            <a
              key={i}
              href={`tel:${svc.number}`}
              className="flex items-center justify-between p-3.5 rounded-xl border border-[#c5c6cf] bg-[#f5f3f6] hover:bg-[#ffdad6]/40 hover:border-[#ba1a1a] transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#031636] text-white flex items-center justify-center group-hover:bg-[#ba1a1a] transition-colors">
                  <span className="material-symbols-outlined text-lg">call</span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#1b1b1e]">{svc.name}</h3>
                  <p className="text-xs text-[#75777f]">{svc.type} Helpline</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-base font-extrabold text-[#ba1a1a]">{svc.number}</span>
                <span className="text-[10px] text-[#44474e] block font-semibold">TAP TO DIAL</span>
              </div>
            </a>
          ))}
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 bg-[#efedf0] text-[#1b1b1e] text-xs font-bold rounded-xl hover:bg-[#e4e2e5] transition-colors mt-2"
        >
          Close
        </button>
      </div>
    </div>
  );
};
