import { useEffect, useState } from "react";
import { ArrowLeft, Pencil } from "lucide-react";
import { api, fillMissing } from "../api";
import { buildPackage } from "../buildPackage";
import CopyButton from "../components/CopyButton";

export default function Generator({ id, go }) {
  const [context, setContext] = useState(null);
  const [error, setError] = useState("");

  // Load this one context from the server, which uses findOne().
  useEffect(() => {
    api(`/contexts/${id}`).then((found) => setContext(fillMissing(found))).catch((err) => setError(err.message));
  }, [id]);

  return (
    <div className="mx-auto max-w-3xl">
      <button className="mb-5 flex items-center gap-1.5 text-sm text-muted hover:text-ink" onClick={() => go("library")}>
        <ArrowLeft size={15} /> Library
      </button>

      {error && <p role="alert" className="mb-5 text-sm text-danger">{error}</p>}
      {!context && !error && <p className="text-muted">Loading context…</p>}

      {context && (
        <>
          <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold tracking-tight wrap-anywhere">{context.name}</h1>
              <p className="mt-1 text-muted">Paste this into ChatGPT, Claude or Gemini.</p>
            </div>
            <div className="flex gap-2">
              <button className="btn" onClick={() => go("form", context)}>
                <Pencil size={15} /> Edit
              </button>
              <CopyButton text={buildPackage([context])} onError={setError} />
            </div>
          </header>

          <pre className="card p-6 font-mono text-sm leading-relaxed whitespace-pre-wrap wrap-anywhere">
            {buildPackage([context])}
          </pre>
        </>
      )}
    </div>
  );
}
