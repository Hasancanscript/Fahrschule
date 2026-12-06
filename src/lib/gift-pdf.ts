import { randomInt } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage, type RGB } from "pdf-lib";
import { money } from "@/lib/gift-shared";

// Erstellt das Gutschein-PDF im Design der Website (A4 quer).
// Die PDFs gehen bei einer Bestellung nur an die Fahrschule. Sie leitet sie nach der Bezahlung weiter.

export type GiftPdfInput = {
  recipient: string;
  amountCents: number;
  message?: string;
  code: string;
  date: string; // z. B. 05.12.2026
  lang: "de" | "fr";
};

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
/** Zufälliger Gutscheincode, z. B. GS-A4F7-8N3K-9P5R-2M6X */
export function newGiftCode() {
  const part = () => Array.from({ length: 4 }, () => CODE_CHARS[randomInt(CODE_CHARS.length)]).join("");
  return ["GS", part(), part(), part(), part()].join("-");
}

const hex = (h: string): RGB => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
const C = {
  ink: hex("#141a17"),
  muted: hex("#5b6460"),
  blue: hex("#0848cc"),
  logoBlue: hex("#1d6ff2"),
  logoTeal: hex("#14b3a0"),
  logoGreen: hex("#1fb954"),
  line: hex("#e3e7e5"),
  soft: hex("#f2f7fd"),
  white: rgb(1, 1, 1),
};
const mm = (v: number) => v * 2.8346;

const TEXT = {
  de: {
    giftFor: "Ein Geschenk für",
    usage: "Einlösbar für Fahrstunden, VKU oder Kurse.",
    wish: "Gute Fahrt und viel Freude auf deinem Weg zum Führerausweis!",
    issuedOn: "Ausgestellt am",
    issuedBy: "Ausgestellt von",
    value: "Gutscheinwert",
    code: "Gutscheincode",
    contact: "Termin abmachen: 078 777 81 61",
  },
  fr: {
    giftFor: "Un cadeau pour",
    usage: "Valable pour des leçons de conduite, l’ECR ou des cours.",
    wish: "Bonne route et plein de plaisir sur le chemin du permis !",
    issuedOn: "Émis le",
    issuedBy: "Émis par",
    value: "Valeur du bon",
    code: "Code du bon",
    contact: "Prendre rendez-vous : 078 777 81 61",
  },
};

/** Entfernt Zeichen, die die Standardschrift nicht darstellen kann (z. B. Emojis). */
function safe(font: PDFFont, text: string) {
  return Array.from(text.replace(/\s+/g, " ").trim()).filter(ch => {
    try { font.encodeText(ch); return true; } catch { return false; }
  }).join("");
}

function wrap(font: PDFFont, text: string, size: number, maxWidth: number, maxLines: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) <= maxWidth) { line = next; continue; }
    if (line) lines.push(line);
    line = word;
    if (lines.length === maxLines) break;
  }
  if (line && lines.length < maxLines) lines.push(line);
  if (lines.length === maxLines && words.join(" ") !== lines.join(" ")) {
    let last = lines[maxLines - 1];
    while (last && font.widthOfTextAtSize(`${last} …`, size) > maxWidth) last = last.slice(0, -1);
    lines[maxLines - 1] = `${last.trimEnd()} …`;
  }
  return lines;
}

/** Rechteck mit runden Ecken. y ist die obere Kante (PDF-Koordinaten). */
function roundedRect(page: PDFPage, x: number, yTop: number, w: number, h: number, r: number, color: RGB, opacity = 1) {
  const p = `M ${r} 0 H ${w - r} Q ${w} 0 ${w} ${r} V ${h - r} Q ${w} ${h} ${w - r} ${h} H ${r} Q 0 ${h} 0 ${h - r} V ${r} Q 0 0 ${r} 0 Z`;
  page.drawSvgPath(p, { x, y: yTop, color, opacity, borderWidth: 0 });
}

/** "LEBEN" weiss auf blauem Feld wie im Logo. Gibt die Breite zurück. */
function lebenChip(page: PDFPage, bold: PDFFont, x: number, baseline: number, size: number) {
  const letters = "LEBEN".split("");
  const spacing = size * 0.2;
  const textW = letters.reduce((w, ch) => w + bold.widthOfTextAtSize(ch, size), 0) + spacing * (letters.length - 1);
  const padX = size * 0.45, padY = size * 0.32;
  const h = size + padY * 2 - size * 0.25;
  roundedRect(page, x, baseline + size * 0.82 + padY - size * 0.12, textW + padX * 2, h, size * 0.3, C.blue);
  let cx = x + padX;
  for (const ch of letters) {
    page.drawText(ch, { x: cx, y: baseline, size, font: bold, color: C.white });
    cx += bold.widthOfTextAtSize(ch, size) + spacing;
  }
  return textW + padX * 2;
}

export async function createGiftPdf(input: GiftPdfInput): Promise<Uint8Array> {
  const t = TEXT[input.lang];
  const doc = await PDFDocument.create();
  doc.setTitle(`Gutschein ${input.recipient}`);
  doc.setAuthor("Fahrschule fürs Leben");
  const page = doc.addPage([mm(297), mm(210)]);
  const { width: W, height: H } = page.getSize();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const logo = await doc.embedPng(await readFile(path.join(process.cwd(), "public", "logo.png")));

  const rightW = mm(104);
  const leftW = W - rightW;
  const L = mm(18);

  // ---------- right side: logo colour gradient ----------
  const steps = 120;
  for (let i = 0; i < steps; i++) {
    const f = i / (steps - 1);
    const [a, b, k] = f < 0.55 ? [C.logoBlue, C.logoTeal, f / 0.55] : [C.logoTeal, C.logoGreen, (f - 0.55) / 0.45];
    const color = rgb(a.red + (b.red - a.red) * k, a.green + (b.green - a.green) * k, a.blue + (b.blue - a.blue) * k);
    page.drawRectangle({ x: leftW, y: H - (i + 1) * (H / steps), width: rightW, height: H / steps + 0.6, color });
  }
  // road with dashed centre line
  const road = "M 0 260 C 110 180 140 100 300 10";
  page.drawSvgPath(road, { x: leftW + mm(30), y: mm(150), borderColor: C.white, borderWidth: 46, borderOpacity: 0.2 });
  page.drawSvgPath(road, { x: leftW + mm(30), y: mm(150), borderColor: hex("#0b5d3a"), borderWidth: 4, borderOpacity: 0.35, borderDashArray: [14, 14] });
  // ticket edge: dashed line and two notches
  page.drawLine({ start: { x: leftW, y: mm(8) }, end: { x: leftW, y: H - mm(8) }, thickness: 2.2, color: C.white, dashArray: [6, 5] });
  page.drawCircle({ x: leftW, y: H, size: mm(7), color: C.white });
  page.drawCircle({ x: leftW, y: 0, size: mm(7), color: C.white });

  const R = leftW + mm(16);
  page.drawText(t.value, { x: R, y: H - mm(24), size: 14, font: bold, color: C.white, opacity: 0.92 });
  const amount = money(input.amountCents).replace(/^CHF\s*/, "");
  let amountSize = 50;
  while (bold.widthOfTextAtSize(amount, amountSize) + bold.widthOfTextAtSize("CHF", 20) + 8 > rightW - mm(28) && amountSize > 28) amountSize -= 2;
  page.drawText("CHF", { x: R, y: H - mm(44) + amountSize * 0.42, size: 20, font: bold, color: C.white });
  page.drawText(amount, { x: R + bold.widthOfTextAtSize("CHF", 20) + 8, y: H - mm(44), size: amountSize, font: bold, color: C.white });

  page.drawText(t.code, { x: R, y: mm(52), size: 10, font: bold, color: C.white, opacity: 0.92 });
  const codeSize = 12;
  const codeW = bold.widthOfTextAtSize(input.code, codeSize);
  roundedRect(page, R, mm(48), codeW + mm(8), mm(11), mm(3), C.white);
  page.drawText(input.code, { x: R + mm(4), y: mm(48) - mm(7.4), size: codeSize, font: bold, color: C.ink });
  page.drawText(t.contact, { x: R, y: mm(22), size: 10, font, color: C.white });
  page.drawText("fahrschulefuersleben.ch", { x: R, y: mm(16.5), size: 10, font, color: C.white });

  // ---------- left side ----------
  const logoSize = mm(15);
  page.drawImage(logo, { x: L, y: H - mm(18) - logoSize, width: logoSize, height: logoSize });
  const wmSize = 17;
  const wmY = H - mm(18) - logoSize / 2 - wmSize * 0.35;
  const wmX = L + logoSize + mm(4);
  page.drawText("Fahrschule fürs", { x: wmX, y: wmY, size: wmSize, font: bold, color: C.ink });
  lebenChip(page, bold, wmX + bold.widthOfTextAtSize("Fahrschule fürs ", wmSize), wmY, wmSize * 0.78);

  page.drawText(t.giftFor, { x: L, y: H - mm(60), size: 17, font, color: C.muted });
  const recipient = safe(bold, input.recipient) || "…";
  let nameSize = 48;
  while (bold.widthOfTextAtSize(recipient, nameSize) > leftW - L - mm(16) && nameSize > 22) nameSize -= 2;
  page.drawText(recipient, { x: L, y: H - mm(60) - nameSize - 4, size: nameSize, font: bold, color: C.ink });

  let y = H - mm(60) - nameSize - mm(12);
  const message = input.message ? safe(font, input.message) : "";
  if (message) {
    const lines = wrap(font, message, 13, mm(128), 3);
    const boxH = mm(10) + lines.length * 18;
    roundedRect(page, L, y, mm(140), boxH, mm(5), C.soft);
    page.drawRectangle({ x: L, y: y - boxH + mm(2), width: mm(1.4), height: boxH - mm(4), color: C.logoBlue });
    lines.forEach((line, i) => page.drawText(line, { x: L + mm(7), y: y - mm(5) - 13 - i * 18, size: 13, font, color: hex("#263039") }));
    y -= boxH + mm(7);
  }
  page.drawText(t.usage, { x: L, y: y - 11, size: 11.3, font, color: C.muted });

  // wish in logo blue, two lines if needed
  const wishLines = wrap(bold, t.wish, 17, leftW - L - mm(20), 2);
  wishLines.forEach((line, i) => page.drawText(line, { x: L, y: mm(44) + (wishLines.length - 1 - i) * 22, size: 17, font: bold, color: C.logoBlue }));

  // footer
  page.drawLine({ start: { x: L, y: mm(35) }, end: { x: leftW - mm(16), y: mm(35) }, thickness: 0.8, color: C.line });
  page.drawText(t.issuedOn, { x: L, y: mm(27), size: 9, font: bold, color: C.muted });
  page.drawText(input.date, { x: L, y: mm(20), size: 12, font: bold, color: C.ink });
  const bx = L + mm(48);
  page.drawText(t.issuedBy, { x: bx, y: mm(27), size: 9, font: bold, color: C.muted });
  const by = mm(20);
  page.drawText("Hüseyin, ", { x: bx, y: by, size: 12, font, color: C.ink });
  const nameX = bx + font.widthOfTextAtSize("Hüseyin, ", 12);
  page.drawText("Fahrschule fürs", { x: nameX, y: by, size: 12, font: bold, color: C.ink });
  lebenChip(page, bold, nameX + bold.widthOfTextAtSize("Fahrschule fürs ", 12), by, 9);

  return doc.save();
}
