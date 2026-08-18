import React from 'react';
import { IncidentState, IncidentStatus } from '../types';

interface IncidentStatusStepperProps {
  incident: IncidentState;
  className?: string;
  isCompact?: boolean;
}

interface TimelineStepConfig {
  id: IncidentStatus | 'broadcast';
  level: number;
  label: string;
  subtitle: string;
  actor: string;
  icon: string;
  timeOffset: string;
  details?: string;
}

export const IncidentStatusStepper: React.FC<IncidentStatusStepperProps> = ({
  incident,
  className = '',
  isCompact = false,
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

  const currentLevel = statusLevels[currentStatus] ?? 1;

  const timelineSteps: TimelineStepConfig[] = [
    {
      id: 'reported',
      level: 0,
      label: 'Accident Reported',
      subtitle: `${incident.injuredCount} victims reported • ${incident.locationName}`,
      actor: 'Citizen / Bystander',
      icon: 'report',
      timeOffset: 'T-00:00 (Initial Log)',
      details: `Reported with ${incident.hasHeavyBleeding ? 'Heavy Bleeding' : 'No Major Bleeding'} & ${
        incident.hasUnconscious ? 'Unconscious Victim' : 'Conscious Victims'
      }.`,
    },
    {
      id: 'alert_sent',
      level: 1,
      label: 'Dispatch Broadcast & Alert Sent',
      subtitle: 'Nearest certified Safe Responders notified in 2 km sector',
      actor: 'Emergency Central AI Dispatch',
      icon: 'cell_tower',
      timeOffset: '+00:15 sec',
      details: 'High-priority siren push sent to Unit #284 and regional trauma ambulances.',
    },
    {
      id: 'responder_accepted',
      level: 2,
      label: 'Safe Responder Accepted',
      subtitle: `Unit #${incident.assignedResponder?.unitNumber || '284'} (${
        incident.assignedResponder?.name || 'Rajesh Kumar'
      }) assigned`,
      actor: 'Safe Responder #284',
      icon: 'check_circle',
      timeOffset: '+00:45 sec',
      details: 'Responder verified golden hour protocol and accepted immediate deployment.',
    },
    {
      id: 'responder_en_route',
      level: 3,
      label: 'En Route with Siren',
      subtitle: 'GPS navigation active • 1.2 km optimal bypass route',
      actor: 'Emergency Rapid Response Unit',
      icon: 'directions_car',
      timeOffset: '+01:10 min',
      details: 'Real-time telemetry streaming to Bystander live tracking screen.',
    },
    {
      id: 'responder_arrived',
      level: 4,
      label: 'On Scene & Triage Active',
      subtitle: 'Airway check, bleeding control & CPR protocol initiated',
      actor: 'Field First Responder',
      icon: 'healing',
      timeOffset: '+03:40 min',
      details: 'Good Samaritan protocol in effect. Triage checklist recorded.',
    },
    {
      id: 'hospital_arrived',
      level: 5,
      label: 'Hospital Arrived',
      subtitle: 'City Care Hospital • Emergency ICU Bed Pre-reserved',
      actor: 'Tertiary Trauma Care Center',
      icon: 'local_hospital',
      timeOffset: '+09:20 min',
      details: 'Seamless patient transfer under Golden Hour emergency care guidelines.',
    },
    {
      id: 'completed',
      level: 6,
      label: 'Incident Completed',
      subtitle: 'Golden Hour emergency handover successfully completed',
      actor: 'Emergency Response System',
      icon: 'verified',
      timeOffset: '+12:00 min',
      details: 'Mission successfully concluded. Patient safety secured and logged.',
    },
  ];

  return (
    <div
      className={`bg-white border border-[#c5c6cf] rounded-2xl p-4 md:p-5 shadow-xs flex flex-col gap-3.5 ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#efedf0] pb-3">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#031636] text-xl icon-fill">
            timeline
          </span>
          <h3 className="text-sm font-bold text-[#1b1b1e] tracking-tight uppercase">
            Incident Progress Timeline
          </h3>
        </div>
        <div className="inline-flex items-center gap-1.5 bg-[#e9e7eb] px-2.5 py-0.5 rounded-full text-[11px] font-bold text-[#44474e]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] animate-pulse"></span>
          <span>
            {currentLevel >= 5
              ? 'Stage 5/5 Admitted'
              : currentLevel >= 4
              ? 'Stage 4/5 On Scene'
              : currentLevel >= 3
              ? 'Stage 3/5 En Route'
              : currentLevel >= 2
              ? 'Stage 2/5 Accepted'
              : 'Stage 1/5 Dispatched'}
          </span>
        </div>
      </div>

      {/* Vertical Stepper Timeline */}
      <div className="relative flex flex-col gap-0 pt-1">
        {timelineSteps.map((step, idx) => {
          const isCompleted = step.level < currentLevel;
          const isCurrent = step.level === currentLevel;
          const isPending = step.level > currentLevel;
          const isLast = idx === timelineSteps.length - 1;

          return (
            <div key={step.id} className="relative flex items-start gap-3.5 pb-4 last:pb-1 group">
              {/* Vertical Connector Line */}
              {!isLast && (
                <div
                  className={`absolute left-4 top-8 -bottom-1 w-[2px] -translate-x-1/2 transition-colors duration-500 ${
                    isCompleted
                      ? 'bg-[#16a34a]'
                      : isCurrent
                      ? 'bg-gradient-to-b from-[#031636] to-[#c5c6cf]'
                      : 'bg-[#e0e3e5]'
                  }`}
                />
              )}

              {/* Step Marker Node */}
              <div className="relative z-10 shrink-0">
                {isCompleted ? (
                  <div className="w-8 h-8 rounded-full bg-[#16a34a] text-white flex items-center justify-center shadow-xs status-pop-anim transition-transform duration-300">
                    <span className="material-symbols-outlined text-base">check</span>
                  </div>
                ) : isCurrent ? (
                  <div className="w-8 h-8 rounded-full bg-[#031636] text-white flex items-center justify-center ring-4 ring-[#d8e2ff] shadow-sm status-pop-anim animate-pulse">
                    <span className="material-symbols-outlined text-base">{step.icon}</span>
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-full bg-[#efedf0] border border-[#c5c6cf] text-[#75777f] flex items-center justify-center text-xs font-bold">
                    {idx + 1}
                  </div>
                )}
              </div>

              {/* Step Content */}
              <div className="flex flex-col flex-1 min-w-0 pt-0.5">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5">
                    <h4
                      className={`text-xs md:text-sm font-bold truncate ${
                        isCurrent
                          ? 'text-[#031636] font-extrabold'
                          : isCompleted
                          ? 'text-[#1b1b1e]'
                          : 'text-[#75777f]'
                      }`}
                    >
                      {step.label}
                    </h4>
                    {isCurrent && (
                      <span className="bg-[#031636] text-white text-[9px] font-bold px-1.5 py-0.2 rounded uppercase tracking-wider shrink-0">
                        Active
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-semibold text-[#75777f] shrink-0">
                    {step.timeOffset}
                  </span>
                </div>

                <p
                  className={`text-[11px] md:text-xs leading-snug mt-0.5 ${
                    isCurrent ? 'text-[#1b1b1e] font-medium' : 'text-[#44474e]'
                  }`}
                >
                  {step.subtitle}
                </p>

                {!isCompact && step.details && (
                  <div
                    className={`mt-1.5 p-2 rounded-lg text-[11px] leading-relaxed transition-all ${
                      isCurrent
                        ? 'bg-[#f0f4fd] border border-[#b6c6f0] text-[#071b3b]'
                        : isCompleted
                        ? 'bg-[#f5f3f6] border border-[#efedf0] text-[#44474e]'
                        : 'bg-[#faf9fc] text-[#75777f] border border-dashed border-[#e0e3e5]'
                    }`}
                  >
                    <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider mb-0.5 opacity-80">
                      <span className="material-symbols-outlined text-[12px]">account_circle</span>
                      <span>{step.actor}</span>
                    </div>
                    <span>{step.details}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
