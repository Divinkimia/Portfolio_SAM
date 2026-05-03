const dom = {
  fileInput: document.getElementById("fileInput"),
  delimiterSelect: document.getElementById("delimiterSelect"),
  convertBtn: document.getElementById("convertBtn"),
  downloadBtn: document.getElementById("downloadBtn"),
  status: document.getElementById("status"),
  meta: document.getElementById("meta"),
  tableWrap: document.getElementById("tableWrap"),
};

let currentRows = [];
let currentCsvBlob = null;

function setStatus(message, isError = false) {
  dom.status.style.color = isError ? "#fda4af" : "#93c5fd";
  dom.status.textContent = message;
}

function setMeta(message = "") {
  dom.meta.textContent = message;
}

function normalizeCell(cell) {
  if (cell == null) return "";
  return String(cell).replace(/\r/g, " ").replace(/\n/g, " ").trim();
}

function pickDelimiter(text, forced) {
  if (forced && forced !== "auto") return forced === "\\t" ? "\t" : forced;
  const sample = text.split(/\r?\n/).slice(0, 10).join("\n");
  const candidates = [",", ";", "\t", "|"];
  let best = ",";
  let bestScore = -1;
  for (const c of candidates) {
    const score = sample.split(c).length;
    if (score > bestScore) {
      bestScore = score;
      best = c;
    }
  }
  return best;
}

function parseDelimitedText(text, forcedDelimiter) {
  const delimiter = pickDelimiter(text, forcedDelimiter);
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (!lines.length) return [];
  return lines.map((line) => line.split(delimiter).map(normalizeCell));
}

function parsePdfTextToRows(text) {
  const clean = text
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const lines = clean
    .split(/\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const rows = lines.map((line) => {
    if (line.includes(";")) return line.split(";").map(normalizeCell);
    if (line.includes(",")) return line.split(",").map(normalizeCell);
    if (line.includes("\t")) return line.split("\t").map(normalizeCell);
    return line.split(/\s{2,}/).map(normalizeCell);
  });

  return rows.filter((r) => r.length > 0 && r.some((c) => c.length > 0));
}

function rowsToCsv(rows) {
  const maxCols = rows.reduce((m, r) => Math.max(m, r.length), 0);
  return rows
    .map((row) => {
      const padded = [...row];
      while (padded.length < maxCols) padded.push("");
      return padded
        .map((cell) => {
          const s = normalizeCell(cell).replace(/"/g, '""');
          return /[",;\n]/.test(s) ? `"${s}"` : s;
        })
        .join(",");
    })
    .join("\n");
}

function renderTable(rows) {
  if (!rows.length) {
    dom.tableWrap.innerHTML = "<p style='padding:0.8rem;'>Aucune donnée à afficher.</p>";
    return;
  }
  const maxCols = rows.reduce((m, r) => Math.max(m, r.length), 0);
  const headers = Array.from({ length: maxCols }, (_, i) => `Colonne ${i + 1}`);
  const bodyRows = rows.slice(0, 300);

  const headHtml = `<tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr>`;
  const bodyHtml = bodyRows
    .map((r) => {
      const padded = [...r];
      while (padded.length < maxCols) padded.push("");
      return `<tr>${padded.map((c) => `<td>${normalizeCell(c)}</td>`).join("")}</tr>`;
    })
    .join("");

  dom.tableWrap.innerHTML = `<table><thead>${headHtml}</thead><tbody>${bodyHtml}</tbody></table>`;
}

async function extractRowsFromExcel(file) {
  if (!window.XLSX) {
    throw new Error("Le module Excel (XLSX) n'est pas chargé.");
  }
  const buffer = await file.arrayBuffer();
  const wb = window.XLSX.read(buffer, { type: "array" });
  const firstSheetName = wb.SheetNames[0];
  const ws = wb.Sheets[firstSheetName];
  const rows = window.XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });
  return rows.map((r) => r.map(normalizeCell)).filter((r) => r.some((c) => c !== ""));
}

async function extractRowsFromPdf(file) {
  if (!window.pdfjsLib) {
    throw new Error("Le module PDF.js n'est pas disponible.");
  }
  const buffer = await file.arrayBuffer();
  const typed = new Uint8Array(buffer);
  const pdf = await window.pdfjsLib.getDocument({ data: typed }).promise;
  let fullText = "";

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const line = content.items.map((it) => it.str).join(" ");
    fullText += `${line}\n`;
  }
  return parsePdfTextToRows(fullText);
}

async function extractRows(file) {
  const ext = file.name.toLowerCase().split(".").pop();
  if (["xls", "xlsx", "ods"].includes(ext)) {
    return extractRowsFromExcel(file);
  }
  if (ext === "pdf") {
    return extractRowsFromPdf(file);
  }
  if (["txt", "csv", "tsv"].includes(ext)) {
    const text = await file.text();
    return parseDelimitedText(text, dom.delimiterSelect.value);
  }
  // Tentative générique en texte si format inconnu
  const text = await file.text();
  return parseDelimitedText(text, dom.delimiterSelect.value);
}

async function handleConvert() {
  const file = dom.fileInput.files && dom.fileInput.files[0];
  if (!file) {
    setStatus("Sélectionnez un fichier avant de convertir.", true);
    return;
  }
  dom.convertBtn.disabled = true;
  dom.downloadBtn.disabled = true;
  setStatus("Conversion en cours...");
  setMeta("");

  try {
    const rows = await extractRows(file);
    if (!rows.length) {
      throw new Error("Aucune donnée exploitable détectée.");
    }
    const csv = rowsToCsv(rows);
    currentRows = rows;
    currentCsvBlob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    renderTable(rows);
    setStatus("Conversion terminée avec succès.");
    setMeta(
      `Fichier: ${file.name} · Lignes: ${rows.length} · Colonnes max: ${rows.reduce(
        (m, r) => Math.max(m, r.length),
        0
      )}`
    );
    dom.downloadBtn.disabled = false;
  } catch (e) {
    console.error(e);
    setStatus(`Erreur: ${e.message || "conversion impossible"}`, true);
    setMeta("");
    currentRows = [];
    currentCsvBlob = null;
    renderTable([]);
  } finally {
    dom.convertBtn.disabled = false;
  }
}

function handleDownload() {
  if (!currentCsvBlob) return;
  const file = dom.fileInput.files && dom.fileInput.files[0];
  const baseName = file ? file.name.replace(/\.[^.]+$/, "") : "export";
  const url = URL.createObjectURL(currentCsvBlob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${baseName}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function init() {
  if (!dom.fileInput || !dom.convertBtn || !dom.downloadBtn) {
    console.error("Interface non trouvée.");
    return;
  }
  // PDF.js worker
  if (window.pdfjsLib) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.5.136/pdf.worker.min.js";
  }
  dom.convertBtn.addEventListener("click", handleConvert);
  dom.downloadBtn.addEventListener("click", handleDownload);
  renderTable([]);
  setStatus("Prêt. Importez un fichier puis cliquez sur Convertir.");
  if (!window.pdfjsLib) {
    setMeta("Attention: module PDF non chargé. La conversion PDF peut échouer.");
  }
}

init();