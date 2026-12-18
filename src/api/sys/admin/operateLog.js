import request from "@/utils/request.js";


/**
 * 获取操作日志分页列表
 *
 * @param data 查询参数
 */
export function listLogPages(data) {
    return request.post('/api/admin/operate/log/list', data);
}



