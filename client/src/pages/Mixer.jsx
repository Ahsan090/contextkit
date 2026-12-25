import { useEffect, useState } from "react";
import { Blend } from "lucide-react";
import { api, fillMissing } from "../api";
import { buildPackage } from "../buildPackage";
import CopyButton from "../components/CopyButton";
import EmptyState from "../components/EmptyState";

export default function Mixer({ allContexts, go }) {
  const [picked, setPicked] = useState([]); // IDs, in the order they were ticked
  const [mixed, setMixed] = useState([]); // the documents MongoDB sent back
  const [error, setError] = useState("");

  // Whenever the choice changes, ask the server, which uses find() with $in.
  useEffect(() => {
    if (picked.length === 0) {
      setMixed([]);
      return;
    }
    let outdated = false;
    api(`/contexts/mix?ids=${picked.join(",")}`)
      .then((found) => {
        if (outdated) return;
        setMixed(found.map(fillMissing));
        setError("");
      })
      .catch((err) => !outdated && setError(err.message));
    return () => {
      outdated = true;
    };
  }, [picked]);

  function toggle(id) {
    setPicked(picked.includes(id) ? picked.filter((other) => other !== id) : [...picked, id]);
  }

  const text = buildPackage(mixed);
  const words = text.split(/\s+/).length;

  return (
    <>
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Context mixer</h1>
        <p className="mt-1 text-muted">Combine several contexts into one package. They're added in the order you tick them.</p>
      </header>

      {error && <p role="alert" className="mb-6 text-sm text-danger">{error}</p>}

      {allContexts.length === 0 ? (
        <EmptyState title="Nothing to mix yet" text="Create at least two contexts, then combine them here.">
          <button className="btn-primary" onClick={() => go("form")}>Create a context</button>
        </EmptyState>
      ) : (
        <div className="grid items-start gap-6 @3xl:grid-cols-5">
          <fieldset className="card min-w-0 @3xl:col-span-2">
            <legend className="sr-only">Contexts to combine</legend>
            <div className="flex min-h-13 items-center justify-between border-b border-line px-4 text-sm">
              <span className="text-muted">{picked.length} selected</span>
              {picked.length > 0 && (
                <button className="text-accent-soft hover:text-ink" onClick={() => setPicked([])}>Clear</button>
              )}
            </div>
            <ul className="max-h-[60vh] divide-y divide-line overflow-y-auto">
              {allContexts.map(({ _id, name, category, sections }) => {
                const position = picked.indexOf(_id) + 1; // 0 means not picked
                return (
                  <li key={_id}>
                    <label className={`flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors hover:bg-raised ${position ? "bg-accent/10" : ""}`}>
                      <input type="checkbox" className="size-4 shrink-0 accent-accent" checked={position > 0} onChange={() => toggle(_id)} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium wrap-anywhere">{name}</span>
                        <span className="text-xs text-muted">
                          {category}, {sections.length} {sections.length === 1 ? "section" : "sections"}
                        </span>
                      </span>
                      {position > 0 && (
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent/25 text-xs font-semibold text-accent-soft tabular-nums">
                          {position}
                        </span>
                      )}
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>

          <section aria-label="Combined package" className="min-w-0 @3xl:col-span-3">
            {mixed.length === 0 ? (
              <div className="card flex flex-col items-center px-6 py-14 text-center">
                <Blend size={28} className="text-accent-soft" />
                <h2 className="mt-4 font-semibold">Pick contexts to combine</h2>
                <p className="mt-1 max-w-sm text-sm text-muted">Tick two or more, and the finished package appears here.</p>
              </div>
            ) : (
              <>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-muted tabular-nums">
                    {mixed.length} {mixed.length === 1 ? "context" : "contexts"}, {words} words
                  </p>
                  <CopyButton text={text} onError={setError} />
                </div>
                <pre className="card p-6 font-mono text-sm leading-relaxed whitespace-pre-wrap wrap-anywhere">{text}</pre>
              </>
            )}
          </section>
        </div>
      )}
    </>
  );
}
