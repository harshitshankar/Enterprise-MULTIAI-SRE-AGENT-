// ============================================================
// components/MarkdownRenderer.tsx
// ============================================================
// This component turns markdown-like text into styled HTML.
//
// Why not use react-markdown?
// We wanted a lightweight custom renderer that perfectly matches
// our dark theme. It supports headers, lists, code, bold, tables.
//
// PROPS:
//   content: string — The markdown text to render
// ============================================================

import React from 'react';

// Define the props this component accepts.
interface MarkdownRendererProps {
  content: string;
}

// React.FC means "React Function Component".
// It tells TypeScript this is a component that receives props.
export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {

  // ============================================================
  // renderContent(): Main parser
  // Takes a string of markdown and returns an array of React elements.
  // ============================================================
  const renderContent = (text: string) => {
    // Split the input into lines.
    const lines = text.split('\n');
    const elements: React.ReactNode[] = [];

    // State variables for multi-line blocks.
    let inCodeBlock = false;      // Are we inside ``` code?
    let codeLines: string[] = []; // Lines collected for code block
    let inTable = false;          // Are we building a table?
    let tableRows: string[][] = []; // Rows of the table

    // Helper function: output the table we have collected so far.
    const flushTable = () => {
      if (tableRows.length > 0) {
        elements.push(
          <table key={`table-${elements.length}`} className="w-full border-collapse my-3">
            <thead>
              <tr>
                {tableRows[0].map((cell, ci) => (
                  <th key={ci} className="px-3 py-2 bg-bg-primary text-text-primary text-left text-sm font-semibold border border-border-secondary">
                    {cell.trim()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableRows.slice(2).map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci} className="px-3 py-2 text-text-secondary text-sm border border-border-secondary">
                      {cell.trim()}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        );
        tableRows = [];
      }
      inTable = false;
    };

    // ============================================================
    // Loop through each line of text
    // ============================================================
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // ----- CODE BLOCKS -----
      // Lines starting with ``` begin or end a code block.
      if (line.trim().startsWith('```')) {
        if (inCodeBlock) {
          // End of code block: render collected lines.
          elements.push(
            <pre key={`code-${i}`} className="bg-bg-primary rounded-lg p-4 my-2 overflow-x-auto">
              <code className="text-accent-cyan text-sm">{codeLines.join('\n')}</code>
            </pre>
          );
          codeLines = [];
          inCodeBlock = false;
        } else {
          // Start of code block: flush any pending table first.
          flushTable();
          inCodeBlock = true;
        }
        continue; // Skip to next line
      }

      if (inCodeBlock) {
        // Inside code block, just collect lines.
        codeLines.push(line);
        continue;
      }

      // ----- TABLES -----
      // Lines with | are table rows.
      if (line.includes('|') && line.trim().startsWith('|')) {
        const cells = line.split('|').filter(c => c.trim() !== '');
        if (cells.length > 0) {
          if (!inTable) inTable = true;
          tableRows.push(cells);
          continue;
        }
      } else if (inTable) {
        // No longer a table row, flush the table.
        flushTable();
      }

      // ----- HEADERS -----
      if (line.startsWith('### ')) {
        elements.push(<h3 key={i} className="text-lg font-semibold text-accent-cyan mt-4 mb-2">{line.slice(4)}</h3>);
      } else if (line.startsWith('## ')) {
        elements.push(<h2 key={i} className="text-xl font-bold text-text-primary mt-5 mb-3">{line.slice(3)}</h2>);
      } else if (line.startsWith('# ')) {
        elements.push(<h1 key={i} className="text-2xl font-bold text-text-primary mt-5 mb-3">{line.slice(2)}</h1>);
      }
      // ----- HORIZONTAL RULE -----
      else if (line.trim() === '---') {
        elements.push(<hr key={i} className="border-border-secondary my-3" />);
      }
      // ----- NUMBERED LIST -----
      else if (/^\d+\.\s/.test(line.trim())) {
        const text = line.trim().replace(/^\d+\.\s/, '');
        elements.push(
          <div key={i} className="flex gap-2 ml-4 mb-1">
            <span className="text-accent-blue font-mono text-sm mt-0.5">{line.trim().match(/^\d+/)?.[0]}.</span>
            <span className="text-text-secondary text-sm leading-relaxed">{renderInline(text)}</span>
          </div>
        );
      }
      // ----- BULLET LIST -----
      else if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        const text = line.trim().slice(2);
        elements.push(
          <div key={i} className="flex gap-2 ml-4 mb-1">
            <span className="text-accent-blue mt-1.5">•</span>
            <span className="text-text-secondary text-sm leading-relaxed">{renderInline(text)}</span>
          </div>
        );
      }
      // ----- EMPTY LINE -----
      else if (line.trim() === '') {
        elements.push(<div key={i} className="h-2" />);
      }
      // ----- REGULAR PARAGRAPH -----
      else {
        elements.push(<p key={i} className="text-text-secondary text-sm leading-relaxed mb-1">{renderInline(line)}</p>);
      }
    }

    // If file ended while still building a table, flush it.
    if (inTable) flushTable();

    return elements;
  };

  // ============================================================
  // renderInline(): Handle bold and inline code within one line
  // ============================================================
  const renderInline = (text: string): React.ReactNode => {
    const parts: React.ReactNode[] = [];
    let remaining = text;
    let key = 0;

    // Keep scanning the text for **bold** and `code` patterns.
    while (remaining.length > 0) {
      const boldMatch = remaining.match(/\*\*(.+?)\*\*/); // Match **text**
      const codeMatch = remaining.match(/`(.+?)`/);       // Match `text`

      let firstMatch: { type: string; match: RegExpMatchArray } | null = null;

      // Decide which pattern appears first in the text.
      if (boldMatch && (!codeMatch || (boldMatch.index! <= codeMatch.index!))) {
        firstMatch = { type: 'bold', match: boldMatch };
      } else if (codeMatch) {
        firstMatch = { type: 'code', match: codeMatch };
      }

      // No more inline formatting found, add rest as plain text.
      if (!firstMatch) {
        parts.push(<span key={key++}>{remaining}</span>);
        break;
      }

      // Add text before the match.
      const before = remaining.slice(0, firstMatch.match.index!);
      if (before) parts.push(<span key={key++}>{before}</span>);

      // Add the formatted part.
      if (firstMatch.type === 'bold') {
        parts.push(<strong key={key++} className="text-text-primary font-semibold">{firstMatch.match[1]}</strong>);
      } else {
        parts.push(
          <code key={key++} className="bg-bg-primary text-accent-cyan px-1.5 py-0.5 rounded text-xs font-mono">
            {firstMatch.match[1]}
          </code>
        );
      }

      // Continue with the text after the match.
      remaining = remaining.slice(firstMatch.match.index! + firstMatch.match[0].length);
    }

    return <>{parts}</>;
  };

  // Render the parsed content inside a div with markdown styling.
  return <div className="markdown-content">{renderContent(content)}</div>;
};
