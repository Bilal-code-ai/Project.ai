declare module "pdf-parse" {
  type PdfData = { text: string; numpages?: number };
  const pdfParse: (data: Buffer) => Promise<PdfData>;
  export default pdfParse;
}
