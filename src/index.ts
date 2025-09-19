// Export all types
export * from "./types";

// Export main components
export { BlockEditor } from "./components/BlockEditor";
export { BlockRenderer } from "./components/BlockRenderer";
export { InlineText } from "./components/InlineText";
export { SyntaxHighlighter } from "./components/SyntaxHighlighter";

// Export plugins
export { Formula } from "./plugins/Formula";

// Utility functions
export const createBlock = (
  type: import("./types").Block["type"],
  content?: string,
  metadata?: any
): import("./types").Block => {
  const block: import("./types").Block = {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    type,
    content: content ? [{ text: content, formats: [] }] : undefined,
    metadata: metadata || {},
  };

  // Initialize lists with empty children
  if (type === "bullet_list" || type === "numbered_list") {
    block.children = [
      {
        id: `item-${Date.now()}-1`,
        type: "paragraph",
        content: [{ text: "", formats: [] }],
      },
    ];
  }

  return block;
};

export const createTextSegment = (
  text: string,
  formats: import("./types").Format[] = []
): import("./types").TextSegment => ({
  text,
  formats,
});
