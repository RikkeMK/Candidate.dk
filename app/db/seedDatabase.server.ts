import User from "./models/User";
import users from "../dummydata/userData.json";
import Education from "./models/Education";
import educations from "../dummydata/educationData.json";
import Candidate from "./models/Candidate";
import candidates from "../dummydata/candidateData.json";
import Recruiter from "./models/Recruiter";
import recruiters from "../dummydata/recruiterData.json";

export default async function seedDatabase() {
  try {
    await seedUsers();
    await seedEducations();
    await seedCandidates();
    await seedRecruiter();
    console.log("✅ Database seeding completed!");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
  }
}

// Seed Users if empty
async function seedUsers() {
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    console.log("👥 Seeding Users...");
    await User.insertMany(users);
    console.log("Users seeded successfully!");
  } else {
    console.log("Users already exist. Skipping users seeding.");
  }
}

// Seed Educations if empty
async function seedEducations() {
  const educationCount = await Education.countDocuments();
  if (educationCount === 0) {
    console.log("🎓 Seeding Educations...");
    await Education.insertMany(educations);
    console.log("Educations seeded successfully!");
  } else {
    console.log("Educations already exist. Skipping educations seeding.");
  }
}

// Seed Candidates if empty
async function seedCandidates() {
  const candidateCount = await Candidate.countDocuments();
  if (candidateCount === 0) {
    console.log("🎓 Seeding Candidates...");
    await Candidate.insertMany(candidates);
    console.log("Candidates seeded successfully!");
  } else {
    console.log("Candidates already exist. Skipping candidates seeding.");
  }
}

// Seed Educations if empty
async function seedRecruiter() {
  const recruiterCount = await Recruiter.countDocuments();
  if (recruiterCount === 0) {
    console.log("🎓 Seeding Recruiters...");
    await Recruiter.insertMany(recruiters);
    console.log("Recruiter seeded successfully!");
  } else {
    console.log("Recruiters already exist. Skipping recruiters seeding.");
  }
}
