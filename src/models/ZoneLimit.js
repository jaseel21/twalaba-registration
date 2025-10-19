const mongoose = require('mongoose');

const zoneLimitSchema = new mongoose.Schema({
  zone: { type: String, required: true, unique: true },
  limit: { type: Number, required: true, min: 0 },
});

const ZoneLimit = mongoose.models.ZoneLimit || mongoose.model('ZoneLimit', zoneLimitSchema);
export default ZoneLimit;


