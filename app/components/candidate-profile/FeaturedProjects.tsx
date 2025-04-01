import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../ui/carousel";
import ProjectCard from "./ProjectCard";
import {AddProjectCard} from "./ProjectCard";

export default function FeaturedProjects() {
  return (
    <section className="mx-auto flex w-full flex-col items-center justify-center">
      <h1 className="text-lg font-bold mr-auto mb-2">Featured projects</h1>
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
                <ProjectCard/>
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
