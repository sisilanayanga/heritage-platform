import { Button } from "./components/ui/button";

export default function App() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-heritage-parchment via-white to-heritage-clay/20 p-6 md:p-10">
      <section className="mx-auto max-w-4xl rounded-2xl border border-heritage-deep/15 bg-white/80 p-8 shadow-xl backdrop-blur">
        <p className="text-sm uppercase tracking-[0.2em] text-heritage-clay">Digital Heritage Platform</p>
        <h1 className="mt-2 text-4xl font-semibold text-heritage-deep md:text-5xl">Family stories, memories, and timelines in one place</h1>
        <p className="mt-4 max-w-2xl text-base text-slate-700">
          A multi-tenant, API-first platform for preserving and exploring family heritage.
        </p>
        <div className="mt-8 flex gap-4">
          <Button>Open Workspace</Button>
          <Button variant="secondary">View Timeline</Button>
        </div>
      </section>
    </main>
  );
}
