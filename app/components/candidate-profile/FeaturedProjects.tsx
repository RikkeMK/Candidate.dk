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

function getValidURL(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const trimmedValue = value.trim();
  if (!trimmedValue) return null;

  if (!/^https?:\/\//i.test(trimmedValue)) return null;

  try {
    const parsedUrl = new URL(trimmedValue);
    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      return null;
    }

    return parsedUrl.toString();
  } catch (error) {
    return null;
  }
}

export default function FeaturedProjects({
  editable = false,
  projects = [],
}: FeaturedProjectsProps) {
  const [api, setApi] = useState<CarouselApi | null>(null);
  const [current, setCurrent] = useState(1);
  const reversedProjects = [...projects].reverse();
  const totalItems = reversedProjects.length;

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
          {reversedProjects.map((project, index) => {
            const safeProjectLink = getValidURL(project.link);

            return (
              <CarouselItem
                key={project.slug || index}
                className="pl-4 md:basis-1/2 lg:basis-1/2"
              >
                <div className="w-full">
                  {editable || !safeProjectLink ? (
                    <ProjectCard project={project} editable={editable} />
                  ) : (
                    <a
                      href={safeProjectLink}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ProjectCard project={project} editable={editable} />
                    </a>
                  )}
                </div>
              </CarouselItem>
            );
          })}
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
