import React, { useEffect, useRef } from "react";
import Prism from "prismjs";

// Import only the most reliable language components
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-typescript";
import "prismjs/components/prism-jsx";
import "prismjs/components/prism-tsx";
import "prismjs/components/prism-python";
import "prismjs/components/prism-java";
import "prismjs/components/prism-c";
import "prismjs/components/prism-ruby";
import "prismjs/components/prism-go";
import "prismjs/components/prism-rust";
import "prismjs/components/prism-sql";
import "prismjs/components/prism-csharp";
import "prismjs/components/prism-json";
import "prismjs/components/prism-yaml";
import "prismjs/components/prism-markdown";
import "prismjs/components/prism-css";
import "prismjs/components/prism-markup";
import "prismjs/components/prism-bash";

interface SyntaxHighlighterProps {
  code: string;
  language?: string;
  className?: string;
}

export const SyntaxHighlighter: React.FC<SyntaxHighlighterProps> = ({
  code,
  language = "text",
  className = "",
}) => {
  const codeRef = useRef<HTMLElement>(null);

  // Map common language names to Prism.js identifiers
  const getLanguageId = (lang: string): string => {
    const languageMap: { [key: string]: string } = {
      html: "markup",
      xml: "markup",
      js: "javascript",
      jsx: "jsx",
      ts: "typescript",
      tsx: "tsx",
      py: "python",
      sh: "bash",
      shell: "bash",
      cpp: "c", // Fallback to C for C++
    };
    return languageMap[lang.toLowerCase()] || lang.toLowerCase();
  };

  const languageId = getLanguageId(language);

  useEffect(() => {
    if (codeRef.current) {
      try {
        // Check if the language is available
        const language = Prism.languages[languageId];

        if (!language) {
          console.warn(`Language ${languageId} not found, using text`);
          codeRef.current.innerHTML = code;
          return;
        }

        // Apply syntax highlighting using highlightElement (more reliable)
        codeRef.current.innerHTML = code;
        Prism.highlightElement(codeRef.current);

        console.log("Successfully highlighted code for language:", languageId);
      } catch (error) {
        // If highlighting fails, just display the code as plain text
        console.warn(
          `Syntax highlighting failed for language: ${languageId}`,
          error
        );
        codeRef.current.innerHTML = code;
      }
    }
  }, [code, languageId]);

  return (
    <pre className={`language-${languageId} text-sm ${className}`}>
      <code ref={codeRef} className={`language-${languageId}`}>
        {code}
      </code>
    </pre>
  );
};
