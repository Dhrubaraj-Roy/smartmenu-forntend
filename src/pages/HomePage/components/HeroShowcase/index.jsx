import { BellRing, Check, QrCode, Smartphone, SmartphoneNfc, Sparkles } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useMemo, useState } from "react";

import CornerBrackets from "@/components/CornerBrackets";
import DietaryBadge from "@/components/DietaryBadge";
import LiveMenuNfcCard from "@/components/LiveMenuNfcCard";
import LiveMenuQrCard from "@/components/LiveMenuQrCard";
import NfcTagVisual from "@/components/NfcTagVisual";
import { DIETARY_TYPES } from "@/constants/dietaryTypes";
import { formatCompactPrice } from "@/helpers/formatCurrency";
import "./styles.css";

const INITIAL_DEMO_DISHES = [
  {
    id: "paneer-tikka",
    name: "Charred Paneer Tikka",
    category: "Starters",
    price: 260,
    dietaryType: DIETARY_TYPES.VEG,
    isSpecial: true,
    available: true,
  },
  {
    id: "truffle-momo",
    name: "Steamed Herb Momos",
    category: "Starters",
    price: 190,
    dietaryType: DIETARY_TYPES.VEGAN,
    isSpecial: false,
    available: true,
  },
  {
    id: "butter-chicken",
    name: "Slow-Simmered Butter Chicken",
    category: "Mains",
    price: 340,
    dietaryType: DIETARY_TYPES.NON_VEG,
    isSpecial: true,
    available: true,
  },
  {
    id: "garlic-naan",
    name: "Roasted Garlic Naan",
    category: "Breads",
    price: 75,
    dietaryType: DIETARY_TYPES.VEG,
    isSpecial: false,
    available: false,
  },
];

const DIETARY_FILTER_OPTIONS = [
  { id: "ALL", label: "All" },
  { id: DIETARY_TYPES.VEG, label: "Veg" },
  { id: DIETARY_TYPES.NON_VEG, label: "Non-Veg" },
];

const HeroShowcase = () => {
  const [activeTab, setActiveTab] = useState("customer");
  const [dietaryFilter, setDietaryFilter] = useState("ALL");
  const [dishes, setDishes] = useState(INITIAL_DEMO_DISHES);

  const availableCount = useMemo(() => dishes.filter((dish) => dish.available).length, [dishes]);

  const visibleCustomerDishes = useMemo(() => {
    if (dietaryFilter === "ALL") {
      return dishes;
    }
    return dishes.filter((dish) => dish.dietaryType === dietaryFilter);
  }, [dietaryFilter, dishes]);

  const handleToggleDish = (dishId) => {
    setDishes((prev) =>
      prev.map((dish) => (dish.id === dishId ? { ...dish, available: !dish.available } : dish))
    );
  };

  return (
    <div className="hero-showcase" aria-label="Interactive Smart Menu product preview">
      <div className="hero-showcase__chrome">
        <div className="hero-showcase__dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>

        <div className="hero-showcase__tabs" role="tablist" aria-label="Preview mode">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "customer"}
            className={`hero-showcase__tab ${
              activeTab === "customer" ? "hero-showcase__tab--active" : ""
            }`}
            onClick={() => setActiveTab("customer")}
          >
            <Smartphone size={14} aria-hidden="true" />
            <span>Customer QR Menu</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "staff"}
            className={`hero-showcase__tab ${
              activeTab === "staff" ? "hero-showcase__tab--active" : ""
            }`}
            onClick={() => setActiveTab("staff")}
          >
            <Sparkles size={14} aria-hidden="true" />
            <span>Staff Live Board</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "kitchen"}
            className={`hero-showcase__tab ${
              activeTab === "kitchen" ? "hero-showcase__tab--active" : ""
            }`}
            onClick={() => setActiveTab("kitchen")}
          >
            <BellRing size={14} aria-hidden="true" />
            <span>Kitchen &amp; Bills</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "qr"}
            className={`hero-showcase__tab ${
              activeTab === "qr" ? "hero-showcase__tab--active" : ""
            }`}
            onClick={() => setActiveTab("qr")}
          >
            <QrCode size={14} aria-hidden="true" />
            <span>Table QR Card</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "nfc"}
            className={`hero-showcase__tab ${
              activeTab === "nfc" ? "hero-showcase__tab--active" : ""
            }`}
            onClick={() => setActiveTab("nfc")}
          >
            <SmartphoneNfc size={14} aria-hidden="true" />
            <span>Table NFC Tag</span>
          </button>
        </div>

        <span className="hero-showcase__status">
          <span className="hero-showcase__status-dot" aria-hidden="true" />
          <span>
            {availableCount}/{dishes.length} live
          </span>
        </span>
      </div>

      {activeTab === "customer" ? (
        <div className="hero-showcase__body" role="tabpanel" aria-label="Customer QR menu preview">
          <div className="hero-showcase__menu-head">
            <div>
              <span className="hero-showcase__eyebrow">Table 04 · /menu/spice-garden</span>
              <h2 className="hero-showcase__restaurant">Spice Garden Kitchen</h2>
            </div>
            <div className="hero-showcase__tap-scan" aria-label="QR code and NFC tag preview">
              <div className="hero-showcase__qr-mini" aria-hidden="true">
                <CornerBrackets />
                <QRCodeSVG
                  value="https://smartmenu.app/menu/demo-restaurant?src=qr"
                  size={44}
                  bgColor="#ffffff"
                  fgColor="#111827"
                  level="M"
                />
              </div>
              <NfcTagVisual size="mini" />
            </div>
          </div>

          <div className="hero-showcase__filters" role="group" aria-label="Demo dietary filter">
            {DIETARY_FILTER_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`hero-showcase__filter-pill ${
                  dietaryFilter === option.id ? "hero-showcase__filter-pill--active" : ""
                }`}
                onClick={() => setDietaryFilter(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="hero-showcase__live-label">
            <span className="hero-showcase__live-label-title">Dishes Available Right Now</span>
            <span className="hero-showcase__live-label-sub">
              {availableCount} of {dishes.length} serving
            </span>
          </div>

          <ul className="hero-showcase__list">
            {visibleCustomerDishes.map((dish) => (
              <li
                key={dish.id}
                className={`hero-showcase__item ${
                  !dish.available ? "hero-showcase__item--sold-out" : ""
                }`}
              >
                <div className="hero-showcase__item-info">
                  <div className="hero-showcase__item-top">
                    <span className="hero-showcase__item-name">{dish.name}</span>
                    {dish.isSpecial && <span className="hero-showcase__special-tag">Special</span>}
                  </div>
                  <div className="hero-showcase__item-meta">
                    <DietaryBadge type={dish.dietaryType} />
                    <span className="hero-showcase__item-cat">{dish.category}</span>
                  </div>
                </div>

                <div className="hero-showcase__item-right">
                  <span className="hero-showcase__price">{formatCompactPrice(dish.price)}</span>
                  <span
                    className={`hero-showcase__availability ${
                      dish.available
                        ? "hero-showcase__availability--in"
                        : "hero-showcase__availability--out"
                    }`}
                  >
                    {dish.available ? "Available" : "Sold out"}
                  </span>
                </div>
              </li>
            ))}
          </ul>

          <p className="hero-showcase__hint">
            <QrCode size={13} aria-hidden="true" />
            <span>
              Switch to Staff Live Board to toggle availability and watch this list update.
            </span>
          </p>
        </div>
      ) : activeTab === "staff" ? (
        <div className="hero-showcase__body" role="tabpanel" aria-label="Staff live board preview">
          <div className="hero-showcase__menu-head">
            <div>
              <span className="hero-showcase__eyebrow">Staff Portal · Daily Availability</span>
              <h2 className="hero-showcase__restaurant">Tap any dish to toggle</h2>
            </div>
            <span className="sm-badge sm-badge--success">
              <Check size={12} aria-hidden="true" />
              <span className="hero-showcase__sync-label">Instant sync</span>
            </span>
          </div>

          <div className="hero-showcase__live-label">
            <span className="hero-showcase__live-label-title">Dishes Available Right Now</span>
            <span className="hero-showcase__live-label-sub">
              {availableCount} of {dishes.length} serving
            </span>
          </div>

          <ul className="hero-showcase__list">
            {dishes.map((dish) => (
              <li key={dish.id} className="hero-showcase__item">
                <div className="hero-showcase__item-info">
                  <span className="hero-showcase__item-name">{dish.name}</span>
                  <span className="hero-showcase__item-cat">
                    {dish.category} · {formatCompactPrice(dish.price)}
                  </span>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={dish.available}
                  aria-label={`Toggle ${dish.name} availability`}
                  className={`hero-showcase__switch ${
                    dish.available ? "hero-showcase__switch--on" : ""
                  }`}
                  onClick={() => handleToggleDish(dish.id)}
                >
                  <span className="hero-showcase__switch-thumb" />
                </button>
              </li>
            ))}
          </ul>

          <p className="hero-showcase__hint">
            <span>Changes reflect immediately on the Customer QR Menu tab.</span>
          </p>
        </div>
      ) : activeTab === "kitchen" ? (
        <div
          className="hero-showcase__body"
          role="tabpanel"
          aria-label="Kitchen and billing preview"
        >
          <div className="hero-showcase__menu-head">
            <div>
              <span className="hero-showcase__eyebrow">Staff Portal · /staff/kitchen</span>
              <h2 className="hero-showcase__restaurant">Live Kitchen Queue &amp; Table Bills</h2>
            </div>
            <span className="sm-badge sm-badge--success">
              <BellRing size={12} aria-hidden="true" />
              <span className="hero-showcase__sync-label">Sound Alerts On</span>
            </span>
          </div>

          <ul className="hero-showcase__list">
            <li className="hero-showcase__item">
              <div className="hero-showcase__item-info">
                <div className="hero-showcase__item-top">
                  <span className="hero-showcase__item-name">Table 04 · Order #12</span>
                  <span className="hero-showcase__special-tag">New Order</span>
                </div>
                <span className="hero-showcase__item-cat">
                  2× Charred Paneer Tikka, 1× Steamed Herb Momos
                </span>
              </div>
              <div className="hero-showcase__item-right">
                <span className="hero-showcase__price">{formatCompactPrice(710)}</span>
                <span className="hero-showcase__availability hero-showcase__availability--in">
                  Accept / Reject
                </span>
              </div>
            </li>
            <li className="hero-showcase__item">
              <div className="hero-showcase__item-info">
                <div className="hero-showcase__item-top">
                  <span className="hero-showcase__item-name">Table 04 · Simple-Sum Bill</span>
                </div>
                <span className="hero-showcase__item-cat">
                  2 accepted orders combined · No extra tax calculation
                </span>
              </div>
              <div className="hero-showcase__item-right">
                <span className="hero-showcase__price">{formatCompactPrice(1050)}</span>
                <span className="hero-showcase__availability hero-showcase__availability--in">
                  Mark as Paid
                </span>
              </div>
            </li>
          </ul>

          <p className="hero-showcase__hint">
            <BellRing size={13} aria-hidden="true" />
            <span>
              Accepted orders join the table&apos;s bill automatically; repeated declines pause spam
              senders for 6 hours.
            </span>
          </p>
        </div>
      ) : activeTab === "qr" ? (
        <div
          className="hero-showcase__body"
          role="tabpanel"
          aria-label="Printable table QR preview"
        >
          <LiveMenuQrCard
            restaurantName="Spice Garden Kitchen"
            qrValue="https://smartmenu.app/menu/spice-garden/table/4?src=qr"
            tableLabel="Table 04 Ordering QR"
            qrSize={152}
            compact
          />
          <p className="hero-showcase__hint">
            <QrCode size={13} aria-hidden="true" />
            <span>
              Print per-table Ordering QRs or Read-Only Menu QRs—or pair with ₹50 NFC tags.
            </span>
          </p>
        </div>
      ) : (
        <div className="hero-showcase__body" role="tabpanel" aria-label="Table NFC tag preview">
          <LiveMenuNfcCard
            restaurantName="Spice Garden Kitchen"
            displayPath="/menu/spice-garden"
            tableLabel="Table 04"
            compact
          />

          <ol className="hero-nfc-steps" aria-label="NFC tap process">
            <li>
              <strong>1. Place tag:</strong> Stick pre-programmed ₹50 NFC disc on Table 04.
            </li>
            <li>
              <strong>2. Guest taps:</strong> Phone opens your live menu URL—no camera or app.
            </li>
            <li>
              <strong>3. Live dishes:</strong> Sold-out items update automatically from kitchen.
            </li>
          </ol>

          <p className="hero-showcase__hint">
            <SmartphoneNfc size={13} aria-hidden="true" />
            <span>
              Zero batteries or scanning apps.{" "}
              <a href="#nfc" className="hero-showcase__hint-link">
                See full NFC process ↓
              </a>
            </span>
          </p>
        </div>
      )}
    </div>
  );
};

export default HeroShowcase;
