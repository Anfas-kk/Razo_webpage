import catalogData from './products.json';
import { assetUrl } from '../utils/assetUrl';

const resolvedProducts = catalogData.PRODUCTS.map((product) => ({
  ...product,
  ...(product.image && { image: assetUrl(product.image) }),
  ...(product.heroImage && { heroImage: assetUrl(product.heroImage) }),
  ...(product.macroImage && { macroImage: assetUrl(product.macroImage) }),
  ...(product.gallery && { gallery: product.gallery.map(assetUrl) }),
}));

export const {
  BRAND_INFO,
  CATEGORIES,
  BRAND_PROMISES
} = catalogData;

export const PRODUCTS = resolvedProducts;

export default {
  ...catalogData,
  PRODUCTS: resolvedProducts,
};
