import request from "@/utils/request.js";

// 币种列表
function getPlatformList(){ 
	return request.get('/erp/api/v1/rule/getPlatformList');
}

// 币种列表
function getCurrencyList(){ 
	return request.get('/erp/api/v1/rule/getCurrencyList');
}

// 站点列表
function getSiteList(){ 
	return request.get('/erp/api/v1/rule/getSiteList');
}

// 国家列表
function getCountryList(){ 
	return request.get('/erp/api/v1/rule/getCountryList');
}

// 服务等级-分类列表
function getServiceLevelList(){ 
	return request.get('/erp/api/v1/rule/getServiceLevelList');
}

// 买家选择的运输方式类型列表
function getBuyerChooseLogisticsTypeList(){ 
	return request.get('/erp/api/v1/rule/getBuyerChooseLogisticsTypeList');
}

// 仓库列表
function getWarehouseList(){ 
	return request.get('/erp/api/v1/rule/getWarehouseList');
}

// 运输方式列表
function getLogisticsTypeList(data){ 
	return request.get('/erp/api/v1/rule/getLogisticsTypeList',{params:data});
}

// 根据国家获取运输方式列表
function getLogisticsTypeListByCountry(data){ 
	return request.post('/erp/api/v1/rule/getLogisticsTypeListByCountry',data);
}

// 订单来源/店铺账号列表
function getOrderSourceList(){ 
	return request.get('/erp/api/v1/rule/getOrderSourceList');
}

// 仓库SKU列表
function getWarehouseSkuList(data){ 
	return request.get('/erp/api/v1/rule/getWarehouseSkuList',{params:data});
}

// 分页请求自动分仓规则列表
function getSplitWarehouseRuleListByPage(data){ 
	return request.post('/erp/api/v1/rule/splitWarehouse/listByPage',data);
}

// 自动分仓规则列表
function getSplitWarehouseRuleList(){ 
	return request.get('/erp/api/v1/rule/splitWarehouse/list', { params: {} });
}

// 自动分仓规则详情
function getSplitWarehouseRuleDetail(data){
	return request.get('/erp/api/v1/rule/splitWarehouse/' + data.id);
}

// 自动分仓规则编辑
function editSplitWarehouseRule(data){
	return request.post('/erp/api/v1/rule/splitWarehouse/edit',data);
}

// 订单规则删除
function deleteRule(data){
	return request.post('/erp/api/v1/rule/batchDelete', data);
}

// 自动分仓工具测试
function splitWarehouseTestTool(data){
	return request.post('/erp/api/v1/rule/splitWarehouseTestTool', data);
}

// 订单审核工具测试
function auditOrderTestTool(data){
	return request.post('/erp/api/v1/rule/auditOrderTestTool', data);
}


// 订单审核规则编辑
function editAuditOrderRule(data){
	return request.post('/erp/api/v1/rule/auditOrder/edit',data);
}

// 订单自定义标记列表
function getOrderTagList(){
	return request.get('/erp/api/v1/rule/orderTag/list');
}

// 分页请求订单审核规则列表
function getAuditOrderRuleListByPage(data){
	return request.post('/erp/api/v1/rule/auditOrder/listByPage',data);
}

// 订单审核规则列表
function getAuditOrderRuleList(){
	return request.get('/erp/api/v1/rule/auditOrder/list', { params: {} });
}

// 订单审核规则详情
function getAuditOrderRuleDetail(data){
	return request.get('/erp/api/v1/rule/auditOrder/' + data.id);
}

// 地址黑名单规则列表
function getAddressBlackRuleList(data){
	return request.get('/erp/api/v1/rule/addressBlack/list', { params: {} });
}

// 地址黑名单规则分页列表
function getAddressBlackRuleListByPage(data){
	return request.post('/erp/api/v1/rule/addressBlack/listByPage', data);
}

// 地址黑名单规则编辑
function editAddressBlackRule(data){
	return request.post('/erp/api/v1/rule/addressBlack/edit',data);
}

// 门牌号拆分规则列表
function getHouseNumberRuleListByPage(data){
	return request.post('/erp/api/v1/rule/houseNumber/listByPage', data);
}

// 门牌号拆分规则编辑
function editHouseNumberRule(data){
	return request.post('/erp/api/v1/rule/houseNumber/edit',data);
}

// 订单自定义标记规则列表
function getOrderTagRuleList(data){
	return request.get('/erp/api/v1/rule/orderTag/list', { params: {} });
}

// 订单自定义标记规则分页列表
function getOrderTagRuleListByPage(data){
	return request.post('/erp/api/v1/rule/orderTag/listByPage', data);
}

// 订单自定义标记规则编辑
function editOrderTagRule(data){
	return request.post('/erp/api/v1/rule/orderTag/edit',data);
}




function getlist(data){ 
	 return request.post('/erp/api/v1/shipTransCompany/list',data);
}
function loadApiCompany(){
  return request.get('/erp/api/v1/shipTransCompany/loadApiCompany');
}
function saveData(data){
  return request.post('/erp/api/v1/shipTransCompany/saveData',data);
}
function updateData(data){
  return request.post('/erp/api/v1/shipTransCompany/updateData',data);
}
function channelList(){
  return request.get('/erp/api/v1/shipTransCompany/channelList');
}
function updateChannel(data){
  return request.post('/erp/api/v1/shipTransCompany/updateChannel',data);
}
function saveChannel(data){
  return request.post('/erp/api/v1/shipTransCompany/saveChannel',data);
}
function deleteChannel(data){
  return request.get('/erp/api/v1/shipTransCompany/deleteChannel',{params:data});
}
function saveCompanyDetail(data){
  return request.post('/erp/api/v1/shipTransCompany/saveDetail',data);
}
function showCompanyDetail(data){
  return request.get('/erp/api/v1/shipTransCompany/showDetail',{params:data});
}
function showDelDetail(data){
  return request.get('/erp/api/v1/shipTransCompany/showDelDetail',{params:data});
}

function deleteCompany(data){
  return request.get('/erp/api/v1/shipTransCompany/deleteInfo',{params:data});
}
function getTransType(){
  return request.get('/erp/api/v1/shipTransCompany/getTransType');
}
function getTransTypeAll(){
  return request.get('/erp/api/v1/shipTransCompany/getTransTypeAll');
}
function delTransType(data){
  return request.get('/erp/api/v1/shipTransCompany/delTransType',{params:data});
}
function saveTransType(data){
  return request.post('/erp/api/v1/shipTransCompany/saveTransType',data);
}
function getCompanyList(){
  return request.get('/erp/api/v1/shipTransCompany/getCompanyList');
}
function getCompanyTranstypeList(data){
  return request.get('/erp/api/v1/shipTransCompany/getCompanyTranstypeList',{params:data});
}
function getChannel(data){ 
	 return request.get('/erp/api/v1/shipTransCompany/getChannel',{params:data });
}
function listitem(data){
  return request.post('/erp/api/v1/shipTransCompany/listitem',data);
}

function getTranlist(data){ 
	 return request.get('/erp/api/v1/shipTransCompany/getTranlist',{params:data });
}
function shipTransDetial(data){ 
	 return request.get('/erp/api/v1/shipTransCompany/shipTransDetial',{params:data });
}
function shipTransDetialShipment(data){ 
	 return request.get('/erp/api/v1/shipTransCompany/shipTransDetialShipment',{params:data });
}


export default{
	getPlatformList,
	getCurrencyList,
	getSiteList,
	getCountryList,
	getServiceLevelList,
	getBuyerChooseLogisticsTypeList,
	getWarehouseList,
	getLogisticsTypeList,
	getOrderSourceList,
	getWarehouseSkuList,

	getSplitWarehouseRuleList,
	getSplitWarehouseRuleListByPage,

	editSplitWarehouseRule,
	deleteRule,
	getSplitWarehouseRuleDetail,
	splitWarehouseTestTool,
	auditOrderTestTool,

	editAuditOrderRule,
	getOrderTagList,
	getAuditOrderRuleList,
	getAuditOrderRuleListByPage,
	getAuditOrderRuleDetail,

	getAddressBlackRuleList,
	getAddressBlackRuleListByPage,
	editAddressBlackRule,

	getHouseNumberRuleListByPage,
	editHouseNumberRule,
	getLogisticsTypeListByCountry,

	getOrderTagRuleList,
	getOrderTagRuleListByPage,
	editOrderTagRule,

	getlist,
	getTranlist,
	getChannel,
	loadApiCompany,
	saveData,
	updateData,
	channelList,
	updateChannel,
	saveChannel,
	deleteChannel,
	saveCompanyDetail,
	showCompanyDetail,
	deleteCompany,
	getTransType,
	getTransTypeAll,
	delTransType,
	saveTransType,
	getCompanyList,
	getCompanyTranstypeList,
	listitem,
	showDelDetail,
	shipTransDetial,
	shipTransDetialShipment
}