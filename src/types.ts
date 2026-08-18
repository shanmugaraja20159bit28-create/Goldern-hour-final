export type AppRole = 'citizen' | 'responder';

export type ScreenId =
  | 'role_select'
  | 'citizen_login'
  | 'citizen_home'
  | 'responder_login'
  | 'report_accident'
  | 'golden_hour'
  | 'alert_sent'
  | 'live_tracking'
  | 'responder_home'
  | 'responder_alert_modal'
  | 'responder_details'
  | 'first_aid_guide'
  | 'responder_profile'
  | 'completion_success';

export type IncidentStatus =
  | 'reported'
  | 'alert_sent'
  | 'accepted'
  | 'responder_accepted'
  | 'en_route'
  | 'responder_en_route'
  | 'arrived'
  | 'responder_arrived'
  | 'assisting'
  | 'hospital_arrived'
  | 'completed';

export interface IncidentState {
  id: string;
  incidentId?: string;
  timestamp: string;
  locationName: string;
  location?: string;
  coordinates: { lat: number; lng: number };
  injuredCount: string;
  victims?: string;
  hasUnconscious: boolean;
  unconscious?: boolean;
  hasHeavyBleeding: boolean;
  heavyBleeding?: boolean;
  sceneStatus: 'safe' | 'traffic' | 'fire' | 'hazmat' | string;
  sceneSafety?: string;
  priority: 'High' | 'Medium' | 'Low';
  status: IncidentStatus;
  alertSent?: boolean;
  alertResponded?: boolean;
  assignedResponder?: {
    id: string;
    unitNumber: string;
    name: string;
    phone: string;
    distance: string;
    etaMinutes: number;
  };
  goldenHourChecks?: {
    sceneSafe: boolean | null;
    personResponds: boolean | null;
    severeBleeding: boolean | null;
  };
}

export interface FirstAidStep {
  stepNumber: number;
  icon: string;
  title: string;
  description: string;
  isCritical?: boolean;
}

export interface FirstAidGuide {
  id: string;
  name: string;
  category: 'HEAVY BLEEDING' | 'CPR' | 'UNCONSCIOUS' | 'FRACTURE' | 'BURNS';
  icon: string;
  subtitle: string;
  steps: FirstAidStep[];
}

export interface Hospital {
  id: string;
  name: string;
  type: string;
  distance: string;
  timeAway: string;
  address: string;
  phone: string;
  emergencyBeds: number;
  icuAvailable: boolean;
  specialties: string[];
}
