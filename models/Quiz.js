const { Schema, model } = require('mongoose');

const questionSchema = new Schema({
  text: { type: String, required: true },
  options: { type: [String], validate: (v) => v.length >= 2 && v.length <= 6 },
  correctIndex: { type: Number, required: true },
}, { _id: false });

module.exports = model('Quiz', new Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  category: { type: String, default: 'General' },
  timeLimitMinutes: { type: Number, default: 5, min: 1 },
  questions: { type: [questionSchema], validate: (v) => v.length >= 1 },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true }));
