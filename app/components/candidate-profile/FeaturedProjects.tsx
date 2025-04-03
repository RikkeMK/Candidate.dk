import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../ui/carousel";
import ProjectCard from "./ProjectCard";
import EditButton from "~/components/EditButton";

interface FeaturedProjectsProps {
  editable?: boolean;
}

export default function FeaturedProjects({
  editable = false,
}: FeaturedProjectsProps) {
  return (
    <section className="mx-auto flex w-full flex-col items-center justify-center">
      <div className="mb-2 flex w-full items-center justify-between">
        <h1 className="text-lg font-bold">Featured Projects</h1>
        {editable && (
          <EditButton to="/edit/projects" title="Edit featured projects" />
        )}
      </div>
      <Carousel
        className="w-full max-w-lg"
        opts={{
          align: "start",
        }}
      >
        <CarouselContent>
          {Array.from({ length: 5 }).map((_, index) => (
            <CarouselItem key={index} className="md:basis-1 lg:basis-1/2">
              <div className="p-1">
                <ProjectCard editable={editable} />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </section>
  );
}
