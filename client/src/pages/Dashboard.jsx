import { ArrowRight, Plus } from "lucide-react";
import EmptyState from "../components/EmptyState";
import { formatDate } from "../components/ContextCard";

export default function Dashboard({ contexts, stats, go }) {
  // Counted here in JavaScript, from the contexts we already loaded.
  const totalSections = contexts.reduce((sum, context) => sum + context.sections.length, 0);

  // From the MongoDB $group aggregation: [{ _id: "Education", total: 2 }, ...]
  const categories = [...stats.categories].sort((a, b) => b.total - a.total);
  const largest = Math.max(...categories.map((category) => category.total));

  const figures = [
    ["Contexts", stats.totalContexts],
    ["Categories", categories.length],
    ["Embedded sections", totalSections],
  ];

  return (
    <>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-muted">Explain your project once, then reuse it with any AI assistant.</p>
        </div>
        <button className="btn-primary" onClick={() => go("form")}>
          <Plus size={17} /> Create a context
        </button>
      </header>

      {contexts.length === 0 ? (
        <EmptyState title="No contexts yet" text="Create your first one to save a project's background, requirements and preferences.">
          <button className="btn-primary" onClick={() => go("form")}>Create a context</button>
        </EmptyState>
      ) : (
        <>
          <dl className="card grid divide-line max-sm:divide-y sm:grid-cols-3 sm:divide-x">
            {figures.map(([label, value]) => (
              <div key={label} className="flex flex-col-reverse px-6 py-5">
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="text-3xl font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 grid items-start gap-6 @3xl:grid-cols-5">
            <section className="card p-6 @3xl:col-span-2">
              <h2 className="font-semibold">Contexts per category</h2>
              <ul className="mt-5 space-y-4">
                {categories.map(({ _id, total }) => (
                  <li key={_id}>
                    <div className="mb-1.5 flex justify-between gap-3 text-sm">
                      <span className="min-w-0 wrap-anywhere">{_id ?? "No category"}</span>
                      <span className="text-muted tabular-nums">{total}</span>
                    </div>
                    <div className="h-2 rounded-full bg-raised">
                      <div className="h-2 rounded-full bg-accent" style={{ width: `${(total / largest) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section className="card p-6 @3xl:col-span-3">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Recently created</h2>
                <button className="flex items-center gap-1 text-sm text-accent-soft hover:text-ink" onClick={() => go("library")}>
                  View library <ArrowRight size={15} />
                </button>
              </div>
              <ul className="mt-3 divide-y divide-line">
                {contexts.slice(0, 5).map((context) => (
                  <li key={context._id}>
                    <button
                      className="group flex w-full items-center justify-between gap-4 py-3 text-left"
                      onClick={() => go("generator", context)}
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium group-hover:text-accent-soft">{context.name}</span>
                        <span className="text-xs text-muted">{context.category}</span>
                      </span>
                      <span className="shrink-0 text-xs text-muted">{formatDate(context.createdAt)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}
    </>
  );
}
