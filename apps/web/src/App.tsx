import { useState } from "react";
import { FamilyTreePage } from "./components/family-tree/FamilyTreePage";
import { OverviewPage } from "./components/overview/OverviewPage";
import { PlaceholderPage } from "./components/common/PlaceholderPage";
import { Button } from "./components/ui/button";

type Page = "overview" | "family-tree" | "documents" | "events" | "admin";

const NAV_ITEMS: { id: Page; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "family-tree", label: "Family Tree" },
  { id: "documents", label: "Documents" },
  { id: "events", label: "Events" },
  { id: "admin", label: "Admin" },
];

export default function App() {
  const [page, setPage] = useState<Page>("overview");

  return (
    <main className="min-h-screen bg-gradient-to-br from-heritage-parchment via-white to-heritage-clay/20 p-5 md:p-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-lg backdrop-blur">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-heritage-clay">Heritage Platform</p>
              <h1 className="mt-2 text-3xl font-semibold text-heritage-deep">Sokhulu Tenant Dashboard</h1>
            </div>
            <nav className="flex flex-wrap gap-2">
              {NAV_ITEMS.map((item) => (
                <Button
                  key={item.id}
                  type="button"
                  variant={page === item.id ? "default" : "secondary"}
                  onClick={() => setPage(item.id)}
                  className={page === item.id ? "opacity-100" : "opacity-90"}
                >
                  {item.label}
                </Button>
              ))}
            </nav>
          </div>
        </header>

        {page === "overview" && <OverviewPage onEnterTree={() => setPage("family-tree")} />}
        {page === "family-tree" && <FamilyTreePage />}
        {page === "documents" && (
          <PlaceholderPage title="Documents" icon="📚" description="Archive records, scanned certificates, oral histories and supporting material." />
        )}
        {page === "events" && (
          <PlaceholderPage title="Events" icon="🎉" description="Timeline entries, ceremonies and community milestones." />
        )}
        {page === "admin" && (
          <PlaceholderPage title="Administration" icon="⚙️" description="Tenant settings, user access, roles and system configuration." />
        )}
      </div>
    </main>
  );
}
