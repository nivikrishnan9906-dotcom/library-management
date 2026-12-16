const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  studentName: { type: String, required: true, trim: true },
  studentId: { type: String, required: true, trim: true },
  issueDate: { type: Date, default: Date.now },
  returnDate: { type: Date, default: null },
  status: { type: String, enum: ['Issued', 'Returned'], default: 'Issued' }
}, { timestamps: true });

module.exports = mongoose.models.Issue || mongoose.model('Issue', issueSchema);
