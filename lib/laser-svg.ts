import QRCode from "qrcode";
import * as opentype from "opentype.js";

export type SlateFontId =
  | "alex-brush"
  | "great-vibes"
  | "dancing-script"
  | "parisienne"
  | "playfair-display"
  | "arial";

export interface SlateFontOption {
  id: SlateFontId;
  label: string;
  file: string;
  visualCompensation: number;
}

export const SLATE_FONTS: SlateFontOption[] = [
  { id: "alex-brush", label: "Alex Brush (Kalligrafie)", file: "/fonts/AlexBrush-Regular.ttf", visualCompensation: 1.04 },
  { id: "great-vibes", label: "Great Vibes (Schwungvoll)", file: "/fonts/GreatVibes-Regular.ttf", visualCompensation: 1.05 },
  { id: "dancing-script", label: "Dancing Script (Modern)", file: "/fonts/DancingScript-Regular.ttf", visualCompensation: 1.0 },
  { id: "parisienne", label: "Parisienne (Elegant)", file: "/fonts/Parisienne-Regular.ttf", visualCompensation: 1.02 },
  { id: "playfair-display", label: "Playfair Display (Klassisch)", file: "/fonts/PlayfairDisplay-Regular.ttf", visualCompensation: 0.96 },
  { id: "arial", label: "Arial (Klar / Serifenlos)", file: "/fonts/arial.ttf", visualCompensation: 0.95 },
];

export interface SlateSvgOptions {
  songUrl: string;
  title: string;
  recipient: string;
  sender?: string;
  includeSender?: boolean;
  widthMm?: number;            // Physisches Plattenmaß Breite (70 bis 300 mm, Standard: 100)
  heightMm?: number;           // Physisches Plattenmaß Höhe (70 bis 300 mm, Standard: 100)
  effectiveWidthMm?: number;   // Effektiver Gravurbereich Breite (Standard: 80)
  effectiveHeightMm?: number;  // Effektiver Gravurbereich Höhe (Standard: 80)
  fontId?: SlateFontId;
  fontScale?: number;          // 0.75 bis 1.25 (Standard: 1.0)
  showOuterFrame?: boolean;    // 4 Eck-Referenzpunkte für exaktes Maß & (0,0)-Nullpunkt
  showSoundwaves?: boolean;    // Abwärtskompatibel erhalten
  forExport?: boolean;         // true = zugeschnitten auf effektiven Bereich (z. B. 80x80 mm)
  cornerDotColor?: string;     // "#FF0000" für Vorschau/SVG, "#000000" für LaserGRBL-PNG
}

const fontCache = new Map<string, opentype.Font>();
const capRatioCache = new Map<opentype.Font, number>();

async function loadFontFromUrl(url: string): Promise<opentype.Font> {
  const cached = fontCache.get(url);
  if (cached) return cached;

  const response = await fetch(url);
  if (!response.ok) {
    if (url !== "/fonts/arial.ttf") {
      return loadFontFromUrl("/fonts/arial.ttf");
    }
    throw new Error(`Schriftdatei ${url} konnte nicht geladen werden.`);
  }

  const buffer = await response.arrayBuffer();
  const parsed = opentype.parse(buffer);

  // Nicht unterstützte OpenType-Regeln (lookupType 6 in Playfair Display) neutralisieren
  const gsub = (
    parsed as unknown as {
      tables?: {
        gsub?: {
          lookups?: Array<{
            lookupType?: number;
            lookupFlag?: number;
            subtables?: unknown[];
          }>;
        };
      };
    }
  ).tables?.gsub;

  if (gsub && Array.isArray(gsub.lookups)) {
    gsub.lookups = gsub.lookups.map((lookup) =>
      lookup && lookup.lookupType === 6
        ? { lookupType: 1, lookupFlag: 0, subtables: [] }
        : lookup
    );
  }

  fontCache.set(url, parsed);
  return parsed;
}

/**
 * Ermittelt das exakte Verhältnis von Großbuchstaben-Höhe ("H") zur em-Schriftgröße
 */
function getFontCapRatio(font: opentype.Font): number {
  const cached = capRatioCache.get(font);
  if (cached) return cached;

  const hPath = font.getPath("H", 0, 0, 1000);
  const bbox = hPath.getBoundingBox();
  const measured = Math.abs(bbox.y1);

  let ratio = 0.7;
  if (measured > 200 && measured < 950) {
    ratio = measured / 1000;
  } else {
    const os2Cap = (font.tables as { os2?: { sCapHeight?: number } })?.os2?.sCapHeight;
    if (os2Cap && font.unitsPerEm) {
      ratio = os2Cap / font.unitsPerEm;
    }
  }

  capRatioCache.set(font, ratio);
  return ratio;
}

/**
 * Erzeugt einen zentrierten Vektor-Textpfad anhand der gewünschten Großbuchstaben-Höhe in mm
 */
function buildCenteredTextByCapHeight(
  font: opentype.Font,
  text: string,
  centerX: number,
  baselineY: number,
  targetCapHeightMm: number,
  maxWidthMm: number,
  letterSpacingMm = 0
): { svg: string; width: number; actualCapHeight: number } {
  const cleanText = text.trim();
  if (!cleanText) return { svg: "", width: 0, actualCapHeight: 0 };

  const capRatio = getFontCapRatio(font);
  let effectiveEmSize = targetCapHeightMm / capRatio;
  let effectiveSpacing = letterSpacingMm;

  const measureWidth = (emSize: number, spacing: number) => {
    const baseW = font.getAdvanceWidth(cleanText, emSize);
    const extraW = Math.max(0, cleanText.length - 1) * spacing;
    return baseW + extraW;
  };

  let width = measureWidth(effectiveEmSize, effectiveSpacing);

  if (width > maxWidthMm && width > 0) {
    const ratio = maxWidthMm / width;
    effectiveEmSize *= ratio;
    effectiveSpacing *= ratio;
    width = measureWidth(effectiveEmSize, effectiveSpacing);
  }

  const actualCapHeight = effectiveEmSize * capRatio;
  const startX = centerX - width / 2;

  if (effectiveSpacing <= 0.001) {
    const path = font.getPath(cleanText, startX, baselineY, effectiveEmSize);
    return { svg: path.toSVG(3), width, actualCapHeight };
  }

  let cursorX = startX;
  const glyphs = font.stringToGlyphs(cleanText);
  const scale = effectiveEmSize / font.unitsPerEm;
  const paths: string[] = [];

  for (let i = 0; i < glyphs.length; i++) {
    const glyph = glyphs[i];
    const gPath = glyph.getPath(cursorX, baselineY, effectiveEmSize);
    const svgStr = gPath.toSVG(3);
    if (svgStr && !svgStr.includes('d=""')) {
      paths.push(svgStr);
    }
    const adv = (glyph.advanceWidth || 0) * scale;
    const kern =
      i < glyphs.length - 1
        ? font.getKerningValue(glyph, glyphs[i + 1]) * scale
        : 0;
    cursorX += adv + kern + effectiveSpacing;
  }

  return { svg: paths.join("\n      "), width, actualCapHeight };
}

/**
 * Erzeugt den geschwungenen Schnörkel-Doppelrahmen bündig bis zur Außenkante (0..effW / 0..effH)
 */
function buildOrnamentalBorderSvg(widthMm: number, heightMm: number, s: number): string {
  const f = (n: number) => Number(n.toFixed(3));
  const m1 = 1.85 * s;
  const m2 = 3.2 * s;
  const span = 14.8 * s;

  const cornerUnit = `
    <path d="M 14.8 1.85 L 7.2 1.85 C 3.2 1.85, 1.85 3.2, 1.85 7.2 L 1.85 14.8" fill="none" stroke="#000000" stroke-width="${f(0.46 * s)}" stroke-linecap="round" />
    <path d="M 14.8 3.2 L 10.0 3.2 C 7.3 3.2, 6.0 1.55, 7.55 0.52 C 8.85 0.14, 10.1 1.08, 8.75 2.2 C 7.05 3.55, 4.9 4.85, 3.55 7.1 C 2.45 8.7, 1.08 10.1, 0.52 8.75 C 1.55 7.3, 3.2 8.55, 3.2 10.0 L 3.2 14.8" fill="none" stroke="#000000" stroke-width="${f(0.3 * s)}" stroke-linecap="round" />
    <path d="M 6.15 6.15 C 4.05 4.05, 1.55 3.75, 1.08 2.35 C 0.6 1.15, 2.12 0.36, 3.16 1.4 C 4.12 2.36, 4.05 4.05, 6.15 6.15" fill="none" stroke="#000000" stroke-width="${f(0.28 * s)}" stroke-linecap="round" />
  `;

  return `
    <!-- Gerade Doppelrahmen-Segmente -->
    <line x1="${f(span)}" y1="${f(m1)}" x2="${f(widthMm - span)}" y2="${f(m1)}" stroke="#000000" stroke-width="${f(0.46 * s)}" />
    <line x1="${f(span)}" y1="${f(m2)}" x2="${f(widthMm - span)}" y2="${f(m2)}" stroke="#000000" stroke-width="${f(0.28 * s)}" />

    <line x1="${f(span)}" y1="${f(heightMm - m1)}" x2="${f(widthMm - span)}" y2="${f(heightMm - m1)}" stroke="#000000" stroke-width="${f(0.46 * s)}" />
    <line x1="${f(span)}" y1="${f(heightMm - m2)}" x2="${f(widthMm - span)}" y2="${f(heightMm - m2)}" stroke="#000000" stroke-width="${f(0.28 * s)}" />

    <line x1="${f(m1)}" y1="${f(span)}" x2="${f(m1)}" y2="${f(heightMm - span)}" stroke="#000000" stroke-width="${f(0.46 * s)}" />
    <line x1="${f(m2)}" y1="${f(span)}" x2="${f(m2)}" y2="${f(heightMm - span)}" stroke="#000000" stroke-width="${f(0.28 * s)}" />

    <line x1="${f(widthMm - m1)}" y1="${f(span)}" x2="${f(widthMm - m1)}" y2="${f(heightMm - span)}" stroke="#000000" stroke-width="${f(0.46 * s)}" />
    <line x1="${f(widthMm - m2)}" y1="${f(span)}" x2="${f(widthMm - m2)}" y2="${f(heightMm - span)}" stroke="#000000" stroke-width="${f(0.28 * s)}" />

    <!-- 4 Schnörkel-Ecken -->
    <g transform="translate(0, 0) scale(${f(s)})">${cornerUnit}</g>
    <g transform="translate(${f(widthMm)}, 0) scale(${f(-s)}, ${f(s)})">${cornerUnit}</g>
    <g transform="translate(0, ${f(heightMm)}) scale(${f(s)}, ${f(-s)})">${cornerUnit}</g>
    <g transform="translate(${f(widthMm)}, ${f(heightMm)}) scale(${f(-s)}, ${f(-s)})">${cornerUnit}</g>
  `;
}

/**
 * Erzeugt die seitlichen Schwünge links und rechts neben dem Empfängernamen
 */
function buildNameSwashesSvg(
  centerX: number,
  swashY: number,
  nameWidth: number,
  widthMm: number,
  s: number
): string {
  const f = (n: number) => Number(n.toFixed(3));
  const innerOffset = nameWidth / 2 + 2.2 * s;
  const outerMargin = 6.2 * s;
  const leftStart = centerX - innerOffset;
  const leftEnd = outerMargin;
  const rightStart = centerX + innerOffset;
  const rightEnd = widthMm - outerMargin;

  if (leftStart - leftEnd < 4 * s) return "";

  const leftMid = (leftStart + leftEnd) / 2;
  const rightMid = (rightStart + rightEnd) / 2;
  const amp = 0.75 * s;

  return `
    <path d="M ${f(leftStart)} ${f(swashY)} Q ${f(leftMid)} ${f(swashY - amp)}, ${f(leftEnd)} ${f(swashY + amp * 0.45)}" fill="none" stroke="#000000" stroke-width="${f(0.32 * s)}" stroke-linecap="round" />
    <path d="M ${f(rightStart)} ${f(swashY)} Q ${f(rightMid)} ${f(swashY - amp)}, ${f(rightEnd)} ${f(swashY + amp * 0.45)}" fill="none" stroke="#000000" stroke-width="${f(0.32 * s)}" stroke-linecap="round" />
  `;
}

/**
 * Erzeugt das mittige Musiknoten- & Ranken-Ornament (4,6 mm Höhe bei 80x80 mm)
 */
function buildMusicOrnamentSvg(centerX: number, centerY: number, s: number): string {
  const f = (n: number) => Number(n.toFixed(3));
  const scale = s * 0.92;
  return `
    <g transform="translate(${f(centerX)}, ${f(centerY)}) scale(${f(scale)})">
      <path d="M -8.5 0.5 C -11.5 0.5, -13.5 -1.6, -16.0 -0.7 C -18.0 0.0, -17.5 2.2, -15.6 2.0 C -14.2 1.8, -14.4 0.3, -15.5 0.4" fill="none" stroke="#000000" stroke-width="0.38" stroke-linecap="round" />
      <path d="M 8.5 0.5 C 11.5 0.5, 13.5 -1.6, 16.0 -0.7 C 18.0 0.0, 17.5 2.2, 15.6 2.0 C 14.2 1.8, 14.4 0.3, 15.5 0.4" fill="none" stroke="#000000" stroke-width="0.38" stroke-linecap="round" />

      <ellipse cx="-5.2" cy="1.6" rx="1.1" ry="0.78" transform="rotate(-22 -5.2 1.6)" fill="#000000" />
      <path d="M -4.2 1.4 L -4.2 -2.2 C -3.0 -1.9, -2.5 -1.0, -3.1 -0.2" fill="none" stroke="#000000" stroke-width="0.4" stroke-linecap="round" />

      <ellipse cx="-1.2" cy="1.9" rx="1.1" ry="0.78" transform="rotate(-22 -1.2 1.9)" fill="#000000" />
      <ellipse cx="2.1" cy="1.3" rx="1.1" ry="0.78" transform="rotate(-22 2.1 1.3)" fill="#000000" />
      <path d="M -0.2 1.7 L -0.2 -2.0 L 3.1 -2.5 L 3.1 1.1" fill="none" stroke="#000000" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round" />
      <line x1="-0.2" y1="-1.1" x2="3.1" y2="-1.6" stroke="#000000" stroke-width="0.45" />

      <ellipse cx="5.2" cy="1.6" rx="1.1" ry="0.78" transform="rotate(-22 5.2 1.6)" fill="#000000" />
      <path d="M 6.2 1.4 L 6.2 -2.2 C 7.4 -1.9, 7.9 -1.0, 7.3 -0.2" fill="none" stroke="#000000" stroke-width="0.4" stroke-linecap="round" />
    </g>
  `;
}

/**
 * Erzeugt einen invertierten QR-Code als einzelnen Vektor-Pfad (fill-rule="evenodd").
 */
function buildInvertedQrPath(
  url: string,
  xMm: number,
  yMm: number,
  totalSizeMm: number,
  quietZoneModules = 3
): string {
  const qr = QRCode.create(url || "https://mikrobi-musik.de", { errorCorrectionLevel: "Q" });
  const moduleCount = qr.modules.size;
  const data = qr.modules.data;

  const totalModules = moduleCount + quietZoneModules * 2;
  const moduleSizeMm = totalSizeMm / totalModules;
  const f = (n: number) => Number(n.toFixed(3));

  const subPaths: string[] = [];

  subPaths.push(
    `M ${f(xMm)} ${f(yMm)} h ${f(totalSizeMm)} v ${f(totalSizeMm)} h ${f(-totalSizeMm)} Z`
  );

  for (let row = 0; row < moduleCount; row++) {
    let col = 0;
    while (col < moduleCount) {
      const isDark = data[row * moduleCount + col] === 1;
      if (isDark) {
        let runLength = 1;
        while (
          col + runLength < moduleCount &&
          data[row * moduleCount + (col + runLength)] === 1
        ) {
          runLength++;
        }

        const modX = xMm + (col + quietZoneModules) * moduleSizeMm;
        const modY = yMm + (row + quietZoneModules) * moduleSizeMm;
        const modW = runLength * moduleSizeMm;
        const modH = moduleSizeMm;

        subPaths.push(
          `M ${f(modX)} ${f(modY)} h ${f(modW)} v ${f(modH)} h ${f(-modW)} Z`
        );
        col += runLength;
      } else {
        col++;
      }
    }
  }

  return subPaths.join(" ");
}

export async function generateSlateSvg(options: SlateSvgOptions): Promise<string> {
  const plateW = Math.min(300, Math.max(70, Number(options.widthMm) || 100));
  const plateH = Math.min(300, Math.max(70, Number(options.heightMm) || 100));

  const rawEffW = Number(options.effectiveWidthMm) || Math.max(50, plateW - 20);
  const rawEffH = Number(options.effectiveHeightMm) || Math.max(50, plateH - 20);
  const effW = Math.min(plateW, Math.max(50, rawEffW));
  const effH = Math.min(plateH, Math.max(50, rawEffH));

  const forExport = Boolean(options.forExport);
  const canvasW = forExport ? effW : plateW;
  const canvasH = forExport ? effH : plateH;
  const offsetX = forExport ? 0 : (plateW - effW) / 2;
  const offsetY = forExport ? 0 : (plateH - effH) / 2;

  const minEffDim = Math.min(effW, effH);
  const s = minEffDim / 80;
  const sy = effH / 80;

  const fontOption =
    SLATE_FONTS.find((f) => f.id === options.fontId) || SLATE_FONTS[0];
  const fontScale = options.fontScale ?? 1.0;
  const includeSender = Boolean(options.includeSender && options.sender?.trim());
  const showOuterFrame = options.showOuterFrame ?? true;
  const dotColor = options.cornerDotColor || "#FF0000";

  const [scriptFont, playfairRegular] = await Promise.all([
    loadFontFromUrl(fontOption.file),
    loadFontFromUrl("/fonts/PlayfairDisplay-Regular.ttf"),
  ]);

  const f = (n: number) => Number(n.toFixed(3));
  const centerX = effW / 2;
  const maxTextWidth = effW - 11 * s;

  // Vertikale Positionierung ohne Violinschlüssel (zugunsten größerer, luftigerer Schriften)
  // m2 liegt oben bei 3,20 mm und unten bei 76,80 mm
  const headerBaselineY = 9.8 * sy;       // 3,8 mm Abstand unter m2 (3,20 + 3,80 + 2,80)
  const recipientBaselineY = 21.5 * sy;   // 4,2 mm Abstand unter Header (9,80 + 4,20 + 7,50)
  const notesCenterY = 27.4 * sy;         // 3,6 mm Abstand unter Empfänger (21,50 + 3,60 + 2,30)
  const titleBaselineY = 38.9 * sy;       // 4,0 mm Abstand unter Noten (29,70 + 4,00 + 5,20)

  // 1. Obere Zeile: Großbuchstaben 2,8 mm
  const headerResult = buildCenteredTextByCapHeight(
    playfairRegular,
    "EIN PERSÖNLICHER SONG FÜR",
    centerX,
    headerBaselineY,
    2.8 * s,
    maxTextWidth,
    0.34 * s
  );

  // 2. Empfängername: Großbuchstaben 7,5 mm
  const rawRecipient = options.recipient.trim() || "Anna & Lukas";
  const cleanRecipient = rawRecipient.replace(/^für\s+/i, "").trim();
  const recipientResult = buildCenteredTextByCapHeight(
    scriptFont,
    cleanRecipient,
    centerX,
    recipientBaselineY,
    7.5 * s * fontOption.visualCompensation * fontScale,
    maxTextWidth * 0.78
  );

  const nameSwashesSvg = buildNameSwashesSvg(
    centerX,
    recipientBaselineY - recipientResult.actualCapHeight * 0.36,
    recipientResult.width,
    effW,
    s
  );

  // 3. Musiknoten-Ornament (4,6 mm hoch)
  const musicOrnamentSvg = buildMusicOrnamentSvg(centerX, notesCenterY, s);

  // 4. Songtitel: Großbuchstaben 5,2 mm
  const rawTitle = options.title.trim() || "Ein Lied des Lächelns";
  const quotedTitle =
    rawTitle.startsWith("„") || rawTitle.startsWith('"')
      ? rawTitle
      : `„${rawTitle}“`;
  const titleResult = buildCenteredTextByCapHeight(
    playfairRegular,
    quotedTitle,
    centerX,
    titleBaselineY,
    5.2 * s * fontScale,
    maxTextWidth
  );

  // 5. Invertierter QR-Code & untere Zeile (Großbuchstaben 4,6 mm)
  const qrSizeMm = includeSender ? 22.0 * s : 27.5 * s;
  const qrX = centerX - qrSizeMm / 2;
  const qrY = includeSender ? 43.3 * sy : 44.1 * sy;

  const invertedQrPath = buildInvertedQrPath(
    options.songUrl,
    qrX,
    qrY,
    qrSizeMm,
    3
  );

  const senderBaselineY = qrY + qrSizeMm + (3.2 + 4.6) * sy;
  const senderResult = includeSender
    ? buildCenteredTextByCapHeight(
        scriptFont,
        options.sender!.trim(),
        centerX,
        senderBaselineY,
        4.6 * s * fontOption.visualCompensation * fontScale,
        maxTextWidth
      )
    : { svg: "", width: 0, actualCapHeight: 0 };

  const dotSize = 0.3;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${f(canvasW)}mm" height="${f(canvasH)}mm" viewBox="0 0 ${f(canvasW)} ${f(canvasH)}">
  ${
    !forExport && (offsetX > 0.1 || offsetY > 0.1)
      ? `<!-- Äußere Plattenkante (${f(plateW)}x${f(plateH)} mm) nur zur visuellen Kontrolle in der Vorschau -->
  <rect x="0.15" y="0.15" width="${f(plateW - 0.3)}" height="${f(plateH - 0.3)}" fill="none" stroke="#888888" stroke-width="0.2" stroke-dasharray="1.5 1.5" />`
      : ""
  }

  <g transform="translate(${f(offsetX)}, ${f(offsetY)})">
    ${
      showOuterFrame
        ? `<!-- 4 Eck-Referenzpunkte für den effektiven Gravurbereich (${f(effW)}x${f(effH)} mm) -->
    <g id="eck-referenzpunkte" fill="${dotColor}" stroke="none">
      <rect x="0" y="0" width="${dotSize}" height="${dotSize}" />
      <rect x="${f(effW - dotSize)}" y="0" width="${dotSize}" height="${dotSize}" />
      <rect x="0" y="${f(effH - dotSize)}" width="${dotSize}" height="${dotSize}" />
      <rect x="${f(effW - dotSize)}" y="${f(effH - dotSize)}" width="${dotSize}" height="${dotSize}" />
    </g>`
        : ""
    }

    <!-- Gravur-Ebene (Schwarz = Laser AN -> wird auf Naturschiefer hellgrau/weiß) -->
    <g id="gravur-inhalt">
      <!-- Schnörkel-Doppelrahmen -->
      <g id="ornament-rahmen">
        ${buildOrnamentalBorderSvg(effW, effH, s)}
      </g>

      <!-- Obere Überschrift & Empfängername in Kalligrafie -->
      <g id="text-header-und-empfaenger" fill="#000000" stroke="none">
        ${headerResult.svg}
        ${recipientResult.svg}
        ${senderResult.svg}
      </g>

      <!-- Seitliche Schwünge & Musiknoten -->
      <g id="ornamente">
        ${nameSwashesSvg}
        ${musicOrnamentSvg}
      </g>

      <!-- Songtitel in fetter Serifenschrift -->
      <g id="text-songtitel" fill="#000000" stroke="#000000" stroke-width="${f(0.18 * s)}" stroke-linejoin="round">
        ${titleResult.svg}
      </g>

      <!-- Invertierter QR-Code (Quiet Zone + Hintergrund = Laser AN, Daten-Module = ausgestanzt) -->
      <path id="qr-code-invertiert" fill="#000000" fill-rule="evenodd" d="${invertedQrPath}" />
    </g>
  </g>

  <!-- LaserGRBL-Config:
  Method=Line-by-Line
  Direction=0
  Resolution=10
  Speed=2000
  S-Min=0
  S-Max=1000
  -->
</svg>`;
}

export async function generateCoasterSvg(options: {
  songUrl: string;
  title: string;
  recipient: string;
}): Promise<string> {
  return generateSlateSvg({
    ...options,
    includeSender: false,
    widthMm: 100,
    heightMm: 100,
    effectiveWidthMm: 80,
    effectiveHeightMm: 80,
    fontId: "alex-brush",
    forExport: true,
  });
}

// CRC32-Berechnung für den PNG-pHYs-Header (exakte Millimeter-Größe in LaserGRBL)
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function injectPngDpi(pngBuffer: ArrayBuffer, pixelsPerMm: number): Blob {
  const src = new Uint8Array(pngBuffer);
  const ppm = Math.round(pixelsPerMm * 1000);

  const chunk = new Uint8Array(21);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, 9, false);
  chunk.set([0x70, 0x48, 0x59, 0x73], 4); // "pHYs"
  view.setUint32(8, ppm, false);
  view.setUint32(12, ppm, false);
  chunk[16] = 1; // Einheit: Meter
  view.setUint32(17, crc32(chunk.subarray(4, 17)), false);

  const out = new Uint8Array(src.length + chunk.length);
  out.set(src.subarray(0, 33), 0);
  out.set(chunk, 33);
  out.set(src.subarray(33), 33 + chunk.length);

  return new Blob([out], { type: "image/png" });
}

/**
 * Rendert den effektiven Gravurbereich (z. B. 80x80 mm) als hochauflösendes PNG (20 px/mm)
 * inklusive schwarzer Eck-Ankerpunkte, damit LaserGRBL nichts wegschneidet und exakt 80,0 x 80,0 mm übernimmt.
 */
export async function generateSlateLaserPng(
  options: SlateSvgOptions,
  pixelsPerMm = 20
): Promise<Blob> {
  const plateW = Math.min(300, Math.max(70, Number(options.widthMm) || 100));
  const plateH = Math.min(300, Math.max(70, Number(options.heightMm) || 100));
  const effW = Math.min(plateW, Math.max(50, Number(options.effectiveWidthMm) || 80));
  const effH = Math.min(plateH, Math.max(50, Number(options.effectiveHeightMm) || 80));

  const svgString = await generateSlateSvg({
    ...options,
    widthMm: plateW,
    heightMm: plateH,
    effectiveWidthMm: effW,
    effectiveHeightMm: effH,
    showOuterFrame: options.showOuterFrame ?? true,
    forExport: true,
    cornerDotColor: "#000000",
  });

  const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("SVG konnte nicht in PNG gerendert werden."));
      image.src = url;
    });

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(effW * pixelsPerMm);
    canvas.height = Math.round(effH * pixelsPerMm);

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas-Kontext nicht verfügbar.");

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const rawPngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("PNG-Erzeugung fehlgeschlagen."));
      }, "image/png");
    });

    const buffer = await rawPngBlob.arrayBuffer();
    return injectPngDpi(buffer, pixelsPerMm);
  } finally {
    URL.revokeObjectURL(url);
  }
}