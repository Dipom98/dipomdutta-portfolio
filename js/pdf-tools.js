/* ============================================================
   PDF TOOL HUB JS — pdf-tools.js
   All-in-one client-side Compress, Merge & Split PDF Suite
   ============================================================ */

'use strict';

const yearEl    = document.getElementById('year');
const navToggle = document.getElementById('navToggle');
const navMenu   = document.getElementById('navMenu');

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

/* ——— Hub Tab Switching ——— */
const hubTabs       = document.querySelectorAll('#hubTabs .hub-tab');
const panelCompress = document.getElementById('panelCompress');
const panelMerge    = document.getElementById('panelMerge');
const panelSplit    = document.getElementById('panelSplit');

function switchTool(tool) {
  hubTabs.forEach(t => t.classList.toggle('active', t.dataset.tool === tool));
  panelCompress.style.display = tool === 'compress' ? 'block' : 'none';
  panelMerge.style.display    = tool === 'merge' ? 'block' : 'none';
  panelSplit.style.display    = tool === 'split' ? 'block' : 'none';
}

hubTabs.forEach(tab => tab.addEventListener('click', () => switchTool(tab.dataset.tool)));

const urlTool = new URLSearchParams(window.location.search).get('tool');
if (urlTool && ['compress', 'merge', 'split'].includes(urlTool)) {
  switchTool(urlTool);
}

/* ============================================================
   TOOL 1: DECREASE PDF SIZE
   ============================================================ */
const dropzone         = document.getElementById('dropzone');
const pdfInput         = document.getElementById('pdfInput');
const fileBar          = document.getElementById('fileBar');
const fileNameEl       = document.getElementById('fileName');
const fileOriginalSize = document.getElementById('fileOriginalSize');
const changeFileBtn    = document.getElementById('changeFileBtn');
const sizeBtns         = document.querySelectorAll('#sizePresets .size-btn');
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

let selectedFile = null;
let targetMb     = 2;
let lastBlobUrl  = null;

function setProgress(pct, text) {
  progressFill.style.width = `${Math.min(100, Math.max(0, pct))}%`;
  progressPct.textContent  = `${Math.round(pct)}%`;
  if (text) progressText.textContent = text;
}

function handleCompressFile(file) {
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
  if (e.target.files && e.target.files[0]) handleCompressFile(e.target.files[0]);
});
changeFileBtn.addEventListener('click', () => {
  selectedFile = null;
  pdfInput.value = '';
  fileBar.style.display  = 'none';
  dropzone.style.display = 'flex';
  resultBox.style.display = 'none';
  compressBtn.disabled   = true;
});

dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('dragover'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
dropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropzone.classList.remove('dragover');
  if (e.dataTransfer.files && e.dataTransfer.files[0]) handleCompressFile(e.dataTransfer.files[0]);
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

async function losslessOptimize(arrayBuffer) {
  const doc = await window.PDFLib.PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
  return await doc.save({ useObjectStreams: true, addDefaultPage: false });
}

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
    outPage.drawImage(jpgImg, { x: 0, y: 0, width: origVp.width, height: origVp.height });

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
    const origBytes   = await selectedFile.arrayBuffer();
    const origSize    = origBytes.byteLength;
    const targetBytes = Math.round(targetMb * 1024 * 1024);

    let bestBytes = new Uint8Array(origBytes.slice(0));
    let methodMsg = 'Lossless structural optimization (100% original quality preserved).';

    try {
      const lossless = await losslessOptimize(origBytes.slice(0));
      if (lossless.byteLength < bestBytes.byteLength) {
        bestBytes = lossless;
      }
    } catch (_) {}

    setProgress(25, 'Checking against target size...');

    if (bestBytes.byteLength > targetBytes) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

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
        if (bestBytes.byteLength <= targetBytes) break;
      }
    }

    setProgress(100, 'Done!');
    if (lastBlobUrl) URL.revokeObjectURL(lastBlobUrl);
    lastBlobUrl = URL.createObjectURL(new Blob([bestBytes], { type: 'application/pdf' }));

    const newSize  = bestBytes.byteLength;
    const savedPct = origSize > 0 ? Math.max(0, ((origSize - newSize) / origSize) * 100) : 0;

    resOriginal.textContent = formatBytes(origSize);
    resNew.textContent      = formatBytes(newSize);
    resSaved.textContent    = `${savedPct.toFixed(1)}%`;

    if (newSize > targetBytes) {
      methodMsg += ` (Smallest readable size achieved: ${formatBytes(newSize)}.)`;
    }
    resMethod.textContent = methodMsg;

    const baseName = selectedFile.name.replace(/\.pdf$/i, '');
    downloadLink.href     = lastBlobUrl;
    downloadLink.download = `${baseName}-${targetMb}mb.pdf`;
    resultBox.style.display = 'block';
  } catch (err) {
    pdfError.textContent = `Could not process this PDF (${err.message || 'unknown error'}).`;
    pdfError.style.display = 'block';
  } finally {
    compressBtn.disabled = false;
  }
});

/* ============================================================
   TOOL 2: MERGE PDFs
   ============================================================ */
const mergeDropzone     = document.getElementById('mergeDropzone');
const mergeInput        = document.getElementById('mergeInput');
const mergeListEl       = document.getElementById('mergeList');
const mergeError        = document.getElementById('mergeError');
const clearMergeBtn     = document.getElementById('clearMergeBtn');
const mergeBtn          = document.getElementById('mergeBtn');
const mergeResult       = document.getElementById('mergeResult');
const mergeResultInfo   = document.getElementById('mergeResultInfo');
const mergeDownloadLink = document.getElementById('mergeDownloadLink');

let mergeFiles   = [];
let mergeBlobUrl = null;

function renderMergeList() {
  mergeResult.style.display = 'none';
  if (!mergeFiles.length) {
    mergeListEl.innerHTML = '';
    clearMergeBtn.style.display = 'none';
    mergeBtn.disabled = true;
    return;
  }
  clearMergeBtn.style.display = 'inline-flex';
  mergeBtn.disabled = mergeFiles.length < 2;

  mergeListEl.innerHTML = mergeFiles.map((f, idx) => `
    <div class="merge-item">
      <div class="merge-item-info">
        <span class="merge-num">${idx + 1}</span>
        <div style="min-width:0;">
          <strong>${f.name}</strong>
          <span>${formatBytes(f.size)}</span>
        </div>
      </div>
      <div class="merge-item-btns">
        <button type="button" class="m-icon-btn m-up" data-idx="${idx}" title="Move up" ${idx === 0 ? 'disabled' : ''}>
          <i class="fas fa-arrow-up"></i>
        </button>
        <button type="button" class="m-icon-btn m-down" data-idx="${idx}" title="Move down" ${idx === mergeFiles.length - 1 ? 'disabled' : ''}>
          <i class="fas fa-arrow-down"></i>
        </button>
        <button type="button" class="m-icon-btn del m-del" data-idx="${idx}" title="Remove">
          <i class="fas fa-times"></i>
        </button>
      </div>
    </div>
  `).join('');

  mergeListEl.querySelectorAll('.m-up').forEach(b => b.addEventListener('click', () => {
    const i = parseInt(b.dataset.idx, 10);
    if (i > 0) {
      [mergeFiles[i - 1], mergeFiles[i]] = [mergeFiles[i], mergeFiles[i - 1]];
      renderMergeList();
    }
  }));
  mergeListEl.querySelectorAll('.m-down').forEach(b => b.addEventListener('click', () => {
    const i = parseInt(b.dataset.idx, 10);
    if (i < mergeFiles.length - 1) {
      [mergeFiles[i + 1], mergeFiles[i]] = [mergeFiles[i], mergeFiles[i + 1]];
      renderMergeList();
    }
  }));
  mergeListEl.querySelectorAll('.m-del').forEach(b => b.addEventListener('click', () => {
    const i = parseInt(b.dataset.idx, 10);
    mergeFiles.splice(i, 1);
    renderMergeList();
  }));
}

function addMergeFiles(fileList) {
  mergeError.style.display = 'none';
  for (const f of fileList) {
    if (f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')) {
      mergeFiles.push(f);
    }
  }
  renderMergeList();
}

mergeInput.addEventListener('change', (e) => {
  if (e.target.files) addMergeFiles(e.target.files);
  mergeInput.value = '';
});
mergeDropzone.addEventListener('dragover', (e) => { e.preventDefault(); mergeDropzone.classList.add('dragover'); });
mergeDropzone.addEventListener('dragleave', () => mergeDropzone.classList.remove('dragover'));
mergeDropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  mergeDropzone.classList.remove('dragover');
  if (e.dataTransfer.files) addMergeFiles(e.dataTransfer.files);
});
clearMergeBtn.addEventListener('click', () => {
  mergeFiles = [];
  renderMergeList();
});

mergeBtn.addEventListener('click', async () => {
  if (mergeFiles.length < 2) return;
  mergeError.style.display = 'none';
  mergeBtn.disabled = true;
  const origHtml = mergeBtn.innerHTML;
  mergeBtn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Merging...';

  try {
    const mergedPdf = await window.PDFLib.PDFDocument.create();
    for (const f of mergeFiles) {
      const bytes = await f.arrayBuffer();
      const src = await window.PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true });
      const pages = await mergedPdf.copyPages(src, src.getPageIndices());
      pages.forEach(p => mergedPdf.addPage(p));
    }

    const outBytes = await mergedPdf.save({ useObjectStreams: true });
    if (mergeBlobUrl) URL.revokeObjectURL(mergeBlobUrl);
    mergeBlobUrl = URL.createObjectURL(new Blob([outBytes], { type: 'application/pdf' }));

    mergeResultInfo.textContent = `Merged ${mergeFiles.length} PDFs (${mergedPdf.getPageCount()} total pages, ${formatBytes(outBytes.byteLength)}).`;
    mergeDownloadLink.href = mergeBlobUrl;
    mergeDownloadLink.download = 'merged-document.pdf';
    mergeResult.style.display = 'block';
  } catch (err) {
    mergeError.textContent = `Could not merge PDFs: ${err.message}`;
    mergeError.style.display = 'block';
  } finally {
    mergeBtn.disabled = mergeFiles.length < 2;
    mergeBtn.innerHTML = origHtml;
  }
});

/* ============================================================
   TOOL 3: SPLIT PDF
   ============================================================ */
const splitDropzone     = document.getElementById('splitDropzone');
const splitInput        = document.getElementById('splitInput');
const splitFileBar      = document.getElementById('splitFileBar');
const splitFileName     = document.getElementById('splitFileName');
const splitPageCountEl  = document.getElementById('splitPageCount');
const changeSplitBtn    = document.getElementById('changeSplitBtn');
const splitModes        = document.getElementById('splitModes');
const splitModeBtns     = document.querySelectorAll('#splitModes .size-btn');
const rangeInputWrap    = document.getElementById('rangeInputWrap');
const splitRangeInput   = document.getElementById('splitRangeInput');
const splitAllNote      = document.getElementById('splitAllNote');
const splitError        = document.getElementById('splitError');
const splitBtn          = document.getElementById('splitBtn');
const splitResult       = document.getElementById('splitResult');
const splitResultInfo   = document.getElementById('splitResultInfo');
const splitDownloadLink = document.getElementById('splitDownloadLink');

let splitFile      = null;
let splitBytes     = null;
let splitTotalPages = 0;
let splitMode      = 'range';
let splitBlobUrl   = null;

async function handleSplitFile(file) {
  splitError.style.display  = 'none';
  splitResult.style.display = 'none';
  if (!file || (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf'))) {
    splitError.textContent = 'Please select a valid PDF file.';
    splitError.style.display = 'block';
    return;
  }
  try {
    const bytes = await file.arrayBuffer();
    const doc = await window.PDFLib.PDFDocument.load(bytes.slice(0), { ignoreEncryption: true });
    splitFile       = file;
    splitBytes      = bytes;
    splitTotalPages = doc.getPageCount();

    splitFileName.textContent    = file.name;
    splitPageCountEl.textContent = `${splitTotalPages} page${splitTotalPages !== 1 ? 's' : ''} (${formatBytes(file.size)})`;
    splitRangeInput.value        = splitTotalPages > 1 ? `1-${Math.min(3, splitTotalPages)}` : '1';

    splitDropzone.style.display = 'none';
    splitFileBar.style.display  = 'flex';
    splitModes.style.display    = 'block';
    splitBtn.disabled           = false;
  } catch (err) {
    splitError.textContent = `Could not read PDF: ${err.message}`;
    splitError.style.display = 'block';
  }
}

splitInput.addEventListener('change', (e) => {
  if (e.target.files && e.target.files[0]) handleSplitFile(e.target.files[0]);
});
changeSplitBtn.addEventListener('click', () => {
  splitFile = null;
  splitBytes = null;
  splitInput.value = '';
  splitFileBar.style.display  = 'none';
  splitModes.style.display    = 'none';
  splitResult.style.display   = 'none';
  splitDropzone.style.display = 'flex';
  splitBtn.disabled           = true;
});

splitDropzone.addEventListener('dragover', (e) => { e.preventDefault(); splitDropzone.classList.add('dragover'); });
splitDropzone.addEventListener('dragleave', () => splitDropzone.classList.remove('dragover'));
splitDropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  splitDropzone.classList.remove('dragover');
  if (e.dataTransfer.files && e.dataTransfer.files[0]) handleSplitFile(e.dataTransfer.files[0]);
});

splitModeBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    splitModeBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    splitMode = btn.dataset.mode;
    rangeInputWrap.style.display = splitMode === 'range' ? 'block' : 'none';
    splitAllNote.style.display   = splitMode === 'all'   ? 'flex'  : 'none';
  });
});

function parsePageRanges(str, maxPages) {
  const indices = [];
  const seen = new Set();
  const parts = str.split(',').map(s => s.trim()).filter(Boolean);
  for (const part of parts) {
    if (/^\d+$/.test(part)) {
      const p = parseInt(part, 10);
      if (p < 1 || p > maxPages) throw new Error(`Page ${p} is out of range (1-${maxPages}).`);
      if (!seen.has(p - 1)) { seen.add(p - 1); indices.push(p - 1); }
    } else if (/^(\d+)\s*-\s*(\d+)$/.test(part)) {
      const [, aStr, bStr] = part.match(/^(\d+)\s*-\s*(\d+)$/);
      const start = parseInt(aStr, 10);
      const end   = parseInt(bStr, 10);
      if (start < 1 || end > maxPages || start > end) {
        throw new Error(`Invalid range "${part}" (valid pages: 1-${maxPages}).`);
      }
      for (let p = start; p <= end; p++) {
        if (!seen.has(p - 1)) { seen.add(p - 1); indices.push(p - 1); }
      }
    } else {
      throw new Error(`Invalid page syntax "${part}". Use numbers like 1-3, 5.`);
    }
  }
  if (!indices.length) throw new Error('Enter at least one page number to extract.');
  return indices;
}

splitBtn.addEventListener('click', async () => {
  if (!splitBytes) return;
  splitError.style.display  = 'none';
  splitResult.style.display = 'none';
  splitBtn.disabled = true;
  const origHtml = splitBtn.innerHTML;
  splitBtn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Splitting...';

  try {
    const srcDoc   = await window.PDFLib.PDFDocument.load(splitBytes.slice(0), { ignoreEncryption: true });
    const baseName = splitFile.name.replace(/\.pdf$/i, '');

    if (splitBlobUrl) URL.revokeObjectURL(splitBlobUrl);

    if (splitMode === 'range') {
      const indices = parsePageRanges(splitRangeInput.value, splitTotalPages);
      const outDoc  = await window.PDFLib.PDFDocument.create();
      const copied  = await outDoc.copyPages(srcDoc, indices);
      copied.forEach(p => outDoc.addPage(p));
      const outBytes = await outDoc.save({ useObjectStreams: true });

      splitBlobUrl = URL.createObjectURL(new Blob([outBytes], { type: 'application/pdf' }));
      splitDownloadLink.href     = splitBlobUrl;
      splitDownloadLink.download = `${baseName}-extracted.pdf`;
      splitDownloadLink.innerHTML = '<i class="fas fa-download"></i> Download Extracted PDF';
      splitResultInfo.textContent = `Extracted ${indices.length} page${indices.length !== 1 ? 's' : ''} (${formatBytes(outBytes.byteLength)}).`;
    } else {
      const zip = new window.JSZip();
      for (let i = 0; i < splitTotalPages; i++) {
        const single = await window.PDFLib.PDFDocument.create();
        const [page] = await single.copyPages(srcDoc, [i]);
        single.addPage(page);
        const pBytes = await single.save({ useObjectStreams: true });
        zip.file(`${baseName}-page-${i + 1}.pdf`, pBytes);
      }
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      splitBlobUrl = URL.createObjectURL(zipBlob);
      splitDownloadLink.href     = splitBlobUrl;
      splitDownloadLink.download = `${baseName}-pages.zip`;
      splitDownloadLink.innerHTML = '<i class="fas fa-download"></i> Download All Pages (ZIP)';
      splitResultInfo.textContent = `Split into ${splitTotalPages} separate PDF files (${formatBytes(zipBlob.size)} ZIP).`;
    }

    splitResult.style.display = 'block';
  } catch (err) {
    splitError.textContent = err.message || 'Could not split this PDF.';
    splitError.style.display = 'block';
  } finally {
    splitBtn.disabled = false;
    splitBtn.innerHTML = origHtml;
  }
});
