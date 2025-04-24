import Footer from "~/components/Footer";
import Navbar from "~/components/Navbar";

export default function About() {
  return (
    <div>
      <div className="relative">
        <div className="h-[600px] w-full">
          <img
            className="h-full w-full object-cover"
            alt="The soenderhoej 7g Building at Erhvervsakademi Aarhus"
            src="/images/soenderhoej-7g.jpeg"
          />
        </div>
        <div className="absolute inset-0 bg-black opacity-35"></div>
      </div>
      <div className="mx-auto flex min-h-screen max-w-2xl flex-grow flex-col px-6 py-24">
        <h1 className="mb-4 text-4xl font-bold">About Candidate.dk</h1>
        <p className="text-xl">
          Welcome to our collaborative platform developed by students from the
          PBA Web Development at Erhvervsakademi Aarhus! As part of our academic
          journey and preparation for real-world projects, we're excited to
          present a space where you can discover your next digital intern or
          employee.
        </p>
        <br />
        <p className="text-xl">
          Our platform offers a unique opportunity to connect with digitally
          native candidates, whether you're seeking interns, full-time, or
          part-time employees. Explore profiles curated from students and
          graduates specializing in <strong> Multimedia Design</strong>,
          <strong> PBA Digital Concept Development</strong>, and
          <strong> PBA Web Development </strong> at Business Academy Aarhus.
        </p>
        <br />
        <p className="text-xl">
          We value your feedback and suggestions to enhance our platform. Feel
          free to reach out to us at{" "}
          <a
            className="hover:text-primaryHover underline"
            href="mailto:dob@eaaa.dk"
          >
            {" "}
            dob@eaaa.dk
          </a>{" "}
          with any thoughts or ideas you may have.
        </p>
        <br />
        <p className="text-xl">
          Additionally, you can meet our talented candidates at various
          internship events hosted by the Academy. For more details about the
          portal or upcoming events, please contact Line Skjødt at{" "}
          <a
            className="hover:text-primaryHover underline"
            href="mailto:lskj@eaaa.dk"
          >
            lskj@eaaa.dk.
          </a>
        </p>
      </div>
    </div>
  );
}
