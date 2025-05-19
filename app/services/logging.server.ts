import Candidate from "~/db/models/Candidate";
import User from "~/db/models/User";

export async function CreateStatSnapshot() {
  // get all users from the database
  const users = await Candidate.find()
    .select("educationID visible seeking fullTime partTime internship")
    .lean();

  console.log(users);
}
