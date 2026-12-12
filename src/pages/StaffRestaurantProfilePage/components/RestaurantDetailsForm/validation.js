export const MAX_DESCRIPTION_LENGTH = 500;
export const MAX_DESCRIPTION_LINES = 5;
export const MAX_BANNER_ALT_LENGTH = 200;

const CURRENCY_CODE_RE = /^[A-Z]{3}$/;

export function normalizeDescription(value) {
  return String(value ?? "")
    .replace(/\r\n?/g, "\n")
    .trim();
}

export function getDescriptionLineCount(normalizedDescription) {
  if (!normalizedDescription) {
    return 0;
  }
  return normalizedDescription.split("\n").length;
}

export function validateDescription(value) {
  const normalized = normalizeDescription(value);
  if (!normalized) {
    return "";
  }
  if (normalized.length > MAX_DESCRIPTION_LENGTH) {
    return `Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`;
  }
  if (getDescriptionLineCount(normalized) > MAX_DESCRIPTION_LINES) {
    return `Description can have at most ${MAX_DESCRIPTION_LINES} lines.`;
  }
  return "";
}

export function validateBannerAlt(value) {
  const normalized = String(value ?? "").trim();
  if (normalized.length > MAX_BANNER_ALT_LENGTH) {
    return `Banner alt text must be ${MAX_BANNER_ALT_LENGTH} characters or fewer.`;
  }
  return "";
}

export function validateCurrency(value) {
  const normalized = String(value ?? "")
    .trim()
    .toUpperCase();
  if (!CURRENCY_CODE_RE.test(normalized)) {
    return "Currency must be a 3-letter ISO code (for example: INR, USD, EUR).";
  }
  return "";
}

export function validateRestaurantDetails({ description, currency, bannerAlt }) {
  const errors = {};

  const descriptionError = validateDescription(description);
  if (descriptionError) {
    errors.description = descriptionError;
  }

  const currencyError = validateCurrency(currency);
  if (currencyError) {
    errors.currency = currencyError;
  }

  const bannerAltError = validateBannerAlt(bannerAlt);
  if (bannerAltError) {
    errors.banner_alt = bannerAltError;
  }

  return errors;
}
