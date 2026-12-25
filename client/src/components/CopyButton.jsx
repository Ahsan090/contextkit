import { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function CopyButton({ text, onError }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onError("");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onError("The browser blocked copying. Select the text below and copy it instead.");
    }
  }

  return (
    <button className="btn-primary" onClick={copy} aria-live="polite">
      {copied ? <Check size={16} /> : <Copy size={16} />}
      {copied ? "Copied" : "Copy to clipboard"}
    </button>
  );
}
