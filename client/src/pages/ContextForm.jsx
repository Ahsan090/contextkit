import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { api } from "../api";

const CATEGORIES = ["Development", "Education", "Personal", "Business", "Research"];

// Used for both creating (context is null) and editing.
export default function ContextForm({ context, onCancel, onSaved }) {
  const [name, setName] = useState(context?.name ?? "");
  const [category, setCategory] = useState(context?.category ?? "Development");
  const [description, setDescription] = useState(context?.description ?? "");
  const [tags, setTags] = useState(context?.tags.join(", ") ?? "");
  const [sections, setSections] = useState(context?.sections ?? [{ title: "", content: "" }]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Keeps a category that was typed directly into MongoDB Compass.
  const categories = CATEGORIES.includes(category) ? CATEGORIES : [...CATEGORIES, category];

  function changeSection(index, field, value) {
    setSections(sections.map((section, i) => (i === index ? { ...section, [field]: value } : section)));
  }

  async function save(event) {
    event.preventDefault();
    setSaving(true);

    // One complete document, with the sections embedded inside it.
    const document = {
      name: name.trim(),
      category,
      description: description.trim(),
      tags: [...new Set(tags.split(",").map((tag) => tag.trim()).filter(Boolean))],
      sections,
    };

    try {
      if (context) {
        await api(`/contexts/${context._id}`, "PUT", document);
      } else {
        await api("/contexts", "POST", document);
      }
      onSaved();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">{context ? "Edit context" : "New context"}</h1>

      <div className="card grid gap-5 p-6 sm:grid-cols-2">
        <label className="text-sm">
          <span className="mb-1.5 block font-medium">Name</span>
          <input className="field" required value={name} onChange={(e) => setName(e.target.value)} placeholder="University project" />
        </label>
        <label className="text-sm">
          <span className="mb-1.5 block font-medium">Category</span>
          <select className="field" value={category} onChange={(e) => setCategory(e.target.value)}>
            {categories.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>
        <label className="text-sm sm:col-span-2">
          <span className="mb-1.5 block font-medium">Description</span>
          <input className="field" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What is this context for?" />
        </label>
        <label className="text-sm sm:col-span-2">
          <span className="mb-1.5 block font-medium">Tags</span>
          <input className="field" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="mongodb, react" />
          <span className="mt-1.5 block text-xs text-muted">Separate tags with commas.</span>
        </label>
      </div>

      <h2 className="mt-8 font-semibold">Sections</h2>
      <p className="mt-1 mb-4 text-sm text-muted">Each section covers one topic, such as requirements or technology stack.</p>

      <div className="space-y-4">
        {sections.map((section, index) => (
          <div key={index} className="card p-5">
            <div className="flex gap-2">
              <input
                className="field font-medium"
                required
                aria-label={`Section ${index + 1} title`}
                placeholder="Section title"
                value={section.title}
                onChange={(e) => changeSection(index, "title", e.target.value)}
              />
              <button
                type="button"
                className="icon-btn shrink-0 hover:text-danger"
                aria-label={`Remove section ${index + 1}`}
                title="Remove section"
                onClick={() => setSections(sections.filter((_, i) => i !== index))}
              >
                <Trash2 size={16} />
              </button>
            </div>
            <textarea
              className="field mt-3 min-h-24"
              required
              aria-label={`Section ${index + 1} content`}
              placeholder="What should the AI know?"
              value={section.content}
              onChange={(e) => changeSection(index, "content", e.target.value)}
            />
          </div>
        ))}
      </div>

      <button type="button" className="btn mt-4" onClick={() => setSections([...sections, { title: "", content: "" }])}>
        <Plus size={16} /> Add section
      </button>

      {error && <p role="alert" className="mt-6 text-sm text-danger">{error}</p>}

      <div className="mt-8 flex justify-end gap-3 border-t border-line pt-5">
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
        <button className="btn-primary" disabled={saving}>{context ? "Save changes" : "Create context"}</button>
      </div>
    </form>
  );
}
