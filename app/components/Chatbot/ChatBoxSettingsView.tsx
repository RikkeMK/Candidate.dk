import { useState, useEffect } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import type { LanguageType } from "~/db/models/Language";

interface ChatBoxSettingsViewProps {
  allLanguages?: LanguageType[];
  initialLanguage?: string;
  onLanguageChange?: (language: string) => void;
}

export default function ChatBoxSettingsView({
  allLanguages = [],
  initialLanguage = "english",
  onLanguageChange,
}: ChatBoxSettingsViewProps) {
  const [selectedLanguage, setSelectedLanguage] = useState(initialLanguage);

  const handleLanguageChange = (value: string) => {
    setSelectedLanguage(value);
    localStorage.setItem("chatbot-language", value);
    if (onLanguageChange) {
      onLanguageChange(value);
    }
  };

  // Add useEffect to load the saved language on component mount
  useEffect(() => {
    const savedLanguage = localStorage.getItem("chatbot-language");
    if (savedLanguage) {
      setSelectedLanguage(savedLanguage);
    }
  }, []);

  return (
    <div className="flex flex-1 flex-col px-4 py-3">
      <h3 className="mb-4 text-lg font-medium">Chat Settings</h3>

      <div className="mb-4">
        <label
          htmlFor="language-select"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Chatbot Language
        </label>

        <Select value={selectedLanguage} onValueChange={handleLanguageChange}>
          <SelectTrigger className="w-full" id="language-select">
            <SelectValue placeholder="Select language" />
          </SelectTrigger>
          <SelectContent
            position="popper"
            className="z-[100] border border-gray-200 bg-white shadow-lg"
            sideOffset={5}
          >
            {allLanguages.length > 0 ? (
              allLanguages.map((language) => (
                <SelectItem
                  key={language._id.toString()}
                  value={language.title.toLowerCase()}
                  className="cursor-pointer hover:bg-gray-100"
                >
                  {language.title}
                </SelectItem>
              ))
            ) : (
              // Fallback options if no languages are available from the database
              <>
                <SelectItem
                  value="english"
                  className="cursor-pointer hover:bg-gray-100"
                >
                  English
                </SelectItem>
                <SelectItem
                  value="danish"
                  className="cursor-pointer hover:bg-gray-100"
                >
                  Danish
                </SelectItem>
                <SelectItem
                  value="spanish"
                  className="cursor-pointer hover:bg-gray-100"
                >
                  Spanish
                </SelectItem>
                <SelectItem
                  value="french"
                  className="cursor-pointer hover:bg-gray-100"
                >
                  French
                </SelectItem>
                <SelectItem
                  value="german"
                  className="cursor-pointer hover:bg-gray-100"
                >
                  German
                </SelectItem>
              </>
            )}
          </SelectContent>
        </Select>

        <p className="mt-1 text-sm text-gray-500">
          Select the language for the chatbot interface
        </p>
      </div>
    </div>
  );
}
