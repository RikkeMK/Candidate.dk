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
    <section className="flex flex-col justify-center items-center w-full mx-auto">
      <div className="flex justify-between items-center w-full mb-2">
        <h1 className="font-bold text-lg">Featured Projects</h1>
        {editable && (
          <EditButton to="/edit/projects" title="Edit featured projects" />
        )}
      </div>
      <Carousel
        className="w-full max-w-lg "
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
