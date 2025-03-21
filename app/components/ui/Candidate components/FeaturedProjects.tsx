
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../carousel";
import ProjectCard from "./ProjectCard";

export default function FeaturedProjects() {
  return (
    <section className="flex flex-col justify-center items-center w-full mx-auto">
      <h1 className="font-bold text-lg">Featured Projects</h1>
      <Carousel
        className="w-full max-w-lg "
        opts={{
          align: "start",
        }}
      >
        <CarouselContent>
          {Array.from({ length: 5 }).map((_, index) => (
            <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
              <div className="p-1">
                <ProjectCard />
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
