import { Button } from "./ui/button";
import { Link } from "react-router";
import FullLogo from "/public/logos/logo-full.svg";

export default function Hero() {
  return (
    <div className="relative min-h-[600px] flex items-center justify-center">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2070"
          alt="People working together"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40" /> {/* Overlay */}
      </div>

      {/* Content */}
      <div className="relative flex flex-col gap-4 z-10 text-center text-white max-w-3xl mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center gap-4 justify-center mb-4">
          <h1 className="text-4xl md:text-5xl font-bold ">Welcome to</h1>
          <div className="">
            <img
              src={FullLogo}
              alt="Candidate Logo"
              className="h-8 md:h-10 mx-auto"
            />
          </div>
        </div>
        <p className="text-lg md:text-xl mb-8 max-w-2xl mx-auto">
          Candidate er din genvej til at finde ambitiøse og kreative
          praktikanter inden for webudvikling, multimediedesign og
          digitalkonceptudvikling. Her møder virksomheder fremtidens digitale
          talenter – klar til at bidrage med friske ideer, teknisk kunnen og et
          drive for innovation.
        </p>
        <div className="space-y-4">
          <Button size="lg" className="min-w-[200px]">
            Signup and discover
          </Button>
          <div>
            <Link to="/login" className="text-sm hover:underline">
              Already have an account? Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
