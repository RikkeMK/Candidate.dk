// ~/components/FilterSidebar.tsx
import { useState, useEffect, useRef, useId } from "react";
import { Checkbox } from "~/components/ui/checkbox";
import { Form, useSubmit, useNavigate } from "react-router";
import { CompactCompletenessSlider } from "~/components/ProfileCompleteness";
import type { EducationType } from "~/db/models/Education";
import type { SkillType } from "~/db/models/Skill";
import type { ProgramType } from "~/db/models/Program";
import { objectIdToString } from "~/lib/objectId";
import HiddenInputs from "~/components/HiddenSearchInput";

interface FilterSidebarProps {
  educations: EducationType[];
  skills: SkillType[];
  programs: ProgramType[];
  currentFilters: URLSearchParams;
  role?: string;
}

export default function FilterSidebar({
  educations,
  skills,
  programs,
  currentFilters,
  role,
}: FilterSidebarProps) {
  const [showAllEducations, setShowAllEducations] = useState(false);
  const [showAllSkills, setShowAllSkills] = useState(false);
  const [showAllPrograms, setShowAllPrograms] = useState(false);
  const submit = useSubmit();
  const navigate = useNavigate();

  const maxVisibleItems = 4;

  // Profile completeness slider state
  const selectedCompleteness = parseInt(
    currentFilters.get("minCompleteness") || "0",
  );
  const [completenessValue, setCompletenessValue] = useState([
    selectedCompleteness,
  ]);

  // Badge tooltips state
  const [completedTooltipVisible, setCompletedTooltipVisible] = useState(false);
  const [videoTooltipVisible, setVideoTooltipVisible] = useState(false);
  const [newUsersTooltipVisible, setNewUsersTooltipVisible] = useState(false);

  const completedBadgeRef = useRef<HTMLDivElement>(null);
  const videoBadgeRef = useRef<HTMLDivElement>(null);
  const newUsersBadgeRef = useRef<HTMLDivElement>(null);
  const completedTooltipId = useId();
  const videoTooltipId = useId();
  const newUsersTooltipId = useId();

  // Sync slider with URL params when they change externally
  useEffect(() => {
    const urlCompleteness = parseInt(
      currentFilters.get("minCompleteness") || "0",
    );
    if (urlCompleteness !== completenessValue[0]) {
      setCompletenessValue([urlCompleteness]);
    }
  }, [currentFilters, completenessValue]);

  const handleFormChange = (event: React.FormEvent<HTMLFormElement>) => {
    submit(event.currentTarget, { preventScrollReset: true, replace: true });
  };

  // Handle slider changes separately since it's not part of the form
  const handleCompletenessChange = (value: number[]) => {
    setCompletenessValue(value);
  };

  // Handle committed slider changes (when user stops dragging)
  const handleCompletenessCommit = (value: number[]) => {
    const newParams = new URLSearchParams(currentFilters);

    if (value[0] > 0) {
      newParams.set("minCompleteness", value[0].toString());
    } else {
      newParams.delete("minCompleteness");
    }

    navigate(`?${newParams.toString()}`, {
      replace: true,
      preventScrollReset: true,
    });
  };

  // Badge filter state
  const isCompletedFilterActive =
    currentFilters.get("minCompleteness") === "100";
  const isVideoFilterActive = currentFilters.has("hasVideo");
  const isNewUsersFilterActive = currentFilters.has("newOnly");

  // Tooltip handlers following NewUserBadge pattern
  const showCompletedTooltip = () => setCompletedTooltipVisible(true);
  const hideCompletedTooltip = () => setCompletedTooltipVisible(false);
  const showVideoTooltip = () => setVideoTooltipVisible(true);
  const hideVideoTooltip = () => setVideoTooltipVisible(false);
  const showNewUsersTooltip = () => setNewUsersTooltipVisible(true);
  const hideNewUsersTooltip = () => setNewUsersTooltipVisible(false);

  const handleCompletedKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      setCompletedTooltipVisible(true);
    } else if (e.key === "Escape") {
      setCompletedTooltipVisible(false);
    }
  };

  const handleVideoKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      setVideoTooltipVisible(true);
    } else if (e.key === "Escape") {
      setVideoTooltipVisible(false);
    }
  };

  const handleNewUsersKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      setNewUsersTooltipVisible(true);
    } else if (e.key === "Escape") {
      setNewUsersTooltipVisible(false);
    }
  };

  return (
    <div className="w-full space-y-4">
      {/* 🎯 PROFILE COMPLETENESS SLIDER - For recruiters */}
      {role === "recruiter" && (
        <div className="rounded-lg bg-gray-50 p-4 shadow-sm">
          <h3 className="mb-3 text-base font-medium">Profile Completeness</h3>
          <CompactCompletenessSlider
            value={completenessValue}
            onValueChange={handleCompletenessChange}
            onValueCommit={handleCompletenessCommit}
          />
    <Form
      method="get"
      className="w-full space-y-4"
      id="filter-form"
      onChange={handleFormChange}
    >
      {/* keep search field + other switches as hidden fields */}
      <HiddenInputs
        currentFilters={currentFilters}
        exclude={["skill", "program", "education"]}
      />

      {/* Education Section */}
      <div className="rounded-lg bg-gray-50 p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-medium">Educations</h3>
        <div className="space-y-3">
          {(showAllEducations
            ? educations
            : educations.slice(0, maxVisibleItems)
          )?.map((education) => {
            const idString = objectIdToString(education._id);
            return (
              <label key={idString} className="flex items-center gap-2">
                <Checkbox
                  id={`education-${idString}`}
                  name="education"
                  value={idString}
                  defaultChecked={currentFilters
                    .getAll("education")
                    .includes(idString)}
                />
                <span className="text-sm">{education.title ?? "N/A"}</span>
              </label>
            );
          })}
        </div>
      )}

      {/* All filters in one form */}
      <Form
        method="get"
        className="w-full space-y-4"
        id="filter-form"
        onChange={handleFormChange}
      >
        {/* Hidden input to maintain completeness value in form */}
        {completenessValue[0] > 0 && completenessValue[0] !== 100 && (
          <input
            type="hidden"
            name="minCompleteness"
            value={completenessValue[0]}
          />
        )}

        {/* Education Section */}
        <div className="rounded-lg bg-gray-50 p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-medium">Educations</h3>
          <div className="space-y-3">
            {(showAllEducations
              ? educations
              : educations.slice(0, maxVisibleItems)
            )?.map((education) => {
              const idString = objectIdToString(education._id);
              return (
                <label key={idString} className="flex items-center gap-2">
                  <Checkbox
                    id={`education-${idString}`}
                    name="education"
                    value={idString}
                    defaultChecked={currentFilters
                      .getAll("education")
                      .includes(idString)}
                  />
                  <span className="text-sm">{education.title ?? "N/A"}</span>
                </label>
              );
            })}
          </div>
          {educations && educations.length > maxVisibleItems && (
            <button
              type="button"
              className="mt-3 text-sm text-gray-700 hover:underline"
              onClick={() => setShowAllEducations(!showAllEducations)}
            >
              {showAllEducations ? "Show less" : "Show more"}
            </button>
          )}
        </div>

        {/* Skills Section */}
        <div className="rounded-lg bg-gray-50 p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-medium">Skills</h3>
          <div className="space-y-3">
            {(showAllSkills ? skills : skills.slice(0, maxVisibleItems))?.map(
              (skill) => {
                const idString = objectIdToString(skill._id);
                return (
                  <label key={idString} className="flex items-center gap-2">
                    <Checkbox
                      id={`skill-${idString}`}
                      name="skill"
                      value={idString}
                      defaultChecked={currentFilters
                        .getAll("skill")
                        .includes(idString)}
                    />
                    <span className="text-sm">{skill.title ?? "N/A"}</span>
                  </label>
                );
              },
            )}
          </div>
          {skills && skills.length > maxVisibleItems && (
            <button
              type="button"
              className="mt-3 text-sm text-gray-700 hover:underline"
              onClick={() => setShowAllSkills(!showAllSkills)}
            >
              {showAllSkills ? "Show less" : "Show more"}
            </button>
          )}
        </div>

        {/* Programs Section */}
        <div className="rounded-lg bg-gray-50 p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-medium">Programs</h3>
          <div className="space-y-3">
            {(showAllPrograms
              ? programs
              : programs.slice(0, maxVisibleItems)
            )?.map((program) => {
              const idString = objectIdToString(program._id);
              return (
                <label key={idString} className="flex items-center gap-2">
                  <Checkbox
                    id={`program-${idString}`}
                    name="program"
                    value={idString}
                    defaultChecked={currentFilters
                      .getAll("program")
                      .includes(idString)}
                  />
                  <span className="text-sm">{program.title ?? "N/A"}</span>
                </label>
              );
            })}
          </div>
          {programs && programs.length > maxVisibleItems && (
            <button
              type="button"
              className="mt-3 text-sm text-gray-700 hover:underline"
              onClick={() => setShowAllPrograms(!showAllPrograms)}
            >
              {showAllPrograms ? "Show less" : "Show more"}
            </button>
          )}
        </div>

        {/* 🏆 BADGE FILTER - For recruiters - INTEGRATED */}
        {role === "recruiter" && (
          <div className="overflow-visible rounded-lg bg-gray-50 p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-medium">Achievement Badges</h3>
            <div className="space-y-3 overflow-visible">
              {/* Completed Profile Badge Filter */}
              <label className="flex items-center gap-3 overflow-visible">
                <Checkbox
                  name="minCompleteness"
                  value="100"
                  defaultChecked={isCompletedFilterActive}
                />
                <div className="flex items-center gap-2 overflow-visible">
                  <div
                    className="relative inline-flex overflow-visible"
                    ref={completedBadgeRef}
                  >
                    <div
                      role="img"
                      aria-label="Complete profiles badge"
                      aria-describedby={completedTooltipId}
                      tabIndex={0}
                      className="cursor-help rounded-full focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
                      onMouseEnter={showCompletedTooltip}
                      onMouseLeave={hideCompletedTooltip}
                      onFocus={showCompletedTooltip}
                      onBlur={hideCompletedTooltip}
                      onClick={showCompletedTooltip}
                      onKeyDown={handleCompletedKeyDown}
                    >
                      <img
                        src="/badges/completed-profile-badge.svg"
                        alt="Completed Profile Badge"
                        className="h-8 w-8"
                      />
                    </div>
                    {completedTooltipVisible && (
                      <div
                        id={completedTooltipId}
                        role="tooltip"
                        className="fixed z-[9999] w-48 rounded border bg-white p-2 text-xs shadow-lg"
                        style={{
                          top: completedBadgeRef.current
                            ? `${completedBadgeRef.current.getBoundingClientRect().top - 10}px`
                            : "0px",
                          left: completedBadgeRef.current
                            ? `${completedBadgeRef.current.getBoundingClientRect().left + completedBadgeRef.current.offsetWidth / 2 - 96}px`
                            : "0px",
                          transform: "translateY(-100%)",
                        }}
                      >
                        <div className="absolute top-full left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-r border-b bg-white"></div>
                        <p className="font-medium text-gray-800">
                          Complete Profiles
                        </p>
                        <p className="mt-1 text-gray-600">
                          Show only candidates with 100% completed profiles.
                        </p>
                      </div>
                    )}
                  </div>
                  <span className="text-sm font-medium text-gray-700">
                    Complete Profiles
                  </span>
                </div>
              </label>

              {/* Video Badge Filter */}
              <label className="flex items-center gap-3 overflow-visible">
                <Checkbox
                  name="hasVideo"
                  value="true"
                  defaultChecked={isVideoFilterActive}
                />
                <div className="flex items-center gap-2 overflow-visible">
                  <div
                    className="relative inline-flex overflow-visible"
                    ref={videoBadgeRef}
                  >
                    <div
                      role="img"
                      aria-label="Video profiles badge"
                      aria-describedby={videoTooltipId}
                      tabIndex={0}
                      className="cursor-help rounded-full focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
                      onMouseEnter={showVideoTooltip}
                      onMouseLeave={hideVideoTooltip}
                      onFocus={showVideoTooltip}
                      onBlur={hideVideoTooltip}
                      onClick={showVideoTooltip}
                      onKeyDown={handleVideoKeyDown}
                    >
                      <img
                        src="/badges/video-badge.svg"
                        alt="Video Badge"
                        className="h-8 w-8"
                      />
                    </div>
                    {videoTooltipVisible && (
                      <div
                        id={videoTooltipId}
                        role="tooltip"
                        className="fixed z-[9999] w-48 rounded border bg-white p-2 text-xs shadow-lg"
                        style={{
                          top: videoBadgeRef.current
                            ? `${videoBadgeRef.current.getBoundingClientRect().top - 10}px`
                            : "0px",
                          left: videoBadgeRef.current
                            ? `${videoBadgeRef.current.getBoundingClientRect().left + videoBadgeRef.current.offsetWidth / 2 - 96}px`
                            : "0px",
                          transform: "translateY(-100%)",
                        }}
                      >
                        <div className="absolute top-full left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-r border-b bg-white"></div>
                        <p className="font-medium text-gray-800">
                          Video Profiles
                        </p>
                        <p className="mt-1 text-gray-600">
                          Show only candidates who have uploaded introduction
                          videos.
                        </p>
                      </div>
                    )}
                  </div>
                  <span className="text-sm font-medium text-gray-700">
                    Video Profiles
                  </span>
                </div>
              </label>

              {/* New Users Badge Filter */}
              <label className="flex items-center gap-3 overflow-visible">
                <Checkbox
                  name="newOnly"
                  value="true"
                  defaultChecked={isNewUsersFilterActive}
                />
                <div className="flex items-center gap-2 overflow-visible">
                  <div
                    className="relative inline-flex overflow-visible"
                    ref={newUsersBadgeRef}
                  >
                    <div
                      role="img"
                      aria-label="New users badge"
                      aria-describedby={newUsersTooltipId}
                      tabIndex={0}
                      className="cursor-help rounded-full focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
                      onMouseEnter={showNewUsersTooltip}
                      onMouseLeave={hideNewUsersTooltip}
                      onFocus={showNewUsersTooltip}
                      onBlur={hideNewUsersTooltip}
                      onClick={showNewUsersTooltip}
                      onKeyDown={handleNewUsersKeyDown}
                    >
                      <img
                        src="/logos/new-user-badge.svg"
                        alt="New User Badge"
                        className="h-8 w-8"
                      />
                    </div>
                    {newUsersTooltipVisible && (
                      <div
                        id={newUsersTooltipId}
                        role="tooltip"
                        className="fixed z-[9999] w-48 rounded border bg-white p-2 text-xs shadow-lg"
                        style={{
                          top: newUsersBadgeRef.current
                            ? `${newUsersBadgeRef.current.getBoundingClientRect().top - 10}px`
                            : "0px",
                          left: newUsersBadgeRef.current
                            ? `${newUsersBadgeRef.current.getBoundingClientRect().left + newUsersBadgeRef.current.offsetWidth / 2 - 96}px`
                            : "0px",
                          transform: "translateY(-100%)",
                        }}
                      >
                        <div className="absolute top-full left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-r border-b bg-white"></div>
                        <p className="font-medium text-gray-800">New Users</p>
                        <p className="mt-1 text-gray-600">
                          Show only users who joined within the last 7 days.
                        </p>
                      </div>
                    )}
                  </div>
                  <span className="text-sm font-medium text-gray-700">
                    New Users
                  </span>
                </div>
              </label>
            </div>
          </div>
        )}
      </Form>
    </div>
  );
}
