export type ExtractionResult = { ok: true; text: string } | { ok: false; message: string };

export const ACCEPTED_CV_TYPES = '.pdf,.docx';
export const MAX_CV_BYTES = 5 * 1024 * 1024;

export function validateCvFile(file: File): string | undefined {
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
  const isDocx = /\.docx$/i.test(file.name) || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  if (!isPdf && !isDocx) return 'Only PDF and DOCX files are supported.';
  if (file.size === 0) return 'This file is empty. Choose a file with content.';
  if (file.size > MAX_CV_BYTES) return 'Files must be 5 MB or smaller.';
  return undefined;
}

async function extractPdfText(file: File): Promise<string> {
  const pdfjs = await import('pdfjs-dist');
  const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: buffer }).promise;
  const pageTexts: string[] = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    const lines = new Map<number, string[]>();
    for (const item of content.items) {
      if (!('str' in item) || !item.str) continue;
      const key = Math.round(item.transform[5]);
      const line = lines.get(key);
      if (line) line.push(item.str);
      else lines.set(key, [item.str]);
    }
    pageTexts.push([...lines.entries()].sort((a, b) => b[0] - a[0]).map(([, parts]) => parts.join(' ')).join('\n'));
  }
  return pageTexts.join('\n\n');
}

async function extractDocxText(file: File): Promise<string> {
  const mammoth = (await import('mammoth')).default;
  const buffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer: buffer });
  return result.value;
}

export async function extractCvText(file: File): Promise<ExtractionResult> {
  const validationProblem = validateCvFile(file);
  if (validationProblem) return { ok: false, message: validationProblem };
  try {
    const text = /\.docx$/i.test(file.name) ? await extractDocxText(file) : await extractPdfText(file);
    if (!text.trim()) return { ok: false, message: 'No readable text was found in this file. If it is a scanned document, paste the CV text instead.' };
    return { ok: true, text };
  } catch {
    return { ok: false, message: 'This file could not be read. Check that it is a valid PDF or DOCX and try again.' };
  }
}
