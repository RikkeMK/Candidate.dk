/* global use, db */
// MongoDB Playground

/* This script is intended to anonymize data in the staging environment of the
 * candidate.dk application. It will modify candidate, recruiter, and admin
 * records to replace personally identifiable information with generic
 * placeholders. The script also clears sensitive data such as passwords and
 * notifications to ensure that no real user data remains in the staging
 * database. It is intended to support the migration effort documented here,
 * which describes how to create a dump of the production database, anonymize
 * it, and restore it to the staging environment for testing purposes:
 * https://github.com/eaaa-golden-candidates/candidate.dk/issues/632
 */

const STAGING_SUBDOMAIN = "cluster0.quxbiqo.mongodb.net";
const DATABASE = "golden-candidates-prod-anonymized";

// Data generation utilities (Faker.js alternative)
const fakerUtils = {
  // Random element selection from array
  randomElement: (array) => array[Math.floor(Math.random() * array.length)],

  // Generate random first names
  firstNames: [
    "Alex",
    "Taylor",
    "Jordan",
    "Morgan",
    "Casey",
    "Riley",
    "Jamie",
    "Quinn",
    "Blake",
    "Avery",
    "Cameron",
    "Reese",
    "Finley",
    "Skyler",
    "Dakota",
    "Kendall",
    "Hayden",
    "Alexis",
    "Parker",
    "Charlie",
  ],

  // Generate random last names
  lastNames: [
    "Smith",
    "Jones",
    "Garcia",
    "Miller",
    "Davis",
    "Rodriguez",
    "Martinez",
    "Johnson",
    "Brown",
    "Williams",
    "Wilson",
    "Anderson",
    "Thomas",
    "Taylor",
    "Moore",
    "Jackson",
    "Martin",
    "Lee",
    "Perez",
    "Thompson",
  ],

  // Generate random cities
  cities: [
    "Springfield",
    "Riverside",
    "Franklin",
    "Greenville",
    "Bristol",
    "Kingston",
    "Oakland",
    "Clayton",
    "Madison",
    "Georgetown",
    "Salem",
    "Oxford",
    "Newport",
    "Ashland",
    "Burlington",
    "Manchester",
    "Milton",
    "Fairview",
  ],

  // Generate random companies
  companies: [
    "Acme Corp",
    "Globex",
    "Initech",
    "Umbrella Corp",
    "Stark Industries",
    "Wayne Enterprises",
    "Soylent Corp",
    "Cyberdyne Systems",
    "Massive Dynamic",
    "Oscorp",
    "Aperture Science",
    "Weyland-Yutani",
    "Tyrell Corporation",
  ],

  // Generate random job titles
  jobTitles: [
    "Software Engineer",
    "Project Manager",
    "UX Designer",
    "Data Analyst",
    "Product Owner",
    "Marketing Specialist",
    "Customer Success Manager",
    "DevOps Engineer",
    "HR Specialist",
    "Sales Representative",
  ],

  // Generate random postal codes
  randomPostal: () => {
    return Math.floor(1000 + Math.random() * 9000).toString();
  },

  // Generate random phone numbers
  randomPhone: () => {
    return `+${Math.floor(10000000000 + Math.random() * 90000000000)}`;
  },

  // Generate random company description
  companyDescriptions: [
    "A forward-thinking technology company focused on digital transformation.",
    "Innovative solutions for tomorrow's challenges.",
    "Building the future through technology and innovation.",
    "Creating seamless experiences through cutting-edge technology.",
    "Committed to excellence in software development and design.",
  ],

  // Generate random candidate descriptions
  candidateDescriptions: [
    "Passionate developer with a focus on user experience and clean code.",
    "Innovative problem solver with strong analytical skills.",
    "Detail-oriented professional with excellent communication skills.",
    "Adaptable team player with a growth mindset.",
    "Creative thinker with a passion for learning new technologies.",
  ],
};

// Extract domain name from connection URI and verify it's staging
function verifyStaging() {
  const uri = db.getMongo().getURI();

  // Check if this is the staging environment
  if (!uri.includes(STAGING_SUBDOMAIN)) {
    throw new Error(`Aborting: Script must only run on staging environment.`);
  }

  console.log(
    "✓ Verified staging environment, proceeding with data anonymization",
  );
  return true;
}

// Run verification before proceeding with any data modifications
try {
  if (verifyStaging()) {
    // Proceed with your anonymization script
    console.log("Starting anonymization process...");

    use(DATABASE);

    // Anonymize candidates collection
    console.log("Anonymizing candidates collection...");
    db.candidates.find().forEach((candidate) => {
      // First anonymize the basic candidate information
      const updateDoc = {
        $set: {
          email: `candidate_${candidate._id}@example.com`,
          firstName: fakerUtils.randomElement(fakerUtils.firstNames),
          lastName: fakerUtils.randomElement(fakerUtils.lastNames),
          description: candidate.description
            ? fakerUtils.randomElement(fakerUtils.candidateDescriptions)
            : null,
          seeking: candidate.seeking
            ? fakerUtils.randomElement(fakerUtils.candidateDescriptions)
            : null,
          linkedinLink: candidate.linkedinLink
            ? "https://linkedin.com/in/anonymous-profile"
            : null,
          portfolioLink: candidate.portfolioLink
            ? "https://portfolio.example.com/anonymous"
            : null,
          video: candidate.video
            ? "https://youtube.com/watch?v=dQw4w9WgXcQ"
            : null,
          city: candidate.city
            ? fakerUtils.randomElement(fakerUtils.cities)
            : null,
          postalCode: candidate.postalCode ? fakerUtils.randomPostal() : null,
          avatar: candidate.avatar
            ? `https://api.dicebear.com/9.x/lorelei/svg?seed=${candidate._id}`
            : null,
          cover: candidate.cover ? "https://placehold.co/1280x300" : null,
          externalLinks: candidate.externalLinks
            ? candidate.externalLinks.map(
                (_link, index) => `https://example.com/link-${index}`,
              )
            : null,
        },
      };

      // Anonymize projects if they exist
      if (candidate.projects && candidate.projects.length > 0) {
        updateDoc.$set.projects = candidate.projects.map((project) => ({
          ...project,
          title: `Project ${index + 1}`,
          description: "An anonymized sample project description.",
          link: `https://project.example.com/project-${index + 1}`,
          image: "https://placehold.co/600x600?text=Project+Image",
        }));
      }

      // Anonymize attachments if they exist
      if (candidate.attachments && candidate.attachments.length > 0) {
        updateDoc.$set.attachments = candidate.attachments.map(
          (attachment) => ({
            ...attachment,
            file: "https://example.com/sample-document.pdf",
          }),
        );
      }

      db.candidates.updateOne({ _id: candidate._id }, updateDoc);
    });

    // Anonymize recruiters collection
    console.log("Anonymizing recruiters collection...");
    db.recruiters.find().forEach((recruiter) => {
      db.recruiters.updateOne(
        { _id: recruiter._id },
        {
          $set: {
            email: `recruiter_${recruiter._id}@example.com`,
            firstName: fakerUtils.randomElement(fakerUtils.firstNames),
            lastName: fakerUtils.randomElement(fakerUtils.lastNames),
            phoneNumber: fakerUtils.randomPhone(),
            companyName: recruiter.companyName
              ? fakerUtils.randomElement(fakerUtils.companies)
              : null,
            jobTitle: recruiter.jobTitle
              ? fakerUtils.randomElement(fakerUtils.jobTitles)
              : null,
            description: recruiter.description
              ? fakerUtils.randomElement(fakerUtils.companyDescriptions)
              : null,
            internDescription: recruiter.internDescription
              ? "We offer a comprehensive internship program designed to provide hands-on experience in a professional environment."
              : null,
            video: recruiter.video
              ? "https://youtube.com/watch?v=dQw4w9WgXcQ"
              : null,
            companyImage: recruiter.companyImage
              ? `https://api.dicebear.com/9.x/icons/svg?seed=${recruiter._id}`
              : null,
            avatar: recruiter.avatar
              ? `https://api.dicebear.com/9.x/lorelei/svg?seed=${recruiter._id}`
              : null,
            cover: recruiter.cover ? "https://placehold.co/1280x300" : null,
            companyWebsiteLink: recruiter.companyWebsiteLink
              ? "https://example.com/company"
              : null,
            applyLink: recruiter.applyLink ? "https://example.com/apply" : null,
            jobPostsLink: recruiter.jobPostsLink
              ? "https://example.com/jobs"
              : null,
            address: {
              street: "123 Anonymous Street",
              city: fakerUtils.randomElement(fakerUtils.cities),
              postalCode: fakerUtils.randomPostal(),
            },
          },
        },
      );
    });

    // Anonymize admins collection
    console.log("Anonymizing admins collection...");
    db.admins.find().forEach((admin) => {
      db.admins.updateOne(
        { _id: admin._id },
        {
          $set: {
            email: `admin_${admin._id}@example.com`,
            firstName: fakerUtils.randomElement(fakerUtils.firstNames),
            lastName: fakerUtils.randomElement(fakerUtils.lastNames),
            avatar: admin.avatar
              ? `https://api.dicebear.com/9.x/lorelei/svg?seed=${admin._id}`
              : null,
            cover: admin.cover ? "https://placehold.co/1280x300" : null,
            resetToken: null,
          },
        },
      );
    });

    // Anonymize sensitiveUserData collection (passwords, etc.)
    console.log("Anonymizing sensitiveUserData collection...");
    db.sensitiveUserData.updateMany(
      {},
      {
        $set: {
          password:
            "$2a$10$xLH7/dqITME/j/K9plLmZOKp.AO9Ks5mJrDbo/0cQiBC.06W3mFMC", // Dummy hash for "anonymized"
        },
      },
    );

    // Clear any reset tokens or sensitive tokens
    console.log(
      "Clearing notifications, tracking data and push subscriptions...",
    );
    db.pushSubscription.deleteMany({});
    db.notifications.deleteMany({});
    db.trackingInfo.deleteMany({});

    console.log("Anonymization complete");
  }
} catch (error) {
  console.error(`ERROR: ${error.message}`);
}
