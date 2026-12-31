// Lazy-load PDF.js only when a user selects a PDF. No uploads or external CDNs.

export async function readResume(file: File) {
  if (file.size > 5 * 1024 * 1024) throw new Error('Choose a PDF or TXT file smaller than 5 MB.');
  if (/\.txt$/i.test(file.name)) return validate(await file.text());
  if (!/\.pdf$/i.test(file.name)) throw new Error('Use a text-based PDF or a TXT file.');
  const pdf = await import('pdfjs-dist');
  const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdf.GlobalWorkerOptions.workerSrc = worker.default;
  const task = pdf.getDocument({
    data: await file.arrayBuffer(),
    isEvalSupported: false,
    disableFontFace: true,
    useSystemFonts: true
  });
  try {
    const doc = await task.promise;
    if (doc.numPages > 6) throw new RangeError('Select a résumé with up to six pages.');
    const lines: string[] = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      let line = '',
        y = 0;
      for (const item of content.items) {
        if (!('str' in item)) continue;
        if (line && Math.abs(item.transform[5] - y) > 3) {
          lines.push(line);
          line = '';
        }
        line += item.str;
        y = item.transform[5];
        if (item.hasEOL) {
          lines.push(line);
          line = '';
        }
      }
      if (line) lines.push(line);
      page.cleanup();
    }
    return validate(lines.join('\n'));
  } catch (error) {
    if (error instanceof RangeError) throw error;
    throw new Error('Could not read this PDF. Try an unlocked, text-based file or paste the text.');
  } finally {
    await task.destroy();
  }
}

export function validate(text: string) {
  const s = text.trim();
  if (s.length < 30 || !/[a-z]{2,}/i.test(s)) throw new RangeError('Too little readable text. Paste a fictional résumé or select a text-based PDF.');
  if (s.length > 24000) throw new RangeError('Please keep the résumé under 24,000 characters.');
  return s;
}
