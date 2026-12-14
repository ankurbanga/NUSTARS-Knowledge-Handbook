const base = import.meta.env.BASE_URL;

export default function Introduction() {
  return (
    <main className="w-screen h-screen overflow-hidden relative bg-bg text-text font-body">
      <header className="absolute left-[6vw] right-[6vw] top-[6vh] flex items-center justify-between gap-[4vw]">
        <img
          src={`${base}brand/nustars-horizontal-white.webp`}
          crossOrigin="anonymous"
          alt="NUSTARS"
          className="w-[19vw] h-auto"
        />
        <p className="text-[1.65vw] leading-[1.3] text-muted">
          Northwestern University’s student rocketry team
        </p>
      </header>

      <section className="absolute left-[6vw] right-[6vw] top-[25vh]" aria-labelledby="problem">
        <h1 id="problem" className="font-display text-[5.2vw] font-light leading-[1.14]">
          <span className="block">The team builds rockets.</span>
          <span className="block">The knowledge is harder to navigate.</span>
        </h1>
        <p className="mt-[3vh] max-w-[84vw] text-[2vw] leading-[1.4] text-muted">
          Design decisions, test results, and lessons from past seasons are spread across Google Drive reports, slides, and notes.
        </p>
      </section>

      <section className="absolute left-[6vw] right-[6vw] top-[67vh] grid grid-cols-[0.85fr_1.15fr] gap-[4vw] border-t border-white/25 pt-[3vh]" aria-label="Two student needs">
        <div>
          <h2 className="text-[1.5vw] leading-[1.4] text-muted">Joining a subsystem</h2>
          <p className="mt-[1vh] text-[2.4vw] leading-[1.25] font-semibold">Where do I start?</p>
        </div>
        <div>
          <h2 className="text-[1.5vw] leading-[1.4] text-muted">Working across teams</h2>
          <p className="mt-[1vh] text-[2.4vw] leading-[1.25] font-semibold">What did we do last time—and why?</p>
        </div>
      </section>

      <footer className="absolute left-[6vw] right-[6vw] bottom-[6vh] flex items-center justify-between gap-[4vw] text-[1.5vw] leading-[1.3]">
        <p className="font-semibold">NUSTARS Knowledge Handbook</p>
        <p className="text-muted">Explore by part. Find the source.</p>
      </footer>
    </main>
  );
}
