const mongoose = require('mongoose');

const initiativeSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  location: { type: String, required: true },
  date: { type: Date, required: true },
  volunteersNeeded: { type: Number, required: true },
  status: { type: String, enum: ['Planning', 'Active', 'Completed'], default: 'Planning' },
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  images: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model('Initiative', initiativeSchema);
