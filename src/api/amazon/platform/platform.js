import request from "@/utils/request";

export function getPlatFormList(data){
    return request.post('/erp/api/v1/platform/list',data);
}

export function editPlatForm(data) {
    return request({
        url: '/erp/api/v1/platform/edit',
        method: 'post',
        data: data,
    });
}

export function platformList(data){
    return request.post('/erp/api/v1/platform/selectList',data);
}

export function selectPlatformList(){
    return request.get('/erp/api/v1/shop/userPlatformList');
}

// 批量删除平台，传入的ids，ids是数组
export function deletePlatForm(ids){
    return request.post('/erp/api/v1/platform/delete/' + ids);
}