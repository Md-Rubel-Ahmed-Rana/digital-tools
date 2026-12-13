import {
  PDFDocument,
  PDFImage,
  StandardFonts,
  degrees,
  rgb,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";
import { BRAND } from "@/apps/shared/brand";
import type {
  GeneratedPdfResult,
  ImagePageItem,
  PageSizePreset,
  PdfExportSettings,
} from "./types";

const PAGE_DIMENSIONS: Record<Exclude<PageSizePreset, "fit">, [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
  legal: [612, 1008],
};

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image for PDF rendering."));
    img.src = src;
  });
}

async function renderNormalizedImageBytes(
  item: ImagePageItem
): Promise<{ bytes: Uint8Array; format: "png" | "jpg"; width: number; height: number }> {
  const img = await loadImageElement(item.previewUrl);
  const srcW = img.naturalWidth || item.width || 1200;
  const srcH = img.naturalHeight || item.height || 900;

  // Cap ultra-huge dimensions slightly while preserving high print quality
  const maxDim = 2600;
  const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
  const drawW = Math.max(1, Math.round(srcW * scale));
  const drawH = Math.max(1, Math.round(srcH * scale));

  const rotated = item.rotation === 90 || item.rotation === 270;
  const canvasW = rotated ? drawH : drawW;
  const canvasH = rotated ? drawW : drawH;

  const canvas = document.createElement("canvas");
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Unable to initialize 2D canvas context.");
  }

  // Paint crisp white canvas background so transparent PNGs/SVGs print cleanly on PDF
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvasW, canvasH);

  ctx.save();
  ctx.translate(canvasW / 2, canvasH / 2);
  ctx.rotate((item.rotation * Math.PI) / 180);
  ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  const isPngLike =
    item.file.type === "image/png" ||
    item.file.type === "image/svg+xml" ||
    item.file.type === "image/webp";

  const mime = isPngLike ? "image/png" : "image/jpeg";
  const quality = isPngLike ? undefined : 0.92;

  const blob: Blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Canvas export failed."))),
      mime,
      quality
    );
  });

  const arrayBuffer = await blob.arrayBuffer();
  return {
    bytes: new Uint8Array(arrayBuffer),
    format: isPngLike ? "png" : "jpg",
    width: canvasW,
    height: canvasH,
  };
}

async function fetchPublicImageBytes(path: string): Promise<Uint8Array | null> {
  try {
    const res = await fetch(path);
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    return new Uint8Array(buf);
  } catch {
    return null;
  }
}

function canEncodeWinAnsi(font: PDFFont, text: string): boolean {
  try {
    font.encodeText(text);
    return true;
  } catch {
    return false;
  }
}

async function renderUnicodeTextAsPng(
  text: string,
  maxWidthPt: number,
  fontSizePt: number,
  colorHex: string,
  bold = true
): Promise<{ bytes: Uint8Array; widthPt: number; heightPt: number }> {
  const dpr = 3;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas unavailable for text rendering.");
  }
  const fontSpec = `${bold ? "700" : "500"} ${fontSizePt * dpr}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.font = fontSpec;
  const measured = ctx.measureText(text).width;
  const targetW = Math.min(maxWidthPt * dpr, Math.max(40 * dpr, measured + 16 * dpr));
  const targetH = Math.ceil(fontSizePt * 1.65 * dpr);

  canvas.width = Math.ceil(targetW);
  canvas.height = targetH;

  ctx.font = fontSpec;
  ctx.fillStyle = colorHex;
  ctx.textBaseline = "middle";
  ctx.fillText(text, 2 * dpr, targetH / 2, targetW - 4 * dpr);

  const blob: Blob = await new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Text PNG failed"))), "image/png");
  });
  return {
    bytes: new Uint8Array(await blob.arrayBuffer()),
    widthPt: targetW / dpr,
    heightPt: targetH / dpr,
  };
}

function truncateTextToWidth(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number
): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "Untitled Page";
  if (font.widthOfTextAtSize(clean, fontSize) <= maxWidth) return clean;
  let truncated = clean;
  while (
    truncated.length > 1 &&
    font.widthOfTextAtSize(`${truncated}...`, fontSize) > maxWidth
  ) {
    truncated = truncated.slice(0, -1);
  }
  return `${truncated}...`;
}

function drawOwnershipWatermark(
  page: PDFPage,
  pageW: number,
  pageH: number,
  contentBottom: number,
  contentTop: number,
  fontBold: PDFFont,
  fontRegular: PDFFont,
  logoImage: PDFImage | null,
  settings: PdfExportSettings
) {
  // Enforce a genuine minimum visibility so ownership for Digital Tools is always clear
  const opacity = Math.min(0.45, Math.max(0.1, settings.watermarkOpacity));
  const wmColor = rgb(0.08, 0.34, 0.68);
  const wmSecondary = rgb(0.04, 0.56, 0.72);
  const cleanUrl = BRAND.displayUrl;
  const midY = (contentBottom + contentTop) / 2;
  const midX = pageW / 2;

  if (settings.watermarkStyle === "diagonal-tiled") {
    const stepX = 210;
    const stepY = 165;
    for (let y = contentBottom + 35; y < contentTop - 20; y += stepY) {
      for (let x = 40; x < pageW - 20; x += stepX) {
        page.drawText(BRAND.watermarkText, {
          x,
          y,
          size: 18,
          font: fontBold,
          color: wmColor,
          opacity,
          rotate: degrees(32),
        });
        page.drawText(cleanUrl, {
          x: x + 12,
          y: y - 16,
          size: 9.5,
          font: fontRegular,
          color: wmSecondary,
          opacity: opacity * 0.9,
          rotate: degrees(32),
        });
      }
    }
    if (logoImage) {
      const emblemSize = 54;
      page.drawImage(logoImage, {
        x: midX - emblemSize / 2,
        y: midY - emblemSize / 2,
        width: emblemSize,
        height: emblemSize,
        opacity: opacity * 0.55,
      });
    }
  } else if (settings.watermarkStyle === "center-emblem") {
    if (logoImage) {
      const emblemSize = Math.min(130, pageW * 0.24);
      page.drawImage(logoImage, {
        x: midX - emblemSize / 2,
        y: midY - emblemSize / 2 + 18,
        width: emblemSize,
        height: emblemSize,
        opacity: opacity * 0.7,
      });
    }
    const label = BRAND.watermarkText;
    const labelW = fontBold.widthOfTextAtSize(label, 34);
    page.drawText(label, {
      x: midX - labelW / 2 + 14,
      y: midY - 46,
      size: 34,
      font: fontBold,
      color: wmColor,
      opacity,
      rotate: degrees(24),
    });
    const sub = `${BRAND.slogan}  |  ${cleanUrl}`;
    const subW = fontRegular.widthOfTextAtSize(sub, 11);
    page.drawText(sub, {
      x: midX - subW / 2 + 6,
      y: midY - 68,
      size: 11,
      font: fontRegular,
      color: wmSecondary,
      opacity: opacity * 0.95,
      rotate: degrees(24),
    });
  } else {
    // dual-stamp
    const mainLabel = `${BRAND.watermarkText}  •  ${cleanUrl}`;
    const mainW = fontBold.widthOfTextAtSize(mainLabel, 22);
    page.drawText(mainLabel, {
      x: midX - mainW / 2 + 10,
      y: midY - 12,
      size: 22,
      font: fontBold,
      color: wmColor,
      opacity,
      rotate: degrees(28),
    });
    if (logoImage) {
      page.drawImage(logoImage, {
        x: pageW - 76,
        y: contentBottom + 14,
        width: 34,
        height: 34,
        opacity: Math.min(0.65, opacity + 0.15),
      });
    }
    page.drawText(`Verified Owner: ${BRAND.name}`, {
      x: 34,
      y: contentTop - 22,
      size: 9,
      font: fontBold,
      color: wmColor,
      opacity: Math.min(0.55, opacity + 0.15),
    });
  }
}

export async function generateBrandedPdf(
  items: ImagePageItem[],
  settings: PdfExportSettings
): Promise<GeneratedPdfResult> {
  if (items.length === 0) {
    throw new Error("Add at least one image to generate a PDF.");
  }

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(settings.outputFileName.replace(/\.pdf$/i, "") || "Digital Tools Document");
  pdfDoc.setAuthor(`${BRAND.name} (${BRAND.url})`);
  pdfDoc.setCreator(`${BRAND.name} — ${BRAND.slogan}`);
  pdfDoc.setProducer(`${BRAND.name} Image to PDF Studio (${BRAND.url})`);
  pdfDoc.setSubject(`Generated with ${BRAND.name} • ${BRAND.slogan}`);

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // Embed website circular & rectangular logos
  const [circularLogoBytes, rectLogoBytes] = await Promise.all([
    fetchPublicImageBytes(BRAND.logoCircular),
    fetchPublicImageBytes(BRAND.logoRectangular),
  ]);

  const circularLogoImg = circularLogoBytes
    ? await pdfDoc.embedPng(circularLogoBytes)
    : null;
  const rectLogoImg = rectLogoBytes ? await pdfDoc.embedPng(rectLogoBytes) : null;

  const totalPages = items.length;
  const isMidnight = settings.brandTheme === "midnight";

  const headerBg = isMidnight ? rgb(0.04, 0.1, 0.19) : rgb(0.95, 0.98, 1);
  const headerPrimaryText = isMidnight ? rgb(0.98, 0.99, 1) : rgb(0.05, 0.12, 0.24);
  const headerAccentText = isMidnight ? rgb(0.18, 0.85, 0.93) : rgb(0.02, 0.52, 0.78);
  const headerSubText = isMidnight ? rgb(0.75, 0.84, 0.94) : rgb(0.32, 0.4, 0.52);
  const accentLineColor = rgb(0.05, 0.65, 0.88);
  const titleBarBg = rgb(0.96, 0.97, 0.99);
  const borderSubtle = rgb(0.84, 0.89, 0.95);

  for (let idx = 0; idx < items.length; idx++) {
    const item = items[idx];
    const normalized = await renderNormalizedImageBytes(item);
    const embeddedImg =
      normalized.format === "png"
        ? await pdfDoc.embedPng(normalized.bytes)
        : await pdfDoc.embedJpg(normalized.bytes);

    const headerH = 54;
    const titleBarH = 34;
    const footerH = 34;
    const margin = Math.max(14, Math.min(48, settings.marginPt));
    const innerPad = 6;
    const imgAspect = normalized.width / Math.max(1, normalized.height);

    let pageW: number;
    let pageH: number;

    if (settings.pageSize === "fit") {
      // Uniform A4-equivalent page width so all pages align cleanly while fitting image height
      pageW = 595.28;
      const availW = Math.max(80, pageW - margin * 2);
      const boxW = Math.max(40, availW - innerPad * 2);
      const imgBoxH = Math.min(1400, Math.max(120, boxW / imgAspect));
      pageH = headerH + titleBarH + footerH + margin * 1.3 + innerPad * 2 + imgBoxH;
    } else {
      const [baseW, baseH] = PAGE_DIMENSIONS[settings.pageSize];
      // Only switch to Landscape for true widescreen images (>= 1.5:1) so 4:3/square images stay full-width in Portrait
      const shouldLandscape =
        settings.orientation === "landscape" ||
        (settings.orientation === "auto" && imgAspect >= 1.5);
      pageW = shouldLandscape ? baseH : baseW;
      pageH = shouldLandscape ? baseW : baseH;
    }

    const page = pdfDoc.addPage([pageW, pageH]);

    // 1. Clean white page background
    page.drawRectangle({
      x: 0,
      y: 0,
      width: pageW,
      height: pageH,
      color: rgb(1, 1, 1),
    });

    // 2. Top Brand Header around the page (Website Name, Slogan, Logo, URL)
    const headerY = pageH - headerH;
    page.drawRectangle({
      x: 0,
      y: headerY,
      width: pageW,
      height: headerH,
      color: headerBg,
    });
    page.drawRectangle({
      x: 0,
      y: headerY,
      width: pageW,
      height: 2,
      color: accentLineColor,
    });

    let leftCursorX = margin;
    if (circularLogoImg) {
      const logoSize = 30;
      page.drawImage(circularLogoImg, {
        x: leftCursorX,
        y: headerY + (headerH - logoSize) / 2,
        width: logoSize,
        height: logoSize,
      });
      leftCursorX += logoSize + 10;
    }

    page.drawText(BRAND.name, {
      x: leftCursorX,
      y: headerY + 29,
      size: 13.5,
      font: fontBold,
      color: headerPrimaryText,
    });

    page.drawText(BRAND.slogan, {
      x: leftCursorX,
      y: headerY + 14,
      size: 8.5,
      font: fontRegular,
      color: headerAccentText,
    });

    const pageLabel = `Page ${idx + 1} of ${totalPages}`;
    const pageLabelW = fontBold.widthOfTextAtSize(pageLabel, 9.5);
    page.drawText(pageLabel, {
      x: pageW - margin - pageLabelW,
      y: headerY + 30,
      size: 9.5,
      font: fontBold,
      color: headerPrimaryText,
    });

    const safeUrl = BRAND.url;
    const urlW = fontRegular.widthOfTextAtSize(safeUrl, 8.5);
    page.drawText(safeUrl, {
      x: pageW - margin - urlW,
      y: headerY + 15,
      size: 8.5,
      font: fontRegular,
      color: headerSubText,
    });

    // 3. Per-Page Editable Image Title Bar
    const titleBarY = headerY - titleBarH;
    page.drawRectangle({
      x: 0,
      y: titleBarY,
      width: pageW,
      height: titleBarH,
      color: titleBarBg,
    });
    page.drawLine({
      start: { x: 0, y: titleBarY },
      end: { x: pageW, y: titleBarY },
      thickness: 0.75,
      color: borderSubtle,
    });

    const badgeText = `PAGE ${idx + 1} TITLE`;
    const badgeW = fontBold.widthOfTextAtSize(badgeText, 7.5) + 12;
    page.drawRectangle({
      x: margin,
      y: titleBarY + 9,
      width: badgeW,
      height: 16,
      color: rgb(0.9, 0.95, 1),
      borderColor: rgb(0.75, 0.86, 0.98),
      borderWidth: 0.75,
    });
    page.drawText(badgeText, {
      x: margin + 6,
      y: titleBarY + 14,
      size: 7.5,
      font: fontBold,
      color: rgb(0.08, 0.36, 0.72),
    });

    const titleText = item.title.trim() || item.fileName;
    const titleStartX = margin + badgeW + 10;
    const maxTitleW = pageW - titleStartX - margin;

    if (canEncodeWinAnsi(fontBold, titleText)) {
      const fittedTitle = truncateTextToWidth(titleText, fontBold, 11.5, maxTitleW);
      page.drawText(fittedTitle, {
        x: titleStartX,
        y: titleBarY + 13,
        size: 11.5,
        font: fontBold,
        color: rgb(0.07, 0.13, 0.24),
      });
    } else {
      const pngTitle = await renderUnicodeTextAsPng(
        titleText,
        maxTitleW,
        11.5,
        "#12213d",
        true
      );
      const embeddedTitleImg = await pdfDoc.embedPng(pngTitle.bytes);
      page.drawImage(embeddedTitleImg, {
        x: titleStartX,
        y: titleBarY + (titleBarH - pngTitle.heightPt) / 2,
        width: pngTitle.widthPt,
        height: pngTitle.heightPt,
      });
    }

    // 4. Bottom Brand Footer around the page
    page.drawRectangle({
      x: 0,
      y: 0,
      width: pageW,
      height: footerH,
      color: titleBarBg,
    });
    page.drawLine({
      start: { x: 0, y: footerH },
      end: { x: pageW, y: footerH },
      thickness: 0.8,
      color: borderSubtle,
    });

    let footerLeftX = margin;
    if (rectLogoImg) {
      const rH = 18;
      const rW = (rectLogoImg.width / Math.max(1, rectLogoImg.height)) * rH;
      page.drawImage(rectLogoImg, {
        x: footerLeftX,
        y: (footerH - rH) / 2,
        width: rW,
        height: rH,
      });
      footerLeftX += rW + 8;
    }

    const footerBrandLine = `${BRAND.name} • ${BRAND.slogan} • ${safeUrl}`;
    page.drawText(footerBrandLine, {
      x: footerLeftX,
      y: 13,
      size: 7.8,
      font: fontRegular,
      color: rgb(0.32, 0.4, 0.52),
    });

    const ownershipTag = `© ${BRAND.name} | ${pageLabel}`;
    const ownershipW = fontBold.widthOfTextAtSize(ownershipTag, 7.8);
    page.drawText(ownershipTag, {
      x: pageW - margin - ownershipW,
      y: 13,
      size: 7.8,
      font: fontBold,
      color: rgb(0.12, 0.34, 0.62),
    });

    // 5. Image Viewport Area (1 image = 1 page)
    const contentBottom = footerH + margin * 0.65;
    const contentTop = titleBarY - margin * 0.65;
    const availW = Math.max(80, pageW - margin * 2);
    const availH = Math.max(80, contentTop - contentBottom);

    const boxW = Math.max(40, availW - innerPad * 2);
    const boxH = Math.max(40, availH - innerPad * 2);
    const boxAspect = boxW / Math.max(1, boxH);

    let drawImgW: number;
    let drawImgH: number;

    if (settings.imageFit === "cover") {
      // Fill box proportionally without distortion, centered
      if (imgAspect > boxAspect) {
        drawImgH = boxH;
        drawImgW = boxH * imgAspect;
      } else {
        drawImgW = boxW;
        drawImgH = boxW / imgAspect;
      }
      const clampScale = Math.min(boxW / drawImgW, boxH / drawImgH);
      if (clampScale < 1) {
        drawImgW = boxW;
        drawImgH = boxH;
      }
    } else {
      // Contain: preserve exact aspect ratio inside frame
      if (imgAspect > boxAspect) {
        drawImgW = boxW;
        drawImgH = boxW / imgAspect;
      } else {
        drawImgH = boxH;
        drawImgW = boxH * imgAspect;
      }
    }

    const imgX = margin + innerPad + (boxW - drawImgW) / 2;
    const imgY = contentBottom + innerPad + (boxH - drawImgH) / 2;

    // Subtle crisp frame fitted tightly around the image
    page.drawRectangle({
      x: imgX - innerPad,
      y: imgY - innerPad,
      width: drawImgW + innerPad * 2,
      height: drawImgH + innerPad * 2,
      borderColor: borderSubtle,
      borderWidth: 0.9,
      color: rgb(0.995, 0.997, 1),
    });

    page.drawImage(embeddedImg, {
      x: imgX,
      y: imgY,
      width: drawImgW,
      height: drawImgH,
    });

    // 6. Mandatory "Digital Tools" Ownership Watermark across each page
    drawOwnershipWatermark(
      page,
      pageW,
      pageH,
      contentBottom,
      contentTop,
      fontBold,
      fontRegular,
      circularLogoImg,
      settings
    );
  }

  const bytes = await pdfDoc.save();
  const rawName = settings.outputFileName.trim() || "digital-tools-images";
  const fileName = rawName.toLowerCase().endsWith(".pdf") ? rawName : `${rawName}.pdf`;

  return {
    bytes,
    pageCount: totalPages,
    sizeBytes: bytes.byteLength,
    fileName,
  };
}

export function triggerPdfDownload(bytes: Uint8Array, fileName: string) {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
