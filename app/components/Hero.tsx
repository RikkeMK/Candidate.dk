import { Button } from "./ui/button";
import { Link } from "react-router";
import FullLogo from "/public/logos/logo-full.svg";

export default function Hero() {
  return (
    <div className="relative min-h-[600px] flex items-center justify-center">
      {/* Background Image with Enhanced Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="/company-day.png"
          alt="People walking around at company day"
          className="w-full h-full object-cover"
        />
        {/* Subtle blur and gradient overlay for better text visibility */}
        <div className="absolute inset-0 backdrop-blur-[2px] bg-gradient-to-b from-black/50 via-black/30 to-black/20" />
      </div>

      {/* Content */}
      <div className="relative flex flex-col gap-4 z-10 text-center text-white max-w-3xl mx-auto px-4">
        <div className="flex flex-col sm:flex-row items-center gap-4 justify-center mb-4">
          <h1 className="text-4xl md:text-5xl font-bold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]">
            Welcome to
          </h1>

          {/* Logo with enhanced visibility */}
          <div className="relative">
            <img
              src={FullLogo}
              alt="Candidate Logo"
              className="h-8 md:h-10 mx-auto drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]"
            />
          </div>
        </div>

        {/* Enhanced paragraph text with better readability */}
        <p className="text-lg md:text-xl mb-8 max-w-2xl mx-auto text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">
          Candidate er din genvej til at finde ambitiøse og kreative
          praktikanter inden for webudvikling, multimediedesign og
          digitalkonceptudvikling. Her møder virksomheder fremtidens digitale
          talenter – klar til at bidrage med friske ideer, teknisk kunnen og et
          drive for innovation.
        </p>

        <div className="space-y-4">
          <Button
            size="lg"
            className="min-w-[200px] bg-[#252887] hover:bg-[#1a1c5e] shadow-md"
          >
            Signup and discover
          </Button>
          <div>
            <Link
              to="/login"
              className="text-sm hover:underline text-white/90 drop-shadow-sm"
            >
              Already have an account? Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
