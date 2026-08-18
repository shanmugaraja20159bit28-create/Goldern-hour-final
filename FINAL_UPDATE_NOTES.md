# SafeStep — Final Functional Update Notes

## UI preservation
The existing SafeStep visual structure is preserved. No dashboard redesign, no new dashboard layout, and no replacement of the responder map/card styling was introduced. Functional controls that were explicitly requested (manual responder location, status actions, GPS/camera behavior) are wired into the existing UI.

## Requested updates implemented

1. OFF DUTY
   - Responder starts OFF DUTY after login.
   - OFF DUTY responders receive no Socket.IO incident alerts and no alert sound.
   - Duty state is persisted in MongoDB.

2. ON DUTY + manual responder test location
   - The existing UPDATE LOCATION control is visible only while ON DUTY.
   - It accepts latitude and longitude manually.
   - The coordinates are saved to MongoDB.
   - The responder map polls the saved coordinates, so the marker moves without automatic GPS tracking.
   - This is intended for radius testing.

3. Citizen device GPS
   - Citizen report screen requests browser GPS permission.
   - Device latitude/longitude are shown in the existing location panel.
   - GPS is watched while the report is being prepared.
   - The latest coordinates are saved to the Citizen record.
   - On submission, the latest GPS coordinate is stored as the accident spot.

4. Nearby responder algorithm
   - Backend uses Haversine distance.
   - Only ON DUTY responders with stored coordinates are considered.
   - Nearest responder is selected.
   - Default radius is 5 km (`ALERT_RADIUS_KM=5`).
   - Inside/equal to 5 km: one alert.
   - Outside 5 km: no alert.
   - OFF DUTY: no alert.

5. Real map / Rapido-like tracking
   - Leaflet + OpenStreetMap is used for the actual map.
   - Accident coordinates are the red accident marker.
   - Responder coordinates are the responder marker.
   - After assignment, the map polls responder location.
   - OSRM is used to draw a real road route between responder and accident spot.

6. Old incident cleanup
   - `CLEAR_INCIDENTS_ON_START=true` clears old incident documents whenever the backend starts.
   - Citizen/Responder account documents are not deleted.
   - Manual cleanup command: `npm run clear:incidents`.

7. Repeated/old alerts
   - Accepting an incident disables the alert.
   - Declining an incident disables the alert and marks the alert as responded.
   - The same incident is not re-emitted as a new alert from stale frontend state.
   - Alert sound is tied to a new unresponded alert only.

8. Manual responder lifecycle
   - ACCEPT & RESPOND
   - START RESPONDING
   - I HAVE ARRIVED
   - CONFIRM HOSPITAL ARRIVAL
   - COMPLETE INCIDENT
   - No automatic status progression.

9. Camera
   - TAKE PICTURE opens the device camera.
   - The camera captures one frame automatically once the stream is ready.
   - No file upload UI is introduced.
   - Camera permission is requested only when TAKE PICTURE is clicked.

10. Login/session
   - Every website entry begins with Citizen/Responder role selection.
   - First registration creates the 6-digit PIN.
   - Returning account requires PIN only.
   - Logout ends the current session; the saved PIN/account remains.

## Two-laptop test
Laptop 1 runs the Node backend + Vite frontend.

Laptop 2 opens the Network URL shown by Vite, e.g. `http://192.168.1.2:3000`.

Both laptops must be on the same Wi-Fi.

## Environment
Set `.env` in the project root:

MONGODB_URI=YOUR_MONGODB_ATLAS_CONNECTION_STRING
PORT=5000
CLIENT_ORIGIN=*
ALERT_RADIUS_KM=5
CLEAR_INCIDENTS_ON_START=true
VITE_API_URL=http://YOUR_SERVER_LAN_IP:5000


FINAL LOGIN + TESTING UPDATE
============================
1. First-time Citizen/Responder account creation:
   Name + Mobile Number + PIN + Confirm PIN -> CREATE ACCOUNT.
2. Returning account:
   Role selection -> PIN only -> LOGIN WITH PIN.
3. Account is stored in MongoDB; PIN is stored as a one-way scrypt hash.
4. Browser keeps the account ID locally so the returning PIN-only login knows which account to authenticate.
5. Logout clears only the session, not the account.
6. Citizen device GPS is continuously watched while logged in and synced to MongoDB; the latest GPS coordinates are the accident spot at report time.
7. Responder is OFF DUTY by default. OFF DUTY responders receive no incident alerts.
8. ON DUTY reveals the existing UPDATE LOCATION button. It asks for manual latitude and longitude and stores them in MongoDB.
9. Haversine nearest-responder algorithm is enforced server-side. Default radius is 5 km. Outside radius = no alert.
10. One incident alert is emitted once to the selected ON-DUTY responder. Accept/Decline disables the alert; stale incidents are not eligible for re-alert.
11. Server startup can clear all old incidents with CLEAR_INCIDENTS_ON_START=true. Accounts are preserved.
12. `npm run clear:incidents` manually clears incident documents without deleting accounts.
13. Responder statuses remain manual: Accept -> On the Way -> Arrived -> Hospital Reached -> Completed.
14. Leaflet + OpenStreetMap is used for the real map; OSRM is used for the road route.
15. Existing UI/layout is preserved; only the requested login fields and functional wiring were changed.
