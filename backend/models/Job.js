const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title:       { type: String, required: true, trim: true },
    description: { type: String, required: true },
    company:     { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    postedBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    location:    { type: String, required: true },
    remote:      { type: Boolean, default: false },
    jobType:     { type: String, enum: ['full-time', 'part-time', 'contract', 'internship', 'freelance'], default: 'full-time' },

    salary: {
      min:      { type: Number },
      max:      { type: Number },
      currency: { type: String, default: 'INR' },
      period:   { type: String, enum: ['yearly', 'monthly', 'hourly'], default: 'yearly' },
    },

    skills:       [String],
    experience:   { type: String, enum: ['entry', 'mid', 'senior', 'lead', 'any'], default: 'any' },
    education:    { type: String, default: '' },
    category:     { type: String, required: true },
    deadline:     Date,

    isActive:     { type: Boolean, default: true },
    views:        { type: Number, default: 0 },
    applicants:   { type: Number, default: 0 },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Full-text search index
jobSchema.index({ title: 'text', description: 'text', skills: 'text', category: 'text' });
jobSchema.index({ location: 1, jobType: 1, isActive: 1 });

module.exports = mongoose.model('Job', jobSchema);
