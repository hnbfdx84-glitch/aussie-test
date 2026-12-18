<template>
	<div class="con-header">
		<el-row>
			<el-space>
				<el-button @click="addTran" type="primary" class="im-but-one">
					<plus theme="outline" size="18" fill="#fff" :strokeWidth="4" />
					<span>添加物流商编码映射</span>
				</el-button>

				<el-button @click="removeTran" type="danger"><el-icon>
						<Delete />
					</el-icon>删除</el-button>

				<el-input v-model="searchKeywords" @change='refreshTable' placeholder="平台映射编码/物流商编码"
					class="input-with-select" style="width: 300px">

					<template #append>
						<el-button @click='refreshTable' type="primary" class="im-but-one">
							<el-icon>
								<Search />
							</el-icon>
						</el-button>
					</template>
				</el-input>
			</el-space>

		</el-row>
	</div>
	<el-row>
		<el-col :span="24">
			<GlobalTable ref="globalTable" :tableData="tableData" height="calc(100vh - 252px)"
				@loadTable="loadTableData" :stripe="true" @selectionChange="selectionChange">
				<template #field>
					<el-table-column type="selection" width="38" />
					<el-table-column prop="mapCode" label="平台映射编码" />
					<el-table-column prop="logisticsCode" label="物流商编码" />
					<el-table-column prop="carrierCode" label="物流商映射编码" />
					<el-table-column prop="carrierName" label="物流商映射名称" />
					<el-table-column prop="shoppingService" label="仓库映射JSON" />
					<el-table-column prop="thirdCarrierCode" label="第三方物流商映射编码" />
					<el-table-column prop="thirdCarrierName" label="第三方物流商映射编码名称" />
					<el-table-column prop="thirdShippingService" label="第三方物流服务" />
					<el-table-column prop="track718CarrierCode" label="Track718服务商编码" />
					<el-table-column prop="operate" label="操作" width="140">
						<template #default="scope">
							<el-button class='el-button--blue'
								@click="editTranInfo(scope.$index, scope.row)">编辑</el-button>
							<el-button class='el-button--blue' @click="delTranInfo(scope.row)">删除</el-button>
						</template>
					</el-table-column>
				</template>
			</GlobalTable>
		</el-col>
	</el-row>



	<!-- 新增物流商编码映射弹窗表单 -->
	<el-dialog title="新增/编辑" v-model="visible" width="670px" draggable @close="cancel">
		<el-form ref="dataFormRef" :model="formData" label-width="170px">
			<el-form-item label="平台映射编码" prop="mapCode" :rules="{ required: true, message: '平台映射编码不能为空' }">
				<el-input clearable v-model="formData.mapCode" placeholder="平台映射编码" />
			</el-form-item>
			<el-form-item label="物流商编码" :rules="{ required: true, message: '物流商编码不能为空' }" prop="logisticsCode">
				<el-input clearable v-model="formData.logisticsCode" placeholder="物流商编码" />
			</el-form-item>
			<el-form-item label="物流商映射编码" prop="carrierCode">
				<el-input clearable v-model="formData.carrierCode" placeholder="物流商映射编码" />
			</el-form-item>

			<el-form-item label="物流商映射名称" prop="carrierName">
				<el-input clearable v-model="formData.carrierName" placeholder="物流商映射名称" />
			</el-form-item>
      <el-form-item label="Track718物流商编码" prop="track718CarrierCode">
        <el-select 
          v-model="formData.track718CarrierCode" 
          filterable
          remote
          reserve-keyword
          placeholder="请输入关键词搜索"
          :remote-method="remoteSearch"
          :loading="searchLoading"
          clearable
        >
          <el-option 
            v-for="item in track718Company" 
            :key="item.id" 
            :label="item.cnName" 
            :value="item.logiCode"
          >
          </el-option>
        </el-select>
      </el-form-item>
			<el-form-item label="仓库映射JSON" prop="shoppingService">
				<el-input clearable v-model="formData.shoppingService" placeholder="仓库映射JSON" type="textarea"
					:autosize="{ minRows: 1, maxRows: 3 }" />
			</el-form-item>
			<el-form-item label="第三方物流商映射编码" prop="thirdCarrierCode">
				<el-input clearable v-model="formData.thirdCarrierCode" placeholder="第三方物流商映射编码" />
			</el-form-item>
			<el-form-item label="第三方物流商映射名称" prop="thirdCarrierName">
				<el-input clearable v-model="formData.thirdCarrierName" placeholder="第三方物流商映射名称" />
			</el-form-item>
			<el-form-item label="第三方物流服务" prop="thirdShippingService">
				<el-input clearable v-model="formData.thirdShippingService" placeholder="第三方物流服务" />
			</el-form-item>
		</el-form>
		<template #footer>
			<div class="dialog-footer">
				<el-button @click="cancel">取消</el-button>
				<el-button type="primary" @click="submitForm">确定</el-button>
			</div>
		</template>
	</el-dialog>
</template>

<script>
import { Help, Plus } from '@icon-park/vue-next';
import { Delete, Edit, Search } from '@element-plus/icons-vue'
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import GlobalTable from "@/components/Table/GlobalTable/index.vue";
import { ElForm, ElMessage, ElMessageBox } from 'element-plus'
import transportationApi from '@/api/erp/ship/transportationApi.js';
import logiAPI from '@/api/erp/logistics/index';
import downloadTemplateFileApi from '@/api/erp/common/downloadTemplateFileApi.js';
import { CheckInputFloat, CheckInputIntLGZero } from "@/utils";
import { deleteClients } from "@/api/sys/admin/client";

export default {
	name: 'translist2',
	methods: { CheckInputFloat, CheckInputIntLGZero },
	components: { ElForm, Plus, Edit, Delete, GlobalTable, Search, Help, },
	setup() {
		let globalTable = ref(GlobalTable);
		let tableData = reactive({ records: [], total: 0 })
		let mydate = ref();
		let formData = ref({});
		let myfile = ref();
		let dataFormRef = ref()
    let track718Company = ref([])
    let searchLoading = ref(false)
		let visible = ref(false);
		let downloadVisiable = ref(false);
		let uploadVisiable = ref(false);
		let uploadtype = ref('add');
		let title = ref('导入');
		let myparams = { 'isdelete': false, search: "" };
		let searchKeywords = ref("");
		let isdelete = ref(false);
		let router = useRouter();
		let headers = ref({ "Content-Type": "multipart/form-data" })
		onMounted(() => {
			refreshTable();
			// getMapList();
      track718LogiCompnay("")

		})



    function track718LogiCompnay(data){
      transportationApi.getTrack718LogiCompnay(data).then(res=>{
        searchLoading.value = false
        track718Company.value = res.data
      })
    }

    // 远程搜索方法
    function remoteSearch(query) {
      if (query !== '') {
        searchLoading.value = true
        track718LogiCompnay( query)
      } else {
        track718Company.value = []
      }
    }

		function getMapList(data) {
			logiAPI.getMapList(data).then(res => {
				tableData.records = res.data.records
				tableData.total = res.data.total
			})
		}
		function cancel() {
			visible.value = false
		}
		function addTran() {
			visible.value = true
			formData.value = {}
		}
		function submitForm() {
			dataFormRef.value.validate((isValid) => {
				if (isValid) {
					logiAPI.editLogisticMap(formData.value).then(res => {
						visible.value = false
						ElMessage.success('操作成功');
						refreshTable();
					}).catch(e => {
						visible.value = false
						refreshTable();
					})
				}
			})
		}
		let selectRows = ref([])
		function selectionChange(val) {
			selectRows.value = val
		}
		function removeTran() {
			if (selectRows.value == '') {
				ElMessage.error('请勾选要删除的信息!');
				return;
			}
			ElMessageBox.confirm(
				'您确定要删除该物流编码映射信息吗?',
				'删除物流编码映射',
				{
					confirmButtonText: '确定',
					cancelButtonText: '取消',
					type: 'warning',
				}
			).then(() => {
				let ids = "";
				selectRows.value.forEach((item) => {
					if (ids == "") {
						ids = item.id;
					} else {
						ids = ids + "," + item.id;
					}
				})
				let param = { "ids": ids };
				transportationApi.deleteCompany(param).then(() => {
					ElMessage.success('删除成功');
					refreshTable();
				})
			}).catch(() => {
				ElMessage.info('取消操作');
			})
		}
		function refreshTable() {
			myparams.isdelete = isdelete.value;
			myparams.search = searchKeywords.value;
			globalTable.value.loadTable();
		}


		function loadTableData(param) {
			param.isdelete = myparams.isdelete;
			param.search = myparams.search;
			getMapList(param);
		}
		function editTranInfo(index, row) {
			visible.value = true
			formData.value = row
      track718LogiCompnay(row.track718CarrierCode)
		}
		function delTranInfo(row) {
			ElMessageBox.confirm('确认删除已选中的数据项?', '警告', {
				confirmButtonText: '确定',
				cancelButtonText: '取消',
				type: 'warning',
			}).then(() => {
				logiAPI.delMap({ id: row.id }).then(res => {
					ElMessage.success('删除成功');
					refreshTable();
				})
			}).catch(() => ElMessage.info('已取消删除'));
		}



		function downloadExcel() {
			transportationApi.downloadList({ 'search': myparams.search, 'mydate': mydate.value });
			downloadVisiable.value = false
		}

		function showTranInfo(index, row) {
			router.push({
				path: '/transportation/details',
				query: {
					id: row.id,
					title: "物流编码映射详情",
					path: '/transportation/details',
				}
			})
		}
		function uploadTransFile() {
			let FormDatas = new FormData()
			FormDatas.append('file', myfile.value);
			FormDatas.append('type', uploadtype.value);
			transportationApi.uploadTransFile(FormDatas).then(function (res) {
				ElMessage.success('上传成功');
				uploadVisiable.value = false;
				refreshTable();
			})
		}


		//文件上传之前
		function beforeUpload(file) {
			if (file.type != "" || file.type != null || file.type != undefined) {
				//截取文件的后缀，判断文件类型
				const FileExt = file.name.replace(/.+\./, "").toLowerCase();
				//计算文件的大小
				const isLt5M = file.size / 1024 < 50; //这里做文件大小限制
				//如果大于50M
				if (!isLt5M) {
					ElMessage.error('上传文件大小不能超过 50KB!!');
					return false;
				} else {
					return true;
				}
			}
		}
		function uploadFile(item) {
			//上传文件的需要formdata类型;所以要转
			myfile.value = item.file;
		}
		function downloadTemp() {
			downloadTemplateFileApi.downExcelTemp({ "ftype": 'transdetail' });
		}
		return {
			loadTableData, globalTable, tableData, refreshTable, searchKeywords, isdelete,
			addTran, showTranInfo, selectRows, removeTran,
			selectionChange, editTranInfo, mydate, submitForm,
			downloadVisiable, uploadVisiable, uploadtype, title,track718Company,
			downloadExcel, uploadTransFile, downloadTemp, beforeUpload, uploadFile, formData, visible, cancel, dataFormRef, delTranInfo,
			remoteSearch, searchLoading
		}
	}
}
</script>

<style></style>