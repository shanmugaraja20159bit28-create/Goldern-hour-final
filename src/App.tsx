import React, { useEffect, useState } from 'react';
import { ScreenId, AppRole, IncidentState, IncidentStatus } from './types';
import { TopHeader } from './components/TopHeader';
import { BottomNavBar } from './components/BottomNavBar';
import { RoleSelectScreen } from './components/RoleSelectScreen';
import { CitizenLoginScreen } from './components/CitizenLoginScreen';
import { CitizenHomeScreen } from './components/CitizenHomeScreen';
import { ReportAccidentScreen } from './components/ReportAccidentScreen';
import { GoldenHourScreen } from './components/GoldenHourScreen';
import { AlertSentScreen } from './components/AlertSentScreen';
import { LiveTrackingScreen } from './components/LiveTrackingScreen';
import { FirstAidGuideScreen } from './components/FirstAidGuideScreen';
import { ResponderHomeScreen } from './components/ResponderHomeScreen';
import { ResponderLoginScreen } from './components/ResponderLoginScreen';
import { IncidentDetailsScreen } from './components/IncidentDetailsScreen';
import { ResponderProfileScreen } from './components/ResponderProfileScreen';
import { SuccessScreen } from './components/SuccessScreen';
import { api, socketService } from './utils/socketService';

// Modals
import { HospitalsModal } from './components/HospitalsModal';
import { EmergencyContactsModal } from './components/EmergencyContactsModal';
import { GoodSamaritanModal } from './components/GoodSamaritanModal';
import { ContactUnitModal } from './components/ContactUnitModal';
import { ScreenSwitcherDrawer } from './components/ScreenSwitcherDrawer';

const EMPTY_INCIDENT: IncidentState = {
  id: '',
  incidentId: '',
  timestamp: '',
  locationName: 'Waiting for accident report',
  location: 'Waiting for accident report',
  coordinates: { lat: 0, lng: 0 },
  injuredCount: '0',
  victims: '0',
  hasUnconscious: false,
  unconscious: false,
  hasHeavyBleeding: false,
  heavyBleeding: false,
  sceneStatus: 'safe',
  sceneSafety: 'safe',
  priority: 'High',
  status: 'reported',
  alertSent: false,
  alertResponded: false,
};

export function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenId>('role_select');
  const [currentRole, setCurrentRole] = useState<AppRole>('citizen');
  const [incident, setIncident] = useState<IncidentState>(EMPTY_INCIDENT);
  const [activeUserId, setActiveUserId] = useState<string | null>(null);
  const [loggedInUser, setLoggedInUser] = useState<any>(null);
  const [responderDuty, setResponderDuty] = useState(false);

  // Modals state
  const [showHospitalsModal, setShowHospitalsModal] = useState(false);
  const [showContactsModal, setShowContactsModal] = useState(false);
  const [showRightsModal, setShowRightsModal] = useState(false);
  const [showContactUnitModal, setShowContactUnitModal] = useState(false);

  // Handlers for Role Select
  const handleSelectRole = (role: AppRole) => {
    setCurrentRole(role);
    setCurrentScreen(role === 'citizen' ? 'citizen_login' : 'responder_login');
  };

  const handleCitizenLoginSuccess = async (account: any) => {
    const id=String(account.id);
    setLoggedInUser(account);
    setCurrentRole('citizen');
    setActiveUserId(id);
    socketService.registerCitizen(id);
    localStorage.setItem('safestep_citizen_id', id);
    sessionStorage.setItem('safestep_current_user', JSON.stringify(account));
    setCurrentScreen('citizen_home');
  };

  const handleResponderLoginSuccess = async (account: any) => {
    const id=String(account.id);
    setLoggedInUser(account);
    setCurrentRole('responder');
    setActiveUserId(id);
    socketService.registerResponder(id);
    // Every login starts OFF DUTY; responder must explicitly turn ON DUTY.
    socketService.setDuty(id,false);
    setResponderDuty(false);
    localStorage.setItem('safestep_responder_id', id);
    sessionStorage.setItem('safestep_current_user', JSON.stringify(account));
    setCurrentScreen('responder_home');
  };

  const handleUpdateIncident = (updates: Partial<IncidentState>) => {
    setIncident((prev) => ({ ...prev, ...updates }));
  };

  const handleUpdateStatus = async (status: IncidentStatus) => {
    setIncident((prev) => ({ ...prev, status }));
    const id=incident.accidentId || incident.id;
    if (id && !id.startsWith('GS-')) {
      try {
        const result=await api(`/api/incidents/${id}/status`,{method:'POST',body:JSON.stringify({status})});
        setIncident(result.incident);
      } catch(e) { console.error(e); }
    }
  };

  const handleCallEmergency = () => {
    setShowContactsModal(true);
  };

  const handleCitizenImAtAccident = () => {
    setCurrentScreen('report_accident');
  };

  useEffect(() => {
    const offAlert = socketService.onIncidentAlert((data:any) => {
      if (currentRole === 'responder' && responderDuty && data?.incident) {
        setIncident(data.incident);
        setCurrentScreen('responder_home');
      }
    });
    const offStatus = socketService.onIncidentStatus((data:any) => {
      if (data?.incident) setIncident(data.incident);
    });
    return () => { offAlert(); offStatus(); };
  }, [currentRole, responderDuty]);

  // Citizen device GPS is continuously synced while the citizen is logged in.
  // The latest GPS coordinate is used as the accident spot when a report is submitted.
  useEffect(() => {
    if (currentRole !== 'citizen' || !activeUserId || !navigator.geolocation) return;
    const base = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:5000`;
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const latitude = pos.coords.latitude;
        const longitude = pos.coords.longitude;
        setIncident(prev => ({
          ...prev,
          coordinates: { lat: latitude, lng: longitude },
          locationName: `GPS ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
        }));
        fetch(`${base}/api/citizens/location`, {
          method: 'POST',
          headers: {'Content-Type':'application/json'},
          body: JSON.stringify({ citizenId: activeUserId, latitude, longitude })
        }).catch(() => {});
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 10000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [currentRole, activeUserId]);

  return (
    <div className="min-h-screen bg-[#fbf8fc] text-[#1b1b1e] font-sans flex flex-col selection:bg-[#d8e2ff] selection:text-[#031636]">
      {/* Dynamic Header */}
      {currentScreen !== 'role_select' && currentScreen !== 'golden_hour' && (
        <TopHeader
          currentRole={currentRole}
          currentScreen={currentScreen}
          onNavigate={(screen) => setCurrentScreen(screen)}
          onRoleChange={(role) => {
            setCurrentRole(role);
            setCurrentScreen(role === 'citizen' ? 'citizen_login' : 'responder_login');
          }}
          onLogout={() => {
            sessionStorage.removeItem('golden_hour_citizen_auth');
            sessionStorage.removeItem('golden_hour_responder_auth');
            sessionStorage.removeItem('safestep_current_user');
            setActiveUserId(null);
            setLoggedInUser(null);
            setResponderDuty(false);
            setCurrentScreen('role_select');
          }}
          onEmergencyCall={handleCallEmergency}
        />
      )}

      {/* Screen Views */}
      <div className="flex-1 flex flex-col">
        {currentScreen === 'role_select' && (
          <RoleSelectScreen onSelectRole={handleSelectRole} />
        )}

        {currentScreen === 'citizen_login' && (
          <CitizenLoginScreen
            onLoginSuccess={handleCitizenLoginSuccess}
            onBack={() => setCurrentScreen('role_select')}
          />
        )}

        {currentScreen === 'responder_login' && (
          <ResponderLoginScreen
            onLoginSuccess={handleResponderLoginSuccess}
            onBack={() => setCurrentScreen('role_select')}
          />
        )}

        {currentScreen === 'citizen_home' && (
          <CitizenHomeScreen
            incident={incident}
            onNavigate={(screen) => setCurrentScreen(screen)}
            onOpenHospitals={() => setShowHospitalsModal(true)}
            onOpenContacts={() => setShowContactsModal(true)}
            onOpenRights={() => setShowRightsModal(true)}
            onImAtAccident={handleCitizenImAtAccident}
          />
        )}

        {currentScreen === 'report_accident' && (
          <ReportAccidentScreen
            incident={incident}
            citizenId={activeUserId || localStorage.getItem('safestep_citizen_id') || ''}
            onUpdateIncident={handleUpdateIncident}
            onSubmit={async (submittedIncident) => {
              const report = submittedIncident || incident;
              setIncident(report);
              setCurrentScreen('alert_sent');
              try {
                const citizenId = activeUserId || localStorage.getItem('safestep_citizen_id') || 'demo-citizen';
                const auth = JSON.parse(
                  sessionStorage.getItem('golden_hour_citizen_auth') ||
                  localStorage.getItem('golden_hour_citizen_auth') ||
                  '{}'
                );
                const b:any = {
                  citizenId,
                  citizenPhone: auth.mobileNumber || '',
                  citizenName: loggedInUser?.name || 'Citizen',
                  latitude: report.coordinates.lat,
                  longitude: report.coordinates.lng,
                  locationName: report.locationName,
                  injuredCount: report.injuredCount,
                  hasUnconscious: report.hasUnconscious,
                  hasHeavyBleeding: report.hasHeavyBleeding,
                  sceneStatus: report.sceneStatus
                };
                const result=await api('/api/incidents',{method:'POST',body:JSON.stringify(b)});
                setIncident(result.incident);
              } catch(e) { console.error(e); }
            }}
            onBack={() => setCurrentScreen('citizen_home')}
          />
        )}

        {currentScreen === 'golden_hour' && (
          <GoldenHourScreen
            onArrived={() => setCurrentScreen('alert_sent')}
            onBack={() =>
              setCurrentScreen(currentRole === 'responder' ? 'responder_home' : 'citizen_home')
            }
          />
        )}

        {currentScreen === 'alert_sent' && (
          <AlertSentScreen
            incident={incident}
            onNavigate={(screen) => setCurrentScreen(screen)}
            onUpdateStatus={handleUpdateStatus}
            onCancelAlert={() => setCurrentScreen('citizen_home')}
            onSwitchToResponder={() => {
              setCurrentRole('responder');
              setCurrentScreen('responder_home');
            }}
          />
        )}

        {currentScreen === 'live_tracking' && (
          <LiveTrackingScreen
            incident={incident}
            currentRole={currentRole}
            onNavigate={(screen) => setCurrentScreen(screen)}
            onUpdateStatus={handleUpdateStatus}
            onContactUnit={() => setShowContactUnitModal(true)}
            onCall911={handleCallEmergency}
          />
        )}

        {currentScreen === 'responder_home' && (
          <ResponderHomeScreen
            incident={incident}
            onNavigate={(screen) => setCurrentScreen(screen)}
            onUpdateStatus={handleUpdateStatus}
            showAlertOverlay={responderDuty}
            responderId={activeUserId || localStorage.getItem('safestep_responder_id') || ''}
            onDutyChange={(value) => {
              setResponderDuty(value);
              const rid=activeUserId || localStorage.getItem('safestep_responder_id');
              if (rid) { socketService.setDuty(rid, value); api('/api/responders/duty',{method:'POST',body:JSON.stringify({responderId:rid,onDuty:value})}).catch(console.error); }
            }}
          />
        )}

        {currentScreen === 'responder_details' && (
          <IncidentDetailsScreen
            incident={incident}
            onNavigate={(screen) => setCurrentScreen(screen)}
            onUpdateStatus={handleUpdateStatus}
            onBack={() => setCurrentScreen('responder_home')}
          />
        )}

        {currentScreen === 'responder_profile' && <ResponderProfileScreen />}

        {currentScreen === 'completion_success' && (
          <SuccessScreen
            incident={incident}
            onBackHome={() => {
              setIncident(EMPTY_INCIDENT);
              setCurrentScreen(currentRole === 'responder' ? 'responder_home' : 'citizen_home');
            }}
          />
        )}
      </div>

      {/* Mobile Bottom Navigation Bar */}
      {currentScreen !== 'role_select' && currentScreen !== 'golden_hour' && (
        <BottomNavBar
          currentScreen={currentScreen}
          currentRole={currentRole}
          onNavigate={(screen) => setCurrentScreen(screen)}
        />
      )}

      {/* Global Interactive Modals */}
      <HospitalsModal
        isOpen={showHospitalsModal}
        onClose={() => setShowHospitalsModal(false)}
      />
      <EmergencyContactsModal
        isOpen={showContactsModal}
        onClose={() => setShowContactsModal(false)}
      />
      <GoodSamaritanModal
        isOpen={showRightsModal}
        onClose={() => setShowRightsModal(false)}
      />
      <ContactUnitModal
        isOpen={showContactUnitModal}
        onClose={() => setShowContactUnitModal(false)}
        responderName={incident.assignedResponder?.name}
        unitNumber={incident.assignedResponder?.unitNumber}
      />

      {/* Interactive Screen Switcher Drawer */}
      <ScreenSwitcherDrawer
        currentScreen={currentScreen}
        currentRole={currentRole}
        onSelectScreen={(screen) => setCurrentScreen(screen)}
        onSelectRole={(role) => setCurrentRole(role)}
      />
    </div>
  );
}

export default App;
