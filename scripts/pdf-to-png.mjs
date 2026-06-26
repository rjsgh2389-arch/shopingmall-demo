import { createCanvas } from 'canvas';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

const pdfPath = new URL('../a.pdf', import.meta.url);
const outputDir = new URL('../pdf-pages', import.meta.url);

mkdirSync(outputDir, { recursive: true });

const data = new Uint8Array(readFileSync(pdfPath));
const pdf = await getDocument({ data, useSystemFonts: true }).promise;

for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
  const page = await pdf.getPage(pageNum);
  const viewport = page.getViewport({ scale: 2 });
  const canvas = createCanvas(viewport.width, viewport.height);
  const context = canvas.getContext('2d');

  await page.render({ canvasContext: context, viewport }).promise;

  const outPath = new URL(`page-${pageNum}.png`, outputDir);
  writeFileSync(outPath, canvas.toBuffer('image/png'));
  console.log(`Saved page ${pageNum}`);
}

console.log(`Total pages: ${pdf.numPages}`);
