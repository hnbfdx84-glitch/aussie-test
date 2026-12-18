<template >
     <div class="el-white-bg">
	 <Header ref="myHeaderRef"
           @change = "handleQuery"
           @opPlan="opPlan"
           :warehouseList="state.warehouses"
           :lineList="state.lineList"
           :purchaserList="state.purchaserList"
           :columnOptions="columnOptions"
           :visibleColumns="state.visibleColumns"
           @columnChange="handleColumnChange"
           @confirm="goToPlanConfirm"
           @expend="handlerExpend"
           @openRemark = "openRemark"
           @openAudit = "openAudit"
   />
	 <div class=" purchase-plan-amz  m-b-p-16">
     <el-table
         :data="tableData.records"
         :border="parentBorder"
         height="calc(100vh - 280px)"
         @selection-change="selectionChange"
         @sort-change="handleSortChange"
     >
       <el-table-column type="selection" width="55"  />
       <el-table-column type="expand">
         <template #default="props">
           <div style="width: 100%;">
             <el-table :data="props.row.orderSkus" :border="childBorder" :summary-method="getSummaries" :show-summary="true">
               <el-table-column align="left"  label="SKU" prop="sku" />
               <el-table-column prop="skuCount" align="left"  label="下单SKU数量"  />
               <el-table-column prop="skuSpec" align="left"  label="箱规"  />
               <el-table-column prop="weight" align="left"  label="毛重（KG）"  >
                 <template #default="scope">
                   {{scope.row.weight.toFixed(2)}}
                 </template>
               </el-table-column>
               <el-table-column prop="totalWeight" align="left"  label="总毛重（KG）" >
                 <template #default="scope">
                   {{scope.row.totalWeight.toFixed(2)}}
                 </template>
               </el-table-column>
               <el-table-column prop="cbm" align="left"  label="体积（M3）"  >
                 <template #default="scope">
                   {{scope.row.cbm.toFixed(2)}}
                 </template>
               </el-table-column>
               <el-table-column  prop="totalCbm" align="left"  label="总体积（M3）"  >
                 <template #default="scope">
                   {{scope.row.totalCbm.toFixed(2)}}
                 </template>
               </el-table-column>
             </el-table>
           </div>
         </template>
       </el-table-column>
       <el-table-column label="系统单号" prop="orderNo"  v-if="isShowColumn('orderNo')" />
       <el-table-column label="产品线" prop="lineName"  v-if="isShowColumn('lineName')" />
       <el-table-column label="采购" prop="purchaserName"  v-if="isShowColumn('purchaserName')" />
       <el-table-column label="订单号" prop="contractOrderNo"  v-if="isShowColumn('contractOrderNo')" />
       <el-table-column label="批次号"  prop="batchNo"  v-if="isShowColumn('batchNo')" />
       <el-table-column label="入库单号"  prop="inboundOrderNo"  v-if="isShowColumn('inboundOrderNo')" />
       <el-table-column label="柜号"  prop="containerNumber"  v-if="isShowColumn('containerNumber')" />
       <el-table-column label="船名航次"  prop="shipNameVoyage"  v-if="isShowColumn('shipNameVoyage')" />
       <el-table-column label="送仓日期" prop="etaDate" v-if="isShowColumn('shipWarehouseDate')" >
         <template #default="scope">
           {{scope.row.shipWarehouseDate ?  moment(scope.row.shipWarehouseDate).format('YYYY-MM-DD') : ''}}
         </template>
       </el-table-column>
       <el-table-column label="ETA时间" prop="etaDate" v-if="isShowColumn('etaDate')" >
         <template #default="scope">
           {{moment(scope.row.etaDate).format('YYYY-MM-DD')}}
         </template>
       </el-table-column>
       <el-table-column label="入库仓库" prop="warehouseAndDate"   v-if="isShowColumn('warehouseAndDate')" >
         <template #default="scope">
           <el-tooltip :content="scope.row.warehouseAndDate" placement="top" :show-after="300">
             <span> {{scope.row.warehouseAndDate}}</span>
           </el-tooltip>
         </template>
       </el-table-column>


<!--       <el-table-column label="执行完成时间"  width="120px" >-->
<!--         <template #default="scope">-->
<!--           <div v-if="scope.row.executeStatus === 2 && scope.row.executeTime">-->
<!--             <el-tooltip :content="scope.row.executeTime" placement="top" :show-after="300">-->
<!--               <span>{{scope.row.executeTime}}</span>-->
<!--             </el-tooltip>-->
<!--           </div>-->
<!--         </template>-->
<!--       </el-table-column>-->
       <el-table-column label="创建时间" prop="o.create_time"   sortable="custom" v-if="isShowColumn('createTime')" >
         <template #default="scope">
           <el-tooltip :content="scope.row.createTime" placement="top" :show-after="300">
             <span>{{scope.row.createTime}}</span>
           </el-tooltip>
         </template>
       </el-table-column>
<!--       <el-table-column label="错误信息" prop="errorInfo" width="120px">-->
<!--         <template #default="scope">-->
<!--           <el-tooltip :content="scope.row.errorInfo" placement="top" :show-after="300">-->
<!--             <span style="cursor: pointer; color: #f56c6c;">{{scope.row.errorInfo}}</span>-->
<!--           </el-tooltip>-->
<!--         </template>-->
<!--       </el-table-column>-->

       <el-table-column label="目的港信息" prop="destinationPort"  :show-overflow-tooltip="true"  v-if="isShowColumn('destinationPort')">
         <template #default="scope">
           <p>{{scope.row.destinationPort }}</p>
         </template>
       </el-table-column>


       <el-table-column label="执行状态"   v-if="isShowColumn('executeStatus')" >
         <template #default="scope">
           <el-icon v-if="scope.row.executeStatus === 1" :size="18" color="orange" class="is-loading">
             <Loading />
           </el-icon>
           <el-tooltip v-else-if="scope.row.executeStatus === 2" :content="'最新执行：'+scope.row.executeTime" placement="top" :show-after="300" :disabled="!scope.row.executeTime">
             <el-icon :size="18" color="green">
               <CircleCheckFilled />
             </el-icon>
           </el-tooltip>
         </template>
       </el-table-column>

       <el-table-column label="错误信息" prop="errorInfo"   v-if="isShowColumn('errorInfo')">
         <template #default="scope">
           <el-tooltip v-if="scope.row.errorInfo" :content="scope.row.errorInfo" placement="top" :show-after="300">
             <el-icon :size="18" color="#f56c6c" style="cursor: pointer;">
               <CircleCloseFilled />
             </el-icon>
           </el-tooltip>
         </template>
       </el-table-column>

       <el-table-column label="操作" min-width="90"  >
         <template #default="scope"  >
           <el-tooltip content="导入SKU" placement="top" :show-after="300">
             <el-button size="small" v-hasPerm="'erp:choose:warehouse:sku:import'"  @click="openUpload(scope.row)" :icon="Upload" circle />
           </el-tooltip>
           <el-tooltip content="编辑" placement="top" :show-after="300">
             <el-button size="small" v-hasPerm="'erp:choose:warehouse:sku:edit'" @click="editPlan(scope.row)" :icon="Edit" circle />
           </el-tooltip>

           <el-tooltip content="查看日志" placement="top" :show-after="300">
             <el-button size="small" @click="openOrderLog(scope.row)" :icon="Document" circle />
           </el-tooltip>

         </template>
       </el-table-column>
       <el-table-column label="选仓"  min-width="100" >
         <template #default="scope"  >
           <el-tooltip content="手动选仓" placement="top" :show-after="300">
             <el-button  v-hasPerm="'erp:choose:warehouse:custom'" @click="customSelectWarehouse(scope.row)" :icon="Pointer" circle />
           </el-tooltip>
           <el-tooltip content="自动选仓" placement="top" :show-after="300">
             <el-button v-if="scope.row.orderSkus != null && scope.row.orderSkus.length > 0" v-hasPerm="'erp:choose:warehouse:recommend'" @click="recommendWarehouse(scope.row)" :icon="Setting" circle />
           </el-tooltip>
           <el-tooltip content="取消选仓" placement="top" :show-after="300">
             <el-button  v-hasPerm="'erp:choose:warehouse:cancel'" v-if="scope.row.orderSkus != null && scope.row.orderSkus.length > 0 && scope.row.capId" @click="cancalChooseWarehouse(scope.row)" :icon="CircleClose" circle />
           </el-tooltip>
         </template>
       </el-table-column>
     </el-table>
     <div style="margin: 5px auto;">
       <el-pagination
           v-model:current-page="queryParams.currentpage"
           v-model:page-size="queryParams.pagesize"
           :page-sizes="[10,100, 200, 300, 400]"
           :background="background"
           layout="total, sizes, prev, pager, next, jumper"
           :total="tableData.total"
           @size-change="handleSizeChange"
           @current-change="handleCurrentChange"
       />
     </div>
	</div>

       <el-dialog v-model="submitPurchaseVisible" :title="dialogTitle" width="1200" draggable @close="closeDialog">
         <el-form :inline="true" class="demo-form-inline">
           <el-row>
             <el-col :span="8">
               <el-form-item label="产品线" label-width="100px">
                 <el-select
                     v-model="formdata.lineId"
                     placeholder="选择产品线"
                     clearable
                     filterable
                     @change="changeLine"
                     style="width: 180px"
                 >
                   <el-option v-for="item in state.lineList" :value="item.lineId" :label="item.lineName" />
                 </el-select>
               </el-form-item>
             </el-col>
             <el-col :span="8">
               <el-form-item label="订单号" label-width="100px">
                 <el-input style="width: 180px" placeholder="订单号" v-model="formdata.contractOrderNo" />
               </el-form-item>
             </el-col>
             <el-col :span="8">
               <el-form-item label="入库仓库" label-width="100px">
                 <el-input style="width: 180px" disabled placeholder="入库仓库" v-model="formdata.warehouseCode" />
               </el-form-item>
             </el-col>
           </el-row>
           <el-row>

             <el-col :span="8">
               <el-form-item label="批次号" label-width="100px">
                 <el-input style="width: 180px" placeholder="批次号" v-model="formdata.batchNo" />
               </el-form-item>
             </el-col>
             <el-col :span="8">
               <el-form-item label="ETA" label-width="100px">
                 <el-date-picker
                     v-model="formdata.etaDate"
                     type="Date"
                     clearable
                     placeholder="ETA"
                     value-format="YYYY-MM-DD"
                     style="width: 180px"
                 />
               </el-form-item>
             </el-col>
             <el-col :span="8">
               <el-form-item label="入库单号" label-width="100px">
                 <el-input style="width: 180px" clearable placeholder="入库单号" v-model="formdata.inboundOrderNo" />
               </el-form-item>
             </el-col>
           </el-row>



           <el-row>
             <el-col :span="8">
               <el-form-item label="送仓日期" label-width="100px">
                 <el-date-picker
                     v-model="formdata.shipWarehouseDate"
                     type="Date"
                     clearable
                     placeholder="送仓日期"
                     value-format="YYYY-MM-DD"
                     style="width: 180px"
                 />
               </el-form-item>
             </el-col>
             <el-col :span="8">
               <el-form-item label="柜号" label-width="100px">
                 <el-input style="width: 180px" clearable placeholder="柜号" v-model="formdata.containerNumber" />
               </el-form-item>
             </el-col>
             <el-col :span="8">
               <el-form-item label="船名航次" label-width="100px">
                 <el-input style="width: 180px"  clearable placeholder="船名航次" v-model="formdata.shipNameVoyage" />
               </el-form-item>
             </el-col>
           </el-row>



           <el-row>
             <el-col :span="24">
               <el-form-item label="备注" style="width: 91%" label-width="100px">
                  <el-input v-model="formdata.remark" clearable placeholder="备注"  type="textarea" />
               </el-form-item>
             </el-col>

           </el-row>


           <el-row>
             <el-col :span="24">
               <el-divider content-position="center">
                 <el-select
                     v-model="state.selectedSkuList"
                     placeholder="选择SKU"
                     clearable
                     multiple
                     filterable
                     collapse-tags
                     style="width: 300px"
                     @change="changeSku"
                 >
                   <el-option v-for="(v) in state.materialList " :label="v.sku" :value="v.sku" />
                 </el-select>
               </el-divider>
             </el-col>
           </el-row>
           <el-row v-for="(item) in state.formdata.orderSkus">
             <el-col :span="6">

             </el-col>
             <el-col :span="6">
               <el-form-item label="SKU" label-width="100px">
                 <el-input disabled style="width: 180px" v-model="item.sku" />
               </el-form-item>
             </el-col>
             <el-col :span="6">
               <el-form-item label="下单数量" label-width="100px">
                 <el-input style="width: 180px" v-model="item.skuCount" />
               </el-form-item>
               <el-col :span="6">

               </el-col>
             </el-col>

           </el-row>
         </el-form>
         <template #footer>
           <div class="dialog-footer">
             <el-button @click="closeDialog">Cancel</el-button>
             <el-button type="primary" v-loading="submitLoading" @click="doSaveChooseOrder">
               Confirm
             </el-button>
           </div>
         </template>
       </el-dialog>
       <el-dialog
           v-model="recommendWarehouseVisible"
           :title="title"
           draggable
           width="1500"
       >
         <div>
           <el-row style="height: 30px">
             <el-col :span="3">
               <div style="background: #c3ead5;line-height: 28px;text-indent: 5px">产品线</div>
             </el-col>
             <el-col :span="3">
               <div style="height:28px;line-height: 28px;text-indent: 5px;border: 1px #EEEEEE solid" >{{state.currentRow.lineName}}</div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;border: 1px #EEEEEE solid"> </div>
             </el-col>
             <el-col :span="3">
               <div  style="height: 28px;background: #c3ead5;line-height: 30px;text-indent: 5px">订单号</div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid" >{{state.currentRow.contractOrderNo}}</div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid"></div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;background: #c3ead5;line-height: 30px;text-indent: 5px" >批次号(Task No.)</div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid">{{state.currentRow.batchNo}}</div>
             </el-col>
           </el-row>
           <el-row style="height: 30px">
             <el-col :span="3">
               <div style="background: #c3ead5;line-height: 28px;text-indent: 5px">订单集中区域：</div>
             </el-col>
             <el-col :span="3">
               <div style="height:28px;line-height: 28px;text-indent: 5px;border: 1px #EEEEEE solid" >
                 <span v-if="state.orderProvinceList.length > 0">{{state.orderProvinceList[0].provinceName}}({{state.orderProvinceList[0].rate}}%)</span>
                 <span v-else></span>
               </div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;border: 1px #EEEEEE solid;text-indent: 5px;line-height: 28px">
                 <span v-if="state.orderProvinceList.length > 1">{{state.orderProvinceList[1].provinceName}}({{state.orderProvinceList[1].rate}}%)</span>
                 <span v-else></span>
               </div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid"></div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid"></div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid"></div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid"></div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid"></div>
             </el-col>
           </el-row>
           <el-row style="height: 30px;">
             <el-col :span="3">
               <div style="background: #c3ead5;line-height: 28px;text-indent: 5px">运输方式使用集中在：</div>
             </el-col>
             <el-col :span="3">
               <div style="height:28px;line-height: 28px;text-indent: 5px;border: 1px #EEEEEE solid" >
                 <span v-if="state.orderLogList.length > 0">
                   {{state.orderLogList[0].logName}}
                 </span>
                 <span v-else></span>
               </div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;border: 1px #EEEEEE solid;text-indent: 5px;line-height: 28px">
                 <span v-if="state.orderLogList.length > 1">
                   {{state.orderLogList[1].logName}}
                 </span>
                 <span v-else></span></div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid"></div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid"></div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid"></div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid"></div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid"></div>
             </el-col>
           </el-row>
           <el-row style="height: 30px">
             <el-col :span="3">
               <div style="background: #c3ead5;line-height: 28px;text-indent: 5px">目前库存集中区域：</div>
             </el-col>

             <el-col :span="3" v-for="(item,index) in state.invProvinceList" :key="index" >
               <div style="height:28px;line-height: 28px;text-indent: 5px;border: 1px #EEEEEE solid" >
                 <span v-if="item.province" >{{item.province}} ({{item.qty}})</span>
                 <span v-else></span>
               </div>
             </el-col>

           </el-row>
           <el-row style="height: 30px">
             <el-col :span="3">
               <div style="background: #c3ead5;line-height: 28px;text-indent: 5px">目前库存所在仓库：</div>
             </el-col>
             <el-col :span="3" v-for="(item,index) in state.invWarehouseList" :key="index" >
               <div style="height:28px;line-height: 28px;text-indent: 5px;border: 1px #EEEEEE solid" >
                 <span v-if="item.warehouseCode">{{item.warehouseCode}} ({{item.qty}})</span>
                 <span v-else></span>
               </div>
             </el-col>
           </el-row>
           <el-row style="height: 30px">
             <el-col :span="3">
               <div style="background: #c3ead5;line-height: 28px;text-indent: 5px">最近三个订单所选仓库：</div>
             </el-col>

             <el-col v-for="(item,i) in state.last3Orders" :key="i" :span="3">
               <div style="height:28px;line-height: 28px;text-indent: 5px;border: 1px #EEEEEE solid" >{{item.warehouseCode}}</div>
             </el-col>
<!--             <el-col :span="3">-->
<!--               <div style="height: 28px;border: 1px #EEEEEE solid;text-indent: 5px;line-height: 28px">KDL-MEL</div>-->
<!--             </el-col>-->
<!--             <el-col :span="3">-->
<!--               <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid">KDL-BNE</div>-->
<!--             </el-col>-->
             <el-col :span="3">
               <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid"></div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid"></div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid"></div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid"></div>
             </el-col>
           </el-row>
           <el-row style="height: 30px">
             <el-col :span="3">
               <div style="background: #c3ead5;line-height: 28px;text-indent: 5px">是否包含TNW独家SKU：</div>
             </el-col>
             <el-col :span="3">
               <div style="height:28px;line-height: 28px;text-indent: 5px;border: 1px #EEEEEE solid" >{{state.tnwExclusiveFlag ? '是' : '否'}}</div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;border: 1px #EEEEEE solid;text-indent: 5px;line-height: 28px"></div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid"></div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid"></div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid"></div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid"></div>
             </el-col>
             <el-col :span="3">
               <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid"></div>
             </el-col>
           </el-row>
           <el-row v-for="(item,i) in state.recomWareTop2" :key="i" style="min-height: 30px;align-items: stretch">
             <el-col :span="3">
               <div style="background: #c3ead5;height: 100%;display: flex;align-items: center;text-indent: 5px;border: 1px #EEEEEE solid">推荐仓库{{i+1}}：</div>
             </el-col>
             <el-col :span="3">
               <div style="height: 100%;display: flex;align-items: center;text-indent: 5px;border: 1px #EEEEEE solid" >{{item.warehouseCode}}</div>
             </el-col>
             <el-col :span="3">
               <div style="height: 100%;display: flex;align-items: center;border: 1px #EEEEEE solid;text-indent: 5px">库容余量</div>
             </el-col>
             <el-col :span="3">
               <div style="height: 100%;display: flex;align-items: center;text-indent: 5px;border: 1px #EEEEEE solid">{{item.initCapacity + item.addCapacity - item.useCapacity}}</div>
             </el-col>
             <el-col :span="3">
               <div style="height: 100%;display: flex;align-items: center;text-indent: 5px;border: 1px #EEEEEE solid">最佳运输方式</div>
             </el-col>
             <el-col :span="8">
               <div style="height: 100%;display: flex;align-items: center;text-indent: 5px;border: 1px #EEEEEE solid;padding: 2px 0;word-break: break-all;line-height: 1.8;">{{item.logiNameList ? item.logiNameList.join("、") : ''}}</div>
             </el-col>
             <!--             <el-col :span="3">-->
             <!--               <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid"></div>-->
             <!--             </el-col>-->
             <el-col :span="1">
               <div style="height: 100%;display: flex;align-items: center;text-indent: 5px;border: 1px #EEEEEE solid">
                 <a v-if="hasPermission('erp:choose:warehouse:custom')" style="text-decoration: none;font-weight: normal;color: #3c8bfa"  @click="selectWarehouse(item)" href="javascript:">选择</a>
               </div>
             </el-col>
           </el-row>
         </div>
         <el-collapse v-model="activeNames" @change="handleOuterChange">
           <el-collapse-item v-for="(item,idx) in state.logiAvgFees" :key="idx"  :name="idx" >
             <template #title>
               <el-row style="width: 100%; align-items: center;">
                 <el-col :span="20" style="text-align: left;">
                   <div style="display: flex; align-items: center; text-indent: 5px; gap: 4px;">
                     <div v-html="item.warehouseName ? item.warehouseName : item.warehouse"></div>
                     <el-icon
                       v-if="activeNames.includes(idx)"
                       class="zone-expand-arrow"
                       :class="{ 'is-expanded': zoneDetailExpanded[idx] }"
                       @click.stop="toggleZoneDetail(idx)"
                     >
                       <ArrowDownBold />
                     </el-icon>
                   </div>
                 </el-col>
                 <el-col :span="3" style="text-align: right;">
                   {{item.belongMonth}} ({{item.availableCapacity}})
                 </el-col>
                 <el-col :span="1" style="text-align: center;" v-if="hasPermission('erp:choose:warehouse:custom')">
                    <a v-if="(item.warehouseName && !item.warehouseName.includes('不推荐')) ||  (item.warehouse &&  !item.warehouse.includes('不推荐'))" style="text-decoration: none;font-weight: normal;color: #3c8bfa;cursor: pointer;margin-right: 18px" @click.stop="selectWarehouse(item)">选择</a>
                 </el-col>
               </el-row>
             </template>
             <template v-if="isOuterVisible(idx)">
               <el-row style="height: 30px">
                 <el-col :span="3">
                   <div style="background: #ffeead;height: 28px;line-height: 28px;text-indent: 5px">区域</div>
                 </el-col>
                 <el-col :span="3">
                   <div style="background: #ffeead;height:28px;line-height: 28px;text-indent: 5px;border: 1px #EEEEEE solid" >总出库费</div>
                 </el-col>
                 <el-col :span="3">
                   <div style="background: #ffeead;height: 28px;border: 1px #EEEEEE solid">总运费</div>
                 </el-col>
                 <el-col :span="3">
                   <div  style="height: 28px;background: #ffeead;line-height: 30px;text-indent: 5px">总附加费</div>
                 </el-col>
                 <el-col :span="3">
                   <div style="background: #ffeead;height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid" >Total</div>
                 </el-col>
                 <el-col :span="3">
                   <div style="background: #ffeead;height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid">涉及运输方式</div>
                 </el-col>
                 <el-col :span="3">
                   <div style="height: 28px;background: #ffeead;line-height: 30px;text-indent: 5px" ></div>
                 </el-col>
                 <el-col :span="3">
                   <div style="background: #ffeead;height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid"></div>
                 </el-col>
               </el-row>


               <el-row style="min-height: 30px;align-items: stretch">
                 <el-col :span="3" style="padding: 0">
                   <div style="height: 100%;display: flex;align-items: center;text-indent: 5px;border: 1px #EEEEEE solid">综合费用情况</div>
                 </el-col>
                 <el-col :span="3" style="padding: 0">
                   <div style="height: 100%;display: flex;align-items: center;text-indent: 5px;border: 1px #EEEEEE solid" >{{ item.totalOutBoundFee }}</div>
                 </el-col>
                 <el-col :span="3" style="padding: 0">
                   <div style="height: 100%;display: flex;align-items: center;border: 1px #EEEEEE solid;text-indent: 5px">{{ item.totalFreight }}</div>
                 </el-col>
                 <el-col :span="3" style="padding: 0">
                   <div style="height: 100%;display: flex;align-items: center;text-indent: 5px;border: 1px #EEEEEE solid">{{ item.totalAddFee }}</div>
                 </el-col>
                 <el-col :span="3" style="padding: 0">
                   <div style="height: 100%;display: flex;align-items: center;text-indent: 5px;border: 1px #EEEEEE solid">{{ item.totalAmount }}</div>
                 </el-col>
                 <el-col :span="9" style="padding: 0">
                   <div style="display: flex;align-items: flex-start;text-indent: 5px;border: 1px #EEEEEE solid;padding: 2px 0;word-break: break-all;">{{item.logiNameList ? item.logiNameList.join("、") : ''}}</div>
                 </el-col>
               </el-row>


               <div v-show="zoneDetailExpanded[idx]">
                 <div>
                   <el-collapse v-model="activeNameSons" @change="handleInnerChange">
                     <el-collapse-item v-for="(sonItem,i) in item.zoneAvgFees" :key="i" :name="`${idx}-${i}`" class="specific-collapse-item"  >


                       <template #title>
                         <el-row style="min-height: 30px;background: #dddddd;width: 100%;align-items: stretch">
                           <el-col :span="3" style="padding: 0;display: flex">
                             <div style="width: 100%;display: flex;align-items: center;text-indent: 5px;border: 1px #EEEEEE solid">({{sonItem.rate}}%) {{sonItem.provinceName}}</div>
                           </el-col>
                           <el-col :span="3" style="padding: 0;display: flex">
                             <div style="width: 100%;display: flex;align-items: center;text-indent: 5px;border: 1px #EEEEEE solid" >{{sonItem.boxTotalOutBoundFee}}</div>
                           </el-col>
                           <el-col :span="3" style="padding: 0;display: flex">
                             <div style="width: 100%;display: flex;align-items: center;border: 1px #EEEEEE solid;text-indent: 5px">{{sonItem.boxTotalFreight}}</div>
                           </el-col>
                           <el-col :span="3" style="padding: 0;display: flex">
                             <div style="width: 100%;display: flex;align-items: center;text-indent: 5px;border: 1px #EEEEEE solid">{{sonItem.boxTotalAddFee}}</div>
                           </el-col>
                           <el-col :span="3" style="padding: 0;display: flex">
                             <div style="width: 100%;display: flex;align-items: center;text-indent: 5px;border: 1px #EEEEEE solid">{{sonItem.boxTotalAmount}}</div>
                           </el-col>
                           <el-col :span="9" style="padding: 0;display: flex">
                             <div style="width: 100%;text-indent: 5px;border: 1px #EEEEEE solid;padding: 4px 0;word-break: break-all;text-align: left;line-height: 1.8;">
                               {{sonItem.logiNameList ? sonItem.logiNameList.join("、") : ''}}
                             </div>
                           </el-col>
                         </el-row>
                       </template>

                       <template v-if="isInnerVisible(`${idx}-${i}`)">
                         <el-row style="height: 30px;background: #eafaf1">
                           <el-col :span="3">
                             <div style="line-height: 28px;text-indent: 5px">SKU</div>
                           </el-col>
                           <el-col :span="3">
                             <div style="height:28px;line-height: 28px;text-indent: 5px;border: 1px #EEEEEE solid" >单箱出库费</div>
                           </el-col>
                           <el-col :span="3">
                             <div style="height: 28px;border: 1px #EEEEEE solid;text-indent: 5px;line-height: 28px">单箱运费</div>
                           </el-col>
                           <el-col :span="3">
                             <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid">单箱附加费</div>
                           </el-col>
                           <el-col :span="3">
                             <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid">Total/CTN</div>
                           </el-col>
                           <el-col :span="3">
                             <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid">最佳运输方式</div>
                           </el-col>
                           <el-col :span="3">
                             <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid"></div>
                           </el-col>
                           <el-col :span="3">
                             <div style="height: 28px;line-height: 30px;text-indent: 5px;border: 1px #EEEEEE solid"></div>
                           </el-col>
                         </el-row>

                         <el-row v-for="it in sonItem.zoneAvgFees" style="min-height: 30px;background: #eafaf1;align-items: stretch">
                           <el-col :span="3" style="padding: 0;display: flex">
                             <div v-if="it.avgFee" style="width: 100%;display: flex;align-items: center;text-indent: 5px;border: 1px #EEEEEE solid;cursor: pointer" @click="clickSku(it,item.warehouse)">
                               {{it.sku}}
                               <el-icon><ArrowDownBold /></el-icon>
                             </div>
                             <div v-else style="width: 100%;display: flex;align-items: center;text-indent: 5px;border: 1px #EEEEEE solid;color: red">
                               {{it.sku}}
                             </div>
                           </el-col>
                           <el-col :span="3" style="padding: 0;display: flex">
                             <div v-if="it.outboundFee" style="width: 100%;display: flex;align-items: center;text-indent: 5px;border: 1px #EEEEEE solid" >
                               {{it.outboundFee}}
                             </div>
                             <div v-else style="width: 100%;display: flex;align-items: center;justify-content: center;border: 1px #EEEEEE solid;color: red">
                               -
                             </div>
                           </el-col>
                           <el-col :span="3" style="padding: 0;display: flex">
                             <div v-if="it.avgFee" style="width: 100%;display: flex;align-items: center;border: 1px #EEEEEE solid;text-indent: 5px">
                               {{it.avgFee}}
                             </div>
                             <div v-else style="width: 100%;display: flex;align-items: center;justify-content: center;border: 1px #EEEEEE solid;color: red">
                               -
                             </div>
                           </el-col>
                           <el-col :span="3" style="padding: 0;display: flex">
                             <div v-if="it.addFee" style="width: 100%;display: flex;align-items: center;text-indent: 5px;border: 1px #EEEEEE solid">
                               {{it.addFee}}
                             </div>
                             <div v-else style="width: 100%;display: flex;align-items: center;justify-content: center;border: 1px #EEEEEE solid;color: red">
                               -
                             </div>
                           </el-col>
                           <el-col :span="3" style="padding: 0;display: flex">
                             <div v-if="it.totalFee" style="width: 100%;display: flex;align-items: center;text-indent: 5px;border: 1px #EEEEEE solid">
                               {{it.totalFee}}
                             </div>
                             <div v-else style="width: 100%;display: flex;align-items: center;justify-content: center;border: 1px #EEEEEE solid;color: red">
                               -
                             </div>
                           </el-col>
                           <el-col :span="9" style="padding: 0;display: flex">
                             <div v-if="it.logiName" style="width: 100%;display: flex;align-items: center;text-indent: 5px;border: 1px #EEEEEE solid;padding: 2px 0;word-break: break-all;">
                               {{it.logiName}}
                             </div>
                             <div v-else style="margin-left: 10px;color: red" >
                               不可发
                             </div>
                           </el-col>
                         </el-row>
                       </template>

                     </el-collapse-item>
                   </el-collapse>
                 </div>
               </div>
             </template>
           </el-collapse-item>
         </el-collapse>
         <template #footer>
           <div class="dialog-footer">
             <el-button v-loading="refreshZoneFeeLoading" @click="refreshZoneFee">刷新分区运费</el-button>
             <el-button @click="closeRecommentWarehouseVisible">Cancel</el-button>
           </div>
         </template>
       </el-dialog>






       <el-dialog
           v-model="customSelectWarehousedialogVisible"
           :title="customTitle"
           width="500"
       >
         <span>
            <el-form >
              <el-form-item label="送仓日期" style="width: 80%" label-width="100">
                <el-input v-model="state.currentRow.shipWarehouseDate" disabled />
              </el-form-item>
              <el-form-item label="ETA" style="width: 80%" label-width="100">
                <el-input v-model="state.currentRow.etaDate" disabled />
              </el-form-item>
            <el-form-item label="库容" style="width: 80%" label-width="100">
              <el-select v-model="state.currentRow.capId" placeholder="请选择库容">
                <el-option v-for="(item,index) in state.capacityList" :key="index" :label="item.warehouseCode+' ('+item.belongMonth+') '+' ('+ (item.initCapacity+item.addCapacity- item.useCapacity) +')'" :value="item.id" />
              </el-select>
            </el-form-item>
          </el-form>
         </span>
         <template #footer>
           <div class="dialog-footer">
             <el-button @click="customSelectWarehousedialogVisible = false">Cancel</el-button>
             <el-button type="primary" @click="selectWarehouse({
              capId: state.currentRow.capId
             })">
               Confirm
             </el-button>
           </div>
         </template>
       </el-dialog>

       <el-dialog :draggable="true" v-model="dialogTableVisible"  width="1350">
         <el-table             style="background: #eafaf1"
                               :cell-style="{borderRight: '1px solid #ebeef5', borderBottom: '1px solid #ebeef5'}"
                               :data="state.currentRowFeeList">
           <el-table-column label="SKU" width="200">
             <template #default="scope">
               <span v-if="hasPermission('erp:contractorder:zoneDetail')" style="color: #3c8bfa; cursor: pointer; text-decoration: underline;" @click="openZoneDetail(scope.row)">
                 {{scope.row.sku}}
                 <el-icon style="vertical-align: middle;"><ArrowDownBold /></el-icon>
               </span>
               <span v-else >
                 {{scope.row.sku}}
               </span>
             </template>
           </el-table-column>
           <el-table-column property="outboundFee" label="出库处理费" width="200" />
           <el-table-column property="avgFee" label="单箱运费" width="200" />
           <el-table-column property="addFee" label="单箱附加费" width="200" />
           <el-table-column property="totalFee" label="Total/CTN" width="200" />
           <el-table-column property="logiName" label="运输方式" width="300" />
         </el-table>
       </el-dialog>

       <el-drawer v-model="zoneDetailDrawerVisible" direction="btt" size="50%">
         <template #header>
           <div style="display: flex; align-items: center; justify-content: space-between; width: 100%;">
             <span style="font-size: 16px; font-weight: bold;">分区费用明细</span>
             <el-button type="primary" size="small" @click="exportZoneDetailToExcel" style="margin-right: 40px;">
               <el-icon style="margin-right: 4px;"><Download /></el-icon>
               导出Excel
             </el-button>
           </div>
         </template>
         <el-table
             :data="state.zoneDetailList"
             border
             show-summary
             :summary-method="getZoneDetailSummary"
             :cell-style="{borderRight: '1px solid #ebeef5', borderBottom: '1px solid #ebeef5'}">
           <el-table-column property="sku" label="SKU" width="250" />
           <el-table-column property="logiName" label="物流" width="250" />
           <el-table-column property="province" label="省/州" width="150" />
           <el-table-column property="zoneName" label="分区" width="150" />
           <el-table-column property="warehouseName" label="仓库" width="150" />
           <el-table-column property="outboundFee" label="出库费" width="150" />
           <el-table-column property="ruleFee" label="附加费" width="150" />
           <el-table-column property="baseFee" label="基础运费" width="150" />
           <el-table-column property="gstFee" label="GST费用" />
           <el-table-column property="fuelFee" label="燃油费用" />
           <el-table-column property="logiFee" label="单箱运费" />
           <el-table-column property="totalFee" label="小结" />
         </el-table>
       </el-drawer>
	</div>

  <!-- 导入高库龄优先弹窗 -->
  <UploadDialog ref="uploadDialogRef" @upload="handleUpload"></UploadDialog>
  <OrderLogDialog ref="orderLogDialogRef" />
</template>
<script>
    export default{ name:"采购规划" };
</script>
<script setup>
import { ref ,watch,reactive,onMounted,onUnmounted,toRefs,h} from 'vue';    import Header from "./components/header.vue";
  import { ElLoading,ElMessageBox ,ElMessage} from 'element-plus'
import {useWebSocketStore} from "@/api/erp/ws/websocketService";
  import moment from 'moment';


import {Edit,ArrowRightBold,ArrowDownBold,Close,RefreshRight,Download,Upload,Pointer,Setting,CircleClose,Document} from '@element-plus/icons-vue';	import { useRouter } from 'vue-router'
import {CheckInputInt, dateFormat, dateTimesFormat, decodeText, isFloat, isInt} from "@/utils/index.js";
  import {hasPermission} from "@/utils/permission.js";
	import materialApi from '@/api/erp/material/materialApi.js';
	import {assemblyFormNeedInv } from '@/api/erp/assembly/assemblyApi.js'
  import {listDictsByCode} from "@/api/sys/admin/dict";
  import lineApi from "@/api/erp/line/line";
  import {selectDeptUserList} from "@/api/sys/admin/user";
  import {importSimilarSku} from "@/api/erp/warehouse/inventoryApi";
  import downloadFile from "@/utils/download-handler";
  import warehouseAPI from "@/api/erp/warehouse/warehouseApi.js";
  import UploadDialog from "@/components/Upload/uploadDialog.vue";
  import OrderLogDialog from "./components/order_log_dialog.vue";
  import { storage } from "@/utils/storage.js";
   const uploadRef = ref(null);
   const background = ref(true)
   const uploadDialogRef = ref(null)
   const orderLogDialogRef = ref(null)
   const dialogTableVisible = ref(false)
   const zoneDetailDrawerVisible = ref(false)
   const ws = ref(null)
   const openRemarkVisible = ref(false)

   const openAuditVisible = ref(false)
   const fullscreenLoading = ref(null)
   const customSelectLoading = ref(false)
   const recommendLoading = ref(false)

  //选仓推荐
   const recommendWarehouseVisible = ref(false)
   const refreshZoneFeeLoading = ref(false)
   const submitLoading = ref(false)
   const submitPurchaseVisible = ref(false)
   const uploadAttrVisible = ref(false)
   const parentBorder = ref(true)
   const customSelectWarehousedialogVisible = ref(false)
   const childBorder = ref(false)
   const globalTableRef=ref();
   const expandTableRef = ref();
   const salechartRef =ref()
   const dialogTitle =ref("")
   const arrivalchartRef =ref()
   const saleAdjustDialogRef=ref();
   const goodsDeatilsRef=ref();
   const shipRecordDialogRef=ref();
   const splitPlanDialogRef=ref();
   const myHeaderRef =ref();
   const remarksRef =ref()
   const extendTableRefs=[];
   const assbRef =ref()
   const WisePriceRef = ref()
   const purHistoryRef = ref()
   const currentPlanNo = ref(null)
   const InventoryRef = ref()
   const InventoryDetalisRef =ref();
   const confirmRef=ref();
   const stockCycleRef =ref()
   const warehouseSelectRef = ref()
   const title = ref("")
   const customTitle = ref("")
   const productShowHideRef = ref()
   const activeNames = ref([])
   const activeNameSons = ref([])
   const zoneDetailExpanded = reactive({})

   const outerRendered = new Set()
   const innerRenderedMap = {}

const columnOptions = [
  {prop:'orderNo', label:'系统单号'},
  {prop:'lineName', label:'产品线'},
  {prop:'purchaserName', label:'采购'},
  {prop:'contractOrderNo', label:'订单号'},
  {prop:'batchNo', label:'批次号'},
  {prop:'inboundOrderNo', label:'入库单号'},
  {prop:'containerNumber', label:'柜号'},
  {prop:'shipNameVoyage', label:'船名航次'},
  {prop:'shipWarehouseDate', label:'送仓日期'},
  {prop:'etaDate', label:'ETA时间'},
  {prop:'warehouseAndDate', label:'入库仓库'},
  {prop:'createTime', label:'创建时间'},
  {prop:'executeStatus', label:'执行状态'},
  {prop:'destinationPort', label:'目的港信息'},
  {prop:'errorInfo', label:'错误信息'},
]
  const defaultVisibleColumns = ['orderNo', 'lineName', 'contractOrderNo', 'batchNo', 'etaDate', 'shipWarehouseDate']


   function isOuterVisible(idx) {
    if (outerRendered.has(idx)) return true
    if (activeNames.value.includes(idx)) {
      outerRendered.add(idx)
      return true
    }
    return false
   }

   function isInnerVisible(key) {
    if (innerRenderedMap[key]) return true
    if (activeNameSons.value.includes(key)) {
      innerRenderedMap[key] = true
      return true
    }
    return false
   }

   function toggleZoneDetail(idx) {
    zoneDetailExpanded[idx] = !zoneDetailExpanded[idx]
   }

   function resetWarehouseExpandState(list) {
     const fees = list || []
     activeNames.value = fees.map((_, i) => i)
     activeNameSons.value = []
     Object.keys(zoneDetailExpanded).forEach(k => delete zoneDetailExpanded[k])
     outerRendered.clear()
     Object.keys(innerRenderedMap).forEach(k => delete innerRenderedMap[k])
     fees.forEach((_, i) => outerRendered.add(i))
   }

   const state = reactive({
     uploadFiles: [],
     filesLength: 0,
     selectCapacity: null,
     uploadVisible:false,
     currentRowFeeList: [],
     currentWarehouseName: "",
     currentProvinceName: "",
     zoneDetailList: [],
     last3Orders: [],
     warehouseMap : {},
     capacityList: [],
     warehouseList: [],
     info: {
       id: "",
       name:''
     },
	   loading:true,
     // 表格树数据
     tableData: {
       total:0,
       records: []
     } ,
     auditForm: {
       planIdList: []
     },
	 lastRecordVisible:false,
     // 弹窗属性
     dialog: { visible: false }  ,
     // 查询参数
   queryParams: {
      currentpage: 1,
      pagesize: 10
   } ,
     visibleColumns: storage.getItem('contractorder_visible_columns', defaultVisibleColumns),	 editRow:{warehouseVisable:false,},
	 expendRows:[],
   selectRow: [],
   ifshowAuditRemark:false,
   fileLimit:10,
   currentRow: null,
   currencyList: [],
   orderProvinceList: [],
   logiAvgFees: [],
   orderLogList: [],
   invProvinceList: [],
   invWarehouseList: [],
   containerType: [],
   lineList: [],
   warehouses: [],
   purchaserList: [],
   fileList:[],
   materialMap: {},
   formInline: {},
   selectedSkuList:[],
   materialList:[],
   purchasePlanList: [],
	 expenditem:{visible:false},
	 isExpendAll:false,
	 expendall:false,
   operationUserList: [],
	 closeloading:false,
   opRemark: null,
   directorRemark: null,
	 lastRecordLoading:false,
   uploadAttaLoading: false,
   tnwExclusiveFlag: false,
   recomWareTop2: [],
	 transtypeOptions:[],
	 sortOrders:[ 'descending','ascending', null],
     // 表单数据
     formData: { } ,
	 overseaOptions:[],
	 pricelist:[],
	 recordlist:[],
	 plan:{},
   formdata: {
     productLineId: null,
     currency: null,
     totalContainer: null,
     container: null,
     readyDate: null,
     etaDate: null,
     orderSkus: [],
     currentRow: null,
     shipWarehouseDate: null,
     remark: null,
     inboundOrderNo: null,
     shipNameVoyage: null,
     containerNumber: null,
     operationIdList:[],
   }
     // 表单参数校验
   });
   const {
     tableData,
     queryParams,
     formdata,
	 transtypeOptions,
	 closeloading,
	 lastRecordVisible,
	 loading,
	 plan,
	 lastRecordLoading,
	 recordlist,
	 sortOrders,
	 isExpendAll,
	 expendall,
	 pricelist,
     formData,
	 editRow,
	 expenditem,
     formInline,
   } = toRefs(state);


   function handleEmtpy(){
	   
   }


  // 打开导入弹窗
  function openUpload(row) {
    let title = '导入SKU';
    let template = 'import_sku_detail'
    state.currentRow = row
    uploadDialogRef.value.show({
      action: "/erp/api/v1/variant/sku/dowloadMskuTemp",
      template: template,
      title: title
    });
  }

function getWarehouseList() {
  warehouseAPI.getSelfWarehouseList().then(res => {
    state.warehouses = res.data
  })
}

function getPurchaser() {
  lineApi.getPurchaserByUser().then(res => {
    state.purchaserList = res.data
  })
}




  function handleUpload(formData) {
    uploadSku(formData)
  }

  function uploadSku(formData){
     formData.append("id",state.currentRow.id)
    lineApi.uploadOrderSku(formData).then(res => {
      if ("error" === res.headers?.flag) {
        ElMessage.error("上传有误,详情请看Excel附件 ！");
        downloadFile.downloadError(res.data, "导入相似SKU异常结果.xlsx");
      } else {
        ElMessage.success("导入成功！");
        handleQuery(); // 刷新表格数据
      }
      uploadDialogRef.value.hide();
    }).catch(e => {
      ElMessage.error("导入失败: " + (e.response?.data?.message || e.message));
      uploadDialogRef.value.hide();
    }).finally(() => {
      state.uploadLoading = false;
    });
  }

   function customSelectWarehouse(row) {
     state.currentRow = row
     customSelectWarehousedialogVisible.value = true
     customTitle.value = "自定义选仓 ("+ row.orderNo +")"
     lineApi.customSelectWarehouseCapacity({orderNo: row.orderNo}).then(res=>{
        state.warehouseMap = {}
        state.capacityList = res.data
        let len = res.data.length
        for (let i = 0; i < len; i++) {
            let o = res.data[i]
            state.warehouseMap[o.id] = o.warehouseCode
        }
     })
   }

  function cancalChooseWarehouse(row){
    ElMessageBox.confirm('确认要取消选仓吗?', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }).then(() => {
      lineApi.cancelChooseWarehouse({ id: row.id }).then(res => {
        if (res.code === '201') {
          ElMessage.success(res.msg || '取消选仓成功')
        } else {
          ElMessage.error(res.msg || '取消选仓失败')
        }
        handleQuery(state.queryParams);
      })
    })
  }

   function recommendWarehouse(row){
     // fullscreenLoading.value = true
     state.currentRow = row
     title.value = "选仓信息 ("+ row.orderNo +")"
     fullscreenLoading.value = ElLoading.service({
       lock: true,
       text: 'Loading',
       background: 'rgba(0, 0, 0, 0.7)',
     })

     findOrderInfoByLine()
   }



   function findOrderInfoByLine(){
     lineApi.findOrderInfoByLine({lineId: state.currentRow.lineId ,id: state.currentRow.id,orderNo:state.currentRow.orderNo}).then(res=>{
       recommendWarehouseVisible.value = true
       // fullscreenLoading.value = false
       if (fullscreenLoading.value) {
         fullscreenLoading.value.close()
         fullscreenLoading.value = null
       }
       state.orderProvinceList = res.data.provinceList;
       state.orderLogList = res.data.logVOList;
       state.invProvinceList = res.data.provinceInvList
       state.invWarehouseList = res.data.warehouseInvList
       state.logiAvgFees = res.data.logiAvgFees || []
       state.tnwExclusiveFlag = res.data.tnwExclusiveFlag
       state.recomWareTop2 = res.data.recomWareTop2
       state.last3Orders = res.data.last3Orders
       resetWarehouseExpandState(state.logiAvgFees)
     }).catch(e=>{
       // fullscreenLoading.value = false
       if (fullscreenLoading.value) {
         fullscreenLoading.value.close()
         fullscreenLoading.value = null
       }
     })


   }


   function selectWarehouse(cap){
     ElMessageBox.confirm(`确认要选择( ${cap.warehouseCode ? cap.warehouseCode : state.warehouseMap[cap.capId] ? state.warehouseMap[cap.capId] : cap.warehouse} )仓库吗?`, '警告', {
       confirmButtonText: '确定',
       cancelButtonText: '取消',
       type: 'warning',
     }).then(() =>{
       recommendWarehouseVisible.value = false
       lineApi.selectRecommentWarehouse({
         capId: cap.capId || cap.id,
         orderNo: state.currentRow.orderNo,
         id:state.currentRow.id
       }).then(res=>{
          handleQuery(state.queryParams);
          if (res.code === '201'){
            ElMessage.success(res.msg)
          }else {
            ElMessage.error(res.msg)
          }
       })
     })
   }

   function formatterTable(row,col){
     return (row.cbm.toFixed(2) * row.skuCount).toFixed(2)
   }

   async function refreshZoneFee() {
     let obj = {
       lineId: state.currentRow.lineId,
       orderNo: state.currentRow.orderNo
     }
     refreshZoneFeeLoading.value = true
     lineApi.refreshZoneFee(obj).then(res=>{
       refreshZoneFeeLoading.value = false
         if (res.code === '201'){
           ElMessage.success(res.data)
           refreshZoneFeeLoading.value = false
           closeRecommentWarehouseVisible()
           handleQuery(state.queryParams);
           // findOrderInfoByLine();
         }else {
           ElMessage.error(res.msg)
         }
     }).catch(e=>{
       refreshZoneFeeLoading.value = false
     })
   }

   function closeRecommentWarehouseVisible(){
     recommendWarehouseVisible.value = false
   }

  const handleChange = (val) => {
    if (Array.isArray(val)) {
      val.forEach(v => outerRendered.add(v))
    }
    if (Array.isArray(activeNameSons.value)) {
      activeNameSons.value.forEach(v => {
        if (!innerRenderedMap[v]) innerRenderedMap[v] = true
      })
    }
  }

  const handleOuterChange = (val) => {
    const opened = Array.isArray(val) ? val : []
    opened.forEach(v => outerRendered.add(v))
    // 综合费用情况收起时，同步收起灰色分区明细
    Object.keys(zoneDetailExpanded).forEach(k => {
      const idx = Number(k)
      if (!opened.includes(idx)) {
        zoneDetailExpanded[idx] = false
      }
    })
  }


  const handleInnerChange = (val) => {
    if (Array.isArray(val)) {
      val.forEach(v => {
        if (!innerRenderedMap[v]) innerRenderedMap[v] = true
      })
    }
  }

function clickSku(it,warehouseCode) {
    dialogTableVisible.value = true
    state.currentRowFeeList = it.zoneAvgFees
    state.currentWarehouseName = warehouseCode
    state.currentProvinceName = it.provinceName
  }

  function openZoneDetail(row) {
    // state.zoneDetailList = row.zoneFeeDetails || []
    zoneDetailDrawerVisible.value = true
    let obj = {
      orderNo: state.currentRow.orderNo,
      logiName: row.logiName,
      sku: row.sku,
      province: state.currentProvinceName,
      warehouseName: state.currentWarehouseName.replaceAll("<span style='color: red'>(不推荐，存在不可发的SKU)</span>",'').trim()
    }
    lineApi.getLogiZoneDetail(obj).then(res=>{
      state.zoneDetailList = res.data || []
    })
  }
  function getZoneDetailSummary({ columns, data }) {
    const sums = [];
    columns.forEach((column, index) => {
      if (index === 0) {
        sums[index] = '平均值';
        return;
      }
      if (column.property === 'logiFee' || column.property === 'totalFee') {
        const values = data.map(item => Number(item[column.property]));
        const validValues = values.filter(v => !isNaN(v));
        if (validValues.length > 0) {
          const avg = validValues.reduce((prev, curr) => prev + curr, 0) / validValues.length;
          sums[index] = avg.toFixed(2);
        } else {
          sums[index] = '';
        }
      } else {
        sums[index] = '';
      }
    });
    return sums;
  }

  function exportZoneDetailToExcel() {
    const columns = [
      { label: 'SKU', property: 'sku' },
      { label: '物流', property: 'logiName' },
      { label: '省/州', property: 'province' },
      { label: '分区', property: 'zoneName' },
      { label: '仓库', property: 'warehouseName' },
      { label: '出库费', property: 'outboundFee' },
      { label: '附加费', property: 'ruleFee' },
      { label: '基础运费', property: 'baseFee' },
      { label: 'GST费用', property: 'gstFee' },
      { label: '燃油费用', property: 'fuelFee' },
      { label: '单箱运费', property: 'logiFee' },
      { label: '小结', property: 'totalFee' },
    ];

    let html = '<html><head><meta charset="utf-8"></head><body>';
    html += '<table border="1" style="border-collapse: collapse;">';

    html += '<tr style="background: #c3ead5;">';
    columns.forEach(c => { html += `<th style="font-size: 14px; padding: 6px 12px; border: 1px solid #999;">${c.label}</th>`; });
    html += '</tr>';

    state.zoneDetailList.forEach((row, idx) => {
      const bg = idx % 2 === 0 ? '#f5f9f0' : '#ffffff';
      html += `<tr style="background: ${bg};">`;
      columns.forEach(c => {
        const val = row[c.property];
        html += `<td style="font-size: 14px; padding: 6px 12px; border: 1px solid #999;">${val !== null && val !== undefined ? val : ''}</td>`;
      });
      html += '</tr>';
    });

    const summaryRow = getZoneDetailSummary({ columns: columns.map(c => ({ property: c.property })), data: state.zoneDetailList });
    html += '<tr style="background: #ffeead;">';
    summaryRow.forEach(val => { html += `<td style="font-size: 14px; padding: 6px 12px; border: 1px solid #999; font-weight: bold;">${val}</td>`; });
    html += '</tr>';

    html += '</table></body></html>';

    const blob = new Blob(['\uFEFF' + html], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '分区费用明细.xls';
    a.click();
    URL.revokeObjectURL(url);
    ElMessage.success('Excel导出成功');
  }

  function selectionChange(rows){
     myHeaderRef.value.setSelectedLen(rows.length)
     state.selectRow = rows
   }
   function submitAudit(){
     let len = state.selectRow.length;
     let planIdList = []
     for (let i = 0; i < len; i++) {
       let o = state.selectRow[i]
       if (o.planStatus === 1){
         ElMessage.error(o.planNo+" : 已审核通过，请不要重复操作");return
       }
       planIdList.push(o.id)
     }
     state.auditForm.planIdList = planIdList
     if (state.auditForm.planStatus){
       state.auditForm.directorRemark = ''
     }

   }
  function changeAudit(){
    if (!state.auditForm.planStatus) {
      state.ifshowAuditRemark = true
    }else {
      state.ifshowAuditRemark = false
    }
  }

   function onExceed(obj){
     ElMessage.error("每次上传文件个数不能超过: " + state.fileLimit);
   }

  function changeFileLength(file,fileList){
     state.filesLength = fileList.length
  }

  function initDeptUserList(data){
    selectDeptUserList(data).then(res=>{
      state.operationUserList = res.data
    })
  }

  function formatterAmount(row,col,cellValue,index){
     return row.currencySymbols+" "+cellValue.toFixed(2)
  }

  function getSummaries({ columns, data }) {
    const sums = [];
    columns.forEach((column, index) => {
      if (index === 0) {
        sums[index] = '合计';
        return;
      }
      const values = data.map(item => {
            return Number(item[column.property]);
          }
      );
      if (!values.every(value => isNaN(value))) {
        const sum = values.reduce((prev, curr) => {
          const value = Number(curr);
          if (!isNaN(value)) {
            return prev + curr;
          } else {
            return prev;
          }
        }, 0);
        sums[index] = index === 4 || index === 6 ? sum.toFixed(2) : sum; // 保留两位小数
      } else {
        sums[index] = '';
      }
    });
    return sums;
  }


  //子表格的汇总
  function getSumSummaries({ columns, data }) {
    const sums = [];
    const currencySymbols = ref('');
    columns.forEach((column, index) => {
      if (index === 0) {
        sums[index] = '合计';
        return;
      }
      const values = data.map(item => {
            currencySymbols.value = item.currencySymbols ? item.currencySymbols+" " : '';
            return Number(item[column.property]);
          }
      );
      if (!values.every(value => isNaN(value))) {
        const sum = values.reduce((prev, curr) => {
          const value = Number(curr);
          if (!isNaN(value)) {
            return prev + curr;
          } else {
            if (curr.indexOf("A$") > 0){
              curr = curr.split(" ")[1]
              return prev + curr;
            }
            return prev;
          }
        }, 0);
        sums[index] = index === 1 ? '' : index === 2 ? sum.toFixed(0) : index === 3 ? currencySymbols.value+" "+sum.toFixed(2) : sum.toFixed(2); // 保留两位小数
      } else {
        sums[index] = '';
      }
    });
    return sums;
  }

  function uploadFile(param){
    //  state.uploadFiles.push(param.file)
    // if (state.uploadFiles.length === state.filesLength){
    //   let fd = new FormData();
    //   state.uploadFiles.forEach(file=>{
    //     fd.append("file",file)
    //   })
    //   fd.append("planNo",currentPlanNo.value)
    //   state.uploadAttaLoading = true
    //   uploadPurchaseAtta(fd).then(res=>{
    //     state.uploadAttaLoading = false
    //     ElMessage.success("附件上传成功 ！");
    //     uploadAttrVisible.value = false
    //     setTimeout(()=>{
    //       window.location.reload();
    //     },500)
    //   }).catch(e => {
    //     ElMessage.error("附件上传失败: " + (e.response?.data?.message || e.message));
    //   }).finally(() => {
    //     state.uploadAttaLoading = false
    //   });
    // }
  }

   function doUpload(){
     state.uploadUrl = state.tmpUrl+"?planNo="+currentPlanNo.value
     uploadRef.value.submit()
   }
  function changeSku(){
    if (!state.selectedSkuList){
      state.formdata.orderSkus = []
    }else {
      let skuListMap = {}
      state.formdata.orderSkus = state.formdata.orderSkus ? state.formdata.orderSkus: []
      let skuLen = state.formdata.orderSkus.length
      for (let i = 0; i < skuLen; i++) {
        let skuO = state.formdata.orderSkus[i]
        skuListMap[skuO.sku] = skuO;
      }
      state.formdata.orderSkus = []
      let len = state.selectedSkuList.length
      for (let i = 0; i < len; i++) {
        let o = state.materialMap[state.selectedSkuList[i]]
        let skuO = skuListMap[o.sku]
        if (!skuO){
          state.formdata.orderSkus.push({
            'sku': o.sku,
            'skuCount': o.skuCount
          })
        }else {
          state.formdata.orderSkus.push(skuO)
        }
      }
    }

  }


  function uploadPlanSku(formData){
     // formData.append("planNo",currentPlanNo.value)
    // importPlanSku(formData).then(res => {
    //   if ("error" === res.headers?.flag) {
    //     ElMessage.error("上传有误,详情请看Excel附件 ！");
    //     downloadFile.downloadError(res.data, "导入SKU异常结果.xlsx");
    //   } else {
    //     ElMessage.success("导入成功！");
    //   }
    //   handleQuery(state.queryParams)
    //   uploadDialogRef.value.hide();
    // }).catch(e => {
    //   ElMessage.error("导入失败: " + (e.response?.data?.message || e.message));
    //   uploadDialogRef.value.hide();
    // }).finally(() => {
    //   state.uploadLoading = false;
    // });
  }

  function doSaveChooseOrder(){

    let formdata = state.formdata;
    if (!formdata.lineId){
      ElMessage.error("产品线不可为空 !");return
    }
    if (!formdata.contractOrderNo){
      ElMessage.error("订单号不可为空 !");return
    }
    if (!formdata.batchNo){
      ElMessage.error("批次号不可为空 !");return
    }

    if (!formdata.etaDate){
      ElMessage.error("ETA时间不可为空 !");return
    }
    let skuList = formdata.orderSkus;
    if (skuList){
      let len = skuList.length
      for (let i = 0; i < len; i++) {
        let o = skuList[i]
        if (!o.sku){
          ElMessage.error("第 (" +(i + 1)+") 行SKU不可为空 !");return
        }
        if(!o.skuCount){
          ElMessage.error("第 (" +(i + 1)+") 行SKU下单数量不可为空 !");return
        }else {
          if (!isInt(o.skuCount)){
            ElMessage.error("第 (" +(i + 1)+") 行SKU下单数量必须为整数 !");return
          }
        }
      }
    }
    submitLoading.value = true
    let obj = {
      batchNo: formdata.batchNo,
      orderNo: formdata.orderNo,
      etaDate: formdata.etaDate,
      inboundOrderNo: formdata.inboundOrderNo,
      shipNameVoyage: formdata.shipNameVoyage,
      containerNumber: formdata.containerNumber,
      shipWarehouseDate: formdata.shipWarehouseDate,
      remark: formdata.remark,
      id: formdata.id,
      contractOrderNo: formdata.contractOrderNo,
      lineId: formdata.lineId,
      chooseWarehouseOrderSkus: formdata.orderSkus
    }
    lineApi.saveChooseWarehouseOrder(obj).then(res=>{
      submitLoading.value = false
      if (res.code === '201'){
        submitPurchaseVisible.value = false
        ElMessage.success(res.data)
      } else {
        ElMessage.error(res.msg);
      }
      handleQuery();
    }).catch(e=>{
      submitLoading.value = false
    })
  }


  function handlePSaveCycle(row){
	   expandTableRef.value.handleSaveCycle(row)
   }
   function addInventoryQty(value){
   	if(value){
   		state.expenditem.quantity=state.expenditem.quantity+parseInt(value);
   	}
   }
  function getCurrencyDic(){
    listDictsByCode("CURRENCY_CATEGORY").then(res=>{
      state.currencyList = res.data
    })
  }
  function changeLine(lineId){
    materialList(lineId)
  }
  function getContainerType(){
    listDictsByCode("CONTAINER_TYPE").then(res=>{
      state.containerType = res.data
    })
  }

  function materialList(lineId , searchSku){
    let parms = {
      lineId,
      'partFlag':0,
      'pagesize': 1000
    }
    materialApi.getMaterialList(parms).then(res=>{
      state.materialList = res.data.records
      state.materialMap = {}
      if (state.materialList){
        let len = state.materialList.length
        for (let i = 0; i < len; i++) {
          let o = state.materialList[i]
          state.materialMap[o.sku] = o;
        }
      }

    })
  }


  function userLineRelation(){
    lineApi.userLineRelation({}).then(res=>{
      state.lineList = res.data
    })
  }
  function closeDialog(){
    submitPurchaseVisible.value = false
  }
   function opPlan(flag){
     submitPurchaseVisible.value = flag
     state.formdata = {}
     state.selectedSkuList = []
     dialogTitle.value = '新增订单'
   }

  function uploadAttr(planNo){
    uploadAttrVisible.value = true
    currentPlanNo.value = planNo
    state.filesLength = 0;
    state.uploadFiles = []
  }
  function importPurchaseSku(planNo){
    currentPlanNo.value = planNo
    uploadDialogRef.value.show({
      action:"/purchase/api/purchase/download/temp",
      template:'import_purchase_sku_tmp',
      title:"导入采购计划SKU"
     }
    )
  }
   function delPlan(row){
     ElMessageBox.confirm(
         '确定删除采购计划- '+ row.planNo +' ?', '警告', {
           confirmButtonText: '确定',
           cancelButtonText: '取消',
           type: 'warning',
         })
         .then(() => {
           // deletePlan({id: row.id}).then(res=>{
           //    handleQuery(state.queryParams)
           // })
         })
         .catch(() => ElMessage.info('已取消删除')
     )
   }

   function editPlan(row){
     state.formdata = row
     submitPurchaseVisible.value = true
     state.selectedSkuList = []
     dialogTitle.value = '编辑采购计划 ('+ row.orderNo +')'
     changeLine(row.lineId)
     if (row.orderSkus){
       let len = row.orderSkus.length
       for (let i = 0; i < len; i++) {
         let o = row.orderSkus[i]
         state.selectedSkuList.push(o.sku)
       }
     }
   }

   function handleSizeChange(pageSize){
     state.queryParams.currentpage = 1
     state.queryParams.pagesize = pageSize
     handleQuery(state.queryParams)
   }
  function handleCurrentChange(pageIndex){
    state.queryParams.currentpage = pageIndex
    // state.queryParams.pagesize = pageSize
    handleQuery(state.queryParams)
  }

function handleSortChange({ prop, order }){
  if (order) {
    state.queryParams.sort = prop
    state.queryParams.order = order === 'ascending' ? 'asc' : 'desc'
  } else {
    state.queryParams.sort = null
    state.queryParams.order = null
  }
  state.queryParams.currentpage = 1
  handleQuery(state.queryParams)
}



	function handlerExpend(value){
		if(value){
			state.expendall=value;
			state.queryParams.expendall=true;
			handleQuery(state.queryParams);
		}else{
			state.queryParams.expendall=false;
			state.expendall=false;
			state.isExpendAll=false;
			state.tableData.records.forEach((row,index)=>{
				  if(state.expendRows.includes(row.id)){
					  globalTableRef.value.toggleRowExpansion(row,false);
				  }
			});
			state.expendRows=[];
			handleQuery(state.queryParams);
		}
		
	}

	function handleChangeWarehouse(row){
		changeWarehouse({"planid": state.plan.id,"materialid":row.id,"warehouseid":row.warehouseid}).then(res=>{
			ElMessage.success("修改成功");
			row.warehousename=res.data.name;
		}).catch(e=>{
			row.warehouseid=row.oldwarehouseid;
		});
	}
	
	function handleQuery(params){
     state.queryParams = Object.assign(state.queryParams,params)
    lineApi.selectChooseWarehouseOrderByPage(state.queryParams).then(res=>{
      state.tableData.total = res.data.total
      state.tableData.records = res.data.records
    })
	}

  function openAudit(){
     openAuditVisible.value = true
  }


  function openRemark(){
    openRemarkVisible.value = true
  }

  function openOrderLog(row){
    orderLogDialogRef.value.show(row)
  }

  function isShowColumn(prop){
    return state.visibleColumns.includes(prop)
  }

  function handleColumnChange(list){
    state.visibleColumns = list
    storage.setItem('contractorder_visible_columns', list)
  }

function handleQueryInventoryQty(row){
				row.hasInvData=true;
	}
	
	
	function expendAll(){
		if(state.isExpendAll==true){
			state.closeloading=true;
			state.isExpendAll=false;
			state.tableData.records.forEach((row,index)=>{
				   if(state.expendRows.includes(row.id)){
				      globalTableRef.value.toggleRowExpansion(row,false);
				   }
			});
			state.expendRows=[];
		}else{
		   state.isExpendAll=true;
		   state.tableData.records.forEach((row,index)=>{
			     if(!state.expendRows.includes(row.id)){
					 state.expendRows.push(row.id);
			         globalTableRef.value.toggleRowExpansion(row,true);
				 }
		   })
		}
	}
   /* 销量报表 */
   function handlesaleChart(row){
	   var groupid=row.groupid;
	   var marketplaceid="";
	   var amazonAuthId="";
	   var sku="";
	   var msku=row.sku;
	   salechartRef.value.show("",marketplaceid,amazonAuthId,sku,msku);
   }
   function handleAssemblyShow(e,row){
   		 const evt = e || window.e || window.event;
   		 assbRef.value = evt.currentTarget
   		 state.editRow = row
		 state.editRow.oldwarehouseid=state.editRow.warehouseid;
   	}
	function getPurHistory(e,row,type){
		const evt = e || window.e || window.event;
		purHistoryRef.value = evt.currentTarget
		state.editRow = row;
		if(type=="hover"){
			state.lastRecordVisible=false;
		}
		if(type=="click"){
			state.lastRecordVisible=!state.lastRecordVisible;
		}
		
	}
	function getInventory(e,row){
		const evt = e || window.e || window.event;
		InventoryRef.value = evt.currentTarget;
		state.editRow = row;
		var param={warehouseid:row.warehouseid,materialid:row.id};
		param.warehouseid="";
		 state.queryParams.plan.warehouseList.forEach(item=>{
			 param.warehouseid=param.warehouseid+item.warehouseid+",";
		 })
		assemblyFormNeedInv(param).then(res=>{
			state.editRow.invneed=res.data;
		});
	}
	function handleWisePriceShow(e,row){
		const evt = e || window.e || window.event;
		WisePriceRef.value = evt.currentTarget
		 state.editRow = row
	}
	function handleShipHistory(row){
		 
	}
    function handleShowEUData(itemrow,parentrow){
		var row =parentrow;
		var subrow=[];
		 if(!row["expendEuData"]||(row["expendEuSKU"]!=itemrow.sku)){
			var param={"groupid":itemrow.groupid,
			           "sku":itemrow.sku,
					   "warehouseid":"",
					   "plantype":"purchase",
					   "marketplaceids":state.queryParams.marketplaceids,
					   "plansimple":state.queryParams.plansimple,
					   "iseu":true,
					   "amount":0
					   };
			 row.rowstatue.loading=true;
			 planApi.getExpandCountryData(param).then(res=>{
							row.rowstatue.loading=false;
							if(res.data){
								var findex=row.expendData.length-1;
								if(row.expendData){
									row.expendData = row.expendData.filter(item => !item.iseu);
									row.expendData.forEach((item,index)=>{
										if(item.sku==itemrow.sku&&item.marketplaceid=='EU'){
											findex=index;
										}
									})
								} 
								res.data.forEach(item=>{
									if(item.reallyamount&&parseInt(item.reallyamount)){
										item.amount=item.reallyamount;
									}
									item.visible=false;
									item.iseu=true;
									row.expendData.splice(findex+1,0,item);
								});
								row.expendEuData=res.data;
							}
							row.expendEuSKU=itemrow.sku;
							row.rowstatue.showeu=true;
			})
		 } else{
			row.expendEuSKU=itemrow.sku;
			if(row.rowstatue.showeu==true){
				row.rowstatue.showeu=false;
			}else{
				row.rowstatue.showeu=true;
			}
		 }
	}
	function showSplitRow(itemrow,parentrow){
		splitPlanDialogRef.value.show(itemrow,parentrow,state.transtypeOptions,state.overseaOptions);
	}
	function handleShowInventory(e,row){
		state.expenditem = row
		const evt = e || window.e || window.event;
		InventoryDetalisRef.value = evt.currentTarget
	}
	function handleShowStockCycle(e,row){
		state.expenditem = row
		state.expenditem.visible = true
		const evt = e || window.e || window.event;
		stockCycleRef.value = evt.currentTarget
	}
	function handleShowProductDetail(itemrow,parentrow){
		goodsDeatilsRef.value.show(itemrow);
	}
	function handleShowSalesAdjust(itemrow,parentrow){
		saleAdjustDialogRef.value.show(itemrow,parentrow);
	}
	function handleShowShipRecord(itemrow,parentrow){
		shipRecordDialogRef.value.show(itemrow,parentrow);
	}
 function handleDetail(row,expendData){
 	   var subrow=[];
 	    var quantity=row.quantity?parseInt(row.quantity):0;
 	    if(row["canAssembly"]){
 	    		  quantity=quantity+parseInt(row.canAssembly); 
 	    }
 	    row.rowstatue.showeu=false;
 	    row.expendEuData=null;
 	   var reallyamount=0;
 	   var needship=0;
	   if(expendData){
 	   expendData.forEach(item=>{
			if(!parseInt(item.amount)){
				item.amount=0;
			}
			if(item.needship&&parseInt(item.needship)){
				needship=needship+parseInt(item.needship);
			}
			if(item.reallyamount&&parseInt(item.reallyamount)){
				item.amount=parseInt(item.reallyamount);
				quantity=quantity-parseInt(item.amount);
				reallyamount+=parseInt(item.reallyamount);
			}else if(quantity-parseInt(item.amount)>0){
				item.amount=parseInt(item.amount);
				quantity=quantity-parseInt(item.amount);
			}else if(parseInt(quantity)>0){
				item.amount=quantity;
				quantity=0;
			}else{
				item.amount=0;
				quantity=0;
			}
			item.setstockingcycles=item.cycle.stockingCycle;
			item.iseu=false;
			item.visible=false;
			if(item.marketplaceid=='EU'&&item.subnum>1){
				handleShowEUData(item,row);
			}
			freezeItem(item);
			subrow.push(item);
		   });
		   row.expendData=  Object.freeze(subrow);
	   }
 }
	function showShipRecord(row){
	   
	}
   /* 预计到货报表 */
   function handlarrivalChart(row){
	   var groupid=row.groupid;
	   var marketplaceid="";
	   var amazonAuthId="";
	   var sku="";
	   var msku=row.sku;
	   arrivalchartRef.value.show(groupid,marketplaceid,amazonAuthId,sku,msku)
   }
 var rownum=0;
function loadTableData(params,callback){

	   params.plantype="purchase";
	   state.plan=params.plan;
	   // getPlanList(params).then(res=>{
		 //   if(res.data){
			//    state.tableData.records=res.data.records;
			//    state.tableData.total=res.data.total;
			//    if(state.queryParams.expendall){
			//    	 state.isExpendAll=true
			//    }
		 //   }else{
			//    state.tableData.records=[];
			//    state.tableData.total=0;
		 //   }
		 //
	   // });
   }
   function expendRow(row){
	  globalTableRef.value.toggleRowExpansion(row)
   }
  function handleAdd(row){
	  row.rowstatue.isPEdit=true;
	   if(!state.expendRows.includes(row.id)){
			globalTableRef.value.toggleRowExpansion(row);
	   }
  }
  function handleCancel(row){
	  row.rowstatue.isPEdit=false;
	  loadDetail(row);
  }
  function handleDelete(row){
	     if(row.rowstatue.isplan==true){
			  deleteItem({"planid":state.plan.id,"materialid":row.id,"groupid":""}).then(res=>{
			 	row.rowstatue.isplan=false;
			 	row.rowstatue.isPEdit=false;
				row.amount=0;
			 	ElMessage.success("删除成功");
				loadDetail(row);
				myHeaderRef.value.handleQuerySummary();
			 });
		 }
  }
 function savePlanItem(plan,row){
	       if(parseInt(row.reallyamount)<=0){
			   ElMessage.error( "计划采购量不能为0 ");
			   return ;
		   }
	       saveItem({"planid":plan.id,
	                 "materialid":row.id,
					 "warehouseid":row.warehouseid,
					 "groupid":"",
					 "amount":row.reallyamount}).then(res=>{
					row.rowstatue.isplan=true;
					row.rowstatue.isPEdit=false;
					row.amount=row.reallyamount;
					ElMessage.success("加入计划并保存");
					loadDetail(row);
					myHeaderRef.value.handleQuerySummary();
	   	});
   }
 
   function submitForm(row){
	   var error="";
	   if(row.reallyamount){
		   if(row.boxnum&&row.reallyamount%row.boxnum>0){
		   	  error=error+"不符合箱规【"+row.boxnum+"】，";
			  
		   }
		   if(!row.warehouseid){
			   ElMessage.error('入库仓库不能为空，请在左侧SKU下方添加入库仓库');
			   return ;
		   }
		   if(!state.plan){
			   ElMessage.warning('没有可以保存的发货计划');
			   return ;
		   }
		   if(error!=""){
			   confirmRef.value.show("warning_boxmessage",'加入计划', error+'您确定要加入发货计划吗?',()=>{
				   savePlanItem(state.plan,row);
			   })
		   }else{
			   savePlanItem(state.plan,row);
		   }
	   }else{
		 row.rowstatue.isplan=false;
		 row.rowstatue.isPEdit=false;  
	   }
	
   }
   function handleRowClassName({row,rowindex}){ 
	   if(row&&row.rowstatue&&row.rowstatue.isplan){
	   		   return 'selectedtr';
	   } else{
		   return '';
	   }
	  
   }
   function handleConfirm(status,row){
	   if(row.rowstatue){
		   row.rowstatue.isPEdit=status.isPEdit;
		   row.rowstatue.isplan=status.isplan;
	   }else{
		   row.rowstatue={};
		   row.rowstatue.isPEdit=status.isPEdit;
		   row.rowstatue.isplan=status.isplan;
	   }
	    
   }
/* 隐藏产品 */
   function hideProduct(row){
	   if(row.rowstatue&&row.rowstatue.isplan){
		   ElMessage.error( '当前产品已加入计划，无法隐藏！');
		   return ;
	   }
	   ElMessageBox.confirm('您确定要隐藏此产品吗?', '隐藏产品',
	   	    {
	   	      confirmButtonText: '确定',
	   	      cancelButtonText: '取消',
	   	      type: 'warning',
	   	    }
	   	  ).then( () => {
	   		  markApi.hide({materialid:row.id}).then(res=>{
	   		  		    row.displayState = true;
	   		  				ElMessage.success('产品已隐藏！');
	   		  				handleQuery(state.queryParams);
	   		  })
	   	  })
	  
   }
   function showProduct(row){
   	   markApi.show({materialid:row.id}).then(res=>{
   		    row.displayState = true;
   			ElMessage.success('产品显示成功！');
   			handleQuery(state.queryParams);
   	   })
   }
   function tableRowClick(row){
	   if(window.getSelection().toString() === ''){
		   globalTableRef.value.toggleRowExpansion(row);
	   }
   }
   function goToPlanConfirm(queryPrarams,summary){
	   // var params=JSON.parse(JSON.stringify(state.queryParams));
	   //     params.plantype="purchase";
		 //   params.pagesize=1000000;
		 //   params.currentpage=1;
		 //   var itemlist=[];
		 //   if(state.queryParams.selected&&summary.skunum!=state.tableData.total){
			//    ElMessageBox.confirm(
			//    	     '您确定部分提交采购计划吗?（查看已选搜索会自动触发部分采购，将只会提交这一次查看的计划内容，其他内容保留）',
			//    	    '提交',
			//    	    {
			//    	      confirmButtonText: '确定',
			//    	      cancelButtonText: '取消',
			//    	      type: 'warning',
			//    	    }
			//    	  ).then( () => {
			// 		  planApi.getPlanList(params).then(res=>{
			// 			  if(res.data&&res.data.records&&res.data.records.length>0){
			// 				  res.data.records.forEach(item=>{
			// 				  	itemlist.push(item.id);
			// 				  });
			// 				  router.push({
			// 				  	path:"/e/p/p/s",
			// 				  	query:{
			// 				  		title:'提交采购计划',
			// 				  		path:"/e/p/p/s",
			// 				  		planid:state.queryParams.planid,
			// 						list:itemlist
			// 				  	},
			// 				  })
			// 			  }else{
			// 				  ElMessage.error('未找到对应记录！');
			// 			  }
			//
			// 		  	})
			// 	  })
		 //   }else{
			//    router.push({
			//    	path:"/e/p/p/s",
			//    	query:{
			//    		title:'提交采购计划',
			//    		path:"/e/p/p/s",
			//    		planid:state.queryParams.planid,
			// 		list:itemlist
			//    	},
			//    })
		 //   }
	   //
   	
   }
   function freezeItem(item){
   	   Object.freeze(item.asin);
   	   Object.freeze(item.openDate);
   	   Object.freeze(item.mincycle);
   	   Object.freeze(item.needpurchase);
   	   Object.freeze(item.asin);
   	   Object.freeze(item.shopid);
   	   Object.freeze(item.sumweek);
   	   Object.freeze(item.url);
   	   Object.freeze(item.groupname);
   	   Object.freeze(item.groupid);
   	   Object.freeze(item.statuscolor);
   	   Object.freeze(item.salesday);
   	   Object.freeze(item.sum15);
   	   Object.freeze(item.shipday);
   	   Object.freeze(item.summonth);
   	   Object.freeze(item.country);
   	   Object.freeze(item.sumseven);
   	   Object.freeze(item.needshipfba);
   	   Object.freeze(item.cycle);    
   	   Object.freeze(item.marketname);           
   	   Object.freeze(item.msku);  
   	   Object.freeze(item.marketplaceid);  
   	   Object.freeze(item.sku);  
   	   Object.freeze(item.warehouseid);  
   	   Object.freeze(item.amazonauthid); 
   	   Object.freeze(item.afn_reserved_future_supply); 
   	   Object.freeze(item.afn_inbound_shipped_quantity); 
   	   Object.freeze(item.afn_reserved_quantity); 
   	   Object.freeze(item.afn_researching_quantity); 
   	   Object.freeze(item.afn_fulfillable_quantity); 
   	   Object.freeze(item.afn_unsellable_quantity); 
   }
   function loadDetail(row){
	            if(!row.rowstatue){
					row.rowstatue={};
				}
			 	row.rowstatue.loading=true;
				var subrow=[];
				 row.rowstatue.showeu=false;
				 row.expendEuData=null;
			 	 var param={"groupid":"",
				            "warehouseid":"",
							"msku":row.sku,
							"plantype":"purchase",
							"marketplaceids":state.queryParams.marketplaceids,
							"plansimple":state.queryParams.plansimple,
							"iseu":false,
							"amount":row.amount};
				 planApi.getExpandCountryData(param).then(res=>{ 
					 row.rowstatue.loading=false;
					 if(res.data){
					   handleDetail(row,res.data);
					}
				 })
			 }
			 
   function handleExpandChange(row,expandedRows){
   		 expandedRows.forEach(item=>{
   			 state.expendRows.push(item.id);
   		 });
   		if(expandedRows.length==0){
   			state.closeloading=false;
   		}
   		if(state.expendRows.includes(row.id)){
   			if(row.expendData==null||row.expendData.length==0){
   			    loadDetail(row);
   		     }
   		}
   		
   }

  function handleWebSocketMessage(data) {
    if (data && data.msgType === 'executeStatus') {
      console.log(data)
      const record = state.tableData.records.find(item=> item.orderNo === data.content.orderNo);
      if (record) {
        record.executeStatus = data.content.executeStatus;
        record.errorInfo = data.content.msg || '';
        record.adminErrorInfo = data.content.adminMsg || '';
      }
    }
  }
   onMounted(()=>{
     ws.value = useWebSocketStore();
     ws.value.connect();
     getWarehouseList();
     getPurchaser();
     ws.value.onMessage(handleWebSocketMessage);
	   // loadTransTypeAllList();
     handleQuery(state.queryParams);
     getContainerType()
     getCurrencyDic()
     userLineRelation()
     initDeptUserList({"deptType":"OPERATION_DEPT"})
   })
   onUnmounted(()=>{
     if (ws.value) {
       ws.value.disconnect();
     }
   })
   /* 编辑公告 */
   function editRemarks(row){
	   remarksRef.value.show(row.id);
   }
   function getZeroValue(value){
   	if(value){
   		return value;
   	}else{
   		return 0;
   	}
   }
   
   function handleShowWareHouse(e,row){
	   state.editRow = row
	   state.editRow.warehouseVisable = true
	   const evt = e || window.e || window.event;
	   warehouseSelectRef.value = evt.currentTarget
   }
   function handleProductShowHide(e,row){
	   state.editRow = row
	   const evt = e || window.e || window.event;
	   productShowHideRef.value = evt.currentTarget
   }
</script>

<style scoped>


  ::v-deep(.el-collapse-item__arrow){
    padding-left: 0; /* 根据需要调整 */
    padding-right: 0;
  }

  ::v-deep(.el-collapse-item__arrow){
    display: none; /* 隐藏箭头图标 */
  }
  ::v-deep(.el-collapse-icon-position-right .el-collapse-item__header){
    padding-right: 0;
  }
  .zone-expand-arrow{
    cursor: pointer;
    color: #606266;
    font-size: 14px;
    transition: transform 0.2s ease;
    flex-shrink: 0;
  }
  .zone-expand-arrow.is-expanded{
    transform: rotate(0deg);
  }
  .zone-expand-arrow:not(.is-expanded){
    transform: rotate(-90deg);
  }

.hide{
		display:none;
	}
	.expend-bor{
		border-top:2px solid var(--el-color-info-light-9);
		border-bottom:2px solid var(--el-color-info-light-9);
	}
	.purchase-plan-amz  .el-table__expanded-cell{
		padding:0px;
	}
	.purchase-plan-amz  .el-table__expanded-cell .el-table__cell{
		background-color:var(--el-fill-color-lighter);
	}
	.purchase-plan-amz .el-table__expanded-cell .table-edit-flex{
		text-align:center;
		display: block;
	}
	.purchase-plan-amz  .el-table__expanded-cell .el-table__inner-wrapper::before{background-color:var(--el-fill-color-lighter)}
	.purchase-plan-amz .m-b-8{
		margin-bottom:8px;
	}
	.purchase-plan-amz .font-12{
		font-size:12px;
	}
	.r_active{
		background-color: var(--el-dropdown-menuItem-hover-fill);
	    color: var(--el-dropdown-menuItem-hover-color);
		}
	.purchase-plan-amz{
		padding-left:16px;
		padding-right:16px;
	}
	.flex-center-bew{
		display: flex;
		align-items: center;
	}
	.flex-center-bew .el-link{
		margin-right:8px;
	}
	.border-line li{
		line-height:40px;
     }
	 .opt-td-div span{
		 padding-left:4px;
		 padding-right:4px;
		 margin-right:4px;
		 margin-left:4px;
	 }
	 .selectedtr td:nth-child(n+1){
		  background-color: #fff3ec;
	 }
	 .selectedtr td:first-child{
		  background-image: url('@/assets/image/pages/puchaseplan/shipment_plan_checked.png');
	      background-color: #fff3ec;
		  background-repeat: no-repeat;
		  background-size: 42px 42px;
	 }
	 .dark .selectedtr td:nth-child(n+1){
	 		  background-color: #302d2c;
	 }
	 .dark .selectedtr td:first-child{
	 		  background-image: url('@/assets/image/pages/puchaseplan/shipment_plan_checked.png');
	      background-color: #302d2c;
	 		  background-repeat: no-repeat;
	 		  background-size: 42px 42px;
	 }
     .local-price{
		     font-size: 14px;
		     font-weight: 600;
		     color: #f5a20c;
	 }
	 .waring-bg{background-color: var(--el-color-primary-light-9)!important;}
	 .m-b-p-16{
		 padding-bottom:16px;
	 }
	.font-sku{
		font-weight: 700!important;
		font-size: 16px;
	}
	.font-name{
		color: #666;
	}
	.font-gray{
		color: #999;
	}
  .specific-collapse-item :deep(.el-collapse-item__header) {
    height: auto !important;
    overflow: visible !important;
    line-height: normal !important;
  }
  .specific-collapse-item :deep(.el-collapse-item__content) {
    padding: 0 !important;
  }
</style>