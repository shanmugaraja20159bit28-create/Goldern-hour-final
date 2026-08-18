import React, { useState, useEffect } from 'react';
import { IncidentState } from '../types';
import { DeviceLocationMap } from './DeviceLocationMap';

interface ReportAccidentScreenProps {
  incident: IncidentState;
  citizenId?: string;
  onUpdateIncident: (updates: Partial<IncidentState>) => void;
  onSubmit: (submittedIncident?: IncidentState) => void | Promise<void>;
  onBack: () => void;
}

export const ReportAccidentScreen: React.FC<ReportAccidentScreenProps> = ({
  incident,
  citizenId = '',
  onUpdateIncident,
  onSubmit,
  onBack,
}) => {
  const [injuredCount, setInjuredCount] = useState<string>(incident.injuredCount || incident.victims || '2');
  const [unconscious, setUnconscious] = useState<boolean>(incident.hasUnconscious ?? incident.unconscious ?? true);
  const [heavyBleeding, setHeavyBleeding] = useState<boolean>(incident.hasHeavyBleeding ?? incident.heavyBleeding ?? true);
  const [sceneStatus, setSceneStatus] = useState<'safe' | 'traffic' | 'fire' | 'hazmat' | string>(
    incident.sceneStatus || incident.sceneSafety || 'traffic'
  );
  const [locationName, setLocationName] = useState(
    incident.locationName || incident.location || 'Device GPS Location'
  );
  const [gpsError, setGpsError] = useState('');
  const [coordinates, setCoordinates] = useState(
    incident.coordinates && Number(incident.coordinates.lat) !== 0 && Number(incident.coordinates.lng) !== 0
      ? incident.coordinates
      : {lat:0,lng:0}
  );
  const [capturedPhoto, setCapturedPhoto] = useState<string>('');
  const [cameraOpen, setCameraOpen] = useState(false);
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const autoCaptureTimerRef = React.useRef<number | null>(null);

  const stopCamera = () => {
    if (autoCaptureTimerRef.current) {
      window.clearTimeout(autoCaptureTimerRef.current);
      autoCaptureTimerRef.current = null;
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOpen(false);
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height);
    setCapturedPhoto(canvas.toDataURL('image/jpeg', 0.9));
    stopCamera();
  };

  const openCamera = async () => {
    try {
      if (!window.isSecureContext && window.location.hostname !== 'localhost') {
        throw new Error('Camera access requires HTTPS on another device. Open this site over HTTPS, or use localhost for testing.');
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Camera is not supported by this browser.');
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);

      // The existing TAKE PICTURE action opens the camera and captures one frame
      // automatically after the camera stream is ready. No file picker or
      // second capture workflow is required.
    } catch (e: any) {
      alert(e?.message || 'Camera permission is required to take the accident photo.');
    }
  };


  const updateGpsLocation = () => {
    if (!window.isSecureContext && window.location.hostname !== 'localhost') {
      setGpsError('Location access requires HTTPS on another device. Use HTTPS for the two-device test.');
      return;
    }
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by this browser.');
      return;
    }
    setGpsError('');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCoordinates(next);
        setLocationName(`GPS ${next.lat.toFixed(6)}, ${next.lng.toFixed(6)}`);
        onUpdateIncident({
          coordinates: next,
          locationName: `GPS ${next.lat.toFixed(6)}, ${next.lng.toFixed(6)}`,
        });

        if (citizenId) {
          try {
            const base = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:5000`;
            await fetch(`${base}/api/citizens/location`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                citizenId,
                latitude: next.lat,
                longitude: next.lng,
              }),
            });
          } catch {}
        }
      },
      (err) => setGpsError(err.message || 'Location permission was denied.'),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Keep the citizen's device GPS live while preparing the report. The latest
  // coordinate at submission becomes the accident spot.
  useEffect(() => {
    if (!navigator.geolocation) {
      setGpsError('This browser does not support device location.');
      return;
    }
    if (!window.isSecureContext && window.location.hostname !== 'localhost') {
      setGpsError('Allow device GPS by opening the site over HTTPS on another device.');
      return;
    }
    // Starting watchPosition here immediately triggers the browser location permission prompt.
    const watchId = navigator.geolocation.watchPosition(
      async (pos) => {
        const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCoordinates(next);
        setLocationName(`GPS ${next.lat.toFixed(6)}, ${next.lng.toFixed(6)}`);
        onUpdateIncident({
          coordinates: next,
          locationName: `GPS ${next.lat.toFixed(6)}, ${next.lng.toFixed(6)}`,
        });

        if (citizenId) {
          try {
            const base = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:5000`;
            await fetch(`${base}/api/citizens/location`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                citizenId,
                latitude: next.lat,
                longitude: next.lng,
              }),
            });
          } catch {}
        }
      },
      (err) => setGpsError(err.message || 'Location permission was denied.'),
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 10000 }
    );
    return () => {
      navigator.geolocation.clearWatch(watchId);
      stopCamera();
    };
  }, [citizenId]);


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(coordinates.lat) || !Number.isFinite(coordinates.lng) ||
        (coordinates.lat === 0 && coordinates.lng === 0)) {
      setGpsError('Waiting for your device GPS. Allow location access before reporting the accident.');
      updateGpsLocation();
      return;
    }
    // The backend generates the unique Accident ID. The current device GPS
    // is the accident spot for this report.
    onUpdateIncident({
      id: incident.id || '',
      incidentId: incident.incidentId || '',
      location: locationName,
      locationName: locationName,
      victims: injuredCount,
      injuredCount: injuredCount,
      unconscious: unconscious,
      hasUnconscious: unconscious,
      heavyBleeding: heavyBleeding,
      hasHeavyBleeding: heavyBleeding,
      sceneSafety: sceneStatus,
      sceneStatus: sceneStatus,
      status: 'reported',
      coordinates,
    });
    onSubmit({
      ...incident,
      id: incident.id || '', incidentId: incident.incidentId || '', location: locationName, locationName,
      victims: injuredCount, injuredCount, unconscious, hasUnconscious: unconscious,
      heavyBleeding, hasHeavyBleeding: heavyBleeding, sceneSafety: sceneStatus, sceneStatus,
      status: 'reported', coordinates
    });
  };

  return (
    <main className="max-w-3xl mx-auto px-4 md:px-10 pt-20 pb-24 md:pb-12">
      {/* Top Title Bar */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={onBack}
          aria-label="Go back"
          className="flex items-center justify-center p-2 rounded-full hover:bg-[#efedf0] text-[#031636] transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-2xl">arrow_back</span>
        </button>
        <h1 className="text-2xl md:text-3xl font-bold text-[#031636] uppercase tracking-tight">
          REPORT AN ACCIDENT
        </h1>
      </div>

      {/* Emergency Warning Banner */}
      <div className="bg-[#ba1a1a] text-white w-full p-4 md:p-5 mb-6 flex items-start gap-4 rounded-xl shadow-md">
        <span className="material-symbols-outlined text-white mt-0.5 icon-fill text-3xl">
          warning
        </span>
        <div>
          <h2 className="text-lg md:text-xl font-bold tracking-wide">EMERGENCY PROTOCOL ACTIVE</h2>
          <p className="text-sm md:text-base opacity-95 mt-1 leading-relaxed">
            If anyone is in immediate danger or unresponsive, call emergency services (112 / 911)
            directly before completing this form.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 flex flex-col items-start w-full">
        {/* Step 1: Location */}
        <section className="w-full bg-white rounded-2xl border border-[#c5c6cf] shadow-xs overflow-hidden flex flex-col">
          <div className="p-4 bg-[#f5f3f6] border-b border-[#c5c6cf] flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#1b1b1e]">Location</h3>
            <span className="bg-[#e0e3e5] text-[#191c1e] px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 uppercase">
              <span className="material-symbols-outlined text-[16px]">my_location</span> LOCATION
              DETECTED
            </span>
          </div>

          <div className="p-0 relative h-52 md:h-64 w-full bg-[#e4e2e5] flex items-center justify-center overflow-hidden">
            <DeviceLocationMap
              latitude={coordinates.lat === 0 ? null : coordinates.lat}
              longitude={coordinates.lng === 0 ? null : coordinates.lng}
            />
            {/* Pulsing incident target overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-10 h-10 bg-[#ba1a1a]/20 rounded-full flex items-center justify-center animate-ping"></div>
              <div className="absolute w-6 h-6 bg-[#ba1a1a] text-white rounded-full flex items-center justify-center shadow-lg border-2 border-white">
                <span className="material-symbols-outlined text-[14px]">location_on</span>
              </div>
            </div>

            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex flex-col justify-end p-4">
              <div className="text-white text-xs font-semibold mb-2 bg-black/50 px-3 py-1 rounded-md backdrop-blur-sm self-start flex items-center gap-1">
                <span className="material-symbols-outlined text-xs text-amber-400">near_me</span>
                {coordinates.lat !== 0 && coordinates.lng !== 0 ? locationName : 'Waiting for device GPS permission...'}
              </div>
              <div className="text-white text-[10px] font-mono bg-black/60 px-2 py-1 rounded-md self-start mb-2">
                LAT {coordinates.lat.toFixed(6)} • LNG {coordinates.lng.toFixed(6)}
              </div>
              {gpsError && <div className="text-[#ffdad6] text-[10px] font-semibold mb-2">{gpsError}</div>}
              <div className="flex gap-3 w-full max-w-md mx-auto">
                <button
                  type="button"
                  onClick={updateGpsLocation}
                  className="flex-1 bg-[#031636] text-white text-xs md:text-sm font-bold h-11 rounded-lg flex items-center justify-center hover:bg-[#1a2b4c] transition-colors shadow-md cursor-pointer"
                >
                  USE THIS LOCATION
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const custom = prompt('Enter location or landmark:', locationName);
                    if (custom) setLocationName(custom);
                  }}
                  className="flex-1 bg-white text-[#031636] border-2 border-[#031636] text-xs md:text-sm font-bold h-11 rounded-lg flex items-center justify-center hover:bg-[#efedf0] transition-colors cursor-pointer"
                >
                  CHANGE
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Step 2: Assessment */}
        <section className="w-full bg-white rounded-2xl border border-[#c5c6cf] shadow-xs overflow-hidden flex flex-col">
          <div className="p-4 bg-[#f5f3f6] border-b border-[#c5c6cf]">
            <h3 className="text-lg font-bold text-[#1b1b1e]">Scene Assessment</h3>
          </div>

          <div className="p-6 space-y-6 flex flex-col w-full">
            {/* Question: Number of victims */}
            <fieldset className="w-full">
              <legend className="text-sm font-bold text-[#1b1b1e] mb-2 uppercase tracking-wide">
                Number of victims
              </legend>
              <div className="grid grid-cols-4 gap-2.5">
                {['1', '2', '3', '4+'].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setInjuredCount(count)}
                    className={`h-12 border-2 rounded-xl flex items-center justify-center text-lg font-bold transition-all cursor-pointer ${
                      injuredCount === count
                        ? 'border-[#031636] bg-[#1a2b4c] text-white shadow-xs'
                        : 'border-[#c5c6cf] text-[#44474e] hover:bg-[#efedf0]'
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </fieldset>

            {/* Question: Unconscious? */}
            <fieldset className="w-full">
              <legend className="text-sm font-bold text-[#1b1b1e] mb-2 uppercase tracking-wide">
                Unconscious?
              </legend>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setUnconscious(true)}
                  className={`h-12 border-2 rounded-xl flex items-center justify-center text-sm font-bold tracking-wider transition-all cursor-pointer ${
                    unconscious
                      ? 'border-[#ba1a1a] bg-[#ffdad6] text-[#93000a] shadow-xs'
                      : 'border-[#c5c6cf] text-[#44474e] hover:bg-[#efedf0]'
                  }`}
                >
                  YES
                </button>
                <button
                  type="button"
                  onClick={() => setUnconscious(false)}
                  className={`h-12 border-2 rounded-xl flex items-center justify-center text-sm font-bold tracking-wider transition-all cursor-pointer ${
                    !unconscious
                      ? 'border-[#031636] bg-[#1a2b4c] text-white shadow-xs'
                      : 'border-[#c5c6cf] text-[#44474e] hover:bg-[#efedf0]'
                  }`}
                >
                  NO
                </button>
              </div>
            </fieldset>

            {/* Question: Heavy bleeding? */}
            <fieldset className="w-full">
              <legend className="text-sm font-bold text-[#1b1b1e] mb-2 uppercase tracking-wide">
                Heavy bleeding?
              </legend>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setHeavyBleeding(true)}
                  className={`h-12 border-2 rounded-xl flex items-center justify-center text-sm font-bold tracking-wider transition-all cursor-pointer ${
                    heavyBleeding
                      ? 'border-[#ba1a1a] bg-[#ffdad6] text-[#93000a] shadow-xs'
                      : 'border-[#c5c6cf] text-[#44474e] hover:bg-[#efedf0]'
                  }`}
                >
                  YES
                </button>
                <button
                  type="button"
                  onClick={() => setHeavyBleeding(false)}
                  className={`h-12 border-2 rounded-xl flex items-center justify-center text-sm font-bold tracking-wider transition-all cursor-pointer ${
                    !heavyBleeding
                      ? 'border-[#031636] bg-[#1a2b4c] text-white shadow-xs'
                      : 'border-[#c5c6cf] text-[#44474e] hover:bg-[#efedf0]'
                  }`}
                >
                  NO
                </button>
              </div>
            </fieldset>

            {/* Question: Scene safety */}
            <fieldset className="w-full">
              <legend className="text-sm font-bold text-[#1b1b1e] mb-2 uppercase tracking-wide">
                Scene safety
              </legend>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { key: 'safe', label: 'SAFE', color: 'primary' },
                  { key: 'traffic', label: 'TRAFFIC', color: 'error' },
                  { key: 'fire', label: 'FIRE', color: 'error' },
                  { key: 'hazmat', label: 'HAZMAT', color: 'error' },
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setSceneStatus(item.key)}
                    className={`h-12 px-2 border-2 rounded-xl flex items-center justify-center text-sm font-bold tracking-wider transition-all cursor-pointer ${
                      sceneStatus === item.key
                        ? item.color === 'error'
                          ? 'border-[#ba1a1a] bg-[#ffdad6] text-[#93000a]'
                          : 'border-[#031636] bg-[#1a2b4c] text-white'
                        : 'border-[#c5c6cf] text-[#44474e] hover:bg-[#efedf0]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
        </section>

        {/* Camera capture - opens the device camera directly */}
        <section className="w-full bg-white rounded-2xl border border-[#c5c6cf] shadow-xs overflow-hidden">
          <div className="p-4 bg-[#f5f3f6] border-b border-[#c5c6cf] flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#1b1b1e]">Accident Photo</h3>
            {!capturedPhoto && (
              <button type="button" onClick={openCamera} className="bg-[#031636] text-white text-xs font-bold px-4 py-2 rounded-lg cursor-pointer">
                TAKE PICTURE
              </button>
            )}
          </div>
          {cameraOpen && (
            <div className="p-4 bg-black">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                onLoadedMetadata={async () => {
                  try { await videoRef.current?.play(); } catch {}
                  if (!autoCaptureTimerRef.current) {
                    autoCaptureTimerRef.current = window.setTimeout(capturePhoto, 1400);
                  }
                }}
                className="w-full max-h-72 object-contain rounded-lg"
              />

            </div>
          )}
          {capturedPhoto && <img src={capturedPhoto} alt="Captured accident" className="w-full max-h-72 object-contain bg-black" />}
        </section>

        {/* Final Submit Button */}
        <div className="w-full pt-2 flex justify-center">
          <button
            type="submit"
            className="w-full md:w-auto md:min-w-[340px] h-16 bg-[#ba1a1a] text-white text-lg md:text-xl font-bold rounded-2xl flex items-center justify-center gap-3 shadow-lg hover:bg-[#93000a] active:scale-95 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-3xl icon-fill">emergency</span>
            <span>REPORT ACCIDENT</span>
          </button>
        </div>
      </form>
    </main>
  );
};

