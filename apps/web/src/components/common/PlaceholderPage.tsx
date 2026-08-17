export function PlaceholderPage({ title, icon, description }: { title: string; icon: string; description: string }) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white/90 p-8 shadow-xl">
      <p className="text-4xl">{icon}</p>
      <h2 className="mt-4 text-3xl font-semibold text-heritage-deep">{title}</h2>
      <p className="mt-3 max-w-2xl text-slate-700">{description}</p>
    </section>
  );
}
