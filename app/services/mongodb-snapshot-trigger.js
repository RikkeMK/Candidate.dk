// This is the function body you would paste into the MongoDB Atlas Function Editor for a Scheduled Trigger.
// Ensure you configure the trigger schedule (e.g., "0 0 * * *") in the Atlas UI.

exports = async function createStatSnapshot() {
  // Get the MongoDB service client
  const mongodb = context.services.get("Cluster0");
  const db = mongodb.db("candidate-dk");

  const candidatesCollection = db.collection("candidates");
  const recruitersCollection = db.collection("recruiters");
  const snapshotsCollection = db.collection("snapshots");
  // const educationsCollection = db.collection("educations");

  // Fetching candidates and populating education data using an aggregation pipeline
  const fetchedCandidates = await candidatesCollection
    .aggregate([
      {
        $lookup: {
          from: "educations", // The collection name for education documents
          localField: "educationId", // The field in 'candidates' storing the reference (ObjectId)
          foreignField: "_id", // The '_id' field in the 'educations' collection
          as: "populatedEducation", // New array field with the joined education document(s)
        },
      },
      {
        $unwind: {
          path: "$populatedEducation",
          preserveNullAndEmptyArrays: true, // Keep candidates even if educationId is null or no match found
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "candidateUser",
        },
      },
      {
        $unwind: {
          path: "$candidateUser",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          // Select specific fields from the Candidate document
          visible: 1,
          fullTime: 1,
          partTime: 1,
          internship: 1,
          // Replace the original 'educationId' field with the populated education document.
          // This allows accessing properties like `cnd.educationId.title` later.
          educationId: "$populatedEducation",
          candidateUser: 1,
        },
      },
    ])
    .toArray();

  //const fetchedRecruiters = await recruitersCollection.find({}).toArray();
  const fetchedRecruiters = await recruitersCollection
    .aggregate([
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "recruiterUser",
        },
      },
      {
        $unwind: {
          path: "$recruiterUser",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          recruiterUser: 1,
        },
      },
    ])
    .toArray();

  const candidatesStats = {
    count: 0,
    activeCount: 0, // Note: Logic for activeCount was not in the original snippet
    visibleCount: 0,
    wantInternship: 0,
    wantPartTime: 0,
    wantFullTime: 0,
  };

  const recruitersStats = {
    count: 0,
    activeCount: 0, // Note: Logic for activeCount was not in the original snippet
  };

  // Helper function to count occurrences of strings in an array
  function countStrings(arr) {
    const counts = {};
    for (const str of arr) {
      if (counts[str]) {
        counts[str]++;
      } else {
        counts[str] = 1;
      }
    }
    return counts;
  }

  function checkActivity(date) {
    if (!date) {
      return false;
    }

    const currentDate = new Date();
    const timeDifference = currentDate.getTime() - date.getTime();
    const daysDifference = timeDifference / (1000 * 60 * 60 * 24);

    if (daysDifference > 14) {
      return false;
    } else {
      return true;
    }
  }

  const educationsList = [];

  fetchedCandidates.forEach((cnd) => {
    candidatesStats.count++;

    if (cnd.visible === true) {
      candidatesStats.visibleCount++;
    }

    if (cnd.candidateUser?.lastActive) {
      if (checkActivity(cnd.candidateUser.lastActive) == true) {
        candidatesStats.activeCount++;
      }
    }

    if (cnd.internship?.searching === true) {
      candidatesStats.wantInternship++;
    }

    if (cnd.fullTime?.searching === true) {
      candidatesStats.wantFullTime++;
    }

    if (cnd.partTime?.searching === true) {
      candidatesStats.wantPartTime++;
    }

    // cnd.educationId is now the populated education document (or null/undefined)
    if (cnd.educationId && cnd.educationId.title) {
      educationsList.push(cnd.educationId.title);
    }
  });

  fetchedRecruiters.forEach((rec) => {
    recruitersStats.count++;
    if (rec.recruiterUser?.lastActive) {
      if (checkActivity(rec.recruiterUser.lastActive) == true) {
        recruitersStats.activeCount++;
      }
    }
  });

  const educationsCount = countStrings(educationsList);

  // Transform education counts into an array of objects, e.g., [{ "Computer Science": 10 }, { "Business": 5 }]
  const educationsProcessed = Object.entries(educationsCount).map(
    ([key, value]) => ({ [key]: value }),
  );

  try {
    console.log("Attempting to create database snapshot...");

    const newSnapshot = {
      time: new Date(),
      candidates: candidatesStats,
      recruiters: recruitersStats,
      educations: educationsProcessed,
    };

    const result = await snapshotsCollection.insertOne(newSnapshot);
    console.log(
      "Database snapshot created successfully. Inserted ID:",
      result.insertedId,
    );
  } catch (error) {
    console.error("Error creating database snapshot:", error);
    // It's good practice to rethrow the error so Atlas can log it properly
    throw error;
  }
};
