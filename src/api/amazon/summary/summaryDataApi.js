import request from "@/utils/request.js";

function uuid() {
	// Simple UUID v4 generator for traceId
	return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
		const r = (Math.random() * 16) | 0;
		const v = c === "x" ? r : (r & 0x3) | 0x8;
		return v.toString(16);
	});
}

function getSummaryData() {
	// Fetch summary once and normalize to the required response shape
	return request.get('/erp/api/v1/order/sales').then((salesResp) => {
		const salesData = salesResp?.data || {};
		const monthTotal = typeof salesData.monthTotal === 'number' ? salesData.monthTotal : 0;

		const payload = {
			code: "201",
			data: {
				monthMerchandiseCount: salesData.monthMerchandiseCount || 0,   // 本月产品销量
				monthOrderCount: salesData.monthOrderCount || 0,               // 本月订单量
				monthTotal: salesData.monthTotal || 0.0,                        // 本月销售额（CNY）
				dayMerchandiseCount: salesData.dayMerchandiseCount || 0,        // 今日产品销量
				todayOrderCount: salesData.todayOrderCount || 0,         	// 今日订单量
				dayTotal: salesData.dayTotal || 0.0,                           // 今日销售额(CNY)
			},
			msg: "一切ok",
			traceId: salesResp?.traceId || uuid(),
		};
		return payload;
	});
}

function queryChartSales(data){
	 return request.post('/amazon/api/v1/order/salesTrends',data);
}
function queryChartSalesSummary(data){
	 return request.post('/amazon/api/v1/summary/queryChartSalesSummary',data);
}
function queryChartReturn(data){
	 return request.post('/amazon/api/v1/summary/queryChartReturn',data);
}
function queryChartReturnSummary(data){
	 return request.post('/amazon/api/v1/summary/queryChartReturnSummary',data);
}
function queryChartMarket(data){
	 return request.post('/amazon/api/v1/summary/queryChartMarket',data);
}
function querySales(data){
	 return request.post('/amazon/api/v1/summary/querySales',data);
}
function top10(data){
	 return request.post('/erp/api/v1/order/salesTop10',data);
}
function sumPerformance(data){
	 return request.post('/amazon/api/v1/summary/sumPerformance',data);
}

function getExchangeRate(data){
	return request.get('/amazon/api/v1/summary/getRate');
}

export default{
	getSummaryData,
	queryChartSales,
	queryChartSalesSummary,
	queryChartReturn,
	queryChartReturnSummary,
	queryChartMarket,
	querySales,
	top10,
	sumPerformance,
	getExchangeRate,
}