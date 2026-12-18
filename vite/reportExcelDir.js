import fs from 'fs/promises';
import path from 'path';

const MAX_FILE = 96 * 1024 * 1024;
const MAX_JSON = 2 * 1024 * 1024;

function safeId(id) {
  return /^[A-Za-z0-9_-]{1,80}$/.test(id || '') ? id : '';
}

function send(res, status, data) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify(data));
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error('文件超过 90MB'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('error', reject);
    req.on('end', () => resolve(Buffer.concat(chunks)));
  });
}

async function readJson(file, fallback) {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'));
  } catch (error) {
    if (error && error.code === 'ENOENT') return fallback;
    throw error;
  }
}

async function writeJson(file, data) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(data));
}

export function createReportStore(root) {
  const reportDir = (id) => path.join(root, id);
  const metaFile = (id) => path.join(reportDir(id), 'meta.json');
  const historyDir = (id) => path.join(reportDir(id), 'history');
  const journalFile = path.join(root, 'journal.json');
  const legacyJournalFile = path.join(root, 'logs.json');

  async function readJournal() {
    const current = await readJson(journalFile, null);
    if (Array.isArray(current)) return current;
    const legacy = await readJson(legacyJournalFile, null);
    if (!Array.isArray(legacy)) return [];
    await writeJson(journalFile, legacy);
    await fs.unlink(legacyJournalFile).catch(() => {});
    return legacy;
  }

  async function sourceFile(id) {
    let names = [];
    try {
      names = await fs.readdir(reportDir(id));
    } catch (error) {
      if (error && error.code === 'ENOENT') return '';
      throw error;
    }
    const found = names.find((name) => /^source\.xls[xm]?$/i.test(name));
    return found ? path.join(reportDir(id), found) : '';
  }

  async function writeSource(id, buffer, filename) {
    const ext = (/\.(xls[xm]?)$/i.exec(filename || '') || [])[1];
    const safeExt = ext ? '.' + ext.toLowerCase() : '.xlsx';
    await fs.mkdir(reportDir(id), { recursive: true });
    const names = await fs.readdir(reportDir(id));
    await Promise.all(names.filter((name) => /^source\.xls[xm]?$/i.test(name)).map((name) => fs.unlink(path.join(reportDir(id), name))));
    const stored = 'source' + safeExt;
    await fs.writeFile(path.join(reportDir(id), stored), buffer);
    return stored;
  }

  async function listMeta() {
    await fs.mkdir(root, { recursive: true });
    const names = await fs.readdir(root);
    const rows = [];
    for (let i = 0; i < names.length; i++) {
      if (!safeId(names[i])) continue;
      const meta = await readJson(metaFile(names[i]), null);
      if (meta && meta.id) rows.push(meta);
    }
    rows.sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
    return rows;
  }

  async function trimHistory(id) {
    const dir = historyDir(id);
    let names = [];
    try {
      names = await fs.readdir(dir);
    } catch (error) {
      if (error && error.code === 'ENOENT') return;
      throw error;
    }
    const rows = [];
    for (let i = 0; i < names.length; i++) {
      if (!names[i].endsWith('.json')) continue;
      const row = await readJson(path.join(dir, names[i]), null);
      if (row && row.id) rows.push(row);
    }
    rows.sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
    const extra = rows.slice(0, Math.max(0, rows.length - 8));
    await Promise.all(extra.map(async (row) => {
      await fs.unlink(path.join(dir, row.id + '.json')).catch(() => {});
      const ext = (/\.(xls[xm]?)$/i.exec(row.fileName || '') || [])[1] || 'xlsx';
      await fs.unlink(path.join(dir, row.id + '.' + ext)).catch(() => {});
    }));
  }

  async function findHistory(hid) {
    const names = await fs.readdir(root).catch(() => []);
    for (let i = 0; i < names.length; i++) {
      if (!safeId(names[i])) continue;
      const file = path.join(historyDir(names[i]), hid + '.json');
      const row = await readJson(file, null);
      if (row && row.id === hid) return { reportId: names[i], row };
    }
    return null;
  }

  async function handle(req, res) {
    const url = new URL(req.url, 'http://local');
    const parts = url.pathname.replace(/^\/__report_excel\/?/, '').split('/').filter(Boolean);
    const method = req.method || 'GET';

    if (method === 'GET' && parts.length === 1 && parts[0] === 'metas') {
      send(res, 200, await listMeta());
      return;
    }
    if (parts[0] === 'meta' && safeId(parts[1]) && parts.length === 2) {
      if (method === 'GET') {
        const meta = await readJson(metaFile(parts[1]), null);
        if (!meta) send(res, 404, { message: '报表不存在' });
        else send(res, 200, meta);
        return;
      }
      if (method === 'PUT') {
        const meta = JSON.parse((await readBody(req, MAX_JSON)).toString('utf8') || '{}');
        if (!meta || meta.id !== parts[1]) {
          send(res, 400, { message: '报表信息不完整' });
          return;
        }
        await writeJson(metaFile(parts[1]), meta);
        send(res, 200, meta);
        return;
      }
    }
    if (method === 'DELETE' && parts[0] === 'report' && safeId(parts[1]) && parts.length === 2) {
      await fs.rm(reportDir(parts[1]), { recursive: true, force: true });
      send(res, 200, { ok: true });
      return;
    }
    if (method === 'GET' && parts[0] === 'file-stamp' && safeId(parts[1]) && parts.length === 2) {
      const file = await sourceFile(parts[1]);
      if (!file) {
        send(res, 404, { message: '源文件不存在' });
        return;
      }
      const stat = await fs.stat(file);
      send(res, 200, { size: stat.size, mtime: Math.round(stat.mtimeMs) });
      return;
    }
    if (parts[0] === 'file' && safeId(parts[1]) && parts.length === 2) {
      if (method === 'GET') {
        const file = await sourceFile(parts[1]);
        if (!file) {
          send(res, 404, { message: '源文件不存在' });
          return;
        }
        const buffer = await fs.readFile(file);
        res.statusCode = 200;
        res.setHeader('content-type', 'application/octet-stream');
        res.setHeader('cache-control', 'no-store');
        res.setHeader('x-filename', encodeURIComponent(path.basename(file)));
        res.end(buffer);
        return;
      }
      if (method === 'PUT') {
        const filename = decodeURIComponent(req.headers['x-filename'] || 'source.xlsx');
        const buffer = await readBody(req, MAX_FILE);
        if (!buffer.length) {
          send(res, 400, { message: '源文件是空的' });
          return;
        }
        const stored = await writeSource(parts[1], buffer, filename);
        send(res, 200, { fileName: stored });
        return;
      }
    }
    if (parts[0] === 'history' && safeId(parts[1]) && parts.length === 2) {
      if (method === 'GET') {
        const dir = historyDir(parts[1]);
        const names = await fs.readdir(dir).catch(() => []);
        const rows = [];
        for (let i = 0; i < names.length; i++) {
          if (!names[i].endsWith('.json')) continue;
          const row = await readJson(path.join(dir, names[i]), null);
          if (!row) continue;
          rows.push({
            id: row.id,
            reportId: row.reportId,
            version: row.version,
            remark: row.remark,
            createdAt: row.createdAt,
            user: row.user,
            dept: row.dept || '',
          });
        }
        rows.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
        send(res, 200, rows);
        return;
      }
      if (method === 'POST') {
        const file = await sourceFile(parts[1]);
        if (!file) {
          send(res, 404, { message: '还没有源文件' });
          return;
        }
        const body = JSON.parse((await readBody(req, MAX_JSON)).toString('utf8') || '{}');
        const hid = 'his_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
        const ext = path.extname(file) || '.xlsx';
        await fs.mkdir(historyDir(parts[1]), { recursive: true });
        await fs.copyFile(file, path.join(historyDir(parts[1]), hid + ext));
        const row = {
          id: hid,
          reportId: parts[1],
          version: body.version,
          remark: body.remark || '保存',
          createdAt: new Date().toISOString(),
          user: body.user || '',
          dept: body.dept || '',
          fileName: 'source' + ext,
        };
        await writeJson(path.join(historyDir(parts[1]), hid + '.json'), row);
        await trimHistory(parts[1]);
        send(res, 200, row);
        return;
      }
    }
    if (method === 'GET' && parts[0] === 'history-row' && safeId(parts[1]) && parts.length === 2) {
      const found = await findHistory(parts[1]);
      if (!found) send(res, 404, { message: '版本不存在' });
      else send(res, 200, found.row);
      return;
    }
    if (method === 'GET' && parts[0] === 'history-file' && safeId(parts[1]) && safeId(parts[2]) && parts.length === 3) {
      const info = await readJson(path.join(historyDir(parts[1]), parts[2] + '.json'), null);
      const ext = (/\.(xls[xm]?)$/i.exec((info && info.fileName) || '') || [])[1] || 'xlsx';
      const file = path.join(historyDir(parts[1]), parts[2] + '.' + ext);
      const buffer = await fs.readFile(file).catch(() => null);
      if (!buffer) {
        send(res, 404, { message: '版本不存在' });
        return;
      }
      res.statusCode = 200;
      res.setHeader('content-type', 'application/octet-stream');
      res.setHeader('cache-control', 'no-store');
      res.end(buffer);
      return;
    }
    if (method === 'POST' && parts[0] === 'restore' && safeId(parts[1]) && safeId(parts[2]) && parts.length === 3) {
      const info = await readJson(path.join(historyDir(parts[1]), parts[2] + '.json'), null);
      const ext = (/\.(xls[xm]?)$/i.exec((info && info.fileName) || '') || [])[1] || 'xlsx';
      const file = path.join(historyDir(parts[1]), parts[2] + '.' + ext);
      const buffer = await fs.readFile(file).catch(() => null);
      if (!buffer) {
        send(res, 404, { message: '版本不存在' });
        return;
      }
      const stored = await writeSource(parts[1], buffer, 'source.' + ext);
      const meta = await readJson(metaFile(parts[1]), null);
      if (meta) {
        meta.fileName = stored;
        await writeJson(metaFile(parts[1]), meta);
      }
      send(res, 200, { fileName: stored });
      return;
    }
    if (parts[0] === 'journal' && parts.length === 1) {
      if (method === 'GET') {
        send(res, 200, await readJournal());
        return;
      }
      if (method === 'POST') {
        const row = JSON.parse((await readBody(req, MAX_JSON)).toString('utf8') || '{}');
        const rows = await readJournal();
        const next = [row].concat(rows).slice(0, 500);
        await writeJson(journalFile, next);
        send(res, 200, { ok: true });
        return;
      }
    }
    send(res, 404, { message: '接口不存在' });
  }

  return { handle };
}

export default function reportExcelDir() {
  const root = path.resolve(process.cwd(), 'data/report-excel');
  const store = createReportStore(root);
  const attach = (server) => {
    if (server.watcher) {
      server.watcher.on('error', (error) => {
        if (error && (error.code === 'EBUSY' || error.code === 'EPERM')) return;
        const logger = server.config && server.config.logger;
        if (logger) logger.error(error);
      });
    }
    server.middlewares.use((req, res, next) => {
      if (!req.url || req.url.indexOf('/__report_excel') !== 0) {
        next();
        return;
      }
      store.handle(req, res).catch((error) => {
        if (res.writableEnded) return;
        send(res, 500, { message: error.message || '报表目录读写失败' });
      });
    });
  };
  return {
    name: 'report-excel-dir',
    configureServer: attach,
    configurePreviewServer: attach,
  };
}
