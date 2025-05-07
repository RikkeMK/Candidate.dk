import { Button } from "./ui/button";
import { href, Link } from "react-router";
import FullLogo from "/logos/logo-full.svg?url";

export default function Hero() {
  return (
    <div className="relative flex min-h-[600px] items-center justify-center">
      {/* Background Image with Enhanced Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="/images/company-day.webp"
          alt="People walking around at company day"
          className="h-full w-full object-cover"
        />
        {/* Subtle blur and gradient overlay for better text visibility */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/20 backdrop-blur-[2px]" />
      </div>

      {/* Content */}
      <div className="relative z-10 mx-auto flex max-w-3xl flex-col gap-4 px-4 text-center text-white">
        <div className="mb-4 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <h1 className="text-4xl font-bold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)] md:text-5xl">
            Welcome to
          </h1>

          {/* Logo with enhanced visibility */}
          <div className="relative">
            <img
              src={FullLogo}
              alt="Candidate Logo"
              className="mx-auto h-8 drop-shadow-[0_0_8px_rgba(255,255,255,0.5)] md:h-10"
            />
          </div>
        </div>

        {/* Enhanced paragraph text with better readability */}
        <p className="mx-auto mb-8 max-w-2xl text-lg text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)] md:text-xl">
          Candidate is your shortcut to finding ambitious and creative interns
          in web development, multimedia design, and digital concept
          development. Here, companies meet the digital talents of the future –
          ready to contribute fresh ideas, technical skills, and a drive for
          innovation.
        </p>

        <div className="space-y-4">
          <Link to={href("/signup")}>
            <Button
              size="lg"
              className="min-w-[200px] bg-[#252887] shadow-md hover:bg-[#1a1c5e]"
            >
              Signup and discover
            </Button>
          </Link>
          <div>
            <Link
              to={href("/signin")}
              className="text-sm text-white/90 drop-shadow-sm hover:underline"
            >
              Already have an account? Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
