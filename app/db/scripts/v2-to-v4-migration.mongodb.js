// MongoDB Playground
// Use Ctrl+Space inside a snippet or a string literal to trigger completions.

/* This script migrates the database from version 2 to version 4. It copies data
   from the `golden-candidates-dump` database (a dump of the v2 production database),
   transforms it, and inserts it into the `candidate-dk-migration` database.
   Both databases must exist within the same cluster. */

// ===========================================================================
// STEP 0: Setup
// ===========================================================================

const sourceDb = db.getSiblingDB("golden-candidates-dump");
const targetDb = db.getSiblingDB("candidate-dk-migration");

// List source collections for verification
print("=== Source database collections ===");
sourceDb.getCollectionNames().forEach((name) => print("  " + name));
print("");

// Uncomment to clear target collections before re-running:
// const targetCollections = [
//   "users", "admins", "candidates", "recruiters",
//   "educations", "benefits", "personalcompetences", "programs",
//   "skills", "prompts", "languages",
// ];
// targetCollections.forEach((c) => targetDb.getCollection(c).deleteMany({}));

// ===========================================================================
// STEP 1: Migrate simple lookup collections (verbatim or near-verbatim)
// ===========================================================================
print("=== Step 1: Migrating lookup collections ===");

// --- Education ---
const educations = sourceDb.educations.find().toArray();
if (educations.length) {
  targetDb.educations.insertMany(educations);
}
print("  Educations: " + educations.length);

// --- Benefits ---
const benefits = sourceDb.benefits.find().toArray();
if (benefits.length) {
  targetDb.benefits.insertMany(benefits);
}
print("  Benefits: " + benefits.length);

// --- PersonalCompetences ---
const personalCompetences = sourceDb.personalCompetences.find().toArray();
if (personalCompetences.length) {
  // Note: Intentional spelling, this collection is lowercased in v4 but was camelCase in v2
  targetDb.personalcompetences.insertMany(personalCompetences);
}
print("  PersonalCompetences: " + personalCompetences.length);

// --- Programs ---
const programs = sourceDb.programs.find().toArray();
if (programs.length) {
  targetDb.programs.insertMany(programs);
}
print("  Programs: " + programs.length);

// --- Skills ---
const skills = sourceDb.skills.find().toArray();
if (skills.length) {
  targetDb.skills.insertMany(skills);
}
print("  Skills: " + skills.length);

// --- Prompts (rename field: question → title) ---
const prompts = sourceDb.prompts.find().toArray();
const migratedPrompts = prompts.map((p) => ({
  _id: p._id,
  title: p.question,
  createdAt: p.createdAt,
  updatedAt: p.updatedAt,
}));
if (migratedPrompts.length) {
  targetDb.prompts.insertMany(migratedPrompts);
}
print("  Prompts: " + migratedPrompts.length);

print("");

// ===========================================================================
// STEP 2: Migrate Languages (string _id → ObjectId _id)
// ===========================================================================
print("=== Step 2: Migrating languages ===");

const oldLanguages = sourceDb.languages.find().toArray();
const languageMapping = {}; // old ISO code string → new ObjectId

const migratedLanguages = oldLanguages.map((lang) => {
  const newId = new ObjectId();
  languageMapping[lang._id] = newId;
  return {
    _id: newId,
    title: lang.title,
    createdAt: lang.createdAt || new Date(),
    updatedAt: lang.updatedAt || new Date(),
  };
});

if (migratedLanguages.length) {
  targetDb.languages.insertMany(migratedLanguages);
}
print("  Languages: " + migratedLanguages.length);
print(
  "  Language mapping: " +
    Object.entries(languageMapping)
      .map(([k, v]) => k + " → " + v)
      .join(", "),
);
print("");

// ===========================================================================
// STEP 3: Create Users from admins, candidates, and recruiters
// ===========================================================================
print("=== Step 3: Creating users ===");

// Build password lookup from sensitiveUserData
const sensitiveDataDocs = sourceDb.sensitiveUserData.find().toArray();
const sensitiveDataMap = {};
sensitiveDataDocs.forEach((sd) => {
  sensitiveDataMap[sd._id.toString()] = sd.password;
});
print("  Loaded " + sensitiveDataDocs.length + " sensitive data records");

// Load old collections
const oldAdmins = sourceDb.admins.find().toArray();
const oldCandidates = sourceDb.candidates.find().toArray();
const oldRecruiters = sourceDb.recruiters.find().toArray();

print(
  "  Source counts — admins: " +
    oldAdmins.length +
    ", candidates: " +
    oldCandidates.length +
    ", recruiters: " +
    oldRecruiters.length,
);

// Track email duplicates
const seenEmails = {};
const emailWarnings = [];

function checkDuplicateEmail(email, sourceType, sourceId) {
  const lower = (email || "").toLowerCase().trim();
  if (!lower) return;
  if (seenEmails[lower]) {
    emailWarnings.push(
      "  WARNING: Duplicate email '" +
        lower +
        "' — " +
        sourceType +
        " " +
        sourceId +
        " conflicts with " +
        seenEmails[lower],
    );
  }
  seenEmails[lower] = sourceType + " " + sourceId;
}

// --- Admins → Users ---
const adminUserMapping = {}; // old Admin._id → new User._id

const adminUsers = oldAdmins.map((admin) => {
  const userId = new ObjectId();
  adminUserMapping[admin._id.toString()] = userId;
  checkDuplicateEmail(admin.email, "admin", admin._id);

  const sensitiveRef = admin.sensitiveData
    ? admin.sensitiveData.toString()
    : null;

  return {
    _id: userId,
    email: (admin.email || "").toLowerCase().trim(),
    password: sensitiveRef ? sensitiveDataMap[sensitiveRef] : undefined,
    firstName: admin.firstName,
    lastName: admin.lastName,
    role: "admin",
    onboarded: true,
    emailVerified: admin.emailVerified || false,
    lastLogin: admin.lastLogin || undefined,
    avatar: admin.avatar || undefined,
    cover: admin.cover || undefined,
    lastActive: admin.lastLogin || new Date(),
    createdAt: admin.createdAt,
    updatedAt: admin.updatedAt,
  };
});

// --- Candidates → Users ---
const candidateUserMapping = {}; // old Candidate._id → new User._id

const candidateUsers = oldCandidates.map((cand) => {
  const userId = new ObjectId();
  candidateUserMapping[cand._id.toString()] = userId;
  checkDuplicateEmail(cand.email, "candidate", cand._id);

  const sensitiveRef = cand.sensitiveData
    ? cand.sensitiveData.toString()
    : null;

  return {
    _id: userId,
    email: (cand.email || "").toLowerCase().trim(),
    password: sensitiveRef ? sensitiveDataMap[sensitiveRef] : undefined,
    firstName: cand.firstName,
    lastName: cand.lastName,
    role: "candidate",
    onboarded: true,
    emailVerified: cand.emailVerified || false,
    lastLogin: cand.lastLogin || undefined,
    avatar: cand.avatar || undefined,
    cover: cand.cover || undefined,
    lastActive: cand.lastLogin || new Date(),
    createdAt: cand.createdAt,
    updatedAt: cand.updatedAt,
  };
});

// --- Recruiters → Users ---
const recruiterUserMapping = {}; // old Recruiter._id → new User._id

const recruiterUsers = oldRecruiters.map((rec) => {
  const userId = new ObjectId();
  recruiterUserMapping[rec._id.toString()] = userId;
  checkDuplicateEmail(rec.email, "recruiter", rec._id);

  const sensitiveRef = rec.sensitiveData ? rec.sensitiveData.toString() : null;

  return {
    _id: userId,
    email: (rec.email || "").toLowerCase().trim(),
    password: sensitiveRef ? sensitiveDataMap[sensitiveRef] : undefined,
    firstName: rec.firstName,
    lastName: rec.lastName,
    role: "recruiter",
    onboarded: rec.onboarded || false,
    emailVerified: rec.emailVerified || false,
    lastLogin: rec.lastLogin || undefined,
    avatar: rec.avatar || undefined,
    cover: rec.cover || undefined,
    lastActive: rec.lastLogin || new Date(),
    createdAt: rec.createdAt,
    updatedAt: rec.updatedAt,
  };
});

// Print duplicate email warnings
if (emailWarnings.length) {
  print("  === EMAIL WARNINGS ===");
  emailWarnings.forEach((w) => print(w));
  print("  === END WARNINGS ===");
}

// Insert all users
const allUsers = [...adminUsers, ...candidateUsers, ...recruiterUsers];
if (allUsers.length) {
  targetDb.users.insertMany(allUsers);
}
print(
  "  Users created: " +
    allUsers.length +
    " (admins: " +
    adminUsers.length +
    ", candidates: " +
    candidateUsers.length +
    ", recruiters: " +
    recruiterUsers.length +
    ")",
);
print("");

// ===========================================================================
// STEP 4: Migrate Admins
// ===========================================================================
print("=== Step 4: Migrating admins ===");

const migratedAdmins = oldAdmins.map((admin) => ({
  _id: admin._id,
  userId: adminUserMapping[admin._id.toString()],
  permissions: [],
  createdAt: admin.createdAt,
  updatedAt: admin.updatedAt,
}));

if (migratedAdmins.length) {
  targetDb.admins.insertMany(migratedAdmins);
}
print("  Admins: " + migratedAdmins.length);
print("");

// ===========================================================================
// STEP 5: Migrate Candidates
// ===========================================================================
print("=== Step 5: Migrating candidates ===");

const eventtypeMapping = {
  Work: "work",
  Education: "education",
  Voluntary: "volunteer",
};

const migratedCandidates = oldCandidates.map((cand) => ({
  _id: cand._id,
  userId: candidateUserMapping[cand._id.toString()],
  educationId: cand.education || undefined,
  visible: cand.visible,
  blocked: false,
  description: cand.description || undefined,
  seeking: cand.seeking || undefined,
  linkedinLink: cand.linkedinLink || undefined,
  portfolioLink: cand.portfolioLink || undefined,
  externalLinks: cand.externalLinks || [],
  video: cand.video || undefined,
  theme: cand.theme || undefined,
  city: cand.city || undefined,
  postalCode: cand.postalCode || undefined,
  age: cand.age || undefined,
  fullTime: cand.fullTime || { searching: false },
  partTime: cand.partTime || { searching: false },
  internship: cand.internship || { searching: false },
  languages: (cand.languages || [])
    .map((isoCode) => languageMapping[isoCode])
    .filter(Boolean),
  skills: cand.skills || [],
  programs: cand.programs || [],
  personalCompetences: cand.personalCompetences || [],
  projects: (cand.projects || []).map((p) => ({
    title: p.title,
    slug: p.slug,
    image: p.image || undefined,
    description: p.description || undefined,
    link: p.link || undefined,
  })),
  timeline: (cand.timeline || []).map((t) => ({
    _id: new ObjectId(),
    start: t.start,
    end: t.end || undefined,
    eventtype: eventtypeMapping[t.eventtype] || t.eventtype || "work",
    title: t.title,
    place: t.place || "",
    description: t.description || undefined,
  })),
  attachments: cand.attachments || [],
  prompts: cand.prompts || [],
  createdAt: cand.createdAt,
  updatedAt: cand.updatedAt,
}));

if (migratedCandidates.length) {
  targetDb.candidates.insertMany(migratedCandidates);
}
print("  Candidates: " + migratedCandidates.length);
print("");

// ===========================================================================
// STEP 6: Migrate Recruiters
// ===========================================================================
print("=== Step 6: Migrating recruiters ===");

const migratedRecruiters = oldRecruiters.map((rec) => ({
  _id: rec._id,
  userId: recruiterUserMapping[rec._id.toString()],
  contactPersons: [
    {
      firstName: rec.firstName,
      lastName: rec.lastName,
      jobTitle: rec.jobTitle || undefined,
      email: rec.email,
      avatar: rec.avatar || undefined,
      isPrimary: true,
    },
  ],
  bookmarkedCandidates: rec.bookmarkedCandidates || [],
  adminVerified: rec.adminVerified || false,
  visible: rec.visible || false,
  blocked: false,
  phoneNumber: rec.phoneNumber || undefined,
  companyName: rec.companyName,
  description: rec.description || undefined,
  jobTitle: rec.jobTitle || undefined,
  address: rec.address || undefined,
  fullTime: rec.fullTime || { searching: false },
  partTime: rec.partTime || { searching: false },
  internship: rec.internship || { searching: false },
  internDescription: rec.internDescription || undefined,
  matchAgent: rec.matchAgent || [],
  workLocation: rec.workLocation || "onsite",
  benefits: rec.benefits || [],
  skills: [],
  companyWebsiteLink: rec.companyWebsiteLink || undefined,
  applyLink: rec.applyLink || undefined,
  jobPostsLinks: rec.jobPostsLink ? [rec.jobPostsLink] : [],
  video: rec.video || undefined,
  companyImage: rec.companyImage || undefined,
  userAgent: rec.userAgent || [],
  createdAt: rec.createdAt,
  updatedAt: rec.updatedAt,
}));

if (migratedRecruiters.length) {
  targetDb.recruiters.insertMany(migratedRecruiters);
}
print("  Recruiters: " + migratedRecruiters.length);
print("");

// ===========================================================================
// STEP 7: Summary & Verification
// ===========================================================================
print("=== Migration Complete! ===");
print("");
print("Target database document counts:");
print("  users:               " + targetDb.users.countDocuments());
print("  admins:              " + targetDb.admins.countDocuments());
print("  candidates:          " + targetDb.candidates.countDocuments());
print("  recruiters:          " + targetDb.recruiters.countDocuments());
print("  educations:          " + targetDb.educations.countDocuments());
print("  benefits:            " + targetDb.benefits.countDocuments());
print(
  "  personalcompetences: " + targetDb.personalcompetences.countDocuments(),
);
print("  programs:            " + targetDb.programs.countDocuments());
print("  skills:              " + targetDb.skills.countDocuments());
print("  prompts:             " + targetDb.prompts.countDocuments());
print("  languages:           " + targetDb.languages.countDocuments());
print("");

// Quick spot-checks
const sampleUser = targetDb.users.findOne();
if (sampleUser) {
  print(
    "Sample user: " +
      sampleUser.email +
      " (role: " +
      sampleUser.role +
      ", has password: " +
      !!sampleUser.password +
      ")",
  );
}

const sampleCandidate = targetDb.candidates.findOne();
if (sampleCandidate) {
  const linkedUser = targetDb.users.findOne({ _id: sampleCandidate.userId });
  print(
    "Sample candidate: userId " +
      sampleCandidate.userId +
      " → user email: " +
      (linkedUser ? linkedUser.email : "NOT FOUND"),
  );
  print(
    "  languages (ObjectIds): " + JSON.stringify(sampleCandidate.languages),
  );
}

const sampleRecruiter = targetDb.recruiters.findOne();
if (sampleRecruiter) {
  const linkedUser = targetDb.users.findOne({ _id: sampleRecruiter.userId });
  print(
    "Sample recruiter: " +
      sampleRecruiter.companyName +
      " → user email: " +
      (linkedUser ? linkedUser.email : "NOT FOUND"),
  );
  print("  contactPersons: " + JSON.stringify(sampleRecruiter.contactPersons));
}
