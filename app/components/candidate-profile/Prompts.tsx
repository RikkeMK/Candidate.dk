import { Card, CardTitle } from "~/components/ui/card";
import { CirclePlus } from "lucide-react";
import EditButton from "~/components/EditButton";
import type { CandidatePromptType } from "~/db/models/Candidate";
import type { PromptType } from "~/db/models/Prompt";
import { objectIdToString } from "~/lib/objectId";
import { ScrollArea } from "../ui/scroll-area";
import { Link } from "react-router";

type PopulatedPrompt = CandidatePromptType & { question: PromptType };

export default function Prompts({
  editable = false,
  prompts,
}: {
  editable?: boolean;
  prompts?: PopulatedPrompt[];
}) {
  return (
    <>
      <Card className="mx-auto w-full rounded-xl bg-gray-50 pr-4 pl-6 shadow-md">
        {/* Header with edit icon */}
        <div className="mb-4 flex items-center justify-between">
          <CardTitle className="text-xl font-bold">
            Get to know me even better!
          </CardTitle>
          {editable && (
            <EditButton to="edit-get-to-know-me" title="Edit prompts" />
          )}
        </div>

        {/* List of questions and answers in separate bubbles */}
        <ScrollArea className="flex h-96 w-full flex-col items-center justify-center">
          {" "}
          {prompts && prompts.length > 0 ? (
            prompts.map((prompt) => (
              <div
                key={objectIdToString(prompt.question?._id)}
                className="mb-4 flex flex-col gap-4"
              >
                {/* Question bubble - aligned left */}
                <div className="max-w-[80%] self-start rounded-xl bg-white px-4 py-3 shadow-sm">
                  <h3 className="text-base font-bold text-gray-900">
                    {prompt.question?.title}
                  </h3>
                </div>

                {/* Answer bubble - aligned right */}
                <div className="bg-blue mr-4 max-w-[80%] self-end rounded-xl px-4 py-3 font-light text-white">
                  <p>{prompt.answer}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="flex h-full w-full items-center justify-center text-center text-gray-500">
              <p>No prompts available. Start by adding some questions!</p>
            </div>
          )}
        </ScrollArea>

        {/* Button to add more questions */}
        {editable && (!prompts || prompts.length === 0) && (
          <Link
            to="edit-get-to-know-me"
            className="mt-6 flex items-center gap-2 text-gray-400 hover:text-black"
            preventScrollReset
          >
            <CirclePlus />
            <p className="text-sm font-medium">
              Answer more get to know me questions
            </p>
          </Link>
        )}
      </Card>
    </>
  );
}
