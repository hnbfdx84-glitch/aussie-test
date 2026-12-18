import request from "@/utils/request.js";

// 新增
export function sendSiteMessage(data, files) {
    let formData = new FormData();
    formData.append('messageInfo', JSON.stringify(data));

    if (files && files.length > 0) {
        files.forEach(file => {
            const actualFile = file.raw || file;
            formData.append('files', actualFile);
        })
    }

    return request({
        'url': '/erp/api/v1/eBay/sendSiteMessage',
        'method': 'post',
        'data': formData,
        'headers': {
            'Content-Type': 'multipart/form-data'
        }
    });
}

export function cancelOrder(params) {
    return request({
        'url': '/erp/api/v1/eBay/cancelOrders',
        'method': 'post',
        'data': params,
    });
}
