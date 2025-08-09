
import type { TableOfContentsEntry } from "@/types";

/**
 * Finds the starting index of a heading in the text, trying to find the best match.
 * @param text The full text to search within.
 * @param heading The heading title to search for.
 * @returns The starting index of the heading, or -1 if not found.
 */
function findHeadingIndex(text: string, heading: string): number {
    // 1. Try an exact match with the title as-is.
    let index = text.indexOf(heading);
    if (index !== -1) return index;

    // 2. Try removing common prefixes like "Chapter X." or "A.1" from the search query.
    // This helps if the ToC has numbers but the in-text heading doesn't.
    const cleanHeading = heading.replace(/^([A-Z]|\d+)\.\d*\s*/, '').trim();
    if (cleanHeading !== heading) {
        index = text.indexOf(cleanHeading);
        if (index !== -1) return index;
    }
    
    // 3. Try a case-insensitive search as a last resort.
    index = text.toLowerCase().indexOf(heading.toLowerCase());
    if (index !== -1) return index;
    
    return -1;
}


/**
 * Slices the full text to get the content of a specific section from the ToC.
 * @param fullText The entire text of the book.
 * @param toc The array of table of contents entries.
 * @param sectionIndex The index of the section to retrieve from the ToC array.
 * @returns The text content of the specified section.
 */
export function sliceTextByToC(fullText: string, toc: TableOfContentsEntry[], sectionIndex: number): string {
  if (sectionIndex < 0 || sectionIndex >= toc.length) {
    return "Section not found.";
  }

  const currentSection = toc[sectionIndex];
  const nextSection = sectionIndex + 1 < toc.length ? toc[sectionIndex + 1] : null;

  const startIndex = findHeadingIndex(fullText, currentSection.title);

  if (startIndex === -1) {
    return `Content for "${currentSection.title}" not found in the text.`;
  }
  
  let endIndex: number | undefined = undefined;

  // Find the start of the next section to determine the end of the current one.
  if (nextSection) {
     endIndex = findHeadingIndex(fullText, nextSection.title);
  }

  if (endIndex !== undefined && endIndex !== -1) {
    // We found the next section, so slice the text up to that point
    return fullText.slice(startIndex, endIndex);
  } else {
    // This is the last section, or we couldn't find the next one.
    // To find the end, we can look for the next significant heading that is not in the ToC
    // or just return a large chunk of text. For simplicity, we'll return a sizable chunk.
    const estimatedEnd = startIndex + 20000; // Return up to 20,000 characters
    return fullText.slice(startIndex, estimatedEnd);
  }
}

    