// Inline text formatting options
export type Format = "bold" | "italic" | "underline" | "code" | "link";

// A segment of text with optional formatting
export interface TextSegment {
  text: string;
  formats: Format[];
  href?: string; // only if formats include "link"
}

// Core block structure for documentation
export interface Block {
  id: string;
  type:
    | "paragraph"
    | "heading1"
    | "heading2"
    | "heading3"
    | "quote"
    | "code_block"
    | "divider"
    | "image"
    | "table"
    | "callout"
    | "formula"
    | "bullet_list"
    | "numbered_list";

  content?: TextSegment[]; // inline content (for text-based blocks)
  children?: Block[]; // nested content if needed (e.g., inside callouts, lists)

  metadata?: {
    language?: string; // for code blocks
    src?: string; // for images
    alt?: string; // for images
    caption?: string; // for images, tables, code blocks
    icon?: string; // for callouts (!, ?, i)
    expression?: string; // for formulas (LaTeX or MathML)
    result?: string | number; // optional evaluated result
  };
}

// Page structure for multi-page documents
export interface Page {
  id: string;
  title: string;
  blocks: Block[];
  order: number;
}

// Document structure for booklets/multi-page documents
export interface Document {
  id: string;
  title: string;
  description?: string;
  category?: string;
  author?: string;
  createdAt?: string;
  updatedAt?: string;
  pages: Page[];
}

// Editor props interface
export interface EditorProps {
  blocks: Block[];
  onChange: (blocks: Block[]) => void;
  className?: string;
  isDarkMode?: boolean;
}

// Renderer props interface
export interface RendererProps {
  blocks: Block[];
  className?: string;
}

// Multi-page editor props interface
export interface MultiPageEditorProps {
  document: Document;
  onChange: (document: Document) => void;
  className?: string;
  isDarkMode?: boolean;
}

// Multi-page renderer props interface
export interface MultiPageRendererProps {
  document: Document;
  className?: string;
}
