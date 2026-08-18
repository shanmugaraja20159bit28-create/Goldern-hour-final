import React from 'react';
import { AppRole, ScreenId } from '../types';

interface RoleSelectScreenProps {
  onSelectRole: (role: AppRole, nextScreen: ScreenId) => void;
}

export const RoleSelectScreen: React.FC<RoleSelectScreenProps> = ({ onSelectRole }) => {
  return (
    <main className="flex-grow flex flex-col items-center justify-center p-4 md:p-10 w-full max-w-5xl mx-auto min-h-screen">
      <div className="w-full max-w-2xl flex flex-col items-center">
        {/* Header Section */}
        <div className="flex flex-col items-center text-center mb-8 w-full">
          <div className="w-24 h-24 mb-4 rounded-full shadow-sm bg-white p-2 border border-[#c5c6cf] flex items-center justify-center">
            <img
              alt="SAFESTEP Logo"
              className="w-full h-full object-contain"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBv237LGuGIFBMuUWu6CaK-tDNuPfJURR31Re9BtTPoF3OzO2GPAb53EV0boRqm4_Xp5TWWL-iqBGpNL73zTGwo8DfBXHq5Mfxy3RcDiOcmOY7NTFjuzrnTmVI9YRUdqG18IvT2HNR23t8kbPrS2618lw_dfliAdAQxF_D-4Qnh5Ax-sA4VqpeJIV_WifJEEMIl4P_o1YGZAPzvHIu_zzUbxxfsbrbC0xDdXI61IHHxbPqhmNJA5iM7"
            />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-[#031636] mb-2 tracking-tight">
            How are you using SAFESTEP?
          </h1>
          <p className="text-base md:text-lg text-[#44474e] max-w-lg">
            Select your role to configure your experience for optimal emergency response.
          </p>
        </div>

        {/* Role Selection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
          {/* Citizen Card */}
          <button
            onClick={() => onSelectRole('citizen', 'citizen_home')}
            className="flex flex-col items-start p-6 bg-white border border-[#c5c6cf] rounded-xl shadow-xs text-left group w-full hover:-translate-y-1 hover:border-[#031636] hover:shadow-md transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-[#d8e2ff]"
          >
            <div className="bg-[#1a2b4c] text-white p-3 rounded-full mb-4">
              <span className="material-symbols-outlined text-3xl icon-fill">person_alert</span>
            </div>
            <h2 className="text-xl font-bold text-[#1b1b1e] mb-2 group-hover:text-[#031636] transition-colors">
              CITIZEN / BYSTANDER
            </h2>
            <p className="text-sm md:text-base text-[#44474e] flex-grow leading-relaxed">
              Report an accident and get emergency help. Connect instantly with local responders.
            </p>
            <div className="mt-6 flex items-center text-[#031636] text-sm font-bold">
              <span>Select Role</span>
              <span className="material-symbols-outlined ml-2 text-xl group-hover:translate-x-1 transition-transform">
                arrow_forward
              </span>
            </div>
          </button>

          {/* Safe Responder Card */}
          <button
            onClick={() => onSelectRole('responder', 'responder_home')}
            className="flex flex-col items-start p-6 bg-white border border-[#c5c6cf] rounded-xl shadow-xs text-left group w-full hover:-translate-y-1 hover:border-[#031636] hover:shadow-md transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-[#d8e2ff]"
          >
            <div className="bg-[#1a2b4c] text-white p-3 rounded-full mb-4">
              <span className="material-symbols-outlined text-3xl icon-fill">health_and_safety</span>
            </div>
            <h2 className="text-xl font-bold text-[#1b1b1e] mb-2 group-hover:text-[#031636] transition-colors">
              SAFE RESPONDER
            </h2>
            <p className="text-sm md:text-base text-[#44474e] flex-grow leading-relaxed">
              Receive nearby accident alerts and help at the scene. For verified professionals.
            </p>
            <div className="mt-6 flex items-center text-[#031636] text-sm font-bold">
              <span>Select Role</span>
              <span className="material-symbols-outlined ml-2 text-xl group-hover:translate-x-1 transition-transform">
                arrow_forward
              </span>
            </div>
          </button>
        </div>
      </div>
    </main>
  );
};
