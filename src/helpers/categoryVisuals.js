const CATEGORY_IMAGE_RULES = [
  {
    keywords: ["tea", "coffee", "chai", "espresso", "latte", "cappuccino", "brew"],
    image: "/images/categories/tea-coffee.jpg",
    artworkVariant: "tea-coffee",
    iconName: "coffee",
    accent: "#b45309",
    groupId: "beverages",
  },
  {
    keywords: ["mocktail", "beverage", "drink", "mojito", "juice", "shake", "soda", "cooler"],
    image: "/images/categories/mocktails.jpg",
    artworkVariant: "mocktails",
    iconName: "cup-soda",
    accent: "#0d9488",
    groupId: "beverages",
  },
  {
    keywords: ["momo", "dumpling", "dim sum"],
    image: "/images/categories/momo.jpg",
    artworkVariant: "momo",
    iconName: "flame",
    accent: "#dc2626",
    groupId: "starters-bowls",
  },
  {
    keywords: ["chowmein", "noodle", "hakka", "ramen", "stir fry"],
    image: "/images/categories/noodles.jpg",
    artworkVariant: "noodles",
    iconName: "utensils",
    accent: "#ea580c",
    groupId: "global-classics",
  },
  {
    keywords: ["soup", "broth"],
    image: "/images/categories/soup.jpg",
    artworkVariant: "soup",
    iconName: "soup",
    accent: "#d97706",
    groupId: "starters-bowls",
  },
  {
    keywords: ["snack", "starter", "pakora", "appetizer", "kebab", "tikka", "fries", "chaat"],
    image: "/images/categories/starters.jpg",
    artworkVariant: "starters",
    iconName: "flame",
    accent: "#c2410c",
    groupId: "starters-bowls",
  },
  {
    keywords: ["pasta", "italian", "spaghetti", "penne", "alfredo", "arrabbiata"],
    image: "/images/categories/pasta.jpg",
    artworkVariant: "pasta",
    iconName: "utensils-crossed",
    accent: "#ca8a04",
    groupId: "global-classics",
  },
  {
    keywords: ["pizza", "flatbread"],
    image: "/images/categories/pizza.jpg",
    artworkVariant: "pizza",
    iconName: "pizza",
    accent: "#e11d48",
    groupId: "global-classics",
  },
  {
    keywords: ["rice", "biryani", "pulao"],
    image: "/images/categories/rice-biryani.jpg",
    artworkVariant: "rice-biryani",
    iconName: "cooking-pot",
    accent: "#b45309",
    groupId: "mains-breads",
  },
  {
    keywords: ["tarka", "tadka", "dal", "lentil"],
    image: "/images/categories/tarka.jpg",
    artworkVariant: "tarka",
    iconName: "cooking-pot",
    accent: "#d97706",
    groupId: "mains-breads",
  },
  {
    keywords: ["roti", "naan", "bread", "paratha", "kulcha"],
    image: "/images/categories/roti-naan.jpg",
    artworkVariant: "roti-naan",
    iconName: "wheat",
    accent: "#a16207",
    groupId: "mains-breads",
  },
  {
    keywords: ["paneer", "mushroom", "veg main", "vegetarian"],
    image: "/images/categories/paneer-veg.jpg",
    artworkVariant: "paneer-veg",
    iconName: "leaf",
    accent: "#15803d",
    groupId: "mains-breads",
  },
  {
    keywords: [
      "chicken",
      "mutton",
      "lamb",
      "fish",
      "prawn",
      "meat",
      "main course",
      "curry",
      "dinner",
    ],
    image: "/images/categories/chicken-mutton.jpg",
    artworkVariant: "chicken-mutton",
    iconName: "chef-hat",
    accent: "#b91c1c",
    groupId: "mains-breads",
  },
  {
    keywords: ["dessert", "sweet", "cake", "ice cream", "gulab", "pastry", "mithai"],
    image: "/images/categories/desserts.jpg",
    artworkVariant: "desserts",
    iconName: "cake-slice",
    accent: "#be185d",
    groupId: "desserts",
  },
  {
    keywords: ["breakfast", "brunch", "morning", "toast"],
    image: "/images/categories/breakfast.jpg",
    artworkVariant: "breakfast",
    iconName: "croissant",
    accent: "#d97706",
    groupId: "starters-bowls",
  },
];

export const SUPER_GROUPS = [
  {
    id: "beverages",
    title: "Sips & Refreshments",
    subtitle: "Hot brews, masala chai & chilled mocktails",
  },
  {
    id: "starters-bowls",
    title: "Starters, Momos & Soups",
    subtitle: "Steamed dumplings, crispy bites & warm bowls",
  },
  {
    id: "global-classics",
    title: "Noodles, Pasta & Pizza",
    subtitle: "Wok-tossed noodles, creamy pastas & oven-baked pizzas",
  },
  {
    id: "mains-breads",
    title: "Mains, Rice & Breads",
    subtitle: "Rich curries, aromatic rice & freshly baked naans",
  },
  {
    id: "desserts",
    title: "Sweet Finishes",
    subtitle: "Traditional desserts & sweet treats",
  },
  {
    id: "other",
    title: "Kitchen Selections",
    subtitle: "More freshly prepared favorites",
  },
];

const DEFAULT_VISUAL = {
  image: "/images/categories/default-platter.jpg",
  artworkVariant: "default",
  iconName: "utensils-crossed",
  accent: "#047857",
  groupId: "other",
};

/**
 * Resolve visual metadata (HD category photo or editorial artwork, icon key, accent color,
 * and super-group) from an arbitrary category name.
 */
export function getCategoryVisual(categoryName = "") {
  const normalized = categoryName.toLowerCase();
  for (const rule of CATEGORY_IMAGE_RULES) {
    if (rule.keywords.some((keyword) => normalized.includes(keyword))) {
      return {
        image: rule.image,
        artworkVariant: rule.artworkVariant,
        iconName: rule.iconName,
        accent: rule.accent,
        groupId: rule.groupId,
      };
    }
  }
  return DEFAULT_VISUAL;
}

/**
 * Group a flat category list into culinary super-sections while preserving relative order.
 */
export function groupCategoriesBySuperSection(categories = []) {
  const buckets = new Map();

  for (const group of SUPER_GROUPS) {
    buckets.set(group.id, { ...group, categories: [] });
  }

  for (const category of categories) {
    const visual = getCategoryVisual(category.name);
    const target = buckets.get(visual.groupId) || buckets.get("other");
    target.categories.push({ ...category, visual });
  }

  return Array.from(buckets.values()).filter((group) => group.categories.length > 0);
}

/**
 * Compute starting price, availability counts, and sample item names for a category card.
 */
export function summarizeCategory(category) {
  const items = category?.items || [];
  let minPrice = null;
  let availableCount = 0;

  for (const item of items) {
    if (item.is_available_today !== false) {
      availableCount += 1;
    }
    const numeric = Number(item.price);
    if (!Number.isNaN(numeric) && (minPrice === null || numeric < minPrice)) {
      minPrice = numeric;
    }
  }

  const previewNames = items
    .slice(0, 3)
    .map((item) => item.name)
    .join(" · ");

  return {
    totalCount: items.length,
    availableCount,
    minPrice,
    previewNames,
  };
}
