import request from "@/utils/request.js";

const baseUrl = "/erp/api/v1/work/purchaseTickets";

export const getUsers = () =>
    request({url: `${baseUrl}/users`, method: "get"});

export const getWarehouse = () =>
    request({url: `${baseUrl}/warehouses`, method: "get"});

export const getStatus = () =>
    request({url: `${baseUrl}/status`, method: "get"});

export const savePurchaseTicket = (data) =>
    request({url: `${baseUrl}/add`, method: "post", data});

export const getList = (data) =>
    request({url: `${baseUrl}/list`, method: "post", data});

export const delPurchaseTicket = (id) =>
    request({url: `${baseUrl}/delete/${id}`, method: "post"});

export const getLogs = (ticketId) =>
    request({
        url: `/erp/api/v1/work/tickets/log/list/${ticketId}/1`,
        method: "get",
    });

export const getReturnLabelOrderItems = (orderId) =>
    request({
        url: `${baseUrl}/order-items`,
        method: "get",
        params: {orderId},
    });
export const getReturnLabelDimensions = (warehouseSku) =>
    request({
        url: `${baseUrl}/dimensions`,
        method: "get",
        params: {warehouseSku},
    });
export const getReturnLabelWarehouses = () =>
    request({url: `${baseUrl}/warehouse`, method: "get"});

export const getLogisticsCompany = () =>
    request({url: `${baseUrl}/logisticsCompany`, method: "get"});

// 导出采购配件工单（勾选了 ids 则只导勾选行，否则按筛选条件导出）
export function exportPurchaseTicket(params) {
    return request({
        url: `${baseUrl}/downExcelRecords`,
        method: "post",
        data: params,
        responseType: "blob",
    });
}

export function uploadFile(FormData) {
    return request({
        'method': 'post',
        'url': `${baseUrl}/uploadFile`,
        'data': FormData,
        'responseType': 'blob'
    });
}

export function uploadBatchUpdateFile(FormData) {
    return request({
        'method': 'post',
        'url': `${baseUrl}/uploadBatchUpdateFile`,
        'data': FormData,
        'responseType': 'blob'
    });
}

export const getBuyerIds = () =>
    request({url: `${baseUrl}/buyerIds`, method: "get"});

/** 按配件批次号查询选仓订单信息 */
export const getChooseWarehouseOrder = (batchNo) =>
    request({
        url: `${baseUrl}/chooseWarehouseOrder/${encodeURIComponent(batchNo)}`,
        method: "get",
    });
