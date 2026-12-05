import catalogData from './products.json';
import { assetUrl } from '../utils/assetUrl';

/**
 * Resolve raw catalog JSON paths against Vite's configured base URL.
 */
export function resolveProduct(product) {
  const gallery = Array.isArray(product.gallery) && product.gallery.length > 0
    ? product.gallery.map(assetUrl)
    : undefined;
  const resolvedMain = product.image ? assetUrl(product.image) : gallery?.[0];

  return {
    ...product,
    ...(resolvedMain && { image: resolvedMain }),
    ...(product.heroImage && { heroImage: assetUrl(product.heroImage) }),
    ...(product.macroImage && { macroImage: assetUrl(product.macroImage) }),
    ...(gallery && { gallery }),
  };
}

export function resolveCategory(category) {
  return {
    ...category,
    title: category.title || (category.name ? category.name.toUpperCase() : ''),
    ...(category.image && { image: assetUrl(category.image) }),
  };
}

export function resolveCatalog(raw = catalogData) {
  return {
    ...raw,
    CATEGORIES: (raw.CATEGORIES || []).map(resolveCategory),
    PRODUCTS: (raw.PRODUCTS || []).map(resolveProduct),
  };
}

const resolved = resolveCatalog(catalogData);

export const BRAND_INFO = resolved.BRAND_INFO;
export const CATEGORIES = resolved.CATEGORIES;
export const BRAND_PROMISES = resolved.BRAND_PROMISES;
export const PRODUCTS = resolved.PRODUCTS;

export default resolved;
