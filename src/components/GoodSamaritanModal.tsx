import React from 'react';
import { GOOD_SAMARITAN_RIGHTS } from '../data/mockData';

interface GoodSamaritanModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GoodSamaritanModal: React.FC<GoodSamaritanModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-[fadeIn_0.15s_ease-out]">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#c5c6cf] flex flex-col gap-4 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#efedf0] pb-3">
          <div className="flex items-center gap-2 text-[#031636]">
            <span className="material-symbols-outlined text-2xl text-[#1a2b4c]">shield</span>
            <h2 className="text-xl font-bold">Good Samaritan Rights</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-[#75777f] hover:bg-[#efedf0] hover:text-[#1b1b1e] transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="bg-[#d8e2ff] p-3 rounded-xl border border-[#b6c6f0] text-xs text-[#071b3b] font-medium leading-relaxed">
          <strong>Section 134A of Motor Vehicles Act & Supreme Court Mandate:</strong> You are
          legally protected when assisting road accident victims. You will NOT be subjected to civil
          or criminal liability.
        </div>

        <div className="space-y-3">
          {GOOD_SAMARITAN_RIGHTS.map((item, idx) => (
            <div
              key={idx}
              className="p-3.5 bg-[#f5f3f6] rounded-xl border border-[#c5c6cf]/70 flex items-start gap-3"
            >
              <div className="w-8 h-8 rounded-full bg-[#1a2b4c] text-white flex items-center justify-center shrink-0 mt-0.5">
                <span className="material-symbols-outlined text-base">gavel</span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#1b1b1e]">{item.title}</h3>
                <p className="text-xs text-[#44474e] mt-0.5 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 bg-[#031636] text-white text-xs font-bold rounded-xl hover:bg-[#1a2b4c] transition-colors mt-2 uppercase tracking-wider"
        >
          I Understand My Rights
        </button>
      </div>
    </div>
  );
};
