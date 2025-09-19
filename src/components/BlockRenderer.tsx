import React, { JSX } from "react";
import { Block, RendererProps } from "../types";
import { InlineText } from "./InlineText";
import { Formula } from "../plugins/Formula";
import { SyntaxHighlighter } from "./SyntaxHighlighter";

export const BlockRenderer: React.FC<RendererProps> = ({
  blocks,
  className = "",
}) => {
  const renderBlock = (block: Block): JSX.Element => {
    switch (block.type) {
      case "heading1":
        return (
          <h1 key={block.id} className="text-3xl font-bold mb-4 mt-6">
            {block.content?.map((segment, idx) => (
              <InlineText key={idx} segment={segment} />
            ))}
          </h1>
        );

      case "heading2":
        return (
          <h2 key={block.id} className="text-2xl font-semibold mb-3 mt-5">
            {block.content?.map((segment, idx) => (
              <InlineText key={idx} segment={segment} />
            ))}
          </h2>
        );

      case "heading3":
        return (
          <h3 key={block.id} className="text-xl font-semibold mb-2 mt-4">
            {block.content?.map((segment, idx) => (
              <InlineText key={idx} segment={segment} />
            ))}
          </h3>
        );

      case "quote":
        return (
          <blockquote
            key={block.id}
            className="border-l-4 border-gray-300 pl-4 py-2 my-4 italic text-gray-700"
          >
            {block.content?.map((segment, idx) => (
              <InlineText key={idx} segment={segment} />
            ))}
          </blockquote>
        );

      case "code_block":
        return (
          <div key={block.id} className="my-6">
            <div className="bg-gray-900 rounded-lg overflow-x-auto shadow-sm border border-gray-700">
              <SyntaxHighlighter
                code={
                  block.content?.map((segment) => segment.text).join("") || ""
                }
                language={block.metadata?.language || "text"}
                className="p-3 text-xs"
              />
            </div>
            {block.metadata?.caption && (
              <p className="text-sm text-gray-600 mt-2 italic">
                {block.metadata.caption}
              </p>
            )}
          </div>
        );

      case "divider":
        return <hr key={block.id} className="my-6 border-gray-300" />;

      case "image":
        return (
          <figure key={block.id} className="my-6">
            <img
              src={block.metadata?.src}
              alt={block.metadata?.alt || ""}
              className="max-w-full h-auto rounded-lg shadow-md border border-gray-200"
            />
            {block.metadata?.caption && (
              <figcaption className="text-sm text-gray-600 mt-3 text-center italic">
                {block.metadata.caption}
              </figcaption>
            )}
          </figure>
        );

      case "formula":
        return (
          <div key={block.id} className="my-6">
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <Formula
                expression={block.metadata?.expression || ""}
                displayMode={true}
              />
            </div>
            {block.metadata?.caption && (
              <p className="text-sm text-gray-600 mt-3 text-center italic">
                {block.metadata.caption}
              </p>
            )}
          </div>
        );

      case "callout":
        return (
          <div
            key={block.id}
            className="my-6 p-4 bg-blue-50 border-l-4 border-blue-400 rounded-r-lg shadow-sm"
          >
            <div className="flex items-start gap-3">
              <span className="text-xl flex-shrink-0">
                {block.metadata?.icon || "!"}
              </span>
              <div className="flex-1">
                {block.content?.map((segment, idx) => (
                  <InlineText key={idx} segment={segment} />
                ))}
                {block.children && block.children.map(renderBlock)}
              </div>
            </div>
          </div>
        );

      case "table":
        // Simple table implementation - you can expand this
        return (
          <div key={block.id} className="my-4 overflow-x-auto">
            <table className="min-w-full border-collapse border border-gray-300">
              <tbody>
                {block.children?.map((row, rowIdx) => (
                  <tr key={rowIdx}>
                    {row.children?.map((cell, cellIdx) => (
                      <td key={cellIdx} className="border border-gray-300 p-2">
                        {cell.content?.map((segment, segIdx) => (
                          <InlineText key={segIdx} segment={segment} />
                        ))}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {block.metadata?.caption && (
              <p className="text-sm text-gray-600 mt-2 text-center">
                {block.metadata.caption}
              </p>
            )}
          </div>
        );

      case "bullet_list":
        return (
          <ul key={block.id} className="my-4 list-disc list-inside space-y-1">
            {block.children?.map((item, idx) => (
              <li key={item.id} className="text-gray-800">
                {item.content?.map((segment, segIdx) => (
                  <InlineText key={segIdx} segment={segment} />
                ))}
              </li>
            ))}
          </ul>
        );

      case "numbered_list":
        return (
          <ol
            key={block.id}
            className="my-4 list-decimal list-inside space-y-1"
          >
            {block.children?.map((item, idx) => (
              <li key={item.id} className="text-gray-800">
                {item.content?.map((segment, segIdx) => (
                  <InlineText key={segIdx} segment={segment} />
                ))}
              </li>
            ))}
          </ol>
        );

      default: // paragraph
        return (
          <p key={block.id} className="mb-4 leading-relaxed">
            {block.content?.map((segment, idx) => (
              <InlineText key={idx} segment={segment} />
            ))}
          </p>
        );
    }
  };

  return (
    <div className={`prose max-w-none ${className}`}>
      {blocks.map(renderBlock)}
    </div>
  );
};
