<template>
  <div class="main-sty el-white-bg">
    <el-form  :inline="true">
      <el-form-item prop="name" label="SKU">
        <el-input
          v-model="queryParams.searchSku"
          clearable
          placeholder="产品SKU"
        />
      </el-form-item>
      <el-form-item prop="name" label="名称">
        <el-input
            v-model="queryParams.searchName"
            clearable
            placeholder="产品名称"
        />
      </el-form-item>
      <el-form-item prop="name" label="仓库" >
        <el-select
            v-model="queryParams.warehouseCode"
            placeholder="选择仓库"
            style="width: 240px"
            clearable
            filterable
        >
          <el-option
              v-for="item in state.warehouseList"
              :key="item.id"
              :label="item.name"
              :value="item.number"
          />
        </el-select>
      </el-form-item>
      <el-form-item prop="thirCreated" label="同步仓库" >
        <el-select
            v-model="queryParams.thirCreated"
            placeholder="是否已同步到仓库"
            style="width: 200px"
            filterable
        >
          <el-option
              v-for="item in [{'code':null,'name':'全部'},{'code':1,'name':'已同步'},{'code':0,'name':'未同步'}]"
              :key="item.code"
              :label="item.name"
              :value="item.code"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary"  @click="handleQuery">
          <span>查询</span>
        </el-button>
		 <el-button v-hasPerm="'erp:sku:warehouse:relation:add'" type="primary"  @click="handleAdd">
				    <plus theme="outline" size="18" fill="#fff" :strokeWidth="1"/>
				    <span>添加绑定</span>
		 </el-button>
<!--        <el-button type="primary" :disabled="single" class="im-but-one" @click="pushSkuByBatch">-->
<!--          <span>批量同步SKU到仓库</span>-->
<!--        </el-button>-->
        <el-button v-hasPerm="'erp:sku:warehouse:relation:import'"  type="primary" :icon="Upload" class="im-but-one" @click="openUpload">
          <span>导入</span>
        </el-button>
      </el-form-item>
    </el-form>



    <div class="nested-table">
      <GlobalTable
        height="calc(100vh - 220px)"
        :queryParams="queryParams"
        @loadTable="loadtableData"
        :defaultSort="{ prop: 'opttime', order: 'descending' }"
        @selectionChange="handleSelectionChange"
        :stripe="true"
        style="width: 100%;margin-bottom:16px;">
        <template #field>
          <!-- <el-table-column type="selection" width="30" /> -->
<!--          <el-table-column type="index" width="30" />-->
<!--          <el-table-column fixed type="selection" width="38" />-->
<!--          <el-table-column prop="image" label="产品图片" width="100">-->
<!--            <template #default="sub">-->
<!--              <el-image-->
<!--                  style="width: 50px; height: 50px"-->
<!--                  :src="sub.row.image"-->
<!--                  fit="cover"-->
<!--                  :preview-src-list="[sub.row.image]">-->
<!--                <template #error>-->
<!--                  <div class="image-slot">暂无图片</div>-->
<!--                </template>-->
<!--              </el-image>-->
<!--            </template>-->
<!--          </el-table-column>-->
          <el-table-column  type="selection" width="38" />
          <el-table-column prop="skuCode" min-width="200"  label="仓库SKU" :show-overflow-tooltip="true" />
          <el-table-column prop="skuName" min-width="100" label="产品名称" :show-overflow-tooltip="true"  />
          <el-table-column label="仓库信息" min-width="1000">
            <template #default="scope">
              <el-table class="my-custom-header" :data="scope.row.details" style="width: 100%" size="small" border>
                <el-table-column prop="warehouseName" label="仓库名称" width="100" />
                <el-table-column prop="warehouseCode" label="仓库编码" width="100" />
                <el-table-column prop="quantity" label="是否已同步到仓库" width="60" >
                  <template #default="sub">
                    <span v-if="sub.row.thirCreated == 1">
                      <span style="color: green">已同步</span>
                    </span>
                    <span v-else>
                      <span style="color: red">未同步</span>
                    </span>
                  </template>
                </el-table-column>
                <el-table-column prop="quantity"  label="是否启用" width="60" >
                  <template #default="sub">
                    <span v-if=" sub.row.disabled === 1">
                      <span style="color: red">已停用</span>
                    </span>
                    <span v-else>
                      <span style="color: green">启用</span>
                    </span>
                  </template>
                </el-table-column>
                <el-table-column prop="materialSynRemak" label="同步仓库信息" width="100" >
                  <template #default="scope">
                    <el-tooltip class="item" effect="dark" :content="scope.row.materialSynRemak" placement="top">
                      <div>{{ scope.row.materialSynRemak }}</div>
                    </el-tooltip>
                  </template>
                </el-table-column>
                <el-table-column prop="quantity" label="操作" width="150" fixed="right" >
                  <template  #default="su">

                    <el-button v-hasPerm="'erp:sku:warehouse:relation:start'" v-if="su.row.disabled == null || su.row.disabled === 0" :loading="scope.$index+'_'+su.$index === state.opStopLoading" type="danger" @click="del(su.row,1,scope.$index,su.$index)" >停用</el-button>
                    <el-button v-hasPerm="'erp:sku:warehouse:relation:start'" v-else type="success" @click="del(su.row,0)" >启用</el-button>
                    <el-button v-hasPerm="'erp:sku:warehouse:relation:sync'" v-if="su.row.thirCreated === 0" :loading="scope.$index+'_'+su.$index === state.pushSkuLoading" type="danger" @click="syncSkuToThirWarehouse(su.row,scope.$index,su.$index)"  >同步SKU到仓库</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </template>
          </el-table-column>
        </template>
      </GlobalTable>
    </div>



  </div>

  <el-dialog
      v-model="dialog.visible"
      :title="dialog.title"
      width="400px"
      @closed="cancel"
      draggable="true"
      :close-on-click-modal="false"
  >
    <el-form
        ref="dataFormRef"
        :model="formData"
        :rules="rules"
        label-width="90px"
    >
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="选择仓库" prop="number">
            <el-select
                v-model="state.warehouseId"
                placeholder="请选择要绑定的仓库"
                style="width: 100%"
                clearable
                filterable
            >
              <el-option
                  v-for="item in state.warehouseList"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <el-divider content-position="center">
        <template #default>
          <el-button type="primary" @click="addSku" size="small" class="im-but-one">
            <Plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>
            <span>添加仓库SKU</span>
          </el-button>
        </template>
      </el-divider>

      <el-row :gutter="0" v-for="(item, index) in state.inventoryWithValue" :key="index">
        <el-col :span="20">
          <el-form-item label="仓库SKU" :prop="`inventoryWithValue.${index}.sku`">
            <el-select
                v-model="item.sku"
                placeholder="请选择仓库SKU"
                style="width: 100%"
                clearable
                remote
                :remote-method="remoteMethod"
                filterable
            >
              <el-option
                  v-for="skuItem in state.skuSelectList"
                  :key="skuItem.id"
                  :label="skuItem.sku"
                  :value="skuItem.sku"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="2">
          <el-button 
            type="danger" 
            @click="decSku(index)"
            v-if="state.inventoryWithValue.length > 1"
          >
            <el-icon><Close /></el-icon>
          </el-button>
        </el-col>
      </el-row>
    </el-form>

    <template #footer>
      <el-button @click="dialog.visible=false">取消</el-button>
      <el-button type="primary" :loading="state.bandingLoading" @click="submitForm">确认</el-button>
    </template>
  </el-dialog>

  <UploadDialog ref="uploadDialogRef"  @upload="handleUpload"></UploadDialog>

</template>
<script>
    export default { name: "仓库地址" };
</script>
<script  setup>
// Vue依赖
import { onMounted, reactive, ref, toRefs ,cloneVNode  } from 'vue';
// API依赖
import warehouseAddressApi from '@/api/erp/warehouse/warehouseAddressApi.js';
import warehouseAPI from '@/api/erp/warehouse/warehouseApi.js';
import { inventoryList ,syncSkuToWarehouse ,skuBindingWarehouseList ,userSkuWarehouse ,skuWarehouseBind ,delSkuWarehouseBind } from '@/api/erp/warehouse/inventoryApi.js';
import {selectPlatformList} from "@/api/amazon/platform/platform"

// 组件依赖
import { Plus, Help, Close } from '@icon-park/vue-next';
import { ElForm, ElMessage, ElMessageBox } from 'element-plus';
import GlobalTable from "@/components/Table/GlobalTable/index.vue";

import WarehouseDialog from "@/views/erp/warehouse/base/warehouseDialog.vue"
import {Upload} from "@element-plus/icons-vue";
import UploadDialog from "@/components/Upload/uploadDialog.vue";
import listApi from "@/api/amazon/listing/listingApi";
import downloadFile from "@/utils/download-handler";
import {CheckInputFloat} from "@/utils";
import {changeWarehouse} from "@/api/erp/purchase/plan/planApi";
	  const queryFormRef = ref(ElForm);
	  const dataFormRef = ref(ElForm);
	  const uploadDialogRef = ref();
	  const state = reactive({
      bandingLoading: false,
	    // 选中ID数组
	    ids: [],
	    // 非单个禁用
	    single: true,
		  handlerid:"",
      warehouseId:"",
      selection: [],
      inventoryWithValue: [{}],
	    // 表格树数据
	    tableData: {records:[],total:0},
      pushSkuLoading: null,
      opStopLoading: null,
      buttonIndex : -1,
	    // 弹窗属性
	    dialog: { visible: false },
		warehouseDailog:{visible: false},
	    // 查询参数
	    queryParams: {status:1,name:'',search:"",thirCreated: null,warelist:[]},
	    // 表单数据
	    formData: {},
      platformList: [],
      warehouseList:[],
      skuIdList: [],
      skuSelectList: [],
      warehouseIdList: [],
	  });
const getTableDataWithTotal = (details) => {
  const totalRow = {
    isTotal: true,
    name: '产品小计',
    quantity: `${getProductTotal(details, 'quantity')}`,
    turnoverDays: `${getProductTotal(details, 'quantity')}`,
    total: getProductTotal(details, 'quantity')
  }
  return [...details, totalRow]
}




const getProductTotal = (details, field) => {
  return details.reduce((sum, item) => {
    const value = typeof item[field] === 'string' ?
        parseInt(item[field]) || 0 :
        (typeof item[field] === 'number' ? item[field] : 0)
    return sum + value
  }, 0)
}


function pushSkuByBatch(){


  if (!queryParams.warehouseCode){
     ElMessage.error("请先选择要绑定的仓库");return
  }

  for (let i = 0; i < state.selection.length; i++) {

  }



}


function openUpload(){
  uploadDialogRef.value.show({action:"/erp/api/v1/variant/sku/dowloadMskuTemp",'template':"sku_warehouse_relation_tmp",'title':"SKU仓库关联关系导入"});
}

function handleUpload(formDatas){
  warehouseAPI.uploadMskuFile(formDatas).then(res=>{
    if ("error" === res.headers.flag){
      ElMessage.error("上传有误,详情请看Excel附件 ！")
      downloadFile.downloadError(res.data,"errorinfo.xlsx")
    }else {
      ElMessage.success("上传成功！");
    }
    handleQuery();
    uploadDialogRef.value.hide();
    // location.reload();

  }).catch(e=>{
    handleQuery();
    uploadDialogRef.value.hide();
  });

}

const {
	    single,
	    queryParams,
	    formData,
	    rules,
      selection,
	    dialog,platformList,
		warehouseDailog,
	  } = toRefs(state);


  function remoteMethod(val){
    userSkuWarehouseSelect({search: val});
  }

  function addSku(){
    state.inventoryWithValue.push({})
  }

  function decSku(index){
    var len = state.inventoryWithValue.length;
    if (len <= 1) {
      ElMessage.error("至少需要保留一项 ！");
      return;
    }
    for (let i = 0; i < len; i++) {
      if (i === index){
          state.inventoryWithValue.splice(index,1);
          break
      }
    }
  }

function syncSkuToThirWarehouse(row,idx1,idx2){
  state.pushSkuLoading = idx1+"_"+idx2
  let obj = {
    mids: [row.materialid],
    warehouseCode: row.warehouseCode
  }
  syncSkuToWarehouse(obj).then(res=>{
    state.pushSkuLoading = null;
    if (res.code === 201){
      handleQuery();
      ElMessage.success("同步成功");
    }else {
      handleQuery();
      ElMessage.info(res.msg);
    }
  }).catch(e=>{
    // ElMessage.info(e.message);
    state.pushSkuLoading = null;
    handleQuery();
  })
}

    function del(row,op,idx1,idx2){
      let title = op === 0 ? "启用" : "停用";
      ElMessageBox.confirm(`确认${title}已选中的数据项?`, '警告', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }).then(() => {
        state.opStopLoading = idx1+"_"+idx2;
        delSkuWarehouseBind({id:row.id,op:op}).then(res=>{
          ElMessage.success('操作成功');
          state.opStopLoading = null;
          handleQuery();
        })
     })
     .catch(() => {
       ElMessage.info('已取消删除');
       state.opStopLoading = null;
     });
    }

    //切换仓库
    function warehouseChange(val){
      // handleQuery();

      return
    }

    function selectPlatform() {
      selectPlatformList({}).then(res=>{
          state.platformList = res.data
      })
    }

    function userSkuWarehouseSelect(data){
      userSkuWarehouse(data).then(res=>{
        state.skuSelectList = res.data
      })
    }

	  /**
	   * 查询
	   */
	  function handleQuery() {
	     state.queryParams.searchSession=new Date();  
	  }
	  function warehouseList(){
      warehouseAPI.getSelfWarehouseList().then(res=>{
        state.warehouseList = res.data
      })
    }
	  function handleClose(){
		  state.warehouseDailog.visible=false;
	  }


	  function loadtableData(params,callback){
      //请求库存数据
      // SaleInventoryList(params).then(callback);
      skuBindingWarehouseList(params).then(callback);
	  }

	  
	  
	  function handleSelectionChange(selection) {
	    state.ids = selection.map((item) => item.id);
	    state.single = selection.length === 0;
      state.selection = selection
	  }
	  
	  /**
	   * 添加
	   */
	  function handleAdd(row) {
	    state.formData.id = undefined;
	    state.dialog = {
	      title: 'SKU绑定仓库',
	      visible: true,
	    };
	  }


	  
	  /**
	   * 修改
	   */
	  async function handleUpdate(row) {
	    const id = row.id || state.ids;
	    state.dialog = {
	      title: '修改地址',
	      visible: true,
	    };
	    warehouseAddressApi.detailWarehouseAddress(id).then((response) => {
	      state.formData = response.data;
	    });
	  }
	  
	  /**
	   * 部门表单提交
	   */
	  function submitForm() {
      dataFormRef.value.validate((valid) => {
        if (!state.warehouseId) {
          ElMessage.error("请选择仓库 ！")
          return
        }
        var len = state.inventoryWithValue.length;
        for (let i = 0; i < len; i++) {
          let obj = state.inventoryWithValue[i];
          if (!obj.sku) {
            ElMessage.error("sku不可为空 ！")
            return;
          }
        }
        state.bandingLoading = true
        skuWarehouseBind({
          wareId: state.warehouseId,
          inventoryWithValue: state.inventoryWithValue,
        }).then(res => {
          state.bandingLoading = false
          ElMessage.success("操作成功 ！")
          dialog.value.visible = false;
          handleQuery();
        }).catch(e => {
          state.bandingLoading = false
          dialog.value.visible = false;
          handleQuery();
        })
      })
    }

	  onMounted(() => {
	    handleQuery();
      warehouseList();
      selectPlatform();
      userSkuWarehouseSelect({});
	  });
	  

</script>
<style scoped="scoped">

.my-custom-header{
  margin-bottom: 0 !important;
}


.nested-table {
  padding: 20px;
}

.image-slot {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 50px;
  height: 50px;
  background: #f5f7fa;
  color: #909399;
  font-size: 12px;
}

.el-table {
  margin-bottom: 20px;
}

:deep(.el-table__expanded-cell) {
  padding: 20px 50px !important;
}

:deep(.el-table__expand-icon) {
  margin-right: 10px;
}

.el-form--inline .el-form-item{
	margin-right:8px;
}

/* SKU绑定弹窗样式 */
.el-form-item {
  margin-bottom: 18px;
}
</style>
