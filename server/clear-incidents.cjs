require('dotenv').config();
const mongoose = require('mongoose');

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('MONGODB_URI is missing from .env');
  process.exit(1);
}

const incidentSchema = new mongoose.Schema({}, { strict: false, collection: 'incidents' });

(async () => {
  try {
    await mongoose.connect(uri);
    const Incident = mongoose.model('IncidentClear', incidentSchema);
    const result = await Incident.deleteMany({});
    console.log(`Deleted ${result.deletedCount || 0} old incident(s). Citizen/Responder accounts were not deleted.`);
  } catch (e) {
    console.error('Could not clear incidents:', e.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
