const mongoose = require('mongoose');

// ─── Company ─────────────────────────────────────────────────────────────────
const companySchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, unique: true, trim: true },
    description: String,
    website:     String,
    industry:    String,
    size:        { type: String, enum: ['1-10', '11-50', '51-200', '201-500', '500+'], default: '1-10' },
    location:    String,
    logo:        { url: String, publicId: String },
    owner:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isVerified:  { type: Boolean, default: false },
  },
  { timestamps: true }
);

// ─── Application ─────────────────────────────────────────────────────────────
const applicationSchema = new mongoose.Schema(
  {
    job:       { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    resume:    { url: String, publicId: String },

    coverLetter: { type: String, default: '' },

    status: {
      type:    String,
      enum:    ['applied', 'reviewing', 'shortlisted', 'interview', 'offered', 'rejected', 'withdrawn'],
      default: 'applied',
    },

    timeline: [
      {
        status:    String,
        message:   String,
        updatedAt: { type: Date, default: Date.now },
      },
    ],

    notes:        String,    // employer-only internal note
    interviewDate: Date,
  },
  { timestamps: true }
);

// Prevent duplicate applications
applicationSchema.index({ job: 1, applicant: 1 }, { unique: true });

module.exports = {
  Company:     mongoose.model('Company', companySchema),
  Application: mongoose.model('Application', applicationSchema),
};
