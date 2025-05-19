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
import { useEffect, useState } from "react";
import { Input } from "../ui/input";
import { useFetcher } from "react-router";
import { Badge } from "../ui/badge";
import { cn } from "../../lib/utils";
import BackButton from "./BackButton";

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

  const [currentView, setCurrentView] = useState<"intro" | "chat" | "settings">(
    isCandidateMode ? "intro" : "chat",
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
    if (fetcher.state === "idle") {
      setInputValue(""); // this resets the input fields value after chat submission
    }
  }, [fetcher.state]);

  const handleChatWithCoachClick = () => setCurrentView("chat");
  const handleBadgeClick = (categoryKey: string) =>
    setActiveBadgeCategory(categoryKey);

  const handleQuestionClick = (question: string) => {
    setInputValue(question);
    setCurrentView("chat");
  };

  const handleBottomNavClick = (view: "chat" | "settings") =>
    setCurrentView(view);

  const handleBackToIntro = () => setCurrentView("intro");

  const handleBackFromSettings = () => {
    if (isCandidateMode) {
      setCurrentView("intro");
    } else {
      setCurrentView("chat");
    }
  };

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
              ) : /*===============================================
                =          Back button for intro view           =
                ===============================================*/

              currentView === "chat" ? (
                <div className="flex flex-1 items-center gap-1 lg:gap-2">
                  {isCandidateMode && (
                    <BackButton onClick={handleBackToIntro} />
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
                  <BackButton onClick={handleBackFromSettings} />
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

            {/*===============================================
              =          Chat view           =
              ===============================================*/}

            {currentView === "chat" && (
              <>
                <div className="no-scrollbar my-2 flex-1 space-y-2 overflow-y-auto lg:my-4">
                  {children}
                </div>

                <fetcher.Form action={action} method="post" className="mt-auto">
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
                      {fetcher.state === "submitting" ? (
                        <LoaderCircle className="h-4 w-4 animate-spin text-white" />
                      ) : (
                        <Send className="h-4 w-4 text-white" />
                      )}
                    </button>
                  </div>
                </fetcher.Form>
              </>
            )}

            {/*===============================================
              =          Settings view           =
              ===============================================*/}

            {currentView === "settings" && (
              <div className="flex flex-1 flex-col py-3"></div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
