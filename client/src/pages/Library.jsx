import { useEffect, useState } from "react";
import { LayoutGrid, List, Search } from "lucide-react";
import { api, fillMissing } from "../api";
import ContextCard from "../components/ContextCard";
import EmptyState from "../components/EmptyState";

export default function Library({ allContexts, go, onDelete }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sectionTitle, setSectionTitle] = useState("");
  const [layout, setLayout] = useState("grid");
  const [results, setResults] = useState(allContexts);
  const [error, setError] = useState("");

  // The choices in the two dropdowns.
  const categories = [...new Set(allContexts.map((context) => context.category))].sort();
  const sectionTitles = [
    ...new Set(allContexts.flatMap((context) => context.sections.map((section) => section.title))),
  ].sort();

  // Whenever a filter changes, ask the server. MongoDB does the filtering.
  useEffect(() => {
    let outdated = false;

    // Wait until typing pauses, so we don't send a request for every letter.
    const timer = setTimeout(async () => {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (category) params.set("category", category);
      if (sectionTitle) params.set("sectionTitle", sectionTitle);

      try {
        const found = await api(`/contexts?${params}`);
        if (outdated) return;
        setResults(found.map(fillMissing).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
        setError("");
      } catch (err) {
        if (!outdated) setError(err.message);
      }
    }, 200);

    return () => {
      outdated = true;
      clearTimeout(timer);
    };
  }, [search, category, sectionTitle, allContexts]);

  function clearFilters() {
    setSearch("");
    setCategory("");
    setSectionTitle("");
  }

  return (
    <>
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Context library</h1>
        <p className="mt-1 text-muted">
          {results.length} of {allContexts.length} contexts
        </p>
      </header>

      <div className="mb-6 flex flex-wrap gap-3">
        <label className="relative min-w-56 flex-1">
          <span className="sr-only">Search by name</span>
          <Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
          <input className="field pl-9!" placeholder="Search by name" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>

        <select className="field sm:w-44!" aria-label="Filter by category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((name) => <option key={name}>{name}</option>)}
        </select>

        <select className="field sm:w-52!" aria-label="Filter by section title" value={sectionTitle} onChange={(e) => setSectionTitle(e.target.value)}>
          <option value="">Any section title</option>
          {sectionTitles.map((title) => <option key={title}>{title}</option>)}
        </select>

        <div className="hidden rounded-lg border border-line lg:flex">
          {[["grid", LayoutGrid], ["list", List]].map(([name, Icon]) => (
            <button
              key={name}
              className={`icon-btn ${layout === name ? "bg-raised text-ink" : ""}`}
              onClick={() => setLayout(name)}
              aria-label={`Show as ${name}`}
              aria-pressed={layout === name}
            >
              <Icon size={16} />
            </button>
          ))}
        </div>
      </div>

      {error && <p role="alert" className="mb-6 text-sm text-danger">{error}</p>}

      {allContexts.length === 0 ? (
        <EmptyState title="Your library is empty" text="Contexts you create will appear here.">
          <button className="btn-primary" onClick={() => go("form")}>Create a context</button>
        </EmptyState>
      ) : results.length === 0 ? (
        <EmptyState title="Nothing matches" text="Try a different name, or clear the filters to see every context.">
          <button className="btn" onClick={clearFilters}>Clear filters</button>
        </EmptyState>
      ) : (
        <div className={`grid gap-4 ${layout === "grid" ? "@2xl:grid-cols-2" : ""}`}>
          {results.map((context) => (
            <ContextCard key={context._id} context={context} go={go} onDelete={onDelete} />
          ))}
        </div>
      )}
    </>
  );
}
