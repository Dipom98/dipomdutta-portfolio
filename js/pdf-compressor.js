/* ============================================================
   PDF SIZE DECREASER JS — pdf-compressor.js
   100% client-side using pdf-lib (lossless) + pdf.js (adaptive)
   ============================================================ */

'use strict';

const dropzone         = document.getElementById('dropzone');
const pdfInput         = document.getElementById('pdfInput');
const fileBar          = document.getElementById('fileBar');
const fileNameEl       = document.getElementById('fileName');
const fileOriginalSize = document.getElementById('fileOriginalSize');
const changeFileBtn    = document.getElementById('changeFileBtn');
const sizeBtns         = document.querySelectorAll('.size-btn');
const customMbInput    = document.getElementById('customMb');
const compressBtn      = document.getElementById('compressBtn');
const progressWrap     = document.getElementById('progressWrap');
const progressText     = document.getElementById('progressText');
const progressPct      = document.getElementById('progressPct');
const progressFill     = document.getElementById('progressFill');
const pdfError         = document.getElementById('pdfError');
const resultBox        = document.getElementById('resultBox');
const resOriginal      = document.getElementById('resOriginal');
const resNew           = document.getElementById('resNew');
const resSaved         = document.getElementById('resSaved');
const resMethod        = document.getElementById('resMethod');
const downloadLink     = document.getElementById('downloadLink');
const yearEl           = document.getElementById('year');
const navToggle        = document.getElementById('navToggle');
const navMenu          = document.getElementById('navMenu');

let selectedFile = null;
let targetMb     = 2;
let lastBlobUrl  = null;

/* ——— Navbar ——— */
function closeNav() {
  navMenu.classList.remove('open');
  navToggle.querySelectorAll('span').forEach(s => { s.style.cssText = ''; });
}
navToggle.addEventListener('click', () => {
  const open = navMenu.classList.toggle('open');
  const [a, b, c] = navToggle.querySelectorAll('span');
  if (open) {
    a.style.transform = 'rotate(45deg) translate(5px,5px)';
    b.style.opacity = '0';
    c.style.transform = 'rotate(-45deg) translate(5px,-5px)';
  } else closeNav();
});
document.querySelectorAll('.nav-link').forEach(l => l.addEventListener('click', closeNav));
if (yearEl) yearEl.textContent = new Date().getFullYear();

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function setProgress(pct, text) {
  progressFill.style.width = `${Math.min(100, Math.max(0, pct))}%`;
  progressPct.textContent  = `${Math.round(pct)}%`;
  if (text) progressText.textContent = text;
}

function handleFile(file) {
  pdfError.style.display = 'none';
  resultBox.style.display = 'none';
  if (!file || (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf'))) {
    pdfError.textContent = 'Please select a valid PDF file.';
    pdfError.style.display = 'block';
    return;
  }
  selectedFile = file;
  fileNameEl.textContent = file.name;
  fileOriginalSize.textContent = formatBytes(file.size);
  dropzone.style.display = 'none';
  fileBar.style.display  = 'flex';
  compressBtn.disabled   = false;
}

pdfInput.addEventListener('change', (e) => {
  if (e.target.files && e.target.files[0]) handleFile(e.target.files[0]);
});

changeFileBtn.addEventListener('click', () => {
  selectedFile = null;
  pdfInput.value = '';
  fileBar.style.display  = 'none';
  dropzone.style.display = 'flex';
  resultBox.style.display = 'none';
  compressBtn.disabled   = true;
});

dropzone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropzone.classList.add('dragover');
});
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
dropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropzone.classList.remove('dragover');
  if (e.dataTransfer.files && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
});

sizeBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    sizeBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    customMbInput.value = '';
    targetMb = parseFloat(btn.dataset.mb);
  });
});

customMbInput.addEventListener('input', () => {
  const val = parseFloat(customMbInput.value);
  if (!Number.isNaN(val) && val > 0) {
    sizeBtns.forEach(b => b.classList.remove('active'));
    targetMb = val;
  }
});

/* ——— Lossless Structural Optimization via pdf-lib ——— */
async function losslessOptimize(arrayBuffer) {
  const doc = await window.PDFLib.PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
  return await doc.save({ useObjectStreams: true, addDefaultPage: false });
}

/* ——— High-DPI Smart Optimization via pdf.js + pdf-lib ——— */
function canvasToJpgBytes(canvas, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) return reject(new Error('Canvas export failed'));
      blob.arrayBuffer().then(resolve, reject);
    }, 'image/jpeg', quality);
  });
}

async function renderOptimizedPdf(srcPdf, scale, quality, progressStart, progressSpan) {
  const outPdf = await window.PDFLib.PDFDocument.create();

  const total = srcPdf.numPages;
  for (let i = 1; i <= total; i++) {
    const page = await srcPdf.getPage(i);
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width  = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    const ctx = canvas.getContext('2d', { alpha: false });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: ctx, viewport }).promise;

    const jpgBytes = await canvasToJpgBytes(canvas, quality);
    const jpgImg   = await outPdf.embedJpg(jpgBytes);

    const origVp = page.getViewport({ scale: 1 });
    const outPage = outPdf.addPage([origVp.width, origVp.height]);
    outPage.drawImage(jpgImg, {
      x: 0,
      y: 0,
      width: origVp.width,
      height: origVp.height,
    });

    canvas.width = 0;
    canvas.height = 0;
    setProgress(progressStart + (i / total) * progressSpan, `Optimizing page ${i} of ${total}...`);
  }

  return await outPdf.save({ useObjectStreams: true });
}

compressBtn.addEventListener('click', async () => {
  if (!selectedFile) return;

  pdfError.style.display     = 'none';
  resultBox.style.display    = 'none';
  progressWrap.style.display = 'block';
  compressBtn.disabled       = true;
  setProgress(10, 'Running lossless structural optimization...');

  try {
    const origBytes = await selectedFile.arrayBuffer();
    const origSize  = origBytes.byteLength;
    const targetBytes = Math.round(targetMb * 1024 * 1024);

    let bestBytes = new Uint8Array(origBytes.slice(0));
    let methodMsg = 'Lossless structural optimization (100% original quality preserved).';

    // Pass 1: Lossless optimization (on a cloned buffer so origBytes is never mutated)
    try {
      const lossless = await losslessOptimize(origBytes.slice(0));
      if (lossless.byteLength < bestBytes.byteLength) {
        bestBytes = lossless;
      }
    } catch (_) {
      // Continue to adaptive pass if pdf-lib cannot parse compressed streams
    }

    setProgress(25, 'Checking against target size...');

    // Pass 2: High-DPI smart optimization only if still above targetBytes
    if (bestBytes.byteLength > targetBytes) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

      // Load PDF once using a cloned buffer so origBytes stays intact
      const srcPdf = await window.pdfjsLib.getDocument({ data: new Uint8Array(origBytes.slice(0)) }).promise;

      const presets = [
        { scale: 2.0,  quality: 0.88, label: 'High-DPI optimization (150 DPI, 88% crisp quality)' },
        { scale: 1.6,  quality: 0.80, label: 'Balanced HD optimization (120 DPI, 80% quality)' },
        { scale: 1.3,  quality: 0.72, label: 'Compact optimization (100 DPI, 72% quality)' },
        { scale: 1.05, quality: 0.62, label: 'Maximum compression to meet target size' },
      ];

      for (let idx = 0; idx < presets.length; idx++) {
        const p = presets[idx];
        const startPct = 25 + idx * 18;
        const candidate = await renderOptimizedPdf(srcPdf, p.scale, p.quality, startPct, 17);
        if (candidate.byteLength < bestBytes.byteLength) {
          bestBytes = candidate;
          methodMsg = p.label + '.';
        }
        if (bestBytes.byteLength <= targetBytes) {
          break;
        }
      }
    }

    setProgress(100, 'Done!');

    if (lastBlobUrl) URL.revokeObjectURL(lastBlobUrl);
    const blob = new Blob([bestBytes], { type: 'application/pdf' });
    lastBlobUrl = URL.createObjectURL(blob);

    const newSize = bestBytes.byteLength;
    const savedPct = origSize > 0 ? Math.max(0, ((origSize - newSize) / origSize) * 100) : 0;

    resOriginal.textContent = formatBytes(origSize);
    resNew.textContent      = formatBytes(newSize);
    resSaved.textContent    = `${savedPct.toFixed(1)}%`;

    if (newSize > targetBytes) {
      methodMsg += ` (Smallest readable size achieved: ${formatBytes(newSize)}.)`;
    }
    resMethod.textContent = methodMsg;

    const baseName = selectedFile.name.replace(/\.pdf$/i, '');
    downloadLink.href = lastBlobUrl;
    downloadLink.download = `${baseName}-${targetMb}mb.pdf`;

    resultBox.style.display = 'block';
  } catch (err) {
    pdfError.textContent = 'Could not process this PDF. Make sure it is not password-protected or corrupted.';
    pdfError.style.display = 'block';
    console.error(err);
  } finally {
    compressBtn.disabled = false;
  }
});
