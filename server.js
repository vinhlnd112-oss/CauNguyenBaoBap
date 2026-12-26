/**
 * Lightweight zero-dependency Node.js server for Cầu Nguyện Dưới Cây Bao Báp.
 * Serves static frontend assets and persists wishes to data/wishes.json.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3636;
const HOST = '0.0.0.0';
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, 'data');
const DATA_FILE = path.join(DATA_DIR, 'wishes.json');
const BACKUP_FILE = path.join(DATA_DIR, 'wishes.backup.json');
const META_FILE = path.join(DATA_DIR, 'meta.json');
const CHAT_FILE = path.join(DATA_DIR, 'chat.json');

function readChat() {
  ensureDataFile();
  try {
    if (!fs.existsSync(CHAT_FILE)) return [];
    const parsed = JSON.parse(fs.readFileSync(CHAT_FILE, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeChat(messages) {
  ensureDataFile();
  fs.writeFileSync(CHAT_FILE, JSON.stringify(messages.slice(-100), null, 2), 'utf8');
}

function readMeta() {
  ensureDataFile();
  const defaults = {
    examVibes: 0, incense: 0, semicolon: 0, longlong: 0, bugsmash: 0,
    bow_cst: 0, bow_trr: 0, bow_vle_tl: 0, bow_vle_pl: 0,
    off_1: 0, off_2: 0, off_3: 0, off_4: 0
  };
  try {
    if (!fs.existsSync(META_FILE)) return defaults;
    const parsed = JSON.parse(fs.readFileSync(META_FILE, 'utf8'));
    return {
      examVibes: Number(parsed.examVibes || 0),
      incense: Number(parsed.incense || 0),
      semicolon: Number(parsed.semicolon || 0),
      longlong: Number(parsed.longlong || 0),
      bugsmash: Number(parsed.bugsmash || 0),
      bow_cst: Number(parsed.bow_cst || parsed.bow_huyen || 0),
      bow_trr: Number(parsed.bow_trr || parsed.bow_huy || 0),
      bow_vle_tl: Number(parsed.bow_vle_tl || 0),
      bow_vle_pl: Number(parsed.bow_vle_pl || 0),
      off_1: Number(parsed.off_1 || 0),
      off_2: Number(parsed.off_2 || 0),
      off_3: Number(parsed.off_3 || 0),
      off_4: Number(parsed.off_4 || 0)
    };
  } catch {
    return defaults;
  }
}

function writeMeta(meta) {
  ensureDataFile();
  fs.writeFileSync(META_FILE, JSON.stringify(meta, null, 2), 'utf8');
}

// Connected SSE clients for instant live updates
const sseClients = new Set();

function broadcastEvent(eventName, payload) {
  const message = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(message);
    } catch {
      sseClients.delete(client);
    }
  }
}

setInterval(() => {
  for (const client of sseClients) {
    try {
      client.write(': ping\n\n');
    } catch {
      sseClients.delete(client);
    }
  }
}, 25000);

// Simple in-memory IP rate limiter: max 5 new wishes per 60 seconds per IP
const rateLimitMap = new Map();
const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX_REQUESTS = 5;

function isRateLimited(req) {
  const ip =
    (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
    req.socket.remoteAddress ||
    'unknown';
  const now = Date.now();
  const timestamps = (rateLimitMap.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_MAX_REQUESTS) {
    rateLimitMap.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateLimitMap.set(ip, timestamps);
  return false;
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

const VALID_COLORS = new Set(['gold', 'blue', 'red', 'jade']);
const VALID_CATEGORIES = new Set(['Qua môn', 'Điểm cao', 'Sức khỏe', 'Tình cảm', 'Khác']);

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, '[]', 'utf8');
  }
}

function readWishes() {
  ensureDataFile();
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeWishes(wishes) {
  ensureDataFile();
  const serialized = JSON.stringify(wishes, null, 2);
  const tmpFile = DATA_FILE + '.tmp';
  fs.writeFileSync(tmpFile, serialized, 'utf8');
  if (fs.existsSync(DATA_FILE)) {
    try {
      fs.copyFileSync(DATA_FILE, BACKUP_FILE);
    } catch {
      // Ignore backup copy errors
    }
  }
  fs.renameSync(tmpFile, DATA_FILE);
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 16 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function formatViTimestamp() {
  const now = new Date();
  return now.toLocaleString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit'
  });
}

function serveStatic(req, res, pathname) {
  const safePath = pathname === '/' ? '/index.html' : pathname;
  const fullPath = path.normalize(path.join(ROOT_DIR, safePath));

  // Prevent path traversal and block access to server/data files
  if (
    !fullPath.startsWith(ROOT_DIR) ||
    fullPath.startsWith(DATA_DIR) ||
    path.basename(fullPath) === 'server.js' ||
    path.basename(fullPath) === 'package.json'
  ) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(fullPath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }

    const ext = path.extname(fullPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const cacheHeader = ext === '.jpg' || ext === '.png' || ext === '.svg' ? 'public, max-age=86400' : 'no-cache';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': cacheHeader
    });
    fs.createReadStream(fullPath).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(url.pathname);

  // API: GET /api/stream (Server-Sent Events for real-time live updates)
  if (req.method === 'GET' && pathname === '/api/stream') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no'
    });
    res.write(': connected\n\n');
    sseClients.add(res);
    broadcastEvent('online_count', { online: sseClients.size });
    req.on('close', () => {
      sseClients.delete(res);
      broadcastEvent('online_count', { online: sseClients.size });
    });
    return;
  }

  // API: POST /api/danmaku (Live floating comments across the Baobab tree)
  if (req.method === 'POST' && pathname === '/api/danmaku') {
    try {
      const body = await parseJsonBody(req);
      const text = String(body.text || '').trim().slice(0, 64);
      if (!text) return sendJson(res, 400, { error: 'Nội dung trống.' });
      const payload = { id: 'dm_' + Date.now(), text };
      broadcastEvent('danmaku', payload);
      return sendJson(res, 200, payload);
    } catch {
      return sendJson(res, 400, { error: 'Yêu cầu không hợp lệ.' });
    }
  }

  // API: GET /api/wishes
  if (req.method === 'GET' && pathname === '/api/wishes') {
    const wishes = readWishes();
    return sendJson(res, 200, wishes);
  }

  // API: POST /api/wishes
  if (req.method === 'POST' && pathname === '/api/wishes') {
    if (isRateLimited(req)) {
      return sendJson(res, 429, { error: 'Bạn gửi hơi nhanh, chờ 1 phút rồi gửi tiếp nhé.' });
    }
    try {
      const body = await parseJsonBody(req);
      const text = String(body.text || '').trim().slice(0, 180);
      if (!text) {
        return sendJson(res, 400, { error: 'Nội dung lời ước không được để trống.' });
      }

      const author = String(body.author || '').trim().slice(0, 32) || 'Ẩn danh';
      const category = VALID_CATEGORIES.has(body.category) ? body.category : 'Khác';
      const color = VALID_COLORS.has(body.color) ? body.color : 'gold';
      const anchorIndex = Number.isInteger(body.anchorIndex)
        ? Math.abs(body.anchorIndex) % 15
        : Math.floor(Math.random() * 15);

      const newWish = {
        id: 'w_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        text,
        category,
        author,
        color,
        likes: 1,
        timestamp: formatViTimestamp(),
        anchorIndex
      };

      const wishes = readWishes();
      wishes.unshift(newWish);
      writeWishes(wishes);
      broadcastEvent('wish_added', newWish);
      return sendJson(res, 201, newWish);
    } catch (err) {
      return sendJson(res, 400, { error: err.message || 'Yêu cầu không hợp lệ.' });
    }
  }

  // API: POST /api/wishes/:id/like
  const likeMatch = pathname.match(/^\/api\/wishes\/([^/]+)\/like$/);
  if (req.method === 'POST' && likeMatch) {
    const targetId = likeMatch[1];
    const wishes = readWishes();
    const wish = wishes.find((w) => w.id === targetId);
    if (!wish) {
      return sendJson(res, 404, { error: 'Không tìm thấy lời ước.' });
    }
    wish.likes = Number(wish.likes || 0) + 1;
    writeWishes(wishes);
    broadcastEvent('wish_liked', { id: wish.id, likes: wish.likes });
    return sendJson(res, 200, wish);
  }

  // API: GET /api/meta
  if (req.method === 'GET' && pathname === '/api/meta') {
    return sendJson(res, 200, readMeta());
  }

  // API: POST /api/meta/vibe (Xin vía thi Lập trình cơ bản)
  if (req.method === 'POST' && pathname === '/api/meta/vibe') {
    const meta = readMeta();
    meta.examVibes += 1;
    writeMeta(meta);
    broadcastEvent('exam_vibe', meta);
    return sendJson(res, 200, meta);
  }

  // API: POST /api/meta/ritual/:type
  const ritualMatch = pathname.match(/^\/api\/meta\/ritual\/(examVibes|incense|semicolon|longlong|bugsmash|bow_cst|bow_trr|bow_vle_tl|bow_vle_pl|off_1|off_2|off_3|off_4)$/);
  if (req.method === 'POST' && ritualMatch) {
    const type = ritualMatch[1];
    const meta = readMeta();
    meta[type] = Number(meta[type] || 0) + 1;
    writeMeta(meta);
    broadcastEvent('exam_vibe', meta);
    return sendJson(res, 200, meta);
  }

  // API: GET /api/chat
  if (req.method === 'GET' && pathname === '/api/chat') {
    return sendJson(res, 200, readChat());
  }

  // API: POST /api/chat (Requires name & text, broadcasts live via SSE)
  if (req.method === 'POST' && pathname === '/api/chat') {
    try {
      const body = await parseJsonBody(req);
      const name = String(body.name || '').trim().slice(0, 28);
      const text = String(body.text || '').trim().slice(0, 240);
      if (!name) return sendJson(res, 400, { error: 'Bắt buộc nhập tên trước khi chat.' });
      if (!text) return sendJson(res, 400, { error: 'Tin nhắn không được để trống.' });

      const now = new Date();
      const time = now.toLocaleTimeString('vi-VN', {
        timeZone: 'Asia/Ho_Chi_Minh',
        hour: '2-digit',
        minute: '2-digit'
      });

      const msg = {
        id: 'c_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
        name,
        text,
        time
      };
      const messages = readChat();
      messages.push(msg);
      writeChat(messages);
      broadcastEvent('chat_message', msg);
      return sendJson(res, 201, msg);
    } catch {
      return sendJson(res, 400, { error: 'Yêu cầu không hợp lệ.' });
    }
  }

  // API: GET /api/health
  if (req.method === 'GET' && pathname === '/api/health') {
    return sendJson(res, 200, { status: 'ok', count: readWishes().length });
  }

  // Static files
  if (req.method === 'GET' || req.method === 'HEAD') {
    return serveStatic(req, res, pathname);
  }

  res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Method Not Allowed');
});

ensureDataFile();
server.listen(PORT, HOST, () => {
  console.log(`Baobab server listening on http://${HOST}:${PORT}`);
});
