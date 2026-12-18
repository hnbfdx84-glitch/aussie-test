<template>
  <div class="purchase-order-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h2 class="page-title">采购订单创建</h2>
        <div class="header-actions">
          <el-button
              class="help-btn"
              type="text"
              :icon="Help"
              @click="showHelp"
              v-if="false"
          >
            使用帮助
          </el-button>
        </div>
      </div>
      <div class="page-steps" v-if="showSteps">
        <el-steps :active="currentStep" finish-status="success" align-center>
          <el-step title="填写采购信息" description="填写产品及供应商信息" />
          <el-step title="确认订单清单" description="查看并确认采购清单" />
          <el-step title="完成提交" description="提交采购订单" />
        </el-steps>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="main-content">
      <el-scrollbar class="scrollbar-wrapper">
        <!-- 步骤1：填写采购单 -->
        <div v-if="currentStep === 0" class="step-content step-1">
          <el-card class="form-card">
            <template #header>
              <div class="card-header">
                <h3>填写采购信息</h3>
                <span class="card-subtitle">请填写采购产品的基本信息</span>
              </div>
            </template>

            <!-- 采购单表单 -->
            <el-form
                ref="purchaseFormRef"
                :model="formData"
                :rules="formRules"
                label-width="120px"
                label-position="top"
                class="purchase-form"
                @keyup.enter="validateAndAdd"
            >
              <!-- 卖方信息 -->
              <div class="form-section">
                <h4 class="section-title">
                  <el-icon><User /></el-icon>
                  卖方信息
                </h4>
                <el-row :gutter="20">
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item label="卖方公司" prop="seller">
                      <el-input
                          v-model="formData.seller"
                          placeholder="请输入卖方公司名称"
                          clearable
                          @blur="autoFillSellerInfo"
                      >
                        <template #prefix>
                          <el-icon><OfficeBuilding /></el-icon>
                        </template>
                      </el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item label="联系人" prop="sellerContact">
                      <el-input
                          v-model="formData.sellerContact"
                          placeholder="请输入联系人姓名"
                          clearable
                      >
                        <template #prefix>
                          <el-icon><UserFilled /></el-icon>
                        </template>
                      </el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item label="手机号" prop="sellerPhone">
                      <el-input
                          v-model="formData.sellerPhone"
                          placeholder="请输入手机号码"
                          clearable
                          maxlength="11"
                      >
                        <template #prefix>
                          <el-icon><Iphone /></el-icon>
                        </template>
                      </el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item label="邮箱地址" prop="sellerEmail">
                      <el-input
                          v-model="formData.sellerEmail"
                          placeholder="请输入邮箱地址"
                          clearable
                      >
                        <template #prefix>
                          <el-icon><Message /></el-icon>
                        </template>
                      </el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
              </div>

              <!-- 买方信息 -->
              <div class="form-section">
                <h4 class="section-title">
                  <el-icon><ShoppingCart /></el-icon>
                  买方信息
                </h4>
                <el-row :gutter="20">
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item label="买方公司" prop="buyer">
                      <el-input
                          v-model="formData.buyer"
                          placeholder="请输入买方公司名称"
                          clearable
                      >
                        <template #prefix>
                          <el-icon><OfficeBuilding /></el-icon>
                        </template>
                      </el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item label="联系人" prop="buyerContact">
                      <el-input
                          v-model="formData.buyerContact"
                          placeholder="请输入联系人姓名"
                          clearable
                      >
                        <template #prefix>
                          <el-icon><UserFilled /></el-icon>
                        </template>
                      </el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item label="手机号" prop="buyerPhone">
                      <el-input
                          v-model="formData.buyerPhone"
                          placeholder="请输入手机号码"
                          clearable
                          maxlength="11"
                      >
                        <template #prefix>
                          <el-icon><Iphone /></el-icon>
                        </template>
                      </el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item label="邮箱地址" prop="buyerEmail">
                      <el-input
                          v-model="formData.buyerEmail"
                          placeholder="请输入邮箱地址"
                          clearable
                      >
                        <template #prefix>
                          <el-icon><Message /></el-icon>
                        </template>
                      </el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
              </div>

              <!-- 订单基本信息 -->
              <div class="form-section">
                <h4 class="section-title">
                  <el-icon><Document /></el-icon>
                  订单基本信息
                </h4>
                <el-row :gutter="20">
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item label="采购员" prop="purchaser">
                      <el-input
                          v-model="formData.purchaser"
                          placeholder="请输入采购员姓名"
                          clearable
                      >
                        <template #prefix>
                          <el-icon><User /></el-icon>
                        </template>
                      </el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item label="下单时间" prop="orderTime">
                      <el-date-picker
                          v-model="formData.orderTime"
                          type="datetime"
                          placeholder="请选择下单时间"
                          style="width: 100%"
                          :shortcuts="dateShortcuts"
                      />
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item label="批次号" prop="batchNo">
                      <el-input
                          v-model="formData.batchNo"
                          placeholder="自动生成或手动输入"
                          clearable
                      >
                        <template #prepend>
                          <el-button
                              type="primary"
                              link
                              @click="generateBatchNo"
                              :disabled="!formData.seller || !formData.buyer"
                          >
                            生成
                          </el-button>
                        </template>
                      </el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item label="币种" prop="currency">
                      <el-select
                          v-model="formData.currency"
                          placeholder="请选择币种"
                          clearable
                          style="width: 100%"
                      >
                        <el-option
                            v-for="currency in currencyOptions"
                            :key="currency.value"
                            :label="currency.label"
                            :value="currency.value"
                        />
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item label="预计到货日期" prop="deliveryDate">
                      <el-date-picker
                          v-model="formData.deliveryDate"
                          type="date"
                          placeholder="请选择预计到货日期"
                          style="width: 100%"
                          :shortcuts="deliveryShortcuts"
                      />
                    </el-form-item>
                  </el-col>
                </el-row>
              </div>

              <!-- 产品信息 -->
              <div class="form-section">
                <h4 class="section-title">
                  <el-icon><Goods /></el-icon>
                  产品信息
                </h4>
                <el-row :gutter="20">
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item label="SKU编码" prop="sku">
                      <el-input
                          v-model="formData.sku"
                          placeholder="请输入产品SKU"
                          clearable
                          @blur="autoLoadProductInfo"
                      >
                        <template #prefix>
                          <el-icon><Discount /></el-icon>
                        </template>
                      </el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item label="产品名称" prop="productName">
                      <el-input
                          v-model="formData.productName"
                          placeholder="请输入产品名称"
                          clearable
                      />
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item label="工厂型号" prop="factoryModel">
                      <el-input
                          v-model="formData.factoryModel"
                          placeholder="请输入工厂型号"
                          clearable
                      />
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item label="产品颜色" prop="color">
                      <el-select
                          v-model="formData.color"
                          placeholder="请选择颜色"
                          clearable
                          style="width: 100%"
                      >
                        <el-option
                            v-for="color in colorOptions"
                            :key="color.value"
                            :label="color.label"
                            :value="color.value"
                        />
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item label="采购数量" prop="quantity">
                      <el-input-number
                          v-model="formData.quantity"
                          placeholder="请输入数量"
                          :min="1"
                          :max="999999"
                          controls-position="right"
                          style="width: 100%"
                      />
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item :label="`单价(${currencySymbol})`" prop="unitPrice">
                      <el-input
                          v-model="formData.unitPrice"
                          :placeholder="`请输入单价(${currencySymbol})`"
                          @input="calculateTotalAmount"
                      >
                        <template #prefix>{{ currencySymbol }}</template>
                      </el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item label="箱规(CM)" prop="packageSpec">
                      <el-input
                          v-model="formData.packageSpec"
                          placeholder="长x宽x高"
                          clearable
                      />
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item label="毛重(KG)" prop="grossWeight">
                      <el-input
                          v-model="formData.grossWeight"
                          placeholder="请输入毛重"
                          clearable
                      >
                        <template #suffix>KG</template>
                      </el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
              </div>

              <!-- 金额信息 -->
              <div class="form-section">
                <h4 class="section-title">
                  <el-icon><Money /></el-icon>
                  金额信息
                </h4>
                <el-row :gutter="20">
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item :label="`总金额(${currencySymbol})`" prop="totalAmount">
                      <el-input
                          v-model="formData.totalAmount"
                          placeholder="自动计算"
                          readonly
                          class="readonly-input"
                      >
                        <template #prefix>{{ currencySymbol }}</template>
                      </el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item :label="`货值(${currencySymbol})`" prop="goodsValue">
                      <el-input
                          v-model="formData.goodsValue"
                          :placeholder="`请输入货值(${currencySymbol})`"
                          clearable
                      >
                        <template #prefix>{{ currencySymbol }}</template>
                      </el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item :label="`订金(${currencySymbol})`" prop="deposit">
                      <el-input
                          v-model="formData.deposit"
                          :placeholder="`请输入订金(${currencySymbol})`"
                          clearable
                          @input="calculateOrderTotal"
                      >
                        <template #prefix>{{ currencySymbol }}</template>
                      </el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item :label="`尾款(${currencySymbol})`" prop="balance">
                      <el-input
                          v-model="formData.balance"
                          placeholder="自动计算"
                          readonly
                          class="readonly-input"
                      >
                        <template #prefix>{{ currencySymbol }}</template>
                      </el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="12" :md="8" :lg="6">
                    <el-form-item :label="`订单总金额(${currencySymbol})`" prop="orderTotal">
                      <el-input
                          v-model="formData.orderTotal"
                          placeholder="自动计算"
                          readonly
                          class="readonly-input highlight"
                      >
                        <template #prefix>{{ currencySymbol }}</template>
                      </el-input>
                    </el-form-item>
                  </el-col>
                </el-row>
              </div>

              <!-- 其他费用 -->
              <div class="form-section">
                <h4 class="section-title">
                  <el-icon><List /></el-icon>
                  其他费用
                </h4>

                <!-- 其他付项费用 -->
                <div class="fee-section">
                  <div class="fee-title">
                    <span class="fee-label">其他付项费用</span>
                    <el-button
                        type="primary"
                        link
                        :icon="Plus"
                        @click="addAdditionalFee"
                    >
                      添加费用
                    </el-button>
                  </div>
                  <el-row :gutter="20">
                    <el-col
                        v-for="(fee, index) in formData.additionalFees"
                        :key="`additional-${index}`"
                        :xs="24"
                        :sm="12"
                        :md="8"
                        :lg="6"
                    >
                      <el-form-item
                          :prop="`additionalFees.${index}`"
                          :rules="feeRules"
                      >
                        <div class="fee-item">
                          <el-input
                              v-model="fee.name"
                              placeholder="费用名称"
                              clearable
                              style="width: 120px; margin-right: 8px"
                          />
                          <el-input
                              v-model="fee.amount"
                              :placeholder="`金额(${currencySymbol})`"
                              clearable
                              style="width: 100px; margin-right: 8px"
                              @input="calculateOrderTotal"
                          >
                            <template #prefix>{{ currencySymbol }}</template>
                          </el-input>
                          <el-button
                              v-if="formData.additionalFees.length > 1"
                              type="danger"
                              link
                              :icon="Minus"
                              @click="removeAdditionalFee(index)"
                          />
                        </div>
                      </el-form-item>
                    </el-col>
                  </el-row>
                </div>

                <!-- 其他扣项费用 -->
                <div class="fee-section">
                  <div class="fee-title">
                    <span class="fee-label">其他扣项费用</span>
                    <el-button
                        type="primary"
                        link
                        :icon="Plus"
                        @click="addDeductionFee"
                    >
                      添加费用
                    </el-button>
                  </div>
                  <el-row :gutter="20">
                    <el-col
                        v-for="(fee, index) in formData.deductionFees"
                        :key="`deduction-${index}`"
                        :xs="24"
                        :sm="12"
                        :md="8"
                        :lg="6"
                    >
                      <el-form-item
                          :prop="`deductionFees.${index}`"
                          :rules="feeRules"
                      >
                        <div class="fee-item">
                          <el-input
                              v-model="fee.name"
                              placeholder="费用名称"
                              clearable
                              style="width: 120px; margin-right: 8px"
                          />
                          <el-input
                              v-model="fee.amount"
                              :placeholder="`金额(${currencySymbol})`"
                              clearable
                              style="width: 100px; margin-right: 8px"
                              @input="calculateOrderTotal"
                          >
                            <template #prefix>{{ currencySymbol }}</template>
                          </el-input>
                          <el-button
                              v-if="formData.deductionFees.length > 1"
                              type="danger"
                              link
                              :icon="Minus"
                              @click="removeDeductionFee(index)"
                          />
                        </div>
                      </el-form-item>
                    </el-col>
                  </el-row>
                </div>
              </div>

              <!-- 操作按钮 -->
              <div class="form-actions">
                <el-button
                    type="primary"
                    :icon="Plus"
                    @click="addToTable"
                    :loading="adding"
                    :disabled="!canAdd"
                >
                  添加到采购清单
                </el-button>
                <el-button
                    :icon="Refresh"
                    @click="resetForm"
                >
                  重置表单
                </el-button>
                <el-button
                    type="success"
                    :icon="Collection"
                    @click="quickAddSample"
                    v-if="!hasSampleData"
                >
                  快速添加示例
                </el-button>
              </div>
            </el-form>
          </el-card>
        </div>

        <!-- 步骤2：确认订单清单 -->
        <div v-if="currentStep === 1" class="step-content step-2">
          <el-card class="table-card">
            <template #header>
              <div class="card-header">
                <h3>采购订单清单</h3>
                <div class="card-subtitle">
                  <span>共 {{ purchaseList.length }} 项产品</span>
                  <span class="total-amount">总计: {{ currencySymbol }}{{ totalAmount }}</span>
                </div>
              </div>
            </template>

            <!-- 采购清单表格 -->
            <div class="table-container">
              <el-table
                  :data="purchaseList"
                  border
                  stripe
                  class="purchase-table"
                  :header-cell-style="{ backgroundColor: '#f5f7fa' }"
                  style="width: 100%"
              >
                <el-table-column
                    type="index"
                    label="序号"
                    width="60"
                    align="center"
                    fixed="left"
                />

                <!-- 批次号 -->
                <el-table-column
                    prop="batchNo"
                    label="批次号"
                    width="140"
                >
                  <template #default="{ row }">
                    <span v-if="row.batchNo">{{ row.batchNo }}</span>
                    <span v-else>-</span>
                  </template>
                </el-table-column>

                <!-- 产品名称 -->
                <el-table-column
                    prop="productName"
                    label="产品名称"
                    width="150"
                    fixed="left"
                >
                  <template #default="{ row }">
                    <div class="product-name-cell">
                      {{ row.productName || '-' }}
                    </div>
                  </template>
                </el-table-column>

                <!-- SKU编码 -->
                <el-table-column
                    prop="sku"
                    label="SKU编码"
                    width="120"
                    fixed="left"
                >
                  <template #default="{ row }">
                    <div class="sku-cell">
                      <el-tag v-if="row.sku" type="info" size="small">
                        {{ row.sku }}
                      </el-tag>
                      <span v-else>-</span>
                    </div>
                  </template>
                </el-table-column>

                <!-- 工厂型号 -->
                <el-table-column
                    prop="factoryModel"
                    label="工厂型号"
                    width="120"
                >
                  <template #default="{ row }">
                    <span v-if="row.factoryModel">{{ row.factoryModel }}</span>
                    <span v-else>-</span>
                  </template>
                </el-table-column>

                <!-- 颜色 -->
                <el-table-column
                    prop="color"
                    label="颜色"
                    width="80"
                    align="center"
                >
                  <template #default="{ row }">
                    <span v-if="row.color">{{ row.color }}</span>
                    <span v-else>-</span>
                  </template>
                </el-table-column>

                <!-- 数量 -->
                <el-table-column
                    prop="quantity"
                    label="数量"
                    width="100"
                    align="center"
                >
                  <template #default="{ row }">
                    <span v-if="row.quantity">{{ row.quantity }}</span>
                    <span v-else>-</span>
                  </template>
                </el-table-column>

                <!-- 单价 -->
                <el-table-column
                    label="单价"
                    width="120"
                    align="right"
                >
                  <template #default="{ row }">
                    <div v-if="row.unitPrice">
                      {{ getCurrencySymbol(row.currency) }}{{ formatNumber(row.unitPrice) }}
                    </div>
                    <span v-else>-</span>
                  </template>
                </el-table-column>

                <!-- 箱规 -->
                <el-table-column
                    prop="packageSpec"
                    label="箱规"
                    width="120"
                    align="center"
                >
                  <template #default="{ row }">
                    <span v-if="row.packageSpec">{{ row.packageSpec }} CM</span>
                    <span v-else>-</span>
                  </template>
                </el-table-column>

                <!-- 订金-->
                <el-table-column
                    label="订金"
                    width="120"
                    align="right"
                >
                  <template #default="{ row }">
                    <div v-if="row.deposit">
                      {{ getCurrencySymbol(row.currency) }}{{ formatNumber(row.deposit) }}
                    </div>
                    <span v-else>-</span>
                  </template>
                </el-table-column>

                <!-- 尾款-->
                <el-table-column
                    label="尾款"
                    width="120"
                    align="right"
                >
                  <template #default="{ row }">
                    <div v-if="row.balance">
                      {{ getCurrencySymbol(row.currency) }}{{ formatNumber(row.balance) }}
                    </div>
                    <span v-else>-</span>
                  </template>
                </el-table-column>

                <!-- 订单总金额-->
                <el-table-column
                    label="订单总金额"
                    width="140"
                    align="right"
                    fixed="right"
                >
                  <template #default="{ row }">
                    <div v-if="row.orderTotal">
                      <div class="order-total-amount">
                        {{ getCurrencySymbol(row.currency) }}{{ formatNumber(row.orderTotal) }}
                      </div>
                    </div>
                    <span v-else>-</span>
                  </template>
                </el-table-column>

                <!-- 币种 -->
                <el-table-column
                    label="币种"
                    width="80"
                    align="center"
                >
                  <template #default="{ row }">
                    <el-tag
                        v-if="row.currency"
                        :type="getCurrencyTagType(row.currency)"
                        size="small"
                    >
                      {{ row.currency }}
                    </el-tag>
                    <span v-else>-</span>
                  </template>
                </el-table-column>

                <!-- 采购员 -->
                <el-table-column
                    prop="purchaser"
                    label="采购员"
                    width="100"
                    align="center"
                >
                  <template #default="{ row }">
                    <el-tag v-if="row.purchaser" type="primary" size="small">
                      {{ row.purchaser }}
                    </el-tag>
                    <span v-else>-</span>
                  </template>
                </el-table-column>

                <!-- 订单创建时间 -->
                <el-table-column
                    label="创建时间"
                    width="160"
                    align="center"
                >
                  <template #default="{ row }">
                    {{ formatDateTime(row.orderTime) }}
                  </template>
                </el-table-column>

                <!-- 操作 -->
                <el-table-column
                    label="操作"
                    width="150"
                    fixed="right"
                    align="center"
                >
                  <template #default="{ $index }">
                    <div class="action-buttons">
                      <el-button
                          type="danger"
                          link
                          :icon="Delete"
                          @click="removeFromList($index)"
                      >
                        删除
                      </el-button>
                      <el-button
                          type="info"
                          link
                          :icon="Remove"
                          @click="clearAllList"
                          v-if="purchaseList.length > 0 && $index === 0"
                          class="clear-all-btn"
                      >
                        清空列表
                      </el-button>
                    </div>
                  </template>
                </el-table-column>
              </el-table>

              <!-- 空状态 -->
              <div v-if="purchaseList.length === 0" class="empty-state">
                <el-empty description="暂无采购清单数据">
                  <el-button type="primary" @click="currentStep = 0">
                    返回填写采购信息
                  </el-button>
                </el-empty>
              </div>
            </div>

            <!-- 清单汇总 -->
            <div v-if="purchaseList.length > 0" class="summary-section">
              <el-row :gutter="20">
                <el-col :span="6">
                  <div class="summary-item">
                    <div class="summary-label">产品总数</div>
                    <div class="summary-value">{{ totalQuantity }} 件</div>
                  </div>
                </el-col>
                <el-col :span="6">
                  <div class="summary-item">
                    <div class="summary-label">SKU数量</div>
                    <div class="summary-value">{{ uniqueSkuCount }} 个</div>
                  </div>
                </el-col>
                <el-col :span="6">
                  <div class="summary-item">
                    <div class="summary-label">采购员数量</div>
                    <div class="summary-value">{{ uniquePurchaserCount }} 人</div>
                  </div>
                </el-col>
                <el-col :span="6">
                  <div class="summary-item">
                    <div class="summary-label">订单总金额</div>
                    <div class="summary-value total">{{ currencySymbol }}{{ totalAmount }}</div>
                  </div>
                </el-col>
              </el-row>

              <!-- 费用汇总 -->
              <el-divider />
              <div class="fee-summary">
                <h4>费用汇总</h4>
                <el-row :gutter="20">
                  <el-col :span="6">
                    <div class="summary-item">
                      <div class="summary-label">总付项费用</div>
                      <div class="summary-value positive" @mouseenter="showAdditionalFeesTooltip" @mouseleave="hideTooltip">
                        {{ currencySymbol }}{{ additionalFeesTotal }}
                        <div v-if="showAdditionalFeesDetails" class="fee-details-tooltip">
                          <div class="tooltip-header">付项费用明细</div>
                          <div v-for="(item, index) in purchaseList" :key="index" class="fee-detail-item">
                            <div class="product-info">{{ item.productName }} ({{ item.sku }})</div>
                            <div v-if="item.additionalFees && item.additionalFees.length > 0" class="fee-items">
                              <div v-for="(fee, feeIndex) in item.additionalFees" :key="feeIndex" class="fee-item-detail">
                                <span class="fee-name">{{ fee.name }}:</span>
                                <span class="fee-amount positive">+{{ getCurrencySymbol(item.currency) }}{{ formatNumber(fee.amount) }}</span>
                              </div>
                            </div>
                            <div v-else class="no-fee">无付项费用</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </el-col>
                  <el-col :span="6">
                    <div class="summary-item">
                      <div class="summary-label">总扣项费用</div>
                      <div class="summary-value negative" @mouseenter="showDeductionFeesTooltip" @mouseleave="hideTooltip">
                        {{ currencySymbol }}{{ deductionFeesTotal }}
                        <div v-if="showDeductionFeesDetails" class="fee-details-tooltip">
                          <div class="tooltip-header">扣项费用明细</div>
                          <div v-for="(item, index) in purchaseList" :key="index" class="fee-detail-item">
                            <div class="product-info">{{ item.productName }} ({{ item.sku }})</div>
                            <div v-if="item.deductionFees && item.deductionFees.length > 0" class="fee-items">
                              <div v-for="(fee, feeIndex) in item.deductionFees" :key="feeIndex" class="fee-item-detail">
                                <span class="fee-name">{{ fee.name }}:</span>
                                <span class="fee-amount negative">-{{ getCurrencySymbol(item.currency) }}{{ formatNumber(fee.amount) }}</span>
                              </div>
                            </div>
                            <div v-else class="no-fee">无扣项费用</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </el-col>
                  <el-col :span="6">
                    <div class="summary-item">
                      <div class="summary-label">总订金</div>
                      <div class="summary-value">{{ currencySymbol }}{{ totalDeposit }}</div>
                    </div>
                  </el-col>
                  <el-col :span="6">
                    <div class="summary-item">
                      <div class="summary-label">总尾款</div>
                      <div class="summary-value">{{ currencySymbol }}{{ totalBalance }}</div>
                    </div>
                  </el-col>
                </el-row>
              </div>
            </div>
          </el-card>
        </div>

        <!-- 步骤3：完成提交 :title="submitSuccessTitle"-->
        <div v-if="currentStep === 2" class="step-content step-3">
          <el-result
              icon="success"
              sub-title="订单已成功提交，您可以在采购订单列表中查看详情"
          >
          <template #title>
            <span v-html="submitSuccessTitle"></span>
          </template>
            <template #extra>
              <div class="result-actions">
                <el-button type="primary" @click="createNewOrder">
                  继续创建新订单
                </el-button>
                <el-button @click="viewOrderList">查看订单列表</el-button>
                <el-button @click="downloadOrder">下载订单详情</el-button>
              </div>
              <div class="order-details" v-if="lastOrderNo">
                <p>订单编号: {{ lastOrderNo }}</p>
                <p>提交时间: {{ new Date().toLocaleString() }}</p>
                <p>总金额: {{ currencySymbol }}{{ totalAmount }}</p>
                <p>状态: <span class="order-status success">已提交</span></p>
              </div>
            </template>
          </el-result>
        </div>
      </el-scrollbar>
    </div>

    <!-- 底部操作栏 -->
    <div class="footer-actions">
      <el-button
          v-if="currentStep > 0"
          @click="prevStep"
          :disabled="submitting"
      >
        上一步
      </el-button>

      <el-button
          v-if="currentStep === 0"
          type="primary"
          :disabled="purchaseList.length === 0"
          @click="nextStep"
      >
        下一步：确认清单
      </el-button>

      <el-button
          v-if="currentStep === 1 && purchaseList.length > 0"
          :type="submitButtonType"
          :loading="submitting"
          @click="submitOrder"
          class="submit-button"
      >
        提交采购单
      </el-button>

      <el-button
          v-if="currentStep === 2"
          @click="closePage"
      >
        关闭页面
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import {
  Plus,
  Minus,
  Delete,
  Remove,
  Refresh,
  Collection,
  Help,
  User,
  UserFilled,
  OfficeBuilding,
  Iphone,
  Message,
  ShoppingCart,
  Document,
  Goods,
  Discount,
  Money,
  List
} from '@element-plus/icons-vue'

const router = useRouter()
const purchaseFormRef = ref()

// 状态管理
const currentStep = ref(0)
const showSteps = ref(true)
const adding = ref(false)
const submitting = ref(false)
const hasSampleData = ref(false)
const lastOrderNo = ref('')
const isSubmitted = ref(false) // 新增：标记是否已提交
const showAdditionalFeesDetails = ref(false)
const showDeductionFeesDetails = ref(false)

// 表单数据
const formData = reactive({
  seller: '',
  sellerContact: '',
  sellerPhone: '',
  sellerEmail: '',
  buyer: '',
  buyerContact: '',
  buyerPhone: '',
  buyerEmail: '',
  purchaser: '',
  orderTime: new Date(),
  batchNo: '',
  currency: 'CNY', // 默认人民币
  deliveryDate: '',
  sku: '',
  productName: '',
  factoryModel: '',
  color: '',
  packageSpec: '',
  quantity: 1,
  unitPrice: '',
  grossWeight: '',
  totalAmount: '0',
  goodsValue: '',
  deposit: '',
  balance: '',
  orderTotal: '0',
  additionalFees: [{ name: '', amount: '' }],
  deductionFees: [{ name: '', amount: '' }]
})

// 币种选项
const currencyOptions = ref([
  { label: '人民币 (CNY)', value: 'CNY' },
  { label: '美元 (USD)', value: 'USD' },
  { label: '欧元 (EUR)', value: 'EUR' },
  { label: '日元 (JPY)', value: 'JPY' },
  { label: '港币 (HKD)', value: 'HKD' },
  { label: '英镑 (GBP)', value: 'GBP' },
  { label: '澳元 (AUD)', value: 'AUD' },
  { label: '加元 (CAD)', value: 'CAD' }
])

// 币种符号映射
const currencySymbolMap = {
  'CNY': '￥',
  'USD': '$',
  'EUR': '€',
  'JPY': '¥',
  'HKD': 'HK$',
  'GBP': '£',
  'AUD': 'A$',
  'CAD': 'C$'
}

// 采购清单
const purchaseList = ref([])

// 表单验证规则
const formRules = {
  seller: [
    { required: true, message: '请输入卖方公司', trigger: 'blur' }
  ],
  buyer: [
    { required: true, message: '请输入买方公司', trigger: 'blur' }
  ],
  sku: [
    { required: true, message: '请输入产品SKU', trigger: 'blur' }
  ],
  productName: [
    { required: true, message: '请输入产品名称', trigger: 'blur' }
  ],
  quantity: [
    { required: true, message: '请输入采购数量', trigger: 'blur' },
    { type: 'number', min: 1, message: '数量必须大于0', trigger: 'blur' }
  ],
  unitPrice: [
    { required: true, message: '请输入产品单价', trigger: 'blur' },
    { pattern: /^\d+(\.\d{1,2})?$/, message: '请输入正确的价格格式', trigger: 'blur' }
  ],
  currency: [
    { required: true, message: '请选择币种', trigger: 'change' }
  ],
  sellerPhone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ],
  sellerEmail: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  buyerPhone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ],
  buyerEmail: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ]
}

// 费用验证规则
const feeRules = [
  {
    validator: (rule, value, callback) => {
      if (value.name && !value.amount) {
        callback(new Error('请输入费用金额'))
      } else if (!value.name && value.amount) {
        callback(new Error('请输入费用名称'))
      } else {
        callback()
      }
    },
    trigger: 'blur'
  }
]

// 颜色选项
const colorOptions = ref([
  { label: '红色', value: '红色' },
  { label: '蓝色', value: '蓝色' },
  { label: '绿色', value: '绿色' },
  { label: '黄色', value: '黄色' },
  { label: '黑色', value: '黑色' },
  { label: '白色', value: '白色' },
  { label: '灰色', value: '灰色' },
  { label: '银色', value: '银色' },
  { label: '金色', value: '金色' },
  { label: '其他', value: '其他' }
])

// 日期快捷选项
const dateShortcuts = [
  {
    text: '今天',
    value: new Date()
  },
  {
    text: '昨天',
    value: (() => {
      const date = new Date()
      date.setTime(date.getTime() - 3600 * 1000 * 24)
      return date
    })()
  },
  {
    text: '一周前',
    value: (() => {
      const date = new Date()
      date.setTime(date.getTime() - 3600 * 1000 * 24 * 7)
      return date
    })()
  }
]

const deliveryShortcuts = [
  {
    text: '一周后',
    value: (() => {
      const date = new Date()
      date.setTime(date.getTime() + 3600 * 1000 * 24 * 7)
      return date
    })()
  },
  {
    text: '两周后',
    value: (() => {
      const date = new Date()
      date.setTime(date.getTime() + 3600 * 1000 * 24 * 14)
      return date
    })()
  },
  {
    text: '一个月后',
    value: (() => {
      const date = new Date()
      date.setTime(date.getTime() + 3600 * 1000 * 24 * 30)
      return date
    })()
  }
]

// 计算属性
const canAdd = computed(() => {
  return formData.seller && formData.buyer && formData.sku &&
      formData.productName && formData.quantity && formData.unitPrice && formData.currency
})

const currencySymbol = computed(() => {
  return currencySymbolMap[formData.currency] || '￥'
})

const totalAmount = computed(() => {
  return purchaseList.value.reduce((sum, item) => {
    return sum + parseFloat(item.orderTotal || 0)
  }, 0).toFixed(2)
})

const totalQuantity = computed(() => {
  return purchaseList.value.reduce((sum, item) => {
    return sum + (parseInt(item.quantity) || 0)
  }, 0)
})

const uniqueSkuCount = computed(() => {
  const skus = new Set(purchaseList.value.map(item => item.sku))
  return skus.size
})

const uniquePurchaserCount = computed(() => {
  const purchasers = new Set(purchaseList.value.map(item => item.purchaser).filter(Boolean))
  return purchasers.size
})

const additionalFeesTotal = computed(() => {
  return purchaseList.value.reduce((total, item) => {
    const fees = item.additionalFees || []
    const itemTotal = fees.reduce((sum, fee) => {
      return sum + (parseFloat(fee.amount) || 0)
    }, 0)
    return total + itemTotal
  }, 0).toFixed(2)
})

const deductionFeesTotal = computed(() => {
  return purchaseList.value.reduce((total, item) => {
    const fees = item.deductionFees || []
    const itemTotal = fees.reduce((sum, fee) => {
      return sum + (parseFloat(fee.amount) || 0)
    }, 0)
    return total + itemTotal
  }, 0).toFixed(2)
})

const totalDeposit = computed(() => {
  return purchaseList.value.reduce((sum, item) => {
    return sum + (parseFloat(item.deposit) || 0)
  }, 0).toFixed(2)
})

const totalBalance = computed(() => {
  return purchaseList.value.reduce((sum, item) => {
    return sum + (parseFloat(item.balance) || 0)
  }, 0).toFixed(2)
})

// 计算提交成功后的标题
const submitSuccessTitle = computed(() => {
  if (currentStep.value === 2) {
    return `<span class="submit-success">完成提交</span>`
  }
  return '完成提交'
})

// 计算提交按钮的类型
const submitButtonType = computed(() => {
  return isSubmitted.value ? 'success' : 'primary'
})

// 监听单价和数量变化
watch(() => [formData.quantity, formData.unitPrice], () => {
  calculateTotalAmount()
}, { deep: true })

// 监听金额变化
watch(() => [
  formData.totalAmount,
  formData.goodsValue,
  formData.deposit
], () => {
  calculateOrderTotal()
}, { deep: true })

// 计算方法
const calculateTotalAmount = () => {
  const quantity = parseFloat(formData.quantity) || 0
  const unitPrice = parseFloat(formData.unitPrice) || 0
  formData.totalAmount = (quantity * unitPrice).toFixed(2)
  calculateBalance()
}

const calculateBalance = () => {
  const total = parseFloat(formData.totalAmount) || 0
  const deposit = parseFloat(formData.deposit) || 0
  formData.balance = (total - deposit).toFixed(2) // 移除goodsValue
}

const calculateOrderTotal = () => {
  calculateBalance()

  let total = parseFloat(formData.totalAmount) || 0

  // 计算其他付项费用
  const additionalTotal = formData.additionalFees.reduce((sum, fee) => {
    return sum + (parseFloat(fee.amount) || 0)
  }, 0)

  // 计算其他扣项费用
  const deductionTotal = formData.deductionFees.reduce((sum, fee) => {
    return sum + (parseFloat(fee.amount) || 0)
  }, 0)

  formData.orderTotal = (total + additionalTotal - deductionTotal).toFixed(2) // 移除goodsValue
}

// 费用管理
const addAdditionalFee = () => {
  formData.additionalFees.push({ name: '', amount: '' })
}

const removeAdditionalFee = (index) => {
  if (formData.additionalFees.length > 1) {
    formData.additionalFees.splice(index, 1)
  } else {
    formData.additionalFees[0] = { name: '', amount: '' }
  }
  calculateOrderTotal()
}

const addDeductionFee = () => {
  formData.deductionFees.push({ name: '', amount: '' })
}

const removeDeductionFee = (index) => {
  if (formData.deductionFees.length > 1) {
    formData.deductionFees.splice(index, 1)
  } else {
    formData.deductionFees[0] = { name: '', amount: '' }
  }
  calculateOrderTotal()
}

// 工具提示相关方法
const showAdditionalFeesTooltip = () => {
  showAdditionalFeesDetails.value = true
}

const showDeductionFeesTooltip = () => {
  showDeductionFeesDetails.value = true
}

const hideTooltip = () => {
  showAdditionalFeesDetails.value = false
  showDeductionFeesDetails.value = false
}

// 主要功能
const validateAndAdd = async () => {
  try {
    await purchaseFormRef.value.validate()
    addToTable()
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

const addToTable = async () => {
  try {
    adding.value = true

    // 验证必填字段
    if (!formData.seller || !formData.buyer || !formData.sku ||
        !formData.productName || !formData.quantity || !formData.unitPrice || !formData.currency) {
      ElMessage.warning('请填写完整的必填信息')
      return
    }

    // 生成批次号（如果为空）
    if (!formData.batchNo) {
      generateBatchNo()
    }

    // 创建行数据
    const rowData = {
      id: Date.now() + Math.random().toString(36).substr(2, 9),
      ...JSON.parse(JSON.stringify(formData)),
      // 处理费用数据
      additionalFees: formData.additionalFees
          .filter(fee => fee.name && fee.amount)
          .map(fee => ({
            name: fee.name,
            amount: parseFloat(fee.amount) || 0
          })),
      deductionFees: formData.deductionFees
          .filter(fee => fee.name && fee.amount)
          .map(fee => ({
            name: fee.name,
            amount: parseFloat(fee.amount) || 0
          })),
      // 处理时间格式
      orderTime: formData.orderTime ? new Date(formData.orderTime) : new Date()
    }

    // 添加到采购清单
    purchaseList.value.push(rowData)

    // 重置表单（保留部分信息）
    resetForm(true)

    ElMessage.success(`产品 "${formData.productName}" 已添加到采购清单`)

  } catch (error) {
    console.error('添加失败:', error)
    ElMessage.error('添加失败，请检查表单数据')
  } finally {
    adding.value = false
  }
}

const resetForm = (keepBasicInfo = false) => {
  const resetFields = {
    sku: '',
    productName: '',
    factoryModel: '',
    color: '',
    packageSpec: '',
    quantity: 1,
    unitPrice: '',
    grossWeight: '',
    totalAmount: '0',
    goodsValue: '',
    deposit: '',
    balance: '',
    orderTotal: '0',
    deliveryDate: '',
    additionalFees: [{ name: '', amount: '' }],
    deductionFees: [{ name: '', amount: '' }]
  }

  if (keepBasicInfo) {
    // 保留基础信息
    Object.assign(formData, {
      ...resetFields,
      orderTime: new Date()
    })
  } else {
    // 重置所有字段
    Object.assign(formData, {
      seller: '',
      sellerContact: '',
      sellerPhone: '',
      sellerEmail: '',
      buyer: '',
      buyerContact: '',
      buyerPhone: '',
      buyerEmail: '',
      purchaser: '',
      orderTime: new Date(),
      batchNo: '',
      currency: 'CNY', // 重置币种为默认值
      ...resetFields
    })
  }

  // 重置表单验证状态
  if (purchaseFormRef.value) {
    purchaseFormRef.value.clearValidate()
  }
}

const removeFromList = (index) => {
  ElMessageBox.confirm(
      '确定要删除这个采购项吗？',
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
  ).then(() => {
    const removedItem = purchaseList.value.splice(index, 1)[0]
    ElMessage.success(`已删除产品 "${removedItem.productName}"`)
  }).catch(() => {
    // 用户取消删除
  })
}

const clearAllList = () => {
  if (purchaseList.value.length === 0) {
    ElMessage.info('采购清单已为空')
    return
  }

  ElMessageBox.confirm(
      '确定要清空整个采购清单吗？此操作不可撤销。',
      '确认清空',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
        confirmButtonClass: 'clear-all-confirm'
      }
  ).then(() => {
    purchaseList.value = []
    ElMessage.success('采购清单已清空')
  }).catch(() => {
    // 用户取消删除
  })
}

const generateBatchNo = () => {
  const timestamp = new Date().getTime().toString().slice(-6)
  const random = Math.random().toString(36).substr(2, 4).toUpperCase()
  formData.batchNo = `BATCH-${timestamp}-${random}`
}

const autoFillSellerInfo = () => {
  // 这里可以调用API根据公司名称自动填充联系人信息
  if (formData.seller.includes('测试')) {
    formData.sellerContact = '张三'
    formData.sellerPhone = '13800138000'
    formData.sellerEmail = 'zhangsan@example.com'
  }
}

const autoLoadProductInfo = () => {
  // 这里可以调用API根据SKU自动加载产品信息
  if (formData.sku.includes('PROD')) {
    formData.productName = '测试产品'
    formData.factoryModel = 'MODEL-001'
    formData.color = '红色'
    formData.unitPrice = '100.00'
    formData.packageSpec = '30x20x10'
    formData.grossWeight = '2.5'
  }
}

const quickAddSample = () => {
  formData.seller = 'ABC制造有限公司'
  formData.sellerContact = '李四'
  formData.sellerPhone = '13900139000'
  formData.sellerEmail = 'lisi@abc.com'
  formData.buyer = 'XYZ贸易公司'
  formData.buyerContact = '王五'
  formData.buyerPhone = '13700137000'
  formData.buyerEmail = 'wangwu@xyz.com'
  formData.purchaser = '采购员张三'
  formData.batchNo = 'BATCH-' + new Date().getTime()
  formData.currency = 'CNY'
  formData.sku = 'PROD-001'
  formData.productName = '智能手表'
  formData.factoryModel = 'SW-2024'
  formData.color = '黑色'
  formData.packageSpec = '15x10x5'
  formData.quantity = 100
  formData.unitPrice = '299.00'
  formData.grossWeight = '0.5'
  formData.goodsValue = '500.00'
  formData.deposit = '5000.00'
  formData.deliveryDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  formData.additionalFees = [
    { name: '包装费', amount: '200.00' },
    { name: '检测费', amount: '300.00' }
  ]
  formData.deductionFees = [
    { name: '促销折扣', amount: '1000.00' }
  ]

  hasSampleData.value = true
  calculateTotalAmount()
  calculateOrderTotal()

  ElMessage.success('示例数据已填充')
}

// 分步操作
const prevStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--
  }
}

const nextStep = () => {
  if (purchaseList.value.length === 0) {
    ElMessage.warning('请至少添加一个产品到采购清单')
    return
  }
  currentStep.value++
}

const submitOrder = async () => {
  try {
    submitting.value = true

    // 这里应该调用API提交数据
    // const response = await api.submitPurchaseOrder(purchaseList.value)

    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 1500))

    // 生成订单号
    lastOrderNo.value = `PO-${new Date().getTime()}`

    // 标记为已提交
    isSubmitted.value = true

    // 跳转到完成页面
    currentStep.value = 2

    ElMessage.success({
      message: '采购订单提交成功！',
      duration: 3000
    })

  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error('提交失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

// 工具函数
const formatNumber = (num) => {
  if (!num && num !== 0) return '0.00'
  const number = parseFloat(num)
  if (isNaN(number)) return '0.00'
  return number.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

const formatDateTime = (date) => {
  if (!date) return '-'
  const d = new Date(date)
  return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
}

const getCurrencySymbol = (currency) => {
  return currencySymbolMap[currency] || '￥'
}

const getCurrencyTagType = (currency) => {
  const types = {
    'CNY': 'danger',  // 红色
    'USD': 'success', // 绿色
    'EUR': '',        // 蓝色
    'JPY': 'warning', // 橙色
    'HKD': 'info'     // 青色
  }
  return types[currency] || ''
}

// 页面导航
const createNewOrder = () => {
  purchaseList.value = []
  hasSampleData.value = false
  isSubmitted.value = false
  resetForm()
  currentStep.value = 0
}

const viewOrderList = () => {
  // 跳转到订单列表页面
  router.push('/purchase/orders')
}

const downloadOrder = () => {
  ElMessage.info('下载功能开发中...')
}

const closePage = () => {
  router.back()
}

const showHelp = () => {
  ElMessage.info('帮助文档功能开发中...')
}

// 生命周期
onMounted(() => {
  // 页面加载时的初始化操作
  generateBatchNo()
})
</script>

<style lang="scss" scoped>
.purchase-order-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f0f2f5;
}

.page-header {
  background: #fff;
  padding: 20px 24px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
  z-index: 10;

  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    .page-title {
      margin: 0;
      color: #303133;
      font-size: 20px;
      font-weight: 600;
    }

    .header-actions {
      .help-btn {
        color: #409eff;
      }
    }
  }

  .page-steps {
    max-width: 800px;
    margin: 0 auto;

    :deep(.el-step) {
      .el-step__head {
        .el-step__icon {
          width: 36px;
          height: 36px;
          font-size: 16px;
        }

        &.is-finish {
          .el-step__icon {
            background-color: #67c23a; /* 已完成步骤 - 绿色 */
            border-color: #67c23a;
            color: white;
          }
        }

        &.is-process {
          .el-step__icon {
            background-color: #409eff; /* 当前步骤 - 蓝色 */
            border-color: #409eff;
            color: white;
          }
        }
      }

      .el-step__title {
        font-size: 16px;

        &.is-process {
          color: #409eff; /* 当前步骤标题 - 蓝色 */
          font-weight: 600;
        }

        &.is-wait {
          color: #c0c4cc; /* 未开始步骤 - 灰色 */
        }

        &.is-success {
          color: #67c23a; /* 已完成步骤 - 绿色 */
        }
      }

      .el-step__description {
        &.is-process {
          color: #409eff; /* 当前步骤描述 - 蓝色 */
        }
      }
    }
  }
}

.main-content {
  flex: 1;
  overflow: hidden;
  padding: 20px;

  .scrollbar-wrapper {
    height: 100%;

    :deep(.el-scrollbar__view) {
      padding: 4px;
    }
  }
}

:deep(.el-card.is-always-shadow.table-card) {
  overflow: visible;
}
.step-content {
  animation: fadeIn 0.3s ease;

  &.step-1,
  &.step-2 {
    max-width: 1600px;
    margin: 0 auto;
  }
}

.form-card,
.table-card {
  margin-bottom: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 0;

    h3 {
      margin: 0;
      color: #303133;
      font-size: 18px;
      font-weight: 600;
    }

    .card-subtitle {
      color: #909399;
      font-size: 14px;

      .total-amount {
        color: #ff6700;
        font-weight: 600;
        font-size: 16px;
        margin-left: 20px;
      }
    }
  }
}

.purchase-form {
  .form-section {
    margin-bottom: 24px;
    padding: 20px;
    background: #fafafa;
    border-radius: 8px;

    &:last-child {
      margin-bottom: 0;
    }

    .section-title {
      margin: 0 0 16px 0;
      color: #303133;
      font-size: 16px;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 8px;

      .el-icon {
        color: #409eff;
      }
    }
  }

  .fee-section {
    margin-bottom: 20px;

    &:last-child {
      margin-bottom: 0;
    }

    .fee-title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;

      .fee-label {
        font-weight: 600;
        color: #606266;
      }
    }

    .fee-item {
      display: flex;
      align-items: center;
    }
  }

  .form-actions {
    display: flex;
    justify-content: center;
    gap: 12px;
    padding: 20px 0;
    border-top: 1px solid #ebeef5;

    .el-button {
      min-width: 120px;
    }
  }
}

.readonly-input {
  :deep(.el-input__inner) {
    background-color: #f5f7fa;
    color: #606266;
  }

  &.highlight {
    :deep(.el-input__inner) {
      color: #ff6700;
      font-weight: 600;
    }
  }
}

.table-container {
  .purchase-table {
    margin-bottom: 20px;
    width: 100%;

    // 设置表格容器滚动
    :deep(.el-table__body-wrapper) {
      overflow-x: auto;
      max-height: 500px; // 设置最大高度
    }

    :deep(.el-table__body) {
      min-width: 1800px; // 根据字段数量调整最小宽度
    }

    .product-name-cell {
      font-weight: 500;
      color: #303133;
      line-height: 1.4;
    }

    .sku-cell {
      .el-tag {
        font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
        font-size: 12px;
      }
    }

    .order-total-amount {
      color: #ff6700;
      font-weight: 600;
      font-size: 14px;
    }

    .action-buttons {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;

      .el-button {
        padding: 4px 8px;
        height: auto;
        font-size: 12px;
      }

      .clear-all-btn {
        color: #909399;

        &:hover {
          color: #f56c6c;
        }
      }
    }
  }

  .empty-state {
    padding: 40px 0;
  }
}

:deep(.el-table .cell){
  text-align: center;
  color: #0e0e0e ;
}

.summary-section {
  padding: 20px;
  background: #f5f7fa;
  border-radius: 8px;
  margin-top: 20px;

  .summary-item {
    text-align: center;
    position: relative;

    .summary-label {
      color: #909399;
      font-size: 14px;
      margin-bottom: 8px;
    }

    .summary-value {
      color: #303133;
      font-size: 20px;
      font-weight: 600;
      cursor: pointer;
      position: relative;
      display: inline-block;

      &:hover {
        opacity: 0.9;
      }

      &.total {
        color: #ff6700;
        font-size: 24px;
      }

      &.positive {
        color: #67c23a;
      }

      &.negative {
        color: #f56c6c;
      }

      .fee-details-tooltip {
        position: absolute;
        top: 100%;
        left: 50%;
        transform: translateX(-50%);
        z-index: 1000;
        background: white;
        border: 1px solid #ebeef5;
        border-radius: 4px;
        box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
        padding: 12px;
        min-width: 300px;
        max-width: 400px;
        max-height: 300px;
        overflow-y: auto;
        margin-top: 8px;

        .tooltip-header {
          font-size: 14px;
          font-weight: 600;
          color: #303133;
          margin-bottom: 8px;
          padding-bottom: 4px;
          border-bottom: 1px solid #ebeef5;
        }

        .fee-detail-item {
          margin-bottom: 8px;
          padding-bottom: 8px;
          border-bottom: 1px dashed #ebeef5;

          &:last-child {
            margin-bottom: 0;
            padding-bottom: 0;
            border-bottom: none;
          }

          .product-info {
            font-size: 12px;
            color: #606266;
            margin-bottom: 4px;
            font-weight: 500;
          }

          .fee-items {
            .fee-item-detail {
              display: flex;
              justify-content: space-between;
              align-items: center;
              font-size: 12px;
              padding: 2px 0;

              .fee-name {
                color: #606266;
              }

              .fee-amount {
                font-weight: 500;

                &.positive {
                  color: #67c23a;
                }

                &.negative {
                  color: #f56c6c;
                }
              }
            }
          }

          .no-fee {
            font-size: 12px;
            color: #909399;
            font-style: italic;
          }
        }

        &::before {
          content: '';
          position: absolute;
          top: -6px;
          left: 50%;
          transform: translateX(-50%) rotate(45deg);
          width: 12px;
          height: 12px;
          background: white;
          border-left: 1px solid #ebeef5;
          border-top: 1px solid #ebeef5;
        }
      }
    }
  }

  .fee-summary {
    margin-top: 20px;

    h4 {
      margin: 0 0 16px 0;
      color: #606266;
      font-size: 16px;
      font-weight: 600;
    }
  }
}

.step-3 {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;

  .result-actions {
    display: flex;
    justify-content: center;
    gap: 12px;
    margin-bottom: 20px;
  }

  .order-details {
    text-align: center;
    color: #606266;
    font-size: 14px;
    line-height: 1.8;
    background: #f5f7fa;
    padding: 16px;
    border-radius: 8px;
    max-width: 400px;
    margin: 0 auto;

    .order-status {
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 4px;

      &.success {
        color: #67c23a;
        background-color: rgba(103, 194, 58, 0.1);
      }
    }
  }

  :deep(.el-result) {
    .el-result__title {
      font-size: 24px;
      font-weight: 600;

      .submit-success {
        color: #67c23a;
        font-size: 24px;
        font-weight: 600;
        animation: successPulse 2s ease-in-out infinite;
      }
    }
  }
}

.footer-actions {
  padding: 16px 24px;
  background: #fff;
  border-top: 1px solid #ebeef5;
  display: flex;
  justify-content: center;
  gap: 12px;
  box-shadow: 0 -1px 4px rgba(0, 0, 0, 0.1);

  .submit-button {
    &.el-button--success {
      background-color: #67c23a;
      border-color: #67c23a;

      &:hover {
        background-color: #5daf34;
        border-color: #5daf34;
      }

      &:active {
        background-color: #529b2e;
        border-color: #529b2e;
      }
    }
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes successPulse {
  0% {
    text-shadow: 0 0 5px rgba(103, 194, 58, 0.5);
  }
  50% {
    text-shadow: 0 0 20px rgba(103, 194, 58, 0.8);
  }
  100% {
    text-shadow: 0 0 5px rgba(103, 194, 58, 0.5);
  }
}

// 响应式调整
@media (max-width: 768px) {
  .page-header {
    padding: 16px;

    .header-content {
      flex-direction: column;
      align-items: flex-start;
      gap: 12px;
    }
  }

  .main-content {
    padding: 12px;
  }

  .form-section {
    padding: 16px;
  }

  .footer-actions {
    flex-direction: column;
    padding: 12px;

    .el-button {
      width: 100%;
    }
  }
}

</style>