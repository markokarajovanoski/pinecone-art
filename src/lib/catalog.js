import { getSupabase, isSupabaseConfigured } from './supabase';
import { galleryItems } from '../data/galleryData';

/**
 * A piece as the UI uses it.
 * @typedef {object} Piece
 * @property {number} id
 * @property {string} slug
 * @property {string} title
 * @property {string} description
 * @property {string} category  category slug
 * @property {number | null} price  whole currency units; null shows "Price on request"
 * @property {'available' | 'reserved' | 'sold'} status
 * @property {{ src: string, alt: string }[]} photos  the first one is the cover
 */

const PHOTO_BUCKET = 'piece-photos';

// The settings the site uses (the admin panel's Settings tab), with the values shown until
// they load or when Supabase isn't connected. fetchCatalog reads exactly these columns.
export const DEFAULT_SETTINGS = {
  currency: 'MKD',
  instagram_url: null,
  facebook_url: null,
  phone: null,
  email: null, // shown in the Contact section
  shipping_fee: null, // delivery price; null when the courier charges the buyer
  banner_text: null, // notice at the top of the home page
};

const slugify = (title) =>
  title.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Shown until Supabase is connected (see README): the pieces from data/galleryData.js.
const SAMPLE_CATALOG = {
  categories: [
    { slug: 'framed', name: 'Framed Art' },
    { slug: 'wreath', name: 'Wreaths & Shapes' },
    { slug: 'standing', name: 'Standing Pieces' },
  ],
  pieces: galleryItems.map((item) => ({
    id: item.id,
    slug: slugify(item.title),
    title: item.title,
    description: item.desc,
    category: item.category,
    price: null,
    status: 'available',
    photos: [{ src: item.src, alt: item.alt }],
  })),
  settings: DEFAULT_SETTINGS,
};

// Photos shipped with the site live under /images; uploaded ones live in Supabase Storage.
export function photoUrl(supabase, path) {
  if (/^(\/|https?:\/\/)/.test(path)) return path;
  return supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
}

function toPiece(supabase, row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    category: row.category.slug,
    price: row.price,
    status: row.status,
    photos: [...row.photos]
      .sort((a, b) => a.position - b.position)
      .map((photo) => ({ src: photoUrl(supabase, photo.path), alt: photo.alt_text || row.title })),
  };
}

export async function fetchCatalog() {
  if (!isSupabaseConfigured) return SAMPLE_CATALOG;

  const supabase = await getSupabase();
  const [categories, pieces, settings] = await Promise.all([
    supabase.from('categories').select('slug, name').order('sort_order'),
    supabase
      .from('pieces')
      .select(
        'id, slug, title, description, price, status, category:categories(slug), photos:piece_photos(path, alt_text, position)'
      )
      .neq('status', 'draft') // a logged-in admin can read drafts, but they don't belong on the site
      .order('sort_order')
      .order('id'),
    supabase.from('settings').select(Object.keys(DEFAULT_SETTINGS).join(', ')).maybeSingle(),
  ]);
  const failed = [categories, pieces, settings].find((result) => result.error);
  if (failed) throw failed.error;

  return {
    categories: categories.data,
    pieces: pieces.data.map((row) => toPiece(supabase, row)).filter((piece) => piece.photos.length > 0),
    settings: { ...DEFAULT_SETTINGS, ...settings.data },
  };
}

// Prices are saved in the shop currency (settings.currency) and shown in denars on the
// Macedonian site and in euros on the English one. The denar is pegged to the euro,
// so a fixed rate stays accurate.
const UNITS_PER_EURO = { EUR: 1, MKD: 61.5 };
const DISPLAY_CURRENCY = { mk: 'MKD', en: 'EUR' };

// "2.460 ден." — written out by hand because many browsers lack Macedonian number formats.
const formatDenars = (amount) => `${String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, '.')} ден.`;

// While false, the site shows "Цена по договор" / "Price on request" instead of any
// amount. Prices stay saved in the admin panel; set this to true to show them again.
export const SHOW_PRICES = false;

export function priceLabel(piece, currency, t, lang) {
  if (piece.status === 'sold') return t('price.sold');
  if (!SHOW_PRICES || piece.price == null) return t('price.onRequest');
  return formatPrice(piece.price, currency, lang);
}

// "Цена за достава: 150 ден." or "Бесплатна достава"; null when no delivery price is set.
// Shown even while SHOW_PRICES is false: it is the same for every order.
export function deliveryLabel(settings, t, lang) {
  const fee = settings.shipping_fee;
  if (fee == null) return null;
  if (fee === 0) return t('delivery.free');
  return t('delivery.fee', { price: formatPrice(fee, settings.currency, lang) });
}

// An amount saved in the shop currency, in the currency the visitor's language shows.
function formatPrice(price, currency, lang) {
  let amount = price;
  let shown = currency;
  const target = DISPLAY_CURRENCY[lang];
  if (target && UNITS_PER_EURO[currency] && UNITS_PER_EURO[target]) {
    amount = (price / UNITS_PER_EURO[currency]) * UNITS_PER_EURO[target];
    shown = target;
  }
  if (shown === 'MKD') return formatDenars(Math.round(amount));

  // Whole units, except small amounts such as a delivery price: 150 ден. is €2.44, not €2.
  const decimals = amount < 10 && !Number.isInteger(amount) ? 2 : 0;
  try {
    return new Intl.NumberFormat(lang === 'mk' ? 'mk-MK' : 'en-GB', {
      style: 'currency',
      currency: shown,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(amount);
  } catch {
    return `${amount.toFixed(decimals)} ${shown}`; // unknown currency code
  }
}
