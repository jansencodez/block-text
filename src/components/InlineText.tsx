import React, { JSX } from "react";
import { TextSegment } from "../types";

interface InlineTextProps {
  segment: TextSegment;
  className?: string;
}

export const InlineText: React.FC<InlineTextProps> = ({
  segment,
  className = "",
}) => {
  let element: JSX.Element = <span className={className}>{segment.text}</span>;

  // Apply formats in order (bold, italic, underline, code, link)
  segment.formats.forEach((format) => {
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
      case "link":
        if (segment.href) {
          element = (
            <a
              href={segment.href}
              className="text-blue-600 underline hover:text-blue-800"
              target="_blank"
              rel="noopener noreferrer"
            >
              {element}
            </a>
          );
        }
        break;
    }
  });

  return element;
};
