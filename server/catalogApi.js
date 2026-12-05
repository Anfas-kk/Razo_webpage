import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const SESSION_COOKIE_NAME = 'razo_admin_session';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB

const DEFAULT_ADMIN_USER = process.env.RAZO_ADMIN_USER || 'admin@razodiamonds.in';
const DEFAULT_ADMIN_PASS = process.env.RAZO_ADMIN_PASS || 'RazoAtelier@2026';

const MIME_TO_EXT = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

const EXT_TO_MIME = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
};

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function getOrCreateSecret(secretFile) {
  ensureDir(path.dirname(secretFile));
  if (fs.existsSync(secretFile)) {
    const existing = fs.readFileSync(secretFile, 'utf8').trim();
    if (existing.length >= 32) return existing;
  }
  const generated = crypto.randomBytes(32).toString('hex');
  fs.writeFileSync(secretFile, generated, 'utf8');
  return generated;
}

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPassword(password, expectedHash, salt) {
  const actual = Buffer.from(hashPassword(password, salt), 'hex');
  const expected = Buffer.from(expectedHash, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function slugify(input) {
  return String(input || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'item';
}

function parseCookies(cookieHeader = '') {
  const out = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

function signToken(payload, secret) {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token, secret) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 25 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(Object.assign(new Error('Request payload too large.'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(Object.assign(new Error('Invalid JSON payload.'), { status: 400 }));
      }
    });
    req.on('error', (err) => reject(err));
  });
}

function stripBasePrefix(urlPath) {
  const clean = (urlPath || '/').split('?')[0];
  if (clean === '/Razo_webpage' || clean === '/Razo_webpage/') return '/';
  if (clean.startsWith('/Razo_webpage/')) return clean.slice('/Razo_webpage'.length);
  return clean;
}

export function createCatalogApiMiddleware(rootDir, { base = '/Razo_webpage/' } = {}) {
  const catalogPath = path.join(rootDir, 'src', 'data', 'products.json');
  const historyPath = path.join(rootDir, 'src', 'data', 'history.json');
  const publicAssetsDir = path.join(rootDir, 'public', 'assets');
  const distAssetsDir = path.join(rootDir, 'dist', 'assets');
  const secretFile = path.join(rootDir, 'server', '.session-secret');
  const sessionSecret = getOrCreateSecret(secretFile);

  // Salted hash generated for configured admin password
  const adminSalt = crypto.createHash('sha256').update(sessionSecret + ':salt').digest('hex').slice(0, 16);
  const adminPasswordHash = hashPassword(DEFAULT_ADMIN_PASS, adminSalt);

  const readCatalog = () => {
    const raw = fs.readFileSync(catalogPath, 'utf8');
    return JSON.parse(raw);
  };

  const writeCatalog = (nextCatalog) => {
    const tmpPath = `${catalogPath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(nextCatalog, null, 2) + '\n', 'utf8');
    fs.renameSync(tmpPath, catalogPath);
  };

  const readHistory = () => {
    try {
      if (!fs.existsSync(historyPath)) return [];
      const raw = fs.readFileSync(historyPath, 'utf8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const appendHistory = (entry) => {
    const existing = readHistory();
    const record = {
      id: `hist_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      timestamp: new Date().toISOString(),
      ...entry,
    };
    const nextHistory = [record, ...existing].slice(0, 500);
    const tmpPath = `${historyPath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(nextHistory, null, 2) + '\n', 'utf8');
    fs.renameSync(tmpPath, historyPath);
    return record;
  };

  const getSession = (req) => {
    const cookies = parseCookies(req.headers.cookie || '');
    const cookieToken = cookies[SESSION_COOKIE_NAME];
    const authHeader = req.headers.authorization || '';
    const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    return verifyToken(cookieToken || bearerToken, sessionSecret);
  };

  const requireAuth = (req, res) => {
    const session = getSession(req);
    if (!session) {
      sendJson(res, 401, { error: 'Unauthorized. Please sign in as RAZO Admin.' });
      return null;
    }
    return session;
  };

  const serveUploadedPublicAsset = (reqPath, res) => {
    if (!reqPath.startsWith('/assets/products/') && !reqPath.startsWith('/assets/categories/')) {
      return false;
    }
    const rel = reqPath.replace(/^\/assets\//, '');
    const safeRel = path.normalize(rel).replace(/^(\.\.[/\\])+/, '');
    const filePath = path.join(publicAssetsDir, safeRel);
    if (!filePath.startsWith(publicAssetsDir) || !fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
      return false;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': EXT_TO_MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'public, max-age=3600',
    });
    fs.createReadStream(filePath).pipe(res);
    return true;
  };

  return async function catalogApiMiddleware(req, res, next) {
    const method = (req.method || 'GET').toUpperCase();
    const normalizedPath = stripBasePrefix(req.url || '/');

    // Serve dynamically uploaded assets from public/assets even in preview mode
    if (method === 'GET' && !normalizedPath.startsWith('/api/')) {
      if (serveUploadedPublicAsset(normalizedPath, res)) {
        return;
      }
      return next();
    }

    if (!normalizedPath.startsWith('/api/')) {
      return next();
    }

    try {
      // GET /api/catalog — public read
      if (method === 'GET' && normalizedPath === '/api/catalog') {
        const catalog = readCatalog();
        return sendJson(res, 200, catalog);
      }

      // GET /api/history — auth-protected change history log
      if (method === 'GET' && normalizedPath === '/api/history') {
        if (!requireAuth(req, res)) return;
        const history = readHistory();
        return sendJson(res, 200, { history });
      }

      // GET /api/admin/session
      if (method === 'GET' && normalizedPath === '/api/admin/session') {
        const session = getSession(req);
        if (!session) {
          return sendJson(res, 200, { authenticated: false, admin: null });
        }
        return sendJson(res, 200, {
          authenticated: true,
          admin: {
            username: session.username,
            name: session.name,
            role: session.role,
          },
        });
      }

      // POST /api/admin/login
      if (method === 'POST' && normalizedPath === '/api/admin/login') {
        const body = await readJsonBody(req, 64 * 1024);
        const username = String(body.username || '').trim().toLowerCase();
        const password = String(body.password || '');

        const expectedUser = DEFAULT_ADMIN_USER.toLowerCase();
        const isUserMatch = username === expectedUser || username === 'admin';
        const isPassMatch = verifyPassword(password, adminPasswordHash, adminSalt);

        if (!isUserMatch || !isPassMatch) {
          return sendJson(res, 401, { error: 'Invalid admin credentials. Please verify your email and password.' });
        }

        const token = signToken(
          {
            username: DEFAULT_ADMIN_USER,
            name: 'RAZO Atelier Admin',
            role: 'Atelier Administrator',
            exp: Date.now() + SESSION_TTL_MS,
          },
          sessionSecret
        );

        const maxAgeSec = Math.floor(SESSION_TTL_MS / 1000);
        const cookie = `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAgeSec}`;

        return sendJson(
          res,
          200,
          {
            authenticated: true,
            admin: {
              username: DEFAULT_ADMIN_USER,
              name: 'RAZO Atelier Admin',
              role: 'Atelier Administrator',
            },
          },
          { 'Set-Cookie': cookie }
        );
      }

      // POST /api/admin/logout
      if (method === 'POST' && normalizedPath === '/api/admin/logout') {
        const expiredCookie = `${SESSION_COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`;
        return sendJson(res, 200, { ok: true, authenticated: false }, { 'Set-Cookie': expiredCookie });
      }

      // POST /api/upload (auth required)
      if (method === 'POST' && normalizedPath === '/api/upload') {
        if (!requireAuth(req, res)) return;
        const body = await readJsonBody(req);
        const folder = body.folder === 'categories' ? 'categories' : 'products';
        const dataUrl = String(body.dataUrl || '');
        const match = dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=]+)$/i);

        if (!match) {
          return sendJson(res, 400, { error: 'Unsupported image format. Please upload PNG, JPG, WEBP, or GIF.' });
        }

        const mime = match[1].toLowerCase();
        const ext = MIME_TO_EXT[mime] || 'webp';
        const buffer = Buffer.from(match[2], 'base64');

        if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
          return sendJson(res, 400, { error: 'Image size must be between 1 byte and 15 MB.' });
        }

        const rawBaseName = path.basename(String(body.filename || 'image'), path.extname(String(body.filename || '')));
        const safeBase = slugify(rawBaseName).slice(0, 48) || 'razo-item';
        const uniqueName = `${safeBase}_${Date.now()}_${crypto.randomBytes(3).toString('hex')}.${ext}`;

        const targetDir = path.join(publicAssetsDir, folder);
        ensureDir(targetDir);
        const targetFile = path.join(targetDir, uniqueName);
        fs.writeFileSync(targetFile, buffer);

        // Mirror to dist/assets if built so preview server also serves it immediately
        if (fs.existsSync(distAssetsDir)) {
          const distTargetDir = path.join(distAssetsDir, folder);
          ensureDir(distTargetDir);
          fs.writeFileSync(path.join(distTargetDir, uniqueName), buffer);
        }

        return sendJson(res, 201, {
          ok: true,
          path: `/assets/${folder}/${uniqueName}`,
        });
      }

      // POST /api/categories (auth required)
      if (method === 'POST' && normalizedPath === '/api/categories') {
        const session = requireAuth(req, res);
        if (!session) return;
        const body = await readJsonBody(req, 1024 * 1024);
        const name = String(body.name || '').trim();
        const tagline = String(body.tagline || '').trim();
        const image = String(body.image || '').trim();

        if (!name) {
          return sendJson(res, 400, { error: 'Category name is required.' });
        }
        if (!image) {
          return sendJson(res, 400, { error: 'Category image is required.' });
        }

        const catalog = readCatalog();
        const categories = catalog.CATEGORIES || [];
        const baseSlug = slugify(name);

        const duplicate = categories.find(
          (c) => c.name.trim().toLowerCase() === name.toLowerCase() || c.id.toLowerCase() === baseSlug
        );
        if (duplicate) {
          return sendJson(res, 409, { error: `Category "${duplicate.name}" already exists.` });
        }

        const newCategory = {
          id: baseSlug,
          name,
          title: name.toUpperCase(),
          tagline: tagline || `Curated ${name} creations from the RAZO Atelier.`,
          image,
        };

        const nextCatalog = {
          ...catalog,
          CATEGORIES: [...categories, newCategory],
        };
        writeCatalog(nextCatalog);
        appendHistory({
          action: 'create',
          entityType: 'category',
          entityId: newCategory.id,
          entityName: newCategory.name,
          summary: `Added category "${newCategory.name}"`,
          details: `Slug: ${newCategory.id}`,
          adminUser: session.username,
        });

        return sendJson(res, 201, { ok: true, category: newCategory, catalog: nextCatalog });
      }

      // PUT or DELETE /api/categories/:id
      if (normalizedPath.startsWith('/api/categories/')) {
        const session = requireAuth(req, res);
        if (!session) return;
        const catId = decodeURIComponent(normalizedPath.slice('/api/categories/'.length));
        const catalog = readCatalog();
        const categories = catalog.CATEGORIES || [];
        const idx = categories.findIndex((c) => c.id === catId);

        if (idx === -1) {
          return sendJson(res, 404, { error: 'Category not found.' });
        }

        if (method === 'PUT') {
          const body = await readJsonBody(req, 1024 * 1024);
          const name = String(body.name || '').trim();
          const tagline = body.tagline !== undefined ? String(body.tagline).trim() : categories[idx].tagline;
          const image = body.image !== undefined ? String(body.image).trim() : categories[idx].image;

          if (!name) {
            return sendJson(res, 400, { error: 'Category name is required.' });
          }

          const duplicate = categories.find(
            (c, i) => i !== idx && c.name.trim().toLowerCase() === name.toLowerCase()
          );
          if (duplicate) {
            return sendJson(res, 409, { error: `Another category named "${duplicate.name}" already exists.` });
          }

          const updated = {
            ...categories[idx],
            name,
            title: name.toUpperCase(),
            tagline: tagline || categories[idx].tagline,
            image: image || categories[idx].image,
          };

          const nextCategories = [...categories];
          nextCategories[idx] = updated;
          const nextCatalog = { ...catalog, CATEGORIES: nextCategories };
          writeCatalog(nextCatalog);

          const changes = [];
          if (categories[idx].name !== updated.name) {
            changes.push(`Name: "${categories[idx].name}" → "${updated.name}"`);
          }
          if (categories[idx].tagline !== updated.tagline) {
            changes.push('Tagline updated');
          }
          if (categories[idx].image !== updated.image) {
            changes.push('Cover image updated');
          }
          appendHistory({
            action: 'update',
            entityType: 'category',
            entityId: updated.id,
            entityName: updated.name,
            summary: `Updated category "${updated.name}"`,
            details: changes.length > 0 ? changes.join(' · ') : 'Category saved',
            adminUser: session.username,
          });

          return sendJson(res, 200, { ok: true, category: updated, catalog: nextCatalog });
        }

        if (method === 'DELETE') {
          const body = await readJsonBody(req, 256 * 1024);
          const mode = body.mode || 'delete-products';
          const reassignTo = body.reassignTo ? String(body.reassignTo) : null;
          const deletedCatName = categories[idx].name;

          const productsInCat = (catalog.PRODUCTS || []).filter((p) => p.category === catId);
          let nextProducts = catalog.PRODUCTS || [];

          if (productsInCat.length > 0) {
            if (mode === 'reassign') {
              if (!reassignTo || reassignTo === catId || !categories.some((c) => c.id === reassignTo)) {
                return sendJson(res, 400, { error: 'Please select a valid target category to reassign products.' });
              }
              nextProducts = nextProducts.map((p) => (p.category === catId ? { ...p, category: reassignTo } : p));
            } else {
              nextProducts = nextProducts.filter((p) => p.category !== catId);
            }
          }

          const nextCategories = categories.filter((c) => c.id !== catId);
          const nextCatalog = {
            ...catalog,
            CATEGORIES: nextCategories,
            PRODUCTS: nextProducts,
          };
          writeCatalog(nextCatalog);

          const detailNote = productsInCat.length === 0
            ? 'Empty category removed'
            : mode === 'reassign'
              ? `Moved ${productsInCat.length} product(s) to ${categories.find((c) => c.id === reassignTo)?.name || reassignTo}`
              : `Removed ${productsInCat.length} product(s) in category`;
          appendHistory({
            action: 'delete',
            entityType: 'category',
            entityId: catId,
            entityName: deletedCatName,
            summary: `Deleted category "${deletedCatName}"`,
            details: detailNote,
            adminUser: session.username,
          });

          return sendJson(res, 200, { ok: true, catalog: nextCatalog });
        }
      }

      // POST /api/products/check-duplicate (auth required)
      if (method === 'POST' && normalizedPath === '/api/products/check-duplicate') {
        if (!requireAuth(req, res)) return;
        const body = await readJsonBody(req, 256 * 1024);
        const name = String(body.name || '').trim().toLowerCase();
        const sku = String(body.sku || '').trim().toLowerCase();
        const excludeId = body.excludeId ? String(body.excludeId) : null;

        const catalog = readCatalog();
        const products = (catalog.PRODUCTS || []).filter((p) => p.id !== excludeId);

        const exactMatches = products.filter(
          (p) =>
            (sku && String(p.sku || '').trim().toLowerCase() === sku) ||
            (name && String(p.name || '').trim().toLowerCase() === name)
        );

        const similarMatches = products.filter((p) => {
          if (exactMatches.some((m) => m.id === p.id)) return false;
          const pName = String(p.name || '').trim().toLowerCase();
          const pSku = String(p.sku || '').trim().toLowerCase();
          return (
            (name && name.length >= 3 && (pName.includes(name) || name.includes(pName))) ||
            (sku && sku.length >= 2 && (pSku.includes(sku) || sku.includes(pSku)))
          );
        });

        return sendJson(res, 200, {
          exactExists: exactMatches.length > 0,
          exactMatches,
          similarMatches: similarMatches.slice(0, 5),
        });
      }

      // POST /api/products (auth required)
      if (method === 'POST' && normalizedPath === '/api/products') {
        const session = requireAuth(req, res);
        if (!session) return;
        const body = await readJsonBody(req, 2 * 1024 * 1024);
        const name = String(body.name || '').trim();
        const sku = String(body.sku || '').trim();
        const category = String(body.category || '').trim();
        const description = String(body.description || '').trim();
        const rawGallery = Array.isArray(body.gallery) ? body.gallery.map((g) => String(g).trim()).filter(Boolean) : [];
        const gallery = [...new Set(rawGallery)];
        const requestedMain = String(body.image || '').trim();

        if (!name || !sku || !category || !description) {
          return sendJson(res, 400, { error: 'Product name, SKU, category, and description are required.' });
        }
        if (gallery.length === 0) {
          return sendJson(res, 400, { error: 'At least one product image is mandatory.' });
        }

        const catalog = readCatalog();
        const categories = catalog.CATEGORIES || [];
        if (!categories.some((c) => c.id === category)) {
          return sendJson(res, 400, { error: 'Selected category does not exist.' });
        }

        const products = catalog.PRODUCTS || [];
        const duplicate = products.find(
          (p) =>
            String(p.sku || '').trim().toLowerCase() === sku.toLowerCase() ||
            String(p.name || '').trim().toLowerCase() === name.toLowerCase()
        );
        if (duplicate) {
          return sendJson(res, 409, {
            error: `Duplicate product detected: "${duplicate.name}" (SKU: ${duplicate.sku}).`,
            duplicate,
          });
        }

        const mainImage = gallery.includes(requestedMain) ? requestedMain : gallery[0];
        let id = slugify(`${name}-${sku}`).slice(0, 64);
        while (products.some((p) => p.id === id)) {
          id = `${id}-${crypto.randomBytes(2).toString('hex')}`;
        }

        const newProduct = {
          id,
          sku,
          name,
          category,
          subtitle: String(body.subtitle || '').trim() || undefined,
          price: String(body.price || '').trim() || undefined,
          usdPrice: String(body.usdPrice || '').trim() || undefined,
          image: mainImage,
          heroImage: mainImage,
          gallery,
          description,
          specs: body.specs && typeof body.specs === 'object' ? body.specs : undefined,
          featured: Boolean(body.featured),
          tag: String(body.tag || '').trim() || undefined,
          updatedAt: new Date().toISOString(),
        };

        // Strip undefined keys for clean JSON
        Object.keys(newProduct).forEach((k) => newProduct[k] === undefined && delete newProduct[k]);

        const nextCatalog = {
          ...catalog,
          PRODUCTS: [...products, newProduct],
        };
        writeCatalog(nextCatalog);

        const catLabel = categories.find((c) => c.id === newProduct.category)?.name || newProduct.category;
        appendHistory({
          action: 'create',
          entityType: 'product',
          entityId: newProduct.id,
          entityName: newProduct.name,
          entityCode: newProduct.sku,
          summary: `Added product "${newProduct.name}"`,
          details: `SKU: ${newProduct.sku} · Category: ${catLabel} · ${gallery.length} image(s)`,
          adminUser: session.username,
        });

        return sendJson(res, 201, { ok: true, product: newProduct, catalog: nextCatalog });
      }

      // PUT or DELETE /api/products/:id
      if (normalizedPath.startsWith('/api/products/')) {
        const session = requireAuth(req, res);
        if (!session) return;
        const prodId = decodeURIComponent(normalizedPath.slice('/api/products/'.length));
        const catalog = readCatalog();
        const products = catalog.PRODUCTS || [];
        const idx = products.findIndex((p) => p.id === prodId);

        if (idx === -1) {
          return sendJson(res, 404, { error: 'Product not found.' });
        }

        if (method === 'PUT') {
          const body = await readJsonBody(req, 2 * 1024 * 1024);
          const name = String(body.name || '').trim();
          const sku = String(body.sku || '').trim();
          const category = String(body.category || '').trim();
          const description = String(body.description || '').trim();
          const rawGallery = Array.isArray(body.gallery) ? body.gallery.map((g) => String(g).trim()).filter(Boolean) : [];
          const gallery = [...new Set(rawGallery)];
          const requestedMain = String(body.image || '').trim();

          if (!name || !sku || !category || !description) {
            return sendJson(res, 400, { error: 'Product name, SKU, category, and description are required.' });
          }
          if (gallery.length === 0) {
            return sendJson(res, 400, { error: 'At least one product image is mandatory.' });
          }
          if (!(catalog.CATEGORIES || []).some((c) => c.id === category)) {
            return sendJson(res, 400, { error: 'Selected category does not exist.' });
          }

          const duplicate = products.find(
            (p, i) =>
              i !== idx &&
              (String(p.sku || '').trim().toLowerCase() === sku.toLowerCase() ||
                String(p.name || '').trim().toLowerCase() === name.toLowerCase())
          );
          if (duplicate) {
            return sendJson(res, 409, {
              error: `Another product already uses this name or SKU: "${duplicate.name}" (${duplicate.sku}).`,
            });
          }

          const mainImage = gallery.includes(requestedMain) ? requestedMain : gallery[0];
          const existing = products[idx];

          const updated = {
            ...existing,
            sku,
            name,
            category,
            description,
            image: mainImage,
            heroImage: mainImage,
            gallery,
            ...(body.subtitle !== undefined ? { subtitle: String(body.subtitle).trim() || undefined } : {}),
            ...(body.price !== undefined ? { price: String(body.price).trim() || undefined } : {}),
            ...(body.usdPrice !== undefined ? { usdPrice: String(body.usdPrice).trim() || undefined } : {}),
            ...(body.tag !== undefined ? { tag: String(body.tag).trim() || undefined } : {}),
            ...(body.featured !== undefined ? { featured: Boolean(body.featured) } : {}),
            ...(body.specs !== undefined ? { specs: body.specs } : {}),
            updatedAt: new Date().toISOString(),
          };

          Object.keys(updated).forEach((k) => updated[k] === undefined && delete updated[k]);

          const nextProducts = [...products];
          nextProducts[idx] = updated;
          const nextCatalog = { ...catalog, PRODUCTS: nextProducts };
          writeCatalog(nextCatalog);

          const changes = [];
          if (existing.name !== updated.name) changes.push(`Name updated`);
          if (existing.sku !== updated.sku) changes.push(`SKU: ${existing.sku} → ${updated.sku}`);
          if (existing.category !== updated.category) {
            const nextCat = (catalog.CATEGORIES || []).find((c) => c.id === updated.category)?.name || updated.category;
            changes.push(`Moved to ${nextCat}`);
          }
          if (existing.description !== updated.description) changes.push('Description updated');
          if (existing.image !== updated.image) changes.push('Main image changed');
          if (JSON.stringify(existing.gallery || []) !== JSON.stringify(updated.gallery || [])) {
            changes.push(`Gallery (${updated.gallery.length} images)`);
          }
          appendHistory({
            action: 'update',
            entityType: 'product',
            entityId: updated.id,
            entityName: updated.name,
            entityCode: updated.sku,
            summary: `Updated product "${updated.name}"`,
            details: changes.length > 0 ? changes.join(' · ') : `SKU: ${updated.sku}`,
            adminUser: session.username,
          });

          return sendJson(res, 200, { ok: true, product: updated, catalog: nextCatalog });
        }

        if (method === 'DELETE') {
          const removed = products[idx];
          const nextProducts = products.filter((p) => p.id !== prodId);
          const nextCatalog = { ...catalog, PRODUCTS: nextProducts };
          writeCatalog(nextCatalog);

          const catLabel = (catalog.CATEGORIES || []).find((c) => c.id === removed.category)?.name || removed.category;
          appendHistory({
            action: 'delete',
            entityType: 'product',
            entityId: removed.id,
            entityName: removed.name,
            entityCode: removed.sku,
            summary: `Deleted product "${removed.name}"`,
            details: `SKU: ${removed.sku} · Category: ${catLabel}`,
            adminUser: session.username,
          });

          return sendJson(res, 200, { ok: true, catalog: nextCatalog });
        }
      }

      return sendJson(res, 404, { error: `Unknown API route: ${method} ${normalizedPath}` });
    } catch (err) {
      const status = err.status || 500;
      return sendJson(res, status, { error: err.message || 'Internal server error.' });
    }
  };
}
