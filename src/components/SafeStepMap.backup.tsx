import React, { useEffect, useRef, useState } from 'react';
import { IncidentState, IncidentStatus, ScreenId } from '../types';
import { setOptions, importLibrary } from '@googlemaps/js-api-loader';

interface SafeStepMapProps {
  incident: IncidentState;
  currentStatus: IncidentStatus;
  heightClass?: string;
  compact?: boolean;
  onNavigate?: (screen: ScreenId) => void;
  onStatusChange?: (status: IncidentStatus) => void;
  responderId?: string;
}

const statusText: Record<string, string> = {
  reported: 'ALERT ACTIVE',
  alert_sent: 'ALERT ACTIVE',
  accepted: 'RESPONSE ACCEPTED',
  responder_accepted: 'RESPONSE ACCEPTED',
  en_route: 'ON THE WAY',
  responder_en_route: 'ON THE WAY',
  arrived: 'ARRIVED AT SCENE',
  responder_arrived: 'ARRIVED AT SCENE',
  hospital_arrived: 'HOSPITAL ARRIVED',
  completed: 'COMPLETED',
};

export const SafeStepMap: React.FC<SafeStepMapProps> = ({
  incident,
  currentStatus,
  heightClass = 'min-h-[360px] md:min-h-[440px]',
  compact,
  onNavigate,
  onStatusChange,
  responderId,
}) => {
  const mapRef = useRef<HTMLDivElement | null>(null);

  const mapObj = useRef<google.maps.Map | null>(null);
  const accidentMarker = useRef<google.maps.Marker | null>(null);
  const responderMarker = useRef<google.maps.Marker | null>(null);
  const directionsService = useRef<google.maps.DirectionsService | null>(null);
  const directionsRenderer = useRef<google.maps.DirectionsRenderer | null>(null);

  const [mapReady, setMapReady] = useState(false);

  const [responderPos, setResponderPos] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  // ------------------------------------------------------------
  // INITIALIZE GOOGLE MAP
  // ------------------------------------------------------------
  useEffect(() => {
    let cancelled = false;

    const initializeMap = async () => {
      if (!mapRef.current || mapObj.current) return;

      const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

      if (!apiKey) {
        console.error(
          'VITE_GOOGLE_MAPS_API_KEY is missing from .env'
        );
        return;
      }

      try {
        setOptions({
          key: apiKey,
          v: 'weekly',
        });

        const { Map } = (await importLibrary(
          'maps'
        )) as google.maps.MapsLibrary;

        if (cancelled || !mapRef.current) return;

        const accidentLat = Number(incident.coordinates?.lat);
        const accidentLng = Number(incident.coordinates?.lng);

        const validIncident =
          Number.isFinite(accidentLat) &&
          Number.isFinite(accidentLng) &&
          !(accidentLat === 0 && accidentLng === 0);

        const center = validIncident
          ? {
              lat: accidentLat,
              lng: accidentLng,
            }
          : {
              lat: 20.5937,
              lng: 78.9629,
            };

        mapObj.current = new Map(mapRef.current, {
          center,
          zoom: validIncident ? 15 : 5,

          zoomControl: true,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,

          gestureHandling: 'greedy',
        });

        directionsService.current =
          new google.maps.DirectionsService();

        directionsRenderer.current =
          new google.maps.DirectionsRenderer({
            suppressMarkers: true,
            preserveViewport: true,

            polylineOptions: {
              strokeColor: '#031636',
              strokeOpacity: 0.95,
              strokeWeight: 6,
            },
          });

        directionsRenderer.current.setMap(mapObj.current);

        setMapReady(true);
      } catch (error) {
        console.error(
          'Google Maps initialization failed:',
          error
        );
      }
    };

    initializeMap();

    return () => {
      cancelled = true;

      if (accidentMarker.current) {
        accidentMarker.current.setMap(null);
        accidentMarker.current = null;
      }

      if (responderMarker.current) {
        responderMarker.current.setMap(null);
        responderMarker.current = null;
      }

      if (directionsRenderer.current) {
        directionsRenderer.current.setMap(null);
        directionsRenderer.current = null;
      }

      directionsService.current = null;
      mapObj.current = null;
    };
  }, []);

  // ------------------------------------------------------------
  // ACCIDENT / CITIZEN MARKER
  // ------------------------------------------------------------
  useEffect(() => {
    const map = mapObj.current;

    if (!map || !mapReady) return;

    const lat = Number(incident.coordinates?.lat);
    const lng = Number(incident.coordinates?.lng);

    const valid =
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      !(lat === 0 && lng === 0);

    if (!valid) {
      if (accidentMarker.current) {
        accidentMarker.current.setMap(null);
        accidentMarker.current = null;
      }

      return;
    }

    const position = {
      lat,
      lng,
    };

    if (!accidentMarker.current) {
      accidentMarker.current = new google.maps.Marker({
        position,
        map,
        title: 'Citizen Accident Location',

        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 11,
          fillColor: '#ba1a1a',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 4,
        },
      });

      const infoWindow = new google.maps.InfoWindow({
        content: `
          <div style="
            padding:8px;
            min-width:180px;
            font-family:Arial,sans-serif;
          ">
            <strong style="color:#ba1a1a;">
              Citizen / Accident
            </strong>
            <br/>
            <span>
              LAT: ${lat.toFixed(6)}
            </span>
            <br/>
            <span>
              LNG: ${lng.toFixed(6)}
            </span>
          </div>
        `,
      });

      accidentMarker.current.addListener('click', () => {
        infoWindow.open({
          map,
          anchor: accidentMarker.current!,
        });
      });
    } else {
      accidentMarker.current.setPosition(position);
      accidentMarker.current.setMap(map);
    }

    // Only center when there is no responder yet.
    if (!responderPos) {
      map.setCenter(position);
      map.setZoom(15);
    }
  }, [
    mapReady,
    incident.coordinates?.lat,
    incident.coordinates?.lng,
    incident.accidentId,
    incident.id,
    responderPos,
  ]);

  // ------------------------------------------------------------
  // GET RESPONDER LOCATION
  // ------------------------------------------------------------
  useEffect(() => {
    const id =
      responderId || incident.assignedResponder?.id;

    if (!id) {
      setResponderPos(null);
      return;
    }

    let cancelled = false;

    const loadResponderLocation = async () => {
      try {
        const base =
          import.meta.env.VITE_API_URL ||
          `http://${window.location.hostname}:5000`;

        const res = await fetch(
          `${base}/api/responders/${id}/location`
        );

        if (!res.ok) {
          if (!cancelled) {
            setResponderPos(null);
          }

          return;
        }

        const data = await res.json();

        const lat = Number(data.latitude);
        const lng = Number(data.longitude);

        const valid =
          Number.isFinite(lat) &&
          Number.isFinite(lng) &&
          !(lat === 0 && lng === 0);

        if (!cancelled && valid) {
          setResponderPos({
            lat,
            lng,
          });
        } else if (!cancelled) {
          setResponderPos(null);
        }
      } catch (error) {
        console.error(
          'Unable to get responder location:',
          error
        );
      }
    };

    loadResponderLocation();

    // Keep existing live polling behaviour.
    const timer = window.setInterval(
      loadResponderLocation,
      1500
    );

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [
    responderId,
    incident.assignedResponder?.id,
  ]);

  // ------------------------------------------------------------
  // RESPONDER MARKER
  // ------------------------------------------------------------
  useEffect(() => {
    const map = mapObj.current;

    if (!map || !mapReady || !responderPos) {
      return;
    }

    const position = {
      lat: responderPos.lat,
      lng: responderPos.lng,
    };

    if (!responderMarker.current) {
      responderMarker.current =
        new google.maps.Marker({
          position,
          map,
          title: 'Responder',

          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 13,
            fillColor: '#031636',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 4,
          },
        });

      const infoWindow = new google.maps.InfoWindow({
        content: `
          <div style="
            padding:8px;
            font-family:Arial,sans-serif;
          ">
            <strong style="color:#031636;">
              Responder
            </strong>
            <br/>
            LAT: ${responderPos.lat.toFixed(6)}
            <br/>
            LNG: ${responderPos.lng.toFixed(6)}
          </div>
        `,
      });

      responderMarker.current.addListener(
        'click',
        () => {
          infoWindow.open({
            map,
            anchor: responderMarker.current!,
          });
        }
      );
    } else {
      responderMarker.current.setPosition(
        position
      );

      responderMarker.current.setMap(map);
    }
  }, [mapReady, responderPos]);

  // ------------------------------------------------------------
  // REAL ROAD-FOLLOWING ROUTE
  // ------------------------------------------------------------
  useEffect(() => {
    const map = mapObj.current;

    if (
      !map ||
      !mapReady ||
      !responderPos ||
      !directionsService.current ||
      !directionsRenderer.current
    ) {
      return;
    }

    const accidentLat = Number(
      incident.coordinates?.lat
    );

    const accidentLng = Number(
      incident.coordinates?.lng
    );

    const validAccident =
      Number.isFinite(accidentLat) &&
      Number.isFinite(accidentLng) &&
      !(accidentLat === 0 && accidentLng === 0);

    if (!validAccident) return;

    const origin = {
      lat: responderPos.lat,
      lng: responderPos.lng,
    };

    const destination = {
      lat: accidentLat,
      lng: accidentLng,
    };

    directionsService.current.route(
      {
        origin,
        destination,

        travelMode:
          google.maps.TravelMode.DRIVING,

        provideRouteAlternatives: false,

        drivingOptions: {
          departureTime: new Date(),
        },
      },
      (result, status) => {
        if (
          status ===
            google.maps.DirectionsStatus.OK &&
          result &&
          directionsRenderer.current
        ) {
          directionsRenderer.current.setDirections(
            result
          );

          // Fit both responder and accident into view.
          const bounds =
            new google.maps.LatLngBounds();

          bounds.extend(origin);
          bounds.extend(destination);

          map.fitBounds(bounds, {
            top: 100,
            bottom: 150,
            left: 60,
            right: 60,
          });

          // Prevent excessive zoom when locations
          // are very close to each other.
          const currentZoom =
            map.getZoom() || 15;

          if (currentZoom > 17) {
            map.setZoom(17);
          }
        } else {
          console.warn(
            'Google Maps route failed:',
            status
          );
        }
      }
    );
  }, [
    mapReady,
    responderPos,
    incident.coordinates?.lat,
    incident.coordinates?.lng,
  ]);

  // ------------------------------------------------------------
  // UI
  // ------------------------------------------------------------
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-[#c5c6cf] bg-[#e4e2e5] shadow-md flex flex-col ${heightClass}`}
    >
      <div className="absolute top-3 left-3 right-3 z-[500] flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-[#c5c6cf] shadow-md flex items-center gap-2 pointer-events-auto">
          <span className="w-2.5 h-2.5 rounded-full bg-[#ba1a1a] animate-ping"></span>

          <span className="text-xs font-bold text-[#031636] uppercase tracking-wider">
            SAFESTEP LIVE GPS RADAR
          </span>

          <span className="text-[#c5c6cf]">
            •
          </span>

          <span className="text-[11px] font-semibold text-[#44474e] truncate max-w-[140px] sm:max-w-[200px]">
            {incident.locationName}
          </span>
        </div>

        {onNavigate && (
          <button
            type="button"
            onClick={() =>
              onNavigate('golden_hour')
            }
            className="pointer-events-auto bg-[#ba1a1a] hover:bg-[#93000a] text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-md transition-all flex items-center gap-1 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">
              healing
            </span>

            <span>Triage</span>
          </button>
        )}
      </div>

      <div
        ref={mapRef}
        className="absolute inset-0 z-0"
      />

      <div className="mt-auto z-[500] bg-white/95 backdrop-blur-md border-t border-[#c5c6cf] p-3 md:p-4 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${
                currentStatus === 'completed'
                  ? 'bg-[#16a34a]'
                  : currentStatus === 'en_route' ||
                    currentStatus ===
                      'responder_en_route'
                  ? 'bg-[#031636]'
                  : 'bg-[#75777f]'
              }`}
            >
              <span className="material-symbols-outlined text-xl">
                {currentStatus === 'completed'
                  ? 'verified'
                  : currentStatus === 'en_route' ||
                    currentStatus ===
                      'responder_en_route'
                  ? 'directions_car'
                  : 'radar'}
              </span>
            </div>

            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#031636]">
                {statusText[currentStatus] ||
                  'ALERT ACTIVE'}
              </span>

              <p className="text-xs md:text-sm text-[#44474e] font-semibold mt-0.5">
                Accident:{' '}
                {Number(
                  incident.coordinates?.lat
                ).toFixed(6)}
                ,{' '}
                {Number(
                  incident.coordinates?.lng
                ).toFixed(6)}

                {responderPos
                  ? ` • Responder: ${responderPos.lat.toFixed(
                      6
                    )}, ${responderPos.lng.toFixed(
                      6
                    )}`
                  : ''}
              </p>
            </div>
          </div>

          <div className="text-right flex-shrink-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#44474e] block">
              {currentStatus === 'completed'
                ? 'STATUS'
                : 'LIVE'}
            </span>

            <span className="text-xl md:text-2xl font-extrabold text-[#031636]">
              {currentStatus === 'completed'
                ? 'Completed'
                : responderPos
                ? 'GPS Tracking'
                : 'Waiting'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};