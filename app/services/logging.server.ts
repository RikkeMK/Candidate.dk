import Candidate, { type CandidateType } from "~/db/models/Candidate";
import type { EducationType } from "~/db/models/Education";
import Recruiter from "~/db/models/Recruiter";
import Snapshots from "~/db/models/Snapshots";

export async function createStatSnapshot() {
  // get all users from the database
  const fetchedCandidates = await Candidate.find()
    .select("educationID visible fullTime partTime internship")
    .populate<{ educationId: EducationType }>("educationId")
    .lean();

  const fetchedRecruiters = await Recruiter.find().lean();

  const candidates = {
    count: 0,
    activeCount: 0,
    visibleCount: 0,
    wantInternship: 0,
    wantPartTime: 0,
    wantFullTime: 0,
  };

  const recruiters = {
    count: 0,
    activeCount: 0,
  };

  function countStrings(array: Array<string>) {
    const counts: { [key: string]: number } = {}; //typescript moment

    for (const string of array) {
      if (counts[string]) {
        counts[string]++;
      } else {
        counts[string] = 1;
      }
    }

    return counts;
  }

  const educationsList: Array<string> = [];

  fetchedCandidates.forEach((cnd) => {
    // count number of candidates - .length doesn't work here for some reason...
    candidates.count++;

    if (cnd.visible == true) {
      candidates.visibleCount++;
    }

    if (cnd.internship?.searching == true) {
      candidates.wantInternship++;
    }

    if (cnd.fullTime?.searching == true) {
      candidates.wantFullTime++;
    }

    if (cnd.partTime?.searching == true) {
      candidates.wantPartTime++;
    }

    if (cnd.educationId) {
      educationsList.push(cnd.educationId.title);
    }
  });

  fetchedRecruiters.forEach((rec) => {
    recruiters.count++;
  });

  const educations = countStrings(educationsList);
  const educationsProcessed = Object.entries(educations).map(
    ([key, value]) => ({ [key]: value }),
  );

  // const candidateCount = candidates.length();
  console.log("candidates");
  console.log(candidates);
  console.log("educations");
  console.log(educationsProcessed);
  console.log("recruiters");
  console.log(recruiters);

  try {
    const newSnapshot = await Snapshots.create({
      time: Date.now().toString(),
      candidates: candidates,
      recruiters: recruiters,
      educations: educationsProcessed,
    });
  } catch (error) {
    console.error(error);
  }
}
