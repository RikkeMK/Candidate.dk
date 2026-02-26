import { useState, useEffect } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "../ui/carousel";
import ProjectCard, { AddProjectCard } from "./ProjectCard";
import { Separator } from "../ui/separator";

interface FeaturedProjectsProps {
  editable?: boolean;
  projects: Array<any>;
}

const PROTOCOL_REGEX = new RegExp("(^https?:|^mailto:)");

// Helper function to normalize URLs following the established pattern
function normalizeUrl(url: string | null | undefined): string {
  if (!url || typeof url !== "string" || url.trim() === "") {
    return "#"; // Return fallback for invalid URLs
  }

  const cleanUrl = url.trim();

  // Use the established pattern: prepend "//" if no protocol is found
  const formattedUrl =
    PROTOCOL_REGEX.test(cleanUrl) === false ? `//${cleanUrl}` : cleanUrl;

  return formattedUrl;
}

export default function FeaturedProjects({
  editable = false,
  projects = [],
}: FeaturedProjectsProps) {
  const [api, setApi] = useState<CarouselApi | null>(null);
  const [current, setCurrent] = useState(1);
  const totalItems = projects.length;

  useEffect(() => {
    if (!api) return;

    const handleSelect = () => {
      setCurrent(api.selectedScrollSnap() + 1);
    };

    // Call once to set initial position
    handleSelect();

    // Add event listener for changes
    api.on("select", handleSelect);

    // Cleanup
    return () => {
      api.off("select", handleSelect);
    };
  }, [api]);

  return (
    <section className="mx-auto flex w-full flex-col items-center justify-center gap-4">
      <div className="flex w-full items-center justify-between">
        <h1 className="text-lg font-bold">Featured projects</h1>
      </div>
      <Carousel
        className="w-full max-w-full px-1 pb-6"
        opts={{
          align: "start",
        }}
        setApi={setApi}
      >
        <CarouselContent className="-ml-4">
          {editable && (
            <CarouselItem
              key="add-project"
              className="pl-4 md:basis-1/2 lg:basis-1/2"
            >
              <div className="w-full">
                <AddProjectCard />
              </div>
            </CarouselItem>
          )}
          {projects.map((project, index) => (
            <CarouselItem
              key={project.slug || index}
              className="pl-4 md:basis-1/2 lg:basis-1/2"
            >
              <div className="w-full">
                {editable ? (
                  <ProjectCard project={project} editable={editable} />
                ) : (
                  <a
                    href={normalizeUrl(project.link)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block"
                  >
                    <ProjectCard project={project} editable={editable} />
                  </a>
                )}
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        <div className="mt-4 flex w-full items-center justify-between pl-2">
          <div className="text-blue text-md font-bold">
            {current} / {totalItems}
          </div>
          <div className="flex gap-2">
            <CarouselPrevious
              className="static translate-y-0"
              variant="default"
            />
            <CarouselNext className="static translate-y-0" variant="default" />
          </div>
        </div>
        <Separator className="my-2 w-full" />
      </Carousel>
    </section>
  );
}
