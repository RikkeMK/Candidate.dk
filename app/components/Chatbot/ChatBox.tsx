import {
  LoaderCircle,
  Send,
  X,
  MessageCircle,
  Settings,
  ArrowLeft,
  SendHorizontal,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useEffect, useState, useRef } from "react";
import { Input } from "../ui/input";
import { useFetcher } from "react-router";
import { Badge } from "../ui/badge";
import { cn } from "../../lib/utils";

/*===============================================
=            ChatBox component            =
===============================================*/

/*===============================================
=            Badge categories  (Pre-prompt questions)         =
===============================================*/

const badgeCategories = [
  {
    key: "generelle",
    label: "Generelle",
    content: [
      "Hvad er vigtigt for dig i dit arbejdsliv?",
      "Hvad er dine styrker, og hvordan bruger du dem i dag?",
      "Hvad vil du gerne opnå i løbet af det næste år – og hvad forhindrer dig i det?",
      "Hvordan ser dit ideelle arbejdsliv ud?",
    ],
  },
  {
    key: "skills",
    label: "Skills",
    content: [
      "Hvilke 3 færdigheder er du mest stolt af?",
      "Beskriv et projekt, hvor du anvendte dine tekniske færdigheder effektivt.",
    ],
  },
  {
    key: "abilites",
    label: "Abilites",
    content: [
      "Nævn en situation, hvor du demonstrerede stærke problemløsningsevner.",
      "Hvordan håndterer du typisk feedback?",
    ],
  },
  {
    key: "profileOptimization",
    label: "Profile optimization",
    content: [
      "Hvordan kan jeg gøre min LinkedIn-profil mere attraktiv for rekrutteringsfolk?",
      "Hvilke nøgleord er vigtige for min branche?",
    ],
  },
];

/*===============================================
=            ChatBox component with props         =
===============================================*/

export default function ChatBox({
  title = "Recruiter assistant",
  avatar = "logos/small-logo.svg",
  placeholder = "Write your message...",
  action,
  children,
  isCandidateMode = false,
}: {
  title?: string;
  avatar?: string;
  placeholder?: string;
  action?: string;
  children?: React.ReactNode;
  isCandidateMode?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const fetcher = useFetcher();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<
    Array<{ role: string; content: string }>
  >([]);

  const [currentView, setCurrentView] = useState<"intro" | "chat" | "settings">(
    "chat",
  );
  const [activeBadgeCategory, setActiveBadgeCategory] = useState<string>(
    badgeCategories[0].key,
  );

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

  useEffect(() => {
    if (fetcher.data && fetcher.state === "idle") {
      if (fetcher.data.response) {
        // Add assistant's response to messages
        setMessages((prevMessages) => [
          ...prevMessages,
          { role: "assistant", content: fetcher.data.response },
        ]);
      }
      setInputValue(""); // Reset input
    }
  }, [fetcher.data, fetcher.state]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (inputValue.trim() === "") return;

    // Add user message to chat
    setMessages((prevMessages) => [
      ...prevMessages,
      { role: "user", content: inputValue },
    ]);

    // Submit form using fetcher
    fetcher.submit({ message: inputValue }, { method: "post", action: action });
  };

  const handleChatWithCoachClick = () => setCurrentView("chat");
  const handleBadgeClick = (categoryKey: string) =>
    setActiveBadgeCategory(categoryKey);

  const handleQuestionClick = (question: string) => {
    setInputValue(question);
    setCurrentView("chat");

    // Automatically send the question
    setTimeout(() => {
      // Add user message to chat
      setMessages((prevMessages) => [
        ...prevMessages,
        { role: "user", content: question },
      ]);

      // Submit using fetcher
      fetcher.submit({ message: question }, { method: "post", action: action });

      // Clear input after sending
      setInputValue("");
    }, 100);
  };

  // Auto Scrolling
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, fetcher.state]);

  // Add this useEffect to show a welcome message
  useEffect(() => {
    // If no messages and chat is opened for the first time
    if (isOpen && messages.length === 0 && currentView === "chat") {
      setMessages([
        {
          role: "assistant",
          content:
            "Hello! I'm your Candidate Coach. How can I help with your profile today?",
        },
      ]);
    }
  }, [isOpen, currentView]);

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
          <img
            src="logos/small-logo.svg"
            alt="candidate logo small white"
            className="w-6"
          />
        </motion.div>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="bg-background border-blue/20 fixed right-6 bottom-6 z-100 mx-auto flex min-h-10/12 w-5/6 max-w-lg origin-bottom-right flex-col rounded-xl border p-4 shadow-md lg:p-6"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2 }}
          >
            <div className="border-blue/20 flex items-center justify-between border-b pb-2 lg:pb-4">
              {currentView === "intro" ? (
                <div className="flex items-center gap-2">
                  <img
                    src="/logos/coach-icon.svg"
                    alt="Coach icon"
                    className="h-8 w-8 object-contain"
                  />
                  <div>
                    <p className="text-md text-foreground leading-tight font-medium lg:text-lg">
                      Chat with
                    </p>
                    <p className="text-md text-foreground leading-tight font-medium lg:text-lg">
                      Candidate Coach
                    </p>
                  </div>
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

            {currentView === "intro" && (
              <div className="flex flex-1 flex-col overflow-hidden">
                <div className="flex-grow overflow-y-auto py-3 pr-1">
                  <div className="mb-4 rounded-lg bg-[#242887] p-4 text-left text-white shadow-sm">
                    <p className="text-md mb-3 text-center leading-relaxed font-normal sm:text-sm">
                      As a career coach, I can optimize your profile, provide
                      personal career guidance, and create value in your job
                      search.
                    </p>
                    <button
                      onClick={handleChatWithCoachClick}
                      className="inline-flex w-full items-center justify-center rounded-md bg-white px-3 py-4 text-xs font-medium text-[#242887] shadow-sm transition-colors hover:bg-gray-50 sm:text-sm"
                    >
                      Chat with Coach
                      <SendHorizontal className="ml-1.5 h-5 w-5 text-[#242887]" />
                    </button>
                  </div>

                  <div className="mb-4 flex flex-wrap gap-1.5 sm:gap-2">
                    {badgeCategories.map((category) => (
                      <Badge
                        key={category.key}
                        variant={
                          activeBadgeCategory === category.key
                            ? "default"
                            : "outline"
                        }
                        className={cn(
                          "cursor-pointer px-3 py-1 text-[11px] whitespace-nowrap shadow-sm transition-colors sm:text-xs",
                          activeBadgeCategory === category.key
                            ? "bg-[#242887] text-white hover:bg-[#1c2065]"
                            : "border-gray-300 bg-white text-gray-600 hover:bg-gray-100",
                        )}
                        onClick={() => handleBadgeClick(category.key)}
                      >
                        {category.label}
                      </Badge>
                    ))}
                  </div>

                  <div className="space-y-1 sm:space-y-1.5">
                    {badgeCategories
                      .find((cat) => cat.key === activeBadgeCategory)
                      ?.content.map((item, index) => (
                        <p
                          key={`${activeBadgeCategory}-${index}`}
                          onClick={() => handleQuestionClick(item)}
                          className="cursor-pointer border-b border-gray-200 p-1.5 text-[11px] text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 sm:p-2 sm:text-xs"
                        >
                          {item}
                        </p>
                      ))}
                  </div>
                </div>
                <div className="mt-auto w-full rounded-lg bg-[#242887] p-0.5 sm:p-1">
                  <div className="flex w-full justify-evenly">
                    <button
                      onClick={() => handleBottomNavClick("chat")}
                      className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-md p-1.5 text-white transition-colors duration-150 hover:bg-white/10 sm:p-2"
                    >
                      <MessageCircle className="h-7 w-7" />
                      <span className="mt-0.5 text-[10px] font-medium sm:text-xs">
                        Chat
                      </span>
                    </button>
                    <button
                      onClick={() => handleBottomNavClick("settings")}
                      className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-md p-1.5 text-white transition-colors duration-150 hover:bg-white/10 sm:p-2"
                    >
                      <Settings className="h-7 w-7" />
                      <span className="mt-0.5 text-[10px] font-medium sm:text-xs">
                        Settings
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {currentView === "chat" && (
              <>
                <div
                  className="no-scrollbar my-2 flex-1 flex-col overflow-x-hidden overflow-y-auto lg:my-4"
                  style={{ maxHeight: "60vh", display: "flex" }}
                >
                  {messages.map((message, index) => (
                    <div
                      key={index}
                      className={`flex ${message.role === "user" ? "justify-end" : "justify-start"} mb-2`}
                    >
                      <div
                        className={`max-w-[75%] rounded-lg p-3 ${
                          message.role === "user"
                            ? "bg-blue text-white"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {message.content}
                      </div>
                    </div>
                  ))}

                  {/* Show loading indicator when fetching */}
                  {fetcher.state === "submitting" && (
                    <div className="mb-2 flex justify-start">
                      <div className="rounded-lg bg-gray-100 p-3">
                        <LoaderCircle className="h-5 w-5 animate-spin text-gray-400" />
                      </div>
                    </div>
                  )}

                  {/* This is the element that we'll scroll to */}
                  <div ref={messagesEndRef} />
                </div>

                <form onSubmit={handleSubmit} className="mt-auto">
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
                      disabled={fetcher.state === "submitting"}
                    >
                      {fetcher.state === "submitting" ? (
                        <LoaderCircle className="h-4 w-4 animate-spin text-white" />
                      ) : (
                        <Send className="h-4 w-4 text-white" />
                      )}
                    </button>
                  </div>
                </form>
              </>
            )}

            {currentView === "settings" && (
              <div className="flex flex-1 flex-col py-3">
                <div className="mb-3 flex items-center border-b border-gray-200 pb-2">
                  <button
                    onClick={() =>
                      setCurrentView(isCandidateMode ? "intro" : "chat")
                    }
                    className="mr-2 rounded-md p-1 text-gray-600 hover:bg-gray-200"
                    aria-label="Back"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  <p className="text-md text-foreground flex-grow text-center font-semibold lg:text-lg">
                    Settings
                  </p>
                  <div className="w-7"></div>
                </div>
                <div className="mt-2 flex-grow text-center text-sm text-gray-600">
                  Settings content will go here.
                </div>
                <div className="mt-auto w-full rounded-lg bg-[#242887] p-0.5 sm:p-1">
                  <div className="flex w-full justify-evenly">
                    <button
                      onClick={() => handleBottomNavClick("chat")}
                      className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-md p-1.5 text-white transition-colors duration-150 hover:bg-white/10 sm:p-2"
                    >
                      <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5" />
                      <span className="mt-0.5 text-[10px] font-medium sm:text-xs">
                        Chat
                      </span>
                    </button>
                    <button
                      onClick={() => {
                        /* Potentially stay on settings or go to intro */
                      }}
                      className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-md bg-white/5 p-1.5 text-white transition-colors duration-150 hover:bg-white/10 sm:p-2"
                    >
                      <Settings className="h-4 w-4 sm:h-5 sm:w-5" />
                      <span className="mt-0.5 text-[10px] font-medium sm:text-xs">
                        Settings
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
