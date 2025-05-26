import { Send, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Input } from "../ui/input";
import BackButton from "./BackButton";
import ChatBoxIntroView from "./ChatBoxIntroView";
import ChatBoxSettingsView from "./ChatBoxSettingsView";
import avatarLogo from "/logos/small-logo.svg";
import type { ChatMessage } from "~/layouts/appLayout";

/*===============================================
=            ChatBox component            =
===============================================*/

export default function ChatBox({
  title = "Recruiter assistant",
  avatar = avatarLogo,
  placeholder = "Write your message...",
  action,
  children,
  isCandidateMode = false,
  fetcher,
  setMessages,
  routeContext, // New prop for route context
  currentPath, // New prop for current path
}: {
  title?: string;
  avatar?: string;
  placeholder?: string;
  action?: string;
  children?: React.ReactNode;
  isCandidateMode?: boolean;
  fetcher?: any;
  setMessages?: Function;
  routeContext?: string; // Add route context prop
  currentPath?: string; // Add current path prop
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const fetch = fetcher;
  const chatContainerRef = useRef<HTMLDivElement>(null); // Reference to the chat container

  const [currentView, setCurrentView] = useState<"intro" | "chat" | "settings">(
    isCandidateMode ? "intro" : "chat",
  );
  const [activeBadgeCategory, setActiveBadgeCategory] =
    useState<string>("generelle");

  // Update placeholder based on route context
  const getContextualPlaceholder = () => {
    switch (routeContext) {
      case "general-info":
        return "Ask about editing your general information...";
      case "skills-editing":
        return "Ask about your skills and how to improve them...";
      case "project-creation":
      case "project-editing":
        return "Ask about showcasing your projects...";
      case "timeline-editing":
        return "Ask about your experience timeline...";
      case "introduction-editing":
        return "Ask about writing a compelling introduction...";
      case "video-editing":
        return "Ask about creating an effective video introduction...";
      default:
        return placeholder;
    }
  };

  const contextualPlaceholder = getContextualPlaceholder();

  const toggleChat = (e?: React.MouseEvent) => {
    console.log("ChatBox toggle clicked!", e); // Debug log

    // Prevent the click from bubbling up to parent elements (like dialog overlay)
    if (e) {
      e.stopPropagation();
      e.preventDefault();
      e.nativeEvent.stopImmediatePropagation(); // Stop all event propagation
    }

    setIsOpen(!isOpen);
    if (!isOpen) {
      if (isCandidateMode) {
        setCurrentView("intro");
      } else {
        setCurrentView("chat");
      }
    }
  };

  // Function to scroll to the bottom of the chat container
  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  };

  // Scroll to the bottom when new messages are added
  useEffect(() => {
    setTimeout(scrollToBottom, 100);
  }, [children]);

  useEffect(() => {
    if (fetch && fetch.state === "idle") {
      setInputValue(""); // this resets the input fields value after chat submission
    }
  }, [fetch?.state]);

  const handleBackNavigation = () => {
    setCurrentView("intro");
  };

  const handleChatWithCoachClick = () => setCurrentView("chat");
  const handleBadgeClick = (categoryKey: string) =>
    setActiveBadgeCategory(categoryKey);

  const handleQuestionClick = (question: string) => {
    setInputValue(question);
    setCurrentView("chat");
  };

  const handleBottomNavClick = (view: "chat" | "settings") =>
    setCurrentView(view);

  return (
    <div className="">
      {!isOpen && (
        <motion.div
          className="bg-blue fixed right-6 bottom-6 flex h-14 w-14 cursor-pointer items-center justify-center rounded-t-full rounded-l-full"
          style={{ zIndex: 99999 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          animate={isOpen ? { opacity: 0 } : { opacity: 1 }}
          onClick={(e) => toggleChat(e)}
          onMouseDown={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <img src={avatar} alt="candidate logo small white" className="w-6" />
        </motion.div>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="bg-background border-blue/20 fixed right-6 bottom-6 mx-auto flex max-h-11/12 min-h-10/12 w-5/6 max-w-lg origin-bottom-right flex-col rounded-xl border p-4 shadow-md lg:p-6"
            style={{ zIndex: 99999 }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="border-blue/20 flex items-center justify-between border-b pb-2 lg:pb-4">
              {/* Add route context indicator if needed */}
              {routeContext && routeContext !== "profile-overview" && (
                <div className="mb-1 text-xs text-gray-500">
                  Context: {routeContext.replace("-", " ")}
                </div>
              )}

              {currentView === "intro" ? (
                <div className="flex items-center gap-1 lg:gap-2">
                  <div className="bg-blue flex h-6 w-6 items-center justify-center rounded-full lg:h-7 lg:w-7">
                    <img
                      src={avatar}
                      alt="Avatar"
                      className="h-4 w-4 lg:h-5 lg:w-5"
                    />
                  </div>
                </div>
              ) : /*===============================================
                =          Back button for intro view           =
                ===============================================*/

              currentView === "chat" ? (
                <div className="flex flex-1 items-center gap-1 lg:gap-2">
                  {isCandidateMode && (
                    <BackButton onClick={handleBackNavigation} />
                  )}
                  <div className="bg-blue flex h-6 w-6 items-center justify-center rounded-full lg:h-7 lg:w-7">
                    <img
                      src={avatar}
                      alt="Avatar"
                      className="h-4 w-4 rounded-full lg:h-5 lg:w-5"
                    />
                  </div>
                  <h2 className="text-foreground font-medium italic lg:text-lg">
                    {title}
                  </h2>
                </div>
              ) : /*===============================================
                =          Back button for settings view           =
                ===============================================*/

              currentView === "settings" ? (
                <div className="flex flex-1 items-center">
                  <BackButton onClick={handleBackNavigation} />
                  <h2 className="text-foreground flex-grow text-center font-medium lg:text-lg">
                    Settings
                  </h2>
                  <div className="w-6"></div>
                </div>
              ) : (
                <div className="flex items-center gap-1 lg:gap-2">
                  <div className="bg-blue flex h-6 w-6 items-center justify-center rounded-full lg:h-7 lg:w-7">
                    <img
                      src={avatar}
                      alt="Avatar"
                      className="h-4 w-4 rounded-full lg:h-5 lg:w-5"
                    />
                  </div>
                  <h2 className="text-foreground font-medium italic lg:text-lg">
                    {title}
                  </h2>
                </div>
              )}
              <X
                className="text-foreground hover:text-blue cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleChat(e);
                }}
              />
            </div>

            {/*===============================================
              =          Intro view           =
              ===============================================*/}

            {currentView === "intro" && (
              <ChatBoxIntroView
                activeBadgeCategory={activeBadgeCategory}
                onChatWithCoachClick={handleChatWithCoachClick}
                onBadgeClick={handleBadgeClick}
                onQuestionClick={handleQuestionClick}
                onBottomNavClick={handleBottomNavClick}
              />
            )}

            {/*===============================================
              =          Chat view           =
              ===============================================*/}

            {currentView === "chat" && (
              <>
                <div
                  ref={chatContainerRef}
                  className="no-scrollbar my-2 flex-1 space-y-2 overflow-y-auto lg:my-4"
                >
                  {children}
                </div>

                <fetch.Form
                  action={action}
                  method="post"
                  className="mt-auto"
                  onSubmit={() => {
                    setMessages?.((prevMessages: ChatMessage[]) => [
                      ...prevMessages,
                      { type: "user", text: inputValue },
                    ]);
                  }}
                  onMouseDown={(e) => e.stopPropagation()}
                  onFocus={(e) => e.stopPropagation()}
                >
                  {/* Hidden field to pass route context */}
                  <input
                    type="hidden"
                    name="routeContext"
                    value={routeContext}
                  />
                  <input type="hidden" name="currentPath" value={currentPath} />

                  <div className="flex w-full items-center gap-2">
                    <div className="flex-1">
                      <Input
                        className="lg:h-10"
                        type="text"
                        name="message"
                        placeholder={contextualPlaceholder}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        required
                        autoComplete="off"
                        onFocus={(e) => e.stopPropagation()}
                        onKeyDown={(e) => e.stopPropagation()}
                        onMouseDown={(e) => e.stopPropagation()}
                        tabIndex={0}
                        autoFocus={false}
                      />
                    </div>
                    <button
                      type="submit"
                      className="bg-blue flex items-center justify-center rounded-full p-2 lg:p-3"
                    >
                      <Send className="h-4 w-4 text-white" />
                    </button>
                  </div>
                </fetch.Form>
              </>
            )}

            {/*===============================================
              =          Settings view           =
              ===============================================*/}

            {currentView === "settings" && <ChatBoxSettingsView />}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
