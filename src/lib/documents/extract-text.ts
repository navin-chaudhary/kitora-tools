const TEXT_TYPES = new Set([
  "text/plain",
  "text/markdown",
  "text/csv",
  "application/json",
  "text/rtf",
]);

function extension(name: string) {
  const i = name.lastIndexOf(".");
  return i >= 0 ? name.slice(i + 1).toLowerCase() : "";
}

async function readAsArrayBuffer(file: File) {
  return file.arrayBuffer();
}

async function extractPdf(data: ArrayBuffer): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const pdf = await pdfjs.getDocument({ data }).promise;
  const parts: string[] = [];
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const line = content.items
      .map((item) => ("str" in item ? String(item.str) : ""))
      .filter(Boolean)
      .join(" ");
    if (line.trim()) parts.push(line);
  }
  return parts.join("\n\n").trim();
}

async function extractDocx(data: ArrayBuffer): Promise<string> {
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ arrayBuffer: data });
  return (result.value || "").trim();
}

/** Extract plain text from resume/document uploads (PDF, DOCX, TXT, MD). */
export async function extractTextFromDocument(file: File): Promise<string> {
  const ext = extension(file.name);
  const type = file.type || "";

  if (ext === "pdf" || type === "application/pdf") {
    const text = await extractPdf(await readAsArrayBuffer(file));
    if (!text) throw new Error("Could not read text from this PDF. Try a text-based PDF or paste the content.");
    return text;
  }

  if (
    ext === "docx" ||
    type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    const text = await extractDocx(await readAsArrayBuffer(file));
    if (!text) throw new Error("Could not read text from this Word document.");
    return text;
  }

  if (ext === "doc") {
    throw new Error("Old .doc files are not supported. Please upload .docx, .pdf, or .txt.");
  }

  if (
    TEXT_TYPES.has(type) ||
    ["txt", "md", "markdown", "csv", "json", "rtf"].includes(ext) ||
    type.startsWith("text/")
  ) {
    const text = (await file.text()).trim();
    if (!text) throw new Error("The file is empty.");
    return text;
  }

  throw new Error("Unsupported file type. Upload PDF, DOCX, TXT, or MD.");
}

export const DOCUMENT_UPLOAD_ACCEPT =
  ".pdf,.docx,.txt,.md,.markdown,.csv,application/pdf,text/plain,text/markdown";

export const DOCUMENT_TOOL_SLUGS = new Set([
  "ai-resume-reviewer",
  "ai-cover-letter-generator",
  "ai-invoice-analyzer",
]);
