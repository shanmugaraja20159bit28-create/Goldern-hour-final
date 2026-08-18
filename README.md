# SafeStep - Final Test Build

This build keeps the supplied SafeStep visual design and wires the emergency flow to MongoDB Atlas + Socket.IO.

## Run
1. Create `.env` in the project root (same folder as `package.json`):
```
MONGODB_URI=YOUR_MONGODB_ATLAS_CONNECTION_STRING
PORT=5000
CLIENT_ORIGIN=*
ALERT_RADIUS_KM=5
CLEAR_INCIDENTS_ON_START=true
VITE_API_URL=http://YOUR_SERVER_IP:5000
```
2. `npm install`
3. `npm run dev:all`
4. Open `http://localhost:3000` on the server laptop.
5. From another laptop on the same Wi-Fi open `http://SERVER_LAN_IP:3000`.

## Exact test
- Open the site: choose Citizen or Responder every time.
- First time for a phone: enter the phone and create a 6-digit PIN. Next visits ask only for the PIN.
- Responder is OFF DUTY by default. Turn ON DUTY.
- Click the existing `UPDATE LOCATION` control in the responder map and enter test latitude/longitude.
- Citizen opens Report Accident, allows device location, and the page prints LAT/LNG. That GPS location is the accident spot.
- Citizen submits. Backend calculates Haversine distance to all ON-DUTY responders with a manually stored location.
- `distance <= ALERT_RADIUS_KM` sends one Socket.IO alert + sound to the nearest responder. `distance > ALERT_RADIUS_KM` sends no alert. OFF-DUTY responders never receive alerts.
- Responder manually progresses the existing status controls: Accept → Start Responding → Arrived → Hospital Arrival → Complete.
- Citizen receives the status changes in real time.
- Old incident documents are deleted when the server starts while `CLEAR_INCIDENTS_ON_START=true`; user accounts are not deleted.

## Notes
- The real map uses OpenStreetMap tiles and OSRM road routing, so an internet connection is required for map tiles/routes.
- Camera capture uses the browser camera permission and opens only when `TAKE PICTURE` is clicked.
- `CLIENT_ORIGIN=*` is for local testing. Restrict it to the deployed HTTPS origin in production.
- Never commit `.env` or share the MongoDB password.

## Final run

Create `.env` beside `package.json` using `.env.example`.

Install:
`npm install`

Start frontend + backend:
`npm run dev:all`

Clear old incident records manually:
`npm run clear:incidents`

Do not run `npm audit fix --force` for this project during the demo; it can upgrade Vite across major versions and break the known-good dependency set.

## Device GPS and Camera requirements

- Citizen location is taken from the device/browser Geolocation API continuously while the report screen is open. The latest non-zero latitude/longitude becomes the accident spot.
- Citizen GPS coordinates are shown in the existing Location panel and on the real Leaflet/OpenStreetMap map.
- Responder coordinates are never defaulted to 0 and are cleared on responder login. They appear only after the responder uses the existing `UPDATE LOCATION` button and enters latitude/longitude.
- The responder map polls the saved manual location so the marker updates without a page refresh.
- Browser camera and GPS permissions require a secure context (HTTPS) on another laptop/phone. `http://localhost:3000` is allowed for local testing, but `http://192.168.x.x:3000` is not a reliable secure context for camera/GPS. For the two-device test, serve the frontend over HTTPS or use a trusted HTTPS deployment.
