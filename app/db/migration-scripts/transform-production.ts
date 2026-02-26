import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";
import prodAdmins from "./data/production/admins.json";
import prodCandidates from "./data/production/candidates.json";
import prodRecruiters from "./data/production/recruiters.json";
import sensitiveUserData from "./data/production/sensitiveUserData.json";
import prodPrompts from "./data/production/prompts.json";

type ProductionAdmin = {
  _id: { $oid: string };
  sensitiveData: { $oid: string };
  email: string;
  firstName: string;
  lastName: string;
  superAdmin: boolean;
  lastLogin?: { $date: string };
  education?: Array<{ $oid: string }>;
  emailVerified: boolean;
};

type ProductionCandidate = {
  updatedAt: { $date: string };
  _id: { $oid: string };
  sensitiveData?: { $oid: string };
  email: string;
  firstName: string;
  lastName: string;
  emailVerified: boolean;
  avatar?: string;
  cover?: string;
  lastLogin?: { $date: string };
  createdAt?: { $date: string };
  visible?: boolean;
  fullTime?: { searching: boolean };
  partTime?: { searching: boolean };
  internship?: { searching: boolean };
  externalLinks?: any[];
  languages?: any[];
  skills?: any[];
  programs?: any[];
  personalCompetences?: any[];
  projects?: any[];
  timeline?: any[];
  attachments?: any[];
  prompts?: any[];
  education?: any;
  description?: string;
  portfolioLink?: string;
  age?: number;
  city?: string;
  postalCode?: string;
  seeking?: string;
  theme?: string;
  userAgent?: any[];
  blocked?: boolean;
};

type ProductionRecruiter = {
  _id: { $oid: string };
  sensitiveData?: { $oid: string };
  email: string;
  firstName: string;
  lastName: string;
  emailVerified: boolean;
  avatar?: string;
  cover?: string;
  // ... add other recruiter-specific fields from production as needed
};

type SensitiveUserData = {
  _id: { $oid: string };
  password: string;
};

type CandidateProfile = {
  _id: { $oid: string };
  userId: { $oid: string };
  visible: boolean;
  fullTime: { searching: boolean };
  partTime: { searching: boolean };
  internship: { searching: boolean };
  externalLinks: any[];
  languages: any[];
  skills: any[];
  programs: any[];
  personalCompetences: any[];
  projects: any[];
  timeline: any[];
  attachments: any[];
  prompts: any[];
  education?: any;
  description?: string;
  portfolioLink?: string;
  age?: number;
  city?: string;
  postalCode?: string;
  seeking?: string;
  theme?: string;
  userAgent: any[];
  blocked: boolean;
  createdAt: { $date: string };
  updatedAt: { $date: string };
  lastLogin?: { $date: string };
};

type StagingUser = {
  _id: { $oid: string };
  email: string;
  firstName: string;
  lastName: string;
  role: "admin" | "candidate" | "recruiter";
  emailVerified: boolean;
  onboarded: boolean;
  password?: string;
  avatar?: string;
  cover?: string;
  lastLogin?: { $date: string };
  createdAt: { $date: string };
  updatedAt: { $date: string };
};

export default function transform() {
  console.log("Starting data transformation...\n");

  // Create password lookup map from sensitiveUserData
  console.log("Building password lookup map...");
  const passwordMap = new Map<string, string>();
  for (const sensitiveData of sensitiveUserData as SensitiveUserData[]) {
    passwordMap.set(sensitiveData._id.$oid, sensitiveData.password);
  }
  console.log(`✓ Loaded ${passwordMap.size} passwords\n`);

  // Transform all users
  const adminUsers = transformAdmins(passwordMap);
  const { candidateUsers, candidateProfiles } =
    transformCandidates(passwordMap);
  const { recruiterUsers, recruiterProfiles } =
    transformRecruiters(passwordMap);

  // Combine all users into one array
  const allUsers = [...adminUsers, ...candidateUsers, ...recruiterUsers];

  // Transform questions (rename question field to title)
  const transformedQuestions = transformQuestions();

  // Write to output files
  writeJsonFile("./data/new-production/users.jsonl", allUsers);
  writeJsonFile("./data/new-production/candidates.jsonl", candidateProfiles);
  writeJsonFile("./data/new-production/recruiters.jsonl", recruiterProfiles);
  writeJsonFile("./data/new-production/questions.jsonl", transformedQuestions);

  // Copy other collections that don't need transformation
  copyUnchangedCollections();

  console.log("\n✅ Data transformation completed!");
  console.log("Output files created in: ./data/new-production/");
}

function transformAdmins(passwordMap: Map<string, string>): StagingUser[] {
  console.log("Transforming admins...");
  const admins = prodAdmins as ProductionAdmin[];

  const transformed = admins.map((admin) => ({
    _id: admin._id,
    email: admin.email,
    firstName: admin.firstName,
    lastName: admin.lastName,
    role: "admin" as const,
    emailVerified: admin.emailVerified,
    onboarded: true,
    password: passwordMap.get(admin.sensitiveData.$oid),
    lastLogin: admin.lastLogin,
    createdAt: { $date: new Date().toISOString() },
    updatedAt: admin.lastLogin || { $date: new Date().toISOString() },
  }));

  console.log(`✓ Transformed ${transformed.length} admins to users`);
  return transformed;
}

function transformCandidates(passwordMap: Map<string, string>) {
  console.log("\nTransforming candidates...");
  const candidates = prodCandidates as ProductionCandidate[];

  const candidateUsers: StagingUser[] = [];
  const candidateProfiles: CandidateProfile[] = [];

  for (const candidate of candidates) {
    // Create User record
    candidateUsers.push({
      _id: candidate._id,
      email: candidate.email,
      firstName: candidate.firstName,
      lastName: candidate.lastName,
      role: "candidate",
      emailVerified: candidate.emailVerified,
      onboarded: true,
      password: candidate.sensitiveData
        ? passwordMap.get(candidate.sensitiveData.$oid)
        : undefined,
      avatar: candidate.avatar,
      cover: candidate.cover,
      lastLogin: candidate.lastLogin,
      createdAt: candidate.createdAt || { $date: new Date().toISOString() },
      updatedAt: candidate.updatedAt || { $date: new Date().toISOString() },
    });

    // Create Candidate profile record with all fields from production
    candidateProfiles.push({
      _id: candidate._id,
      userId: candidate._id,
      visible: candidate.visible ?? false,
      fullTime: candidate.fullTime || { searching: false },
      partTime: candidate.partTime || { searching: false },
      internship: candidate.internship || { searching: false },
      externalLinks: candidate.externalLinks || [],
      languages: candidate.languages || [],
      skills: candidate.skills || [],
      programs: candidate.programs || [],
      personalCompetences: candidate.personalCompetences || [],
      projects: candidate.projects || [],
      timeline: candidate.timeline || [],
      attachments: candidate.attachments || [],
      prompts: candidate.prompts || [],
      education: candidate.education,
      description: candidate.description,
      portfolioLink: candidate.portfolioLink,
      age: candidate.age,
      city: candidate.city,
      postalCode: candidate.postalCode,
      seeking: candidate.seeking,
      theme: candidate.theme,
      userAgent: candidate.userAgent || [],
      blocked: candidate.blocked ?? false,
      createdAt: candidate.createdAt || { $date: new Date().toISOString() },
      updatedAt: candidate.updatedAt || { $date: new Date().toISOString() },
    });
  }

  console.log(`✓ Transformed ${candidateUsers.length} candidates`);
  return { candidateUsers, candidateProfiles };
}

function transformRecruiters(passwordMap: Map<string, string>) {
  console.log("\nTransforming recruiters...");
  const recruiters = prodRecruiters as ProductionRecruiter[];

  const recruiterUsers: StagingUser[] = [];
  const recruiterProfiles: any[] = [];

  for (const recruiter of recruiters) {
    // Create User record
    recruiterUsers.push({
      _id: recruiter._id,
      email: recruiter.email,
      firstName: recruiter.firstName,
      lastName: recruiter.lastName,
      role: "recruiter",
      emailVerified: recruiter.emailVerified,
      onboarded: true,
      password: recruiter.sensitiveData
        ? passwordMap.get(recruiter.sensitiveData.$oid)
        : undefined,
      avatar: recruiter.avatar,
      cover: recruiter.cover,
      createdAt: { $date: new Date().toISOString() },
      updatedAt: { $date: new Date().toISOString() },
    });

    // Create Recruiter profile record
    recruiterProfiles.push({
      _id: recruiter._id,
      userId: recruiter._id,
      bookmarkedCandidates: [],
      adminVerified: false,
      visible: true,
      companyName: "",
      address: { city: "", street: "", postalCode: "" },
      fullTime: { searching: false },
      partTime: { searching: false },
      internship: { searching: false },
      workLocation: "onsite",
      benefits: [],
      jobPostsLinks: [],
      userAgent: [],
      contactPersons: [],
      matchAgent: [],
      blocked: false,
      // ... map other fields from recruiter
      createdAt: { $date: new Date().toISOString() },
      updatedAt: { $date: new Date().toISOString() },
    });
  }

  console.log(`✓ Transformed ${recruiterUsers.length} recruiters`);
  return { recruiterUsers, recruiterProfiles };
}

function transformQuestions() {
  console.log("\nTransforming prompts/questions...");
  const questions = prodPrompts as any[];

  const transformed = questions.map((question) => {
    const { question: questionField, ...rest } = question;
    return {
      ...rest,
      title: questionField,
    };
  });

  console.log(
    `✓ Transformed ${transformed.length} questions (question → title)`,
  );
  return transformed;
}

function copyUnchangedCollections() {
  console.log("\nCopying unchanged collections...");
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);

  const unchangedFiles = [
    "benefits.json",
    "educations.json",
    "languages.json",
    "personalCompetences.json",
    "programs.json",
    "skills.json",
  ];

  for (const filename of unchangedFiles) {
    const sourcePath = path.join(__dirname, "data/production", filename);
    const destPath = path.join(__dirname, "data/new-production", filename);

    if (fs.existsSync(sourcePath)) {
      fs.copyFileSync(sourcePath, destPath);
      console.log(`  📋 Copied ${filename}`);
    }
  }
}

function writeJsonFile(relativePath: string, data: any) {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const fullPath = path.join(__dirname, relativePath);
  const dir = path.dirname(fullPath);

  // Create directory if it doesn't exist
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  // Write JSONL format (one object per line, like staging data)
  const jsonl = data.map((item: any) => JSON.stringify(item)).join("\n");
  fs.writeFileSync(fullPath, jsonl, "utf-8");

  console.log(`  📝 Wrote ${data.length} records to ${relativePath}`);
}
