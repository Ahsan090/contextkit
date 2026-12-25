import { useEffect, useState } from "react";
import { Blend, Database, LayoutDashboard, Library as LibraryIcon, Layers, Plus } from "lucide-react";
import { api, fillMissing } from "./api";
import Dashboard from "./pages/Dashboard";
import Library from "./pages/Library";
import ContextForm from "./pages/ContextForm";
import Generator from "./pages/Generator";
import Mixer from "./pages/Mixer";
import QueryInspector from "./components/QueryInspector";

const NAV = [
  { page: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { page: "library", label: "Library", icon: LibraryIcon },
  { page: "mixer", label: "Mixer", icon: Blend },
];

export default function App() {
  // Which page is showing, and which context it is about (if any).
  const [view, setView] = useState({ page: "dashboard", context: null });
  const [contexts, setContexts] = useState(null); // null means still loading
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  // The inspector starts open only when the screen is wide enough to fit it at the side.
  const [showInspector, setShowInspector] = useState(() => window.innerWidth >= 1280);

  // Load everything again after each change, so the dashboard is always correct.
  async function refresh() {
    try {
      const [allContexts, summary] = await Promise.all([api("/contexts"), api("/stats/summary")]);
      setContexts(
        allContexts.map(fillMissing).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      );
      setStats(summary);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  function go(page, context = null) {
    setView({ page, context });
    window.scrollTo(0, 0);
  }

  async function deleteContext(id) {
    try {
      await api(`/contexts/${id}`, "DELETE");
      await refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  let content;
  if (view.page === "form") {
    content = (
      <ContextForm
        context={view.context}
        onCancel={() => go("library")}
        onSaved={() => {
          refresh();
          go("library");
        }}
      />
    );
  } else if (view.page === "generator") {
    content = <Generator id={view.context._id} go={go} />;
  } else if (!contexts || !stats) {
    content = !error && <p className="text-muted">Loading your contexts…</p>;
  } else if (view.page === "library") {
    content = <Library allContexts={contexts} go={go} onDelete={deleteContext} />;
  } else if (view.page === "mixer") {
    content = <Mixer allContexts={contexts} go={go} />;
  } else {
    content = <Dashboard contexts={contexts} stats={stats} go={go} />;
  }

  return (
    <div className="min-h-screen md:flex">
      <aside className="flex items-center gap-2 border-b border-line bg-panel/60 p-3 md:sticky md:top-0 md:h-screen md:w-56 md:shrink-0 md:flex-col md:items-stretch md:border-r md:border-b-0 md:p-4">
        <div className="mr-auto flex items-center gap-2.5 font-semibold md:mr-0 md:mb-6 md:px-2">
          <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-accent to-[#4b62e6] text-white">
            <Layers size={17} />
          </span>
          <span className="max-sm:sr-only">ContextKit</span>
        </div>

        <nav className="flex gap-1 md:flex-col">
          {NAV.map(({ page, label, icon: Icon }) => (
            <button
              key={page}
              onClick={() => go(page)}
              aria-current={view.page === page ? "page" : undefined}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
                view.page === page ? "bg-raised text-ink" : "text-muted hover:text-ink"
              }`}
            >
              <Icon size={17} />
              <span className="max-sm:sr-only">{label}</span>
            </button>
          ))}
        </nav>

        <button className="btn-primary md:mt-4" onClick={() => go("form")} aria-label="New context">
          <Plus size={17} />
          <span className="max-md:sr-only">New context</span>
        </button>

        <button
          onClick={() => setShowInspector(!showInspector)}
          aria-pressed={showInspector}
          className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors md:mt-auto ${
            showInspector ? "bg-raised text-ink" : "text-muted hover:text-ink"
          }`}
        >
          <Database size={17} />
          <span className="max-md:sr-only">Query Inspector</span>
        </button>
      </aside>

      <main className={`mx-auto w-full max-w-6xl min-w-0 px-4 py-8 md:px-10 md:py-10 ${showInspector ? "max-xl:pb-[50vh]" : ""}`}>
        {error && (
          <div role="alert" className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm">
            {error}
            <button className="btn" onClick={refresh}>Try again</button>
          </div>
        )}
        <div className="@container">{content}</div>
      </main>

      {showInspector && <QueryInspector onClose={() => setShowInspector(false)} />}
    </div>
  );
}
