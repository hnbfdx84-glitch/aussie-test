import request from "@/utils/request.js";

/**
 * 投诉类型树形表格
 *
 * @param queryParams
 */
export function listComplaint( queryParams){
  if (queryParams !== undefined && queryParams.platformSku !== undefined && queryParams.platformSku !== null && typeof queryParams.platformSku === 'string')
    queryParams.platformSku = queryParams.platformSku.trim()
  if (!queryParams.name)
    queryParams.name = ""
  return request({
    url: '/admin/api/v1/complaint/list',
    method: 'get',
    params: queryParams,
  });
}

/**
 * 投诉类型下拉列表
 */
export function listSelectComplaint(){
  return request({
    url: '/admin/api/v1/complaint/select',
    method: 'get',
  });
}

/**
 * 新增投诉类型
 *
 * @param data
 */
export function addComplaint(data) {
  return request({
    url: '/admin/api/v1/complaint',
    method: 'post',
    data: data,
  });
}

/**
 *  修改投诉类型
 *
 * @param id
 * @param data
 */
export function updateComplaint(id, data) {
  return request({
    url: '/admin/api/v1/complaint/' + id,
    method: 'put',
    data: data,
  });
}

/**
 * 删除投诉类型
 *
 * @param ids
 */
export function deleteComplaint(ids) {
  return request({
    url: '/admin/api/v1/complaint/' + ids,  
    method: 'delete',
  });
}

/**
 * 获取投诉类型表单数据
 * @param id
 */
export function getComplaintFormData(id) {
  return request({
    url: '/admin/api/v1/complaint/' + id,
    method: 'get',
  });
}