import { useId, useState } from "react";
import {
  CakeSlice,
  ChefHat,
  Coffee,
  CookingPot,
  Croissant,
  CupSoda,
  Flame,
  Leaf,
  Pizza,
  Soup,
  Utensils,
  UtensilsCrossed,
  Wheat,
} from "lucide-react";

import "./styles.css";

const ICON_COMPONENTS = {
  coffee: Coffee,
  "cup-soda": CupSoda,
  flame: Flame,
  utensils: Utensils,
  soup: Soup,
  "utensils-crossed": UtensilsCrossed,
  pizza: Pizza,
  "cooking-pot": CookingPot,
  wheat: Wheat,
  leaf: Leaf,
  "chef-hat": ChefHat,
  "cake-slice": CakeSlice,
  croissant: Croissant,
};

export const CategoryIcon = ({ name, size = 16, className = "" }) => {
  const Icon = ICON_COMPONENTS[name] || UtensilsCrossed;
  return <Icon size={size} className={className} aria-hidden="true" />;
};

const ARTWORK_PALETTES = {
  tarka: {
    bgStart: "#422006",
    bgEnd: "#92400e",
    glow: "#f59e0b",
    bowlOuter: "#b45309",
    bowlRim: "#fbbf24",
    curryMain: "#eab308",
    curryHighlight: "#fef08a",
    garnish: "#16a34a",
    spice: "#dc2626",
  },
  "paneer-veg": {
    bgStart: "#1c1917",
    bgEnd: "#7c2d12",
    glow: "#fb923c",
    bowlOuter: "#9a3412",
    bowlRim: "#fdba74",
    curryMain: "#ea580c",
    curryHighlight: "#fed7aa",
    garnish: "#22c55e",
    spice: "#fef3c7",
  },
  "chicken-mutton": {
    bgStart: "#27100c",
    bgEnd: "#7f1d1d",
    glow: "#ef4444",
    bowlOuter: "#44403c",
    bowlRim: "#a8a29e",
    curryMain: "#b91c1c",
    curryHighlight: "#fca5a5",
    garnish: "#4ade80",
    spice: "#fde68a",
  },
  default: {
    bgStart: "#0f2922",
    bgEnd: "#064e3b",
    glow: "#10b981",
    bowlOuter: "#292524",
    bowlRim: "#d6d3d1",
    curryMain: "#059669",
    curryHighlight: "#a7f3d0",
    garnish: "#fbbf24",
    spice: "#f97316",
  },
};

const EditorialDishArtwork = ({ variant }) => {
  const uid = useId().replace(/:/g, "");
  const palette = ARTWORK_PALETTES[variant] || ARTWORK_PALETTES.default;

  return (
    <svg
      className="category-visual__svg"
      viewBox="0 0 400 250"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={palette.bgStart} />
          <stop offset="100%" stopColor={palette.bgEnd} />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="0.5" cy="0.45" r="0.55">
          <stop offset="0%" stopColor={palette.glow} stopOpacity="0.42" />
          <stop offset="100%" stopColor={palette.bgStart} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-curry`} cx="0.45" cy="0.4" r="0.6">
          <stop offset="0%" stopColor={palette.curryHighlight} stopOpacity="0.9" />
          <stop offset="45%" stopColor={palette.curryMain} />
          <stop offset="100%" stopColor={palette.bgStart} stopOpacity="0.95" />
        </radialGradient>
        <linearGradient id={`${uid}-copper`} x1="0" y1="0" x2="1" y2="0.8">
          <stop offset="0%" stopColor={palette.bowlRim} stopOpacity="0.9" />
          <stop offset="50%" stopColor={palette.bowlOuter} />
          <stop offset="100%" stopColor="#1c1917" />
        </linearGradient>
      </defs>

      <rect width="400" height="250" fill={`url(#${uid}-bg)`} />
      <rect width="400" height="250" fill={`url(#${uid}-glow)`} />

      <ellipse cx="200" cy="196" rx="126" ry="26" fill="#000000" opacity="0.38" />

      <circle cx="88" cy="158" r="24" fill="#1c1917" opacity="0.55" />
      <circle cx="88" cy="158" r="18" fill={palette.garnish} opacity="0.28" />
      <circle cx="318" cy="146" r="16" fill={palette.spice} opacity="0.22" />

      <path
        d="M110 132 C110 184, 150 202, 200 202 C250 202, 290 184, 290 132 Z"
        fill={`url(#${uid}-copper)`}
      />
      <ellipse cx="200" cy="132" rx="90" ry="28" fill={palette.bowlRim} opacity="0.92" />
      <ellipse cx="200" cy="132" rx="82" ry="23" fill={`url(#${uid}-curry)`} />

      {variant === "paneer-veg" && (
        <g>
          <rect
            x="160"
            y="122"
            width="22"
            height="15"
            rx="4"
            transform="rotate(-12 160 122)"
            fill="#fef3c7"
          />
          <rect
            x="196"
            y="118"
            width="24"
            height="16"
            rx="4"
            transform="rotate(8 196 118)"
            fill="#fde68a"
          />
          <rect
            x="225"
            y="128"
            width="20"
            height="14"
            rx="4"
            transform="rotate(-6 225 128)"
            fill="#fef3c7"
          />
          <path
            d="M168 134 Q200 144 234 128"
            fill="none"
            stroke="#fffbeb"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.85"
          />
        </g>
      )}

      {variant === "tarka" && (
        <g>
          <path
            d="M158 132 Q185 118 214 134 T248 128"
            fill="none"
            stroke="#dc2626"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.85"
          />
          <circle cx="186" cy="127" r="3" fill="#451a03" />
          <circle cx="212" cy="132" r="2.5" fill="#451a03" />
          <circle cx="226" cy="124" r="2.5" fill="#451a03" />
          <circle cx="174" cy="135" r="2" fill="#451a03" />
        </g>
      )}

      {variant === "chicken-mutton" && (
        <g>
          <ellipse cx="175" cy="129" rx="18" ry="10" fill="#7f1d1d" />
          <ellipse cx="216" cy="127" rx="20" ry="11" fill="#991b1b" />
          <ellipse cx="195" cy="136" rx="16" ry="9" fill="#7f1d1d" />
          <path
            d="M170 124 L182 119 M210 122 L224 118"
            stroke="#fde68a"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      )}

      <ellipse
        cx="196"
        cy="128"
        rx="8"
        ry="4"
        transform="rotate(-24 196 128)"
        fill={palette.garnish}
      />
      <ellipse
        cx="206"
        cy="127"
        rx="8"
        ry="4"
        transform="rotate(20 206 127)"
        fill={palette.garnish}
      />

      <path
        d="M176 98 C168 82, 188 70, 178 52"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.28"
      />
      <path
        d="M204 94 C196 76, 216 64, 206 44"
        fill="none"
        stroke="#ffffff"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.34"
      />
      <path
        d="M228 100 C222 84, 238 74, 230 56"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.24"
      />
    </svg>
  );
};

const CategoryVisual = ({
  visual,
  alt = "",
  showIconBadge = true,
  className = "",
  loading = "lazy",
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const showPhoto = Boolean(visual?.image) && !imgFailed;

  return (
    <div className={`category-visual ${className}`.trim()}>
      {showPhoto ? (
        <img
          src={visual.image}
          alt={alt}
          className="category-visual__img"
          loading={loading}
          onError={() => setImgFailed(true)}
        />
      ) : (
        <EditorialDishArtwork variant={visual?.artworkVariant || "default"} />
      )}
      <div className="category-visual__scrim" aria-hidden="true" />
      {showIconBadge && (
        <span
          className="category-visual__icon-badge"
          style={{ "--cat-accent": visual?.accent || "#047857" }}
        >
          <CategoryIcon name={visual?.iconName} size={15} />
        </span>
      )}
    </div>
  );
};

export default CategoryVisual;
