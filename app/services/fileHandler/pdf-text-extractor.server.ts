import { extractText, getDocumentProxy } from "unpdf";

/**
 * Extracts text content from a PDF file stored at a given URL
 * @param pdfUrl - The URL of the PDF file (e.g., from Cloudinary)
 * @returns Promise<string> - The extracted text content
 */
export async function extractTextFromPDF(pdfUrl: string): Promise<string> {
  try {
    console.log(`Extracting text from PDF: ${pdfUrl}`);

    // Fetch the PDF from the URL
    const response = await fetch(pdfUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch PDF: ${response.statusText}`);
    }

    // Get the PDF as an ArrayBuffer and convert to Uint8Array
    const pdfBuffer = await response.arrayBuffer();
    const uint8Array = new Uint8Array(pdfBuffer);

    // Load the PDF document using unpdf
    const pdf = await getDocumentProxy(uint8Array);

    // Extract text from all pages
    const { text } = await extractText(pdf, { mergePages: true });

    // Clean up the text - remove excessive whitespace and normalize line breaks
    const cleanedText = text
      .replace(/\s+/g, " ") // Replace multiple whitespace with single space
      .replace(/\n\s*\n/g, "\n") // Replace multiple line breaks with single
      .trim();

    console.log(
      `Successfully extracted ${cleanedText.length} characters from PDF`,
    );
    return cleanedText;
  } catch (error) {
    console.error(`Error extracting text from PDF: ${pdfUrl}`, error);
    // Return empty string instead of throwing to prevent upload failures
    return "";
  }
}

/**
 * Summarizes extracted PDF text for LLM context
 * Limits text length and focuses on key information
 * @param extractedText - The full extracted text
 * @param maxLength - Maximum length of the summary (default: 1000 characters)
 * @returns string - Summarized text suitable for LLM context
 */
export function summarizePDFText(
  extractedText: string,
  maxLength: number = 1000,
): string {
  if (!extractedText || extractedText.trim().length === 0) {
    return "";
  }

  // If text is already short enough, return as is
  if (extractedText.length <= maxLength) {
    return extractedText;
  }

  // Take the first portion of the text and add an indicator that it's truncated
  const truncated = extractedText.substring(0, maxLength - 20).trim();
  return `${truncated}... [Document continues]`;
}

/**
 * Extracts text from PDF attachments on-demand
 * @param attachments - Array of attachment objects
 * @returns Promise<Array<{title: string, extractedText: string}>> - Returns array of extracted text for each PDF
 */
export async function extractTextFromAttachments(
  attachments: Array<{
    file?: string | null;
    title?: string | null;
  }>,
): Promise<Array<{ title: string; extractedText: string }>> {
  const extractedTexts: Array<{ title: string; extractedText: string }> = [];

  for (const attachment of attachments) {
    // Only process PDFs
    if (attachment.file && attachment.file.toLowerCase().includes(".pdf")) {
      try {
        console.log(
          `Extracting text from attachment: ${attachment.title || "Untitled"}`,
        );
        const extractedText = await extractTextFromPDF(attachment.file);

        if (extractedText && extractedText.trim().length > 0) {
          extractedTexts.push({
            title: attachment.title || "Untitled",
            extractedText,
          });
          console.log(
            `Successfully extracted text for: ${attachment.title || "Untitled"}`,
          );
        }
      } catch (error) {
        console.error(
          `Failed to extract text from attachment: ${attachment.title || "Untitled"}`,
          error,
        );
        // Continue processing other attachments
      }
    }
  }

  return extractedTexts;
}
