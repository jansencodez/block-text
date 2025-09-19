import React, { useState } from "react";
import {
  BlockEditor,
  BlockRenderer,
  Block,
  createBlock,
  createTextSegment,
} from "block-text";

// Example usage of Block Text
export function ExampleApp() {
  const [blocks, setBlocks] = useState<Block[]>([
    createBlock("heading1", "Welcome to Block Editor"),
    createBlock(
      "paragraph",
      "This is a simple example of how to use the Block Editor Library."
    ),
    createBlock("heading2", "Features"),
    createBlock("bullet_list", "", {
      children: [
        createBlock("paragraph", "Rich text formatting"),
        createBlock("paragraph", "Syntax highlighting"),
        createBlock("paragraph", "LaTeX formulas"),
      ],
    }),
    createBlock("heading2", "Code Example"),
    createBlock(
      "code_block",
      `function greet(name) {
  return \`Hello, \${name}!\`;
}

console.log(greet("World"));`,
      {
        language: "javascript",
      }
    ),
    createBlock("heading2", "Math Formula"),
    createBlock("formula", "", {
      expression: "E = mc^2",
    }),
    createBlock(
      "callout",
      "This is a callout block with important information!",
      {
        icon: "!",
      }
    ),
  ]);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Block Editor Example</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Editor */}
        <div className="border rounded-lg p-4">
          <h2 className="text-xl font-semibold mb-4">Editor</h2>
          <BlockEditor
            blocks={blocks}
            onChange={setBlocks}
            isDarkMode={false}
            className="min-h-[400px]"
          />
        </div>

        {/* Preview */}
        <div className="border rounded-lg p-4">
          <h2 className="text-xl font-semibold mb-4">Preview</h2>
          <div className="min-h-[400px]">
            <BlockRenderer blocks={blocks} />
          </div>
        </div>
      </div>

      {/* Export Section */}
      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-2">Export Options</h3>
        <div className="space-x-2">
          <button
            onClick={() => {
              const json = JSON.stringify(blocks, null, 2);
              const blob = new Blob([json], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "blocks.json";
              a.click();
            }}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Export JSON
          </button>
          <button
            onClick={() => {
              // Simple markdown export
              const markdown = blocks
                .map((block) => {
                  switch (block.type) {
                    case "heading1":
                      return `# ${block.content?.[0]?.text || ""}`;
                    case "heading2":
                      return `## ${block.content?.[0]?.text || ""}`;
                    case "heading3":
                      return `### ${block.content?.[0]?.text || ""}`;
                    case "paragraph":
                      return block.content?.[0]?.text || "";
                    case "code_block":
                      return `\`\`\`${block.metadata?.language || ""}\n${
                        block.content?.[0]?.text || ""
                      }\n\`\`\``;
                    case "quote":
                      return `> ${block.content?.[0]?.text || ""}`;
                    default:
                      return block.content?.[0]?.text || "";
                  }
                })
                .join("\n\n");

              const blob = new Blob([markdown], { type: "text/markdown" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "blocks.md";
              a.click();
            }}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
          >
            Export Markdown
          </button>
        </div>
      </div>
    </div>
  );
}

export default ExampleApp;
