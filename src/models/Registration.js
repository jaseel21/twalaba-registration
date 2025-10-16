const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  phone: { type: String, required: true },
  institutionName: { type: String, required: true },
  institutionPlace: { type: String, required: true },
  institutionZone: { type: String, required: true }, // Zone from user
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
});

const Registration = mongoose.models.Registration || mongoose.model('Registration', registrationSchema);
export default Registration