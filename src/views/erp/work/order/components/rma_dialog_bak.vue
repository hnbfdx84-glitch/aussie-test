<template>
  <el-dialog
      title="RMA管理"
      v-model="dialogVisible"
      width="80%"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      @close="handleClose"
  >
    <el-form :model="rmaForm" :rules="dynamicRules" ref="rmaFormRef" class="rma-work-order-form">
      <!-- 基本信息区域 -->
      <el-card class="form-section-card">
        <template #header>
          <div class="section-header">
            <el-icon>
              <Document/>
            </el-icon>
            <span>订单信息</span>
          </div>
        </template>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="订单号">
              <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
              <el-input v-model="rowData.orderId" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="平台SKU">
              <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
              <el-input v-model="rowData.sku" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="仓库SKU" prop="materialSkus">
              <template #label>
                <span>仓库SKU</span>
                <el-tooltip
                    content="选择出现客诉问题的SKU，可多选"
                    placement="top"
                    effect="dark"
                >
                  <el-icon style="margin-left: 4px; cursor: help;">
                    <QuestionFilled/>
                  </el-icon>
                </el-tooltip>
              </template>
              <el-select v-model="rmaForm.materialSkus" multiple placeholder="请选择仓库SKU"
                         @change="handleMaterialSkuChange"
                         style="width: 100%">
                <el-option
                    v-for="item in skuOptions"
                    :key="item"
                    :label="item"
                    :value="item"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="BuyerID" prop="thirdBuyerId">
              <template #label>
                <span>BuyerID</span>
                <el-tooltip
                    content="eBay平台填eBay ID，其他平台填买家名称"
                    placement="top"
                    effect="dark"
                >
                  <el-icon style="margin-left: 4px; cursor: help;">
                    <QuestionFilled/>
                  </el-icon>
                </el-tooltip>
              </template>
              <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
              <el-input v-model="rmaForm.thirdBuyerId" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="归属" prop="buyerId">
              <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
              <el-input v-model="rowData.buyerId" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>
          <el-col :span="8" v-if="false">
            <el-form-item label="平台">
              <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
              <el-input v-model="rowData.platform" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="国家">
              <template #label>
                <span>国家</span>
                <el-tooltip
                    content="发货SKU所属国家, 如仓库发货SKU开头是U-，则为英国"
                    placement="top"
                    effect="dark"
                >
                  <el-icon style="margin-left: 4px; cursor: help;">
                    <QuestionFilled/>
                  </el-icon>
                </el-tooltip>
              </template>
              <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
              <el-input v-model="rmaForm.country" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="产品线">
              <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
              <el-input v-model="procurementOptions.lineName" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="采购负责人">
              <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
              <el-input v-model="procurementOptions.ownerName" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="采购主管">
              <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
              <el-input v-model="procurementOptions.deptManagerName" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="运营负责人">
              <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
              <el-input v-model="procurementOptions.operatorName" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>

        </el-row>
      </el-card>

      <el-card class="form-section-card">
        <template #header>
          <div class="section-header">
            <el-icon>
              <Edit/>
            </el-icon>
            <span>RMA明细</span>
          </div>
        </template>
        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item label="处理方式" prop="handleType">
              <template #label>
                <span>处理方式</span>
                <el-tooltip
                    content="审核Return未确定处理方式请选“其他”"
                    placement="top"
                    effect="dark"
                >
                  <el-icon style="margin-left: 4px; cursor: help;">
                    <QuestionFilled/>
                  </el-icon>
                </el-tooltip>
              </template>
              <el-select v-model="rmaForm.handleType" placeholder="请选择处理方式" style="width: 100%">
                <el-option v-for="item in handleTypes" :key="item.value" :label="item.label" :value="item.value"/>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="投诉类型（一级）" prop="complaintType">
              <el-select v-model="rmaForm.complaintType" placeholder="请选择投诉类型（一级）" style="width: 100%"
                         clearable filterable allow-create>
                <el-option
                    v-for="(item, index) in complaintLevel1Options"
                    :key="item + index"
                    :label="item"
                    :value="item"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item v-if="true"
                          label="投诉类型（二级）" prop="problemType">
              <template #label>
                <span>投诉类型（二级）</span>
                <el-tooltip
                    content="多个部件有问题时，只勾选问题最严重的"
                    placement="top"
                    effect="dark"
                >
                  <el-icon style="margin-left: 4px; cursor: help;">
                    <QuestionFilled/>
                  </el-icon>
                </el-tooltip>
              </template>
              <el-select v-model="rmaForm.problemType" placeholder="请选择投诉类型（二级）" style="width: 100%" clearable
                         filterable allow-create>
                <el-option
                    v-for="(item, index) in complaintLevel2Options[rmaForm.complaintType]"
                    :key="item + index"
                    :label="item"
                    :value="item"
                />
              </el-select>
            </el-form-item>
            <el-form-item v-else label="投诉类型（二级）" prop="problemTypes">
              <el-select v-model="rmaForm.problemTypes" placeholder="请选择投诉类型（二级）"
                         multiple style="width: 100%" clearable filterable allow-create>
                <el-option
                    v-for="item in complaintLevel2Options[rmaForm.complaintType]"
                    :key="item"
                    :label="item"
                    :value="item"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="仓库" prop="warehouse">
              <template #label>
                <span>仓库</span>
                <el-tooltip
                    content="非必填，问题SKU的发货仓库"
                    placement="top"
                    effect="dark"
                >
                  <el-icon style="margin-left: 4px; cursor: help;">
                    <QuestionFilled/>
                  </el-icon>
                </el-tooltip>
              </template>
              <el-select v-model="rmaForm.warehouse" placeholder="请选择仓库" filterable allow-create
                         style="width: 100%;">
                <el-option v-for="item in warehouseOptions" :key="item" :label="item" :value="item"/>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-row :gutter="20">
              <el-col :span="18">
                <el-form-item label="问题描述" prop="problemDesc">
                  <el-input
                      v-model="rmaForm.problemDesc"
                      type="textarea"
                      :autosize="{ minRows: 4, maxRows: 6 }"
                      placeholder="按“问题概述+待提供方案”的结构填写（右边有示例模板）。
  1、 一两句话概括主要问题或主要投诉点 + 要提供的解决方案 + 附件位置（在NAS的视频要注明）；
  2、 在中性邮箱沟通，需要填写客户邮箱地址；
  3、 下单时间超过半年的订单，在问题描述时写上：下单时间：xx年xx月下单。"
                      maxlength="500"
                      show-word-limit
                  />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="示例模板">
                  <div v-if="templateUrls && templateUrls.length" class="attachments-scroll">
                    <div
                        v-for="(url, idx) in templateUrls"
                        :key="url"
                        class="preview-thumb"
                        style="position: relative; display: inline-block; margin-right: 8px; width: 45%;"
                    >
                      <el-image
                          :src="url"
                          :preview-src-list="templateUrls"
                          :initial-index="idx"
                          fit="cover"
                          style="width:100%;height:50px;border-radius:4px;cursor:pointer;border:1px solid #000;"
                      />
                    </div>
                  </div>
                </el-form-item>
              </el-col>
            </el-row>
          </el-col>
          <el-col :span="6">
            <el-form-item label="问题产品数量" prop="problemQty">
              <template #label>
                <span>问题产品数量</span>
                <el-tooltip
                    content="单箱的产品SKU数量，或多箱产品的combo SKU数量"
                    placement="top"
                    effect="dark"
                >
                  <el-icon style="margin-left: 4px; cursor: help;">
                    <QuestionFilled/>
                  </el-icon>
                </el-tooltip>
              </template>
              <el-input-number
                  v-model="rmaForm.problemQty"
                  placeholder="问题产品数量"
                  :min="1"
                  :step="1"
                  controls-position="right"
                  style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6" v-if="rmaForm.problemType === '购买配件'">
            <el-form-item label="收款金额" prop="takingAmount">
              <el-input-number
                  v-model="rmaForm.takingAmount"
                  placeholder="请输入收款金额"
                  :min="0"
                  :precision="2"
                  :controls="false"
                  controls-position="right"
                  style="width: 100%"
                  @blur="handleApprove"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6" v-if="rmaForm.problemType === '购买配件'">
            <el-form-item label="收款来源" prop="takingSource">
              <template #label>
                <span>收款来源</span>
                <el-tooltip
                    content="可填写Paypal转账、银行卡转账或平台订单号等信息"
                    placement="top"
                    effect="dark"
                >
                  <el-icon style="margin-left: 4px; cursor: help;">
                    <QuestionFilled/>
                  </el-icon>
                </el-tooltip>
              </template>
              <el-input
                  v-model="rmaForm.takingSource" placeholder="请输入收款来源"
                  style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6" v-if="rmaForm.problemType === '购买配件'">
            <el-form-item label="收款日期" prop="takingDate">
              <el-date-picker
                  v-model="rmaForm.takingDate"
                  type="datetime"
                  placeholder="请选择收款日期" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss"
                  style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="是否需要索赔" prop="claim">
              <el-checkbox v-model="rmaForm.claimStatus" @change="handleClaimStatusChange"/>
            </el-form-item>
          </el-col>
          <el-col :span="3" v-if="rowData.platform === 'AMAZON'">
            <el-form-item label="A-Z索赔" prop="azClaim">
              <el-checkbox v-model="azClaimStatus" @change="handleAZClaimStatusChange"/>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Safety Issue" prop="safeProblem">
              <template #label>
                <span>Safety Issue</span>
                <el-tooltip
                    content="优先处理跳闸/爆炸/摔倒/割伤等，会引起平台下架产品/客人投诉到消费者协会/或者被索赔大额赔偿的问题单"
                    placement="top"
                    effect="dark"
                >
                  <el-icon style="margin-left: 4px; cursor: help;">
                    <QuestionFilled/>
                  </el-icon>
                </el-tooltip>
              </template>
              <el-checkbox v-model="rmaForm.isSafeProblem" @change="handleSafeProblemStatusChange"/>
            </el-form-item>
          </el-col>
          <el-col :span="6" v-if="showTaskNo">
            <el-form-item label="Task No." prop="taskNo">
              <template #label>
                <span>Task No.</span>
                <el-tooltip
                    content="如客人无提供批次号信息，请填写'暂无'。"
                    placement="top"
                    effect="dark"
                >
                  <el-icon style="margin-left: 4px; cursor: help;">
                    <QuestionFilled/>
                  </el-icon>
                </el-tooltip>
              </template>
              <el-input
                  v-model="rmaForm.taskNo"
                  placeholder="请输入批次号，无请填写 暂无"
                  @blur="rmaForm.taskNo = String(rmaForm.taskNo ?? '').trim()"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6" v-if="rmaForm.handleType === '1' || rmaForm.handleType === '5'
            || rmaForm.handleType === '2' || rmaForm.handleType === '6'">
            <div style="display: flex; gap: 20px;">
              <el-form-item label="退款金额" prop="refundAmount">
                <el-input-number
                    v-model="rmaForm.refundAmount"
                    placeholder="请输入退款金额"
                    :min="0"
                    :precision="2"
                    :controls="false"
                    controls-position="right"
                    @blur="handleApprove"
                    style="width: 100%"
                />
              </el-form-item>
              <el-form-item prop="currency">
                <el-select v-model="rmaForm.currency" filterable placeholder="币种" style="width: 40%">
                  <el-option label="AUD" value="AUD"/>
                  <el-option label="CNY" value="CNY"/>
                  <el-option label="EUR" value="EUR"/>
                  <el-option label="GBP" value="GBP"/>
                  <el-option label="PLN" value="PLN"/>
                  <el-option label="SEK" value="SEK"/>
                  <el-option label="USD" value="USD"/>
                </el-select>
              </el-form-item>
            </div>
          </el-col>
          <el-col :span="6" v-if="rmaForm.handleType === '3'">
            <el-form-item label="重发仓库SKU" prop="resendMaterialSkus">
              <el-select v-model="rmaForm.resendMaterialSkus"
                         multiple collapse-tags collapse-tags-tooltip
                         :max-collapse-tags="1" placeholder="请选择或输入重发仓库SKU" filterable allow-create
                         style="width: 100%" @change="handleResendMaterialSkusChange">
                <el-option
                    v-for="item in resendOrderOptions"
                    :key="item"
                    :label="item"
                    :value="item"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="上传附件" prop="attachments">
              <el-upload
                  action="#"
                  :auto-upload="false"
                  :on-change="handleAttachmentChange"
                  :on-remove="handleAttachmentRemove"
                  :file-list="rmaForm.attachments"
                  :limit="10"
                  list-type="picture-card"
                  :on-preview="previewAttachment"
                  drag
                  multiple
              >
                <el-icon class="el-icon--upload">
                  <upload-filled/>
                </el-icon>
                <div class="el-upload__text">
                  点击上传或拖拽文件到此处
                </div>
                <div class="el-upload__tip">
                  支持图片格式：JPG、PNG、GIF；文件大小：不超过10MB
                  <br>支持视频格式：MP4、AVI、MOV；文件大小：不超过30MB
                  <br>最多上传10个文件
                </div>
              </el-upload>
            </el-form-item>
          </el-col>
        </el-row>
      </el-card>

      <el-card v-if="rmaForm.claimStatus" class="form-section-card">
        <template #header>
          <div class="section-header">
            <el-icon>
              <Edit/>
            </el-icon>
            <span>仓库索赔</span>
          </div>
        </template>
        <claim-info ref="claimInfoRef" :country="rowData.country" :order-id-prop="rowData.orderId"/>
      </el-card>

      <el-card v-if="azClaimStatus" class="form-section-card">
        <template #header>
          <div class="section-header">
            <el-icon>
              <Edit/>
            </el-icon>
            <span>A-Z仓库索赔</span>
          </div>
        </template>
        <az-claim-info ref="azClaimInfoRef" :order-id-prop="rowData.orderId"
                       @change-claim-status="changeAZClaimStatus"/>
      </el-card>

      <el-card v-if="rmaForm.handleType === '4' || rmaForm.handleType === '7'" class="form-section-card">
        <template #header>
          <div class="section-header">
            <el-icon>
              <Location/>
            </el-icon>
            <span v-if="rmaForm.handleType === '4'">补发配件</span>
            <span v-else>购买配件</span>
          </div>
        </template>
        <el-row :gutter="20">
          <el-col :span="24">
            <Accessories ref="accessoriesRef" :country="rmaForm.country"
                         :is-edit="false" :acc-list="accessoriesList" :is-purchase="rmaForm.handleType === '7'"
                         @handleApprove="handleApprove"/>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="地址" prop="address">
              <el-input v-model="rmaForm.address" placeholder="请输入地址 " style="width: 100%"/>
            </el-form-item>
          </el-col>
        </el-row>
      </el-card>

      <el-card class="form-section-card">
        <template #header>
          <div class="section-header">
            <el-icon>
              <Warning/>
            </el-icon>
            <span>其他信息</span>
          </div>
        </template>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="重发单号；退件/补发等跟踪号" prop="shippingNum">
              <template #label>
                <span>重发单号；退件/补发等跟踪号</span>
                <el-tooltip
                    content="如涉及包裏送达才能安排退款等情况，请填写包裹跟踪号；如涉及需要客人退货(含RTS)，或审核平台return等情况，请埴写退件跟踪号。"
                    placement="top"
                    effect="dark"
                >
                  <el-icon style="margin-left: 4px; cursor: help;">
                    <QuestionFilled/>
                  </el-icon>
                </el-tooltip>
              </template>
              <ShippingInfo ref="shippingInfoRef" style="padding-right: 20px"/>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注" prop="reason">
              <el-input
                  v-model="rmaForm.reason"
                  type="textarea"
                  :autosize="{ minRows: 3, maxRows: 6 }"
                  placeholder="请输入备注（最多500字）"
                  maxlength="500"
                  show-word-limit
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-card>

      <el-card class="form-section-card">
        <template #header>
          <div class="section-header">
            <el-icon>
              <Edit/>
            </el-icon>
            <span>工单处理</span>
          </div>
        </template>
        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item label="工单状态" prop="statusOptions">
              <template #label>
                <span>工单状态</span>
                <el-tooltip
                    content="已完结的工单需手动更改状态为“已完成”"
                    placement="top"
                    effect="dark"
                >
                  <el-icon style="margin-left: 4px; cursor: help;">
                    <QuestionFilled/>
                  </el-icon>
                </el-tooltip>
              </template>
              <el-select v-model="rmaForm.status" placeholder="请选择工单状态" style="width: 100%">
                <el-option
                    v-for="item in statusOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="工单优先级" prop="priorityOptions">
              <template #label>
                <span>工单优先级</span>
                <el-tooltip
                    content="紧急退款可改为“高”"
                    placement="top"
                    effect="dark"
                >
                  <el-icon style="margin-left: 4px; cursor: help;">
                    <QuestionFilled/>
                  </el-icon>
                </el-tooltip>
              </template>
              <el-select v-model="rmaForm.priority" placeholder="工单优先级" style="width: 100%">
                <el-option
                    v-for="item in priorityOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="处理人" prop="handlerId">
              <el-select
                  v-model="rmaForm.handlerId" placeholder="请选择处理人"
                  style="width: 100%;" filterable>
                <el-option v-for="item in serviceUserOptions" :key="item.id" :label="item.account" :value="item.id"/>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="是否需要审核" prop="approveUserId">
              <el-radio-group v-model="rmaForm.approveStatus" @change="handleApproveStatusChange">
                <el-radio :label="0">否</el-radio>
                <el-radio :label="1">是</el-radio>
              </el-radio-group>
              <el-select v-if="rmaForm.approveStatus === 1" v-model="rmaForm.approveUserId" placeholder="请选择审核人"
                         style="width: 60%; margin-left: 10px;" filterable
                         clearable>
                <el-option v-for="item in approveUserOptions" :key="item.id" :label="item.account" :value="item.id"/>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-card>

    </el-form>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button
            type="primary"
            @click="addNewWorkOrder"
            :loading="loading"
        >
          保存
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import {
  addWorkOrder,
  getCM,
  getHandleType, getLineInfo,
  getWarehouse,
  getApproveRules, getServiceUser, getWarehouseSkuList, getResendOrders, getOrderInfo,
  getSafetyIssueLines,
} from '@/api/amazon/order/workOrder.js';
import {listComplaint} from '@/api/sys/admin/complaint.js';
import Accessories from "@/views/erp/work/order/components/accessories.vue";
import {Document, Location, Plus, Warning, Edit, QuestionFilled, UploadFilled} from "@element-plus/icons-vue";
import {ElMessage, ElMessageBox} from "element-plus";
import {computed, inject, h, nextTick, reactive, ref, toRefs, watch} from "vue";
import {useUploadCompress} from '@/hooks/useUploadCompress';
import ClaimInfo from "@/views/erp/work/order/components/claimInfo.vue";
import {getNotRelatedList} from "@/api/amazon/order/claimRecord";
import {storage} from "@/utils/storage";
import {getAZNotRelatedList} from "@/api/amazon/order/azClaimRecord.js";
import AzClaimInfo from "@/views/erp/work/claim/components/azClaimInfo.vue";
import {formatDay} from "@/utils/formatDates.js";
import ShippingInfo from "@/views/erp/work/order/components/shippingInfo.vue";

const {handleUploadChange, handleRemove} = useUploadCompress({
  imageQuality: 0.75
});

const emitter = inject('emitter');

const state = reactive({
  dialogVisible: false,
  rowData: {},
  handleTypes: [],
  // 投诉类型数据
  complaintLevel1Options: [],
  complaintLevel2Options: {},
  procurementOptions: {
    ownerName: '',
    deptManagerName: '',
    operatorName: '',
    lineName: '',
    productLineId: '',
    importCountry: '',
    materialSku: '',
  },
  skuOptions: [],
  statusOptions: [],
  priorityOptions: [
    {"label": "高", "value": "1"},
    {"label": "中", "value": "2"},
    {"label": "低", "value": "3"},
  ],
  loading: false,
  warehouseOptions: [],
  rmaForm: {
    handleType: "",
    // 投诉相关字段
    complaintType: '',
    problemType: null,
    problemTypes: [],
    problemDesc: '',
    attachments: [],
    // 退款处理字段
    refundAmount: null,
    reShipmentAmount: null,
    sku: '',
    country: '',
    buyer: '',
    phone: '',
    state: '',
    city: '',
    address: '',
    zipCode: '',
    reason: '',
    accessoriesSku: '',
    accessoriesWarehouse: '',
    accessoriesStatus: '',
    accessoriesSource: '',
    priority: '2',
    shippingNum: '',
    materialSkus: [],
    status: '0',
    problemQty: null,
    platform: '',
    warehouse: '',
    thirdBuyerId: '',
    approveUserId: '',
    approveStatus: 0,
    claimStatus: false,
    isSafeProblem: false,
    taskNo: '',
    handlerId: '',
    takingAmount: null,
    takingSource: '',
    takingDate: '',
    resendMaterialSkus: [],
    currency: '',
    buyerId: '',
  },
  approveUserOptions: [],
  serviceUserOptions: [],
  approveRules: {},
  accessoriesList: [],
  resendOrderOptions: [],
  currency: '',
  orderInfoList: [],
  azClaimStatus: false,
  safetyIssueLines: [],
  templateUrls: ["https://aussie-resource.oss-cn-hongkong.aliyuncs.com/image/template/001.png",
    "https://aussie-resource.oss-cn-hongkong.aliyuncs.com/image/template/002.png",
    "https://aussie-resource.oss-cn-hongkong.aliyuncs.com/image/template/003.png",
    "https://aussie-resource.oss-cn-hongkong.aliyuncs.com/image/template/004.png"],
})
const {
  dialogVisible, rowData, handleTypes, rmaForm, complaintLevel1Options, procurementOptions,
  complaintLevel2Options, skuOptions, statusOptions, priorityOptions, loading,
  warehouseOptions, approveUserOptions, accessoriesList, serviceUserOptions, resendOrderOptions, azClaimStatus, templateUrls,
  safetyIssueLines,
} = toRefs(state);

const showTaskNo = computed(() => {
  return !!rmaForm.value.isSafeProblem
      && Array.isArray(safetyIssueLines.value)
      && safetyIssueLines.value.includes(procurementOptions.value.lineName || '');
});

watch(showTaskNo, (visible) => {
  if (!visible) {
    rmaForm.value.taskNo = '';
  }
});
const emit = defineEmits(['close']);

const rmaFormRef = ref(null);
const accessoriesRef = ref(null);
const claimInfoRef = ref(null);
const azClaimInfoRef = ref();
const shippingInfoRef = ref();

const baseRules = {
  handleType: [
    {required: true, message: '请选择处理类型', trigger: 'change'}
  ],
  complaintType: [
    {required: true, message: '请选择投诉类型（一级）', trigger: 'change'}
  ],
  problemType: [
    {required: true, message: '请选择投诉类型（二级）', trigger: 'change'}
  ],
  problemDesc: [
    {required: true, message: '请输入问题描述', trigger: 'blur'}
  ],
  problemQty: [
    {required: true, message: '请输入问题件数量', trigger: 'blur'}
  ],
  materialSkus: [
    {required: true, message: '请选择仓库SKU', trigger: 'change'}
  ],
  buyerId: [
    {required: true, message: '请选择归属', trigger: 'change'}
  ],
  thirdBuyerId: [
    {required: true, message: '请填写BuyerID', trigger: 'change'}
  ],
};

const dynamicRules = computed(() => {
  // 清除表单验证错误信息
  nextTick(() => {
    if (rmaFormRef.value) {
      rmaFormRef.value.clearValidate();
    }
  });
  const type = rmaForm.value.handleType;
  const approveStatus = state.rmaForm.approveStatus;
  const problemType = rmaForm.value.problemType;
  const isSafeProblem = rmaForm.value.isSafeProblem;
  const lineName = procurementOptions.value.lineName || '';
  let extra = {};
  let approve = {};
  let problem = {};
  let safeProblem = {};
  if (approveStatus === 1) {
    approve = {
      approveUserId: [
        {required: true, message: '请选择审核人', trigger: 'change'}
      ],
    };
  }

  if (problemType === '购买配件') {
    problem = {
      takingAmount: [
        {required: true, message: '请输入收款金额', trigger: 'blur'}
      ],
      takingSource: [
        {required: true, message: '请输入收款来源', trigger: 'blur'}
      ],
      takingDate: [
        {required: true, message: '请选择收款日期', trigger: 'change'}
      ],
    }
  }

  if (type === '1' || type === '5' || type === '2' || type === '6') {
    extra = {
      refundAmount: [
        {required: true, message: '请输入退款金额', trigger: 'blur'}
      ],
      currency: [
        {required: true, message: '请选择币种', trigger: 'change'}
      ],
    };
  } else if (type === '3') {
    extra = {
      reShipmentAmount: [
        {required: false, message: '请输入重发费用', trigger: 'blur'}
      ],
      resendMaterialSkus: [
        {required: true, message: '请选择重发仓库SKU', trigger: 'blur'}
      ],
    };
  } else if (type === '4') {
    extra = {
      accessoriesStatus: [
        {required: true, message: '请选择配件SKU发货状态', trigger: 'change'},
      ],
    };
  }
  if (isSafeProblem && safetyIssueLines.value.includes(lineName)) {
    safeProblem = {
      taskNo: [
        {
          validator: (_rule, value, callback) => {
            if (!String(value ?? '').trim()) {
              callback(new Error('请输入批次号'));
            } else {
              callback();
            }
          },
          trigger: 'blur',
        },
      ],
    };
  }
  return {...baseRules, ...approve, ...extra, ...problem, ...safeProblem};
});

watch(dialogVisible, (newValue) => {
  if (newValue) {
    fetchHandleType();
    fetchStatusType();
    fetchOrderItem();
    fetchWarehouseOptions();
    fetchCM();
    fetchServiceUsers();
    fetchApproveRules();
    fetchSafetyIssueLines();
    rmaForm.value.thirdBuyerId = state.rowData.thirdBuyerId ? state.rowData.thirdBuyerId : state.rowData.name;
    rmaForm.value.buyerId = state.rowData.buyerId
    rmaForm.value.currency = state.rowData.currency
    state.rowData.sku = state.rowData.orderItemSkuList[0].platformSku
    state.currency = state.rowData.currency
  }
})

// 监听处理方式变化
watch(() => rmaForm.value.handleType, (newValue) => {
  state.rmaForm.approveStatus = 0;
  // 切换处理方式时清除校验
  rmaFormRef.value && rmaFormRef.value.clearValidate();
  rmaForm.value.refundAmount = null;
  rmaForm.value.currency = ''
  if (newValue === '5' || newValue === '6') {
    ElMessage.warning("该处理方式可能需要选择所有仓库SKU")
    rmaForm.value.refundAmount = state.orderInfoList.reduce((acc, cur) => acc + cur.orderItemAmount, 0);
  }

  if (newValue === '1' || newValue === '2' || newValue === '5' || newValue === '6') {
    rmaForm.value.currency = state.currency
  }

  if (newValue === '4' || newValue === '7') {
    const name = rowData.value.name ? rowData.value.name + " " : "";
    const phone = rowData.value.phone ? "(" + rowData.value.phone + ") " : "";
    const province = rowData.value.province ? rowData.value.province + " " : "";
    const city = rowData.value.city ? rowData.value.city + " " : "";
    const street1 = rowData.value.street1 ? rowData.value.street1 + " " : "";
    const street2 = rowData.value.street2 ? rowData.value.street2 + " " : "";
    const houseNumber = rowData.value.houseNumber ? rowData.value.houseNumber + " " : "";
    const zipcode = rowData.value.zipcode ? rowData.value.zipcode : "";
    rmaForm.value.address = `${name}${phone}${street1}${street2}${houseNumber}${city}${province}${zipcode}`;
  }

  if (newValue === '1' || newValue === '3' || newValue === '5' || newValue === '6') {
    handleApprove()
  }

  if (newValue === '4' || newValue === '7') {
    if (accessoriesRef.value) {
      accessoriesRef.value.state.country = state.rmaForm.country;
    } else {
      // 如果组件尚未渲染，使用 nextTick 等待渲染完成后再设置
      nextTick(() => {
        if (accessoriesRef.value) {
          accessoriesRef.value.state.country = state.rmaForm.country;
        } else {
          console.warn('Accessories组件未渲染，无法设置国家信息');
        }
      });
    }
  }

  if (newValue === '3') {
    if (state.resendOrderOptions.length === 1) {
      state.rmaForm.resendMaterialSkus = [...state.resendOrderOptions];
    }
  }

}, {deep: true})

// 监听一级投诉类型变化，清空二级选择
watch(() => rmaForm.value.complaintType, (newValue) => {
  rmaForm.value.problemType = null;
  rmaForm.value.problemTypes = [];
});

const handleClose = () => {
  state.loading = false;
  dialogVisible.value = false;
  procurementOptions.value = {
    ownerName: '',
    deptManagerName: '',
    operatorName: '',
    lineName: '',
    productLineId: '',
    importCountry: '',
    materialSku: '',
  };
  rmaForm.value = {
    handleType: "",
    refundAmount: null,
    reShipmentAmount: null,
    sku: '',
    country: '',
    buyer: '',
    phone: '',
    state: '',
    city: '',
    address: '',
    zipCode: '',
    reason: '',
    accessoriesSku: '',
    accessoriesWarehouse: '',
    accessoriesStatus: '',
    accessoriesSource: '',
    priority: '2',
    complaintType: '',
    problemType: null,
    problemTypes: [],
    problemDesc: '',
    attachments: [],
    shippingNum: '',
    materialSkus: [],
    status: '0',
    problemQty: null,
    platform: '',
    warehouse: '',
    thirdBuyerId: '',
    approveUserId: '',
    approveStatus: 0,
    claimStatus: false,
    isSafeProblem: false,
    taskNo: '',
    takingAmount: null,
    takingSource: '',
    takingDate: '',
    resendMaterialSkus: [],
    currency: '',
  };
  state.accessoriesList = []
  state.skuOptions = []
  state.statusOptions = []
  state.handleTypes = []
  state.approveUserOptions = []
  state.serviceUserOptions = []
  state.resendOrderOptions = []
  state.safetyIssueLines = []
  shippingInfoRef.value.resetShippingInfoList()
  emit('close');
};

async function fetchSafetyIssueLines() {
  state.safetyIssueLines = [];
  try {
    const res = await getSafetyIssueLines();
    state.safetyIssueLines = Array.isArray(res?.data) ? res.data : [];
  } catch {
    state.safetyIssueLines = [];
  }
}

async function fetchHandleType() {
  state.handleTypes = []
  getHandleType("rma_handle_type").then(res => {
    Object.assign(state.handleTypes, res.data)
  })
}

async function fetchStatusType() {
  state.statusOptions = []
  getHandleType("rma_work_order_status").then(res => {
    Object.assign(state.statusOptions, res.data);
  })
}

async function fetchOrderItem() {
  state.skuOptions = []
  state.resendOrderOptions = []
  if (rowData.value.orderId) {
    getOrderInfo(rowData.value.orderId, 2).then(res => {
      if (res.data && res.data.length > 0) {
        state.orderInfoList = res.data;
        let skuSet = new
        Set(res.data.filter(item => item.platformSku === rowData.value.sku && item.materialSku).map(item =>
            item.materialSku));
        if (skuSet.size === 0) {
          getWarehouseSkuList(rowData.value.sku).then(res => {
            skuSet = new Set(res.data);
            handleSkuOptions(skuSet)
          })
        } else {
          handleSkuOptions(skuSet)
        }
        const diffDate = Number(res.data[0].diffDate)
        const platform = res.data[0].platform
        if (platform === "EBAY" && diffDate > 90) {
          ElMessage.warning("订单超90天，需确认银行信息/PP账号")
        } else if (diffDate > 210) {
          ElMessage.warning("订单超7个月，请注意处理方式")
        }
      }
    })
  }
}

function handleSkuOptions(skuSet) {
  if (skuSet.size > 0) {
    Object.assign(state.skuOptions, [...skuSet]);
    Object.assign(state.resendOrderOptions, [...skuSet]);
  }
  if (skuSet.size === 1) {
    state.rmaForm.materialSkus = [...state.skuOptions.values()];
    if (state.rmaForm.handleType === '3')
      state.rmaForm.resendMaterialSkus = [...state.resendOrderOptions.values()];
    handleMaterialSkuChange()
  }
}

async function fetchWarehouseOptions() {
  state.warehouseOptions = []
  getWarehouse(rowData.value.orderId, 2).then(res => {
    Object.assign(state.warehouseOptions, res.data);
  })
}

async function fetchResendOrders() {
  if (rowData.value.orderId && rowData.value.orderId !== '') {
    getResendOrders(rowData.value.orderId).then(res => {
      state.resendOrderOptions = res.data.map(item => item.materialSku)
      if (state.resendOrderOptions.length === 1) {
        state.rmaForm.resendMaterialSkus = [...state.resendOrderOptions];
      }
    })
  }
}

function handleMaterialSkuChange() {
  if (rmaForm.value.materialSkus && rmaForm.value.country === '') {
    const materialSku = skuOptions.value[0]
    const options = state.orderInfoList.find(item => item.materialSku === materialSku)
    if (options) {
      Object.assign(state.procurementOptions, options);
      state.rmaForm.country = options.importCountry || rowData.value.country;
    } else {
      getLineInfo(materialSku).then(res => {
        if (res.data && res.data.length > 0) {
          Object.assign(state.procurementOptions, res.data[0]);
          state.rmaForm.country = res.data[0].importCountry || rowData.value.country;
        }
      })
    }
  } else if (rmaForm.value.materialSkus.length === 0) {
    state.rmaForm.country = ''
  }
  if (state.rmaForm.materialSkus && state.rmaForm.materialSkus.length > 0) {
    fetchComplaintType()
  }
}

async function addNewWorkOrder() {
  state.loading = true;

  rmaFormRef.value.validate(async (valid) => {
    if (!valid) {
      ElMessage.error('请检查表单填写是否正确');
    } else {
      if (rmaForm.value.handleType === '4' || rmaForm.value.handleType === '7') {
        const valid = accessoriesRef.value.validateAccessoriesList()
        if (!valid) {
          state.loading = false
          return
        }
      }
      if (rmaForm.value.claimStatus && claimInfoRef.value) {
        try {
          await claimInfoRef.value.validate()
        } catch (e) {
          ElMessage.error('请检查仓库索赔信息填写是否正确');
          state.loading = false;
          return
        }
      }
      if (state.azClaimStatus && azClaimInfoRef.value) {
        try {
          await azClaimInfoRef.value.validate()
        } catch (e) {
          ElMessage.error('请检查A-Z仓库索赔信息填写是否正确');
          loading.close();
          state.saveLoading = false;
          return
        }
      }
      const params = {
        orderId: rowData.value.orderId,
        buyerId: rowData.value.buyerId,
        thirdBuyerId: rmaForm.value.thirdBuyerId,
        platform: rowData.value.platform,
        ownerName: state.procurementOptions.ownerName,
        deptManagerName: state.procurementOptions.deptManagerName,
        operatorName: state.procurementOptions.operatorName,
        lineName: state.procurementOptions.lineName,
        productLineId: state.procurementOptions.productLineId,
        materialSku: rmaForm.value.materialSkus.join(','),
        handleType: rmaForm.value.handleType,
        complaintType: rmaForm.value.complaintType,
        problemType: rmaForm.value.problemType ? rmaForm.value.problemType : rmaForm.value.problemTypes.join(','),
        problemDesc: rmaForm.value.problemDesc,
        refundAmount: rmaForm.value.refundAmount,
        reShipmentAmount: rmaForm.value.reShipmentAmount,
        sku: rowData.value.sku,
        country: rmaForm.value.country,
        buyer: rmaForm.value.buyer,
        phone: rmaForm.value.phone,
        state: rmaForm.value.state,
        city: rmaForm.value.city,
        address: rmaForm.value.address,
        zipCode: rmaForm.value.zipCode,
        reason: rmaForm.value.reason,
        priority: rmaForm.value.priority,
        shippingNum: shippingInfoRef.value.state.shippingInfoList.map(item => item.shippingNum).join(','),
        shippingNums: shippingInfoRef.value.state.shippingInfoList,
        status: rmaForm.value.status,
        problemQty: rmaForm.value.problemQty,
        warehouse: rmaForm.value.warehouse,
        handlerId: rmaForm.value.handlerId,
        takingSource: rmaForm.value.takingSource,
        takingAmount: rmaForm.value.takingAmount,
        takingDate: rmaForm.value.takingDate,
        approveUserId: rmaForm.value.approveUserId,
        approveStatus: rmaForm.value.approveStatus,
        approveAccount: approveUserOptions.value.filter(item => item.id === rmaForm.value.approveUserId)[0]?.account
            || '',
        accessoriesList: rmaForm.value.handleType === '4' || rmaForm.value.handleType === '7' ? accessoriesRef.value.state.accessoriesList.filter(i =>
            i.accessoriesSku !== '') : [],
        claimInfoList: rmaForm.value.claimStatus ? claimInfoRef.value.state.claimInfoList : [],
        azClaimInfoList: state.azClaimStatus ? azClaimInfoRef.value.state.azClaimInfoList : [],
        isSafeProblem: rmaForm.value.isSafeProblem,
        resendMaterialSku: rmaForm.value.resendMaterialSkus.join(','),
        currency: rmaForm.value.currency,
        resource: 2,
      }
      addWorkOrder(params, rmaForm.value.attachments).then(res => {
        ElMessage.success('提交成功');
        emitter.emit('refreshListPage');
        emitter.emit('refreshClaimListPage');
        handleClose();
      })
    }
  }).finally(() => {
    // state.loading = false;
  })
}

function fetchComplaintType() {
  listComplaint({"status": 1, "platformSku": rmaForm.value.materialSkus[0]}).then(res => {
    const uniqueNames = new Set();
    res.data.forEach(i => {
      uniqueNames.add(i.name)
    })
    state.complaintLevel1Options = Array.from(uniqueNames)

    state.complaintLevel2Options = res.data.reduce((acc, item) => {
      const cSet = new Set(acc[item.name] || [])
      item.children.forEach(child => cSet.add(child.name))
      acc[item.name] = Array.from(cSet)
      return acc
    }, {})
  });
}

async function fetchCM() {
  state.approveUserOptions = []
  getCM().then(res => {
    state.approveUserOptions = res.data
  })
}

function fetchServiceUsers() {
  state.serviceUserOptions = []
  getServiceUser().then(res => {
    state.serviceUserOptions = res.data
    const defaultUser = state.serviceUserOptions.find(i => i.isDefault === "1")
    if (defaultUser) {
      state.rmaForm.handlerId = defaultUser.id
    }
  })
}

function handleClaimStatusChange() {
  if (rmaForm.value.claimStatus) {
    getNotRelatedList(rowData.value.orderId).then(res => {
      if (res.data && res.data.length > 0) {
        ElMessageBox.confirm('当前订单号存在未关联的仓库索赔记录，是否关联', '提示', {
          confirmButtonText: '是',
          cancelButtonText: '否',
          type: 'warning',
        }).then(() => {
          nextTick(() => {
            if (claimInfoRef.value) {
              claimInfoRef.value.state.claimInfoList = res.data
            } else {
              console.warn('claimInfo组件未渲染，无法设置仓库索赔信息');
            }
          })
        });
      }
    })
  }
}

function handleAZClaimStatusChange() {
  if (state.azClaimStatus && rowData.value.orderId) {
    getAZNotRelatedList(rowData.value.orderId).then(res => {
      if (res.data && res.data.length > 0) {
        ElMessageBox.confirm('当前订单号存在未关联的A-Z仓库索赔记录，是否关联', '提示', {
          confirmButtonText: '是',
          cancelButtonText: '否',
          type: 'warning',
        }).then(() => {
          nextTick(() => {
            if (azClaimInfoRef.value) {
              res.data.forEach(a => {
                a.claimStatus = a.claimStatus + ""
                a.materialSkus = a.materialSku.split(',')
                a.orderDate = formatDay(a.orderDate)
                a.claimReceived = formatDay(a.claimReceived)
                a.grantedDate = formatDay(a.grantedDate)
                a.appealDeadline = formatDay(a.appealDeadline)
              })
              azClaimInfoRef.value.initWithClaimInfoList(res.data)
            } else {
              console.warn('azClaimInfo组件未渲染，无法设置A-Z仓库索赔信息');
            }
          })
        });
      }
    })
  }
}

function changeAZClaimStatus(idx, status) {
  const claimStatus = ['1', '7'] //Granted、Withdrawn
  const handleTypes = ['1', '2', '5', '6']//部分退款、退货退部分款、全额退款、退货退全款
  if (claimStatus.includes(status) && handleTypes.includes(state.rmaForm.handleType)) {
    state.rmaForm.priority = '1'
    azClaimInfoRef.value.state.azClaimInfoList[idx].priority = '高'
  }
}

function handleSafeProblemStatusChange() {
  if (state.rmaForm.isSafeProblem) {
    state.rmaForm.priority = '1'
    state.rmaForm.approveStatus = 1
    handleApproveStatusChange()
    ElMessage.error('安规问题，需要等待组长审核')
  }
}

function handleResendMaterialSkusChange() {
  state.resendOrderOptions = [...new Set([...state.rmaForm.resendMaterialSkus, ...state.resendOrderOptions])]
}

// 处理附件上传
const handleAttachmentChange = async (file) => {
  const result = await handleUploadChange(file);
  if (result) {
    rmaForm.value.attachments = [...rmaForm.value.attachments, result];
  }
};

// 处理附件删除
const handleAttachmentRemove = (file, fileList) => {
  rmaForm.value.attachments = fileList;
  handleRemove(file);
};

// 预览附件
const previewAttachment = (file) => {
  if (file.raw.type.startsWith('image/')) {
    // 图片预览
    ElMessageBox({
      title: '图片预览',
      message: h('div', {style: 'text-align: center;'}, [
        h('img', {
          src: file.url,
          style: 'max-width: 100%; max-height: 400px; object-fit: contain;'
        })
      ]),
      showCancelButton: false,
      confirmButtonText: '关闭'
    });
  } else if (file.raw.type.startsWith('video/')) {
    // 视频预览 - 使用保存的视频URL
    const videoSrc = file.videoUrl || file.url;
    ElMessageBox({
      title: '视频预览',
      message: h('div', {style: 'text-align: center;'}, [
        h('video', {
          src: videoSrc,
          controls: true,
          style: 'max-width: 100%; max-height: 400px;'
        })
      ]),
      showCancelButton: false,
      confirmButtonText: '关闭'
    });
  }
};

function handleApproveStatusChange() {
  if (state.rmaForm.approveStatus === 1) {
    state.rmaForm.approveUserId = state.approveUserOptions.find(i => i.isDefault === "1")?.id || ''
  } else {
    state.rmaForm.approveUserId = ''
  }
}

async function fetchApproveRules() {
  getApproveRules().then(res => {
    Object.assign(state.approveRules, res.data);
  })
}

function handleApprove() {
  const userInfo = storage.getItem("defaultInfo")
  if (userInfo) {
    const approveUser = state.approveUserOptions.filter(i => i.id === userInfo.id)
    if (approveUser && approveUser.length > 0)
      return
  }

  const UK = ['UK', 'GB']
  const EU = ['AT', 'BE', 'BG', 'CY', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'FR', 'GR', 'HR', 'HU', 'IE', 'IT', 'LT', 'LU', 'LV', 'MT', 'NL', 'PL', 'PT', 'RO', 'SE', 'SI', 'SK'];
  let country = state.rmaForm.country && state.rmaForm.country !== '' ? state.rmaForm.country : rowData.value.country
  country = UK.includes(country) ? 'UK' : EU.includes(country) ? 'EU' : country
  const rules = state.approveRules[country] || []
  if (rules.length > 0) {
    const rule = rules.find(i => i.type === state.rmaForm.handleType)
    if (rule) {
      if (state.rmaForm.handleType === '4') {
        const tmp = accessoriesRef.value.state.accessoriesList.filter(i => i.accessoriesSku !== '' && i.accessoriesSource ===
            rule.value.toString())
        tmp.length > 0 ? state.rmaForm.approveStatus = 1 : state.rmaForm.approveStatus = 0;
      } else if (state.rmaForm.handleType === '3') {
        rowData.value.orderAmount >= rule.value ? state.rmaForm.approveStatus = 1 : state.rmaForm.approveStatus = 0;
      } else {
        state.rmaForm[rule.col] >= rule.value ? state.rmaForm.approveStatus = 1 : state.rmaForm.approveStatus = 0;
      }

      if (state.rmaForm.approveStatus === 1) {
        ElMessage.error(rule.name + ", 需要等待组长审核")
      }
    } else {
      state.rmaForm.approveStatus = 0;
    }
  } else {
    state.rmaForm.approveStatus = 0;
  }

  if (state.rmaForm.approveStatus === 1) {
    handleApproveStatusChange()
  }
  rmaFormRef.value && rmaFormRef.value.clearValidate();
}

defineExpose({
  state
})
</script>

<style scoped>

.form-section-card {
  margin-bottom: 20px;
}

/* 订单信息卡片固定定位 */
.form-section-card:first-child {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.rma-work-order-form {
  margin-top: 20px;
  position: relative;
  z-index: 1;
}

.section-header {
  display: flex;
  align-items: center;
  font-weight: 600;
  color: #303133;
}

.section-header .el-icon {
  margin-right: 8px;
  color: #409eff;
}

.upload-tip {
  margin-left: 10px;
  color: #909399;
  font-size: 12px;
}

.upload-tip p {
  margin: 2px 0;
}

/* 自定义图片卡片模式上传组件的布局 */
:deep(.el-upload--picture-card) {
  width: auto;
  height: auto;
  min-width: 100px;
  line-height: normal;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  padding: 0 20px;
}

/* 如果需要调整已上传文件列表的布局 */
:deep(.el-upload-list--picture-card) {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
}

</style>
