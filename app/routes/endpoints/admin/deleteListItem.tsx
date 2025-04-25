import Skill from "~/db/models/Skill";
import type { Route } from "../../admin/+types/skills";
import Program from "~/db/models/Program";
import Prompt from "~/db/models/Prompt";
import Education from "~/db/models/Education";
import PersonalCompetences from "~/db/models/PersonalCompetences";
import Language from "~/db/models/Language";
import { requireAdmin } from "~/services/auth.server";
import mongoose from "mongoose";
import Candidate from "~/db/models/Candidate";
import Recruiter from "~/db/models/Recruiter";

export async function action({ request, params }: Route.ActionArgs) {
  await requireAdmin(request);
  const listType = params.listType;
  const itemId = params.id;
  let response;

  switch (listType) {
    case "skill": {
      const session = await mongoose.startSession();
      try {
        session.startTransaction();

        // Delete the skill from the database
        response = await Skill.deleteOne({ _id: itemId }).session(session);

        // Remove references to the skill from candidates
        await Candidate.updateMany(
          { skills: itemId }, // Find candidates with the skill
          { $pull: { skills: itemId } }, // Remove the skill from the candidates
        ).session(session);

        // Remove references to the skill from recruiter match agents
        await Recruiter.updateMany(
          { "matchAgent.skills": itemId }, // Find recruiters with the skill in their match agents
          { $pull: { "matchAgent.$[element].skills": itemId } }, // Remove the skill from the specific match agents
          { arrayFilters: [{ "element.skills": itemId }] }, // Filter to only update match agents containing the skill
        ).session(session);

        // Commit the transaction if all operations are successful
        await session.commitTransaction();
      } catch (error) {
        // If any operation fails, abort the transaction
        await session.abortTransaction();
        console.error("Error during deletion:", error);
        return {
          error: error instanceof Error ? error.message : String(error),
        };
      } finally {
        // End the session
        await session.endSession();
      }

      break;
    }
    case "program": {
      const session = await mongoose.startSession();
      try {
        session.startTransaction();

        // Delete the program from the database
        response = await Program.deleteOne({ _id: itemId }).session(session);

        // Remove references to the program from candidates
        await Candidate.updateMany(
          { programs: itemId },
          { $pull: { programs: itemId } },
        ).session(session);

        // Commit the transaction if all operations are successful
        await session.commitTransaction();
      } catch (error) {
        // If any operation fails, abort the transaction
        await session.abortTransaction();
        console.error("Error during deletion:", error);
        return {
          error: error instanceof Error ? error.message : String(error),
        };
      } finally {
        // End the session
        await session.endSession();
      }

      break;
    }
    // This will be set up later when prompts are implemented. For now just a simple delete without transaction
    case "prompt": {
      response = await Prompt.deleteOne({ _id: itemId });
      break;
    }
    case "education": {
      const session = await mongoose.startSession();
      try {
        session.startTransaction();

        // Delete the education from the database
        response = await Education.deleteOne({ _id: itemId }).session(session);

        // Remove references to the education from candidates
        await Candidate.updateMany(
          { educationId: itemId },
          { $set: { educationId: null } },
        ).session(session);

        // Commit the transaction if all operations are successful
        await session.commitTransaction();
      } catch (error) {
        // If any operation fails, abort the transaction
        await session.abortTransaction();
        console.error("Error during deletion:", error);
        return {
          error: error instanceof Error ? error.message : String(error),
        };
      } finally {
        // End the session
        await session.endSession();
      }

      break;
    }
    case "competence": {
      const session = await mongoose.startSession();
      try {
        session.startTransaction();

        // Delete the competence from the database
        response = await PersonalCompetences.deleteOne({ _id: itemId }).session(
          session,
        );

        // Remove references to the competence from candidates
        await Candidate.updateMany(
          { personalCompetences: itemId },
          { $pull: { personalCompetences: itemId } },
        ).session(session);

        // Commit the transaction if all operations are successful
        await session.commitTransaction();
      } catch (error) {
        // If any operation fails, abort the transaction
        await session.abortTransaction();
        console.error("Error during deletion:", error);
        return {
          error: error instanceof Error ? error.message : String(error),
        };
      } finally {
        // End the session
        await session.endSession();
      }

      break;
    }
    case "language": {
      const session = await mongoose.startSession();
      try {
        session.startTransaction();

        // Delete the language from the database
        response = await Language.deleteOne({ _id: itemId }).session(session);

        // Remove references to the language from candidates
        await Candidate.updateMany(
          { languages: itemId },
          { $pull: { languages: itemId } },
        ).session(session);

        // Commit the transaction if all operations are successful
        await session.commitTransaction();
      } catch (error) {
        // If any operation fails, abort the transaction
        await session.abortTransaction();
        console.error("Error during deletion:", error);
        return {
          error: error instanceof Error ? error.message : String(error),
        };
      } finally {
        // End the session
        await session.endSession();
      }

      break;
    }
  }
  // Return the response to the client if the deletion was successful
  return response;
}
