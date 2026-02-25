import { useEffect, useState } from "react";
import { Link } from "react-router";
import Markdown from "react-markdown";
import {
  Briefcase,
  Globe,
  Link2,
  LoaderCircle,
  MapPin,
  OctagonAlert,
} from "lucide-react";
import { objectIdToString } from "~/lib/objectId";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion";
import BookmarkToggle from "~/components/BookmarkToggle";

export type Candidate = {
  _id: string;
  firstName: string;
  lastName: string;
  education: string;
  avatar?: string;
  isBookmarked?: boolean;
  portfolioLink?: string;
  linkedinLink?: string;
  seeking?: string;
  description?: string;
  city?: string;
  fullTime?: { searching: boolean };
  partTime?: { searching: boolean };
  internship?: { searching: boolean; start?: Date; end?: Date };
  score: number;
};

export type RecruiterChatMessage = {
  type: "user" | "assistant";
  text: string;
  candidates?: Candidate[];
};

function getJobPreferences(candidate: Candidate) {
  const prefs = [];
  if (candidate.fullTime?.searching) prefs.push("Full-time");
  if (candidate.partTime?.searching) prefs.push("Part-time");
  if (candidate.internship?.searching) prefs.push("Internship");
  return prefs;
}

export default function RecruiterChatMessages({
  messages,
  bookmarkedCandidateIds,
  errorMessage,
  isSubmitting,
}: {
  messages: RecruiterChatMessage[];
  bookmarkedCandidateIds: string[];
  errorMessage: string | null;
  isSubmitting: boolean;
}) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <>
      {messages.map((message, index) =>
        message.type === "user" ? (
          <div key={index} className="mb-3 flex items-center justify-end gap-2">
            <div className="bg-blue w-fit max-w-10/12 rounded-lg p-3 text-white">
              <p className="text-sm">{message.text}</p>
            </div>
          </div>
        ) : (
          <div
            key={index}
            className="bg-blue/10 mr-auto mb-3 w-10/12 rounded-lg p-3"
          >
            <div className="[&>h1]:mt-4 [&>h1]:mb-3 [&>h1]:text-lg [&>h1]:font-bold [&>h1]:text-gray-900 [&>h1:first-child]:mt-0 [&>h2]:mt-3 [&>h2]:mb-2 [&>h2]:text-base [&>h2]:font-semibold [&>h2]:text-gray-800 [&>li]:text-sm [&>li]:leading-relaxed [&>ol]:mb-3 [&>ol]:ml-4 [&>ol]:list-decimal [&>ol]:space-y-2 [&>ol]:text-sm [&>ol]:text-gray-700 [&>p]:mb-3 [&>p]:text-sm [&>p]:leading-relaxed [&>p]:text-gray-700 [&>strong]:font-semibold [&>strong]:text-gray-900 [&>ul]:mb-3 [&>ul]:ml-4 [&>ul]:list-disc [&>ul]:space-y-1 [&>ul]:text-sm [&>ul]:text-gray-700">
              <Markdown>{message.text}</Markdown>
            </div>

            {isClient &&
              message.candidates &&
              message.candidates.length > 0 && (
                <Accordion type="single" collapsible className="mt-2 w-full">
                  {message.candidates.map((candidate, candidateIndex) => (
                    <AccordionItem
                      key={objectIdToString(candidate._id)}
                      value={`item-${candidateIndex}`}
                      className="border-blue/20 mb-2 rounded border bg-white"
                    >
                      <AccordionTrigger className="flex items-center px-3 py-2 hover:no-underline">
                        <div className="flex w-full items-center justify-between">
                          <Link
                            to={`/candidates/${objectIdToString(candidate._id)}`}
                            className="flex max-w-[60%] items-center gap-2 hover:underline"
                          >
                            {candidate.avatar ? (
                              <img
                                src={candidate.avatar}
                                alt={`${candidate.firstName} ${candidate.lastName}`}
                                className="h-8 w-8 shrink-0 rounded-full object-cover"
                              />
                            ) : (
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black">
                                <p className="text-sm text-white">
                                  {candidate.firstName[0]}
                                  {candidate.lastName[0]}
                                </p>
                              </div>
                            )}
                            <div className="overflow-hidden text-left">
                              <p className="truncate text-sm font-semibold">
                                {candidate.firstName} {candidate.lastName}
                              </p>
                              <p className="truncate text-xs text-black/50">
                                {candidate.education}
                              </p>
                            </div>
                          </Link>
                          <div className="flex items-center gap-1"></div>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-3 pb-3">
                        <div className="mb-2 ml-10 flex items-center justify-between gap-2">
                          {(candidate.score || 0) > 0 && (
                            <p className="text-sm text-black/70">
                              Match:{" "}
                              <span
                                className={`font-semibold ${
                                  candidate.score * 100 >= 90
                                    ? "text-green-600"
                                    : candidate.score * 100 >= 80
                                      ? "text-blue"
                                      : ""
                                }`}
                              >
                                {(candidate.score * 100).toFixed(0)}%
                              </span>
                            </p>
                          )}
                          <BookmarkToggle
                            candidateId={objectIdToString(candidate._id)}
                            isBookmarked={bookmarkedCandidateIds.includes(
                              objectIdToString(candidate._id),
                            )}
                            candidateName={`${candidate.firstName} ${candidate.lastName}`}
                          />
                        </div>
                        <div className="ml-10 space-y-2">
                          {candidate.city && (
                            <div className="flex items-center gap-2 text-sm text-black/70">
                              <div className="bg-blue/10 flex h-5 w-5 items-center justify-center rounded-full">
                                <MapPin className="text-blue h-3 w-3" />
                              </div>
                              <span>{candidate.city}</span>
                            </div>
                          )}
                          {getJobPreferences(candidate).length > 0 && (
                            <div className="flex items-center gap-2 text-sm text-black/70">
                              <div className="bg-blue/10 flex h-5 w-5 items-center justify-center rounded-full">
                                <Briefcase className="text-blue h-3 w-3" />
                              </div>
                              <span className="text-sm text-black/70">
                                {getJobPreferences(candidate).join(" / ")}
                              </span>
                            </div>
                          )}
                          <div className="mb-2 space-y-1">
                            {candidate.internship?.start &&
                              candidate.internship?.end && (
                                <p className="text-sm text-black/70">
                                  Internship Period:{" "}
                                  {candidate.internship.start instanceof Date
                                    ? candidate.internship.start.toLocaleDateString()
                                    : candidate.internship.start}{" "}
                                  -{" "}
                                  {candidate.internship.end instanceof Date
                                    ? candidate.internship.end.toLocaleDateString()
                                    : candidate.internship.end}
                                </p>
                              )}
                          </div>
                          {(candidate.seeking || candidate.description) && (
                            <p className="text-sm text-black/70">
                              {(
                                candidate.seeking ||
                                candidate.description ||
                                ""
                              ).substring(0, 150)}
                              {(
                                candidate.seeking ||
                                candidate.description ||
                                ""
                              ).length > 150
                                ? "..."
                                : ""}
                            </p>
                          )}
                          <div className="flex gap-4 pt-3">
                            {candidate.linkedinLink && (
                              <a
                                href={candidate.linkedinLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 text-sm"
                              >
                                <div className="bg-blue/10 flex h-6 w-6 items-center justify-center rounded-full">
                                  <Link2 className="text-blue h-3 w-3" />
                                </div>
                                <span className="text-blue hover:underline">
                                  LinkedIn
                                </span>
                              </a>
                            )}
                            {candidate.portfolioLink && (
                              <a
                                href={candidate.portfolioLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 text-sm"
                              >
                                <div className="bg-blue/10 flex h-6 w-6 items-center justify-center rounded-full">
                                  <Globe className="text-blue h-3 w-3" />
                                </div>
                                <span className="text-blue hover:underline">
                                  Portfolio
                                </span>
                              </a>
                            )}
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              )}
          </div>
        ),
      )}
      {errorMessage && (
        <div className="text-red mb-3 w-10/12 rounded-lg border border-rose-700 bg-rose-500 p-3">
          <div className="flex items-center gap-2">
            <OctagonAlert className="h-6 w-6 text-white" />
            <p className="text-sm text-white">{errorMessage}</p>
          </div>
        </div>
      )}
      {isSubmitting && (
        <div className="bg-blue/10 mr-auto mb-3 flex w-10/12 items-center gap-2 rounded-lg p-3">
          <LoaderCircle className="text-blue h-4 w-4 animate-spin" />
          <span className="text-sm text-black/70">Thinking...</span>
        </div>
      )}
    </>
  );
}
