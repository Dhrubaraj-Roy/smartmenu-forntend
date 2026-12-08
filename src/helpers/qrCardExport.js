function escapeXml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

/**
 * Composes a self-contained, print-ready vector SVG of the entire Live Menu QR card
 * by embedding the serialized QR code SVG inside the branded card layout.
 */
export function buildQrCardSvg({
  qrSvgElement,
  restaurantName = "",
  tableLabel = "",
  displayUrl = "",
}) {
  if (!qrSvgElement) {
    return "";
  }

  const trimmedTable = tableLabel.trim();
  const trimmedUrl = displayUrl.trim();
  const innerViewBox = qrSvgElement.getAttribute("viewBox") || "0 0 29 29";
  const innerMarkup = qrSvgElement.innerHTML || "";

  const width = 384;
  const cardX = 8;
  const cardY = 8;
  const cardW = 368;
  const tableOffset = trimmedTable ? 34 : 0;
  const frameTop = 166 + tableOffset;
  const ctaY = frameTop + 292;
  const urlOffset = trimmedUrl ? 22 : 0;
  const cardHeight = ctaY + urlOffset + 22 - cardY;
  const totalHeight = cardHeight + 16;

  const trimmedName = restaurantName.trim() || "Live Menu";
  const nameFontSize = trimmedName.length > 26 ? 13 : 15;

  const tableBlock = trimmedTable
    ? `<rect x="112" y="154" width="160" height="24" rx="12" fill="#f4f4f5" stroke="#e4e4e7" stroke-width="1" />
  <text x="192" y="170" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" font-weight="700" fill="#18181b">${escapeXml(trimmedTable)}</text>`
    : "";

  const urlBlock = trimmedUrl
    ? `<text x="192" y="${ctaY + 22}" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="10.5" fill="#71717a">${escapeXml(trimmedUrl)}</text>`
    : "";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${totalHeight}" viewBox="0 0 ${width} ${totalHeight}" fill="none">
  <defs>
    <linearGradient id="sm-card-accent" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#059669" />
      <stop offset="64%" stop-color="#10b981" />
      <stop offset="100%" stop-color="#d97706" />
    </linearGradient>
    <clipPath id="sm-card-clip">
      <rect x="${cardX}" y="${cardY}" width="${cardW}" height="${cardHeight}" rx="22" />
    </clipPath>
  </defs>

  <rect x="${cardX}" y="${cardY}" width="${cardW}" height="${cardHeight}" rx="22" fill="#ffffff" stroke="#e7e5e4" stroke-width="1.5" />
  <rect x="${cardX}" y="${cardY}" width="${cardW}" height="7" fill="url(#sm-card-accent)" clip-path="url(#sm-card-clip)" />

  <text x="192" y="48" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="14" font-weight="500" fill="#52525b">Scan the QR code for</text>
  <text x="192" y="76" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="23" font-weight="800" letter-spacing="0.5" fill="#18181b">OUR LIVE MENU</text>
  <rect x="166" y="88" width="52" height="3.5" rx="2" fill="url(#sm-card-accent)" />

  <rect x="30" y="106" width="324" height="38" rx="19" fill="#047857" />
  <circle cx="52" cy="125" r="7" fill="#a7f3d0" fill-opacity="0.28" />
  <circle cx="52" cy="125" r="3.5" fill="#a7f3d0" />
  <text x="198" y="130" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="${nameFontSize}" font-weight="700" fill="#ffffff">${escapeXml(trimmedName)}</text>

  ${tableBlock}

  <rect x="74" y="${frameTop + 11}" width="236" height="236" rx="16" fill="#ffffff" stroke="#f4f4f5" stroke-width="1.5" />
  <path d="M64 ${frameTop + 26} V${frameTop + 14} A14 14 0 0 1 78 ${frameTop} H90" stroke="#059669" stroke-width="3.2" stroke-linecap="round" />
  <path d="M294 ${frameTop} H306 A14 14 0 0 1 320 ${frameTop + 14} V${frameTop + 26}" stroke="#059669" stroke-width="3.2" stroke-linecap="round" />
  <path d="M64 ${frameTop + 232} V${frameTop + 244} A14 14 0 0 0 78 ${frameTop + 258} H90" stroke="#059669" stroke-width="3.2" stroke-linecap="round" />
  <path d="M294 ${frameTop + 258} H306 A14 14 0 0 0 320 ${frameTop + 244} V${frameTop + 232}" stroke="#059669" stroke-width="3.2" stroke-linecap="round" />

  <svg x="88" y="${frameTop + 25}" width="208" height="208" viewBox="${escapeXml(innerViewBox)}">
    ${innerMarkup}
  </svg>

  <g transform="translate(99, ${ctaY - 12})" stroke="#52525b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="M12.5 3.5h-9a1.5 1.5 0 0 0-1.5 1.5v7a1.5 1.5 0 0 0 1.5 1.5h9a1.5 1.5 0 0 0 1.5-1.5V5a1.5 1.5 0 0 0-1.5-1.5Z" />
    <path d="M5.5 3.5 6.5 2h3l1 1.5" />
    <circle cx="8" cy="8.25" r="2.1" />
  </g>
  <text x="205" y="${ctaY}" text-anchor="middle" font-family="Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="500" fill="#52525b">Point your camera to view</text>
  ${urlBlock}
</svg>
`;
}
