const { Schema, model } = require('mongoose');

module.exports = model('Result', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  quiz: { type: Schema.Types.ObjectId, ref: 'Quiz', required: true, index: true },
  score: Number,
  total: Number,
  answers: [Number],
  timeTakenSec: Number,
}, { timestamps: true }));
