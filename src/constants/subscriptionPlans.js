import { formatCompactPrice } from "@/helpers/formatCurrency";

export const SUBSCRIPTION_CONTACT = {
  email: "dhrubarajroy123@gmail.com",
  phoneE164: "+917384862824",
  phoneDisplay: "+91 7384862824",
  whatsappNumber: "917384862824",
};

export const MONTHLY_PRICE = 499;
export const YEARLY_PRICE = 4999;
export const ANNUAL_AT_MONTHLY_RATE = MONTHLY_PRICE * 12;
export const YEARLY_SAVINGS = ANNUAL_AT_MONTHLY_RATE - YEARLY_PRICE;
export const YEARLY_DISCOUNT_PERCENT =
  Math.round((YEARLY_SAVINGS / ANNUAL_AT_MONTHLY_RATE) * 1000) / 10;
export const YEARLY_EFFECTIVE_MONTHLY = Math.round(YEARLY_PRICE / 12);

export const PLAN_FEATURES = [
  "Live daily dish availability board for staff",
  "Instant scannable QR menus for every table",
  "Unlimited menu categories & chef specials",
  "Fast mobile menu with dietary & search filters",
];

export const SUBSCRIPTION_PLANS = [
  {
    id: "monthly",
    name: "Monthly Plan",
    badge: "Flexible",
    price: MONTHLY_PRICE,
    cadence: "/ month",
    subtext: "Billed monthly, cancel anytime",
    summaryLabel: `Monthly Plan (${formatCompactPrice(MONTHLY_PRICE)}/month)`,
  },
  {
    id: "yearly",
    name: "Yearly Plan",
    badge: `Save ${formatCompactPrice(YEARLY_SAVINGS)} (${YEARLY_DISCOUNT_PERCENT}% off)`,
    highlighted: true,
    price: YEARLY_PRICE,
    originalPrice: ANNUAL_AT_MONTHLY_RATE,
    cadence: "/ year",
    subtext: `Only ${formatCompactPrice(YEARLY_EFFECTIVE_MONTHLY)}/month billed annually`,
    summaryLabel: `Yearly Plan (${formatCompactPrice(YEARLY_PRICE)}/year — Save ${formatCompactPrice(YEARLY_SAVINGS)}, ${YEARLY_DISCOUNT_PERCENT}% off)`,
  },
];

export function getSubscriptionPlan(planId) {
  return SUBSCRIPTION_PLANS.find((plan) => plan.id === planId) || null;
}

export function buildSubscriptionInquiryMessage(plan) {
  if (!plan) {
    return "Hi! I'd like to register my restaurant staff on Smart Menu. Please help me get started.";
  }

  return `Hi! I'd like to register my restaurant staff on Smart Menu with the ${plan.summaryLabel}. Please help me get started.`;
}
