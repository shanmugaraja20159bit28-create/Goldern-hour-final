require('dotenv').config();
const express = require('express');
const crypto = require('crypto');
const http = require('http');
const cors = require('cors');
const mongoose = require('mongoose');
const { Server } = require('socket.io');

const PORT = Number(process.env.PORT || 5000);
const MONGODB_URI = process.env.MONGODB_URI;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || '*';
const ALERT_RADIUS_KM = Number(process.env.ALERT_RADIUS_KM || 5);
const CLEAR_INCIDENTS_ON_START = String(process.env.CLEAR_INCIDENTS_ON_START || 'true').toLowerCase() === 'true';

if (!MONGODB_URI) {
  console.error('MONGODB_URI is missing from .env');
  process.exit(1);
}

const app = express();
const httpServer = http.createServer(app);
app.use(cors({ origin: CLIENT_ORIGIN === '*' ? true : CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: '2mb' }));

const io = new Server(httpServer, {
  cors: { origin: CLIENT_ORIGIN === '*' ? true : CLIENT_ORIGIN, methods: ['GET','POST','DELETE'] },
});

function hashPin(pin) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(pin), salt, 64).toString('hex');
  return `${salt}:${hash}`;
}
function verifyPin(pin, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, hashHex] = stored.split(':');
  const derived = crypto.scryptSync(String(pin), salt, 64);
  const expected = Buffer.from(hashHex, 'hex');
  return expected.length === derived.length && crypto.timingSafeEqual(derived, expected);
}

const userSchema = new mongoose.Schema({
  role: { type: String, enum: ['citizen','responder'], required: true },
  phone: { type: String, required: true },
  name: { type: String, default: '' },
  unitNumber: { type: String, default: '284' },
  dutyStatus: { type: String, enum: ['on_duty','off_duty'], default: 'off_duty' },
  latitude: Number,
  longitude: Number,
  pinHash: { type: String, default: '' },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });
userSchema.index({ role: 1, phone: 1 }, { unique: true });
const User = mongoose.model('User', userSchema);

const incidentSchema = new mongoose.Schema({
  accidentId: { type: String, required: true, unique: true },
  citizenId: { type: String, required: true },
  citizenPhone: String,
  citizenName: String,
  emergencyType: { type: String, default: 'Road Accident' },
  locationName: String,
  latitude: Number,
  longitude: Number,
  injuredCount: String,
  hasUnconscious: Boolean,
  hasHeavyBleeding: Boolean,
  sceneStatus: String,
  status: { type: String, default: 'reported' },
  assignedResponderId: String,
  assignedResponderName: String,
  assignedResponderPhone: String,
  assignedResponderUnit: String,
  responderDistanceKm: Number,
  alertSent: { type: Boolean, default: false },
  alertResponded: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});
const Incident = mongoose.model('Incident', incidentSchema);

const responderSockets = new Map(); // responderId -> socket.id

function roomCitizen(id) { return `citizen:${id}`; }
function roomResponder(id) { return `responder:${id}`; }

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const rad = d => d * Math.PI / 180;
  const dLat = rad(lat2-lat1);
  const dLon = rad(lon2-lon1);
  const a = Math.sin(dLat/2)**2 +
    Math.cos(rad(lat1))*Math.cos(rad(lat2))*Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

function incidentPayload(doc) {
  return {
    id: doc.accidentId,
    accidentId: doc.accidentId,
    timestamp: new Date(doc.createdAt).toISOString(),
    locationName: doc.locationName || 'Accident Location',
    location: doc.locationName || 'Accident Location',
    coordinates: { lat: doc.latitude, lng: doc.longitude },
    injuredCount: doc.injuredCount || '1',
    victims: doc.injuredCount || '1',
    hasUnconscious: !!doc.hasUnconscious,
    unconscious: !!doc.hasUnconscious,
    hasHeavyBleeding: !!doc.hasHeavyBleeding,
    heavyBleeding: !!doc.hasHeavyBleeding,
    sceneStatus: doc.sceneStatus || 'traffic',
    sceneSafety: doc.sceneStatus || 'traffic',
    priority: 'High',
    status: doc.status,
    alertSent: !!doc.alertSent,
    alertResponded: !!doc.alertResponded,
    assignedResponder: doc.assignedResponderId ? {
      id: doc.assignedResponderId,
      unitNumber: doc.assignedResponderUnit || '284',
      name: doc.assignedResponderName || 'Responder',
      phone: doc.assignedResponderPhone || '',
      distance: `${(doc.responderDistanceKm || 0).toFixed(2)} km`,
      etaMinutes: Math.max(1, Math.round((doc.responderDistanceKm || 0) * 3))
    } : undefined
  };
}

io.on('connection', socket => {
  socket.on('register_citizen', ({ citizenId }) => {
    if (citizenId) socket.join(roomCitizen(citizenId));
  });
  socket.on('register_responder', ({ responderId }) => {
    if (responderId) {
      socket.join(roomResponder(responderId));
      responderSockets.set(String(responderId), socket.id);
    }
  });
  socket.on('set_duty_status', async ({ responderId, status }) => {
    if (!responderId) return;
    await User.findByIdAndUpdate(responderId, { dutyStatus: status, updatedAt: new Date() });
  });
  socket.on('disconnect', () => {
    for (const [id, sid] of responderSockets) if (sid === socket.id) responderSockets.delete(id);
  });
});

app.get('/api/health', (_req,res) => res.json({ ok:true, radiusKm: ALERT_RADIUS_KM }));

app.post('/api/auth/register', async (req,res) => {
  try {
    const { role, name, phone, pin } = req.body;
    const cleanPhone = String(phone || '').replace(/\D/g, '');
    if (!['citizen','responder'].includes(role)) return res.status(400).json({error:'Invalid role'});
    if (!String(name || '').trim()) return res.status(400).json({error:'Name is required'});
    if (cleanPhone.length !== 10) return res.status(400).json({error:'Enter a valid 10-digit mobile number'});
    if (!/^\d{6}$/.test(String(pin || ''))) return res.status(400).json({error:'PIN must be exactly 6 digits'});

    let user = await User.findOne({role, phone: cleanPhone});
    if (user && user.pinHash) return res.status(409).json({error:'An account already exists for this mobile number. Please use PIN login.'});

    const update = {
      role,
      phone: cleanPhone,
      name: String(name).trim(),
      pinHash: hashPin(pin),
      updatedAt: new Date()
    };
    if (user) {
      user = await User.findByIdAndUpdate(user._id, {$set:update}, {new:true});
    } else {
      user = await User.create(update);
    }

    res.json({
      ok:true,
      user:{
        id:String(user._id), role:user.role, name:user.name, phone:user.phone,
        unitNumber:user.unitNumber, dutyStatus:user.dutyStatus
      }
    });
  } catch(e) {
    res.status(500).json({error:e.message});
  }
});

app.post('/api/auth/login-pin', async (req,res) => {
  try {
    const { role, userId, pin } = req.body;
    if (!['citizen','responder'].includes(role) || !userId || !/^\d{6}$/.test(String(pin || ''))) {
      return res.status(400).json({error:'Valid role, account and 6-digit PIN are required'});
    }
    const user = await User.findOne({_id:userId, role});
    if (!user || !verifyPin(pin, user.pinHash)) return res.status(401).json({error:'Incorrect PIN'});
    if (role === 'responder') {
      // Every fresh login starts with no responder coordinates.
      // The responder must enter latitude/longitude using UPDATE LOCATION.
      user.latitude = undefined;
      user.longitude = undefined;
      user.dutyStatus = 'off_duty';
      user.updatedAt = new Date();
      await user.save();
    }
    res.json({
      ok:true,
      user:{
        id:String(user._id), role:user.role, name:user.name, phone:user.phone,
        unitNumber:user.unitNumber, dutyStatus:user.dutyStatus
      }
    });
  } catch(e) {
    res.status(500).json({error:e.message});
  }
});

app.post('/api/users/upsert', async (req,res) => {
  try {
    const { role, phone, name } = req.body;
    if (!role || !phone) return res.status(400).json({ error:'role and phone are required' });
    const user = await User.findOneAndUpdate(
      { role, phone },
      { $set: { name: name || (role === 'responder' ? 'Safe Responder' : 'Citizen'), updatedAt: new Date() } },
      { upsert:true, new:true, setDefaultsOnInsert:true }
    );
    res.json({ user: { id:String(user._id), role:user.role, phone:user.phone, name:user.name, unitNumber:user.unitNumber, dutyStatus:user.dutyStatus }});
  } catch(e) { res.status(500).json({ error:e.message }); }
});

app.post('/api/responders/duty', async (req,res) => {
  try {
    const { responderId, onDuty } = req.body;
    const status = onDuty ? 'on_duty' : 'off_duty';
    const user = await User.findOneAndUpdate({_id: responderId, role:'responder'}, {$set:{dutyStatus:status, updatedAt:new Date()}},{new:true});
    if (!user) return res.status(404).json({error:'Responder not found'});
    res.json({ ok:true, dutyStatus:user.dutyStatus });
  } catch(e) { res.status(500).json({error:e.message}); }
});

app.post('/api/responders/location', async (req,res) => {
  try {
    const { responderId, latitude, longitude } = req.body;
    if (!responderId || !Number.isFinite(Number(latitude)) || !Number.isFinite(Number(longitude)))
      return res.status(400).json({error:'Valid responderId, latitude and longitude are required'});
    const user = await User.findOneAndUpdate(
      {_id: responderId, role:'responder'},
      {$set:{latitude:Number(latitude), longitude:Number(longitude), updatedAt:new Date()}},
      {new:true}
    );
    if (!user) return res.status(404).json({error:'Responder not found'});
    io.to(roomResponder(String(responderId))).emit('responder_location_updated', {
      responderId: String(responderId),
      latitude: user.latitude,
      longitude: user.longitude,
      updatedAt: user.updatedAt
    });
    io.emit('responder_location_updated', {
      responderId: String(responderId),
      latitude: user.latitude,
      longitude: user.longitude,
      updatedAt: user.updatedAt
    });
    res.json({ok:true, latitude:user.latitude, longitude:user.longitude});
  } catch(e) { res.status(500).json({error:e.message}); }
});

app.post('/api/citizens/location', async (req,res) => {
  try {
    const { citizenId, latitude, longitude } = req.body;
    if (!citizenId || !Number.isFinite(Number(latitude)) || !Number.isFinite(Number(longitude)) ||
        Number(latitude) < -90 || Number(latitude) > 90 || Number(longitude) < -180 || Number(longitude) > 180 ||
        (Number(latitude) === 0 && Number(longitude) === 0)) {
      return res.status(400).json({ error: 'Valid non-zero citizen GPS latitude and longitude are required' });
    }
    const user = await User.findOneAndUpdate(
      { _id: citizenId, role: 'citizen' },
      { $set: { latitude: Number(latitude), longitude: Number(longitude), updatedAt: new Date() } },
      { new: true }
    );
    if (!user) return res.status(404).json({ error: 'Citizen not found' });

    io.to(roomCitizen(String(citizenId))).emit('citizen_location_updated', {
      citizenId: String(citizenId),
      latitude: user.latitude,
      longitude: user.longitude,
      updatedAt: user.updatedAt
    });

    io.emit('citizen_location_updated', {
      citizenId: String(citizenId),
      latitude: user.latitude,
      longitude: user.longitude,
      updatedAt: user.updatedAt
    });

    res.json({
      ok: true,
      citizenId: String(citizenId),
      latitude: user.latitude,
      longitude: user.longitude,
      updatedAt: user.updatedAt
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/responders/:id/location', async (req,res) => {
  const u = await User.findOne({_id:req.params.id, role:'responder'});
  if (!u) return res.status(404).json({error:'Responder not found'});
  if (!Number.isFinite(Number(u.latitude)) || !Number.isFinite(Number(u.longitude))) {
    return res.status(404).json({error:'Responder location has not been entered yet', dutyStatus:u.dutyStatus});
  }
  res.json({latitude:u.latitude, longitude:u.longitude, dutyStatus:u.dutyStatus});
});

app.post('/api/incidents', async (req,res) => {
  try {
    const b=req.body;
    const lat=Number(b.latitude), lng=Number(b.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180 || (lat === 0 && lng === 0))
      return res.status(400).json({error:'Valid non-zero Citizen GPS coordinates are required'});
    const accidentId = `ACC-${Date.now().toString().slice(-8)}`;
    const doc = await Incident.create({
      accidentId,
      citizenId:String(b.citizenId || 'demo-citizen'),
      citizenPhone:b.citizenPhone,
      citizenName:b.citizenName || 'Citizen',
      emergencyType:b.emergencyType || 'Road Accident',
      locationName:b.locationName || `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
      latitude:lat, longitude:lng,
      injuredCount:b.injuredCount || '1',
      hasUnconscious:!!b.hasUnconscious,
      hasHeavyBleeding:!!b.hasHeavyBleeding,
      sceneStatus:b.sceneStatus || 'traffic',
      status:'alert_sent',
      alertSent:false,
      alertResponded:false
    });

    const responders = await User.find({
      role:'responder',
      dutyStatus:'on_duty',
      latitude:{$exists:true},
      longitude:{$exists:true}
    });

    let nearest=null;
    for (const r of responders) {
      const d=haversineKm(lat,lng,r.latitude,r.longitude);
      if (!nearest || d < nearest.distance) nearest={user:r,distance:d};
    }

    if (nearest && nearest.distance <= ALERT_RADIUS_KM) {
      doc.assignedResponderId=String(nearest.user._id);
      doc.assignedResponderName=nearest.user.name || 'Safe Responder';
      doc.assignedResponderPhone=nearest.user.phone || '';
      doc.assignedResponderUnit=nearest.user.unitNumber || '284';
      doc.responderDistanceKm=nearest.distance;
      doc.alertSent=true;
      doc.status='alert_sent';
      await doc.save();

      io.to(roomResponder(String(nearest.user._id))).emit('incident_alert', {
        incident: incidentPayload(doc),
        distanceKm: nearest.distance,
        sound: true
      });
    } else {
      doc.status='reported';
      await doc.save();
    }

    res.json({ok:true, incident:incidentPayload(doc), alertSent:!!nearest && nearest.distance <= ALERT_RADIUS_KM});
  } catch(e) { res.status(500).json({error:e.message}); }
});

app.post('/api/incidents/:id/status', async (req,res) => {
  try {
    const status=req.body.status;
    const allowed=['accepted','responder_accepted','en_route','responder_en_route','responder_arrived','hospital_arrived','completed'];
    if (!allowed.includes(status)) return res.status(400).json({error:'Invalid status'});

    const doc=await Incident.findOne({accidentId:req.params.id});
    if (!doc) return res.status(404).json({error:'Incident not found'});

    // A completed/accepted incident can never become a new alert again.
    if (doc.alertResponded && status === 'accepted' && doc.status !== 'alert_sent') {
      return res.status(409).json({error:'This incident is no longer a new alert'});
    }

    doc.status=status;
    doc.updatedAt=new Date();

    if (status==='accepted' || status==='responder_accepted') {
      doc.alertResponded=true;
      doc.alertSent=false;
    }
    if (status==='completed') {
      doc.alertSent=false;
      doc.alertResponded=true;
    }

    await doc.save();
    const payload=incidentPayload(doc);
    io.to(roomCitizen(doc.citizenId)).emit('incident_status', {incident:payload});
    if (doc.assignedResponderId) io.to(roomResponder(doc.assignedResponderId)).emit('incident_status', {incident:payload});
    res.json({ok:true, incident:payload});
  } catch(e) { res.status(500).json({error:e.message}); }
});

app.post('/api/incidents/:id/decline', async (req,res) => {
  try {
    const doc=await Incident.findOne({accidentId:req.params.id});
    if (!doc) return res.status(404).json({error:'Incident not found'});

    // Declining is terminal for this responder/alert. It must not re-trigger
    // from stale frontend state or from an old database record.
    doc.alertSent=false;
    doc.alertResponded=true;
    doc.updatedAt=new Date();
    await doc.save();

    const payload=incidentPayload(doc);
    if (doc.assignedResponderId) {
      io.to(roomResponder(doc.assignedResponderId)).emit('incident_status', {incident:payload});
    }
    io.to(roomCitizen(doc.citizenId)).emit('incident_status', {incident:payload});
    res.json({ok:true, incident:payload});
  } catch(e) { res.status(500).json({error:e.message}); }
});


app.get('/api/incidents/active/responder/:responderId', async (req,res) => {
  try {
    const doc = await Incident.findOne({
      assignedResponderId: String(req.params.responderId),
      status: { $in: ['alert_sent','accepted','responder_accepted','en_route','responder_en_route','responder_arrived','hospital_arrived'] },
      alertSent: { $ne: false }
    }).sort({ createdAt: -1 });
    res.json({ incident: doc ? incidentPayload(doc) : null });
  } catch(e) {
    res.status(500).json({error:e.message});
  }
});

app.get('/api/incidents/:id', async (req,res) => {
  const doc=await Incident.findOne({accidentId:req.params.id});
  if (!doc) return res.status(404).json({error:'Incident not found'});
  res.json({incident:incidentPayload(doc)});
});

app.delete('/api/test/incidents', async (_req,res) => {
  try { const r=await Incident.deleteMany({}); res.json({ok:true,deletedCount:r.deletedCount||0}); }
  catch(e){ res.status(500).json({error:e.message}); }
});

mongoose.connect(MONGODB_URI).then(async()=>{
  if(CLEAR_INCIDENTS_ON_START){
    const r=await Incident.deleteMany({});
    console.log(`Cleared ${r.deletedCount||0} old incident(s) from MongoDB.`);
  }
  httpServer.listen(PORT,'0.0.0.0',()=>console.log(`SafeStep server running on http://0.0.0.0:${PORT} | alert radius ${ALERT_RADIUS_KM} km`));
}).catch(e=>{ console.error('MongoDB connection failed:',e.message); process.exit(1); });