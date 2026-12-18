<template>

	<div class=" con-header" style="padding:16px 16px 0px 16px;">
    <div class="announce-banner" v-if="state.announcement">
      <div class="announce-banner__accent"></div>
      <div class="announce-banner__body">
        <span class="announce-banner__tag">公告</span>
        <p class="announce-banner__text">{{ state.announcement }}</p>
      </div>
    </div>
		<el-row class="no-flex-warp">
				<el-space>
          <el-input  v-model="queryParams.orderNoSearch" style="width: 205px" clearable  placeholder="多个单号以空格或者逗号分隔" class="input-with-select" />
          <el-input  v-model="queryParams.skuSearch" clearable style="width: 280px"  placeholder="多个SKU以空格或者逗号分隔" class="input-with-select"  />
          <el-input  v-model="queryParams.search" clearable style="width: 280px"  placeholder="批次号/航名航次" class="input-with-select"  />
          <el-select v-model="queryParams.lineList" placeholder="产品线" clearable filterable multiple style="width: 180px">
            <el-option v-for="(item) in tempLineList" :label="item.lineName" :value="item.lineId"></el-option>
          </el-select>
          <el-select v-model="queryParams.purchaserIds" placeholder="采购" clearable filterable multiple style="width: 180px">
            <el-option v-for="(item) in purchaserList" :key="item.purchaserId" :label="item.purchaserName" :value="item.purchaserId"></el-option>
          </el-select>
          <el-select v-model="queryParams.warehouseCodeList" multiple placeholder="请选择仓库" clearable filterable style="width: 100%" >
            <el-option v-for="item in warehouseList" :key="item.id" :label="item.name" :value="item.number" />
          </el-select>

					  <el-button @click="handleQuery">查询</el-button>
					  <el-button @click="resetQuery">重置</el-button>

          <el-button type="primary" plain :loading="state.exportLoading" @click="exportOrder">
            <el-icon style="margin-right: 4px;"><Download /></el-icon>
            <span>导出</span>
          </el-button>
          <el-button type="warning" plain :icon="Upload" @click="openUploadEta">
            修改ETA/送仓日期
          </el-button>
				</el-space>
		</el-row>
		<el-row>
				<el-button type="primary" class="im-but-one" @click="submitPlan">
				  <plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>
				  <span>创建订单</span>
				</el-button>

      <el-popover placement="bottom-start" :width="200" trigger="click">
        <template #reference>
          <el-button :icon="Operation">字段设置</el-button>
        </template>
        <el-checkbox-group v-model="checkedColumns" style="display: flex; flex-direction: column; gap: 6px;">
          <el-checkbox v-for="col in columnOptions" :key="col.prop" :label="col.prop">{{ col.label }}</el-checkbox>
        </el-checkbox-group>
      </el-popover>

      <el-button :icon="Edit" @click="openAnnounceDialog" v-hasPerm="'erp:edit:nnouncement'">编辑公告</el-button>

<!--				<el-button @click="openRemark" :disabled="state.selectedLen < 1" > 运营建议</el-button>-->
<!--        <el-button @click="openAudit"  :disabled="state.selectedLen < 1" > 总监审批</el-button>-->
		</el-row>
 
	</div>

  <el-dialog
    v-model="state.announceDialogVisible"
    title="编辑公告"
    width="560px"
    destroy-on-close
    :close-on-click-modal="false"
  >
    <el-input
      v-model="state.announceEditText"
      type="textarea"
      :rows="8"
      maxlength="2000"
      show-word-limit
      placeholder="请输入公告内容"
    />
    <template #footer>
      <el-button @click="state.announceDialogVisible = false">取消</el-button>
      <el-button type="primary" :loading="state.announceSaving" @click="submitAnnouncement">提交</el-button>
    </template>
  </el-dialog>

  <UploadDialog ref="uploadEtaDialogRef" @upload="handleUploadEta"></UploadDialog>

</template>

<script setup>
import {Search,Download,Upload,Operation,Edit} from '@element-plus/icons-vue'
import {Help, Plus, SortOne} from '@icon-park/vue-next';
import {computed, inject, onMounted, reactive, ref, toRefs} from 'vue'
import {ElMessage, ElMessageBox} from 'element-plus'
import Category from '@/components/header/category.vue';
// API依赖
import {listDictsByCode} from '@/api/sys/admin/dict'
import materialApi from "@/api/erp/material/materialApi";
import {useRouter} from 'vue-router'
import {clearItem, getSummary, uploadPurchaseWarehouse} from '@/api/erp/purchase/plan/planApi.js';
import editApi from '@/api/erp/purchase/form/editApi.js';
import lineApi from "@/api/erp/line/line";
import {savePlan} from "@/api/erp/purchase/plan/planApi"
import {isFloat, isInt} from "@/utils";
import UploadDialog from "@/components/Upload/uploadDialog.vue";
import downloadFile from "@/utils/download-handler";
import {listConfigPages, updateConfigAccount, addConfigAccount} from "@/api/sys/admin/config.js";

const ANNOUNCE_KEY = 'EDIT_ANNOUNCEMENT';



  const dialogTitle = ref('')
  const submitLoading = ref(false)
  let deliverRef = ref()
	let marketRef=ref();
	let ownerRef=ref();
	let statusRef=ref();
	let tagsRef=ref();
	let uploadDialogRef=ref();
	const checkDataDialogRef=ref();
	const emitter = inject("emitter");

  const uploadEtaDialogRef=ref();

	let router = useRouter()
	const state = reactive({
	  queryParams: {planid:'',
	                searchtype:'sku',selected:false,small:"",currentRank:"",status2:"shownormal",notag:false,
					hasAddFee:"",issfg:"",currentSolt:"desc",planStatusList:[],planNoSearch:'',lineList:[],orderNoSearch: null} ,
	  loading:false,
    exportLoading:false,
	  summary:{skunum:0,amount:0},
	  progress:0,
    selectedLen : 0,
	  downloading:false,
    currencyList:[],
    containerTyple:[],
    materialList: [],
    materialMap: {},
    selectedSkuList: [],
    announcement: '',
    announceConfig: null,
    announceDialogVisible: false,
    announceEditText: '',
    announceSaving: false,
    planStatusList:[
      {
        code: 0,
        name: '待审核'
      },
      {
        code: 1,
        name: '同意'
      }
      ,
      {
        code: 2,
        name: '驳回'
      }
      ,
      {
        code: 3,
        name: '取消'
      }
    ]
	});

const {
  queryParams,loading,progress, summary,downloading,notag,formdata
} = toRefs(state);



  let props = defineProps({
    lineList: Array,
    purchaserList: Array,
    warehouseList: Array,
    columnOptions: Array,
    visibleColumns: Array
  })

let purchaserList = computed(()=>{
  return props.purchaserList
})

 let warehouseList = computed(()=>{
   return props.warehouseList
 })

  let tempLineList = computed(()=>{
    return props.lineList
  })


  function exportOrder(){
    state.exportLoading = true;
    lineApi.exportChooseWarehouseOrder(state.queryParams).finally(()=>{
      state.exportLoading = false;
    });
  }


function openUploadEta(){
  uploadEtaDialogRef.value.show({'title':"批量修改ETA/送仓日期",'template':"batch_update_eta_tmp"});
}

function handleUploadEta(formDatas){
  uploadEtaDialogRef.value.loading();
  lineApi.batchUpdateEta(formDatas).then(res=>{
    if (res && res.headers && res.headers.flag === "error") {
      ElMessage.error("上传有误,详情请看Excel附件 ！");
      downloadFile.downloadError(res.data, "errorinfo.xlsx");
    } else {
      ElMessage.success("修改成功！");
      handleQuery();
    }
    uploadEtaDialogRef.value.hide();
  }).catch(e=>{
    ElMessage.error("修改失败！");
    uploadEtaDialogRef.value.hide();
  });
}

let  emits = defineEmits(['change',"opPlan","openRemark","openAudit","columnChange"])

    function openRemark(){
      emits("openRemark")
    }

    function openAudit(){
      emits("openAudit")
    }


const checkedColumns = computed({
  get: () => props.visibleColumns || [],
  set: (val) => emits('columnChange', val)
})

     let dialogVisible = computed(()=>{
       return props.submitPurchaseVisible
     })



			let FbaInventorysChecked = ref([])
			let moreSearchVisible =ref(false)
	        let localinventoryChecked=ref(1)

		let rankData =reactive([
			{name:'可售库存',value:'afn_fulfillable_quantity'},
			{name:'预估日均销量',value:'avgsales'},
			{name:'7日销量',value:'sales_seven'},
			{name:'30日销量',value:'sales_month'},
			{name:'实际发货量',value:'marketamount'},
			{name:'建议发货量',value:'marketneedship'},
			{name:'可售天数',value:"marketsalesday"},
			{name:'发货后可售天数',value:"marketaftersalesday"},
		])
		let soltData = reactive([
			{name:'从高到低',value:"desc"},
			{name:'从低到高',value:'asc'},
		])
		let form = reactive({
					type:'全部产品',
					small:3,
					extraprice:3,
		})
	   function clearPlan(){
					ElMessageBox.prompt(
					   '<h2 class="text-red">注意，此操作不可逆</h2><div style="margin-top:10px;margin-bottom:10px"><strong >系统将清空所有已经加入的计划不区分店铺，您确定要清空发货计划吗?</strong></div>请在下方输入框填写:<strong>我已知晓</strong>',
					    '清空计划',
					    {
					      confirmButtonText: '确定',
					      cancelButtonText: '取消',
					      type: 'warning',
						  dangerouslyUseHTMLString: true,
						  inputErrorMessage: '请在框中输入文字',
					    }
					  )
					    .then((value) => {
							if(value && value.value=="我已知晓"){
								if(state.queryParams.planid){
									clearItem({"planid":state.queryParams.planid}).then(res=>{
										 ElMessage.success('清除成功！');
										 handleQuerySummary();
										 emits("change",state.queryParams);
									});
								}
							}else{
								ElMessage.info('未收到正确口令，本次操作无效！');
							}
					    }).catch(() => {
					      ElMessage.info('取消清除！');
					    })
				}

      function setSelectedLen(len){
        state.selectedLen = len
      }

			function handleCheckShow(){
				state.queryParams.selected=true;
				//state.queryParams.ischeck="all";
				handleQuery();
			}
			function handleQuery(){
					emits("change",state.queryParams);
			}
			function handleQuerySummary(){
				  if(state.queryParams.planid){
				  	 getSummary({'planid':state.queryParams.planid}).then(res=>{
				  			     state.summary=res.data;
				           	   });
				  }
			}
	function loadAnnouncement(){
		listConfigPages({key: ANNOUNCE_KEY, pageSize: 10}).then(res => {
			const records = res.data?.records || [];
			const exact = records.find(item => item.key === ANNOUNCE_KEY) || records[0] || null;
			state.announceConfig = exact;
			state.announcement = exact?.value || '';
		}).catch(() => {
			state.announceConfig = null;
			state.announcement = '';
		});
	}

	function openAnnounceDialog(){
		state.announceEditText = state.announcement || '';
		state.announceDialogVisible = true;
		listConfigPages({key: ANNOUNCE_KEY, pageSize: 10}).then(res => {
			const records = res.data?.records || [];
			const exact = records.find(item => item.key === ANNOUNCE_KEY) || records[0] || null;
			state.announceConfig = exact;
			state.announceEditText = exact?.value || '';
		});
	}

	function submitAnnouncement(){
		const value = (state.announceEditText || '').trim();
		state.announceSaving = true;
		const done = () => {
			state.announceSaving = false;
			state.announceDialogVisible = false;
			state.announcement = value;
			ElMessage.success('公告保存成功');
			loadAnnouncement();
		};
		const fail = () => {
			state.announceSaving = false;
			ElMessage.error('公告保存失败');
		};
		if (state.announceConfig?.id) {
			updateConfigAccount({
				...state.announceConfig,
				key: ANNOUNCE_KEY,
				value,
				status: state.announceConfig.status ?? 1,
			}).then(done).catch(fail);
		} else {
			addConfigAccount({
				key: ANNOUNCE_KEY,
				value,
				status: 1,
				remark: '供货订单公共公告',
			}).then(done).catch(fail);
		}
	}

	var timer=null;
	onMounted(()=>{
		loadAnnouncement();
	});
			 defineExpose({ handleQuerySummary ,setSelectedLen });
			function handlePlanChange(value,plan){
				state.queryParams.planid=value;
				state.queryParams.plan=plan;
				marketRef.value.show(null,true);
				handleQuery();
				handleQuerySummary();
			}

			function handleMarketChange(val){
				state.queryParams.marketplaceids=val;
				handleQuery();
			}
			function openUpload(){
				uploadDialogRef.value.show({'template':"PurchasePlanMaterialWarhouse",'title':"当前计划本地SKU入库仓库关系导入"});
			}

			function handleUpload(formDatas){
				formDatas.append("planid",state.queryParams.planid)
				uploadPurchaseWarehouse(formDatas).then(res=>{
						ElMessage.success( "上传成功！");
					handleQuery();
					uploadDialogRef.value.hide();
				});
			}
			function handleExpendAll(value){
				      state.queryParams.expendall=value;
					  emits("expend",value);
			}
			function getStatus(id){
				state.queryParams.status=id;
				handleQuery();
			}
			function getOwner(id){
				state.queryParams.owner=id;
				handleQuery();
			}
			function getTags(tags){
				state.queryParams.tags=tags;
				handleQuery();
			}
			function getCategory(value){
				state.queryParams.categoryid=value;
			}
			function handleWarehouseChange(value){
				state.queryParams.warehouseid=value;
				handleQuery();
				handleQuerySummary();
			}
      const count = ref(1)
      function preview(){
        // dialogVisible.value = true;
        // count.value = count.value + 1;
        // let url = [
        //   {filePath:'https://erp.aussieunion.com/aussie/erp/wayfair/UK618817750.pdf' , name:"UK618817750.pdf"},
        //   {filePath:'https://erp.aussieunion.com/aussie/erp/photos/20250401122537.jpg',name: '20250401122537.jpg'}]
        // console.log(url[count.value%2])
        // file = url[count.value%2]

        let fileList = [
          {name:'20250401122537.jpg',filePath:'https://erp.aussieunion.com/aussie/erp/photos/20250401122537.jpg'},
          {name:'UK618817750.pdf',filePath:'https://erp.aussieunion.com/aussie/erp/wayfair/UK618817750.pdf'},
          {name:'abc.xlsx',filePath:'https://erp.aussieunion.com/aussie/erp/photos/abc.xlsx'},
          {name:'doc.docx',filePath:'https://erp.aussieunion.com/aussie/erp/photos/doc.docx'},
        ]


      }
			function resetQuery(){
        state.queryParams = {
          planNoSearch: null,
          skuSearch: null,
          lineList: [],
          planStatusList: []
        }
				handleQuery(state.queryParams);
			}
			function resetForm(){
				moreSearchVisible.value =false
			}
			function rankChange(value){
				state.queryParams.currentRank=value;
				state.queryParams.sort=value;
				state.queryParams.order=state.queryParams.currentSolt;
				handleQuery("opt");
			}
			function handleGroupChange(value,isInit){
				state.queryParams.groupid=value;
				handleQuery();
				handleQuerySummary();
			}
			function soltChange(value){
				state.queryParams.currentSolt=value;
				handleQuery("opt");
			}
			function showFbaDeliveryDialog(){deliverRef.value.show()}
			function handleCalu(){
				    state.loading=true;
				    state.progress=0;
					planApi.calPlanModel(state.queryParams).then(res=>{
						state.progress=100;
						state.loading=false;
						ElMessage.success('计算成功！');
						handleQuery();
					})
			}
			function gotoSalePre(){
				router.push({
					path:"/amazon/sales/forecast",
					query:{
						title:'销售计划',
						path:"/amazon/sales/forecast",
					}
				})
			}

			/* 发货提交 */
			function submitPlan(){
        emits("opPlan",true)
			}
			function downloadCheckList(){
				state.downloading=true;
				editApi.downloadItemList({"planid":state.queryParams.planid},()=>{
					state.downloading=false;
				});
			}
</script>

<style>
	.mytagsgroup .el-input__wrapper{
		border-top-right-radius:0em;
		border-bottom-right-radius:0em;
	}
	.sys-headr-top{
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding:16px 24px;
		border-bottom:1px solid var(--el-border-color);
		background-color:var(--el-bg-color);
	}
	.no-flex-warp{
		flex-wrap:inherit;
	}
	.m-r-16{
		margin-right:16px;
	}
	.m-l-0{
		margin-right:-8px;
	}

	.p-2{
		bottom:40px;
	}
	.m-b-4{
		margin-bottom:4px;
	}
	.isAffix .affix-s{
		background-color:rgba(0,0,0,0.8);
		border-radius: 4px;
		padding:4px 8px;
		height:24px!important;
		white-space: nowrap;
		color:#fff;
	}
	.affix-s{
		margin-right:8px;
		margin-left:8px;
	}

	.announce-banner{
		display: flex;
		align-items: stretch;
		margin-bottom: 12px;
		border-radius: 8px;
		overflow: hidden;
		background: linear-gradient(90deg, #fff7ed 0%, #fffbeb 55%, #ffffff 100%);
		border: 1px solid #fed7aa;
		box-shadow: 0 1px 2px rgba(154, 52, 18, 0.06);
	}
	.announce-banner__accent{
		width: 4px;
		flex-shrink: 0;
		background: linear-gradient(180deg, #f97316 0%, #ea580c 100%);
	}
	.announce-banner__body{
		display: flex;
		align-items: flex-start;
		gap: 10px;
		padding: 10px 14px;
		min-width: 0;
		flex: 1;
	}
	.announce-banner__tag{
		flex-shrink: 0;
		display: inline-flex;
		align-items: center;
		height: 22px;
		padding: 0 8px;
		border-radius: 4px;
		font-size: 12px;
		font-weight: 600;
		letter-spacing: 0.02em;
		color: #9a3412;
		background: #ffedd5;
		border: 1px solid #fdba74;
		line-height: 1;
	}
	.announce-banner__text{
		margin: 0;
		flex: 1;
		min-width: 0;
		color: #7c2d12;
		font-size: 13px;
		line-height: 1.6;
		white-space: pre-wrap;
		word-break: break-word;
	}
</style>
