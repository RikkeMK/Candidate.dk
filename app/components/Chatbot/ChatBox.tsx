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

/*===============================================
=            ChatBox component with props         =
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
  messages = [],
  onSubmit,
}: {
  title?: string;
  avatar?: string;
  placeholder?: string;
  action?: string;
  children?: React.ReactNode;
  isCandidateMode?: boolean;
  fetcher?: any;
  setMessages?: Function;
  messages?: ChatMessage[];
  onSubmit?: (input: string) => void;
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
          className="bg-blue fixed right-6 bottom-6 z-[var(--z-chat-icon)] flex h-14 w-14 cursor-pointer items-center justify-center rounded-t-full rounded-l-full"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          animate={isOpen ? { opacity: 0 } : { opacity: 1 }}
          onClick={toggleChat}
        >
          <img src={avatar} alt="candidate logo small white" className="w-6" />
        </motion.div>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="bg-background border-blue/20 fixed right-6 bottom-6 z-100 mx-auto flex max-h-11/12 min-h-10/12 w-5/6 max-w-lg origin-bottom-right flex-col rounded-xl border p-4 shadow-md lg:p-6"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2 }}
          >
            <div className="border-blue/20 flex items-center justify-between border-b pb-2 lg:pb-4">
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
                onClick={toggleChat}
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

                {onSubmit ? (
                  // Use custom streaming submission
                  <form
                    className="mt-auto"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (inputValue.trim() === "") return;
                      // Optimistic update moved to parent (my-profile.tsx handleStreamingSubmit)
                      // setMessages?.((prevMessages: ChatMessage[]) => [
                      //   ...prevMessages,
                      //   { type: "user", text: inputValue, candidates: [] },
                      // ]);
                      onSubmit(inputValue);
                      setInputValue("");
                    }}
                  >
                    <div className="flex w-full items-center gap-2">
                      <div className="flex-1">
                        <Input
                          className="lg:h-10"
                          type="text"
                          name="message"
                          placeholder={placeholder}
                          value={inputValue}
                          onChange={(e) => setInputValue(e.target.value)}
                          required
                          autoComplete="off"
                        />
                      </div>
                      <button
                        type="submit"
                        className="bg-blue flex items-center justify-center rounded-full p-2 lg:p-3"
                      >
                        <Send className="h-4 w-4 text-white" />
                      </button>
                    </div>
                  </form>
                ) : (
                  // Use regular fetcher form
                  <fetch.Form
                    action={action}
                    method="post"
                    className="mt-auto"
                    onSubmit={() => {
                      if (inputValue.trim() === "") return;
                      setMessages?.((prevMessages: ChatMessage[]) => [
                        ...prevMessages,
                        { type: "user", text: inputValue, candidates: [] },
                      ]);
                    }}
                  >
                    {/* Hidden input for message history (for non-streaming form) */}
                    <input
                      type="hidden"
                      name="messagesHistory"
                      value={JSON.stringify(
                        messages.map((msg) => ({
                          type: msg.type,
                          text: msg.text,
                        })),
                      )}
                    />
                    <div className="flex w-full items-center gap-2">
                      <div className="flex-1">
                        <Input
                          className="lg:h-10"
                          type="text"
                          name="message"
                          placeholder={placeholder}
                          value={inputValue}
                          onChange={(e) => setInputValue(e.target.value)}
                          required
                          autoComplete="off"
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
                )}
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
