<template>
	<div class='main-sty'>
		<!--  头部搜索区域 -->
		<div class="con-header">
			<el-form ref="queryFormRef" :model="queryParams" :inline="true">
				<el-row>
					<el-space>
						<el-form-item>
							<el-select v-model="queryParams.roleid" clearable @change="handleQuery" placeholder="角色权限"
								style="width: 250px">
								<el-option v-for="item in ruleOptions" :key="item.id" :label="item.name"
									:value="item.id">
								</el-option>
							</el-select>
						</el-form-item>
						<el-form-item>
							<el-input v-model="queryParams.searchKeywords" @change="handleQuery" placeholder="请输入" clearable
								class="input-with-select">
								<template #prepend>
									<el-select v-model="queryParams.searchType" @change="handleQuery" placeholder="用户名"
										style="width: 100px">
										<el-option label="用户名" value="1"></el-option>
										<el-option label="登录账号" value="2"></el-option>
									</el-select>
								</template>
								<template #append>
									<el-button @click="handleQuery">
										<el-icon style="font-size: 16px;align-items:center">
											<search />
										</el-icon>
									</el-button>
								</template>
							</el-input>
						</el-form-item>
						<!--					<el-form-item>-->
						<!--					  <el-button @click="resetQuery">重置</el-button>-->
						<!--					</el-form-item>-->
						<el-form-item>
							<el-space>
								<el-button type="primary" class="im-but-one" @click="handleAdd">
									<plus theme="outline" size="18" fill="#fff" :strokeWidth="4" />
									<span>添加用户</span>
								</el-button>
								<el-button :disabled="multiple" type="success" @click="handleEnable"><el-icon>
										<Unlock />
									</el-icon>启用</el-button>
								<el-button :disabled="multiple" type="primary" @click="handleDisable"><el-icon>
										<Lock />
									</el-icon>停用</el-button>
								<el-button :disabled="multiple" type="danger" @click="handleDelete"><el-icon>
										<Delete />
									</el-icon>删除</el-button>
							</el-space>
						</el-form-item>
					</el-space>
				</el-row>
				<!--功能区域 -->
				<!-- <el-row>
				<el-form-item>
				<el-space>
					<el-button type="primary" class="im-but-one" @click="handleAdd">
						<plus theme="outline" size="18" fill="#fff" :strokeWidth="4" />
						<span>添加用户</span>
					</el-button>
					<el-button :disabled="multiple"  @click="handleEnable">启用</el-button>
					<el-button :disabled="multiple"  @click="handleDisable">停用</el-button>
					<el-button :disabled="multiple"  @click="handleDelete" >删除</el-button>
				</el-space>
				</el-form-item>
				<div class='rt-btn-group'>
					<el-button class='ic-btn' title='列配置'>
						<setting-two theme="outline" size="16" :strokeWidth="3" />
					</el-button>
					<el-button class='ic-btn' v-if="false" title='帮助文档'>
						<help theme="outline" size="16" :strokeWidth="3" />
					</el-button>
				</div>
			</el-row> -->
			</el-form>
		</div>
		<!-- 表单 -->
		<GlobalTable ref="globalTable" height="calc(100vh - 220px)" :tableData="tableData" @loadTable="loadTableData"
			border style="width: 100%;margin-bottom:16px;" @selectionChange="handleSelectionChange">
			<template #field>
				<el-table-column type="selection" width="38" />
				<el-table-column prop="name" label="用户名" min-width="100" sortable="custom" />
				<el-table-column prop="account" label="登录账号" min-width="100" />
				<el-table-column prop="status" label="状态" min-width="80">
					<template #default="scope">
						<el-tag :type="scope.row.status == 0 ? 'success' : 'info'" effect="plain">{{
							scope.row.statusName }}</el-tag>
					</template>
				</el-table-column>
				<el-table-column prop="deptname" label="部门" min-width="130" />
				<el-table-column prop="mark" label="角色权限" min-width="200">
					<template #default="scope">
						<div class="roles-container">
							<span class='tag-mr' v-for='(item, index) in scope.row.roles' :key='index'>
								<el-tag type="info">{{ item }}</el-tag>
							</span>
						</div>
					</template>
				</el-table-column>
				<el-table-column prop="store" label="店铺权限" min-width="330">
					<template #default="scope">
						<div class="roles-container">
							<span class='tag-mr' v-for='(item, index) in scope.row.shops' :key='index'>
								<el-tag type="info">{{ item }}</el-tag>
							</span>
						</div>
					</template>
				</el-table-column>
				<el-table-column prop="warehouse" label="仓库权限" min-width="200">
					<template #default="scope">
						<div class="roles-container">
							<span class='tag-mr' v-for='(item, index) in scope.row.warehouses' :key='index'>
								<el-tag type="info">{{ item }}</el-tag>
							</span>
						</div>
					</template>
				</el-table-column>
				<el-table-column prop="skuRegion" label="SKU可视区域" min-width="150">
					<template #default="scope">
						<div class="roles-container">
							<span class='tag-mr' v-for='(item, index) in scope.row.skuRegions' :key='index'>
								<el-tag type="info">{{ item }}</el-tag>
							</span>
						</div>
					</template>
				</el-table-column>
				<el-table-column prop="createDate" label="创建时间" width="120" sortable="custom">
					<template #default="scope">
						{{ dateFormat(scope.row.createDate) }}
					</template>
				</el-table-column>
				<el-table-column prop="losingEffect" label="到期时间" width="120" sortable="custom">
					<template #default="scope">
						{{ dateFormat(scope.row.losingEffect) }}
					</template>
				</el-table-column>
        <el-table-column prop="operate" label="操作" width="140" sortable>
					<template #default="scope">
            <el-button type="success" size="small" @click="handleUpdate(scope.$index, scope.row)">编辑</el-button>
            <el-button type="danger" size="small" @click="handleCopy(scope.row)">复制</el-button>
					</template>
				</el-table-column>
			</template>
		</GlobalTable>
	</div>
  <el-dialog v-model="dialog.visible" :title="dialog.title" destroy-on-close='true' width="600px">
		<el-form ref="dataFormRef" :inline="true" :model="formData" :rules="rules" class="form-width-fill"
			label-width="auto">

			<el-form-item label="登录账号" prop="account">
				<el-input v-model="formData.account" placeholder="请输入(手机,邮箱)..."></el-input>
			</el-form-item>
			<el-form-item label="登录密码" prop="password">
				<el-input v-if="formData.id" v-model="formData.password" type="password" show-password
					placeholder="******"></el-input>
				<el-input v-else v-model="formData.password" type="password" show-password
					placeholder="默认使用[登录账号]+[aussie]"></el-input>
			</el-form-item>
			<el-form-item label="用户名" prop="name">
				<el-input v-model="formData.name" placeholder="请输入..."></el-input>
			</el-form-item>
			<el-form-item label="所在部门" prop="deptid">
				<el-tree-select v-model="formData.deptid" placeholder="无" @change="changeDept" node-key="value"
					:data="deptOptions" filterable ref="deptTreeRef" />
			</el-form-item>
			<el-form-item label="上级" prop="name">
				<el-select v-model="formData.superiorId" clearable placeholder="角色权限">
					<el-option v-for="item in deptUserList" :key="item.id" :label="item.account" :value="item.id">
					</el-option>
				</el-select>
			</el-form-item>
			<el-form-item label="邮箱" prop="email">
				<el-input v-model="formData.email" placeholder="请输入..."></el-input>
			</el-form-item>

			<el-form-item label="是否停用" prop="disable">
				<el-switch v-model="formData.disable" active-text="是" inactive-text="否" />
			</el-form-item>



			<el-form-item label="权限设置" class="permission-item">
				<el-tabs v-model="activeName" type="border-card" class="permission-tabs" @tab-click="handleClick">
					<el-tab-pane label="角色">
						<el-checkbox-group v-model="formData.roles" label="myname">
							<el-checkbox v-for="(item) in ruleFormOptions" :label="item.id" size="large">
								{{ item.name }}
							</el-checkbox>
						</el-checkbox-group>
					</el-tab-pane>
					<el-tab-pane label="店铺">
						<div class="tree-wrapper">
							<el-tree ref="storeTreeRef" :data="storeTreeData" show-checkbox node-key="id"
								:props="storeTreeProps" :default-checked-keys="formData.groups" default-expand-all
								class="permission-tree" @check="handleStoreTreeCheck">
								<template #default="{ node, data }">
									<span class="custom-tree-node">
										<span class="tree-node-label">{{ data.label }}</span>
										<span v-if="data.site" class="tree-node-site">{{ data.site }}</span>
									</span>
								</template>
							</el-tree>
						</div>
					</el-tab-pane>
					<el-tab-pane label="仓库">
						<el-checkbox-group v-model="formData.warehouseIds">
							<el-checkbox v-for="(item) in warehouses" :label="item.id" size="large">
								{{ item.name }}
							</el-checkbox>
						</el-checkbox-group>
					</el-tab-pane>
					<!-- <el-tab-pane label="数据权限">
						<el-checkbox-group v-model="formData.datalimits">
							<el-checkbox v-for="(item) in dataLimitTypeOptions" :label="item.value" size="large">
								{{ item.name }}
							</el-checkbox>
						</el-checkbox-group>
					</el-tab-pane> -->

					<el-tab-pane label="SKU可视区域">
						<el-checkbox-group v-model="formData.skuRegions">
							<el-checkbox v-for="(item) in skuRegionOptions" :label="item.value" size="large">
								{{ item.name }}
							</el-checkbox>
						</el-checkbox-group>
					</el-tab-pane>
				</el-tabs>
			</el-form-item>
		</el-form>
		<template #footer>
			<span class="dialog-footer">
				<el-button @click="cancel">取消</el-button>
				<el-button type="primary" @click="submitForm">提交</el-button>
			</span>
		</template>
	</el-dialog>
</template>
<script>
export default { name: "账号管理" };
</script>
<script setup>
import { MenuUnfold, Plus, SettingTwo, Help, Copy, MoreOne, Unlock, Lock, Delete } from '@icon-park/vue-next';
import { Search, ArrowDown, } from '@element-plus/icons-vue'
import { ElForm, ElMessage, ElMessageBox } from 'element-plus';
import { onMounted, reactive, ref, toRefs, watch, getCurrentInstance, nextTick } from 'vue';
import { listUserPages, deleteUsers, disableUsers, enableUsers, addUser, updateUser, getUserFormData } from "@/api/sys/admin/user.js"
import { listRole } from "@/api/sys/admin/roles.js"
import { getShopList, selectList, userSelectList, userShopTree } from "@/api/amazon/shop/shop"
import groupApi from "@/api/amazon/group/groupApi.js"
import { listSelectDepartments } from '@/api/sys/admin/dept.js';
import { dateFormat } from '@/utils/index.js';
import purchaselistApi from "@/api/erp/purchase/form/listApi";
import warehouseAPI from "@/api/erp/warehouse/warehouseApi";

const queryFormRef = ref(ElForm);
const dataFormRef = ref(ElForm);
const globalTable = ref();
const deptTreeRef = ref();
const shopTreeRef = ref();
const storeTreeRef = ref();
const state = reactive({
	// 选中ID数组
	ids: [],
	single: false,
	multiple: true,
	selected: false,
	// 非单个禁用
	loading: true,
	// 表格树数据
	tableData: { records: [], total: 0 },
	// 弹窗属性
  dialog: {visible: false, title: '新增账号'},
	// 查询参数
	queryParams: { status: "0", name: '', roleid: "", searchType: "1", searchKeywords: "", superiorId: null },
	// 表单数据
	formData: {
		name: '',
		email: '',
		account: "",
		password: '',
		state: true,
		losingEffect: '',
		disable: false,
		deptid: '',
		groups: [],
		roles: [],
		datalimits: [],
		warehouseIds: [],
		superiorId: [],
		skuRegions:[]
	},
	// 表单参数校验
	rules: {
		name: [{ required: true, message: '名称不能为空', trigger: 'blur' }],
		account: [{ required: true, message: '账号不能为空', trigger: 'blur' }],
		email: [{ required: true, message: '邮箱不能为空', trigger: 'blur' }],
		deptid: [{ required: true, message: '部门不能为空', trigger: 'blur' }],
		// losingEffect: [{ required: true, message: '失效日期不能为空', trigger: 'blur' }],
	},
	ruleOptions: [],
	groupOptions: [],
	ruleFormOptions: [],
	dataLimitTypeOptions: [],
	skuRegionOptions: [],
	statusOptions: [],
	deptOptions: [],
	warehouses: [],
	deptUserList: [],
	shopTreeData: [],
	shopTreeProps: {
		children: 'children',
		label: 'label',
	},
	storeTreeData: [],
	storeTreeProps: {
		children: 'children',
		label: 'label',
	},
});

const {
	ids,
	single,
	multiple,
	loading,
	statusOptions,
	ruleOptions,
	groupOptions,
	deptOptions,
	dataLimitTypeOptions,
	skuRegionOptions,
	queryParams,
	tableData,
	deptUserList,
	formData,
	rules,
	dialog,
	warehouses,
	ruleFormOptions,
	shopTreeData,
	shopTreeProps,
	storeTreeData,
	storeTreeProps,
} = toRefs(state);

const { proxy } = getCurrentInstance();
function handleQuery() {
	if (state.queryParams.searchType == "1") {
		state.queryParams.name = state.queryParams.searchKeywords;
		state.queryParams.account = "";
	} else {
		state.queryParams.account = state.queryParams.searchKeywords;
		state.queryParams.name = "";
	}
	globalTable.value.loadTable(state.queryParams);
}
function warehouseList() {
	warehouseAPI.getSelfWarehouseList().then(res => {
		state.warehouses = res.data
	})
}

function changeDept(deptId) {
	warehouseAPI.getUserByDeptId(deptId).then(res => {
		state.deptUserList = res.data
	})
}

// Load shop tree data
function loadShopTreeData() {
	return userShopTree({}).then(res => {
		const treeSource = res.data && Array.isArray(res.data) ? res.data : [];
		state.shopTreeData = transformShopTreeData(treeSource);
		state.storeTreeData = transformStoreTreeData(treeSource);
		syncStoreTreeSelection();
	}).catch(err => {
		console.error('Failed to load shop tree:', err);
		state.shopTreeData = [];
		state.storeTreeData = [];
	})
}
// Transform API data to tree structure
function transformShopTreeData(data) {
	if (!data || !Array.isArray(data)) {
		return [];
	}
	return data.map((platform, index) => {
		const platformId = platform.platformCode || `platform_${index}`;
		const shopList = platform.shopList || [];

		return {
			id: platformId,
			label: platform.platformName || '未知平台',
			disabled: true, // Platform nodes are not selectable
			children: shopList.map(shop => {
				return {
					id: parseInt(shop.id), // Convert string ID to number
					label: shop.shopName || shop.shopAlias || '未知店铺',
					site: shop.site || '',
				}
			})
		}
	}).filter(platform => platform.children && platform.children.length > 0);
}
// Transform API data for store tree (string ids to align with formData.groups)
function transformStoreTreeData(data) {
	if (!data || !Array.isArray(data)) {
		return [];
	}
	return data.map((platform, index) => {
		const platformKey = platform.platformCode ? `platform_${platform.platformCode}` : `platform_${index}`;
		const shopList = platform.shopList || [];
		return {
			id: platformKey,
			label: platform.platformName || '未知平台',
			children: shopList.map(shop => ({
				id: shop.id !== undefined && shop.id !== null ? String(shop.id) : `shop_${platformKey}_${shop.shopAlias || shop.shopName || 'unknown'}`,
				label: shop.shopName || shop.shopAlias || '未知店铺',
				site: shop.site || '',
			}))
		}
	}).filter(platform => platform.children && platform.children.length > 0);
}
// Handle tree check event
function handleShopTreeCheck(data, checked) {
	const checkedKeys = shopTreeRef.value.getCheckedKeys(true); // Get leaf nodes only
	state.formData.warehouseIds = checkedKeys.filter(key => typeof key === 'number');
}
function handleStoreTreeCheck() {
	if (!storeTreeRef.value) return;
	const checkedNodes = storeTreeRef.value.getCheckedNodes(true);
	state.formData.groups = checkedNodes
		.map(node => node.id)
		.filter(id => id !== undefined && id !== null)
		.map(id => id.toString());
}
function syncStoreTreeSelection() {
	nextTick(() => {
		if (!storeTreeRef.value) return;
		const keys = Array.isArray(state.formData.groups) ? state.formData.groups.map(item => item != null ? item.toString() : item) : [];
		storeTreeRef.value.setCheckedKeys(keys);
	});
}


function cancel() {
	resetForm();
	state.dialog.visible = false;
  state.dialog.title = '新增账号';
}
function resetForm() {
	dataFormRef.value.resetFields();
	state.formData = {
		name: '',
		account: "",
		password: '',
		state: true,
		losingEffect: '',
		disable: false,
		deptid: '',
		groups: [],
		roles: [],
		datalimits: [],

	};
	var date = new Date();
	date.setTime(date.getTime() + 3600 * 1000 * 24 * (3000));
	state.formData.losingEffect = date;
	state.formData.groups = [];
	initGroup();
}
function initGroup() {
	state.groupOptions.forEach(item => {
		state.formData.groups.push(item.id);
		if (item.id != "0") {
			item.disable = true;
		}
	})
}
function submitForm() {
	dataFormRef.value.validate((isValid) => {
		if (isValid) {
			let deptid = state.formData.deptid;
			if (!deptid) {
				ElMessage.error('部门不能为空 ！');
				return
			}
			if (state.formData.groups.includes("0")) {
				state.formData.groups = [];
			}
			// if (!state.formData.superiorId){
			//   ElMessage.error('上级不能为空 ！');
			//   return
			// }
			if (state.formData.id) {
				updateUser(state.formData.id, state.formData).then(res => {
					ElMessage.success('修改成功');
					state.dialog.visible = false;
					handleQuery();
				});
			} else {
				if (!state.formData.password) {
					state.formData.password = state.formData.account.trim() + "aussie";
				}
				addUser(state.formData).then(res => {
					ElMessage.success('保存成功');
					state.dialog.visible = false;
					handleQuery();
				})
			}

		}
	});
}
function resetQuery() {
	queryFormRef.value.resetFields();
	state.queryParams = {
		status: "0", name: '', roleid: "", searchType: "1", searchKeywords: ""
	};
	// handleQuery()
}
async function handleUpdate(index, row) {

	console.log(row)


	await changeDept(row.deptId);


	getUserFormData(row.id).then(res => {
		state.formData.id = res.data.id;
		state.formData.name = res.data.userinfo.name;
		state.formData.email = res.data.userinfo.email;
		state.formData.account = res.data.account;
		state.formData.password = res.data.password;
		state.formData.state = res.data.state;
		state.formData.disable = res.data.disable;
		state.formData.losingEffect = new Date(res.data.losingeffect);
		state.formData.deptid = res.data.deptid;
		state.formData.superiorId = res.data.superiorId;
		state.formData.groups = Array.isArray(res.data.groups) ? res.data.groups.map(item => item != null ? item.toString() : item) : [];
		state.formData.roles = res.data.roles;
		state.formData.datalimits = res.data.datalimits;
		state.formData.warehouseIds = res.data.warehouseIds;
		state.formData.skuRegions = res.data.skuRegions;
		// userSelectList({}).then(res => {
		// 	var group = [];
		// 	state.groupOptions = group.concat(res.data);
		// })

		// Load tree data for shop & warehouse tabs
		loadShopTreeData();

		state.dialog.visible = true;
    state.dialog.title = '编辑账号';
	});
}

async function handleCopy(row) {
  await changeDept(row.deptId);

  getUserFormData(row.id).then(res => {
    state.formData.name = '';
    state.formData.email = '';
    state.formData.account = '';
    state.formData.password = '';
    state.formData.state = res.data.state;
    state.formData.disable = res.data.disable;
    state.formData.losingEffect = new Date(res.data.losingeffect);
    state.formData.deptid = res.data.deptid;
    state.formData.superiorId = res.data.superiorId;
    state.formData.groups = Array.isArray(res.data.groups) ? res.data.groups.map(item => item != null ? item.toString() : item) : [];
    state.formData.roles = res.data.roles;
    state.formData.datalimits = res.data.datalimits;
    state.formData.warehouseIds = res.data.warehouseIds;
	state.formData.skuRegions = res.data.skuRegions;
    loadShopTreeData();
    state.dialog.visible = true;
    state.dialog.title = '复制账号';
  });
}
function handleSelectionChange(selection) {
	state.ids = selection.map((item) => item.id);
	state.single = selection.length !== 1;
	state.multiple = !selection.length;
}
function loadTableData(param) {
	listUserPages(param).then(res => {
		state.tableData.records = res.data.records
		state.tableData.total = res.data.total
	})
}

function handleEnable() {
	var myids = state.ids.join(",");
	enableUsers(myids).then(res => {
		ElMessage.success('启用成功');
		handleQuery();
	});
}

function handleDisable() {
	var myids = state.ids.join(",");
	disableUsers(myids).then(res => {
		ElMessage.success('禁用成功');
		handleQuery();
	})
}

function handleDelete() {
	var myids = state.ids.join(",");
	ElMessageBox.confirm(
		'你确定要删除选中的用户吗？',
		'用户删除',
		{
			confirmButtonText: '确认',
			cancelButtonText: '取消',
			type: 'warning',
		}
	)
		.then(() => {
			deleteUsers(myids).then(res => {
				ElMessage.success('删除成功');
				handleQuery();
			})

		})

}
//方法
function handleAdd() {
	state.formData = {
		name: "",
		account: "",
		password: "",
		state: true,
		losingEffect: '',
		disable: false,
		deptid: '',
		groups: [],
		roles: [],
		datalimits: [],

	};
	var date = new Date();
	date.setTime(date.getTime() + 3600 * 1000 * 24 * (3000));
	state.formData.losingEffect = date.format("yyyy-MM-dd");;
	state.dialog.visible = true
  state.dialog.title = '新增账号';
	// userSelectList({}).then(res => {
	// 	var group = [];
	// 	state.groupOptions = group.concat(res.data);
	// 	// initGroup();
	//
	// })

	// Load shop tree data for warehouse tab
	loadShopTreeData();
}

function groupChange() {
	if (state.formData.groups.includes("0")) {
		state.groupOptions.forEach(item => {
			if (!state.formData.groups.includes(item.id)) {
				state.formData.groups.push(item.id);
			}
			if (item.id != "0") {
				item.disable = true;
			}
		})
	} else {
		state.groupOptions.forEach(item => {
			if (item.disable && item.id != "0") {
				var index = state.formData.groups.indexOf(item.id);
				state.formData.groups = state.formData.groups.slice(index + 1, 1);
			}
			item.disable = false;
		})
	}
}
function loadDeptData() {
	const deptOptions = [];
	listSelectDepartments().then((response) => {
		const rootDeptOption = {
			value: '0',
			label: '顶级部门',
			children: response.data,
		};
		deptOptions.push(rootDeptOption);
		state.deptOptions = deptOptions;
	});
}
onMounted(() => {
	warehouseList();
	proxy.listDictsByCode("user_status").then(res => {
		state.statusOptions = res.data;
		// state.queryParams.status="0";
		listRole().then(res => {
			state.ruleOptions = res.data;
			state.ruleFormOptions = res.data;
			handleQuery();
		})
	});
	// proxy.listDictsByCode("limit_data_type").then(res => {
	// 	console.log(res.data)
	// 	state.dataLimitTypeOptions = res.data;
	// });

	proxy.listDictsByCode("SKU_REGION").then(res => {
		console.log(res.data)
		state.skuRegionOptions = res.data;
	});

	// groupApi.getAmazongroupList().then(res=>{
	// 	var group=[{id:'0',name:'不限制',disable:false}];
	// 	state.groupOptions=group.concat(res.data);
	// 	initGroup();
	// });
	loadDeptData();
})

watch(() => state.dialog.visible, (visible) => {
	if (visible) {
		syncStoreTreeSelection();
	}
});


</script>
<style scoped="scoped">
.tag-mr {
	margin-right: 4px;
	margin-bottom: 4px;
	display: inline-block
}

.roles-container {
	display: flex;
	flex-wrap: wrap;
	gap: 4px;
	align-items: center;
}

.con-header .el-form--inline .el-form-item {
	margin-right: 0px;
}

.con-header .el-form-item--default {
	margin-bottom: 0;
}

.custom-tree-node {
	display: flex;
	align-items: center;
	gap: 8px;
}

.tree-node-label {
	font-weight: 500;
}

.tree-node-site {
	font-size: 12px;
	color: #909399;
	background: #f4f4f5;
	padding: 2px 6px;
	border-radius: 3px;
}

.tree-wrapper {
	border: 1px solid #e4e7ed;
	border-radius: 4px;
	padding: 8px 12px;
	max-height: 320px;
	overflow: auto;
	background-color: #fafafa;
}

.permission-tree :deep(.el-tree-node__content) {
	height: 32px;
}

.permission-item {
	width: 100%;
	align-items: flex-start;
}

.permission-tabs {
	width: 100%;
}

.permission-tabs :deep(.el-tabs__content) {
	padding: 12px;
}
</style>
