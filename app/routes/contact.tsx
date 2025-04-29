export default function Contact() {
  return (
    <main className="mx-auto max-w-6xl">
      <h1 className="py-4 text-2xl font-bold">Contact</h1>
      <div className="opacity-75">
        <p>
          For any questions, issues, or feedback, you can contact us via e-mail
          at{" "}
          <a
            href="mailto:contact@candidate.dk"
            className="font-bold hover:underline"
          >
            contact@candidate.dk
          </a>
        </p>
        <p>
          For more information about Business Academy Aarhus, you can visit the{" "}
          <a className="font-bold hover:underline" href="https://www.eaaa.dk/">
            website
          </a>
        </p>
      </div>
    </main>
  );
}
