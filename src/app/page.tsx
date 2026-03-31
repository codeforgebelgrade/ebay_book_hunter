import BookHunter from "@/components/book-hunter";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <section className="relative overflow-hidden rounded-[2.5rem] border border-white/60 bg-[linear-gradient(135deg,#f7f0df_0%,#f4fbf5_48%,#eef4ff_100%)] px-6 py-10 shadow-[0_30px_120px_rgba(31,41,55,0.14)] sm:px-8 lg:px-10 lg:py-12">
        <div className="pointer-events-none absolute -right-20 top-0 h-64 w-64 rounded-full bg-[radial-gradient(circle,_rgba(16,185,129,0.2),_rgba(16,185,129,0)_70%)]" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-56 w-56 rounded-full bg-[radial-gradient(circle,_rgba(59,130,246,0.16),_rgba(59,130,246,0)_72%)]" />
        <div className="relative">
          <p className="text-sm font-semibold uppercase tracking-[0.32em] text-emerald-800">
            eBay Book Hunter
          </p>
          <h1 className="mt-5 max-w-3xl text-5xl leading-none font-semibold text-slate-950 sm:text-6xl">
            Manual book search with UK-first ranking and low-to-high pricing.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-slate-700 sm:text-lg">
            Start with the simplest flow: enter a title, an author, or both, then review matching eBay listings sorted for UK availability and value.
          </p>
        </div>
      </section>

      <section className="mt-8 flex-1">
        <BookHunter />
      </section>
    </main>
  );
}
