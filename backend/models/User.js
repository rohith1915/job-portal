const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true, trim: true },
    email:    { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role:     { type: String, enum: ['seeker', 'employer', 'admin'], default: 'seeker' },

    // Seeker fields
    headline:   { type: String, default: '' },
    bio:        { type: String, default: '' },
    skills:     [String],
    experience: [
      {
        title:    String,
        company:  String,
        location: String,
        from:     Date,
        to:       Date,
        current:  { type: Boolean, default: false },
        desc:     String,
      },
    ],
    education: [
      {
        school: String,
        degree: String,
        field:  String,
        from:   Date,
        to:     Date,
      },
    ],
    resume:    { url: String, publicId: String },
    avatar:    { url: String, publicId: String },
    location:  String,
    savedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Job' }],

    // Employer fields
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },

    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Sign JWT
userSchema.methods.getSignedJwtToken = function () {
  return jwt.sign({ id: this._id, role: this.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

// Compare passwords
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
