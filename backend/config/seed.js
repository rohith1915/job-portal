const mongoose = require('mongoose');
const dotenv   = require('dotenv');
const bcrypt   = require('bcryptjs');
dotenv.config();

const User        = require('../models/User');
const Job         = require('../models/Job');
const { Company } = require('../models/Company');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Seeding...');

  await User.deleteMany();
  await Job.deleteMany();
  await Company.deleteMany();

  // Create employer
  const employer = await User.create({
    name: 'Priya Sharma', email: 'employer@test.com', password: 'password123', role: 'employer',
  });

  // Create company
  const company = await Company.create({
    name: 'TechNova Solutions', description: 'Leading software company in India.',
    industry: 'Technology', location: 'Bangalore', size: '51-200', owner: employer._id,
  });
  employer.company = company._id;
  await employer.save();

  // Create seeker
  await User.create({
    name: 'Arjun Kumar', email: 'seeker@test.com', password: 'password123', role: 'seeker',
    headline: 'Full Stack Developer', skills: ['React', 'Node.js', 'MongoDB'],
    location: 'Chennai',
  });

  // Create jobs
  const jobs = [
    { title: 'Senior React Developer', description: 'Build modern web applications using React and TypeScript.', location: 'Bangalore', remote: true, jobType: 'full-time', experience: 'senior', category: 'Technology', skills: ['React', 'TypeScript', 'Node.js', 'GraphQL'], salary: { min: 1200000, max: 2000000, currency: 'INR', period: 'yearly' } },
    { title: 'Data Analyst', description: 'Analyze business data and create reports to drive decisions.', location: 'Hyderabad', remote: false, jobType: 'full-time', experience: 'mid', category: 'Technology', skills: ['Python', 'SQL', 'Tableau', 'Excel'], salary: { min: 600000, max: 1000000, currency: 'INR', period: 'yearly' } },
    { title: 'UI/UX Designer', description: 'Design beautiful and intuitive user interfaces for our products.', location: 'Bangalore', remote: true, jobType: 'full-time', experience: 'mid', category: 'Design', skills: ['Figma', 'Adobe XD', 'Prototyping', 'User Research'], salary: { min: 800000, max: 1400000, currency: 'INR', period: 'yearly' } },
    { title: 'Backend Engineer (Node.js)', description: 'Design and build scalable REST APIs and microservices.', location: 'Pune', remote: false, jobType: 'full-time', experience: 'mid', category: 'Technology', skills: ['Node.js', 'Express', 'MongoDB', 'AWS'], salary: { min: 900000, max: 1600000, currency: 'INR', period: 'yearly' } },
    { title: 'Marketing Intern', description: 'Help with digital marketing campaigns and social media.', location: 'Mumbai', remote: true, jobType: 'internship', experience: 'entry', category: 'Marketing', skills: ['Social Media', 'Content Writing', 'SEO'], salary: { min: 15000, max: 25000, currency: 'INR', period: 'monthly' } },
  ];

  for (const j of jobs) {
    await Job.create({ ...j, company: company._id, postedBy: employer._id });
  }

  console.log('✅ Seed complete!');
  console.log('   Employer: employer@test.com / password123');
  console.log('   Seeker:   seeker@test.com   / password123');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
