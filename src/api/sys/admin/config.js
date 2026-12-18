import request from "@/utils/request.js";


/**
 * 获取配置中心分页列表
 *
 * @param queryParams
 */
export function listConfigPages(data){
  return request.post('/api/admin/sys/config/list',data);
}

/**
 * 添加平台管理
 *
 * @param data
 */
export function addConfigAccount(data) {
  return request({
    url: '/api/admin/sys/config/add',
    method: 'post',
    data: data,
  });
}

/**
 * 修改配置信息
 *
 * @param data
 */
export function updateConfigAccount(data) {
  return request({
    url: '/api/admin/sys/config/update',
    method: 'post',
    data: data,
  });
}

/**
 * 删除平台账号
 *
 * @param ids
 */
export function deleteConfigAccount(ids) {
  return request({
    url: '/api/admin/sys/config/delete/' + ids,
    method: 'post',
  });
}


