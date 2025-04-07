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
        className="w-full max-w-full"
        opts={{
          align: "start",
        }}
      >
        <CarouselContent>
          {editable && (
            <CarouselItem
              key="add-project"
              className="md:basis-1/2 lg:basis-1/2"
            >
              <div className="p-1">
                <AddProjectCard />
              </div>
            </CarouselItem>
          )}
          {projects.map((project, index) => (
            <CarouselItem
              key={project.slug || index}
              className="md:basis-1/2 lg:basis-1/2"
            >
              <div className="p-1">
                <ProjectCard project={project} editable={editable} />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        <CarouselPrevious className="hidden md:flex" />
        <CarouselNext className="hidden md:flex" />
      </Carousel>
    </section>
  );
}
