import { useState, useEffect } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import type { LanguageType } from "~/db/models/Language";
import { colorThemes, getTheme } from "~/utils/chatThemes";

interface ChatBoxSettingsViewProps {
  allLanguages?: LanguageType[];
  initialLanguage?: string;
  onLanguageChange?: (language: string) => void;
  initialTheme?: string;
  onThemeChange?: (theme: string) => void;
}

export default function ChatBoxSettingsView({
  allLanguages = [],
  initialLanguage = "english",
  onLanguageChange,
  initialTheme = "default-blue",
  onThemeChange,
}: ChatBoxSettingsViewProps) {
  const [selectedLanguage, setSelectedLanguage] = useState(initialLanguage);
  const [selectedTheme, setSelectedTheme] = useState(initialTheme);

  const handleLanguageChange = (value: string) => {
    setSelectedLanguage(value);
    localStorage.setItem("chatbot-language", value);

    // Dispatch custom event for same-tab updates
    window.dispatchEvent(
      new CustomEvent("languageChanged", {
        detail: { language: value },
      }),
    );

    if (onLanguageChange) {
      onLanguageChange(value);
    }
  };

  const handleThemeChange = (value: string) => {
    setSelectedTheme(value);
    localStorage.setItem("chatbot-theme", value);

    // Dispatch custom event for same-tab updates
    window.dispatchEvent(
      new CustomEvent("themeChanged", {
        detail: { theme: value },
      }),
    );

    if (onThemeChange) {
      onThemeChange(value);
    }
  };

  // Load saved preferences when component mounts
  useEffect(() => {
    const savedLanguage = localStorage.getItem("chatbot-language");
    const savedTheme = localStorage.getItem("chatbot-theme");

    if (savedLanguage) {
      setSelectedLanguage(savedLanguage);
    }
    if (savedTheme) {
      setSelectedTheme(savedTheme);
    }
  }, []);

  const currentTheme = getTheme(selectedTheme);

  return (
    <div
      className="flex flex-1 flex-col px-4 py-3"
      style={{
        backgroundColor: currentTheme.colors.primary,
        color: currentTheme.colors.text,
      }}
    >
      <h3
        className="mb-4 text-lg font-medium"
        style={{ color: currentTheme.colors.text }}
      >
        Chat Settings
      </h3>

      {/* Language Selection */}
      <div className="mb-4">
        <label
          htmlFor="language-select"
          className="mb-1 block text-sm font-medium"
          style={{ color: currentTheme.colors.text }}
        >
          Chatbot Language
        </label>

        <Select value={selectedLanguage} onValueChange={handleLanguageChange}>
          <SelectTrigger
            className="w-full"
            id="language-select"
            style={{
              backgroundColor: currentTheme.colors.secondary,
              borderColor: currentTheme.colors.border,
              color: currentTheme.colors.text,
            }}
          >
            <SelectValue placeholder="Select language" />
          </SelectTrigger>
          <SelectContent
            position="popper"
            className="z-[100] shadow-lg"
            sideOffset={5}
            style={{
              backgroundColor: currentTheme.colors.primary,
              borderColor: currentTheme.colors.border,
            }}
          >
            {allLanguages.length > 0 ? (
              allLanguages.map((language, index) => (
                <SelectItem
                  key={`language-${index}-${language.title?.toLowerCase() || "unknown"}`}
                  value={language.title.toLowerCase()}
                  className="cursor-pointer"
                  style={{
                    color: currentTheme.colors.text,
                    backgroundColor: "transparent",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor =
                      currentTheme.colors.hover;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "transparent";
                  }}
                >
                  {language.title}
                </SelectItem>
              ))
            ) : (
              <>
                <SelectItem
                  key="english"
                  value="english"
                  className="cursor-pointer"
                  style={{ color: currentTheme.colors.text }}
                >
                  English
                </SelectItem>
                <SelectItem
                  key="danish"
                  value="danish"
                  className="cursor-pointer"
                  style={{ color: currentTheme.colors.text }}
                >
                  Danish
                </SelectItem>
                <SelectItem
                  key="spanish"
                  value="spanish"
                  className="cursor-pointer"
                  style={{ color: currentTheme.colors.text }}
                >
                  Spanish
                </SelectItem>
                <SelectItem
                  key="french"
                  value="french"
                  className="cursor-pointer"
                  style={{ color: currentTheme.colors.text }}
                >
                  French
                </SelectItem>
                <SelectItem
                  key="german"
                  value="german"
                  className="cursor-pointer"
                  style={{ color: currentTheme.colors.text }}
                >
                  German
                </SelectItem>
              </>
            )}
          </SelectContent>
        </Select>

        <p
          className="mt-1 text-sm"
          style={{ color: currentTheme.colors.muted }}
        >
          Select the language for the chatbot interface
        </p>
      </div>

      {/* Theme Selection */}
      <div className="mb-4">
        <label
          htmlFor="theme-select"
          className="mb-1 block text-sm font-medium"
          style={{ color: currentTheme.colors.text }}
        >
          Color Theme
        </label>

        <Select value={selectedTheme} onValueChange={handleThemeChange}>
          <SelectTrigger
            className="w-full"
            id="theme-select"
            style={{
              backgroundColor: currentTheme.colors.secondary,
              borderColor: currentTheme.colors.border,
              color: currentTheme.colors.text,
            }}
          >
            <SelectValue placeholder="Select theme" />
          </SelectTrigger>
          <SelectContent
            position="popper"
            className="z-[100] shadow-lg"
            sideOffset={5}
            style={{
              backgroundColor: currentTheme.colors.primary,
              borderColor: currentTheme.colors.border,
            }}
          >
            {colorThemes.map((theme) => (
              <SelectItem
                key={theme.value}
                value={theme.value}
                className="flex cursor-pointer items-center gap-2"
                style={{
                  color: currentTheme.colors.text,
                  backgroundColor: "transparent",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor =
                    currentTheme.colors.hover;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                }}
              >
                <div className="flex items-center gap-2">
                  <div
                    className="h-3 w-3 rounded-full border"
                    style={{
                      backgroundColor: theme.colors.accent,
                      borderColor: theme.colors.border,
                    }}
                  />
                  {theme.name}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <p
          className="mt-1 text-sm"
          style={{ color: currentTheme.colors.muted }}
        >
          Choose your preferred color scheme
        </p>
      </div>
    </div>
  );
}
