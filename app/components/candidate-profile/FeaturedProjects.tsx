import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../ui/carousel";
import ProjectCard, { AddProjectCard } from "./ProjectCard";

interface FeaturedProjectsProps {
  editable?: boolean;
  projects: Array<any>;
}

export default function FeaturedProjects({
  editable = false,
  projects = [],
}: FeaturedProjectsProps) {
  return (
    <section className="mx-auto flex w-full flex-col items-center justify-center">
      <div className="mb-2 flex w-full items-center justify-between">
        <h1 className="text-lg font-bold">Featured projects</h1>
      </div>
      <Carousel
        className="w-full"
        opts={{
          align: "start",
        }}
      >
        <CarouselContent className="-ml-0">
          {editable && (
            <CarouselItem
              key="add-project"
              className="pl-0 md:basis-1 lg:basis-1/2"
            >
              <div className="p-1">
                <AddProjectCard />
              </div>
            </CarouselItem>
          )}
          {projects.map((project, index) => (
            <CarouselItem
              key={project.slug || index}
              className="pl-0 md:basis-1 lg:basis-1/2"
            >
              <div className="p-1">
                <ProjectCard project={project} editable={editable} />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        <div className="mt-4 flex justify-end gap-2">
          <CarouselPrevious className="static translate-y-0" />
          <CarouselNext className="static translate-y-0" />
        </div>
      </Carousel>
    </section>
  );
}
