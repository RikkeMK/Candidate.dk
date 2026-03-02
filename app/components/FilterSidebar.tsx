import { useState, useEffect } from "react";
import { Checkbox } from "~/components/ui/checkbox";
import { Form, useSubmit, useNavigate } from "react-router";
import { CompactCompletenessSlider } from "~/components/CompletenessFilter";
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

interface TooltipProps {
  children: React.ReactNode;
  content: React.ReactNode;
  className?: string;
}

function Tooltip({ children, content, className = "" }: TooltipProps) {
  const [visible, setVisible] = useState(false);
  return (
    <div className={`relative inline-flex ${className}`}>
      <div
        onMouseEnter={() => setVisible(true)}
        onMouseLeave={() => setVisible(false)}
        onFocus={() => setVisible(true)}
        onBlur={() => setVisible(false)}
        className="cursor-help rounded-full focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
        tabIndex={0}
      >
        {children}
      </div>
      {visible && (
        <div className="absolute bottom-full left-1/2 z-50 mb-2 w-48 -translate-x-1/4 rounded border bg-white p-2 text-xs shadow-lg">
          <div className="absolute top-full left-1/4 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 border-r border-b bg-white" />
          {content}
        </div>
      )}
    </div>
  );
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

  // Slider state
  const selectedCompleteness = parseInt(
    currentFilters.get("minCompleteness") || "0",
  );
  const [completenessValue, setCompletenessValue] = useState([
    selectedCompleteness,
  ]);

  useEffect(() => {
    const urlCompleteness = parseInt(
      currentFilters.get("minCompleteness") || "0",
    );
    if (urlCompleteness !== completenessValue[0])
      setCompletenessValue([urlCompleteness]);
  }, [currentFilters, completenessValue[0]]);

  /** Handle every non‑slider change */
  const handleFormChange = (event: React.FormEvent<HTMLFormElement>) => {
    const formData = new FormData(event.currentTarget);
    const completeChecked =
      formData.has("minCompleteness") &&
      formData.get("minCompleteness") === "100";

    if (completeChecked && completenessValue[0] !== 100)
      setCompletenessValue([100]);
    else if (!completeChecked && completenessValue[0] === 100) {
      // Unticked 100% – reset slider & rebuild query string without minCompleteness
      setCompletenessValue([0]);
      const params = new URLSearchParams();
      for (const [k, v] of formData.entries())
        if (k !== "minCompleteness") params.append(k, v.toString());
      for (const [k, v] of currentFilters.entries()) {
        if (
          ![
            "skill",
            "program",
            "education",
            "minCompleteness",
            "hasVideo",
            "newOnly",
          ].includes(k)
        )
          params.set(k, v);
      }
      navigate(`?${params.toString()}`, {
        replace: true,
        preventScrollReset: true,
      });
      return;
    }

    submit(event.currentTarget, { preventScrollReset: true, replace: true });
  };

  /** Live slider */
  const handleCompletenessChange = (v: number[]) => setCompletenessValue(v);
  /** Commit slider */
  const handleCompletenessCommit = (v: number[]) => {
    const params = new URLSearchParams(currentFilters);
    if (v[0] > 0) params.set("minCompleteness", v[0].toString());
    else params.delete("minCompleteness");
    setCompletenessValue(v);
    navigate(`?${params.toString()}`, {
      replace: true,
      preventScrollReset: true,
    });
  };

  const isCompletedActive =
    parseInt(currentFilters.get("minCompleteness") || "0") === 100;
  const isVideoActive = currentFilters.has("hasVideo");
  const isNewUsersActive = currentFilters.has("newOnly");

  return (
    <div className="w-full space-y-4">
      {role === "recruiter" && (
        <div className="rounded-lg bg-gray-50 p-4 shadow-sm">
          <h3 className="mb-3 text-base font-medium">Profile Completeness</h3>
          <CompactCompletenessSlider
            value={completenessValue}
            onValueChange={handleCompletenessChange}
            onValueCommit={handleCompletenessCommit}
          />
        </div>
      )}

      <Form
        method="get"
        className="w-full space-y-4"
        id="filter-form"
        onChange={handleFormChange}
      >
        {completenessValue[0] > 0 && completenessValue[0] < 100 && (
          <input
            type="hidden"
            name="minCompleteness"
            value={completenessValue[0]}
          />
        )}
        <HiddenInputs
          currentFilters={currentFilters}
          exclude={[
            "skill",
            "program",
            "education",
            "hasVideo",
            "newOnly",
            "minCompleteness",
          ]}
        />

        {/* EDUCATIONS */}
        <div className="rounded-lg bg-gray-50 p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-medium">Educations</h3>
          <div className="space-y-3">
            {(showAllEducations
              ? educations
              : educations.slice(0, maxVisibleItems)
            ).map((e) => {
              const id = objectIdToString(e._id);
              return (
                <label
                  key={id}
                  className="flex cursor-pointer items-center gap-2"
                >
                  <Checkbox
                    id={`education-${id}`}
                    name="education"
                    value={id}
                    defaultChecked={currentFilters
                      .getAll("education")
                      .includes(id)}
                  />
                  <span className="text-sm">{e.title ?? "N/A"}</span>
                </label>
              );
            })}
          </div>
          {educations.length > maxVisibleItems && (
            <button
              type="button"
              className="mt-3 cursor-pointer text-sm text-gray-700 hover:underline"
              onClick={() => setShowAllEducations(!showAllEducations)}
            >
              {showAllEducations ? "Show less" : "Show more"}
            </button>
          )}
        </div>

        {/* SKILLS */}
        <div className="rounded-lg bg-gray-50 p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-medium">Skills</h3>
          <div className="space-y-3">
            {(showAllSkills ? skills : skills.slice(0, maxVisibleItems)).map(
              (s) => {
                const id = objectIdToString(s._id);
                return (
                  <label
                    key={id}
                    className="flex cursor-pointer items-center gap-2"
                  >
                    <Checkbox
                      id={`skill-${id}`}
                      name="skill"
                      value={id}
                      defaultChecked={currentFilters
                        .getAll("skill")
                        .includes(id)}
                    />
                    <span className="text-sm">{s.title ?? "N/A"}</span>
                  </label>
                );
              },
            )}
          </div>
          {skills.length > maxVisibleItems && (
            <button
              type="button"
              className="mt-3 cursor-pointer text-sm text-gray-700 hover:underline"
              onClick={() => setShowAllSkills(!showAllSkills)}
            >
              {showAllSkills ? "Show less" : "Show more"}
            </button>
          )}
        </div>

        {/* PROGRAMS */}
        <div className="rounded-lg bg-gray-50 p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-medium">Tools & software</h3>
          <div className="space-y-3">
            {(showAllPrograms
              ? programs
              : programs.slice(0, maxVisibleItems)
            ).map((p) => {
              const id = objectIdToString(p._id);
              return (
                <label
                  key={id}
                  className="flex cursor-pointer items-center gap-2"
                >
                  <Checkbox
                    id={`program-${id}`}
                    name="program"
                    value={id}
                    defaultChecked={currentFilters
                      .getAll("program")
                      .includes(id)}
                  />
                  <span className="text-sm">{p.title ?? "N/A"}</span>
                </label>
              );
            })}
          </div>
          {programs.length > maxVisibleItems && (
            <button
              type="button"
              className="mt-3 cursor-pointer text-sm text-gray-700 hover:underline"
              onClick={() => setShowAllPrograms(!showAllPrograms)}
            >
              {showAllPrograms ? "Show less" : "Show more"}
            </button>
          )}
        </div>

        {/* BADGES */}
        {role === "recruiter" && (
          <div className="rounded-lg bg-gray-50 p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-medium">Achievement Badges</h3>
            <div className="space-y-3">
              {/* Completed */}
              <label className="flex cursor-pointer items-center gap-3">
                <Checkbox
                  name="minCompleteness"
                  value="100"
                  defaultChecked={isCompletedActive}
                />
                <div className="flex items-center gap-2">
                  <Tooltip
                    content={
                      <>
                        <p className="font-medium text-gray-800">
                          Complete Profiles
                        </p>
                        <p className="mt-1 text-gray-600">
                          Show only candidates with 100% completed profiles.
                        </p>
                      </>
                    }
                  >
                    <img
                      src="/badges/completed-profile-badge.svg"
                      alt="Completed Profile Badge"
                      className="h-8 w-8"
                    />
                  </Tooltip>
                  <span className="text-sm font-medium text-gray-700">
                    Complete Profiles
                  </span>
                </div>
              </label>

              {/* Video */}
              <label className="flex cursor-pointer items-center gap-3">
                <Checkbox
                  name="hasVideo"
                  value="true"
                  defaultChecked={isVideoActive}
                />
                <div className="flex items-center gap-2">
                  <Tooltip
                    content={
                      <>
                        <p className="font-medium text-gray-800">
                          Video Profiles
                        </p>
                        <p className="mt-1 text-gray-600">
                          Show only candidates who have uploaded introduction
                          videos.
                        </p>
                      </>
                    }
                  >
                    <img
                      src="/badges/video-badge.svg"
                      alt="Video Badge"
                      className="h-8 w-8"
                    />
                  </Tooltip>
                  <span className="text-sm font-medium text-gray-700">
                    Video Profiles
                  </span>
                </div>
              </label>

              {/* New users */}
              <label className="flex cursor-pointer items-center gap-3">
                <Checkbox
                  name="newOnly"
                  value="true"
                  defaultChecked={isNewUsersActive}
                />
                <div className="flex items-center gap-2">
                  <Tooltip
                    content={
                      <>
                        <p className="font-medium text-gray-800">New Users</p>
                        <p className="mt-1 text-gray-600">
                          Show only users who joined within the last 7 days.
                        </p>
                      </>
                    }
                  >
                    <img
                      src="/logos/new-user-badge.svg"
                      alt="New User Badge"
                      className="h-8 w-8"
                    />
                  </Tooltip>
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
