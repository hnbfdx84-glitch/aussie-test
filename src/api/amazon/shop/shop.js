import request from "@/utils/request";

//查询店铺列表数据带分页
export function getShopList(data){
    return request.post('/erp/api/v1/shop/list',data);
}

//查询店铺列表数据不带分页
export function selectList(data){
    return request.post('/erp/api/v1/shop/selectList',data);
}
// 查询用户权限平台列表
export function userPlatformList(){
    return request.get('/erp/api/v1/shop/userPlatformList');
}
// 查询用户权限店铺列表
export function userSelectList(data){
    return request.post('/erp/api/v1/shop/userSelectList',data);
}

// 查询用户权限店铺列表（树状结构）
export function userShopTree(data){
    return request.post('/erp/api/v1/shop/userShopTree',data);
}


export function editShop(data) {
    return request({
        url: '/erp/api/v1/shop/edit',
        method: 'post',
        data: data,
    });
}

export function deleteShop(data) {
    return request({
        url: '/erp/api/v1/shop/deleteShop',
        method: 'post',
        data: data,
    });
}
