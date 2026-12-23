/**
 * OmniFlow AI - Unified Real File & Document Text Extractor
 * Supports:
 * - Native PDF text extraction (digital PDFs via PDF.js)
 * - Scanned PDF OCR (renders PDF pages to canvas and runs Tesseract OCR)
 * - Image OCR (.jpg, .jpeg, .png, .webp, .bmp, .tiff via Tesseract.js)
 * - Plaintext & structured data (.txt, .csv, .json, .md, .eml, .log, .tsv)
 */

if (window.pdfjsLib) {
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'js/pdf.worker.min.js';
}

const OmniFileExtractor = {
  /**
   * Main entry point: extracts real text from ANY file type
   * @param {File} file - HTML5 File object
   * @param {Function} [onProgress] - Optional progress callback ({ status, progress })
   * @returns {Promise<{ text: string, pageCount: number, method: string, confidence: number }>}
   */
  async extractText(file, onProgress = () => {}) {
    if (!file) throw new Error("No file provided for extraction.");

    const name = file.name.toLowerCase();
    const type = file.type.toLowerCase();

    // 1. Digital & Scanned PDF Documents
    if (name.endsWith('.pdf') || type === 'application/pdf') {
      return this.extractFromPdf(file, onProgress);
    }

    // 2. Image Files (Camera photos, scans, screenshots)
    if (type.startsWith('image/') || /\.(jpe?g|png|webp|bmp|tiff|gif)$/i.test(name)) {
      return this.extractFromImage(file, onProgress);
    }

    // 3. Plaintext, JSON, CSV, EML, Markdown, Log files
    return this.extractFromTextFile(file, onProgress);
  },

  /**
   * Extracts text from PDF files using PDF.js with OCR fallback for scanned PDFs
   */
  async extractFromPdf(file, onProgress) {
    onProgress({ status: 'Loading PDF document...', progress: 10 });
    const arrayBuffer = await file.arrayBuffer();

    if (!window.pdfjsLib) {
      // Fallback if PDF.js is missing
      const text = await this.readAsText(file);
      return { text: text || `[PDF Document: ${file.name}]`, pageCount: 1, method: 'text-fallback', confidence: 80 };
    }

    try {
      const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const numPages = pdf.numPages || 1;
      let fullText = '';
      let extractedWords = 0;

      onProgress({ status: `Parsing ${numPages} PDF page(s)...`, progress: 30 });

      for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        // Reconstruct visual lines: group items by baseline y-coordinate,
        // then order left-to-right within each line. Joining every item with
        // a space collapses the page into one mega-line, which breaks
        // label:value parsers (totals, clauses) downstream.
        const rows = new Map();
        for (const item of textContent.items) {
          const str = (item.str || '').trim();
          if (!str) continue;
          const y = item.transform && typeof item.transform[5] === 'number' ? item.transform[5] : 0;
          const x = item.transform && typeof item.transform[4] === 'number' ? item.transform[4] : 0;
          let key = null;
          for (const existingY of rows.keys()) {
            if (Math.abs(existingY - y) <= 3) { key = existingY; break; }
          }
          if (key === null) key = y;
          if (!rows.has(key)) rows.set(key, []);
          rows.get(key).push({ x, str });
        }
        const pageText = [...rows.entries()]
          .sort((a, b) => b[0] - a[0]) // PDF origin is bottom-left: descending y = top first
          .map(([, row]) => row.sort((a, b) => a.x - b.x).map(o => o.str).join(' '))
          .join('\n');
        fullText += pageText + '\n\n';
        extractedWords += (pageText.match(/\S+/g) || []).length;
      }

      fullText = fullText.trim();

      // If the PDF is a scanned document (little or no digital text embedded), OCR the first few pages!
      if (extractedWords < 25 && window.Tesseract) {
        onProgress({ status: 'Scanned PDF detected. Running OCR on pages...', progress: 50 });
        let ocrText = '';
        const pagesToScan = Math.min(numPages, 3); // scan up to 3 pages for speed

        for (let pageNum = 1; pageNum <= pagesToScan; pageNum++) {
          const page = await pdf.getPage(pageNum);
          const viewport = page.getViewport({ scale: 1.5 });
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          canvas.height = viewport.height;
          canvas.width = viewport.width;

          await page.render({ canvasContext: context, viewport }).promise;

          onProgress({ status: `Running OCR on page ${pageNum} of ${pagesToScan}...`, progress: 50 + (pageNum / pagesToScan) * 45 });
          const ocrResult = await Tesseract.recognize(canvas, 'eng');
          if (ocrResult?.data?.text) {
            ocrText += ocrResult.data.text + '\n\n';
          }
        }
        if (ocrText.trim().length > fullText.length) {
          fullText = ocrText.trim();
        }
      }

      onProgress({ status: 'Extraction complete', progress: 100 });
      return {
        text: fullText || `[Empty PDF or unscannable document: ${file.name}]`,
        pageCount: numPages,
        method: extractedWords >= 25 ? 'pdf-text' : 'pdf-ocr',
        confidence: 96.5
      };
    } catch (err) {
      console.warn("PDF extraction fallback:", err);
      const fallback = await this.readAsText(file);
      return { text: fallback || `[PDF Read error: ${file.name}]`, pageCount: 1, method: 'fallback', confidence: 75 };
    }
  },

  /**
   * Extracts text from photos and image files using Tesseract.js
   */
  async extractFromImage(file, onProgress) {
    if (!window.Tesseract) {
      return { text: `[Image: ${file.name}]`, pageCount: 1, method: 'image-no-ocr', confidence: 60 };
    }

    onProgress({ status: 'Pre-processing image pixels...', progress: 15 });
    const preprocessedCanvas = await this.preprocessImage(file);

    onProgress({ status: 'Recognizing text via Tesseract OCR...', progress: 30 });
    const result = await window.Tesseract.recognize(preprocessedCanvas, 'eng', {
      logger: (m) => {
        if (m.status === 'recognizing text') {
          const pct = 30 + Math.round((m.progress || 0) * 65);
          onProgress({ status: `Scanning text lines (${Math.round((m.progress || 0) * 100)}%)...`, progress: pct });
        }
      }
    });

    const recognizedText = result?.data?.text?.trim() || '';
    onProgress({ status: 'OCR Complete', progress: 100 });

    return {
      text: recognizedText,
      pageCount: 1,
      method: 'ocr',
      confidence: result?.data?.confidence || 95.0
    };
  },

  /**
   * Extracts text from plaintext, CSV, JSON, Markdown, EML files
   */
  async extractFromTextFile(file, onProgress) {
    onProgress({ status: 'Reading text content...', progress: 40 });
    const text = await this.readAsText(file);
    onProgress({ status: 'Read complete', progress: 100 });
    return {
      text: text || '',
      pageCount: Math.max(1, Math.ceil(text.length / 3000)),
      method: 'plaintext',
      confidence: 100
    };
  },

  /**
   * Reads a file as string via FileReader
   */
  readAsText(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result || '');
      reader.onerror = () => resolve('');
      reader.readAsText(file);
    });
  },

  /**
   * Preprocesses image on canvas: downscales huge phone photos to max 1920px for high speed
   */
  preprocessImage(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          let maxDim = 1920;
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w > h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas);
        };
        img.onerror = () => resolve(file);
        img.src = e.target.result;
      };
      reader.onerror = () => resolve(file);
      reader.readAsDataURL(file);
    });
  }
};

window.OmniFileExtractor = OmniFileExtractor;

