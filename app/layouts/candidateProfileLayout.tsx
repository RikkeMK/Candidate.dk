import { useFetcher, Outlet } from "react-router";
import { useState, useEffect } from "react";
import { LoaderCircle } from "lucide-react";
import ChatBox from "~/components/Chatbot/ChatBox";
import { objectIdToString } from "~/lib/objectId";
import type { ChatMessage } from "~/layouts/appLayout";
import { Link } from "react-router";

/*===============================================
=     Candidate Profile Layout - ChatBox Only   =
===============================================*/

export default function CandidateProfileLayout() {
  const fetcher = useFetcher();
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  // Update messages when fetcher data changes
  useEffect(() => {
    if (fetcher.data?.response) {
      const assistantMessage: ChatMessage = {
        type: "assistant",
        text: fetcher.data.response,
        candidates: fetcher.data.similarCandidates || [],
      };

      setMessages((prevMessages) => [...prevMessages, assistantMessage]);
    }
  }, [fetcher.data]);

  return (
    <>
      <Outlet />

      <ChatBox
        isCandidateMode={true}
        title="Candidate Coach"
        placeholder="Type your message..."
        action="/my-profile"
        fetcher={fetcher}
        setMessages={setMessages}
      >
        {messages.map((message, index) =>
          message.type === "user" ? (
            <div
              key={index}
              className="bg-blue mb-3 ml-auto w-fit max-w-10/12 rounded-lg p-3 text-white"
            >
              <p className="text-sm">{message.text}</p>
            </div>
          ) : (
            <div
              key={index}
              className="bg-gray mr-auto mb-3 w-10/12 rounded-lg p-3"
            >
              <p className="text-sm">{message.text}</p>

              {message.candidates && message.candidates.length > 0 && (
                <div className="mt-2 pt-2">
                  <div className="mt-1 space-y-1">
                    {message.candidates.map((candidate) => (
                      <Link
                        to={`/candidates/${objectIdToString(candidate._id)}`}
                        key={objectIdToString(candidate._id)}
                      >
                        <div className="mb-2 flex gap-2 rounded bg-white p-2 text-xs">
                          <img
                            src={candidate.avatar}
                            alt={`${candidate.firstName} ${candidate.lastName}`}
                            className="h-8 w-8 rounded-full object-cover"
                          />
                          <div className="">
                            <p className="text-sm font-semibold">
                              {candidate.firstName} {candidate.lastName}
                            </p>
                            <p className="text-black/50">
                              {candidate.education}
                            </p>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ),
        )}
        {fetcher.state === "submitting" && (
          <LoaderCircle className="text-blue h-4 w-4 animate-spin" />
        )}
      </ChatBox>
    </>
  );
}
