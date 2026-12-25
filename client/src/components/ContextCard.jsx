import { useState } from "react";
import { Pencil, Sparkles, Trash2 } from "lucide-react";

export function formatDate(date) {
  if (!date) return "date unknown";
  return new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default function ContextCard({ context, go, onDelete }) {
  const [confirming, setConfirming] = useState(false);
  const { name, category, description, tags, sections, createdAt } = context;

  return (
    <article className="card flex flex-col p-5 transition-colors hover:border-accent/50">
      <div className="flex items-start justify-between gap-3">
        <h2 className="min-w-0 font-semibold wrap-anywhere">{name}</h2>
        <span className="shrink-0 rounded-md bg-accent/15 px-2 py-0.5 text-xs text-accent-soft">{category}</span>
      </div>

      {description && <p className="mt-1.5 text-sm text-muted wrap-anywhere">{description}</p>}

      {tags.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <li key={tag} className="rounded-md border border-line px-2 py-0.5 text-xs text-muted wrap-anywhere">
              {tag}
            </li>
          ))}
        </ul>
      )}

      <p className="mt-4 mb-4 text-xs text-muted">
        {sections.length} {sections.length === 1 ? "section" : "sections"}, {createdAt && "created "}{formatDate(createdAt)}
      </p>

      <div className="mt-auto flex items-center gap-1 border-t border-line pt-3">
        {confirming ? (
          <>
            <span className="mr-auto text-sm">Delete this context?</span>
            <button className="btn" onClick={() => setConfirming(false)}>Keep</button>
            <button className="btn text-danger" onClick={() => onDelete(context._id)}>Delete</button>
          </>
        ) : (
          <>
            <button className="btn mr-auto" onClick={() => go("generator", context)}>
              <Sparkles size={15} className="text-accent-soft" />
              Generate context
            </button>
            <button className="icon-btn" onClick={() => go("form", context)} aria-label={`Edit ${name}`} title="Edit">
              <Pencil size={16} />
            </button>
            <button className="icon-btn hover:text-danger" onClick={() => setConfirming(true)} aria-label={`Delete ${name}`} title="Delete">
              <Trash2 size={16} />
            </button>
          </>
        )}
      </div>
    </article>
  );
}
