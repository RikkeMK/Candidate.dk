/**
 * Formats chat messages by converting markdown-style formatting
 * @param text - The raw text message
 * @returns Formatted React component with line breaks and styling
 */

import React from "react";

export function formatMessageSimple(text: string): React.ReactNode {
  if (!text) return null;

  // Split text by line breaks and process each line
  const lines = text.split("\n");

  return (
    <div className="space-y-1">
      {lines.map((line, index) => {
        if (!line.trim()) return <div key={index} className="h-2" />;

        // Process bold text
        const parts = line.split(/(\*\*.*?\*\*)/);

        // Check if this is a numbered item for extra spacing
        const isNumberedItem = /^\d+\.\s+\*\*/.test(line);

        return (
          <div
            key={index}
            className={`text-sm leading-relaxed ${isNumberedItem ? "mt-4 mb-2" : ""}`}
          >
            {parts.map((part, partIndex) => {
              if (part.startsWith("**") && part.endsWith("**")) {
                // Remove ** and make bold
                const boldText = part.slice(2, -2);
                return (
                  <strong
                    key={partIndex}
                    className="font-semibold text-gray-900"
                  >
                    {boldText}
                  </strong>
                );
              }
              return <span key={partIndex}>{part}</span>;
            })}
          </div>
        );
      })}
    </div>
  );
}
