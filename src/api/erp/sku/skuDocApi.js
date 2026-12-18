/**
 * SKU 资料后端契约。页面目前走 lib/service.js 的本地仓储。
 * 服务端按下列路径实现后，把 service.js 的 USE_REMOTE 改为 true 并在此对接 request。
 */
import request from '@/utils/request.js'

const base = '/erp/api/v1/sku/docs'

function post(url, data) {
  return request.post(base + url, data)
}

export default {
  search: (data) => post('/search', data),
  tree: (skuId) => request.get(`${base}/folders/tree`, { params: { skuId } }),
  folder: (folderId) => request.get(`${base}/folders/${folderId}`),
  createFolder: (data) => post('/folders', data),
  renameFolder: (id, data) => request.put(`${base}/folders/${id}/name`, data),
  moveFolder: (id, data) => request.put(`${base}/folders/${id}/move`, data),
  deleteFolder: (id) => request.delete(`${base}/folders/${id}`),
  restoreFolder: (id) => post(`/folders/${id}/restore`),
  prepareUpload: (data) => post('/uploads/prepare', data),
  uploadChunk: (data) => post('/uploads/chunk', data),
  completeUpload: (data) => post('/uploads/complete', data),
  sts: (data) => post('/uploads/sts', data),
  preview: (id) => post(`/files/${id}/preview`),
  download: (id) => post(`/files/${id}/download`),
  versions: (id) => request.get(`${base}/files/${id}/versions`),
  links: (params) => request.get(`${base}/links`, { params }),
  createLink: (data) => post('/links', data),
  updateLink: (id, data) => request.put(`${base}/links/${id}`, data),
  guests: (params) => request.get(`${base}/guests`, { params }),
  saveGuest: (data) => post('/guests', data),
  guestLogin: (data) => post('/guest/login', data),
  resolveShare: (token, data) => post(`/share/${token}/resolve`, data),
  changeLogs: (data) => post('/logs/changes', data),
  auditLogs: (data) => post('/logs/audit', data),
  recycle: (params) => request.get(`${base}/recycle`, { params }),
}
