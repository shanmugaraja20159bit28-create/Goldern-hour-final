import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface Props {
  latitude: number | null;
  longitude: number | null;
}

export const DeviceLocationMap: React.FC<Props> = ({ latitude, longitude }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (!ref.current || mapRef.current) return;
    mapRef.current = L.map(ref.current, {
      zoomControl: true,
      attributionControl: true,
    }).setView([20.5937, 78.9629], 5);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors',
    }).addTo(mapRef.current);

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const valid = Number.isFinite(latitude) && Number.isFinite(longitude) &&
      latitude !== null && longitude !== null &&
      !(latitude === 0 && longitude === 0);

    if (!valid) {
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      return;
    }

    if (!markerRef.current) {
      markerRef.current = L.marker([latitude as number, longitude as number])
        .addTo(map)
        .bindPopup(`<b>Citizen accident location</b><br/>LAT ${latitude!.toFixed(6)}<br/>LNG ${longitude!.toFixed(6)}`)
        .openPopup();
    } else {
      markerRef.current.setLatLng([latitude as number, longitude as number]);
      markerRef.current.setPopupContent(`<b>Citizen accident location</b><br/>LAT ${latitude!.toFixed(6)}<br/>LNG ${longitude!.toFixed(6)}`);
    }

    map.setView([latitude as number, longitude as number], 16);
  }, [latitude, longitude]);

  return <div ref={ref} className="absolute inset-0 z-0" />;
};
