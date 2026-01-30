import { Send, SlidersHorizontal, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Textarea } from "../ui/textarea";
import { ScrollArea } from "../ui/scroll-area";
import BackButton from "./BackButton";
import ChatBoxIntroView from "./ChatBoxIntroView";
import ChatBoxSettingsView from "./ChatBoxSettingsView";
import ChatNotification from "./ChatNotification";
import avatarLogo from "/logos/small-logo.svg";
import type { ChatMessage } from "~/layouts/appLayout";
import { getTheme } from "~/utils/chatThemes";
import { Input } from "../ui/input";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../ui/accordion";

/*===============================================
=            ChatBox component            =
===============================================*/

// typescript usage
// Define a flexible language type that works with both full and lean documents
type FlexibleLanguage = {
  _id: any;
  title: string;
};

// typescript usage
type ChatBoxUser = {
  _id: any;
  firstName: string;
  lastName: string;
};

// typescript usage
// Define type for recruiter filters
type Filters = {
  seekingJob: string[];
  education: string[];
};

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
  allLanguages = [],
  messages = [],
  onSubmit,
  user,
  currentLanguage,
  onLanguageChange,
  onThemeChange,
  currentThemeName,
  filters = { seekingJob: [], education: [] },
  setFilters = () => {},
}: { // typescript usage
  title?: string;
  avatar?: string;
  placeholder?: string;
  action?: string;
  children?: React.ReactNode;
  isCandidateMode?: boolean;
  fetcher?: any;
  setMessages?: Function;
  allLanguages?: FlexibleLanguage[];
  messages?: ChatMessage[];
  onSubmit?: (input: string) => void;
  user?: ChatBoxUser;
  currentLanguage?: string;
  onLanguageChange?: (newLanguage: string) => void;
  onThemeChange?: (newTheme: string) => void;
  currentThemeName?: string;
  filters?: Filters;
  setFilters?: React.Dispatch<React.SetStateAction<Filters>>;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const fetch = fetcher;
  const chatContainerRef = useRef<HTMLDivElement>(null); // typescript usage
  const textareaRef = useRef<HTMLTextAreaElement>(null); // typescript usage
  const [showNotification, setShowNotification] = useState(true);

  const [currentView, setCurrentView] = useState<"intro" | "chat" | "settings">(
    isCandidateMode ? "intro" : "chat",
  );

  const [activeBadgeCategory, setActiveBadgeCategory] =
    useState<string>("general");

  // Modtag tema-navn som prop og udled currentTheme objektet
  const currentTheme = getTheme(currentThemeName || "default-blue");

  const toggleChat = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      if (isCandidateMode) {
        setCurrentView("intro");
      } else {
        setCurrentView("chat");
      }
      // Hide notification when chat is opened
      setShowNotification(false);
    }
  };

  const handleNotificationChatClick = () => {
    setIsOpen(true);
    if (isCandidateMode) {
      setCurrentView("intro");
    } else {
      setCurrentView("chat");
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

  const handleBackNavigation = () => {
    setCurrentView("intro");
  };

  const handleChatWithCoachClick = () => setCurrentView("chat");
  const handleBadgeClick = (categoryKey: string) => // typescript usage
    setActiveBadgeCategory(categoryKey);
  const handleQuestionClick = (question: string) => { // typescript usage
    setInputValue(question);
    setCurrentView("chat");
  };
  const handleBottomNavClick = (view: "chat" | "settings") =>
    setCurrentView(view);

  const handleTextareaKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>, // typescript usage
  ) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      // Submit the form
      const form = e.currentTarget.closest("form") as HTMLFormElement; // typescript usage
      if (form) {
        form.requestSubmit();
      }
    }
  };

  return (
    <div className="">
      {/* Chat Notification */}
      {!isOpen && (
        <ChatNotification
          isVisible={showNotification}
          onDismiss={() => setShowNotification(false)}
          onChatClick={handleNotificationChatClick}
          isCandidateMode={isCandidateMode}
        />
      )}

      {!isOpen && (
        <motion.div
          className="fixed right-6 bottom-6 z-[var(--z-chat-icon)] flex h-14 w-14 cursor-pointer items-center justify-center rounded-t-full rounded-l-full"
          style={{ backgroundColor: currentTheme.colors.accent }}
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
            className="fixed right-6 bottom-6 z-100 mx-auto flex max-h-11/12 min-h-10/12 w-5/6 max-w-lg origin-bottom-right flex-col rounded-xl border p-4 shadow-md lg:p-6"
            style={{
              backgroundColor: currentTheme.colors.primary,
              borderColor: currentTheme.colors.border,
            }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2 }}
          >
            <div
              className="flex items-center justify-between border-b pb-2 lg:pb-4"
              style={{ borderColor: currentTheme.colors.border }}
            >
              {currentView === "intro" ? (
                <div className="flex items-center gap-1 lg:gap-2">
                  <div
                    className="flex h-6 w-6 items-center justify-center rounded-full lg:h-7 lg:w-7"
                    style={{ backgroundColor: currentTheme.colors.accent }}
                  >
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
                    <BackButton
                      onClick={handleBackNavigation}
                      theme={currentTheme}
                    />
                  )}
                  <div
                    className="flex h-6 w-6 items-center justify-center rounded-full lg:h-7 lg:w-7"
                    style={{ backgroundColor: currentTheme.colors.accent }}
                  >
                    <img
                      src={avatar}
                      alt="Avatar"
                      className="h-4 w-4 rounded-full lg:h-5 lg:w-5"
                    />
                  </div>
                  <h2
                    className="font-medium italic lg:text-lg"
                    style={{ color: currentTheme.colors.text }}
                  >
                    {title}
                  </h2>
                </div>
              ) : /*===============================================
                =          Back button for settings view           =
                ===============================================*/

              currentView === "settings" ? (
                <div className="flex flex-1 items-center">
                  <BackButton
                    onClick={handleBackNavigation}
                    theme={currentTheme}
                  />
                  <h2
                    className="flex-grow text-center font-medium lg:text-lg"
                    style={{ color: currentTheme.colors.text }}
                  >
                    Settings
                  </h2>
                  <div className="w-6"></div>
                </div>
              ) : (
                <div className="flex items-center gap-1 lg:gap-2">
                  <div
                    className="flex h-6 w-6 items-center justify-center rounded-full lg:h-7 lg:w-7"
                    style={{ backgroundColor: currentTheme.colors.accent }}
                  >
                    <img
                      src={avatar}
                      alt="Avatar"
                      className="h-4 w-4 rounded-full lg:h-5 lg:w-5"
                    />
                  </div>
                  <h2
                    className="font-medium italic lg:text-lg"
                    style={{ color: currentTheme.colors.text }}
                  >
                    {title}
                  </h2>
                </div>
              )}
              <X
                className="cursor-pointer"
                style={{ color: currentTheme.colors.text }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = currentTheme.colors.accent;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = currentTheme.colors.text;
                }}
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
                theme={currentTheme}
                language={currentLanguage || "english"}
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
                  {!isCandidateMode && (
                    <>
                      <div className="sticky top-0 z-10 bg-white pb-px">
                        <RecruiterFilters
                          filters={filters}
                          setFilters={setFilters}
                        />
                      </div>
                      <RecruiterPrompts
                        user={user}
                        onPromptClick={(prompt) => {
                          setInputValue(prompt);
                        }}
                      />
                    </>
                  )}
                  {children}
                </div>
                {fetch && action ? (
                  <fetch.Form
                    action={action}
                    method="post"
                    className="mt-auto"
                    onSubmit={() => {
                      setMessages?.((prevMessages: ChatMessage[]) => [ // typescript usage
                        ...prevMessages,
                        { type: "user", text: inputValue },
                      ]);
                      setInputValue("");
                    }}
                  >
                    {/* Hidden inputs for message history and filters */}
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
                    <input
                      type="hidden"
                      name="filters"
                      value={JSON.stringify(filters)}
                    />
                    <div className="flex w-full items-end gap-2">
                      <div className="flex-1">
                        <Textarea
                          ref={textareaRef}
                          className="no-scrollbar max-h-[120px] min-h-[40px] resize-none whitespace-pre-wrap lg:text-base"
                          name="message"
                          placeholder={placeholder}
                          value={inputValue}
                          onChange={(e) => {
                            setInputValue(e.target.value);
                          }}
                          onKeyDown={handleTextareaKeyDown}
                          required
                          disabled={
                            fetch?.state === "submitting" ||
                            fetch?.state === "loading"
                          }
                        />
                      </div>
                      <button
                        type="submit"
                        className="bg-blue flex cursor-pointer items-center justify-center rounded-full p-2 lg:p-3"
                        disabled={
                          fetch?.state === "submitting" ||
                          fetch?.state === "loading"
                        }
                      >
                        <Send className="h-4 w-4 text-white" />
                      </button>
                    </div>
                  </fetch.Form>
                ) : (
                  <form
                    className="mt-auto"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (inputValue.trim() === "" || !onSubmit) return;
                      onSubmit(inputValue);
                      setInputValue("");
                    }}
                  >
                    <input
                      type="hidden"
                      name="language"
                      value={currentLanguage || "english"}
                    />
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
                          style={{
                            backgroundColor: currentTheme.colors.secondary,
                            borderColor: currentTheme.colors.border,
                            color: currentTheme.colors.text,
                          }}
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
                        className="flex items-center justify-center rounded-full p-2 lg:p-3"
                        style={{ backgroundColor: currentTheme.colors.accent }}
                      >
                        <Send className="h-4 w-4 text-white" />
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}

            {/*===============================================
              =          Settings view           =
              ===============================================*/}

            {currentView === "settings" && (
              <ChatBoxSettingsView
                allLanguages={allLanguages}
                initialLanguage={currentLanguage || "english"}
                onLanguageChange={onLanguageChange}
                initialTheme={currentThemeName || "default-blue"}
                onThemeChange={onThemeChange}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function RecruiterPrompts({
  onPromptClick,
  user,
}: {
  onPromptClick: (prompt: string) => void; // typescript usage
  user?: ChatBoxUser;
}) {
  const prompts = [
    "Find candidates based on my profile description",
    "Find me a webdeveloper with passion for coding",
    "What is candidate.dk about?",
  ];

  return (
    <div className="bg-blue/10 mr-auto mb-3 w-10/12 rounded-lg p-3 text-sm">
      <p className="mb-2">{`👋 Hello ${user?.firstName ?? "there"}! I'm your recruitment assistant. How can I help you find candidates today? I can reply in both English and Danish.`}</p>
      <p className="mb-2">Try one of these prompts to get started:</p>
      {prompts.map((prompt, index) => (
        <button
          key={index}
          className="border-blue/20 mb-2 w-full cursor-pointer rounded border bg-white p-2 text-left text-sm"
          onClick={() => onPromptClick(prompt)}
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}

export function RecruiterFilters({
  filters,
  setFilters,
}: { // typescript usage
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
}) {
  const toggleSeekingFilter = (jobType: string) => { // typescript usage
    setFilters((prev) => ({
      ...prev,
      seekingJob: prev.seekingJob.includes(jobType)
        ? prev.seekingJob.filter((item) => item !== jobType) // Remove if already selected
        : [...prev.seekingJob, jobType], // Add if not selected
    }));
  };

  const toggleEducationFilter = (education: string) => { // typescript usage
    setFilters((prev) => ({
      ...prev,
      education: prev.education.includes(education)
        ? prev.education.filter((item) => item !== education)
        : [...prev.education, education],
    }));
  };

  const totalFilters = filters.seekingJob.length + filters.education.length;

  return (
    <Accordion
      type="single"
      collapsible
      className="bg-blue/10 mr-auto mb-2 w-10/12 rounded-lg"
    >
      <AccordionItem value="filters">
        <AccordionTrigger className="flex cursor-pointer items-center px-3 py-2 hover:no-underline">
          <div className="flex items-center">
            <SlidersHorizontal className="text-blue mr-2 h-4 w-4" />
            <p>Filters</p>
            {totalFilters > 0 && (
              <p className="bg-blue ml-2 rounded-full px-2 py-1 text-[8px] text-white">
                {totalFilters}
              </p>
            )}
          </div>
        </AccordionTrigger>
        <AccordionContent className="flex flex-col gap-4 px-3">
          <p className="text-muted-foreground text-xs italic">
            Use the filters to narrow down your search for candidates. You can
            filter by jobtype and education.
          </p>
          <div className="">
            <p className="mb-1">Jobtype:</p>
            <div className="flex flex-wrap gap-2">
              <Filterbadge
                title="Full-time"
                isSelected={filters.seekingJob.includes("fullTime")}
                onChange={() => toggleSeekingFilter("fullTime")}
              />
              <Filterbadge
                title="Part-time"
                isSelected={filters.seekingJob.includes("partTime")}
                onChange={() => toggleSeekingFilter("partTime")}
              />
              <Filterbadge
                title="Internship"
                isSelected={filters.seekingJob.includes("internship")}
                onChange={() => toggleSeekingFilter("internship")}
              />
            </div>
          </div>
          <div>
            <p className="mb-1">Education:</p>
            <div className="flex flex-wrap gap-2">
              <Filterbadge
                title="Web Development"
                isSelected={filters.education.includes("Web Development")}
                onChange={() => toggleEducationFilter("Web Development")}
              />
              <Filterbadge
                title="Digital Concept Development"
                isSelected={filters.education.includes(
                  "Digital Concept Development",
                )}
                onChange={() =>
                  toggleEducationFilter("Digital Concept Development")
                }
              />
              <Filterbadge
                title="Multimedia Design"
                isSelected={filters.education.includes("Multimedia Design")}
                onChange={() => toggleEducationFilter("Multimedia Design")}
              />
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

export function Filterbadge({
  title,
  isSelected,
  onChange,
}: { // typescript usage
  title: string;
  isSelected: boolean;
  onChange: () => void;
}) {
  return (
    <label className="cursor-pointer">
      <input
        type="checkbox"
        className="peer hidden"
        checked={isSelected}
        onChange={onChange}
      />
      <span className="peer-checked:bg-blue peer-checked:border-blue border-blue/20 block rounded-full border px-2 py-1 text-xs transition-colors peer-checked:text-white">
        {title}
      </span>
    </label>
  );
}
