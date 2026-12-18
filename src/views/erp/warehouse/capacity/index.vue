 
<template>
  <div class="main-sty el-white-bg">
    <el-form :inline="true">
      <el-form-item label="国家" >
        <el-select v-model="queryParams.country" clearable filterable placeholder="选择国家" style="width: 240px">
          <el-option
              v-for="item in state.countryList"
              :key="item.market"
              :label="item.name+'('+ item.market +')'"
              :value="item.market"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="仓库" >
        <el-select v-model="queryParams.warehouseCodeList"  multiple clearable filterable placeholder="选择仓库" style="width: 240px">
          <el-option
              v-for="item in state.warehouseList"
              :key="item.number"
              :label="item.name"
              :value="item.number"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="选择年份">
        <div class="block">
          <el-date-picker
              v-model="queryParams.year"
              type="year"
              value-format="YYYY"
              placeholder="选择年份"
          />
        </div>
      </el-form-item>
      <el-form-item label="选择月份" prop="belongMonth">
        <el-date-picker
            v-model="queryParams.month"
            type="month"
            value-format="YYYY-MM"
            placeholder="选择月份"
        />
        <el-button style="margin-left: 5px" @click="doSearch">查询</el-button>
      </el-form-item>
      <el-form-item>
		 <el-button type="primary" class="im-but-one" @click="handleAdd">
				    <plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>
				    <span>初始化库容</span>
		 </el-button>
      </el-form-item>
    </el-form>

 <el-table
 ref="capacityTableRef"
 :data="state.tableData.records"
 v-loading="state.loading"
 :show-summary="true"
 :summary-method="getSummaries"
 height="calc(100vh - 220px)"
 :stripe="true"
 style="width: 100%;margin-bottom:16px;">
   <template #empty>
     <div class="empty-wrapper">
     <el-image :src="$require('nodata.png')"></el-image>
     <div class="emptytext">暂无数据！</div>
     </div>
   </template>
    <el-table-column prop="" type="index" :index="indexMethod" label="序号" width="40"/>
    <el-table-column prop="belongMonth" label="库容所属月份" width="100"/>
     <el-table-column prop="warehouseName" label="仓库名称" width="120"/>
     <el-table-column prop="country" label="国家" width="80"/>
   <el-table-column prop="remark" :show-overflow-tooltip="true" label="备注" width="120"/>
   <el-table-column prop="number" label="是否能发TNW" width="100">
     <template #default="scope">
       <span v-if="scope.row.tnwFlag">是</span>
       <span v-else></span>
     </template>
   </el-table-column>
   <el-table-column prop="number" label="是否能发WI" width="100">
     <template #default="scope">
       <span v-if="scope.row.wiFlag">是</span>
       <span v-else></span>
     </template>
   </el-table-column>
   <el-table-column prop="number" label="是否能发PCP" width="100">
     <template #default="scope">
       <span v-if="scope.row.cpcFlag">是</span>
       <span v-else></span>
     </template>
   </el-table-column>
     <el-table-column prop="initCapacity"  label="可接收库容"   width="100"/>
   <el-table-column prop="addCapacity" label="额外库容(临时申请)" width="130" >
     <template #default="scope">
       {{scope.row.addCapacity ? scope.row.addCapacity : '' }}
     </template>
   </el-table-column>
   <el-table-column  label="总库容" width="80">
     <template #default="scope">
       {{parseInt(scope.row.initCapacity) + parseInt(scope.row.addCapacity ? scope.row.addCapacity : 0)}}
     </template>
   </el-table-column>
   <el-table-column prop="useCapacity" label="已使用库容" width="100">
     <template #default="scope">
       <el-tooltip placement="top">
         <template #content>
           <p v-for="(order , o) in scope.row.orderList" :key="o">
             {{order}}
           </p>
         </template>
         <span style="cursor: pointer;color: #3c8bfa" @click.stop="showOrders(scope.row.orderList)">{{scope.row.useCapacity ? scope.row.useCapacity : '' }}</span>
       </el-tooltip>
     </template>
   </el-table-column>
   <el-table-column prop="warehouseType" label="库容余量" width="100">
     <template #default="scope">
       {{parseInt(scope.row.initCapacity) + parseInt(scope.row.addCapacity ? scope.row.addCapacity : 0) - parseInt(scope.row.useCapacity ? scope.row.useCapacity : 0)}}
     </template>
   </el-table-column>
   <el-table-column prop="destinationPort" :show-overflow-tooltip="true" label="目的港信息" width="100">
     <template #default="scope">
       {{ scope.row.destinationPort }}
     </template>
   </el-table-column>
     <el-table-column label="操作" align="center" width="200">
       <template #default="scope">
         <el-button
           v-if="!isBeforeCurrentMonth(scope.row.belongMonth)"
           type="primary"
           @click.stop="handleUpdate(scope.row)"
         >编辑
         </el-button>
         <div v-else> - </div>
       </template>
     </el-table-column>
 </el-table>
 <el-pagination background layout="total, sizes, prev, pager, next, jumper" :total="state.tableData.total"
 :page-sizes="[10, 15, 20, 50, 100, 300, 500]" :page-size="state.pageSize" style="margin-left:auto"
 :current-page="state.currentPage" @size-change="handleSizeChange" @current-change="handleCurrentChange">
 </el-pagination>


    <el-dialog
        title="编辑库容"
        v-model="dialog.capacityEditVisible"
        width="600px"
        @closed="cancel"
    >
      <el-form
          :model="formData"
          :rules="rules"
          label-width="100px"
      >
        <el-form-item label="目的港信息">
          <el-input v-model="formData.destinationPort" disabled style="width: 240px"  placeholder="目的港信息" />
          <el-tooltip content="同步目的港信息" placement="top" :show-after="300">
            <el-button
                type="primary"
                circle
                :icon="Refresh"                style="margin-left: 8px"
                @click="sysDestinationPort(formData)"
            />
          </el-tooltip>
        </el-form-item>
        <el-form-item label="初始库容">
          <el-input v-model="formData.initCapacity" style="width: 240px" @input="formData.initCapacity=CheckInputIntLGZero(formData.initCapacity)" placeholder="输入初始库容" />
        </el-form-item>
        <el-form-item label="额外库容">
          <el-input v-model="formData.addCapacity" style="width: 240px" @input="formData.addCapacity=CheckInputIntLGZero(formData.addCapacity)" placeholder="输入额外库容" />
        </el-form-item>
        <el-form-item label="仓库备注">
          <el-input v-model="formData.remark" style="width: 240px"  placeholder="输入备注" />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitEditCapacity"> 确 定 </el-button>
          <el-button @click="dialog.capacityEditVisible=false"> 取 消 </el-button>
        </div>
      </template>
    </el-dialog>


    <!-- 添加或修改部门对话框 -->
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
        label-width="100px"
      >
      <el-form-item label="选择月份" prop="belongMonth">
        <el-date-picker
            v-model="formData.month"
            type="month"
            value-format="YYYY-MM"
            placeholder="选择月份"
        />
      </el-form-item>
    </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm" v-loading="addLoading"> 确 定 </el-button>
          <el-button @click="cancel"> 取 消 </el-button>
        </div>
      </template>
    </el-dialog>
  </div>

  <el-drawer
      v-model="drawerVisible"
      direction="rtl"
      size="30%"
      :with-header="false"
  >
    <el-table :data="state.chooseOrderData">
      <el-table-column property="lineName" label="产品线"  />
      <el-table-column property="contractOrderNo" label="订单号" />
      <el-table-column property="batchNo" label="批次号" />
    </el-table>
  </el-drawer>


</template>



<script>

    export default{ name:"仓库地址" };

</script>

<script setup>
// Vue依赖
import { nextTick, onBeforeUnmount, onMounted, reactive, ref, toRefs } from 'vue';
// API依赖
import warehouseAddressApi from '@/api/erp/warehouse/warehouseAddressApi.js';
import warehouseApi from "@/api/erp/warehouse/warehouseApi"
// 组件依赖
	import {Plus,Help} from '@icon-park/vue-next';
import { Refresh } from '@element-plus/icons-vue';
import { ElForm, ElMessage, ElMessageBox } from 'element-plus';
import LogiApi from "@/api/erp/logistics/index"
import marketApi from "@/api/amazon/market/marketApi";
import {CheckInputIntLGZero, isEmpty, isInt} from "@/utils/index"
import warehouseAPI from '@/api/erp/warehouse/warehouseApi.js';
import request from "@/utils/request";
	  const queryFormRef = ref(ElForm);
	  const dataFormRef = ref(ElForm);
    const addLoading = ref(false)
    const drawerVisible = ref(false)
    const capacityTableRef = ref()
	  const state = reactive({
	    // 选中ID数组
	    ids: []  ,
	    // 非单个禁用
	    single: true,
      ruleData: [{}],
      editRuleLoading: false,
      currentWarehouse: null,
		  handlerid:"",
      chooseOrderData: [],
      countryList: [],
      formInline:{},
      warehouseList: [],
	    // 表格树数据
	    tableData: {records:[],total:0}  ,
	    // 库容汇总数据（总库容/已使用库容/库容余量）
	    capacityTotal: {totalCapacity: 0, usedCapacity: 0, remainCapacity: 0}  ,
	    // 分页与加载状态
	    currentPage: 1,
	    pageSize: 15,
	    loading: false,
	    // 弹窗属性
	    dialog: { visible: false,capacityEditVisible: false}  ,
	    ruleDialog: {title:"仓库处理费规则", visible: false }  ,
		warehouseDailog:{visible: false},
	    // 查询参数
	    queryParams: {
        month: null,
        country: null,
        year:null,
        warehouseCodeList: []
      } ,
	    // 表单数据
	    formData: {
        belongMonth: null,
        country: null,
        initCapacity: null,
        destinationPort: null,
        remark: null,
        addCapacity: null
      } ,
      marketList: [],
      warehouseTypeList: [],
      marketListMap: {},
	    // 表单参数校验
	    rules: {
	      name: [{ required: true, message: '仓库名称不能为空', trigger: 'blur' }],
        number: [{ required: true, message: '仓库编码不能为空', trigger: 'blur' }],
	    },
	  });
	  
	  const {
	    single,
	    tableData,
	    queryParams,
	    formData,
	    rules,
	    dialog,
      formInline,
      marketList,
      ruleDialog,
      warehouseTypeList,
		warehouseDailog,
	  } = toRefs(state);

    function getCountry(){
      marketApi.getMarketAll().then(res=>{
          state.countryList = res.data
      })
    }

    function isBeforeCurrentMonth(dateString){
      const targetDate = new Date(dateString);
      const currentDate = new Date();
      // 获取当前日期的年份和月份
      const currentYear = currentDate.getFullYear();
      const currentMonth = currentDate.getMonth(); // 注意月份是从0开始的，所以1月实际上是0
      // 获取目标日期的年份和月份
      const targetYear = targetDate.getFullYear();
      const targetMonth = targetDate.getMonth();
      // 判断是否为当前月之前
      if (targetYear < currentYear) {
        return true; // 如果年份更早，则肯定是在当前月之前
      } else if (targetYear === currentYear && targetMonth < currentMonth) {
        return true; // 如果年份相同且月份更早，则也在当前月之前
      }
      return false; // 其他情况不属于当前月之前
    }

    function openOutboundRules(row){
      ruleDialog.value.visible = true;
      state.currentWarehouse = row
      LogiApi.findWarehouseRule({warehouseId: row.id}).then(res=>{
         state.ruleData = res.data == null || res.data.length < 1 ? [{}] : res.data;
      })
    }

    //新增规则
    function addRule(){
      state.ruleData.push({})
    }

    function decrRule(index){
      if (state.ruleData.length < 2){
        ElMessage.error("至少保留一条规则 ！");return
      }
      console.log(index)
      state.ruleData.splice(index,1);
    }

    function getWarehouseType(){
      warehouseApi.getWarehouseType({}).then(res=>{
        state.warehouseTypeList = res.data
      })
    }



    function getWarehouseAll(){
      warehouseAPI.getSelfWarehouseList({}).then(res=>{
          state.warehouseList = res.data
      })
    }


	  /**
	   * 查询
	   */
	  function handleQuery() {
	    state.currentPage = 1
	    loadData()
	  }
    function loadAllMarket(){
      marketApi.getMarketAll().then((res)=>{
        state.marketList=res.data;
        if (state.marketList){
          let len = state.marketList.length;
          for (let i = 0; i < len; i++) {
            state.marketListMap[state.marketList[i]['market']] = state.marketList[i]['name']
          }
        }
      });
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
	  
	  // 合计行汇总：在总库容/已使用库容/库容余量三列展示汇总值
  function getSummaries({ columns }){
    const sums = []
    columns.forEach((column, index)=>{
      if(index === 0){
        sums[index] = '汇总'
      } else if(column.label === '总库容'){
        sums[index] = state.capacityTotal.totalCapacity
      } else if(column.label === '已使用库容'){
        sums[index] = state.capacityTotal.usedCapacity
      } else if(column.label === '库容余量'){
        sums[index] = state.capacityTotal.remainCapacity
      } else {
        sums[index] = ''
      }
    })
    return sums
  }

  // Element Plus 2.2 fixed 布局下合计行是独立表格，其 col 无宽度会被浏览器均分导致错位；
  // 这里读取表体各列实际渲染宽度写入合计行 col（不写死像素，分辨率/容器变化后重算即自适应）
  function syncSummaryLayout(){
    const tableEl = capacityTableRef.value && capacityTableRef.value.$el
    if(!tableEl){ return }
    const bodyTds = tableEl.querySelectorAll('.el-table__body-wrapper tbody tr:first-child td')
    const footerCols = tableEl.querySelectorAll('.el-table__footer-wrapper col')
    footerCols.forEach((col, i)=>{
      const w = bodyTds[i] ? bodyTds[i].getBoundingClientRect().width : 0
      if(w){ col.style.width = w + 'px' }
    })
  }

  // 合计行不参与横向滚动，同步 body 的横向滚动位置使其跟随（translate 不触发重排）
  let summaryWrapEl = null
  function syncFooterScroll(){
    const tableEl = capacityTableRef.value && capacityTableRef.value.$el
    if(!tableEl){ return }
    const footer = tableEl.querySelector('.el-table__footer-wrapper')
    if(summaryWrapEl && footer){
      footer.style.transform = summaryWrapEl.scrollLeft ? ('translateX(' + (-summaryWrapEl.scrollLeft) + 'px)') : ''
    }
  }
  // 加载库容汇总（总库容/已使用库容/库容余量），入参与列表接口一致
  function loadCapacityTotal(params){
      warehouseApi.totalCapacity(params).then(res=>{
        if(res.data){
          state.capacityTotal.totalCapacity = res.data.totalCapacity || 0
          state.capacityTotal.usedCapacity = res.data.usedCapacity || 0
          state.capacityTotal.remainCapacity = res.data.remainCapacity || 0
        }
      })
  }


  // 加载库容列表与汇总（totalCapacity 入参与列表一致），原生 el-table 自带分页
  function loadData(){
    state.loading = true
    const params = {
      ...state.queryParams,
      pagesize: state.pageSize,
      currentpage: state.currentPage
    }
    warehouseApi.selectByPage(params).then(res=>{
      if(res.data && res.data.records){
        state.tableData.records = res.data.records
        state.tableData.total = res.data.total
      } else {
        state.tableData.records = []
        state.tableData.total = 0
      }
      state.loading = false
      nextTick(()=>{ syncSummaryLayout() })
    }).catch(()=>{
      state.loading = false
    })
    loadCapacityTotal(params)
  }

  function handleSizeChange(size){
    state.pageSize = size
    state.currentPage = 1
    loadData()
  }

  function handleCurrentChange(page){
    state.currentPage = page
    loadData()
  }

  // 序号列：按当前页换算全局序号
  function indexMethod(index){
    return (state.currentPage - 1) * state.pageSize + index + 1
  }
	  /**
	   * 重置查询
	   */
	  function resetQuery() {
	    queryFormRef.value.resetFields();
	    handleQuery();
	  }
	  
	  
	  function handleSelectionChange(selection) {
	    state.ids = selection.map((item) => item.id);
	    state.single = selection.length === 0;
	  }

    function doSearch(){
      handleQuery();
    }
	  
	  /**
	   * 添加
	   */
	  function handleAdd(row) {
      state.formData = {
        id: undefined,
        number: "",
        warehouseId: "",
        country: ""
      }
	    state.dialog = {
	      title: '初始化库容',
	      visible: true,
	    };
	  }
	  
	  /**
	   * 修改
	   */
	  async function handleUpdate(row) {
	    // const id = row.id || state.ids;
	    state.dialog = {
	      title: '编辑仓库',
	      capacityEditVisible: true,
	    };
      state.formData = row
	  }

    function showOrders(orderList){
      warehouseApi.showOrders({orderList}).then(res=>{
        state.chooseOrderData = res.data
        console.log(state.chooseOrderData)
        drawerVisible.value = true
      })
    }

    function submitFormRule(){

        let ruleData = state.ruleData;
        let len = ruleData.length;
        let errorInfo = "";
        for (let i = 0; i < len; i++) {
           let obj = ruleData[i];
           if (isEmpty(obj.ruleName)){
              errorInfo += "第 ("+ (i + 1) +") 行规则名称不可为空 ;";
           }
          if (isEmpty(obj.logiExpression)){
            errorInfo += "第 ("+ (i + 1) +") 行规则表达式不可为空 ;";
          }
          if (isEmpty(obj.fee)){
            errorInfo += "第 ("+ (i + 1) +") 行规则费用不可为空 ;";
          }
           obj.warehouseId = state.currentWarehouse.id;
        }
        if (!isEmpty(errorInfo)){
          ElMessage.error(errorInfo);return;
        }
        state.editRuleLoading = false;
        LogiApi.addWarehouseRules(ruleData).then(res=>{
          ElMessage.success("操作成功 ！");
          state.ruleDialog.visible = false
        }).catch(e=>{
          state.ruleDialog.visible = false
          state.editRuleLoading = false;
        })

    }

    function sysDestinationPort(formData) {
      warehouseApi.sysDestinationPort(formData).then(res=>{
        if (res.code == '201'){
          ElMessage.success("操作成功 ！")
          formData.destinationPort = res.data
        }else {
          ElMessage.error(res.msg)
        }
      }).catch(e=>{
      })
    }

  function submitEditCapacity(){
    warehouseApi.saveCapacity(state.formData).then(res=>{
      if (res.code == '201'){
        state.dialog.capacityEditVisible = false
        ElMessage.success("操作成功 ！")
        handleQuery();
      }else {
        ElMessage.error(res.msg)
      }
    }).catch(e=>{
      state.dialog.capacityEditVisible = false
    })

  }

	  /**
	   * 部门表单提交
	   */
	  function submitForm() {
      addLoading.value = true;
      warehouseApi.saveCapacity(state.formData).then(res=>{
        if (res.code == '201'){
          state.dialog.visible = false
          ElMessage.success("操作成功 ！")
          handleQuery();
        }else {
          ElMessage.error(res.msg)
        }
        addLoading.value = false
      }).catch(e=>{
        addLoading.value = false
        state.dialog.visible = false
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
          warehouseApi.deleteInfo(row.id).then(res=>{
            handleQuery();
          })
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
	    // formData.value.id = undefined;
	  }

    function cancelRule(){
      state.ruleDialog.visible = false;
    }


	  onMounted(() => {
	    handleQuery();
      nextTick(()=>{
        const tableEl = capacityTableRef.value && capacityTableRef.value.$el
        if(tableEl){
          summaryWrapEl = tableEl.querySelector('.el-table__body-wrapper')
          if(summaryWrapEl){
            summaryWrapEl.addEventListener('scroll', syncFooterScroll, { passive: true })
          }
          window.addEventListener('resize', syncSummaryLayout)
        }
      })
      loadAllMarket();
      getWarehouseType();
      getCountry();
      getWarehouseAll()
	  });



  onBeforeUnmount(()=>{
    if(summaryWrapEl){
      summaryWrapEl.removeEventListener('scroll', syncFooterScroll)
    }
    window.removeEventListener('resize', syncSummaryLayout)
  })
</script>
<style scoped="scoped">
.el-form--inline .el-form-item{
	margin-right:8px;
}
/* 空数据态（沿用 GlobalTable 样式） */
.empty-wrapper{
	padding-top:16px;
	padding-bottom:16px;
	line-height: normal;
}
.emptytext{
	font-size: 14px;
	color: rgba(0, 0, 0, 0.35);
	margin-top: 8px;
}
/* 原生合计行：横向滚动时裁剪溢出（footer 表格随 translate 移动） */
:deep(.el-table__footer-wrapper){
	overflow: hidden;
}
</style>
