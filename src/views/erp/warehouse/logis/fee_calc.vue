<template>
  <div class="main-sty el-white-bg" >

    <div style="padding: 5px; display: flex; flex-direction: column; align-items: center;">
      <el-form
          style="width: 60%; min-width: 500px;"
          ref="dataFeeFormRef"
          :model="formFeeData"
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

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="平台">
              <el-select
                  v-model="formFeeData.platformCode"
                  placeholder="请选择平台"
                  clearable
                  filterable
                  style="width: 100%"
              >
                <el-option
                    v-for="item in state.platformList"
                    :key="item.platformCode"
                    :label="item.platformName"
                    :value="item.platformCode"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label-width="0">
              <div class="platform-hint">
                <el-icon class="platform-hint-icon"><InfoFilled /></el-icon>
                <span>WINIT仓库试算，部分渠道需要选择平台作为试算条件</span>
              </div>
            </el-form-item>
          </el-col>
        </el-row>

      </el-form>

      <el-row style="width: 60%; min-width: 500px;">
        <el-col :span="24" >
          <el-table :data="feeTable" >
            <el-table-column prop="logiName" width="250" label="物流渠道"  >
              <template #default="scope">
                <el-tooltip class="item" effect="dark" :content="scope.row.logiName">
                  <span>{{scope.row.logiName}}</span>
                </el-tooltip>
              </template>
            </el-table-column>
            <el-table-column prop="bw" width="80"  label="计费重"  />
            <el-table-column prop="zoneName" width="80"  label="分区"  />
            <el-table-column prop="logisticsFee" width="110" label="基本费用"  />
            <el-table-column prop="otherFee" width="110" label="其他费用" />
            <!-- <el-table-column prop="totalFee" label="总费用" /> -->
            <el-table-column prop="totalFee" width="110" label="总费用">
					<template #default="scope">
						<span style="font-weight: 700; color: #f56c6c; font-size: 14px;">
							{{ scope.row.totalFee }}
						</span>
					</template>
				</el-table-column>
            <el-table-column prop="isocode" width="80" label="币种" />
            <el-table-column prop="pickUpFlag" label="配送方式" width="80">
					<template #default="scope">
						<span v-if="scope.row.pickUpFlag" style="font-weight: 700; color: #FF7C00;">自提</span>
						<span v-else>仓配</span>
					</template>
				</el-table-column>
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

      <div style="margin-top: 15px; text-align: center; width: 60%; min-width: 500px;">
        <el-button type="primary" :loading="state.calcLoading" @click="calcForm"> 确 定 </el-button>
        <el-button @click="cancelFee"> 取 消 </el-button>
      </div>
    </div>

  </div>

</template>
<script>
    export default{ name:"运费试算" };
</script>
<script  setup>
// Vue依赖
import { onMounted, reactive, ref, toRefs ,cloneVNode  } from 'vue';
// API依赖
import warehouseAddressApi from '@/api/erp/warehouse/warehouseAddressApi.js';
import warehouseAPI from '@/api/erp/warehouse/warehouseApi.js';
import { inventoryList , warehouseLogiList ,delwarehouseLogi} from '@/api/erp/warehouse/inventoryApi.js';
import logiApi from "@/api/erp/logistics/index"
import orderListApi from '@/api/amazon/order/orderListApi.js';

// 组件依赖
import { Search, Edit, Refresh, Delete, InfoFilled } from '@element-plus/icons-vue';
	import {Plus,Help} from '@icon-park/vue-next';
import { ElForm, ElMessage, ElMessageBox } from 'element-plus';
import GlobalTable from "@/components/Table/GlobalTable/index.vue";

import WarehouseDialog from "@/views/erp/warehouse/base/warehouseDialog.vue"
import marketApi from "@/api/amazon/market/marketApi";
	  const queryFormRef = ref(ElForm);
	  const dataFormRef = ref(ElForm);
	  const dataFeeFormRef = ref(ElForm);
	  const state = reactive({
      list: [],
      calcLoading: false,
      formFeeData: {},
      warehouseList: [],
      platformList: [],
      marketList: [],
      feeTable: [],
      formData: {
        logis: [],
        warehouseId: null,
      },
	  });


const {
  formData,
  feeTable,
  formFeeData
} = toRefs(state);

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
/**
 * 取消/关闭弹窗
 **/
function cancelFee() {
  feeDialog.value.visible = false
  state.formFeeData = {};
  state.feeTable = []

}

function remoteLogisti(val){
  logiApi.selectLogistic({search:val,pageSize: 20}).then(res=>{
    state.list = res.data.records;
  })
}

function remoteMethod(row){
  remoteRequestMaterial(row)
}
function calcForm(){
  dataFeeFormRef.value.validate(isValid=>{
    if (isValid){
      state.calcLoading = true;
      const params = {
        ...state.formFeeData,
        platformCode: state.formFeeData.platformCode
      }
      logiApi.calcLogiFee(params).then(res=>{
        state.feeTable = res.data
        state.calcLoading = false;
      }).catch(e=>{
        state.calcLoading = false;
      })
    }
  })
}
function warehouseSwitch(val){
  state.skuList = []
  // state.formFeeData.sku = null;
  // let postCode = state.formFeeData.postCode;
  // let city = state.formFeeData.city;
  state.formFeeData = {
    warehouseId: state.formFeeData.warehouseId,
    platformCode: state.formFeeData.platformCode,
    postCode: state.formFeeData.postCode,
    cityName: state.formFeeData.cityName,
    state: state.formFeeData.state,
    country: state.formFeeData.country,
  }

  remoteRequestMaterial(null)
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

function handleQueryLogi() {
  logiApi.selectLogistic({}).then(res=>{
    state.list = res.data.records;
  })
}

function warehouseList(){
  warehouseAPI.getSelfWarehouseList().then(res=>{
    state.warehouseList = res.data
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

function loadPlatformList(){
  orderListApi.getUserPlatformSortList().then(res=>{
    state.platformList = res.data || []
  })
}

onMounted(() => {
  handleQueryLogi();
  warehouseList();
  loadAllMarket();
  loadPlatformList();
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

.platform-hint {
	display: flex;
	align-items: center;
	gap: 8px;
	min-height: 32px;
	padding: 0 12px;
	background: var(--el-color-primary-light-9);
	border: 1px solid var(--el-color-primary-light-8);
	border-radius: 4px;
	color: var(--el-color-primary);
	font-size: 12px;
	line-height: 1.4;
}

.platform-hint-icon {
	font-size: 16px;
	flex-shrink: 0;
}
</style>
