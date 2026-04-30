/**
 * Parses blocks array to HTML string
 * Blocks can be: paragraph, heading (with level), list (with ordered items)
 */
export function blocksToHtml(blocks: any[] | null | undefined): string {
  if (!blocks || !Array.isArray(blocks) || blocks.length === 0) {
    return "";
  }

  const htmlParts: string[] = [];

  for (const block of blocks) {
    const { type, content, level } = block;

    switch (type) {
      case "paragraph":
        if (content) {
          htmlParts.push(`<p>${escapeHtml(content)}</p>`);
        }
        break;

      case "heading":
        if (content) {
          const headingLevel = level && [1, 2, 3, 4, 5, 6].includes(level) ? level : 3;
          htmlParts.push(`<h${headingLevel}>${escapeHtml(content)}</h${headingLevel}>`);
        }
        break;

      case "list":
        if (content) {
          try {
            const listData = typeof content === "string" ? JSON.parse(content) : content;
            const isOrdered = listData.ordered || false;
            const items = listData.items || [];

            const tag = isOrdered ? "ol" : "ul";
            const listItems = items
              .map((item: string) => `<li>${escapeHtml(item)}</li>`)
              .join("");
            htmlParts.push(`<${tag}>${listItems}</${tag}>`);
          } catch (e) {
            console.error("Error parsing list block:", e);
            // Fallback: render content as paragraph
            htmlParts.push(`<p>${escapeHtml(content)}</p>`);
          }
        }
        break;

      default:
        // Unknown type, skip or render as paragraph
        if (content) {
          htmlParts.push(`<p>${escapeHtml(content)}</p>`);
        }
    }
  }

  return htmlParts.join("\n");
}

/**
 * Escape HTML special characters to prevent XSS
 */
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (char) => map[char] || char);
}
