import {
  RadioGroup,
  RadioGroupItem,
} from "~/components/ui/radio-group-forside";
import { Switch } from "~/components/ui/switch";
import { Input } from "~/components/ui/input";
import { Form, useSubmit, useNavigation } from "react-router";
import { useState, useRef, useEffect } from "react";
import HiddenInputs from "~/components/HiddenSearchInput";

interface SearchControlsProps {
  currentFilters: URLSearchParams;
  role?: string;
  showEmploymentType?: boolean;
  showAnonymous?: boolean;
}

export default function SearchControls({
  currentFilters,
  role,
  showEmploymentType = true,
  showAnonymous = true,
}: SearchControlsProps) {
  const submit = useSubmit();
  const navigation = useNavigation();

  const isLoading = navigation.state === "loading";
  const isSearching = isLoading && navigation.location?.search?.includes("q=");

  const [searchValue, setSearchValue] = useState(currentFilters.get("q") || "");
  const [isUserTyping, setIsUserTyping] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newSearchValue = event.target.value;
    setSearchValue(newSearchValue);
    setIsUserTyping(true);

    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }
    debounceTimeout.current = setTimeout(() => {
      setIsUserTyping(false);
      if (formRef.current) {
        const isFirstSearch = currentFilters.get("q") === null;
        submit(formRef.current, {
          preventScrollReset: true,
          replace: !isFirstSearch,
        });
      }
    }, 500);
  };

  const handleImmediateChange = (event: React.FormEvent<HTMLFormElement>) => {
    const element = event.target as HTMLElement;
    if (element.getAttribute("name") !== "q") {
      submit(event.currentTarget, {
        replace: true,
        preventScrollReset: true,
      });
    }
  };

  useEffect(() => {
    if (!hasInitialized) {
      setHasInitialized(true);
      if (
        !currentFilters.has("employmentType") &&
        currentFilters.toString() !== "" &&
        formRef.current
      ) {
        submit(formRef.current, {
          replace: true,
          preventScrollReset: true,
        });
      }
    }
  }, [currentFilters, hasInitialized, submit]);

  useEffect(() => {
    return () => {
      if (debounceTimeout.current) {
        clearTimeout(debounceTimeout.current);
      }
    };
  }, []);

  return (
    <Form
      ref={formRef}
      method="get"
      className="flex w-full flex-col gap-4"
      id="search-form"
      onChange={handleImmediateChange}
    >
      {/* keep search field + other switches as hidden fields */}
      <HiddenInputs
        currentFilters={currentFilters}
        exclude={["q", "employmentType", "anonymous", "bookmarked"]}
      />
      <div>
        {showEmploymentType && (
          <RadioGroup
            defaultValue={currentFilters.get("employmentType") || "interns"}
            layout="filter"
            className="h-12"
            name="employmentType"
          >
            <RadioGroupItem value="interns" variant="activefilter">
              Internship
            </RadioGroupItem>
            <RadioGroupItem value="part-time" variant="activefilter">
              Part-time
            </RadioGroupItem>
            <RadioGroupItem value="full-time" variant="activefilter">
              Full-time
            </RadioGroupItem>
          </RadioGroup>
        )}
      </div>
      <div className="mt-6 flex flex-col items-start gap-6 md:flex-row md:items-center">
        {(showAnonymous || role === "recruiter") && (
          <div className="flex shrink-0 items-center gap-4">
            {showAnonymous && (
              <div className="flex flex-col items-center gap-2">
                <p className="text-sm">Anonymous</p>
                <Switch
                  name="anonymous"
                  defaultChecked={currentFilters.has("anonymous")}
                />
              </div>
            )}

            {/* 🗑️ REMOVED: newOnly switch - now handled in FilterSidebar */}

            {role === "recruiter" && (
              <div className="flex flex-col items-center gap-2">
                <p className="text-sm">Bookmarked</p>
                <Switch
                  name="bookmarked"
                  defaultChecked={currentFilters.has("bookmarked")}
                />
              </div>
            )}
          </div>
        )}
        <div className="relative w-full">
          <Input
            className={`w-full ${isSearching ? "pr-10" : ""}`}
            variant="search"
            placeholder="Search"
            name="q"
            value={searchValue}
            onChange={handleSearchChange}
            autoComplete="off"
          />
          {isSearching && (
            <div className="absolute top-1/2 right-3 -translate-y-1/2">
              <svg
                className="h-5 w-5 animate-spin text-gray-500"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
            </div>
          )}
        </div>
      </div>
    </Form>
  );
}
