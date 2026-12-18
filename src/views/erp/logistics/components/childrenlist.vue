<template>

  <div class="mysql">
    <div class="con-header">
            <el-tabs v-model="activeName" tab-position="left" @tab-change="handleQuery" class="demo-tabs" >
        <el-tab-pane label="尾程报价" name="first">
          <el-tabs v-model="queryParams.ftype"  class="demo-tabs" @tab-change="handleQuery">
            <el-tab-pane label="物流规则配置" :name="'rule'"></el-tab-pane>
            <el-tab-pane label="物流报价"  :name="'quote'" ></el-tab-pane>
            <el-tab-pane label="物流邮编" :name="'code'" ></el-tab-pane>
          </el-tabs>
          <el-row>
            <el-space v-if="queryParams.ftype === 'rule'">
              <el-row>
                <el-col :span="24">
                  <el-button  type="primary" class="im-but-one" @click.stop="handleAdd">
                    <plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>
                    <span>添加规则</span>
                  </el-button>
                  <el-input  v-model="queryParams.search" clearable @input="handleQuery" placeholder="规则名称" style="width: 250px;margin-left: 5px" class="input-with-select" >
                    <template #suffix>
                      <el-icon style="font-size:16px;" class="el-input__icon" @click="handleQuery"><search/></el-icon>
                    </template>
                  </el-input>
                  <el-button :disabled="state.ids.length < 1" type="danger" class="im-but-one" style="margin-left: 5px" @click.stop="handleBatchDelete">
                    <span>批量删除规则</span>
                  </el-button>
                  <el-row>
                    <el-col :span="24">
                      <el-card style="margin-top: 5px ;color: red">
                        <template #header>
                          <div class="card-header" >
                            <span >参数说明</span>
                          </div>
                          <p>L=最长边(CM)，M=第二长边(CM)，S=最短边(CM)，GW=实重(KG)，BW=计费重(KG)，WBW=出库费计费重(KG)，T=体积(m3)，CW=体积重(KG),M3=第二长边之和(CM)</p>
                          <p style="margin-top: 5px;margin-bottom: 5px">例如：最长边大于200时，则表达式为:L>200 </p>
                          <p>公式支持操作符:and(且)，or(或)例如:L>200 and M>150 and GW>2 或者(L+M)*2>150 Math.ceil(BW) 向上取整</p>
                        </template>
                      </el-card>
                    </el-col>
                  </el-row>
                </el-col>
              </el-row>

            </el-space>
            <el-space v-else-if="queryParams.ftype === 'quote'">
              <el-button type="primary" class="im-but-one" @click.stop="handleAddQuote(1)">
                <plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>
                <span>添加报价</span>
              </el-button>
              <el-input  v-model="queryParams.search" clearable @input="handleQuery" placeholder="分区" style="width: 250px;margin-left: 5px" class="input-with-select" >
                <template #suffix>
                  <el-icon style="font-size:16px;" class="el-input__icon" @click="handleQuery"><search/></el-icon>
                </template>
              </el-input>
              <el-button type="warning" class="im-but-one" @click.stop="handleClearQuote">
                <span>清空报价</span>
              </el-button>
            </el-space>
            <el-space v-else>
              <el-button type="primary" class="im-but-one" @click.stop="uploadAddCode">
                <plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>
                <span>上传邮编</span>
              </el-button>
              <el-button type="primary" class="im-but-one" @click.stop="handleAddCode">
                <plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>
                <span>添加邮编</span>
              </el-button>
              <el-input  v-model="queryParams.search" clearable @input="handleQuery" placeholder="邮编" style="width: 250px;margin-left: 5px" class="input-with-select" >
                <template #suffix>
                  <el-icon style="font-size:16px;" class="el-input__icon" @click="handleQuery"><search/></el-icon>
                </template>
              </el-input>
              <el-button type="warning" class="im-but-one" @click.stop="handleClearCode">
                <span>清空邮编</span>
              </el-button>
            </el-space>
          </el-row>

          <div class="con-body">
            <global-table ref="globalTableRef"
                          :tableData="tableData"
                          :height="props.ftype!='oversea'?'calc(100vh - 240px)':'calc(100vh - 310px)'"
                          @loadTable="loadtableData"
                          @selectionChange="handleSelectionChange"
                          :stripe="true"  style="width: 100%;margin-bottom:16px;">

              <template #field v-if="queryParams.ftype === 'rule'">

                <el-table-column type="selection" width="55" />

                <el-table-column prop="number" :show-overflow-tooltip="true" label="规则名称" width="145">
                  <template #default="scope">

                    <div> {{scope.row.ruleName}}</div>

                  </template>
                </el-table-column>

                <el-table-column prop="number" label="规则表达式" width="300">
                  <template #default="scope">
                    <el-tooltip class="item" :content="scope.row.logiExpression" effect="dark" placement="top">
                      <div> {{scope.row.logiExpression}}</div>
                    </el-tooltip>
                  </template>
                </el-table-column>

                <el-table-column prop="optypeName" label="操作类型" width="145">
                  <template #default="scope">
                    <div> {{scope.row.optypeName}}</div>
                  </template>
                </el-table-column>


                <el-table-column prop="number" label="规则费用1" width="180">
                  <template #default="scope">
                    <div> {{scope.row.fee}}</div>
                  </template>
                </el-table-column>

                <el-table-column prop="number" label="规则费用2" width="145">
                  <template #default="scope">
                    <div> {{scope.row.fee2}}</div>
                  </template>
                </el-table-column>

                <el-table-column label="操作" align="center" width="140">
                  <template #default="scope">
                    <el-space>
                      <div> <el-button type="primary" v-hasPerm="'erp:rule:edit'" link @click="handleUpdate(scope.row)">编辑</el-button>
                      </div>
                      <div><el-button  type="primary" v-hasPerm="'erp:rule:del'" link @click="handleDelete(scope.row)">删除</el-button>
                      </div>
                    </el-space>
                  </template>
                </el-table-column>
              </template>


              <template #field v-if="queryParams.ftype === 'quote'">
                <el-table-column prop="startWeight" label="启始重量" width="145" />
                <el-table-column prop="endWeight" label="截止重量" width="145" />
                <el-table-column prop="zoneName" label="分区" width="145" />
                <el-table-column prop="baseFee" label="基本费用" width="145" />
                <el-table-column prop="perAddFee" label="续重每KG费用" width="145" />
                <el-table-column prop="minConsume" label="低消费用" width="145" />
                <el-table-column prop="currencyCode" label="币种" width="145" />
                <el-table-column prop="currencyCode" label="操作" width="80" >
                  <template #default="scope">
                    <el-button type="primary" link @click="editLogQuote(scope.row,activeName.value)">编辑</el-button>
                  </template>
                </el-table-column>
              </template>

              <template #field v-if="queryParams.ftype === 'code'">
                <el-table-column prop="startPostCode" label="启始邮编" width="145" />
                <el-table-column prop="endPostCode" label="截止邮编" width="145" />
                <el-table-column prop="country" label="国家" width="145" />
                <el-table-column prop="zoneName" label="分区" width="145" />
                <el-table-column prop="cityName" label="城市" width="145" />
                <el-table-column prop="baseFee" label="偏远基础物流费" width="145" />
                <el-table-column prop="perAddFee" label="续重每KG" width="145" />
                <el-table-column prop="minConsume" label="最低消费" width="145" />
                <el-table-column prop="perAddFee" label="操作" width="145" >
                  <template #default="scope">
                    <el-button type="primary" link @click="editPostCode(scope.row)">编辑</el-button>
                    <el-button type="danger" link @click="delPostCode(scope.row)">删除</el-button>
                  </template>
                </el-table-column>
              </template>
            </global-table>
          </div>
        </el-tab-pane>



         <el-tab-pane label="选仓报价" name="two">
          <el-tabs v-model="queryParams.ftype"  class="demo-tabs" @tab-change="handleQuery">
            <el-tab-pane label="物流规则配置" :name="'rule'"></el-tab-pane>
            <el-tab-pane label="物流报价"  :name="'quote'" ></el-tab-pane>
            <el-tab-pane label="物流邮编" :name="'code'" ></el-tab-pane>
          </el-tabs>
          <el-row>
            <el-space v-if="queryParams.ftype === 'rule'">
              <el-row>
                <el-col :span="24">
                  <el-button  type="primary" class="im-but-one" @click.stop="handleAdd">
                    <plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>
                    <span>添加规则</span>
                  </el-button>
                  <el-input  v-model="queryParams.search" clearable @input="handleQuery" placeholder="规则名称" style="width: 250px;margin-left: 5px" class="input-with-select" >
                    <template #suffix>
                      <el-icon style="font-size:16px;" class="el-input__icon" @click="handleQuery"><search/></el-icon>
                    </template>
                  </el-input>
                  <el-button :disabled="state.ids.length < 1" type="danger" class="im-but-one" style="margin-left: 5px" @click.stop="handleBatchDelete">
                    <span>批量删除规则</span>
                  </el-button>
                  <el-row>
                    <el-col :span="24">
                      <el-card style="width: 1200px !important;margin-top: 5px ;color: red">
                        <template #header>
                          <div class="card-header" >
                            <span >参数说明</span>
                          </div>
                          <p>L=最长边(CM)，M=第二长边(CM)，S=最短边(CM)，GW=实重(KG)，BW=计费重(KG)，WBW=出库费计费重(KG)，T=体积(m3)，CW=体积重(KG),M3=第二长边之和(CM)</p>
                          <p style="margin-top: 5px;margin-bottom: 5px">例如：最长边大于200时，则表达式为:L>200 </p>
                          <p>公式支持操作符:and(且)，or(或)例如:L>200 and M>150 and GW>2 或者(L+M)*2>150 Math.ceil(BW) 向上取整</p>
                        </template>
                      </el-card>
                    </el-col>
                  </el-row>
                </el-col>
              </el-row>
            </el-space>
            <el-space v-else-if="queryParams.ftype === 'quote'">
<!--              <el-button type="primary" class="im-but-one" @click.stop="handleAddQuote(1)">-->
<!--                <plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>-->
<!--                <span>添加报价</span>-->
<!--              </el-button>-->
              <el-button type="primary" class="im-but-one" @click.stop="handleAddQuote(2)">
                <plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>
                <span>添加报价</span>
              </el-button>




              <el-button type="primary" class="im-but-one" @click.stop="exportQuote(2)">
                <plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>
                <span>导出报价</span>
              </el-button>
              <el-input  v-model="queryParams.search" clearable @input="handleQuery" placeholder="分区" style="width: 250px;margin-left: 5px" class="input-with-select" >
                <template #suffix>
                  <el-icon style="font-size:16px;" class="el-input__icon" @click="handleQuery"><search/></el-icon>
                </template>
              </el-input>

              <el-button type="warning" class="im-but-one" @click.stop="handleClearQuote">
                <span>清空报价</span>
              </el-button>
            </el-space>
            <el-space v-else>
              <el-button type="primary" class="im-but-one" @click.stop="uploadAddCode">
                <plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>
                <span>上传邮编</span>
              </el-button>
              <el-input  v-model="queryParams.search" clearable @input="handleQuery" placeholder="邮编" style="width: 250px;margin-left: 5px" class="input-with-select" >
                <template #suffix>
                  <el-icon style="font-size:16px;" class="el-input__icon" @click="handleQuery"><search/></el-icon>
                </template>
              </el-input>
              <el-button type="warning" class="im-but-one" @click.stop="handleClearCode">
                <span>清空邮编</span>
              </el-button>
            </el-space>
          </el-row>

          <div class="con-body">
            <global-table ref="globalTableRef"
                          :tableData="tableData"
                          :height="props.ftype!='oversea'?'calc(100vh - 240px)':'calc(100vh - 310px)'"
                          @loadTable="loadtableData"
                          @selectionChange="handleSelectionChange"
                          row-key="id"
                          :stripe="true"  style="width: 100%;margin-bottom:16px;">

              <template #field v-if="queryParams.ftype === 'rule'">
                <el-table-column type="selection" width="55" />
                <el-table-column prop="number" :show-overflow-tooltip="true" label="规则名称" width="145">
                  <template #default="scope">

                    <div> {{scope.row.ruleName}}</div>

                  </template>
                </el-table-column>

                <el-table-column prop="number" label="规则表达式" width="300">
                  <template #default="scope">
                    <el-tooltip class="item" :content="scope.row.logiExpression" effect="dark" placement="top">
                      <div> {{scope.row.logiExpression}}</div>
                    </el-tooltip>
                  </template>
                </el-table-column>

                <el-table-column prop="optypeName" label="操作类型" width="145">
                  <template #default="scope">
                    <div> {{scope.row.optypeName}}</div>
                  </template>
                </el-table-column>


                <el-table-column prop="number" label="规则费用1" width="180">
                  <template #default="scope">
                    <div> {{scope.row.fee}}</div>
                  </template>
                </el-table-column>

                <el-table-column prop="number" label="规则费用2" width="145">
                  <template #default="scope">
                    <div> {{scope.row.fee2}}</div>
                  </template>
                </el-table-column>

                <el-table-column label="操作" align="center" width="140">
                  <template #default="scope">
                    <el-space>
                      <div> <el-button type="primary" link @click="handleUpdate(scope.row)">编辑</el-button>
                      </div>
                      <div><el-button  type="primary" link @click="handleDelete(scope.row)">删除</el-button>
                      </div>
                    </el-space>
                  </template>
                </el-table-column>
              </template>

              <template #field v-if="queryParams.ftype === 'quote'">
                <el-table-column prop="startWeight" label="启始重量" width="100" />
                <el-table-column prop="endWeight" label="截止重量" width="100" />
                <el-table-column prop="zoneName" :show-overflow-tooltip="true" label="分区" width="200" />
                <el-table-column prop="baseFee" label="基本费用" width="100" />
                <el-table-column prop="perAddFee" label="续重每KG费用" width="120" />
                <el-table-column prop="minConsume" label="低消费用" width="100" />
                <el-table-column prop="baseFee1" label="基本费用1" width="100" />
                <el-table-column prop="perAddFee1" label="续重每KG费用1" width="120" />
                <el-table-column prop="minConsume1" label="低消费用1" width="100" />
                <el-table-column prop="currencyCode" label="币种" width="80" />
                <el-table-column prop="currencyCode" label="操作" width="80" >
                  <template #default="scope">
                    <el-button type="primary" link @click="editLogQuote(scope.row,activeName.value)">编辑</el-button>
                  </template>
                </el-table-column>
              </template>

              <template #field v-if="queryParams.ftype === 'code'">
                <el-table-column prop="startPostCode" label="启始邮编" width="145" />
                <el-table-column prop="endPostCode" label="截止邮编" width="145" />
                <el-table-column prop="zoneName" :show-overflow-tooltip="true" label="分区" width="200" />
                <el-table-column prop="country" label="国家" width="100" />
                <el-table-column prop="cityName" label="城市" width="100" />
                <el-table-column prop="province" label="省/州" width="100" />
                <el-table-column prop="baseFee" label="偏远基础物流费" width="145" />
                <el-table-column prop="perAddFee" label="续重每KG" width="145" />
                <el-table-column prop="perAddFee" label="操作" width="145" >

                  <template #default="scope">
                    <el-button type="primary" link @click="editPostCode(scope.row)">编辑</el-button>
                    <el-button type="danger" link @click="delPostCode(scope.row)">删除</el-button>
                  </template>
                </el-table-column>
              </template>
            </global-table>
          </div>
        </el-tab-pane>
      </el-tabs>


    </div>

  </div>
  <LogiRule ref="LogiRuleRef"
             :marketList="marketList"
             :groupList="groupList"
             :ftype="props.ftype"
             :quoteType="activeName === 'first' ? 0 : 1"
             @confirm="handleQuery"/>

  <LogiCode ref="LogiCodeRef"
            :marketList="marketList"
            :groupList="groupList"
            :ftype="props.ftype"
            @confirm="handleQuery"/>

  <LogiQuote ref="LogiQuoteRef"
            :marketList="marketList"
            :groupList="groupList"
            :ftype="props.ftype"
            @confirm="handleQuery"/>


  <editCode ref="editCodeRef"
            :ftype="props.ftype"
            @confirm="handleQuery"/>

  <editQuote ref="editQuoteRef"
            :ftype="props.ftype"
            :currentIdx="state.currentIdx"
            @confirm="handleQuery"/>


  <UploadDialog ref="uploadDialogRef"  @upload="handleUpload"></UploadDialog>
  <UploadDialogFee ref="UploadDialogFeeRef"  @upload="handleUploadFee"></UploadDialogFee>


</template>

<script setup>
//需要安装依赖 npm i -S vuedraggable@next
//使用文档地址https://www.itxst.com/vue-draggable-next/tutorial.html
import draggable from "vuedraggable";
import '@/assets/css/draggable.css';
import {Search,ArrowDown,UploadFilled,ArrowUpBold,ArrowDownBold} from '@element-plus/icons-vue'
import {Plus,Drag} from '@icon-park/vue-next';
import { ref,reactive,onMounted,toRefs} from 'vue'
import editCode from "./edit_post_code.vue"
import LogiRule from "./edit_rule.vue"
import LogiCode from "./edit_code.vue"
import LogiQuote from "./edit_quote.vue"
import editQuote from "./edit_quote_dialog.vue"
import { ElMessage, ElMessageBox } from 'element-plus'
import GlobalTable from  "@/components/Table/GlobalTable/index.vue";
import warehouseApi from "@/api/erp/warehouse/warehouseApi.js"
import groupApi from '@/api/amazon/group/groupApi.js';
import marketApi from '@/api/amazon/market/marketApi.js';
import logiApi from "@/api/erp/logistics/index"
import UploadDialog from "@/components/Upload/uploadDialog.vue";
import UploadDialogFee from "@/components/Upload/uploadDialog.vue";
import listApi from "@/api/amazon/listing/listingApi";
import downloadFile from "@/utils/download-handler";
import Edit_code from "@/views/erp/logistics/components/edit_code.vue";
import quote from "@icon-park/vue-next/lib/icons/Quote";
const LogiRuleRef = ref();
const LogiCodeRef = ref();
const editCodeRef = ref();
const editQuoteRef = ref();
const LogiQuoteRef = ref();
const uploadDialogRef = ref();
const UploadDialogFeeRef = ref();
const activeName = ref("first");
const globalTableRef=ref(GlobalTable);
let props = defineProps({  ftype:"" });
const state = reactive({
  queryParams:{search:""},
  tableData: {records:[],total:0}  ,
  groupList:[],
  marketList:[],
  deleteDisable:true,
  currentIdx: 0,
  optypeMap :{
    1:"叠加",
    2:"取大值",
  },
  ids:"",
});
state.queryParams.ftype="rule";
const {
  rankVisible,
  list,
  ids,
  queryParams,
  deleteDisable,
  marketList,
  groupList,
  tableData,
} = toRefs(state)
function handleAdd(){
  LogiRuleRef.value.show(state.queryParams.parentid, 1,{});
}

function editPostCode(row){
  editCodeRef.value.show(row);
}

function editLogQuote(row){
  editQuoteRef.value.show(row,activeName.value)
}

function delPostCode(row){
  ElMessageBox.confirm('确认删除已选中的数据项?', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
      .then(() => {
        const codeId = row.id;
        logiApi.delZoneByLogiId({id:codeId}).then(res=>{
          ElMessage.success('删除成功');
          handleQuery();
        })
      })
      .catch(() => ElMessage.info('已取消删除'));
}


function handleUpload(formDatas){
  formDatas.append("logiId" ,state.queryParams.parentid)
  formDatas.append("quoteType",(!activeName.value || activeName.value === 'first') ? 0 : 1)
  logiApi.uploadPostCodeFile(formDatas).then(res=>{
    ElMessage.success('上传成功');
    handleQuery();
    uploadDialogRef.value.hide()
  }).catch(e=>{
    uploadDialogRef.value.hide()
  })

}

function handleUploadFee(formDatas){
  formDatas.append("logiId" ,state.queryParams.parentid)
  formDatas.append("quoteType",(!activeName.value || activeName.value === 'first') ? 0 : 1)
  // formDatas.append("currentIdx",state.currentIdx)
  logiApi.uploadFee(formDatas).then(res=>{
    if ("error" === res.headers.flag) {




      ElMessage.error("上传有误,详情请看Excel附件 ！")
      downloadFile.downloadError(res.data, "errorinfo.xlsx")
    } else {
      ElMessage.success("上传成功！");
    }
    handleQuery();
    UploadDialogFeeRef.value.hide();
  }).catch(e=>{
    UploadDialogFeeRef.value.hide();
  })
}


function openUpload(){
  uploadDialogRef.value.show();
}

function uploadAddCode() {
  uploadDialogRef.value.show({action:"/erp/api/v1/logi/dowloadLogiTemp",'template':"post-code",'title':"导入邮编"});
}

function handleAddCode() {
  editCodeRef.value.show({
    logiId: state.queryParams.parentid
  })
}

function handleAddQuote(index) {
  state.currentIdx = index
  UploadDialogFeeRef.value.show({action:"/erp/api/v1/logi/dowloadLogiTemp",'template':"fee",'title':"导入报价"});
}


function exportQuote(index) {
  state.currentIdx = index
  console.log(state.queryParams)

  logiApi.downloadQuote(state.queryParams).then(res=>{

  })

}



function handleClearQuote() {
  ElMessageBox.confirm('确认清空当前所有报价数据？此操作不可恢复！', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
      .then(() => {
        logiApi.clearQuote({
          logiId: state.queryParams.parentid,
          quoteType: (!activeName.value || activeName.value === 'first') ? 0 : 1
        }).then(res => {
          ElMessage.success('清空成功');
          handleQuery();
        })
      })
      .catch(() => ElMessage.info('已取消'));
}

function handleClearCode() {
  ElMessageBox.confirm('确认清空当前所有邮编数据？此操作不可恢复！', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
      .then(() => {
        logiApi.clearPostCode({
          logiId: state.queryParams.parentid,
          quoteType: (!activeName.value || activeName.value === 'first') ? 0 : 1
        }).then(res => {
          ElMessage.success('清空成功');
          handleQuery();
        })
      })
      .catch(() => ElMessage.info('已取消'));
}



function handleQuery(row){

  globalTableRef.value.loadTable(state.queryParams);
}
function show(parentid){
  state.queryParams.parentid=parentid;
  handleQuery();
}
function handleDelete(row){
  const id = row.id
  ElMessageBox.confirm('确认删除已选中的数据项?', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
      .then(() => {
        logiApi.delLogisticRuleConfig({id:id}).then(res=>{
          ElMessage.success('删除成功');
          handleQuery();
        })
      })
      .catch(() => ElMessage.info('已取消删除'));
}

function handleBatchDelete(){
  if(!state.ids || state.ids.length === 0){
    ElMessage.warning('请先勾选要删除的规则');
    return;
  }
  ElMessageBox.confirm('确认删除已选中的 ' + state.ids.length + ' 条规则?', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
      .then(() => {
        logiApi.delLogisticRuleConfig({idList:state.ids}).then(()=>{
          ElMessage.success('删除成功');
          handleQuery();
        })
      })
      .catch(() => ElMessage.info('已取消删除'));
}

function loadtableData(param){
  param.quoteType = activeName.value === 'two' ? 1 : null
  param.ftype = state.queryParams.ftype;
  param.parentid = state.queryParams.parentid
  param.search = state.queryParams.search
  logiApi.selectLogisticTab(param).then(res=>{
    state.tableData.records = res.data.records
    let data = res.data.records
    for (let i = 0; i < data.length; i++) {
        data[i].optypeName = state.optypeMap[data[i].opType]
    }
    state.tableData.total = res.data.total
  })

}
function handleSelectionChange(selection){
  state.ids = selection.map((item) => item.id);
  if(selection.length>0){
    state.deleteDisable=false;
  }else{
    state.deleteDisable=true;
  }
}
function handleUpdate(row){

  LogiRuleRef.value.show(state.queryParams.parentid,state.queryParams.ftype,row);
}

function handleDefault(row){
  warehouseApi.updateDefault(row.id).then(res=>{
    ElMessage.success('设置成功');
    handleQuery();
  })
}
async function loadGroup(){
  await  groupApi.getAmazonGroup().then((res)=>{
    if(res.data){
      res.data.push({"id":"","name":"全部"})
      state.groupList=res.data;
    }
  })
}

async function loadCountry(){
  await marketApi.getMarketByGroup({'groupid':""}).then((res)=>{
    if(res.data){
      res.data.push({"id":"","name":"全部","marketplaceid":""})
      state.marketList=res.data;
    }
  })
}
onMounted(()=>{
  if(props.ftype=="oversea"){
    loadGroup();
    loadCountry();
  }
});
defineExpose({ show })
</script>

<style scoped="scoped">
.rank-list-title{
  display: flex;
  justify-content: space-between;
  margin:0 16px;
  font-size: 12px;
  color: #999;
}
.demo-tabs{
  padding-top:0px;
}
.row-tag-hover{
  opacity: 0;
}
tr:hover .row-tag-hover{
  opacity:1;
}
</style>