import React, { useState } from 'react';

export const ResponderProfileScreen: React.FC = () => {
  const [isActive, setIsActive] = useState(true);
  const [phone, setPhone] = useState('+91 98765 43210');
  const [emergencyContact, setEmergencyContact] = useState('+91 91234 56789 (Spouse)');
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  return (
    <main className="flex-grow w-full max-w-6xl mx-auto px-4 md:px-10 pt-20 pb-24 md:pb-12 flex flex-col gap-6">
      {/* Profile Header Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Identity Card */}
        <div className="md:col-span-2 bg-white rounded-2xl border border-[#c5c6cf] shadow-xs p-6 md:p-8 flex flex-col md:flex-row items-center md:items-start gap-6 relative overflow-hidden">
          <div className="relative flex-shrink-0">
            <img
              alt="Rajesh Kumar Profile"
              className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-md"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDHxmboQyCrBICTCKjYwdCBoPTQTTEy81ebWPce6FmCF-vvxSpsYPCmiAkU1yPAD__7CNDteVy9M1F6SYDuCj9OM0zh8HYvuNib471w0PDAhijgE4XKoKihD6wzfB7QawBP4i2dyvKvUwPCCnlARW9qhs0WRwmAWRY9GPsYmZc1-jq5zY2aFl_5O-JGrQb610XPepiqw4blgDDgE0mmrIU5AjIgItTqcTuDwBTmMjqTy_NH61Fm2qU5"
            />
            <div
              className="absolute bottom-1 right-1 bg-[#031636] text-white rounded-full p-1.5 border-2 border-white flex items-center justify-center shadow-md"
              title="Verified Responder"
            >
              <span className="material-symbols-outlined text-base icon-fill">check_circle</span>
            </div>
          </div>

          <div className="flex-1 text-center md:text-left z-10">
            <div className="inline-block bg-[#1a2b4c] text-white text-xs font-bold px-3.5 py-1 rounded-full mb-2 uppercase tracking-wide">
              Certified First Responder
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-[#031636] mb-1 tracking-tight">
              Rajesh Kumar
            </h1>
            <div className="flex flex-col md:flex-row items-center md:items-start gap-2 text-[#44474e] text-sm mb-4 font-medium">
              <div className="flex items-center gap-1">
                <span className="material-symbols-outlined text-base text-[#031636]">badge</span>
                <span>ID: SR-28409</span>
              </div>
              <span className="hidden md:inline text-[#c5c6cf]">•</span>
              <div className="flex items-center gap-1">
                <span className="material-symbols-outlined text-base text-[#031636]">
                  location_on
                </span>
                <span>Madurai, Tamil Nadu</span>
              </div>
            </div>

            {/* Availability Status Badge & Toggle */}
            <div className="flex items-center justify-center md:justify-start gap-3 p-3 bg-[#efedf0] rounded-xl border border-[#c5c6cf] w-fit mx-auto md:mx-0">
              <div
                className={`w-3 h-3 rounded-full ${
                  isActive ? 'bg-[#16a34a] animate-pulse shadow-[0_0_8px_rgba(22,163,74,0.6)]' : 'bg-[#75777f]'
                }`}
              ></div>
              <span className="text-xs font-bold text-[#1b1b1e]">
                {isActive ? 'Ready to Respond (Active)' : 'Off Duty (Inactive)'}
              </span>
              <button
                type="button"
                onClick={() => setIsActive(!isActive)}
                className="ml-2 bg-white text-[#031636] border border-[#031636] rounded-full px-3 py-1 text-xs font-bold hover:bg-[#d8e2ff] transition-all cursor-pointer"
              >
                Change Status
              </button>
            </div>
          </div>
        </div>

        {/* Stats Grid Mini (3 items) */}
        <div className="grid grid-cols-1 gap-3">
          <div className="bg-white border border-[#c5c6cf] shadow-xs rounded-2xl p-4 flex flex-col justify-center">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-[#44474e] uppercase">Incidents Handled</span>
              <span className="material-symbols-outlined text-[#031636]">local_hospital</span>
            </div>
            <div className="text-3xl font-extrabold text-[#031636]">42</div>
          </div>

          <div className="bg-white border border-[#c5c6cf] shadow-xs rounded-2xl p-4 flex flex-col justify-center">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-[#44474e] uppercase">Golden Hour Success</span>
              <span className="material-symbols-outlined text-[#031636]">timer</span>
            </div>
            <div className="text-3xl font-extrabold text-[#031636]">92%</div>
          </div>

          <div className="bg-white border border-[#c5c6cf] shadow-xs rounded-2xl p-4 flex flex-col justify-center">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-[#44474e] uppercase">Citizen Rating</span>
              <span className="material-symbols-outlined text-amber-500 icon-fill">star</span>
            </div>
            <div className="text-3xl font-extrabold text-[#031636]">
              4.9<span className="text-sm font-normal text-[#44474e]">/5</span>
            </div>
          </div>
        </div>
      </div>

      {/* Details Grid: Credentials + Responses + Contacts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Credentials Card */}
        <div className="bg-white border border-[#c5c6cf] shadow-xs rounded-2xl overflow-hidden flex flex-col">
          <div className="bg-[#efedf0] px-6 py-4 border-b border-[#c5c6cf] flex items-center gap-2">
            <span className="material-symbols-outlined text-[#031636] icon-fill">verified</span>
            <h2 className="text-lg font-bold text-[#031636]">Verified Credentials</h2>
          </div>
          <div className="p-6 flex-grow flex flex-col gap-4">
            <div className="flex items-start gap-4 p-3 rounded-xl bg-[#f5f3f6] border border-[#c5c6cf]/60">
              <div className="bg-[#1a2b4c] text-white rounded-full p-2 flex-shrink-0 mt-0.5">
                <span className="material-symbols-outlined text-xl">health_and_safety</span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#1b1b1e]">Professional Certification</h3>
                <p className="text-xs text-[#44474e]">Govt. Medical Council • Valid till 2026</p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-3 rounded-xl bg-[#f5f3f6] border border-[#c5c6cf]/60">
              <div className="bg-[#1a2b4c] text-white rounded-full p-2 flex-shrink-0 mt-0.5">
                <span className="material-symbols-outlined text-xl">favorite</span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#1b1b1e]">Advanced First Aid & CPR</h3>
                <p className="text-xs text-[#44474e]">Red Cross Certified • Level 3 Provider</p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-3 rounded-xl bg-[#f5f3f6] border border-[#c5c6cf]/60">
              <div className="bg-[#1a2b4c] text-white rounded-full p-2 flex-shrink-0 mt-0.5">
                <span className="material-symbols-outlined text-xl">directions_car</span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#1b1b1e]">
                  Road Safety Protocol Certified
                </h3>
                <p className="text-xs text-[#44474e]">National Highway Authority Standard</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Responses & Contact Information */}
        <div className="flex flex-col gap-5">
          {/* Recent Responses */}
          <div className="bg-white border border-[#c5c6cf] shadow-xs rounded-2xl overflow-hidden">
            <div className="bg-[#efedf0] px-6 py-4 border-b border-[#c5c6cf] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#031636]">history</span>
                <h2 className="text-lg font-bold text-[#031636]">Recent Responses</h2>
              </div>
              <span className="text-xs font-semibold text-[#44474e]">Total: 42</span>
            </div>
            <ul className="divide-y divide-[#efedf0]">
              <li className="p-4 px-6 flex items-center justify-between hover:bg-[#f5f3f6] transition-colors cursor-pointer group">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#031636] group-hover:scale-125 transition-transform"></div>
                  <div>
                    <div className="text-sm font-bold text-[#1b1b1e]">
                      NH-44 Multi-vehicle Collision
                    </div>
                    <div className="text-xs text-[#44474e]">Response Time: 6 mins • Oct 12</div>
                  </div>
                </div>
                <span className="material-symbols-outlined text-[#c5c6cf] group-hover:text-[#031636] transition-colors">
                  chevron_right
                </span>
              </li>

              <li className="p-4 px-6 flex items-center justify-between hover:bg-[#f5f3f6] transition-colors cursor-pointer group">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#031636] group-hover:scale-125 transition-transform"></div>
                  <div>
                    <div className="text-sm font-bold text-[#1b1b1e]">
                      Cardiac Event - City Mall
                    </div>
                    <div className="text-xs text-[#44474e]">Response Time: 4 mins • Sep 28</div>
                  </div>
                </div>
                <span className="material-symbols-outlined text-[#c5c6cf] group-hover:text-[#031636] transition-colors">
                  chevron_right
                </span>
              </li>
            </ul>
            <div className="p-3 border-t border-[#efedf0] text-center">
              <button
                type="button"
                onClick={() => setShowHistoryModal(true)}
                className="text-xs font-bold text-[#031636] hover:underline"
              >
                View Full History (42 cases)
              </button>
            </div>
          </div>

          {/* Contact Information */}
          <div className="bg-white border border-[#c5c6cf] shadow-xs rounded-2xl overflow-hidden">
            <div className="bg-[#efedf0] px-6 py-4 border-b border-[#c5c6cf] flex items-center gap-2">
              <span className="material-symbols-outlined text-[#031636]">contact_page</span>
              <h2 className="text-lg font-bold text-[#031636]">Contact Information</h2>
            </div>
            <div className="p-6 flex flex-col gap-4">
              <div className="flex justify-between items-center pb-3 border-b border-[#efedf0]">
                <div>
                  <div className="text-xs text-[#44474e] mb-0.5">Registered Mobile</div>
                  <div className="text-sm md:text-base font-bold text-[#1b1b1e]">{phone}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const newPhone = prompt('Enter new registered mobile:', phone);
                    if (newPhone) setPhone(newPhone);
                  }}
                  className="text-[#031636] hover:bg-[#efedf0] p-2 rounded-full transition-colors"
                >
                  <span className="material-symbols-outlined text-lg">edit</span>
                </button>
              </div>

              <div className="flex justify-between items-center">
                <div>
                  <div className="text-xs text-[#44474e] mb-0.5">Emergency Contact</div>
                  <div className="text-sm md:text-base font-bold text-[#1b1b1e]">
                    {emergencyContact}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const newContact = prompt('Enter emergency contact:', emergencyContact);
                    if (newContact) setEmergencyContact(newContact);
                  }}
                  className="text-[#031636] hover:bg-[#efedf0] p-2 rounded-full transition-colors"
                >
                  <span className="material-symbols-outlined text-lg">edit</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* History Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-[#c5c6cf] flex flex-col gap-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#efedf0] pb-3">
              <h3 className="text-lg font-bold text-[#031636]">Complete Response Log (42)</h3>
              <button
                onClick={() => setShowHistoryModal(false)}
                className="p-1 text-[#75777f] hover:text-[#1b1b1e]"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="space-y-3">
              {[
                { name: 'NH-44 Multi-vehicle Collision', time: '6 mins', date: 'Oct 12, 2026', outcome: 'Hospitalized & Stabilized' },
                { name: 'Cardiac Event - City Mall', time: '4 mins', date: 'Sep 28, 2026', outcome: 'AED & CPR Successful' },
                { name: 'Two-wheeler Skid - KK Nagar', time: '3 mins', date: 'Sep 15, 2026', outcome: 'First Aid Administered' },
                { name: 'Pedestrian Hit & Run - Alwarpuram', time: '5 mins', date: 'Aug 29, 2026', outcome: 'Trauma Handover' },
                { name: 'Industrial Burn Incident', time: '7 mins', date: 'Aug 10, 2026', outcome: 'Burn Protocol Applied' },
              ].map((item, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-[#f5f3f6] border border-[#c5c6cf]/60">
                  <div className="flex justify-between items-start">
                    <span className="text-sm font-bold text-[#1b1b1e]">{item.name}</span>
                    <span className="text-xs bg-[#dcfce7] text-[#166534] font-bold px-2 py-0.5 rounded">
                      {item.time}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-[#44474e] mt-1">
                    <span>{item.date}</span>
                    <span className="font-semibold text-[#031636]">{item.outcome}</span>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() => setShowHistoryModal(false)}
              className="mt-2 w-full py-2.5 bg-[#031636] text-white text-xs font-bold rounded-xl"
            >
              Close Log
            </button>
          </div>
        </div>
      )}
    </main>
  );
};
