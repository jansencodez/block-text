import React, { useEffect, useRef } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";

interface FormulaProps {
  expression: string;
  displayMode?: boolean;
  className?: string;
}

export const Formula: React.FC<FormulaProps> = ({
  expression,
  displayMode = true,
  className = "",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current && expression) {
      try {
        katex.render(expression, containerRef.current, {
          throwOnError: false,
          displayMode,
        });
      } catch (error) {
        // Fallback to plain text if KaTeX fails
        containerRef.current.textContent = expression;
      }
    }
  }, [expression, displayMode]);

  return (
    <div
      ref={containerRef}
      className={`formula-block ${className}`}
      style={{
        margin: displayMode ? "1rem 0" : "0.2rem 0",
        textAlign: displayMode ? "center" : "left",
      }}
    />
  );
};
