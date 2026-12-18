/**
 * 下载中心 API
 * 后端：DownloadCenterController（/erp/api/v1/download-center）
 */
import request from "@/utils/request.js";

/** 当前用户任务列表（分页：current、size、status） */
function listTasks(params) {
    return request.get("/erp/api/v1/download-center/tasks", {params});
}

/** 排队中 + 生成中数量，用于顶栏角标 */
function runningCount() {
    return request.get("/erp/api/v1/download-center/running-count");
}

function getTask(id) {
    return request.get(`/erp/api/v1/download-center/tasks/${id}`);
}

/** 仅 queued 可取消 */
function cancelTask(id) {
    return request.post(`/erp/api/v1/download-center/tasks/${id}/cancel`);
}

/** 删除任务记录并清理 OSS/本机文件 */
function deleteTask(id) {
    return request.delete(`/erp/api/v1/download-center/tasks/${id}`);
}

/** OSS 任务：获取短期签名下载 URL */
function getSignedUrl(id) {
    return request.get(`/erp/api/v1/download-center/tasks/${id}/url`);
}

/**
 * 本机 ZIP 等：流式下载（blob）。
 * 注意：request 拦截器对 blob 已直接返回文件体，调用方不要再取 res.data。
 */
function downloadLocalFile(id) {
    return request({
        url: `/erp/api/v1/download-center/tasks/${id}/file`,
        method: "get",
        responseType: "blob",
    });
}

export default {
    listTasks,
    runningCount,
    getTask,
    cancelTask,
    deleteTask,
    getSignedUrl,
    downloadLocalFile,
};
