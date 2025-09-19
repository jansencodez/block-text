import React, { useState, useRef, useEffect } from "react";
import { Block, EditorProps, TextSegment, Format } from "../types";
import {
  FaHeading,
  FaParagraph,
  FaQuoteLeft,
  FaCode,
  FaImage,
  FaTable,
  FaMinus,
  FaPlus,
  FaBold,
  FaItalic,
  FaUnderline,
  FaCode as FaCodeIcon,
  FaLink,
  FaSuperscript,
  FaList,
  FaListOl,
  FaGripVertical,
} from "react-icons/fa";
import { SyntaxHighlighter } from "./SyntaxHighlighter";
import { Formula } from "../plugins/Formula";

export const BlockEditor: React.FC<EditorProps & { isDarkMode?: boolean }> = ({
  blocks,
  onChange,
  className = "",
  isDarkMode = false,
}) => {
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [draggedBlockId, setDraggedBlockId] = useState<string | null>(null);
  const [showFormattingToolbar, setShowFormattingToolbar] = useState(false);
  const [selection, setSelection] = useState<{
    start: number;
    end: number;
  } | null>(null);

  // Helper function to get theme-aware classes
  const getThemeClasses = (baseClasses: string, darkClasses: string) => {
    return isDarkMode ? darkClasses : baseClasses;
  };

  // Button classes for consistency
  const buttonClasses = `flex items-center gap-2 px-3 py-2 border rounded-lg text-sm font-medium transition-all duration-200 shadow-sm ${
    isDarkMode
      ? "bg-gray-700 border-gray-600 hover:bg-gray-600 hover:border-gray-500 text-white"
      : "bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300"
  }`;

  // Input classes for consistency
  const inputClasses = `w-full outline-none border rounded-lg p-3 placeholder-gray-400 transition-colors ${
    isDarkMode
      ? "bg-gray-700 border-gray-600 text-white focus:bg-gray-600 focus:border-gray-500"
      : "bg-gray-50 border-gray-200 focus:bg-white focus:border-gray-300"
  }`;
  const editorRef = useRef<HTMLDivElement>(null);
  const [selectedText, setSelectedText] = useState<string>("");

  const addBlock = (type: Block["type"], insertAfterIndex?: number) => {
    const newBlock: Block = {
      id: Date.now().toString(),
      type,
      content: [{ text: "", formats: [] }],
      metadata: type === "formula" ? { expression: "" } : {},
    };

    if (insertAfterIndex !== undefined) {
      const newBlocks = [...blocks];
      newBlocks.splice(insertAfterIndex + 1, 0, newBlock);
      onChange(newBlocks);
    } else {
      onChange([...blocks, newBlock]);
    }
  };

  const updateBlockContent = (blockId: string, content: TextSegment[]) => {
    onChange(
      blocks.map((block) =>
        block.id === blockId ? { ...block, content } : block
      )
    );
  };

  const updateBlockMetadata = (blockId: string, metadata: any) => {
    onChange(
      blocks.map((block) =>
        block.id === blockId
          ? { ...block, metadata: { ...block.metadata, ...metadata } }
          : block
      )
    );
  };

  const deleteBlock = (blockId: string) => {
    onChange(blocks.filter((block) => block.id !== blockId));
  };

  const convertBlock = (blockId: string, newType: Block["type"]) => {
    onChange(
      blocks.map((block) =>
        block.id === blockId
          ? {
              ...block,
              type: newType,
              metadata:
                newType === "formula" ? { expression: "" } : block.metadata,
            }
          : block
      )
    );
  };

  const applyFormat = (blockId: string, format: Format) => {
    const block = blocks.find((b) => b.id === blockId);
    if (!block) return;

    const currentText = block.content?.[0]?.text || "";
    const currentFormats = block.content?.[0]?.formats || [];

    // For now, apply format to the entire text
    // In a more advanced implementation, you'd handle text selection
    const hasFormat = currentFormats.includes(format);
    const newFormats = hasFormat
      ? currentFormats.filter((f) => f !== format)
      : [...currentFormats, format];

    const newContent: TextSegment[] = [
      { text: currentText, formats: newFormats },
    ];

    updateBlockContent(blockId, newContent);
  };

  const handleTextChange = (blockId: string, text: string) => {
    const block = blocks.find((b) => b.id === blockId);
    if (!block) return;

    const newContent: TextSegment[] = [
      { text, formats: block.content?.[0]?.formats || [] },
    ];
    updateBlockContent(blockId, newContent);
  };

  const handleFormulaChange = (blockId: string, expression: string) => {
    updateBlockMetadata(blockId, { expression });
  };

  const addListItem = (blockId: string) => {
    const newItem: Block = {
      id: `item-${Date.now()}`,
      type: "paragraph",
      content: [{ text: "", formats: [] }],
    };

    const updatedBlocks = blocks.map((block) => {
      if (block.id === blockId) {
        return {
          ...block,
          children: [...(block.children || []), newItem],
        };
      }
      return block;
    });

    onChange(updatedBlocks);
  };

  const removeListItem = (blockId: string, itemId: string) => {
    const updatedBlocks = blocks.map((block) => {
      if (block.id === blockId) {
        return {
          ...block,
          children: (block.children || []).filter((item) => item.id !== itemId),
        };
      }
      return block;
    });

    onChange(updatedBlocks);
  };

  const updateListItem = (blockId: string, itemId: string, text: string) => {
    const updatedBlocks = blocks.map((block) => {
      if (block.id === blockId) {
        return {
          ...block,
          children: (block.children || []).map((item) => {
            if (item.id === itemId) {
              return {
                ...item,
                content: [{ text, formats: [] }],
              };
            }
            return item;
          }),
        };
      }
      return block;
    });

    onChange(updatedBlocks);
  };

  const handleDragStart = (e: React.DragEvent, blockId: string) => {
    setDraggedBlockId(blockId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, targetBlockId: string) => {
    e.preventDefault();

    if (!draggedBlockId || draggedBlockId === targetBlockId) {
      setDraggedBlockId(null);
      return;
    }

    const draggedIndex = blocks.findIndex(
      (block) => block.id === draggedBlockId
    );
    const targetIndex = blocks.findIndex((block) => block.id === targetBlockId);

    if (draggedIndex === -1 || targetIndex === -1) {
      setDraggedBlockId(null);
      return;
    }

    const newBlocks = [...blocks];
    const [draggedBlock] = newBlocks.splice(draggedIndex, 1);
    newBlocks.splice(targetIndex, 0, draggedBlock);

    onChange(newBlocks);
    setDraggedBlockId(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent, blockIndex: number) => {
    if (e.key === "Enter" && e.shiftKey) {
      e.preventDefault();
      addBlock("paragraph", blockIndex);
    }
  };

  // Auto-resize textarea based on content
  const handleTextareaResize = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const textarea = e.target;
    textarea.style.height = "auto";
    textarea.style.height = Math.max(textarea.scrollHeight, 32) + "px";
  };

  // Global keyboard shortcuts for formatting
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedBlockId) return;

      // Ctrl/Cmd + B: Bold
      if ((e.ctrlKey || e.metaKey) && e.key === "b") {
        e.preventDefault();
        applyFormat(selectedBlockId, "bold");
      }

      // Ctrl/Cmd + I: Italic
      if ((e.ctrlKey || e.metaKey) && e.key === "i") {
        e.preventDefault();
        applyFormat(selectedBlockId, "italic");
      }

      // Ctrl/Cmd + U: Underline
      if ((e.ctrlKey || e.metaKey) && e.key === "u") {
        e.preventDefault();
        applyFormat(selectedBlockId, "underline");
      }

      // Ctrl/Cmd + K: Code
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        applyFormat(selectedBlockId, "code");
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [selectedBlockId]);

  const renderFormattedText = (text: string, formats: Format[]) => {
    let element: React.ReactElement = <span>{text}</span>;

    formats.forEach((format) => {
      switch (format) {
        case "bold":
          element = <strong>{element}</strong>;
          break;
        case "italic":
          element = <em>{element}</em>;
          break;
        case "underline":
          element = <u>{element}</u>;
          break;
        case "code":
          element = (
            <code className="bg-gray-100 px-1 py-0.5 rounded text-sm font-mono">
              {element}
            </code>
          );
          break;
      }
    });

    return element;
  };

  const renderBlockEditor = (block: Block, blockIndex: number) => {
    const isSelected = selectedBlockId === block.id;

    return (
      <div
        key={block.id}
        className={`group relative mb-4 p-3 border border-transparent hover:border-gray-200 rounded-lg transition-all duration-200 cursor-move ${
          draggedBlockId === block.id ? "opacity-50" : ""
        }`}
        draggable
        onDragStart={(e) => handleDragStart(e, block.id)}
        onDragOver={handleDragOver}
        onDrop={(e) => handleDrop(e, block.id)}
      >
        {/* Block Controls */}
        <div className="flex items-center gap-2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="text-gray-400 cursor-move" title="Drag to reorder">
            <FaGripVertical size={12} />
          </div>
          <button
            onClick={() => deleteBlock(block.id)}
            className="text-red-500 hover:text-red-700 text-xs font-medium px-2 py-1 rounded hover:bg-red-50 transition-colors"
          >
            Delete
          </button>

          {/* Convert Block Type */}
          <div className="flex gap-1 ml-2">
            <select
              value={block.type}
              onChange={(e) =>
                convertBlock(block.id, e.target.value as Block["type"])
              }
              className="text-xs border border-gray-200 rounded px-2 py-1 bg-white hover:bg-gray-50 transition-colors"
            >
              <option value="paragraph">Paragraph</option>
              <option value="heading1">Heading 1</option>
              <option value="heading2">Heading 2</option>
              <option value="heading3">Heading 3</option>
              <option value="quote">Quote</option>
              <option value="code_block">Code</option>
              <option value="formula">Formula</option>
              <option value="image">Image</option>
              <option value="callout">Callout</option>
              <option value="divider">Divider</option>
              <option value="bullet_list">Bullet List</option>
              <option value="numbered_list">Numbered List</option>
            </select>
          </div>

          {/* Add Block After */}
          <button
            onClick={() => addBlock("paragraph", blockIndex)}
            className="text-blue-500 hover:text-blue-700 text-xs font-medium px-2 py-1 rounded hover:bg-blue-50 transition-colors flex items-center gap-1"
            title="Add block after (Enter)"
          >
            <FaPlus size={10} />
            Add
          </button>

          {isSelected && (
            <div className="flex gap-1 ml-2">
              <button
                onClick={() => applyFormat(block.id, "bold")}
                className={`p-2 hover:bg-gray-100 rounded-lg transition-colors ${
                  block.content?.[0]?.formats?.includes("bold")
                    ? "bg-blue-100 text-blue-700"
                    : ""
                }`}
                title="Bold"
              >
                <FaBold size={12} />
              </button>
              <button
                onClick={() => applyFormat(block.id, "italic")}
                className={`p-2 hover:bg-gray-100 rounded-lg transition-colors ${
                  block.content?.[0]?.formats?.includes("italic")
                    ? "bg-blue-100 text-blue-700"
                    : ""
                }`}
                title="Italic"
              >
                <FaItalic size={12} />
              </button>
              <button
                onClick={() => applyFormat(block.id, "underline")}
                className={`p-2 hover:bg-gray-100 rounded-lg transition-colors ${
                  block.content?.[0]?.formats?.includes("underline")
                    ? "bg-blue-100 text-blue-700"
                    : ""
                }`}
                title="Underline"
              >
                <FaUnderline size={12} />
              </button>
              <button
                onClick={() => applyFormat(block.id, "code")}
                className={`p-2 hover:bg-gray-100 rounded-lg transition-colors ${
                  block.content?.[0]?.formats?.includes("code")
                    ? "bg-blue-100 text-blue-700"
                    : ""
                }`}
                title="Code"
              >
                <FaCodeIcon size={12} />
              </button>
            </div>
          )}
        </div>

        {/* Block Content */}
        {block.type === "heading1" && (
          <div className="space-y-2">
            <input
              type="text"
              placeholder="Heading 1..."
              value={block.content?.[0]?.text || ""}
              onChange={(e) => handleTextChange(block.id, e.target.value)}
              onFocus={() => setSelectedBlockId(block.id)}
              onKeyDown={(e) => handleKeyDown(e, blockIndex)}
              className="w-full text-2xl font-bold outline-none border-none bg-transparent placeholder-gray-400 focus:placeholder-gray-300"
            />
            {/* Show formatted preview */}
            {block.content?.[0]?.text &&
              block.content[0].formats &&
              block.content[0].formats.length > 0 && (
                <div className="text-sm text-gray-600 border-l-2 border-gray-200 pl-2">
                  <span className="text-xs text-gray-500">Preview:</span>
                  <div className="mt-1 text-2xl font-bold">
                    {renderFormattedText(
                      block.content[0].text,
                      block.content[0].formats
                    )}
                  </div>
                </div>
              )}
          </div>
        )}

        {block.type === "heading2" && (
          <div className="space-y-2">
            <input
              type="text"
              placeholder="Heading 2..."
              value={block.content?.[0]?.text || ""}
              onChange={(e) => handleTextChange(block.id, e.target.value)}
              onFocus={() => setSelectedBlockId(block.id)}
              onKeyDown={(e) => handleKeyDown(e, blockIndex)}
              className="w-full text-xl font-semibold outline-none border-none bg-transparent placeholder-gray-400 focus:placeholder-gray-300"
            />
            {/* Show formatted preview */}
            {block.content?.[0]?.text &&
              block.content[0].formats &&
              block.content[0].formats.length > 0 && (
                <div className="text-sm text-gray-600 border-l-2 border-gray-200 pl-2">
                  <span className="text-xs text-gray-500">Preview:</span>
                  <div className="mt-1 text-xl font-semibold">
                    {renderFormattedText(
                      block.content[0].text,
                      block.content[0].formats
                    )}
                  </div>
                </div>
              )}
          </div>
        )}

        {block.type === "heading3" && (
          <div className="space-y-2">
            <input
              type="text"
              placeholder="Heading 3..."
              value={block.content?.[0]?.text || ""}
              onChange={(e) => handleTextChange(block.id, e.target.value)}
              onFocus={() => setSelectedBlockId(block.id)}
              onKeyDown={(e) => handleKeyDown(e, blockIndex)}
              className="w-full text-lg font-semibold outline-none border-none bg-transparent placeholder-gray-400 focus:placeholder-gray-300"
            />
            {/* Show formatted preview */}
            {block.content?.[0]?.text &&
              block.content[0].formats &&
              block.content[0].formats.length > 0 && (
                <div className="text-sm text-gray-600 border-l-2 border-gray-200 pl-2">
                  <span className="text-xs text-gray-500">Preview:</span>
                  <div className="mt-1 text-lg font-semibold">
                    {renderFormattedText(
                      block.content[0].text,
                      block.content[0].formats
                    )}
                  </div>
                </div>
              )}
          </div>
        )}

        {block.type === "paragraph" && (
          <div className="space-y-2">
            <textarea
              placeholder="Start typing... (Press Shift+Enter for new block)"
              value={block.content?.[0]?.text || ""}
              onChange={(e) => {
                handleTextChange(block.id, e.target.value);
                handleTextareaResize(e);
              }}
              onFocus={() => setSelectedBlockId(block.id)}
              onKeyDown={(e) => handleKeyDown(e, blockIndex)}
              className="w-full min-h-[2rem] outline-none border-none bg-transparent resize-none placeholder-gray-400 focus:placeholder-gray-300 leading-relaxed overflow-hidden"
              rows={1}
              style={{ minHeight: "2rem" }}
            />
            {/* Show formatted preview */}
            {block.content?.[0]?.text &&
              block.content[0].formats &&
              block.content[0].formats.length > 0 && (
                <div className="text-sm text-gray-600 border-l-2 border-gray-200 pl-2">
                  <span className="text-xs text-gray-500">Preview:</span>
                  <div className="mt-1">
                    {renderFormattedText(
                      block.content[0].text,
                      block.content[0].formats
                    )}
                  </div>
                </div>
              )}
          </div>
        )}

        {block.type === "quote" && (
          <div className="space-y-2">
            <textarea
              placeholder="Quote..."
              value={block.content?.[0]?.text || ""}
              onChange={(e) => handleTextChange(block.id, e.target.value)}
              onFocus={() => setSelectedBlockId(block.id)}
              onKeyDown={(e) => handleKeyDown(e, blockIndex)}
              className="w-full min-h-[2rem] outline-none border-none bg-transparent resize-none italic placeholder-gray-400 focus:placeholder-gray-300 leading-relaxed"
              rows={1}
            />
            {/* Show formatted preview */}
            {block.content?.[0]?.text &&
              block.content[0].formats &&
              block.content[0].formats.length > 0 && (
                <div className="text-sm text-gray-600 border-l-2 border-gray-200 pl-2">
                  <span className="text-xs text-gray-500">Preview:</span>
                  <div className="mt-1 italic">
                    {renderFormattedText(
                      block.content[0].text,
                      block.content[0].formats
                    )}
                  </div>
                </div>
              )}
          </div>
        )}

        {block.type === "code_block" && (
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Language (e.g., javascript, python, markup, css, json, sql...)"
              value={block.metadata?.language || ""}
              onChange={(e) =>
                updateBlockMetadata(block.id, { language: e.target.value })
              }
              className="text-sm text-gray-500 outline-none border border-gray-200 bg-gray-50 p-2 rounded placeholder-gray-400 focus:bg-white focus:border-gray-300 transition-colors"
            />
            <textarea
              placeholder="Code..."
              value={block.content?.[0]?.text || ""}
              onChange={(e) => handleTextChange(block.id, e.target.value)}
              onFocus={() => setSelectedBlockId(block.id)}
              className={`${inputClasses} min-h-[4rem] font-mono text-sm resize-none`}
              rows={4}
            />
            {/* Show syntax highlighted preview */}
            {block.content?.[0]?.text && block.metadata?.language && (
              <div className="text-sm text-gray-600 border-l-2 border-gray-200 pl-2">
                <span className="text-xs text-gray-500">Preview:</span>
                <div className="mt-2 bg-gray-900 rounded overflow-x-auto">
                  <SyntaxHighlighter
                    code={block.content[0].text}
                    language={block.metadata.language}
                    className="p-2 text-xs"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {block.type === "formula" && (
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Enter LaTeX formula (e.g., E = mc^2, \\frac{1}{2}mv^2)..."
              value={block.metadata?.expression || ""}
              onChange={(e) => handleFormulaChange(block.id, e.target.value)}
              onFocus={() => setSelectedBlockId(block.id)}
              className={`${inputClasses} font-mono`}
            />
            {block.metadata?.expression && (
              <div
                className={`p-4 rounded-lg border ${
                  isDarkMode
                    ? "bg-gray-700 border-gray-600"
                    : "bg-gray-50 border-gray-200"
                }`}
              >
                <span
                  className={`text-sm font-medium ${
                    isDarkMode ? "text-gray-300" : "text-gray-600"
                  }`}
                >
                  Preview:
                </span>
                <div className="mt-2 text-center">
                  <div
                    className={`inline-block p-2 border rounded ${
                      isDarkMode
                        ? "bg-gray-800 border-gray-600"
                        : "bg-white border-gray-200"
                    }`}
                  >
                    <Formula
                      expression={block.metadata.expression}
                      displayMode={true}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {(block.type === "bullet_list" || block.type === "numbered_list") && (
          <div className="space-y-3">
            <div className="text-sm text-gray-600 mb-2">
              {block.type === "bullet_list"
                ? "Bullet List Items:"
                : "Numbered List Items:"}
            </div>
            <div className="space-y-2">
              {(block.children || []).map((item, idx) => (
                <div key={item.id} className="flex items-center gap-2">
                  <span className="text-gray-500 text-sm w-6">
                    {block.type === "bullet_list" ? "•" : `${idx + 1}.`}
                  </span>
                  <input
                    type="text"
                    placeholder="List item..."
                    value={item.content?.[0]?.text || ""}
                    onChange={(e) =>
                      updateListItem(block.id, item.id, e.target.value)
                    }
                    onFocus={() => setSelectedBlockId(block.id)}
                    className="flex-1 outline-none border border-gray-200 bg-gray-50 p-2 rounded placeholder-gray-400 focus:bg-white focus:border-gray-300 transition-colors"
                  />
                  <button
                    onClick={() => removeListItem(block.id, item.id)}
                    className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors"
                    title="Remove item"
                  >
                    <FaMinus size={10} />
                  </button>
                </div>
              ))}
            </div>
            <button
              onClick={() => addListItem(block.id)}
              className="flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-600 border border-blue-200 rounded hover:bg-blue-100 text-sm font-medium transition-colors"
            >
              <FaPlus size={10} />
              Add Item
            </button>
          </div>
        )}

        {block.type === "image" && (
          <div className="space-y-3">
            <input
              type="url"
              placeholder="Image URL..."
              value={block.metadata?.src || ""}
              onChange={(e) =>
                updateBlockMetadata(block.id, { src: e.target.value })
              }
              className={inputClasses}
            />
            <input
              type="text"
              placeholder="Alt text..."
              value={block.metadata?.alt || ""}
              onChange={(e) =>
                updateBlockMetadata(block.id, { alt: e.target.value })
              }
              className="w-full outline-none border border-gray-200 bg-gray-50 p-2 rounded-lg text-sm text-gray-500 placeholder-gray-400 focus:bg-white focus:border-gray-300 transition-colors"
            />
          </div>
        )}

        {block.type === "divider" && (
          <div className="flex items-center gap-4 py-4">
            <hr className="flex-1 border-gray-300" />
            <span className="text-gray-500 text-sm font-medium px-3 py-1 bg-gray-100 rounded-full">
              Divider
            </span>
            <hr className="flex-1 border-gray-300" />
          </div>
        )}

        {block.type === "callout" && (
          <div className="border-l-4 border-blue-400 pl-4 py-3 bg-blue-50 rounded-r-lg">
            <div className="flex items-start gap-3">
              <input
                type="text"
                placeholder="!"
                value={block.metadata?.icon || ""}
                onChange={(e) =>
                  updateBlockMetadata(block.id, { icon: e.target.value })
                }
                className="w-12 text-center outline-none border border-gray-200 bg-white p-1 rounded text-lg"
              />
              <textarea
                placeholder="Callout content..."
                value={block.content?.[0]?.text || ""}
                onChange={(e) => handleTextChange(block.id, e.target.value)}
                onFocus={() => setSelectedBlockId(block.id)}
                className="flex-1 min-h-[2rem] outline-none border-none bg-transparent resize-none placeholder-gray-400 focus:placeholder-gray-300 leading-relaxed"
                rows={1}
              />
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`space-y-3 ${className}`} ref={editorRef}>
      {/* Add Block Buttons */}
      <div
        className={`flex flex-wrap gap-2 mb-6 p-3 rounded-lg border ${
          isDarkMode
            ? "bg-gray-700 border-gray-600"
            : "bg-gray-50 border-gray-200"
        }`}
      >
        <button onClick={() => addBlock("paragraph")} className={buttonClasses}>
          <FaParagraph size={12} />
          Paragraph
        </button>
        <button onClick={() => addBlock("heading1")} className={buttonClasses}>
          <FaHeading size={12} />
          H1
        </button>
        <button onClick={() => addBlock("heading2")} className={buttonClasses}>
          <FaHeading size={12} />
          H2
        </button>
        <button onClick={() => addBlock("heading3")} className={buttonClasses}>
          <FaHeading size={12} />
          H3
        </button>
        <button onClick={() => addBlock("quote")} className={buttonClasses}>
          <FaQuoteLeft size={12} />
          Quote
        </button>
        <button
          onClick={() => addBlock("code_block")}
          className={buttonClasses}
        >
          <FaCode size={12} />
          Code
        </button>
        <button onClick={() => addBlock("formula")} className={buttonClasses}>
          <FaSuperscript size={12} />
          Formula
        </button>
        <button
          onClick={() => addBlock("bullet_list")}
          className={buttonClasses}
        >
          <FaList size={12} />
          Bullet List
        </button>
        <button
          onClick={() => addBlock("numbered_list")}
          className={buttonClasses}
        >
          <FaListOl size={12} />
          Numbered List
        </button>
        <button onClick={() => addBlock("image")} className={buttonClasses}>
          <FaImage size={12} />
          Image
        </button>
        <button onClick={() => addBlock("callout")} className={buttonClasses}>
          Callout
        </button>
        <button onClick={() => addBlock("divider")} className={buttonClasses}>
          <FaMinus size={12} />
          Divider
        </button>
      </div>

      {/* Blocks */}
      {blocks.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <FaPlus className="text-gray-400" size={24} />
          </div>
          <p className="text-lg font-medium mb-2">Start creating content</p>
          <p className="text-sm">
            Click a button above to add your first block
          </p>
        </div>
      ) : (
        blocks.map((block, index) => renderBlockEditor(block, index))
      )}
    </div>
  );
};
