<template>
	<h3 id="base" class="tab-scroll">基础信息</h3>
	<el-form-item label="产品图片" v-if="type!='package'">
		<el-upload
		    action="#"
		    list-type="picture-card"
			:show-file-list="false"
			:limit="1"
			:multiple="false"
			accept=".png,.jpeg,.jpg,.bmp"
			:headers="headers"
			:http-request="uploadFiles"
			:before-upload="beforeUpload"
			:on-exceed="handleExceed"
			 ref="uploadRef"
			auto-upload="true"
		>
		<div v-if="dataForms.id" >
			<img  width="130" height="130" v-if="dataForms.image && dataForms.image!=undefined"   :src="dataForms.image" alt="产品图片" />
			<img width="130" height="130" v-else   :src="$require('empty/noimage40.png')" alt="暂无图片" />
		</div>
		<el-icon v-else>
			<img  width="130" height="130" v-if="dataForms.image && dataForms.image!=undefined"   :src="dataForms.image" alt="产品图片" />
			<Plus v-else />
		</el-icon>
		</el-upload>
	</el-form-item>
	<el-form-item prop="baseforms.name" label="产品名称" >
		  <el-input v-model="dataForms.name"  clearable placeholder="产品名称"> </el-input>
	</el-form-item>
  <el-row >
    <el-col :span="12">
      <el-form-item prop="baseforms.nameCn"  label="中文名称" >
        <el-input class="in-wi-24" v-model="dataForms.nameCn" clearable  placeholder="中文名称"> </el-input>
      </el-form-item>
    </el-col>
    <el-col :span="12">
      <el-form-item label="是否配件" prop="baseforms.partFlag" :rules="{ required: true, message: '是否配件不能为空'}"  class="grid-row">
        <el-radio-group  v-model="dataForms.partFlag">
          <el-radio  style="width: 80px;" size="small" :label="0" border>否</el-radio>
          <el-radio  style="width: 80px" size="small" :label="1" border>是</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-col>
  </el-row>

	<el-row>
		<el-col :span="12">
			<el-form-item label="SKU" prop="baseforms.sku" :rules="{ required: true,  message: 'SKU不能为空'}">

				<el-input v-if="dataForms.id && cp !== '1'"  class="in-wi-24" v-model="dataForms.sku" disabled clearable placeholder="建议用字母加数字"> </el-input>
        <el-input v-else class="in-wi-24"  v-model="dataForms.sku" clearable  placeholder="建议用字母加数字"> </el-input>



			</el-form-item>

			<el-form-item label="品牌"  v-if="type=='product'" class="grid-row">
				<el-select class="in-wi-24" clearable v-model="dataForms.brandid" placeholder="选择品牌">
					<el-option v-for="(item,index) in brandlist" :label="item.name" :value="item.id" />
				</el-select>
				<el-button type="primary"  link @click="jumpBrand">
					<el-icon class="ic-cen font-small">
						<Edit />
					</el-icon>
					编辑</el-button>
			</el-form-item>

			<el-form-item v-if="false" label="品类" class="grid-row">
				<el-select class="in-wi-24" clearable v-model="dataForms.categoryid" placeholder="选择品类">
					<el-option v-for="(item,index) in catelist" :label="item.name" :value="item.id" />
				</el-select>
				<el-button type="primary"  link  @click="jumpCategory">
					<el-icon class="ic-cen font-small">
						<Edit />
					</el-icon>
					编辑</el-button>
			</el-form-item>
	
			<el-form-item   label="采购负责人">
				<el-input  class="in-wi-24" disabled clearable v-model="dataForms.ownerName"  placeholder="采购负责人"> </el-input>
			</el-form-item>
			<el-form-item    label="采购主管">
				<el-input  class="in-wi-24" disabled clearable v-model="dataForms.deptManagerName"  placeholder="采购主管"> </el-input>
			</el-form-item>
      <el-form-item v-if="type=='product'" label="采购助理" prop="baseforms.purchaseAssistantId" :rules="{ required: true, message: '采购助理不能为空'}" class="grid-row">
        <el-select  class="in-wi-24" filterable clearable v-model="dataForms.purchaseAssistantId" placeholder="采购助理">
          <el-option v-for="(item,index) in state.sysUserList" :value="item.id" :key="index" :label="item.account"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item v-if="type=='product'" label="售后负责人" prop="baseforms.afterSalesManagerId" :rules="{ required: true, message: '售后负责人不能为空'}">
        <el-select  class="in-wi-24" filterable clearable v-model="dataForms.afterSalesManagerId" placeholder="售后负责人">
          <el-option v-for="(item,index) in state.sysUserList" :value="item.id" :key="index" :label="item.account"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item v-if="type=='product'" label="船务">
        <el-select  class="in-wi-24" filterable clearable v-model="dataForms.shippingClerkId" placeholder="船务">
          <el-option v-for="(item,index) in state.sysUserList" :value="item.id" :key="index" :label="item.account"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item v-if="type=='product'" label="运营主管">
        <el-select  class="in-wi-24" filterable clearable v-model="dataForms.operationManagerId" placeholder="运营主管">
          <el-option v-for="(item,index) in state.sysUserList" :value="item.id" :key="index" :label="item.account"></el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="条形码" required>
        <el-input  class="in-wi-24" clearable v-if="dataForms.id && cp !== '1'" disabled style="width: 22%"   v-model="dataForms.barcodePrefix"  placeholder="条形码前缀"> </el-input>
        <el-input  class="in-wi-24" clearable v-else style="width: 22%"  v-model="dataForms.barcodePrefix"  placeholder="条形码前缀"> </el-input>
        <span class="text-gray-500"> - </span>
        <el-input  class="in-wi-24" clearable v-if="dataForms.id  && cp !== '1'" disabled style="width: 23%" v-model="dataForms.barcodeNumber"  placeholder="条形码数值 (选填)"> </el-input>
        <el-input  class="in-wi-24" clearable v-else style="width: 23%" v-model="dataForms.barcodeNumber"  placeholder="条形码数值 (选填)"> </el-input>
        <span class="text-gray-500"> - </span>
        <el-input  class="in-wi-24" clearable v-if="dataForms.id && cp !== '1' " disabled style="width: 22%"  v-model="dataForms.barcodeSuffix"  placeholder="条形码后缀"> </el-input>
        <el-input  class="in-wi-24" clearable v-else style="width: 22%"  v-model="dataForms.barcodeSuffix"  placeholder="条形码后缀"> </el-input>

<!--        <copy v-if="dataForms.barcodePrefix && dataForms.barcodeNumber && dataForms.barcodeSuffix" style="cursor:pointer;margin-top: 13px"-->
<!--              @click.stop="CopyText(dataForms.barcodePrefix+dataForms.barcodeNumber+dataForms.barcodeSuffix)" title='复制条码' theme="outline" size="20" fill="#666" :strokeWidth="3"/>-->

        <el-button type="primary"
                   v-if="dataForms.barcodePrefix && dataForms.barcodeNumber && dataForms.barcodeSuffix"
                   link @click.stop="CopyText(dataForms.barcodePrefix+dataForms.barcodeNumber+dataForms.barcodeSuffix)"  >
          <el-icon class="ic-cen">
            <Copy/>
          </el-icon>
          </el-button>


      </el-form-item>

			<el-form-item label="货物类型"  class="grid-row">
				<el-radio-group
					class="in-wi-24"
					v-model="dataForms.typeOfGoods"
					text-color="#fff"
					fill="#6cf"
					size="default"
				>
					<el-radio-button
							v-for="item in state.typeOfGoods"
							:key="item.code"
							:label="item.code">
						{{item.name}}
					</el-radio-button>
				</el-radio-group>
			</el-form-item>

		</el-col>
    <el-col :span="12">

      <el-form-item label="销售链接"   class="grid-row" >
        <el-input  class="in-wi-24"  clearable v-model="dataForms.saleLink"  placeholder="请输入销售链接"> </el-input>
      </el-form-item>
      <el-form-item label="用途"  class="grid-row" >
        <el-input  class="in-wi-24"  clearable v-model="dataForms.useTo"  placeholder="请输入用途"> </el-input>
      </el-form-item>
      <el-form-item label="材质"  class="grid-row">
        <el-input  class="in-wi-24"  clearable v-model="dataForms.materialQuality"  placeholder="请输入材质"> </el-input>
      </el-form-item>
      <el-form-item label="入库包装材质"  class="grid-row">
        <el-select
            class="in-wi-24"
            v-model="dataForms.packagingMaterial"
            placeholder="Select"
            clearable
            size="default"
        >
          <el-option
              v-for="item in state.packagingMaterial"
              :key="item.code"
              :label="item.name"
              :value="item.code"
          />
        </el-select>
      </el-form-item>

			<el-form-item label="产品分类"  class="grid-row">
        <el-select
            class="in-wi-24"
            v-model="dataForms.zlCategoryId"
            placeholder="请选择商品品类"
            :clearable="true"
            size="default"
        >
          <el-option
              v-for="(item,index) in state.zlCategorys"
              :key="index"
              :label="item.categoryName"
              :value="item.categoryId"
          />
        </el-select>
			</el-form-item>
      <el-form-item label="商品品类" >
        <el-select
            class="in-wi-24"
            v-model="dataForms.catIdLevel2"
            placeholder="请选择商品品类"
            :clearable="true"
            size="default"
        >
          <el-option
              v-for="item in state.catIdLevel2"
              :key="item.category_id"
              :label="item.category_name"
              :value="item.category_id"
          />
        </el-select>
      </el-form-item>
      <el-form-item v-if="type=='product'" label="运营组长">
        <el-select  class="in-wi-24" filterable clearable v-model="dataForms.operationLeaderId" placeholder="运营组长">
          <el-option v-for="(item,index) in state.sysUserList" :value="item.id" :key="index" :label="item.account"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item v-if="type=='product'" label="运营专员">
        <el-select  class="in-wi-24" filterable clearable v-model="dataForms.operationStaffId" placeholder="运营专员">
          <el-option v-for="(item,index) in state.sysUserList" :value="item.id" :key="index" :label="item.account"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="TNW独家"  class="grid-row">
        <el-radio-group  v-model="dataForms.tnwExclusive">
          <el-radio  style="width: 80px" size="small" :label="1" border>是</el-radio>
          <el-radio  style="width: 80px;" size="small" :label="0" border>否</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item v-if="type=='product'" label="运营组长">
        <el-select  class="in-wi-24" filterable clearable v-model="dataForms.operationLeaderId" placeholder="运营组长">
          <el-option v-for="(item,index) in state.sysUserList" :value="item.id" :key="index" :label="item.account"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item v-if="type=='product'" label="运营专员">
        <el-select  class="in-wi-24" filterable clearable v-model="dataForms.operationStaffId" placeholder="运营专员">
          <el-option v-for="(item,index) in state.sysUserList" :value="item.id" :key="index" :label="item.account"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="TNW独家"  class="grid-row">
        <el-radio-group  v-model="dataForms.tnwExclusive">
          <el-radio  style="width: 80px" size="small" :label="1" border>是</el-radio>
          <el-radio  style="width: 80px;" size="small" :label="0" border>否</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="含电"  class="grid-row">
        <el-radio-group  v-model="dataForms.electricFlag">
          <el-radio  style="width: 80px;" size="small" :label="0" border>不含电</el-radio>
          <el-radio  style="width: 80px" size="small" :label="1" border>含电</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-col>
	</el-row>


  <el-row v-if="dataForms.electricFlag">
    <el-col :span="8">
      <el-form-item label="种类"  >
        <el-select
            class="in-wi-24"
            v-model="dataForms.batteryTypeId"
            placeholder="电池种类"
            clearable
            size="default"
        >
          <el-option
              v-for="item in [{name:'锂离子电池',code:1},{name:'锂金属电池',code:2},{name:'非锂电池',code:3}]"
              :key="item.code"
              :label="item.name"
              :value="item.code"
          />
        </el-select>
      </el-form-item>
    </el-col>
    <el-col :span="8">
      <el-form-item label="包装" >
        <el-select
            class="in-wi-24"
            v-model="dataForms.batteryPackId"
            placeholder="电池包装"
            clearable
            size="default"
        >
          <el-option
              v-for="item in [{name:'纯电',code:1},{name:'内置',code:2},{name:'外置',code:3}]"
              :key="item.code"
              :label="item.name"
              :value="item.code"
          />
        </el-select>
      </el-form-item>
    </el-col>
    <el-col :span="8">
      <el-form-item label="电池芯/组" >
        <el-select
            class="in-wi-24"
            v-model="dataForms.batteryGroupId"
            placeholder="电池芯/组"
            clearable
            size="default"
        >
          <el-option
              v-for="item in [{name:'电池芯',code:1},{name:'电池组',code:2}]"
              :key="item.code"
              :label="item.name"
              :value="item.code"
          />
        </el-select>
      </el-form-item>
    </el-col>

  </el-row>
  <el-row v-if="dataForms.electricFlag">
    <el-col :span="8">
      <el-form-item label="功率"  >
        <el-input   class="in-wi-24"  v-model="dataForms.batteryPower"  placeholder="电池功率"> </el-input>
      </el-form-item>
    </el-col>
    <el-col :span="8">
      <el-form-item label="重量(KG)"  >
        <el-input   class="in-wi-24"  v-model="dataForms.batteryWeight"  placeholder="电池重量"> </el-input>
      </el-form-item>
    </el-col>
    <el-col :span="8">
      <el-form-item label="UN编码"  >
        <el-input   class="in-wi-24"  v-model="dataForms.unNumber"  placeholder="UN编码"> </el-input>
      </el-form-item>
    </el-col>
  </el-row>

	<el-form-item label="备注">
		<el-input v-model="dataForms.remark" maxlength="2000" placeholder="产品备注"  show-word-limit type="textarea" />
	</el-form-item>
	
 
	
</template>

<script  setup>
import {Edit} from '@element-plus/icons-vue'
import {Copy, Plus} from '@icon-park/vue-next';
import {onMounted, reactive, ref, toRefs} from 'vue'
import {useRouter} from 'vue-router'
import brandApi from '@/api/erp/material/brandApi.js';
import categoryApi from '@/api/erp/material/categoryApi.js'
import materialApi from '@/api/erp/material/materialApi.js';
import {ElMessage, genFileId} from 'element-plus'
import {getAllTags} from '@/api/sys/admin/tag.js';
import { listUserPages } from "@/api/sys/admin/user.js"
import CopyText from "@/utils/copy_text.js";

let uploadRef=ref();
			let router = useRouter()
			const iscopy=router.currentRoute.value.query.iscopy;
			const type=router.currentRoute.value.query.type;
			const cp=router.currentRoute.value.query.cp;
			let props = defineProps({
				dataForms:Object,
				tagsValue:[],
			})
			let state=reactive({
				brandlist:[],
				catelist:[],
        sysUserList: [],
				imgfile:{},
				markVisable:false,
				tagsList:[],
				markprops:{ multiple: true },
				checktags:'',
				tagsNodes:[],
				copypage:iscopy,
        itemShapeList: [
            {
              code: "STRIP",
              name: "规则长条形"
            },
          {
            code: "SQUARE",
            name: "规则方形"
          },
          {
            code: "ROUND",
            name: "规则圆形"
          },
          {
            code: "IRREGULAR",
            name: "不规则形状"
          }
        ],
        packagingMaterial: [
          {
            code: 'CARTON',
            name: '通用纸箱',
          },
          {
            code: 'COURIER',
            name: '快递袋',
          },
          {
            code: 'BUBBLE',
            name: '气泡袋',
          },
          {
            code: 'WOVEN',
            name: '编织袋',
          },
          {
            code: 'METAL',
            name: '金属容器',
          },
          {
            code: 'CORTICAL',
            name: '皮质',
          },
          {
            code: 'FOAM',
            name: '泡沫箱',
          },
          {
            code: 'PLASTIC',
            name: '塑料袋',
          },
          {
            code: 'ELSE',
            name: '其他',
          },


        ],
				// 谷仓必填字段---start
				typeOfGoods: [
					{
						code: 0,
						name: '包裹',
					},
					{
						code: 1,
						name: '信封',
					}],
				skuWrapperType: [
					{
						code: 1,
						name: '预包装',
					},
					{
						code: 2,
						name: '销售包装',
					},
					{
						code: 3,
						name: '原包彩盒',
					}],
				catIdLevel2: [],
				// 谷仓必填字段---end
				//中链必填字段---start
				zlCategorys: [],
				zlStockUnits: []
				//中链必填字段---end
				});
			defineExpose({
			  loadBrandCateList
			})
			 let {dataForms,tagsValue} =toRefs(props);

			 let {
				tags,brandlist,catelist,
			    imgfile,tagsList,
			    markVisable,markprops,checktags,tagsNodes,copypage
				} =toRefs(state);

  let headers=ref({"Content-Type": "multipart/form-data" });
  let tagsRef=ref();
  onMounted(()=>{
    setTimeout(function(){editTags(); getGCCategory(); getZLCategory(); getZLStockUnits();},300);
    getSysUsers();
  })

			//选中标签
			function openPopover(){
				let arr =[]
				props.dataForms.tagOptions.forEach((item)=>{
					item.marks.forEach((sub)=>{
						arr.push({name:sub.name})
					})
				})
				tags.forEach((item)=>{
					item.marks.forEach((sub)=>{
						for(var i=0;i<arr.length;i++)
						if(sub.name==arr[i].name){
							sub.value=true
						}
					})
				})
			}
			//跳转到品牌管理
			function jumpBrand(){
				router.push({
					path:"/erp/baseinfo/brand",
					query:{
						title:'品牌管理',
						path:'/erp/baseinfo/brand',
					}
				})
			}
			function jumpCategory(){
				router.push({
				path:"/erp/baseinfo/category",
				query:{
					title:'品类管理',
					path:'/erp/baseinfo/category',
				},
				})
			}
			
			function jumptags(){
				router.push({
				path:"/sys/tags",
				query:{
					title:'产品标签',
					path:'/sys/tags',
				},
				})
			}
		//变为单选
		function tagChange(row,item){
			  row.forEach((i)=>{
				  if(i.name!==item.name){
					  i.value = false
				  }
			  })
		}
		function loadBrandCateList(){
			brandApi.getBrand().then((res)=>{
				state.brandlist=res.data;
			});
			categoryApi.getcategory().then((res)=>{
				state.catelist=res.data;
			});
		}
		//文件上传之前
		function beforeUpload(file){
			if (file.type != "" || file.type != null || file.type != undefined){
			    //截取文件的后缀，判断文件类型
				//const FileExt = file.name.replace(/.+\./, "").toLowerCase();
				//计算文件的大小
				const isLt5M = file.size / 1024  < 5000; //这里做文件大小限制
				//如果大于50M
				if (!isLt5M) {
					ElMessage.error('上传文件大小不能超过 5000KB!!');
					return false;
				}
				else {
				   props.dataForms.image=URL.createObjectURL(file);
				   return true;
				}
			}
		}
		function uploadFiles(item){
			//上传文件的需要formdata类型;所以要转
			state.imgfile=item.file;
			props.dataForms.imgfile=item.file;
		}
		function handleExceed(files){
			uploadRef.value.clearFiles();//清空图片list
			const file=files[0];
			file.uid = genFileId();
			uploadRef.value.handleStart(file);//手动选择图片
			props.dataForms.image=URL.createObjectURL(file);
			uploadRef.value.submit();//上传图片
		}
		function Addtag(){
			router.push({
				path:'/sys/tags',
				query:{
				  title:"产品标签",
				  path:'/sys/tags',
				}
			})
		}
		function changeTags(tags){
			 var items="";
			 if(tags){
				  tags.forEach(function(item){
					  items+=(item[1]+",");
				  });
			 }else{
				 items="";
			 }
			 state.checktags=items;
			 submitTags();
		}
		function submitTags(){
			props.dataForms.taglist=state.checktags;
			state.tagsNodes=[];
			if(tagsRef.value.getCheckedNodes() && tagsRef.value.getCheckedNodes().length>0){
				 tagsRef.value.getCheckedNodes().forEach(function(item){
					 if(item.level==2){
						 state.tagsNodes.push({"name":item.label});
					 }
				 });
				 props.dataForms.tagNameList=state.tagsNodes;
			}
			state.markVisable=false;
		}
		function editTags(){
			getAllTags().then(res => {
				state.tagsList=res.data;
			});
			//state.markVisable =true;
		}
		function getGCCategory(){
			materialApi.getGCCategory().then(res => {
				state.catIdLevel2=res.data;
			});
		}
		function getZLCategory(){
			materialApi.getZLCategory().then(res => {
				state.zlCategorys=res.data;
			});
		}
		function getZLStockUnits(){
			materialApi.getZLStockUnits().then(res => {
				state.zlStockUnits=res.data;
			});
		}
		function changeOwner(id){
			 props.dataForms.owner=id;
		}

    function getSysUsers(){
      listUserPages({}).then(res=>{
          state.sysUserList = res.data.records
      })
    }

			
</script>

<style scoped>
	.scoped-form .el-form-item{
		margin-bottom:0px;
	}

  .sku .i-icon-copy{cursor:pointer;opacity: 0;}
	 .footer-right{
		text-align: right;
		margin-top:16px;
	}
	.right-align-list .el-descriptions__label{
		width:100px;
		text-align: right;
		padding-right:16px;
	}
	.in-wi-24{
		width: 400px;
	}
</style>
