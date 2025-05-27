import { useFetcher, Outlet, useLocation, Link } from "react-router";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { LoaderCircle } from "lucide-react";
import ChatBox from "~/components/Chatbot/ChatBox";
import { objectIdToString } from "~/lib/objectId";
import type { ChatMessage } from "~/layouts/appLayout";

/*===============================================
=     Candidate Profile Layout - ChatBox Only   =
===============================================*/

// Route context mapping - clean and maintainable
const ROUTE_CONTEXTS = {
  "/my-profile": "profile-overview",
  "/my-profile/": "profile-overview",
  "/my-profile/general": "general-info",
  "/my-profile/edit-skills": "skills-editing",
  "/my-profile/add-project": "project-creation",
  "/my-profile/edit-project": "project-editing",
  "/my-profile/edit-timeline": "timeline-editing",
  "/my-profile/edit-introduction": "introduction-editing",
  "/my-profile/edit-attachments": "attachments-editing",
  "/my-profile/edit-get-to-know-me": "personality-editing",
  "/my-profile/edit-video": "video-editing",
  "/my-profile/edit-avatarimage": "avatar-editing",
  "/my-profile/edit-coverimage": "cover-editing",
  "/my-profile/edit-internship-period": "internship-editing",
} as const;

const getRouteContext = (pathname: string): string => {
  // Try exact match first
  if (ROUTE_CONTEXTS[pathname as keyof typeof ROUTE_CONTEXTS]) {
    return ROUTE_CONTEXTS[pathname as keyof typeof ROUTE_CONTEXTS];
  }

  // For dynamic routes like /my-profile/edit-project/[slug]
  for (const [route, context] of Object.entries(ROUTE_CONTEXTS)) {
    if (pathname.startsWith(route) && route !== "/my-profile/") {
      return context;
    }
  }

  return "profile-section";
};

export default function CandidateProfileLayout() {
  const fetcher = useFetcher();
  const location = useLocation();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(
    null,
  );

  // Create a dedicated portal container
  // In your candidateProfileLayout.tsx - simplify the portal container:
  useEffect(() => {
    const container = document.createElement("div");
    container.id = "chatbox-portal";
    container.setAttribute("data-chatbox-portal", "true");
    container.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 999999;
    isolation: isolate;
  `;

    // Remove all the event listeners - FocusScope should handle this
    document.body.appendChild(container);
    setPortalContainer(container);

    return () => {
      if (document.body.contains(container)) {
        document.body.removeChild(container);
      }
    };
  }, []);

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

  // Get route context for the ChatBox
  const routeContext = getRouteContext(location.pathname);

  return (
    <>
      <Outlet />

      {/* Portal ChatBox to dedicated container */}
      {portalContainer &&
        createPortal(
          <div style={{ pointerEvents: "auto" }}>
            <ChatBox
              isCandidateMode={true}
              title="Candidate Coach"
              placeholder="Type your message..."
              action="/my-profile"
              fetcher={fetcher}
              setMessages={setMessages}
              routeContext={routeContext}
              currentPath={location.pathname}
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
          </div>,
          portalContainer,
        )}
    </>
  );
}
