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
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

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

  const toggleChat = () => {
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

  // Ensure input is focusable when switching to chat view
  useEffect(() => {
    if (currentView === "chat" && inputRef.current) {
      // Small delay to ensure DOM is ready
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [currentView]);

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

  // Handle click on the input to ensure it gets focus
  const handleInputClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    inputRef.current?.focus();
  };

  return (
    <div className="relative">
      {/* Floating button */}
      {!isOpen && (
        <motion.div
          className="bg-blue fixed right-6 bottom-6 z-[100] flex h-14 w-14 cursor-pointer items-center justify-center rounded-t-full rounded-l-full"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          animate={isOpen ? { opacity: 0 } : { opacity: 1 }}
          onClick={toggleChat}
        >
          <img src={avatar} alt="candidate logo small white" className="w-6" />
        </motion.div>
      )}

      {/* Chat panel - rendered directly without additional dialog wrapper */}
      {isOpen && (
        <div
          className="bg-background border-blue/20 fixed right-6 bottom-6 z-[100] mx-auto flex max-h-11/12 min-h-10/12 w-5/6 max-w-lg origin-bottom-right flex-col rounded-xl border p-4 shadow-md lg:p-6"
          role="dialog"
          aria-modal="false"
          aria-labelledby="chatbox-title"
          // Prevent clicks inside the chatbox from bubbling up
          onClick={(e) => e.stopPropagation()}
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
            ) : currentView === "chat" ? (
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
                <h2
                  id="chatbox-title"
                  className="text-foreground font-medium italic lg:text-lg"
                >
                  {title}
                </h2>
              </div>
            ) : currentView === "settings" ? (
              <div className="flex flex-1 items-center">
                <BackButton onClick={handleBackNavigation} />
                <h2
                  id="chatbox-title"
                  className="text-foreground flex-grow text-center font-medium lg:text-lg"
                >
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
                <h2
                  id="chatbox-title"
                  className="text-foreground font-medium italic lg:text-lg"
                >
                  {title}
                </h2>
              </div>
            )}
            <button
              onClick={toggleChat}
              className="text-foreground hover:text-blue cursor-pointer"
              aria-label="Close chat"
            >
              <X />
            </button>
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
              >
                {/* Hidden field to pass route context */}
                <input type="hidden" name="routeContext" value={routeContext} />
                <input type="hidden" name="currentPath" value={currentPath} />

                <div className="flex w-full items-center gap-2">
                  <div className="flex-1">
                    <Input
                      ref={inputRef}
                      className="lg:h-10"
                      type="text"
                      name="message"
                      placeholder={contextualPlaceholder}
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onClick={handleInputClick}
                      required
                      autoComplete="off"
                      // Ensure this input can receive focus
                      tabIndex={0}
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
        </div>
      )}
    </div>
  );
}
