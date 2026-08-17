import { Button } from "../ui/button";

export function OverviewPage({ onEnterTree }: { onEnterTree: () => void }) {
  return (
    <section className="space-y-8">
      <div className="rounded-3xl border border-heritage-deep/15 bg-white/85 p-8 shadow-xl">
        <p className="text-sm uppercase tracking-[0.25em] text-heritage-clay">Overview</p>
        <h2 className="mt-3 text-4xl font-semibold text-heritage-deep">Preserve the lineage, stories, and living memory of the family.</h2>
        <p className="mt-4 max-w-3xl text-slate-700">
          This workspace gives your team a rapid way to explore the family tree, inspect direct relationships,
          confirm edits, and grow branches without losing the historical context of each person.
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <Button onClick={onEnterTree}>Open family tree</Button>
          <Button variant="secondary" type="button" onClick={() => window.alert("Timeline and memory capture is ready for the next phase of the app.")}>
            View timeline
          </Button>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <OverviewStat title="Active members" value="128" detail="Across the current tenant" />
        <OverviewStat title="Relationship links" value="342" detail="Parents, spouses, siblings and children" />
        <OverviewStat title="Shared stories" value="38" detail="Documents and oral history entries" />
      </div>
    </section>
  );
}

function OverviewStat({ title, value, detail }: { title: string; value: string; detail: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <p className="text-sm uppercase tracking-[0.2em] text-slate-500">{title}</p>
      <p className="mt-3 text-4xl font-semibold text-heritage-deep">{value}</p>
      <p className="mt-2 text-sm text-slate-600">{detail}</p>
    </div>
  );
}
