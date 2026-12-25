import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { api, onQueriesRan } from "../api";

// What each method does, in plain words.
const MEANING = {
  find: "Gets every document that matches the filter.",
  findOne: "Gets one document.",
  insertOne: "Saves one new document.",
  updateOne: "Finds one document and changes the fields in $set.",
  deleteOne: "Removes one document.",
  countDocuments: "Counts the documents.",
  aggregate: "Groups documents and calculates a result.",
  createIndex: "Makes filtering by this field faster. Runs when the server starts.",
};

const RESULT_WORD = {
  insertOne: "inserted",
  updateOne: "matched",
  deleteOne: "deleted",
};

function describeResult({ method, count, error }) {
  if (error) return "failed";
  if (method === "createIndex") return "index ready";
  if (method === "countDocuments") return "1 number returned";
  if (method === "aggregate") return `${count} ${count === 1 ? "group" : "groups"} returned`;
  return `${count} ${count === 1 ? "document" : "documents"} ${RESULT_WORD[method] ?? "returned"}`;
}

export default function QueryInspector({ onClose }) {
  const [queries, setQueries] = useState([]);
  const [error, setError] = useState("");

  // Load the list now, and again each time the app has used the database.
  useEffect(() => {
    let latest = 0;
    async function load() {
      const request = ++latest;
      try {
        const found = await api("/queries");
        if (request !== latest) return; // a newer request has replaced this one
        setQueries(found);
        setError("");
      } catch (err) {
        if (request === latest) setError(err.message);
      }
    }
    load();
    const stopListening = onQueriesRan(load);
    return () => {
      latest = -1;
      stopListening();
    };
  }, []);

  return (
    <aside
      aria-label="Query Inspector"
      className="fixed inset-x-0 bottom-0 z-10 flex h-[45vh] flex-col border-t border-line bg-panel xl:sticky xl:top-0 xl:h-screen xl:w-88 xl:shrink-0 xl:border-t-0 xl:border-l"
    >
      <header className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <h2 className="font-semibold">Query Inspector</h2>
          <p className="mt-0.5 text-xs text-muted">The last 20 MongoDB queries, newest first</p>
        </div>
        <button className="icon-btn -mt-1 -mr-2" onClick={onClose} aria-label="Close Query Inspector">
          <X size={16} />
        </button>
      </header>

      {error && <p role="alert" className="px-5 py-4 text-sm text-danger">{error}</p>}

      <ol className="flex-1 divide-y divide-line overflow-y-auto" tabIndex={0} aria-label="Recent queries">
        {queries.map((query) => (
          <li key={query.id} className="px-5 py-4">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-mono text-sm font-semibold text-accent-soft">{query.method}</h3>
              <time className="text-xs text-muted tabular-nums">{new Date(query.time).toLocaleTimeString("en-GB")}</time>
            </div>
            <p className="mt-1 text-xs text-muted">{MEANING[query.method]}</p>
            <pre className="mt-2.5 rounded-lg bg-canvas p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap wrap-anywhere">
              {query.text}
            </pre>
            <p className={`mt-2 text-xs tabular-nums ${query.error ? "text-danger" : "text-muted"}`}>
              {describeResult(query)}, {query.ms < 1 ? "under 1" : Math.round(query.ms)} ms
            </p>
            {query.error && <p className="mt-1 text-xs text-danger wrap-anywhere">{query.error}</p>}
          </li>
        ))}
      </ol>
    </aside>
  );
}
