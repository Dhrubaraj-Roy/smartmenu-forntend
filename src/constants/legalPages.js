import {
  FREE_PRICE,
  MONTHLY_PRICE,
  NFC_TAG_PRICE,
  SUBSCRIPTION_CONTACT,
  YEARLY_PRICE,
} from "@/constants/subscriptionPlans";
import { formatCompactPrice } from "@/helpers/formatCurrency";
import { FREE_CATEGORY_LIMIT, FREE_DISH_LIMIT } from "@/helpers/restaurant";

export const LEGAL_EFFECTIVE_DATE = "December 28, 2026";

export const LEGAL_NAV_LINKS = [
  { key: "about", to: "/about", label: "About Us" },
  { key: "terms", to: "/terms", label: "Terms & Conditions" },
  { key: "privacy", to: "/privacy", label: "Privacy Policy" },
  {
    key: "refund",
    to: "/refund-policy",
    label: "Refund & Cancellation Policy",
    shortLabel: "Refund Policy",
  },
];

export const LEGAL_PAGES = {
  about: {
    eyebrow: "About Us",
    title: "About Smart Menu",
    summary: `${SUBSCRIPTION_CONTACT.businessName} is a digital restaurant menu, live kitchen availability board, and table QR ordering software service (SaaS) built and operated in India by ${SUBSCRIPTION_CONTACT.operatorName}.`,
    sections: [
      {
        heading: "What Smart Menu Does",
        paragraphs: [
          "Smart Menu helps restaurants, cafes, cloud kitchens, and dining venues replace static printed or PDF menus with fast, mobile-friendly live web menus. Staff can update dish availability in real time from any phone or tablet so guests only see dishes that are actually available right now.",
          "Venues can also enable per-table QR ordering with instant kitchen sound alerts, one-tap order acceptance or rejection, and combined simple-sum per-table billing.",
        ],
      },
      {
        heading: "Plans & Transparent Pricing",
        bullets: [
          `Free Plan (${formatCompactPrice(FREE_PRICE)}): Up to ${FREE_CATEGORY_LIMIT} categories and ${FREE_DISH_LIMIT} dishes, live daily availability board, and table QR menus.`,
          `Monthly Pro Plan (${formatCompactPrice(MONTHLY_PRICE)}/month) & Yearly Pro Plan (${formatCompactPrice(YEARLY_PRICE)}/year): Includes a 30-day free Pro trial, unlimited categories and dishes, custom restaurant logo & banners, and white-label menus without attribution tags.`,
          `Optional NFC Table Tags (${formatCompactPrice(NFC_TAG_PRICE)}/tag): Pre-programmed physical tap-to-open NFC discs sold separately upon request as a one-time hardware add-on.`,
        ],
      },
      {
        heading: "Who Operates Smart Menu",
        paragraphs: [
          `${SUBSCRIPTION_CONTACT.businessName} is independently built, maintained, and supported by ${SUBSCRIPTION_CONTACT.operatorName} as a software service for hospitality businesses across India and globally.`,
        ],
      },
    ],
  },

  terms: {
    eyebrow: "Legal",
    title: "Terms & Conditions",
    summary:
      "These Terms & Conditions govern your access to and use of the Smart Menu website, staff portal, QR/NFC menu services, and subscription plans.",
    sections: [
      {
        heading: "1. Acceptance of Terms",
        paragraphs: [
          `By accessing Smart Menu, creating a restaurant staff account, or purchasing a subscription plan or add-on from ${SUBSCRIPTION_CONTACT.businessName} (operated by ${SUBSCRIPTION_CONTACT.operatorName}), you agree to be bound by these Terms & Conditions and our Privacy and Refund Policies.`,
        ],
      },
      {
        heading: "2. Service Description",
        paragraphs: [
          "Smart Menu provides cloud-hosted software tools enabling restaurants to publish digital QR/NFC menus, toggle live dish availability, and manage table QR orders and per-table kitchen bills. Smart Menu is a software provider and is not responsible for food preparation, food safety, allergen accuracy, or restaurant order fulfillment.",
        ],
      },
      {
        heading: "3. Accounts & Restaurant Responsibility",
        bullets: [
          "You are responsible for keeping your staff login credentials confidential and for all menu items, prices, descriptions, and images published under your restaurant account.",
          "You must ensure that all menu content, branding assets, and tax or billing practices used in your venue comply with applicable local laws.",
          "We may suspend accounts used for spam, unlawful content, or abuse of the platform.",
        ],
      },
      {
        heading: "4. Subscriptions, Trial & Payments",
        bullets: [
          `Free Plan (${formatCompactPrice(FREE_PRICE)}) includes up to ${FREE_CATEGORY_LIMIT} categories and ${FREE_DISH_LIMIT} dishes.`,
          `Paid Pro Plans (${formatCompactPrice(MONTHLY_PRICE)}/month or ${formatCompactPrice(YEARLY_PRICE)}/year) include a 30-day free trial for eligible new restaurants and unlock unlimited menu items and custom branding.`,
          "All software subscription prices are displayed in Indian Rupees (INR) unless otherwise stated. Payments are processed securely through authorized payment gateway partners (such as Razorpay) via UPI, cards, or netbanking.",
          "If a paid Pro plan expires without renewal, the restaurant automatically falls back to Free Plan limits without deleting stored menu data.",
        ],
      },
      {
        heading: "5. Optional NFC Table Tag Hardware",
        paragraphs: [
          `Pre-programmed NFC table tags (${formatCompactPrice(NFC_TAG_PRICE)} per tag) are optional physical add-ons ordered separately via direct support or invoice and are subject to availability and applicable shipping terms.`,
        ],
      },
      {
        heading: "6. Limitation of Liability & Governing Law",
        paragraphs: [
          "Smart Menu is provided on an 'as is' and 'as available' basis. To the maximum extent permitted by law, Smart Menu shall not be liable for indirect, incidental, or consequential damages, including lost restaurant revenue due to internet outages or third-party service interruptions.",
          "These terms are governed by the laws of India, and any disputes shall be subject to the jurisdiction of competent courts in India.",
        ],
      },
    ],
  },

  privacy: {
    eyebrow: "Privacy",
    title: "Privacy Policy",
    summary:
      "Smart Menu respects your privacy. This policy explains what information we collect from restaurant staff and diners, how we use it, and how we protect it.",
    sections: [
      {
        heading: "1. Information We Collect",
        bullets: [
          "Restaurant & Staff Account Info: Name, email address, phone number, login credentials (stored as secure cryptographic hashes), and restaurant details (name, logo, banners, menu items, and prices).",
          "Table Ordering Data: Dishes ordered, table numbers, optional diner notes, and order status updates needed to deliver table orders to the restaurant kitchen.",
          "Privacy-Safe Analytics & Security Logs: Aggregated daily QR/menu visit counts and hashed IP-based anti-spam cooldown checks to prevent fake table order flooding.",
        ],
      },
      {
        heading: "2. How We Use Information",
        bullets: [
          "To operate your restaurant's live menu, staff portal, and table ordering queue.",
          "To communicate onboarding updates, technical support, billing receipts, and subscription renewal reminders.",
          "To protect the platform against abuse, spam orders, and unauthorized access.",
        ],
      },
      {
        heading: "3. Payment Information Security",
        paragraphs: [
          "All online subscription payments are handled through PCI-DSS compliant payment partners (such as Razorpay). Smart Menu does not store your full credit/debit card numbers, CVV, bank passwords, or UPI PINs on our servers.",
        ],
      },
      {
        heading: "4. Data Sharing & Storage",
        paragraphs: [
          "We never sell or rent your personal or restaurant data to third-party advertisers. Data is only shared with essential infrastructure providers (such as cloud hosting, media storage, and payment processors) strictly required to run Smart Menu.",
        ],
      },
      {
        heading: "5. Your Rights & Data Deletion",
        paragraphs: [
          `You may update your restaurant profile anytime from the Staff Portal, or email ${SUBSCRIPTION_CONTACT.email} to request access, correction, or deletion of your account and restaurant data.`,
        ],
      },
    ],
  },

  refund: {
    eyebrow: "Billing Policy",
    title: "Refund & Cancellation Policy",
    summary:
      "This policy outlines how subscription cancellations and refund requests work for Smart Menu plans and optional NFC table tags.",
    sections: [
      {
        heading: "1. Free Plan & 30-Day Free Pro Trial",
        paragraphs: [
          `New restaurants can start on the Free Plan (${formatCompactPrice(FREE_PRICE)} forever) or a 30-day free Pro Plan trial without upfront payment. You can stop using the service or remain on the Free Plan at any time with zero cancellation charges.`,
        ],
      },
      {
        heading: "2. Subscription Cancellations",
        bullets: [
          `You may cancel or choose not to renew your Monthly Pro Plan (${formatCompactPrice(MONTHLY_PRICE)}/month) or Yearly Pro Plan (${formatCompactPrice(YEARLY_PRICE)}/year) at any time before your next billing period.`,
          "When you cancel, your Pro features remain active until the end of the already-paid period, after which your restaurant moves safely to the Free Plan without losing your stored dishes.",
        ],
      },
      {
        heading: "3. Refund Eligibility & Timeline",
        bullets: [
          "Duplicate or Accidental Charges: If you were charged twice or billed by mistake due to a technical error, we issue a 100% refund.",
          "7-Day Satisfaction Guarantee: For first-time Monthly or Yearly Pro purchases, if you face an unresolved technical issue that prevents normal use of Smart Menu, you may request a full refund within 7 days of payment.",
          "Processing Timeline: Once a refund request is verified and approved, refunds are processed within 5–7 business days back to your original payment method (UPI, card, or bank account), subject to your bank's standard settlement time.",
        ],
      },
      {
        heading: "4. Optional NFC Table Tags (Physical Add-On)",
        paragraphs: [
          `NFC table tags (${formatCompactPrice(NFC_TAG_PRICE)}/tag) are custom pre-programmed with your restaurant's menu link before dispatch. Therefore, NFC tag orders cannot be cancelled or refunded once programmed and shipped, except if the tags arrive physically damaged or fail to scan. For defective tags, contact us within 7 days of delivery with a short video/photo for a free replacement or full refund processed within 5–7 business days.`,
        ],
      },
      {
        heading: "5. How to Request a Cancellation or Refund",
        paragraphs: [
          `To request a cancellation or refund, email ${SUBSCRIPTION_CONTACT.email} or message us on WhatsApp at ${SUBSCRIPTION_CONTACT.phoneDisplay} with your restaurant name, registered email/phone, and payment transaction ID.`,
        ],
      },
    ],
  },
};
