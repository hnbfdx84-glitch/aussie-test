<template>
  <div class="main-sty el-white-bg">
    <el-form ref="queryFormRef" :model="queryParams" :inline="true">

      <el-form-item>
		 <el-button type="primary" v-hasPerm="'erp:logistic:add'" class="im-but-one" @click="handleAdd">
				    <plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>
				    <span>添加物流</span>
		 </el-button>

        <el-button type="primary" v-hasPerm="'erp:freight:calc'" class="im-but-one" @click="handleAddFee">
          <plus theme="outline"  size="18" fill="#fff" :strokeWidth="4"/>
          <span>运费试算</span>
        </el-button>
      </el-form-item>
      <el-form-item prop="name" label="仓库">
        <el-select
            v-model="queryParams.warehouseId"
            placeholder="选择仓库"
            style="width: 240px"
            clearable
            filterable
            @change="warehouseChange"
        >
          <el-option
              v-for="item in state.warehouseList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
          />
        </el-select>
      </el-form-item>

    </el-form>



    <div class="nested-table" >
      <GlobalTable
        height="calc(100vh - 220px)"
        :queryParams="queryParams"
        @loadTable="loadtableData"
        :defaultSort="{ prop: 'opttime', order: 'descending' }"
        @selectionChange="handleSelectionChange"
        :stripe="true"

        style="width: 100%;margin-bottom:16px;">
        <template #field>
          <el-table-column type="index" width="50" />
          <el-table-column prop="productInfo" label="产品信息" width="300">
            <template #default="scope">
              <div>仓库名称: {{ scope.row.name }}</div>
            </template>
          </el-table-column>
          <el-table-column label="物流渠道" min-width="1000">
            <template #default="scope">
              <el-table :data="scope.row.details" style="width: 100%" size="small" border>
                <el-table-column prop="logName" label="物流名称" width="100">
                  <template #default="{ row }">
                    <span >{{ row.logName }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="disabled" v-hasPerm="'erp:logistic:start'" label="是否启用" width="100">
                  <template #default="{ row }">
                    <el-switch @change="(e)=>changeLogiStatus(e,row)" v-model="row.disabled" />
                  </template>
                </el-table-column>
                <el-table-column prop="disabled"  label="操作" width="100">
                  <template #default="{ row }">
<!--                    <el-switch @change="(e)=>changeLogiStatus(e,row)" v-model="row.disabled" />-->

                    <el-button type="danger" v-hasPerm="'erp:binding:del'" @click="delflag(row)"> 删除</el-button>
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
      :title="dialog.title"
      v-model="dialog.visible"
      width="600px"
      @closed="cancel"
  >
    <el-form
        ref="dataFormRef"
        :model="formData"
        :rules="rules"
        label-width="80px"
    >
      <el-form-item label="选择仓库" prop="name">
        <el-select
            v-model="formData.warehouseId"
            placeholder="请选择仓库"
            clearable
            filterable
            @change="warehouseCg"
            style="width: 240px"
        >
          <el-option
              v-for="item in state.warehouseList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="物流选择" prop="number">
        <el-select
            v-model="formData.logis"
            multiple
            filterable
            placeholder="请选择物流"
            clearable
            remote
            :remote-method="remoteLogisti"
            style="width: 240px"
        >
          <el-option
              v-for="item in state.list"
              :key="item.id"
              :label="item.logiName"
              :value="item.id"
          />
        </el-select>
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="submitForm"> 确 定 </el-button>
        <el-button @click="cancel"> 取 消 </el-button>
      </div>
    </template>
  </el-dialog>


  <el-dialog
      :title="feeDialog.title"
      v-model="feeDialog.visible"
      width="1200px"
      @closed="cancelFee"
      draggable
  >
    <el-form
        ref="dataFeeFormRef"
        :model="formFeeData"
        :rules="rules"
        label-width="80px"
    >
      <!-- 仓库和仓库SKU一行 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="仓库" prop="name">
            <el-select
                v-model="formFeeData.warehouseId"
                placeholder="请选择仓库"
                clearable
                filterable
                style="width: 100%"
                @change="warehouseSwitch"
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
        <el-col :span="12">
          <el-form-item label="仓库SKU" prop="number">
            <el-select
                v-model="formFeeData.skuId"
                placeholder="请选择仓库SKU"
                clearable
                filterable
                style="width: 100%"
                remote
                :remote-method="remoteMethod"
                @change="selectMaterial"
            >
              <el-option
                  v-for="item in state.skuList"
                  :key="item.id"
                  :label="item.sku +' ('+ item.name+')'"
                  :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 地址信息两行 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="国家">
            <el-select v-model="formFeeData.country" filterable style="width: 100%">
              <el-option v-for="item in state.marketList" :key="item.market" :label="`${item.market}(${item.name})`" :value="item.market"></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="省/州">
            <el-input v-model="formFeeData.state" placeholder="省/州" clearable style="width: 100%" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="城市">
            <el-input v-model="formFeeData.cityName" placeholder="城市" clearable style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="邮编">
            <el-input v-model="formFeeData.postCode" placeholder="邮编" clearable style="width: 100%" />
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 规格信息两行 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="长(CM)">
            <el-input v-model="formFeeData.length" placeholder="长" clearable style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="宽(CM)">
            <el-input v-model="formFeeData.width" placeholder="宽" clearable style="width: 100%" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="高(CM)">
            <el-input v-model="formFeeData.height" placeholder="高" clearable style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="毛重(KG)">
            <el-input v-model="formFeeData.grossWeight" placeholder="毛重" clearable style="width: 100%" />
          </el-form-item>
        </el-col>
      </el-row>

    </el-form>

    <el-row>
      <el-col :span="24">
        <el-table :data="feeTable" style="width: 100%">
          <el-table-column prop="logiName" width="250" label="物流渠道"  >
            <template #default="scope">
                <el-tooltip class="item" effect="dark" :content="scope.row.logiName">
                  <span>{{scope.row.logiName}}</span>
                </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column prop="bw" width="80"  label="计费重"  />
          <el-table-column prop="zoneName" width="80"  label="分区"  />
          <el-table-column prop="logisticsFee" width="80" label="普通运费"  />
          <el-table-column prop="otherFee" width="80" label="其他费用" />
          <el-table-column prop="totalFee" width="80" label="总费用" />
          <el-table-column prop="isocode" width="80" label="币种" />
          <el-table-column prop="remark" width="250" label="详情" >
            <template #default="scope">
                <el-tooltip class="item" effect="dark" :content="scope.row.remark">
                  <span>{{scope.row.remark}}</span>
                </el-tooltip>
              </template>
          </el-table-column>
        </el-table>
      </el-col>
    </el-row>

    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" :loading="state.calcLoading" @click="calcForm"> 确 定 </el-button>
        <el-button @click="cancelFee"> 取 消 </el-button>
      </div>
    </template>
  </el-dialog>



</template>
<script>
    export default{ name:"仓库地址" };
</script>
<script  setup>
// Vue依赖
import { onMounted, reactive, ref, toRefs ,cloneVNode  } from 'vue';
import {useRouter} from 'vue-router'
// API依赖
import warehouseAddressApi from '@/api/erp/warehouse/warehouseAddressApi.js';
import warehouseAPI from '@/api/erp/warehouse/warehouseApi.js';
import { inventoryList , warehouseLogiList ,delwarehouseLogi} from '@/api/erp/warehouse/inventoryApi.js';
import logiApi from "@/api/erp/logistics/index"

// 组件依赖
import { Search,  Edit, Refresh, Delete } from '@element-plus/icons-vue';
	import {Plus,Help} from '@icon-park/vue-next';
import { ElForm, ElMessage, ElMessageBox } from 'element-plus';
import GlobalTable from "@/components/Table/GlobalTable/index.vue";

import WarehouseDialog from "@/views/erp/warehouse/base/warehouseDialog.vue"
import marketApi from "@/api/amazon/market/marketApi";
	  const queryFormRef = ref(ElForm);
	  const dataFormRef = ref(ElForm);
    const router = useRouter();
	  const dataFeeFormRef = ref(ElForm);
	  const state = reactive({
	    // 选中ID数组
	    ids: [],
      list: [],
      calcLoading : false,
      marketList: [],
      opLoading: true,
      feeTable : [],
	    // 非单个禁用
	    single: true,
		handlerid:"",
	    // 表格树数据
	    tableData: {records:[],total:0},
	    // 弹窗属性
	    dialog: { visible: false },
	    feeDialog: { visible: false },
		warehouseDailog:{visible: false},
	    // 查询参数
	    queryParams: {status:1,name:'',search:""},
	    // 表单数据
	    formData: {
        logis: [],
        warehouseId: null,
      },
      formFeeData: {},
      warehouseList:[],
      options:[],
      skuList: [],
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

function submitFeeForm(){

  console.log(state.formFeeData)

}

function delflag(row){
  // ElMessage.
  ElMessageBox.confirm(`确认删除已选中的数据项?`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() =>{
    delwarehouseLogi({id:row.id}).then(res=>{
      if (res.code == 201){
        ElMessage.success("删除成功")
        handleQuery();
      }
    })
  })





}

function remoteLogisti(val){
  logiApi.selectLogistic({search:val,pageSize: 20}).then(res=>{
    state.list = res.data.records;
  })
}

function loadAllMarket(){
  marketApi.getMarketAll().then((res)=>{
    state.marketList=res.data;
    // if (state.marketList){
    //   let len = state.marketList.length;
    //   // for (let i = 0; i < len; i++) {
    //   //   state.marketListMap[state.marketList[i]['market']] = state.marketList[i]['name']
    //   // }
    // }
  });
}
function changeLogiStatus(e,row){
  logiApi.changeLogiStatus(row).then(res=>{
    ElMessage.success('操作成功');
    handleQueryLogi();
  })
}

function warehouseSwitch(val){
  state.skuList = []
  // state.formFeeData.sku = null;
  // let postCode = state.formFeeData.postCode;
  // let city = state.formFeeData.city;
  state.formFeeData = {
    warehouseId: state.formFeeData.warehouseId,
    postCode: state.formFeeData.postCode,
    cityName: state.formFeeData.cityName,
    state: state.formFeeData.state,
    country: state.formFeeData.country,
  }

  remoteRequestMaterial(null)
}

function calcForm(){
  dataFeeFormRef.value.validate(isValid=>{
    if (isValid){
      state.calcLoading = true;
      logiApi.calcLogiFee(state.formFeeData).then(res=>{
        state.feeTable = res.data
        state.calcLoading = false;
      }).catch(e=>{
        state.calcLoading = false;
      })
    }
  })
}

function remoteRequestMaterial(val){
  let obj = {
    currentpage: 1,
    order: 'desc',
    pagesize: 10,
    sort: 'opttime',
    warehouseid: state.formFeeData.warehouseId,
  }
  if (val){
    obj.search = val;
  }
  inventoryList(obj).then(res=>{
    state.skuList = res.data.records
  })
}

function remoteMethod(row){
  remoteRequestMaterial(row)
}

function selectMaterial(skuId){
  if (!skuId){
     state.formFeeData = {
       width: null,
       length: null,
       height: null,
       grossWeight: null,
     }
  }
  let len = state.skuList.length;
  for (let i = 0; i < len; i++) {
    if (skuId == state.skuList[i].id){
      let detail = state.skuList[i].details[0];
      state.formFeeData.width = detail.width
      state.formFeeData.length = detail.length
      state.formFeeData.height = detail.height
      state.formFeeData.grossWeight = detail.grossWeight
      state.formFeeData.sku = state.skuList[i].sku
      break
    }
  }
}

const getProductTotal = (details, field) => {
  return details.reduce((sum, item) => {
    const value = typeof item[field] === 'string' ?
        parseInt(item[field]) || 0 :
        (typeof item[field] === 'number' ? item[field] : 0)
    return sum + value
  }, 0)
}


const {
      feeDialog,
	    single,
	    queryParams,
	    formData,
	    rules,
	    dialog,
      feeTable,
      formFeeData,
		warehouseDailog,
	  } = toRefs(state);


    //切换仓库
    function warehouseChange(val){
      handleQuery();
    }

    function warehouseCg(row){
      logiApi.selectLogisticByWarehouse({warehouseId: row}).then(res=>{

        let data = res.data;
        let tmpData = [];
        if (tmpData){
          for (let i = 0 ; i < data.length ; i++){
            tmpData.push(parseInt(data[i]['logId']));
          }
        }
        state.formData.logis = tmpData;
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
	  
	  function handleBound(row){
		  state.warehouseDailog.visible=true;
		  state.handlerid=row.id;
	  }
	  function unboundAddress(addressid,warehouseid){
		  warehouseAddressApi.unboundWarehouseAddress(addressid,{"warehouseids":warehouseid}).then(res=>{
		  			   ElMessage.success('解绑成功');
		  			   handleQuery();
		  })
	  }
	  function dataChange(ids){
		   state.warehouseDailog.visible=false;
		   var myids="";
		   ids.forEach(item=>{
			   if(myids==""){
				   myids=item;
			   }else{
				   myids=myids+","+item;
			   }
		   })
		   warehouseAddressApi.bindWarehouseAddress(state.handlerid,{"warehouseids":myids}).then(res=>{
			   ElMessage.success('绑定成功');
			   handleQuery();
		   })
	  }
	  
	  function loadtableData(params,callback){
      //请求库存数据
      // params.type = "pur"
      // inventoryList(params).then(callback);
      warehouseLogiList(params).then(callback)

	  }

  function handleQueryLogi() {
    logiApi.selectLogistic({}).then(res=>{
      state.list = res.data.records;
    })
  }


	  /**
	   * 重置查询
	   */
	  function resetQuery() {
	    queryFormRef.value.resetFields();
	    state.queryParams = {
	      status: 1,
	      name: '',
	      pagesize: state.pagesize,
	      currentpage: 1
	    };
	    state.currentPage = 1;
	    handleQuery();
	  }
	  
	  
	  function handleSelectionChange(selection) {
	    state.ids = selection.map((item) => item.id);
	    state.single = selection.length === 0;
	  }
	  
	  /**
	   * 添加
	   */
	  function handleAdd(row) {
	    state.formData.id = undefined;
	    state.dialog = {
	      title: '添加物流管理',
	      visible: true,
	    };
	  }
  function handleAddFee(row) {
    state.formData.id = undefined;
    // state.feeDialog = {
    //   title: '运费试算',
    //   visible: true,
    // };

    router.push({
      path:"/logi/feecalc",
      query: {
        title: "运费试算",
        path: '/logi/feecalc',
      }
    })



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
	    // dataFormRef.value.validate((valid) => {
	    //   if (valid) {
	    //     if (state.formData.id) {
	    //       warehouseAddressApi.updateWarehouseAddress(state.formData.id, state.formData).then(() => {
	    //         ElMessage.success('修改成功');
	    //         cancel();
	    //         handleQuery();
	    //       });
	    //     } else {
	    //       warehouseAddressApi.addWarehouseAddress(state.formData).then(() => {
	    //         ElMessage.success('新增成功');
	    //         cancel();
	    //         handleQuery();
	    //       });
	    //     }
	    //   }
	    // });

      logiApi.addWarehouseLogi(state.formData).then(res=>{

        ElMessage.success('新增成功');

        location.href = location.href

      })

	  }
	  
	  /**
	   * 删除部门
	   *
	   * @param row
	   */
	  function handleDelete(row) {
	    const ids = [row.id || state.ids].join(',');
	    ElMessageBox.confirm(`确认删除已选中的数据项?`, '警告', {
	      confirmButtonText: '确定',
	      cancelButtonText: '取消',
	      type: 'warning',
	    })
	      .then(() => {
	       warehouseAddressApi.disableWarehouseAddress(ids,{'disable':'true'})
	          .then(() => {
	            handleQuery();
	          })
	          .catch(() => {
	            console.log(`删除失败`);
	          });
	      })
	      .catch(() => ElMessage.info('已取消删除'));
	  }
	  /**
	   * 删除部门
	   *
	   * @param row
	   */
	  function handleRefound(row) {
	    const ids = [row.id || state.ids].join(',');
	    warehouseAddressApi.disableWarehouseAddress(ids,{'disable':'false'})
	       .then(() => {
	         handleQuery();
	         ElMessage.success('还原成功');
	       })
	       .catch(() => {
	         console.log(`还原失败`);
	       });
	  }
	  /**
	   * 取消/关闭弹窗
	   **/
	  function cancel() {
	    dialog.value.visible = false;
	    formData.value.id = undefined;
	    dataFormRef.value.resetFields();
	    dataFormRef.value.clearValidate();
	  }

    /**
     * 取消/关闭弹窗
     **/
    function cancelFee() {
      feeDialog.value.visible = false
      state.formFeeData = {};
      state.feeTable = []

    }


	  
	  onMounted(() => {
	    handleQuery();
      handleQueryLogi();
      warehouseList();
      loadAllMarket();
	  });
	  
  
</script>
<style scoped="scoped">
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
</style>
