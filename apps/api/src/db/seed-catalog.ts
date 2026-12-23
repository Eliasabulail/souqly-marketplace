/* Extra demo catalog: generated listings so search, categories, flash
 * deals and pagination can be tested with a realistic catalog size.
 * Deterministic — same products on every boot. */

export interface ExtraSeedProduct {
  shopSlug: string;
  id: string;
  slug: string;
  title: string;
  description: string;
  categorySlug: string;
  priceCents: number;
  compareAtCents: number | null;
  gradient: string;
  emoji: string;
  rating: number;
  reviewsCount: number;
  soldCount: number;
  stock: number;
  isDigital: boolean;
  deliveryDays: number;
  freeShipping: boolean;
  shippingCents: number;
  personalized: boolean;
  tags: string[];
  attributes: Record<string, string>;
}

interface Template {
  name: string;
  emoji: string;
  price: [number, number];
  tags: string[];
  blurb: string;
}

interface CategoryPlan {
  categorySlug: string;
  shopSlug: string;
  count: number;
  digital: boolean;
  templates: Template[];
}

const GRADIENTS = [
  "from-violet-500 to-fuchsia-500",
  "from-sky-500 to-teal-500",
  "from-amber-500 to-orange-500",
  "from-emerald-500 to-lime-500",
  "from-rose-500 to-red-500",
  "from-indigo-500 to-blue-500",
  "from-pink-500 to-rose-400",
  "from-cyan-500 to-sky-400",
  "from-orange-500 to-amber-400",
  "from-teal-500 to-emerald-400",
];

const STYLES = [
  "Classic",
  "Modern",
  "Vintage",
  "Minimal",
  "Deluxe",
  "Everyday",
  "Premium",
  "Compact",
  "Studio",
  "Heritage",
  "Urban",
  "Cozy",
];

const PLANS: CategoryPlan[] = [
  {
    categorySlug: "personalized-gifts",
    shopSlug: "giftora-studio",
    count: 60,
    digital: true,
    templates: [
      { name: "Name Poster Print", emoji: "🖼️", price: [699, 1599], tags: ["poster", "name", "printable", "gift"], blurb: "Their name in bold lettering, print-ready PDF + PNG delivered instantly." },
      { name: "Birthday Card Set", emoji: "🎂", price: [499, 999], tags: ["birthday", "card", "printable"], blurb: "A set of printable birthday cards with your message inside each design." },
      { name: "Family Tree Print", emoji: "🌳", price: [999, 1999], tags: ["family", "tree", "keepsake", "printable"], blurb: "Your family names arranged as a keepsake tree print, ready to frame." },
      { name: "Wedding Vows Print", emoji: "💍", price: [1199, 2199], tags: ["wedding", "vows", "anniversary", "printable"], blurb: "Your vows typeset as elegant wall art with names and date." },
      { name: "Baby Birth Stats Print", emoji: "👶", price: [799, 1499], tags: ["baby", "birth", "nursery", "printable"], blurb: "Name, date, weight and length in a sweet nursery print." },
      { name: "Star Map Print", emoji: "⭐", price: [1099, 1899], tags: ["star", "map", "anniversary", "printable"], blurb: "The night sky from your special date and place, with your caption." },
      { name: "Recipe Card Set", emoji: "👩‍🍳", price: [599, 1199], tags: ["recipe", "kitchen", "printable", "gift"], blurb: "Printable recipe cards with the family name at the top." },
      { name: "Motivational Quote Print", emoji: "💪", price: [499, 1099], tags: ["quote", "office", "printable"], blurb: "A daily-reminder quote print personalized with a name or date." },
      { name: "Pet Portrait Print", emoji: "🐾", price: [1299, 2499], tags: ["pet", "dog", "cat", "portrait", "printable"], blurb: "Your pet's name under a charming illustrated portrait." },
      { name: "Graduation Print", emoji: "🎓", price: [899, 1699], tags: ["graduation", "school", "printable", "gift"], blurb: "Name, school and year in a proud graduation keepsake print." },
    ],
  },
  {
    categorySlug: "home-living",
    shopSlug: "homenest-living",
    count: 60,
    digital: false,
    templates: [
      { name: "LED Desk Lamp", emoji: "💡", price: [1499, 3999], tags: ["lamp", "light", "desk"], blurb: "Warm-to-cool adjustable light with touch dimming and USB power." },
      { name: "Ceramic Mug Set", emoji: "☕", price: [1299, 2999], tags: ["mug", "kitchen", "coffee"], blurb: "Glazed stoneware mugs that keep drinks hot and look great on open shelves." },
      { name: "Storage Basket", emoji: "🧺", price: [999, 2499], tags: ["storage", "basket", "organizer"], blurb: "Woven-look storage for blankets, toys and everyday clutter." },
      { name: "Non-Stick Pan", emoji: "🍳", price: [1899, 4599], tags: ["pan", "kitchen", "cooking"], blurb: "Even-heating non-stick pan, oven safe and easy to clean." },
      { name: "Scented Candle", emoji: "🕯️", price: [899, 2199], tags: ["candle", "home", "gift"], blurb: "Hand-poured soy candle with a long, clean burn." },
      { name: "Throw Blanket", emoji: "🛋️", price: [1999, 4999], tags: ["blanket", "sofa", "cozy"], blurb: "Soft knit throw for the sofa, bed or reading chair." },
      { name: "Kitchen Utensil Set", emoji: "🥄", price: [1199, 2799], tags: ["kitchen", "utensils", "cooking"], blurb: "Heat-resistant utensils with comfortable handles and a storage crock." },
      { name: "Wall Clock", emoji: "🕰️", price: [1599, 3499], tags: ["clock", "wall", "decor"], blurb: "Silent-sweep wall clock with easy-read numbers." },
      { name: "Plant Pot Duo", emoji: "🪴", price: [1099, 2399], tags: ["plant", "pot", "garden"], blurb: "Two matte planters with drainage and bamboo trays." },
      { name: "Bath Towel Set", emoji: "🛁", price: [1699, 3899], tags: ["towel", "bath", "cotton"], blurb: "Thick cotton towels that stay soft wash after wash." },
    ],
  },
  {
    categorySlug: "electronics-accessories",
    shopSlug: "techpocket",
    count: 60,
    digital: false,
    templates: [
      { name: "USB-C Fast Charger", emoji: "🔌", price: [999, 2499], tags: ["charger", "usb-c", "fast"], blurb: "Compact fast charger for phones, tablets and earbuds." },
      { name: "Braided Charging Cable", emoji: "🧵", price: [599, 1499], tags: ["cable", "usb-c", "charging"], blurb: "Nylon-braided cable rated for 30,000 bends." },
      { name: "Wireless Earbuds Case", emoji: "🎧", price: [799, 1899], tags: ["earbuds", "case", "audio"], blurb: "Shockproof case with carabiner and wireless-charging support." },
      { name: "Phone Stand", emoji: "📱", price: [899, 2199], tags: ["stand", "phone", "desk"], blurb: "Adjustable aluminum stand for calls, videos and recipes." },
      { name: "Bluetooth Speaker", emoji: "🔊", price: [1999, 4999], tags: ["speaker", "bluetooth", "audio"], blurb: "Room-filling sound, 12-hour battery, splash resistant." },
      { name: "Laptop Sleeve", emoji: "💻", price: [1499, 3299], tags: ["laptop", "sleeve", "bag"], blurb: "Padded sleeve with accessory pocket and water-repellent shell." },
      { name: "Wireless Mouse", emoji: "🖱️", price: [1299, 2999], tags: ["mouse", "wireless", "desk"], blurb: "Silent clicks, ergonomic shape and months of battery life." },
      { name: "Power Bank 10000mAh", emoji: "🔋", price: [1699, 3599], tags: ["powerbank", "battery", "charging"], blurb: "Pocket-size power bank with fast charging and charge indicator." },
      { name: "LED Strip Lights", emoji: "🌈", price: [1199, 2799], tags: ["led", "lights", "room"], blurb: "App-controlled color strip for desks, shelves and TVs." },
      { name: "Car Phone Holder", emoji: "🚗", price: [899, 1999], tags: ["car", "holder", "phone"], blurb: "One-hand mount that holds firm on rough roads." },
    ],
  },
  {
    categorySlug: "fashion-accessories",
    shopSlug: "stylesouq",
    count: 48,
    digital: false,
    templates: [
      { name: "Canvas Tote Bag", emoji: "👜", price: [999, 2299], tags: ["bag", "tote", "canvas"], blurb: "Heavy-duty canvas tote with inner pocket and reinforced handles." },
      { name: "Minimal Watch", emoji: "⌚", price: [2499, 5999], tags: ["watch", "minimal", "gift"], blurb: "Clean dial, genuine-look strap and everyday water resistance." },
      { name: "Polarized Sunglasses", emoji: "🕶️", price: [1299, 2999], tags: ["sunglasses", "summer"], blurb: "Polarized lenses in a light, all-day-comfort frame." },
      { name: "Leather Wallet", emoji: "👛", price: [1499, 3499], tags: ["wallet", "leather"], blurb: "Slim wallet with RFID shielding and room for cash and cards." },
      { name: "Knit Scarf", emoji: "🧣", price: [1199, 2699], tags: ["scarf", "winter"], blurb: "Soft, warm knit that pairs with everything." },
      { name: "Baseball Cap", emoji: "🧢", price: [899, 1999], tags: ["cap", "hat"], blurb: "Adjustable cotton cap with a structured crown." },
      { name: "Beaded Bracelet", emoji: "📿", price: [699, 1699], tags: ["bracelet", "jewelry"], blurb: "Hand-strung beads on a durable stretch cord." },
      { name: "Crossbody Bag", emoji: "🎒", price: [1899, 4299], tags: ["bag", "crossbody"], blurb: "Hands-free everyday bag with secure zip compartments." },
    ],
  },
  {
    categorySlug: "kids",
    shopSlug: "stylesouq",
    count: 48,
    digital: false,
    templates: [
      { name: "Plush Toy", emoji: "🧸", price: [999, 2499], tags: ["plush", "toy", "gift"], blurb: "Huggable plush with embroidered details, safe for all ages." },
      { name: "Building Block Set", emoji: "🧱", price: [1499, 3999], tags: ["blocks", "building", "learning"], blurb: "Colorful blocks that build towers, houses and imagination." },
      { name: "Kids Water Bottle", emoji: "🍶", price: [799, 1799], tags: ["bottle", "school"], blurb: "Leak-proof bottle with easy-open spout and carry loop." },
      { name: "Drawing Kit", emoji: "🎨", price: [1099, 2599], tags: ["drawing", "art", "colors"], blurb: "Markers, pencils and paper in a carry-anywhere case." },
      { name: "Puzzle 100 Pieces", emoji: "🧩", price: [899, 1999], tags: ["puzzle", "game"], blurb: "Sturdy pieces and a bright scene kids finish again and again." },
      { name: "Kids Backpack", emoji: "🎒", price: [1699, 3699], tags: ["backpack", "school"], blurb: "Light backpack with padded straps and a front snack pocket." },
      { name: "Night Light", emoji: "🌙", price: [1199, 2799], tags: ["nightlight", "sleep"], blurb: "Soft-glow night light with timer and tap controls." },
      { name: "Board Game", emoji: "🎲", price: [1399, 3299], tags: ["game", "family"], blurb: "A family game night favorite for ages 4 and up." },
    ],
  },
];

/* Small deterministic PRNG so the catalog is stable between boots. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export function buildExtraSeedProducts(): ExtraSeedProduct[] {
  const rand = rng(20261223);
  const products: ExtraSeedProduct[] = [];
  let serial = 0;

  for (const plan of PLANS) {
    for (let i = 0; i < plan.count; i++) {
      serial += 1;
      const template = plan.templates[i % plan.templates.length]!;
      const style = STYLES[Math.floor(i / plan.templates.length) % STYLES.length]!;
      const title = `${style} ${template.name}`;
      const [low, high] = template.price;
      const priceCents = Math.round((low + rand() * (high - low)) / 100) * 100 - 1;
      const onSale = rand() < 0.45;
      const compareAtCents = onSale
        ? Math.round((priceCents * (1.4 + rand() * 0.8)) / 100) * 100 - 1
        : null;
      const freeShipping = plan.digital || rand() < 0.3;

      products.push({
        shopSlug: plan.shopSlug,
        id: `p-demo-${serial}`,
        slug: `${slugify(title)}-${serial}`,
        title,
        description: template.blurb,
        categorySlug: plan.categorySlug,
        priceCents,
        compareAtCents,
        gradient: GRADIENTS[serial % GRADIENTS.length]!,
        emoji: template.emoji,
        rating: Math.round((4.2 + rand() * 0.8) * 10) / 10,
        reviewsCount: Math.floor(40 + rand() * 2400),
        soldCount: Math.floor(120 + rand() * 28000),
        stock: Math.floor(25 + rand() * 900),
        isDigital: plan.digital,
        deliveryDays: plan.digital ? 0 : 5 + Math.floor(rand() * 10),
        freeShipping,
        shippingCents: freeShipping ? 0 : [149, 199, 249, 299, 399][Math.floor(rand() * 5)]!,
        personalized: plan.digital,
        tags: template.tags,
        attributes: plan.digital
          ? { Format: "PDF + PNG", Delivery: "Instant download" }
          : { Ships: "Tracked delivery", Returns: "30 days" },
      });
    }
  }

  return products;
}
