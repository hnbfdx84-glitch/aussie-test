/**
 * 买方资料 API
 * USE_MOCK=true 时用 localStorage 模拟增删查改；后端就绪后改为 false
 */
import request from "@/utils/request.js";

const USE_MOCK = false;
const MOCK_KEY = "erp_contract_buyer_mock_list";

function unwrap(promise){
	return promise.then(res => {
		return res && res.code !== undefined && res.data !== undefined ? res.data : res
	}).catch(err => {
		if (err && err.response) {
			return Promise.reject(err)
		}
		if (err && err.code !== undefined && err.msg !== undefined) {
			return Promise.reject(err)
		}
		return err
	})
}

function readMockList(){
	try {
		const raw = localStorage.getItem(MOCK_KEY);
		return raw ? JSON.parse(raw) : [];
	} catch (e) {
		return [];
	}
}

function writeMockList(list){
	localStorage.setItem(MOCK_KEY, JSON.stringify(list || []));
}

function formatNow(){
	const d = new Date();
	const pad = (n) => String(n).padStart(2, "0");
	return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate())
		+ " " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
}

function currentUserName(){
	return localStorage.getItem("userName") || "admin";
}

function mockList(data){
	const page = Number(data && data.currentpage) || 1;
	const size = Number(data && data.pagesize) || 10;
	const search = ((data && data.search) || "").trim().toLowerCase();
	let list = readMockList();
	if (search) {
		list = list.filter(item => String(item.companyName || "").toLowerCase().includes(search)
			|| String(item.companyAddr || "").toLowerCase().includes(search));
	}
	const start = (page - 1) * size;
	return Promise.resolve({
		records: list.slice(start, start + size),
		total: list.length,
	});
}

function mockSave(data){
	const list = readMockList();
	const payload = { ...(data || {}) };
	if (payload.id) {
		const idx = list.findIndex(item => String(item.id) === String(payload.id));
		if (idx < 0) {
			return Promise.reject(new Error("数据不存在"));
		}
		list[idx] = {
			...list[idx],
			companyName: payload.companyName,
			companyAddr: payload.companyAddr,
			enableFlag: payload.enableFlag === true || payload.enableFlag === 1 ? 1 : 0,
		};
	} else {
		list.unshift({
			id: Date.now(),
			companyName: payload.companyName,
			companyAddr: payload.companyAddr,
			enableFlag: payload.enableFlag === true || payload.enableFlag === 1 ? 1 : 0,
			createName: currentUserName(),
			createTime: formatNow(),
		});
	}
	writeMockList(list);
	return Promise.resolve(true);
}

function mockDelete(id){
	const list = readMockList().filter(item => String(item.id) !== String(id));
	writeMockList(list);
	return Promise.resolve(true);
}

function list(data){
	if (USE_MOCK) {
		return mockList(data);
	}
	return unwrap(request.post("/purchase/api/v1/buyer/info/list", data));
}

function save(data){
	if (USE_MOCK) {
		return mockSave(data);
	}
	return unwrap(request.post("/purchase/api/v1/buyer/info/save", data));
}

function deleteData(id){
	if (USE_MOCK) {
		return mockDelete(id);
	}
	return unwrap(request.post("/purchase/api/v1/buyer/info/delete/" + id));
}

export default{
	list,
	save,
	deleteData
}
