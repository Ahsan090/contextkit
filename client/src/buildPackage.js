// Turns one or more context documents into text you can paste into an AI assistant.
export function buildPackage(contexts) {
  const projects = contexts.map((context) => {
    const sections = context.sections.map((section) => `### ${section.title}\n${section.content}`);
    return [`## Project: ${context.name}`, ...sections].join("\n\n");
  });
  return ["# AI Context Package", ...projects].join("\n\n");
}
