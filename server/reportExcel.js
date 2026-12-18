import http from 'http';
import path from 'path';
import { createReportStore } from '../vite/reportExcelDir.js';

const port = Number(process.env.REPORT_EXCEL_PORT) || 8098;
const root = path.resolve(process.env.REPORT_EXCEL_DIR || path.join(process.cwd(), 'data', 'report-excel'));
const store = createReportStore(root);

function reject(res, status, message) {
  if (res.writableEnded) return;
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify({ message }));
}

const server = http.createServer((req, res) => {
  if (!req.url || req.url.indexOf('/__report_excel') !== 0) {
    reject(res, 404, '接口不存在');
    return;
  }
  store.handle(req, res).catch((error) => {
    reject(res, 500, error.message || '报表目录读写失败');
  });
});

server.listen(port, '127.0.0.1', () => {
  console.log('报表目录服务已启动 http://127.0.0.1:' + port);
  console.log('数据目录 ' + root);
});
