import { formatCompactPrice } from "@/helpers/formatCurrency";
import { FREE_CATEGORY_LIMIT, FREE_DISH_LIMIT } from "@/helpers/restaurant";

export const SUBSCRIPTION_CONTACT = {
  businessName: "Smart Menu",
  operatorName: "Dhrubaraj Roy",
  email: "dhrubarajroy123@gmail.com",
  phoneE164: "+917384862824",
  phoneDisplay: "+91 7384862824",
  whatsappNumber: "917384862824",
  address: "Gokulnagar, Siliguri, West Bengal, 735216, India",
};

export const FREE_PRICE = 0;
export const MONTHLY_PRICE = 499;
export const YEARLY_PRICE = 4999;
export const NFC_TAG_PRICE = 50;
export const ANNUAL_AT_MONTHLY_RATE = MONTHLY_PRICE * 12;
export const YEARLY_SAVINGS = ANNUAL_AT_MONTHLY_RATE - YEARLY_PRICE;
export const YEARLY_DISCOUNT_PERCENT =
  Math.round((YEARLY_SAVINGS / ANNUAL_AT_MONTHLY_RATE) * 1000) / 10;
export const YEARLY_EFFECTIVE_MONTHLY = Math.round(YEARLY_PRICE / 12);

const PAID_UPGRADE_FEATURES = [
  { label: "Custom background images & restaurant logo", isUpgrade: true },
  { label: 'Remove the "Made by Dhruba" branding tag', isUpgrade: true },
];

function buildPlanFeatures(isPaid) {
  return [
    { label: "Live daily dish availability board & table QR menus", included: true },
    isPaid
      ? {
          label: "Unlimited menu categories, dishes & chef specials",
          included: true,
          isUpgrade: true,
        }
      : {
          label: `Up to ${FREE_CATEGORY_LIMIT} categories & ${FREE_DISH_LIMIT} dishes`,
          included: true,
        },
    ...PAID_UPGRADE_FEATURES.map((feature) => ({
      ...feature,
      included: isPaid,
    })),
  ];
}

export const SUBSCRIPTION_PLANS = [
  {
    id: "free",
    name: "Free Plan",
    badge: "Starter",
    price: FREE_PRICE,
    cadence: "/ forever",
    subtext: `Up to ${FREE_DISH_LIMIT} dishes & ${FREE_CATEGORY_LIMIT} categories · Includes "Made by Dhruba" tag`,
    summaryLabel: `Free Plan (${formatCompactPrice(FREE_PRICE)}/forever)`,
    isPaid: false,
    features: buildPlanFeatures(false),
  },
  {
    id: "monthly",
    name: "Monthly Pro Plan",
    badge: "30-Day Free Trial",
    price: MONTHLY_PRICE,
    cadence: "/ month",
    subtext: '30-day free Pro Plan trial (includes "Made by Dhruba" tag), then billed monthly',
    summaryLabel: `Monthly Pro Plan (${formatCompactPrice(MONTHLY_PRICE)}/month · 30-day free trial)`,
    isPaid: true,
    features: buildPlanFeatures(true),
  },
  {
    id: "yearly",
    name: "Yearly Pro Plan",
    badge: `Save ${formatCompactPrice(YEARLY_SAVINGS)} (${YEARLY_DISCOUNT_PERCENT}% off)`,
    highlighted: true,
    price: YEARLY_PRICE,
    originalPrice: ANNUAL_AT_MONTHLY_RATE,
    cadence: "/ year",
    subtext: `30-day free Pro Plan trial (includes "Made by Dhruba" tag) · Only ${formatCompactPrice(YEARLY_EFFECTIVE_MONTHLY)}/month`,
    summaryLabel: `Yearly Pro Plan (${formatCompactPrice(YEARLY_PRICE)}/year · 30-day free trial — Save ${formatCompactPrice(YEARLY_SAVINGS)}, ${YEARLY_DISCOUNT_PERCENT}% off)`,
    isPaid: true,
    features: buildPlanFeatures(true),
  },
];

export const NFC_TAG_ADDON = {
  id: "nfc",
  title: "QR + NFC Table Tag Combo",
  badge: "Tap & Scan Add-On",
  price: NFC_TAG_PRICE,
  unit: "/ NFC tag",
  description:
    "Let diners tap their phone on a sleek table NFC tag or scan the QR code to open your menu instantly—no app needed. Pre-programmed for your restaurant.",
};

export function getSubscriptionPlan(planId) {
  return SUBSCRIPTION_PLANS.find((plan) => plan.id === planId) || null;
}

export function buildSubscriptionInquiryMessage(plan, { includeNfcTag = false } = {}) {
  const base = plan
    ? `Hi! I'd like to register my restaurant staff on Smart Menu with the ${plan.summaryLabel}. Please help me get started.`
    : "Hi! I'd like to register my restaurant staff on Smart Menu. Please help me get started.";

  if (!includeNfcTag) {
    return base;
  }

  return `${base} Also interested in the QR + NFC Table Tag Combo (${formatCompactPrice(NFC_TAG_PRICE)} per NFC tag).`;
}

export function buildNfcTagInquiryUrl({ restaurantName = "", slug = "" } = {}) {
  const target = restaurantName ? ` for ${restaurantName}` : "";
  const routeNote = slug ? ` (/menu/${slug})` : "";
  const message = `Hi! I'd like to order NFC Menu Tags (${formatCompactPrice(NFC_TAG_PRICE)}/tag) for my QR + NFC table combo${target}${routeNote}.`;
  return `https://wa.me/${SUBSCRIPTION_CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildSubscriptionContactLinks({ subject, message }) {
  return {
    mailtoHref: `mailto:${SUBSCRIPTION_CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`,
    whatsappHref: `https://wa.me/${SUBSCRIPTION_CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`,
    telHref: `tel:${SUBSCRIPTION_CONTACT.phoneE164}`,
  };
}

export function resolveSubscriptionBackTarget({ locationState, isAuthenticated }) {
  const from = locationState?.from;

  if (typeof from === "string") {
    if (from.startsWith("/menu/")) {
      return { to: from, label: "Back to Menu", isStaffFlow: false, isMenuFlow: true };
    }
    if (from.startsWith("/staff") && !from.startsWith("/staff/register")) {
      return { to: from, label: "Back to Staff Portal", isStaffFlow: true, isMenuFlow: false };
    }
  }

  if (isAuthenticated) {
    return { to: "/staff", label: "Back to Staff Portal", isStaffFlow: true, isMenuFlow: false };
  }

  return { to: "/", label: "Back to Home", isStaffFlow: false, isMenuFlow: false };
}
