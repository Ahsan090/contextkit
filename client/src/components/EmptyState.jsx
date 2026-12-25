import { FolderOpen } from "lucide-react";

export default function EmptyState({ title, text, children }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <FolderOpen size={28} className="text-accent-soft" />
      <h2 className="mt-4 font-semibold">{title}</h2>
      <p className="mt-1 mb-5 max-w-sm text-sm text-muted">{text}</p>
      {children}
    </div>
  );
}
