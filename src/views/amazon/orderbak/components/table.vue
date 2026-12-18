<template>
  <div class="platform-content" ref="pageContainer">
    <!-- 搜索区域 -->
    <Header ref="headerRef" :platform-code="props.platformCode" :route-order-id="props.routeOrderId"
            :selected-order-ids="selectedOrderIds"
            @refreshTable="getdataArea" :totalCount="tableData.total" :selectedCount="selectRows.length"
            @manualOrder="showManualOrderDialog"
            @openEbaySiteMessage="ebaySiteMessage" @clearSelection="clearTableSelection" :presaleType="presaleType"
            :accessoryFlag="accessoryFlag"/>
    <div class="presale-tabs"  >
      <el-button v-hasPerm="'erp:customer:service:remark'" type="info" size="small"
                 :disabled="!selectRows || selectRows.length === 0" @click="showBatchEditRemarkDialog"
                 style="margin-left: 16px;">
        <el-icon>
          <Edit />
        </el-icon>
        <span>客服备注</span>
      </el-button>
    </div>


    <!-- 表格分区美化展示区域 -->
    <div class="table-flex-area">
      <el-table ref="tableRef" :data="tableData.records" stripe style="width: 100%" v-loading="loading"
                @selection-change="selectionChange">
        <el-table-column type="selection" width="30" fixed="left"/>
        <!-- 订单详情分区 -->
        <el-table-column label="订单详情" min-width="300" header-align="center">
          <template #default="scope">
            <div class="cell-block" style="position:relative;">
              <!-- 角标容器 -->
              <div class="badge-container">
                <!-- 平台角标 - 仅在ALL平台时显示 -->
                <!-- <template v-if="props.platformCode === 'ALL'">
                  <span class="push-status-badge badge-platform">
                    {{ scope.row.platform || scope.row.platformCode }}
                  </span>
                </template> -->
                <!-- 手工建单角标 -->
                <template v-if="headerRef?.orderType === '-1' && scope.row.orderCategory === true">
									<span class="push-status-badge badge-manual">
										手工建单
									</span>
                </template>
                <!-- 推送状态角标 -->
                <template v-if="headerRef?.orderType !== '-1'">
									<span class="push-status-badge"
                        :class="scope.row.status === 3 ? 'badge-success' : 'badge-default'">
										{{ scope.row.status === 3 ? '已发货' : '已作废' }}
									</span>
                </template>
                <!-- 订单状态角标 -->
                <template v-if="headerRef?.orderType === '' && scope.row.status">
									<span class="push-status-badge"
                        :class="'badge-' + orderStatusMap[scope.row.status]?.type">
										{{ orderStatusMap[scope.row.status]?.text }}
									</span>
                </template>
              </div>
              <div class="cell_div">
                <div>
                  <span>订单号：</span>
                  <span style="color: #00aaff">{{
                      headerRef?.orderType === '-1' ? scope.row.orderId :
                          scope.row.orderItemId
                    }}</span>
                  <el-icon
                      @click="copyText(headerRef?.orderType === '-1' ? scope.row.orderId : scope.row.orderItemId)"
                      style="cursor: pointer; margin-left: 8px; color: #409EFF;">
                    <DocumentCopy/>
                  </el-icon>
                  <el-icon v-if="scope.row.yicangSyncStatus === 1" @click="copyTrackingNoByOrderId(scope.row.orderId)"
                           style="cursor: pointer; margin-left: 8px; color: #67C23A; font-size: 13px;"
                           title="复制物流单号">
                    <Box/>
                  </el-icon>
                </div>
                <div v-if="headerRef?.orderType !== '-1'"><span>参考编号：</span>{{ scope.row.orderId }}
                  <el-icon @click="copyText(scope.row.orderId)"
                           style="cursor: pointer; margin-left: 8px; color: #409EFF;">
                    <DocumentCopy/>
                  </el-icon>
                  <el-icon v-if="scope.row.status === 2 || scope.row.status === 3 || scope.row.status === ''"
                           @click="copyTrackingNoByOrderId(scope.row.orderId)"
                           style="cursor: pointer; margin-left: 8px; color: #67C23A; font-size: 13px;"
                           title="复制物流单号">
                    <Box/>
                  </el-icon>
                </div>
                <div><span>平台：</span>{{ scope.row.platform || scope.row.platformCode }}</div>

                <div><span>销售渠道：</span>
                  {{
                    scope.row.salesChannel === null ? scope.row.platformCode : scope.row.salesChannel
                  }}
                </div>
                <div><span>买家ID：</span>
                  {{ scope.row.buyerId === null ? scope.row.salesChannel : scope.row.buyerId }}
                  <el-icon
                      @click="copyText(scope.row.buyerId === null ? scope.row.salesChannel : scope.row.buyerId)"
                      style="cursor: pointer; margin-left: 8px; color: #409EFF;">
                    <DocumentCopy/>
                  </el-icon>
                </div>
                <div v-if="scope.row.platform === 'EBAY' || scope.row.platformCode === 'EBAY'">
                  <span>eBay ID：</span>
                  {{ scope.row.thirdBuyerId }}
                  <el-icon @click="copyText(scope.row.thirdBuyerId)"
                           style="cursor: pointer; margin-left: 8px; color: #409EFF;">
                    <DocumentCopy/>
                  </el-icon>
                </div>
                <div v-if="scope.row.buyerName || scope.row.name">
                  <span>买家：</span> {{ scope.row.buyerName || scope.row.name }}
                </div>
              </div>
              <div class="address" v-if="getAddress(scope.row)">
                <div>
                  <span class="address-label">省/州：</span>
                  <span>{{ scope.row.province }}</span>
                </div>
                <div>
                  <span class="address-label">城市：</span>
                  <span>{{ scope.row.city }}</span>
                </div>
                <div>
                  <span class="address-label">街道1：</span>
                  <span>{{ scope.row.street1 }}</span>
                </div>
                <div>
                  <span class="address-label">街道2：</span>
                  <span>{{ scope.row.street2 }}</span>
                </div>
                <div v-if="scope.row.houseNumber">
                  <span class="address-label">门牌号：</span>
                  <span>{{ scope.row.houseNumber }}</span>
                </div>
                <div>
                  <span class="address-label">邮编：</span>
                  <span>{{ scope.row.zipcode }}</span>
                </div>
                <div v-if="scope.row.company">
                  <span class="address-label">公司名：</span>
                  <span>{{ scope.row.company }}</span>
                </div>
                <div>
                  <span class="address-label">地址：</span>
                  <span>{{ getAddress(scope.row) }}</span>
                  <el-icon @click="copyText(getAddressForCopy(scope.row))"
                           style="cursor: pointer; margin-left: 8px; color: #409EFF;">
                    <DocumentCopy/>
                  </el-icon>
                </div>
              </div>
              <div v-if="scope.row.orderTag" class="custom-tag-container">
                <b>自定义标记：</b>
                <span class="custom-order-tag" :style="{
									color: scope.row.orderTagColor || '#409eff'
								}">
									{{ scope.row.orderTag.name || scope.row.orderTag }}
								</span>
              </div>
              <div v-if="scope.row.resendOrderItemId" class="custom-tag-container">
                <b>已重发订单号：</b>
                <el-tooltip class="item" effect="dark" :content="scope.row.resendOrderItemId"
                            placement="top">
									<span class="ellipsis-cell" :style="{ color: 'red' }">
										{{ scope.row.resendOrderItemId }}
									</span>
                </el-tooltip>
              </div>
              <div v-if="scope.row.yicangSyncStatus === 1 && scope.row.workOrderNum > 0"
                   class="flex gap-2">
                <el-tag type="danger" effect="dark" @click="clickWorkOrderTag(scope.row.orderId)"
                        style="cursor: pointer">
                  工单：{{ scope.row.workOrderNum }}
                </el-tag>
              </div>
            </div>
          </template>
        </el-table-column>
        <!-- 订单明细分区 -->
        <el-table-column label="订单明细" min-width="450" header-align="center">
          <template #default="scope">
            <div class="cell-block">
              <div v-if="headerRef?.orderType === '-1'">
                <span>平台SKU：</span>
                <span @click="showPlatformSkuRelation(scope.row.platform, scope.row.sku)"
                      style="cursor: pointer;color: dodgerblue">{{ scope.row.sku }} </span>
                <el-icon @click="copyText(scope.row.sku)"
                         style="cursor: pointer; margin-left: 8px; margin-right: 8px; color: #409EFF; vertical-align: middle;">
                  <DocumentCopy/>
                </el-icon>
                <el-icon v-if="scope.row.platform === 'AU_HRN'" @click="handleCalculatorClick(scope.row)"
                         style="cursor: pointer; margin-left: 8px; margin-right: 8px; color: red; font-size: 18px; vertical-align: middle;">
                  <Van/>
                </el-icon>

                <div v-if="scope.row.logisticsFee != null && scope.row.logisticsFee !== ''"
                     style="white-space: nowrap; display: inline-flex; align-items: center; gap: 4px; font-weight: 600; font-size: 15px; color: #f56c6c; vertical-align: middle;">
                  <span>{{ scope.row.logisticsFee }}</span>
                  <span v-if="scope.row.iosCode">{{ scope.row.iosCode }}</span>
                </div>


                <el-link v-if="scope.row.platform === 'EBAY' && scope.row.lineItemId"
                         :href="getHref(scope.row)" target="_blank" type="primary">
                  平台产品详情
                </el-link>
                <el-link v-if="scope.row.platform === 'AMAZON' && scope.row.otherInformation"
                         :href="getAmazonHref(scope.row.salesChannel, scope.row.otherInformation)"
                         target="_blank" type="primary">
                  平台产品详情
                </el-link>
              </div>
              <div
                  v-if="(scope.row.platform === 'EBAY' || scope.row.platformCode === 'EBAY') && scope.row.maxShipDate">
                <span style="font-weight: bolder;color: #515151">最晚发货时间：{{ scope.row.maxShipDate }}</span>
              </div>
              <div v-if="(scope.row.platform === 'EBAY' || scope.row.platformCode === 'EBAY') && scope.row.otherInformation">
                <span>{{ scope.row.otherInformation.split(";")[0].split(":_:")[0] }}：</span>
                <span style="font-weight: bolder;">{{ scope.row.otherInformation.split(";")[0].split(":_:")[1] }}</span>
              </div>
              <div
                  v-if="headerRef?.orderType === '-1' && (currentPlatformCode !== 'AU_TNW' || (currentPlatformCode === 'AU_TNW' && !scope.row.orderId.includes('-R-')))">
                <span>数量：</span>{{ scope.row.quantity }}
              </div>

              <!-- 展示orderSkuList配件对应的仓库SKU -->
              <template
                  v-if="headerRef?.orderType === '-1' && scope.row.orderSkuList && scope.row.orderSkuList.length > 0">
                <div class="sku-list">
                  <div class="sku-list-header"></div>
                  <div v-for="(sku, index) in scope.row.orderSkuList" :key="sku.id" class="sku-item">
                    <div class="sku-item-row">
                      <span class="sku-label">仓库SKU：</span>
                      <span @click="showSkuInfo(sku.materialSku)"
                            style="cursor: pointer;color: dodgerblue">{{ sku.materialSku }}</span>

                      <el-icon @click="copyText(sku.materialSku)"
                               style="cursor: pointer; margin-left: 8px; color: #409EFF;">
                        <DocumentCopy/>
                      </el-icon>
                    </div>
                    <div class="sku-item-row">
                      <span class="sku-label">数量：</span>
                      <span>{{ sku.qty }} {{
                          sku.qty > 1 && sku.splitFlag === true ? '(拆单)' : ''
                        }}</span>
                    </div>
                  </div>
                </div>
              </template>
              <!-- 展示orderItemSkuList -->
              <template
                  v-if="headerRef?.orderType !== '-1' && scope.row.orderItemSkuList && scope.row.orderItemSkuList.length > 0">
                <div class="sku-list">
                  <div class="sku-list-header"></div>
                  <div v-for="(sku, index) in scope.row.orderItemSkuList" :key="sku.id"
                       class="sku-item">
                    <div class="sku-item-row">
                      <span class="sku-label">平台SKU：</span>
                      <span>{{ sku.platformSku }}</span>
                      <el-icon @click="copyText(sku.platformSku)"
                               style="cursor: pointer; margin-left: 8px; margin-right: 8px; color: #409EFF; vertical-align: middle;">
                        <DocumentCopy/>
                      </el-icon>

                      <el-icon v-if="scope.row.platformCode === 'AU_HRN'" @click="handleCalculatorClick(scope.row)"
                               style="cursor: pointer; margin-left: 8px; margin-right: 8px; color: red; font-size: 18px; vertical-align: middle;">
                        <Van/>
                      </el-icon>

                      <div v-if="scope.row.logisticsFee != null && scope.row.logisticsFee !== ''"
                           style="white-space: nowrap;margin-top: 4px; display: inline-flex; align-items: center; gap: 4px; font-weight: 600; font-size: 15px; color: #f56c6c; vertical-align: middle;">
                        <span>{{ scope.row.logisticsFee }}</span>
                        <span v-if="scope.row.iosCode">{{ scope.row.iosCode }}</span>
                      </div>


                      <el-link v-if="scope.row.platformCode === 'EBAY' && scope.row.lineItemId"
                               :href="getHref(scope.row)" target="_blank" type="primary">
                        平台产品详情
                      </el-link>
                      <el-link
                          v-if="scope.row.platformCode === 'AMAZON' && scope.row.otherInformation"
                          :href="getAmazonHref(scope.row.salesChannel, scope.row.otherInformation)"
                          target="_blank" type="primary">
                        平台产品详情
                      </el-link>
                    </div>
                    <div class="sku-item-row">
                      <span class="sku-label">仓库SKU：</span>
                      <span @click="showSkuInfo(sku.materialSku, 'first')"
                            style="cursor: pointer;color: dodgerblue">{{ sku.materialSku }}</span>

                      <el-icon @click="copyText(sku.materialSku)"
                               style="cursor: pointer; margin-left: 8px; color: #409EFF;">
                        <DocumentCopy/>
                      </el-icon>
                      <span @click="showSkuInfo(sku.materialSku, 'second')"
                            style="margin-left: 7px;margin-top: 5px;color: red;cursor: pointer"
                            v-if="scope.row.similarSkuFlag"><el-icon>
													<View/>
												</el-icon></span>
                    </div>
                    <div class="sku-item-row">
                      <span class="sku-label">数量：</span>
                      <span>{{ sku.qty }}</span>
                    </div>
                  </div>
                </div>
              </template>

              <!-- AU_TNW平台特有字段 -->
              <div v-if="currentPlatformCode === 'AU_TNW' || scope.row.platform === 'AU_TNW'">
                <div v-if="headerRef?.orderType === '-1'">
                  <b>计划发货时间：</b><span>
										{{dateFormat(scope.row.planShipDate) || (() => {
                  try {
                    if (scope.row.orderDetail) {
                      const param = JSON.parse(scope.row.orderDetail)
                      return param && param.must_ship_date ? param.must_ship_date : ''
                    }
                  } catch (e) { return '' }
                  return ''
                })()}}
									</span>
                </div>
                <div v-else>
                  <b>计划发货时间：</b>{{ dateFormat(scope.row.mustShipDate) }}
                </div>
              </div>

              <div
                  v-if="(currentPlatformCode === 'FREEDOM' || scope.row.platform === 'FREEDOM') || (currentPlatformCode === 'KOGAN' || scope.row.platform === 'KOGAN')">
                <div v-if="headerRef?.orderType === '-1'">
                  <b>计划发货时间：</b><span>
										{{ dateTimesFormat(scope.row.planShipDate) }}
									</span>
                </div>
                <div v-else>
                  <b>计划发货时间：</b>{{ dateTimesFormat(scope.row.mustShipDate) }}
                </div>
              </div>

              <!-- AMAZON平台特有字段 -->
              <!-- <div v-if="currentPlatformCode === 'AMAZON' || scope.row.platform === 'AMAZON'">
								<div v-if="headerRef?.orderType === '-1'">
									<b>exsd：</b>{{ dateFormat(scope.row.planShipDate) }}
								</div>
								<div v-else>
									<b>exsd：</b>{{ dateFormat(scope.row.mustShipDate) }}
								</div>
							</div> -->
              <div v-if="currentPlatformCode === 'AMAZON' || scope.row.platform === 'AMAZON' || scope.row.platformCode === 'AMAZON'">
                <div v-if="scope.row.orderClassification === 'AMAZON' || scope.row.orderClassification === 'MERCHANT'">
                  <div v-if="scope.row.serviceLevel">
                    <div v-if="scope.row.orderClassification === 'AMAZON'">
                      服务等级：<span style="font-weight: bolder;color: #03305F;">{{
                        scope.row.serviceLevel }}</span>
                      （<span style="font-weight: bolder;color: #059F05;">FBA</span>）
                    </div>
                    <div v-else>
                      服务等级：<span style="font-weight: bolder;color: #03305F;">{{
                        scope.row.serviceLevel }}</span>
                    </div>
                  </div>
                  <div v-if="scope.row.maxShipDate">
                    <span style="font-weight: bolder;color: #515151">最晚发货时间：{{ scope.row.maxShipDate }}</span>
                    <!--										最晚发货时间：{{ scope.row.maxShipDate }}-->
                  </div>
                  <div v-if="scope.row.maxDeliverDate">
                    <!-- 最迟送达时间：<span style="font-weight: bolder;">{{ scope.row.maxDeliverDate }}</span> -->
                    最迟送达时间：{{ scope.row.maxDeliverDate }}
                  </div>
                  <div>
                    <div v-if="scope.row.primeOrder === true">
                      Prime Order：<span style="font-weight: bolder;color: #FF7C00;">{{
                        scope.row.primeOrder === true ? '是' : '否' }}</span>
                    </div>
                    <div v-else>
                      Prime Order：{{ scope.row.primeOrder === true ? '是' : '否' }}
                    </div>
                    <!-- <el-tag>{{ scope.row.primeOrder === true ? '是' : '否' }}</el-tag> -->
                  </div>
                  <div v-if="scope.row.promotion">
                    促销信息：{{ scope.row.promotion }}
                  </div>
                  <!-- <div v-if="scope.row.otherInformation">
									ASIN：<span>{{ scope.row.otherInformation }}</span>
								</div> -->
                </div>
                <div v-else>
                  <div v-if="headerRef?.orderType === '-1'">
                    exsd：<span>{{ dateFormat(scope.row.planShipDate) }}</span>
                  </div>
                  <div v-else>
                    exsd：<span>{{ dateFormat(scope.row.mustShipDate) }}</span>
                  </div>
                </div>
              </div>

              <div v-if="currentPlatformCode === 'WALMART' || scope.row.platform === 'WALMART' || scope.row.platformCode === 'WALMART'">
                <div v-if="scope.row.maxShipDate">
                  <span style="font-weight: bolder;color: #515151">最晚发货时间：{{ scope.row.maxShipDate }}</span>
                  <!--										最晚发货时间：{{ scope.row.maxShipDate }}-->
                </div>
                <div v-if="scope.row.maxDeliverDate">
                  <!-- 最迟送达时间：<span style="font-weight: bolder;">{{ scope.row.maxDeliverDate }}</span> -->
                  最迟送达时间：{{ scope.row.maxDeliverDate }}
                </div>
                <div>
                </div>
              </div>

              <div v-if="currentPlatformCode === 'AU_TNW' || scope.row.platform === 'AU_TNW'">
                <b>是否预售：</b>
                <el-tag size="small" :type="scope.row.presale === 1 ? 'success' : 'info'">{{
                    scope.row.presale === 1 ? '是' : '否'
                  }}</el-tag>
              </div>
              <div v-if="currentPlatformCode === 'AU_TNW' || scope.row.platform === 'AU_TNW'">
                <b>label状态：</b>
                <el-tag size="small" :type="scope.row.labelStatus === 1 ? 'success' : 'info'">{{
                    scope.row.labelStatus === 1 ?
                        '已生成' : '未生成' }}</el-tag>
              </div>

              <div><span>label：</span><a v-if="scope.row.labelUrl" :href="scope.row.labelUrl"
                                         target="_blank">{{
                  scope.row.labelUrl }}</a>
                <span v-else>--</span>
              </div>

              <!-- AU_TNW平台特有字段 -->
              <div v-if="currentPlatformCode === 'AU_TNW' && headerRef?.orderType !== '-1'">
                <b>确认状态：</b>
                <el-tag size="small" :type="scope.row.confirmStatus === 1 ? 'success' : 'info'">{{
                    scope.row.confirmStatus === 1
                        ? '已确认' : '未确认' }}</el-tag>
              </div>

              <div><span>买家留言：</span>{{ scope.row.buyerMessage === null ? '--' : scope.row.buyerMessage }}
              </div>

              <!-- 备注和系统信息分组 -->
              <div class="order-notes-section">
                <div v-if="headerRef?.orderType !== '-1' && scope.row.remark"><span
                    style="color: red;font-weight: bold;">客服备注：</span>{{
                    scope.row.remark }}{{ scope.row.remarkLastTime }}</div>
                <div v-if="headerRef?.orderType === '-1' && scope.row.message"><span>系统信息：</span>
                  <span style="color: green;">{{ scope.row.message }}</span>
                </div>
                <div v-if="headerRef?.orderType !== '-1'">系统信息：
                  <span style="color: green;">
										{{ scope.row.message == null || scope.row.message == '' ? '已自动分仓' :
                      scope.row.message }}
									</span>
                </div>
                <div v-if="headerRef?.orderType !== '-1' && scope.row.errorMessage">
                  <span>异常信息：</span>
                  <span style="color: red;">
										{{ scope.row.errorMessage }}
									</span>
                </div>
                <div v-if="scope.row.success && scope.row.success === '1' && (currentPlatformCode === 'EBAY' ||
                scope.row.platform === 'EBAY')">
                  <el-tooltip
                      class="box-item"
                      effect="dark"
                      content="该订单已主动发信"
                      placement="top"
                  >
                    <el-icon :size="20" style="color: #6ec77e">
                      <ChatDotSquare/>
                    </el-icon>
                  </el-tooltip>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <!-- 订单金额分区 -->
        <el-table-column label="订单金额" min-width="140" header-align="center">
          <template #default="scope">
            <div class="cell-block">
              <div><span>订单总金额：</span>{{ scope.row.orderAmount }}</div>
              <div><span>运费：</span>{{ scope.row.salesFreight }}</div>

              <div v-if="scope.row.platformCode === 'AU_HRN' && scope.row.hrnFreightCurrency">
                <span>HRN 运费：</span>{{ scope.row.hrnFreight }} {{scope.row.hrnFreightCurrency}}
              </div>
              <div><span>单价：</span>{{ scope.row.price }}</div>
              <div v-if="orderType !== '-1' && scope.row.platformCode === 'AU_HRN'">
                <span>单价 GST：</span>{{ scope.row.platformFee ? scope.row.platformFee : 0 }}
              </div>
              <div
                  v-if="orderType === '-1' && scope.row.platformFee !== null && scope.row.platformFee !== undefined && scope.row.platformFee !== ''">
                <span v-if="scope.row.platform === 'AU_HRN'">单价 GST：</span>
                <span v-else>平台手续费：</span>
                {{ scope.row.platformFee }}
              </div>
              <div><span>币种：</span>{{ scope.row.currency }}</div>
            </div>
            <div class="cell-block">
              <!--							<div v-if="orderType !== '-1' && scope.row.calculateFreight">-->
              <!--								<span style="color: red;">试算运费：</span>-->
              <!--								<span style="color: red;">{{ scope.row.calculateFreight.toFixed(2) }}</span>-->
              <!--							</div>-->
              <!--							<div v-if="scope.row.calculateFreightPercent"><span style="color: blue;">试算运费占比：</span><span-->
              <!--									style="color: blue;">{{ (scope.row.calculateFreightPercent * 100).toFixed(2)-->
              <!--									}}%</span></div>-->
            </div>
          </template>
        </el-table-column>
        <!-- 发货信息分区 -->
        <el-table-column label="发货信息" min-width="200" header-align="center">
          <template #default="scope">
            <div class="cell-block" style="position:relative;">
              <!-- 分仓和配送方式角标容器 -->
              <div class="badge-container"
                   v-if="headerRef?.orderType === '1' || headerRef?.orderType === ''">
								<span class="push-status-badge" :class="'badge-success'">
									{{ scope.row.deliveryType === false ? '自提' : scope.row.orderClassification ===
                'AMAZON' ? '平台配送' : '仓库配送' }}
								</span>
              </div>
              <div><span>国家：</span>{{ scope.row.country }}</div>
              <div><span>配运仓库：</span>{{ headerRef?.orderType === '-1' ? scope.row.orderDescription
                  : scope.row.warehouse }}
                <el-icon v-if="headerRef?.orderType === '-1' && scope.row.platform === 'WAYFAIR' && scope.row.yicangSyncStatus === 0" @click="handleSingleChangeWarehouse(scope.row)"
                         style="cursor: pointer; margin-left: 8px; color: #409EFF; vertical-align: middle;">
                  <Switch />
                </el-icon>
              </div>

              <div
                  v-if="!(headerRef?.orderType === '-1' && (currentPlatformCode === 'AMAZON' || scope.row.platform === 'AMAZON'))">
                <span>运输方式：</span>{{ scope.row.shippingMethod }}
              </div>
              <div v-if="headerRef?.orderType !== '-1'"><span>仓库单号：</span>{{ scope.row.warehouseOrderId }}
                <el-icon v-if="scope.row.warehouseOrderId" @click="copyText(scope.row.warehouseOrderId)"
                         style="cursor: pointer; margin-left: 8px; color: #409EFF;">
                  <DocumentCopy />
                </el-icon>
              </div>
              <div v-if="headerRef?.orderType !== '-1'">
                <span>物流单号：</span>
                <el-link v-if="scope.row.logisticsUrl"
                         :href="`${scope.row.logisticsUrl}`"
                         target="_blank" type="primary">
                  {{ scope.row.trackingNumberItem }}
                </el-link>
                <el-link  v-else-if="scope.row.trackingNumberItem"
                          :href="`https://www.track718.us/zh-CN/detail?nums=${scope.row.trackingNumberItem}`"
                          target="_blank" type="primary">
                  {{ scope.row.trackingNumberItem }}
                </el-link>
                <el-icon v-if="scope.row.trackingNumberItem"
                         @click="copyText(scope.row.trackingNumberItem)"
                         style="cursor: pointer; margin-left: 8px; color: #409EFF;">
                  <DocumentCopy />
                </el-icon>

              </div>
              <div v-if="headerRef?.orderType !== '-1' && currentPlatformCode === 'FANTASTIC_FURNITURE'">
                <span>物流ID：</span>{{ scope.row.trackingNumber }}
                <el-icon v-if="scope.row.trackingNumber" @click="copyText(scope.row.trackingNumber)"
                         style="cursor: pointer; margin-left: 8px; color: #409EFF;">
                  <DocumentCopy />
                </el-icon>
              </div>
              <div v-if="headerRef?.orderType !== '-1'"><span>承运商编码：</span>{{ scope.row.supplierCode }}
              </div>
              <div v-if="headerRef?.orderType !== '-1'"><span>承运商名称：</span>{{ scope.row.supplierName }}
              </div>
              <div v-if="headerRef?.orderType !== '-1' && scope.row.carrier"><span>Carrier：</span>{{
                  scope.row.carrier }}
              </div>
              <div v-if="headerRef?.orderType !== '-1' && scope.row.shippingService"><span>Shipping
									Service：</span>{{ scope.row.shippingService }}
              </div>
              <div v-if="headerRef?.orderType !== '-1' && scope.row.trackingNumberItem">
                <span>跟踪号回传状态：</span>
                <span style="color: green;"
                      v-if="scope.row.uploadTrackingFlag && scope.row.uploadTrackingFlag === true">
									已回传
								</span>
                <span style="color: red;" v-else>
									未回传
								</span>
              </div>
              <div v-if="scope.row.platform === 'EBAY' || scope.row.platformCode === 'EBAY'">
                <span>平台配送：</span>
                <span v-if="scope.row.specifyWarehouseId === null">-</span>
                <span v-if="scope.row.specifyWarehouseId === 'AU_Pickup'"
                      style="color: red; font-weight: bold">【{{
                    scope.row.specifyWarehouseId
                  }}】</span>
                <span v-else-if="scope.row.specifyWarehouseId === 'AU_StandardDelivery'"
                      style="font-weight: bold">【{{ scope.row.specifyWarehouseId }}】</span>
              </div>
              <div v-if="headerRef?.orderType !== '-1' && scope.row.track718FirstOnlineTime">
                <span>上网时间：</span> <span>{{scope.row.track718FirstOnlineTime}}</span>
              </div>
              <div v-if="headerRef?.orderType !== '-1' && scope.row.track718EstimatedDelivery">
                <span>预计送达时间：</span> <span>{{scope.row.track718EstimatedDelivery}}</span>
              </div>
              <div v-if="headerRef?.orderType !== '-1' && scope.row.track718LastStatus">
                <span>最新物流状态：</span>

                <TrackingPopover :order-item-id="scope.row.orderItemId" :tracking-number="scope.row.trackingNumberItem">
                  <template #default>
                    <!--                    <span style="color: dodgerblue;font-size: 14px;cursor: pointer">{{ scope.row.trackingNumberItem }}</span>-->

                    <!--                    <el-icon-->
                    <!--                        style="cursor: pointer; margin-left: 8px;margin-top: 8px; color: #409EFF;"-->
                    <!--                    >-->
                    <!--                      <View />-->
                    <!--                    </el-icon>-->

                    <span style="color: green ;cursor: pointer" v-if="scope.row.track718LastStatusCode === 40">
									      {{ scope.row.track718LastStatus }}<span v-if="scope.row.track718DeliveredTime ">：{{scope.row.track718DeliveredTime}}</span>
								    </span>

                    <span style="color: #3c8bfa ;cursor: pointer" v-else>
									      {{ scope.row.track718LastStatus }}
								    </span>

                  </template>
                </TrackingPopover>
              </div>


            </div>
          </template>
        </el-table-column>
        <!-- 时间分区 -->
        <el-table-column label="时间" min-width="170" header-align="center">
          <template #default="scope">
            <div class="cell-block">
              <!-- 如果orderType为1，则显示推送时间，反之则显示创建时间e -->
              <div ><span>创建时间：</span>{{ dateTimesFormat(scope.row.createTime) }}</div>

              <div v-if="headerRef?.orderType !== '-1' && scope.row.auditTime">
                <span>审核时间：</span>{{ dateTimesFormat(scope.row.auditTime) }}
              </div>
              <div v-if="headerRef?.orderType !== '-1' && scope.row.deliveryTime"><span>发货时间：</span>{{
                  dateTimesFormat(scope.row.deliveryTime) }}</div>
              <div><span>更新时间：</span>{{ dateTimesFormat(scope.row.updateTime) }}</div>
            </div>
          </template>
        </el-table-column>

        <!-- 操作列 -->
        <el-table-column label="操作" width="120" header-align="center">
          <template #default="scope">
            <div class="operation-buttons">
              <el-button size="small" type="danger" plain
                         @click="rmaCertain(scope.row)">
                RMA管理
              </el-button>
              <el-button size="small" type="danger"
                         plain @click="handleResend(scope.row)">
                重发
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <div class="table-footer">
        <el-pagination :current-page="currentPage" :page-size="pageSize" :total="tableData.total"
                       @current-change="handlePageChange" @size-change="handleSizeChange"
                       layout="total, sizes, prev, pager, next, jumper" :page-sizes="[10, 20, 50, 100, 300, 500]"
                       background/>
      </div>

      <div style="width: 55px;height: 100px;position: absolute;right: 10px;bottom: 90px;z-index: 999999">
        <p class="scroll-button top" @click="scrollToTop">
          <el-icon :size="20">
            <Top/>
          </el-icon>
        </p>
        <p class="scroll-button bottom" style="margin-top: 8px" @click="scrollToBottom">
          <el-icon :size="20">
            <Bottom/>
          </el-icon>
        </p>
      </div>


    </div>
  </div>

  <ResendDialog ref="resendDialogRef" :is-bak-order="true" @success="handleResendSuccess"/>
  <RmaDialogBak ref="rmaDialogRef"/>
  <el-dialog v-model="rmaDialogCertainVisible" :title="'新增RMA工单二次确认'" width="400px">
    <h3 style="color: red">{{ rmaDialogMessage }}</h3>
    <template #footer>
				<span class="dialog-footer">
					<el-button @click="rmaDialogCertainVisible = false">关闭</el-button>
					<el-button type="primary" @click="rmaManage(rowData)">确定</el-button>
				</span>
    </template>
  </el-dialog>
  <!-- SKU信息弹窗 -->
  <el-dialog v-model="skuInfoVisible" width="55%" class="sku-info-dialog">
    <el-tabs v-model="activeName" class="demo-tabs">
      <el-tab-pane label="SKU信息" name="first">
        <!-- 基本信息部分 -->
        <el-card class="sku-info-card" shadow="never">
          <template #header>
            <div class="sku-info-header">
              <el-icon>
                <Goods/>
              </el-icon>
              <span>基本信息</span>
            </div>
          </template>
          <el-row :gutter="20">
            <el-col :span="4">
              <div class="sku-image-container">
                <el-popover placement="top-start" trigger="hover" :persistent="false"
                            v-if="skuInfo.image">
                  <template #reference>
                    <img :src="skuInfo.image" class="sku-image"/>
                  </template>
                  <el-image :src="skuInfo.image" class="sku-image-large"/>
                </el-popover>
                <el-image v-else class="sku-image" :src="$require('empty/noimage40.png')"/>
              </div>
            </el-col>
            <el-col :span="20">
              <el-descriptions :column="3" border>
                <el-descriptions-item label="产品代码">{{ skuInfo.sku }}</el-descriptions-item>
                <el-descriptions-item label="产品名称">{{ skuInfo.name }}</el-descriptions-item>
                <el-descriptions-item label="品类">{{ skuInfo.brandName }}</el-descriptions-item>
                <el-descriptions-item label="重量">{{ skuInfo.weight }}KG</el-descriptions-item>
                <el-descriptions-item label="尺寸">{{ skuInfo.spec }}</el-descriptions-item>
                <el-descriptions-item label="销售状态">
                  <el-tag :type="skuInfo.saleStatus == 0 ? 'success' : 'danger'">
                    {{ skuInfo.saleStatus == 0 ? "在售" : "已下架" }}
                  </el-tag>
                </el-descriptions-item>
                <el-descriptions-item label="申报价值">{{ skuInfo.declareValue }}</el-descriptions-item>
                <el-descriptions-item label="海关申报代码">{{ skuInfo.hsCode }}</el-descriptions-item>
                <el-descriptions-item label="海关品名">{{ skuInfo.declareName }}</el-descriptions-item>
                <el-descriptions-item label="采购负责人">{{ skuInfo.ownerName }}</el-descriptions-item>
                <el-descriptions-item label="采购主管">{{ skuInfo.depteManagerName }}</el-descriptions-item>
                <el-descriptions-item label="售后负责人">{{
                    skuInfo.afterSalesManagerName
                  }}
                </el-descriptions-item>
                <el-descriptions-item label="船务">{{
                    skuInfo.shippingClerkName
                  }}
                </el-descriptions-item>
                <el-descriptions-item label="运营专员">{{
                    skuInfo.operationStaffName
                  }}
                </el-descriptions-item>
                <el-descriptions-item label="运营组长">{{
                    skuInfo.operationLeaderName
                  }}
                </el-descriptions-item>
                <el-descriptions-item label="运营主管">{{
                    skuInfo.operationManagerName
                  }}
                </el-descriptions-item>
              </el-descriptions>
            </el-col>
          </el-row>
        </el-card>
        <!-- 库存信息部分 -->
        <el-card class="sku-info-card" shadow="never">
          <template #header>
            <div class="sku-info-header">
              <el-icon>
                <Box/>
              </el-icon>
              <span>库存信息</span>
            </div>
          </template>
          <el-table :data="skuInfo.details" stripe style="width: 100%">
            <el-table-column align="center" prop="name" label="仓库"/>
            <el-table-column align="center" label="可售库存">
              <template #default="{ row }">
                {{ row.quantity - row.waitOutQty < 0 ? 0 : row.quantity - row.waitOutQty }}
              </template>
            </el-table-column>
            <el-table-column align="center" prop="quantity" label="可用库存"/>
            <el-table-column align="center" prop="waitOutQty" label="待出库库存"/>
            <el-table-column align="center" prop="agePriority" label="高库龄优先" width="120">
              <template #default="{ row }">
									<span v-if="!row.isTotal">
										<span v-if="row.agePriority" class="star-icon">⭐️</span>
										<span v-else class="star-icon-empty">☆</span>
									</span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>
      <el-tab-pane label="相似SKU" name="second">
        <el-table :data="similarSkuInfo" border style="width: 100%">
          <el-table-column label="相似SKU">
            <template #default="scope">
              <span>{{ scope.row.similarSku }}</span>
              <el-icon @click="copyText(scope.row.similarSku)"
                       style="cursor: pointer; margin-left: 8px; color: #409EFF;">
                <DocumentCopy/>
              </el-icon>
            </template>
          </el-table-column>
          <el-table-column prop="stockCount" label="可售库存"/>
          <el-table-column prop="opName" label="操作人"/>
        </el-table>
      </el-tab-pane>
    </el-tabs>


    <template #footer>
				<span class="dialog-footer">
					<el-button @click="skuInfoVisible = false">关闭</el-button>
				</span>
    </template>
  </el-dialog>

  <!-- 批量修改客服备注弹窗 -->
  <el-dialog v-model="batchEditRemarkDialogVisible" title="客服备注" width="500px">
    <div class="batch-edit-top-stat">
      <el-icon class="batch-edit-stat-icon">
        <Edit />
      </el-icon>
      当前共选择了{{ batchEditRemarkList.length }}条订单
    </div>
    <div class="remark-edit-container">
      <!-- 备注类型选择 -->
      <div class="remark-type-selection">
        <el-radio-group v-model="remarkEditType">
          <el-radio :label="1">覆盖客服备注</el-radio>
          <el-radio :label="2">追加客服备注</el-radio>
        </el-radio-group>
      </div>

      <!-- 警告信息 -->
      <div class="remark-warning" v-if="remarkEditType === 1">
        <el-alert title="覆盖备注：若存在历史备注，将会被覆盖；备注为空时，将删除现有备注。" type="warning" :closable="false" show-icon>
        </el-alert>
      </div>
      <div class="remark-warning" v-else-if="remarkEditType === 2">
        <el-alert title="追加备注：新备注将追加在历史备注后面；备注为空时，历史备注无变动。" type="warning" :closable="false" show-icon>
        </el-alert>
      </div>

      <!-- 备注输入框 -->
      <div class="remark-input-container">
        <el-input v-model="batchRemarkContent" type="textarea" :autosize="{ minRows: 4, maxRows: 8 }"
                  placeholder="请输入客服备注内容" style="white-space: normal; word-break: break-all;" />
      </div>
    </div>
    <template #footer>
				<span class="dialog-footer">
					<el-button @click="batchEditRemarkDialogVisible = false">关闭</el-button>
					<el-button type="primary" @click="saveBatchUpdateRemark">确定</el-button>
				</span>
    </template>
  </el-dialog>
</template>

<script setup>
import {computed, onMounted, onUnmounted, reactive, ref, watch} from 'vue';
import orderListApi from '@/api/amazon/order/orderListApi.js';
import {getProgressingWorkOrderCount} from '@/api/amazon/order/workOrder.js';
import {listDictsByCode} from '@/api/sys/admin/dict.js';
import {dateFormat, dateTimesFormat} from '@/utils/index.js';
import {ElMessage} from 'element-plus';
import {
  Bottom,
  Box,
  DocumentCopy,
  Switch,
  Top,
  Van,
  View, ChatDotSquare, Goods, Edit
} from '@element-plus/icons-vue'
import Header from "./header.vue";
import {useRouter} from "vue-router";
import {useWebSocketStore} from "@/api/erp/ws/websocketService"
import ResendDialog from "@/views/amazon/order/order_manager/components/resend_dialog.vue";
import RmaDialogBak from "@/views/erp/work/order/components/rma_dialog_bak.vue";

const router = useRouter();

const props = defineProps({
  platformCode: {
    type: String,
    default: ''
  },
  routeOrderId: {
    type: [String, Array],
    default: ''
  }
})

// 计算当前有效的平台代码
const currentPlatformCode = computed(() => {
  // 从headerRef获取选中的平台（如果是ALL平台且选择了具体平台）
  if (props.platformCode === 'ALL') {
    if (headerRef.value?.selectedPlatforms && headerRef.value.selectedPlatforms.length > 0) {
      // 对于多选，返回第一个平台用于单平台API调用
      return headerRef.value.selectedPlatforms[0]
    } else {
      // ALL平台下未选择时返回null
      return null
    }
  }
  // 否则使用props传入的平台代码
  return props.platformCode
})

// 获取多平台查询参数
function getPlatformCodesForQuery() {
  if (props.platformCode === 'ALL') {
    if (headerRef.value?.selectedPlatforms && headerRef.value.selectedPlatforms.length > 0) {
      return headerRef.value.selectedPlatforms
    } else {
      // ALL平台下未选择时返回空数组
      return []
    }
  }
  return [props.platformCode]
}


// 预售类型，1=预售，0=非预售
const presaleType = ref('0')
// 是否为配件订单
const accessoryFlag = ref(false)
// 订单类型（-1为原始订单）
const orderType = ref('-1')

const rowData = ref(null)

// 表格数据
const tableData = reactive({records: [], total: 0})
const loading = ref(false)
const headerRef = ref(null)
const globalTable = ref(null)
const tableRef = ref(null)
let rmaDialogRef = ref()
let ebaySiteMessageRef = ref()
const batchEditRemarkDialogVisible = ref(false)
const remarkEditType = ref(1) // 1: 覆盖, 2: 追加
let showResultRef = ref()
const batchEditRemarkList = ref([])
const batchRemarkContent = ref('') // 批量备注内容
let resendDialogRef = ref()
let platformSkuRelationRef = ref()
let pageContainer = ref(null)

// 平滑滚动到顶部
const scrollToTop = () => {
  tableRef.value?.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

// 平滑滚动到底部
const scrollToBottom = () => {
  tableRef.value?.scrollTo({
    top: 3888888,
    behavior: 'smooth'
  })
}

// 转仓相关
const tnwWarehouseCodes = ref([])

// 单个订单切换仓库相关
const singleWarehouseDialogVisible = ref(false)
const singleSelectedWarehouse = ref('')
const currentChangeWarehouseOrder = ref(null)

const activeName = ref("first")

// 手工建单相关
const manualOrderDialogVisible = ref(false)
const manualOrderForm = ref({
  platform: '',
  orderId: '',
  orderDate: '',
  planShipDate: '',
  orderAmount: 0,
  salesFreight: 0,
  platformFee: 0,
  currency: '',
  skuList: [{
    sku: '',
    price: 0,
    quantity: 1
  }],
  orderDescription: '',
  country: '',
  province: '',
  city: '',
  street1: '',
  street2: '',
  zipcode: '',
  company: '',
  name: '',
  email: '',
  phone: '',
  supplierName: '',
  trackingNumber: '',
  referenceCode: '',
  orderClassification: '',
  platformOrderId: '',
  salesChannel: '',
  orderLabel: '',
  presale: 0,
  deliveryType: true,
  buyerId: '',
  buyerMessage: '',
  site: ''
})

// 仓库SKU下拉选项相关
const skuOptions = ref([])
const skuLoading = ref(false)

// 平台SKU下拉选项相关
const platformSkuOptions = ref([])

function getAddress(row) {
  // 数据存在时才拼接
  const parts = [
    row.name || '',
    row.phone ? `(${row.phone})` : '',
    row.company || '',
    row.street1 || '',
    row.street2 || '',
    row.houseNumber || '',
    row.city || '',
    row.province || '',
    row.zipcode || '',
    row.country || ''
  ];

  // 过滤空值并用空格连接
  return parts.filter(Boolean).join(' ');
}

function getAddressForCopy(row) {
  const cityStateZip = [row.city, row.province, row.zipcode].filter(Boolean).join(', ')

  const parts = [
    row.name ? `${row.name}` + (row.phone ? ` (${row.phone}) ` : '') : '',
    row.company ? `${row.company}` : '',
    row.street1 ? `${row.street1}` : '',
    row.street2 ? `${row.street2}` : '',
    row.houseNumber ? `${row.houseNumber}` : '',
    cityStateZip,
    row.country ? `${row.country}` : ''
  ]

  // 过滤空值并按属性换行，便于粘贴到物流系统
  return parts.filter(Boolean).join('\n')
}

// 选择行变化
const selectRows = ref([])

// 计算选中订单的ID列表
const selectedOrderIds = computed(() => {
  return selectRows.value.map(row => row.id)
})

// 分页相关
const currentPage = ref(1)
const pageSize = ref(50)

const skuInfoVisible = ref(false)

const rmaDialogCertainVisible = ref(false)
const rmaDialogMessage = ref('')

// 国家下拉选项
const countryOptions = ref([]);
// 币种下拉选项
const currencyOptions = ref([]);

const wayfairWarehouse = ref([])

const ws = ref(null)


// 保存批量修改客服备注
async function saveBatchUpdateRemark() {
  try {
    // 构建新的入参格式
    const params = {
      editType: remarkEditType.value,
      remark: batchRemarkContent.value,
      idList: batchEditRemarkList.value.map(item => item.id)
    }

    let userName = localStorage.getItem("userName");
    let str = new Date().format("yyyy-MM-dd hh:mm:ss")
    let updateRemark = batchRemarkContent.value
    let remarkUpdateTime = " [" + userName + " " + str + "]"

    const res = await orderListApi.batchUpdateOrderBakRemark(params)
    if (res.code === '200' || res.code === '201') {
      ElMessage.success('修改成功')
      // 清空勾选
      // clearTableSelection()

      for (let item of selectRows.value) {
        item.remarkLastTime = remarkUpdateTime;
        if (remarkEditType.value === 2) {
          if (item.remark) {
            item.remark = item.remark + ";" + updateRemark
          } else {
            item.remark = updateRemark
          }
        } else {
          item.remark = updateRemark
        }
      }
      // refreshTable()
    } else {
      ElMessage.error(res.msg || '修改失败')
    }
  } catch (e) {
    ElMessage.error('修改失败')
  } finally {
    batchEditRemarkDialogVisible.value = false
  }
}

onMounted(async () => {
  listDictsByCode("WAYFAIR_WAREHOUSE_MAP").then(res => {
    wayfairWarehouse.value = res.data
  })

  // 初始检查一次
  try {
    // 获取国家列表
    const countryRes = await orderListApi.getCountryList();
    if (countryRes.code === '200' || countryRes.code === '201') {
      countryOptions.value = countryRes.data.map(item => ({
        label: item.name,
        value: item.code
      }));
    }

    // 获取币种列表
    const currencyRes = await orderListApi.getCurrencyList();
    if (currencyRes.code === '200' || currencyRes.code === '201') {
      currencyOptions.value = currencyRes.data.map(item => ({
        label: item.name || item.code,
        value: item.code
      }));
    }

    // 获取TNW仓库代码列表
    const tnwWarehouseRes = await orderListApi.getTnwWarehouseCodes();
    if (tnwWarehouseRes.code === '200' || tnwWarehouseRes.code === '201') {
      tnwWarehouseCodes.value = tnwWarehouseRes.data || [];
    }
  } catch (e) {
    countryOptions.value = [];
    currencyOptions.value = [];
  }
});

// 监听平台变化
watch(() => props.platformCode, (newVal) => {
  if (newVal) {
    // 只在AU_TNW平台时设置预售状态
    presaleType.value = newVal === 'AU_TNW' ? '0' : ''

    // 重置Header组件的搜索条件
    if (headerRef.value) {
      headerRef.value.initSearchParams()
    }

    // 重置分页
    if (globalTable.value) {
      globalTable.value.resetPagination()
    }
  }
}, {immediate: true})

// 处理表格数据加载
function getdataArea(rows) {
  const queryParams = {
    ...rows,
    // 使用传入的platformCodes，如果没有则根据props生成
    platformCodes: rows.platformCodes || getPlatformCodesForQuery(),
    currentpage: 1,
    pagesize: pageSize.value
  }

  // 更新orderType，如果没有传入status，默认为'-1'（原始订单）
  // 特殊处理：当existOriginalOrder为false且status有值时，表示是ERP历史订单的状态筛选
  if (rows.existOriginalOrder === false && rows.status !== undefined) {
    orderType.value = ''  // ERP历史订单
  } else {
    orderType.value = rows.status !== undefined ? rows.status : '-1'
  }

  if (props.platformCode !== 'ALL' && currentPlatformCode.value === 'AU_TNW') {
    if (orderType.value === '-1') {
      if (presaleType.value === '2') {
        queryParams.presale = null
        queryParams.accessoryFlag = 'true'
      } else {
        queryParams.presale = presaleType.value
      }
    } else {
      queryParams.presale = null
      // 当orderType不为'-1'时，也需要传递accessoryFlag参数
      // 确保accessoryFlag是布尔值（radio-button的label是字符串，需要转换）
      queryParams.accessoryFlag = accessoryFlag.value === 'true' || accessoryFlag.value === true
    }
  }

  currentPage.value = 1 // 重置页码
  loadTableDataDirectly(queryParams)
}


// ==================== 智能请求优化方案 ====================
// 解决并发请求导致的"加载订单数据失败"问题
//
// 优化策略：
// 1. 智能防抖：区分用户主动操作和自动触发
// 2. 请求取消：取消之前未完成的请求
// 3. 请求ID标识：确保只处理最新请求的响应
// 4. 资源清理：组件卸载时清理所有资源
// ====================================================

// 请求控制相关变量
let currentRequestController = null // 当前请求的控制器
let requestDebounceTimer = null // 防抖定时器
const REQUEST_DEBOUNCE_DELAY = 150 // 减少防抖延迟时间（毫秒）
let requestId = 0 // 请求ID，用于标识请求
let lastRequestTime = 0 // 上次请求时间
const MIN_REQUEST_INTERVAL = 100 // 最小请求间隔（毫秒）

// 直接加载表格数据（智能版本）
function loadTableDataDirectly(requestParams, options = {}) {
  const {
    immediate = false,  // 是否立即执行（用户主动操作）
    debounce = true     // 是否使用防抖
  } = options

  const currentTime = Date.now()


  // 如果是立即执行模式（用户主动点击等）
  if (immediate) {
    // 清除防抖定时器
    if (requestDebounceTimer) {
      clearTimeout(requestDebounceTimer)
      requestDebounceTimer = null
    }
    executeTableDataRequest(requestParams)
    return
  }

  // 如果距离上次请求时间很短，使用防抖
  if (debounce && (currentTime - lastRequestTime < MIN_REQUEST_INTERVAL)) {
    // 清除之前的防抖定时器
    if (requestDebounceTimer) {
      clearTimeout(requestDebounceTimer)
    }

    // 使用防抖机制
    requestDebounceTimer = setTimeout(() => {
      executeTableDataRequest(requestParams)
    }, REQUEST_DEBOUNCE_DELAY)
  } else {
    // 直接执行请求
    executeTableDataRequest(requestParams)
  }
}

function clickWorkOrderTag(orderId) {
  router.push({
    path: '/erp/work/order',
    query: {
      title: '工单管理',
      path: '/erp/work/order',
      wOId: orderId,
    }
  })
}

// 执行实际的表格数据请求
function executeTableDataRequest(requestParams) {
  // 更新请求时间
  lastRequestTime = Date.now()

  // 生成新的请求ID
  const currentRequestId = ++requestId

  // 取消之前的请求
  if (currentRequestController) {
    currentRequestController.abort()
  }

  // 创建新的请求控制器
  currentRequestController = new AbortController()

  loading.value = true

  // 添加existOriginalOrder参数（如果requestParams中没有的话）
  const params = {
    ...requestParams,
    existOriginalOrder: requestParams.existOriginalOrder !== undefined
        ? requestParams.existOriginalOrder
        : orderType.value === '-1'
  }

  // 添加请求取消信号
  const requestConfig = {
    // 如果API支持AbortController，则添加signal
    ...(currentRequestController && {signal: currentRequestController.signal})
  }


  // 调用API时传入配置
  const apiCall = requestConfig.signal
      ? orderListApi.getOrderBakList(params, requestConfig)
      : orderListApi.getOrderBakList(params)
  loading.value = true;
  apiCall.then(res => {
    loading.value = false
    // 检查请求是否已过期（被新请求替代）
    if (currentRequestId !== requestId) {
      console.log('请求已过期，忽略响应')
      return
    }

    // 检查请求是否被取消
    if (currentRequestController && currentRequestController.signal.aborted) {
      return
    }
    if (res.code === '200' || res.code === '201') {
      if (Array.isArray(res.data)) {
        tableData.records = res.data
        tableData.total = res.total || res.data.length
      } else {
        tableData.records = []

        tableData.total = 0
      }
    } else {
      tableData.records = []
      tableData.total = 0
      if (res.msg) {
        ElMessage.warning(res.msg)
      }
    }
  })
      .catch(error => {
        loading.value = false
        // 检查请求是否已过期
        if (currentRequestId !== requestId) {
          console.log('请求已过期，忽略错误')
          return
        }

        // 如果是请求被取消，不显示错误信息
        if (error.name === 'AbortError' || (currentRequestController && currentRequestController.signal.aborted)) {
          console.log('请求被取消')
          return
        }

        console.error('加载订单数据失败:', error)
        ElMessage.error('加载订单数据失败')
        tableData.records = []
        tableData.total = 0
      })
      .finally(() => {
        // 只有当前请求才更新loading状态
        if (currentRequestId === requestId) {
          loading.value = false
        }

        // 清理当前请求控制器
        if (currentRequestController && !currentRequestController.signal.aborted) {
          currentRequestController = null
        }
      })
}

// 导出订单
function downloadOrderXlsx(rows) {
  const exportParams = {
    ...rows,
    platformCode: props.platformCode
  }

  if (props.platformCode === 'AU_TNW') {
    exportParams.presale = presaleType.value
  }

  orderListApi.downloadOrderList(exportParams)
}

// 选择行变化
function selectionChange(rows) {
  selectRows.value = rows
}

// 处理单个订单切换仓库
function handleSingleChangeWarehouse(row) {
  currentChangeWarehouseOrder.value = row
  singleSelectedWarehouse.value = ''
  singleWarehouseDialogVisible.value = true
}

// 获取正确的状态值
function getCorrectStatus() {
  // 直接从headerRef获取当前的状态信息，这样更准确
  if (!headerRef.value) {
    return undefined
  }

  const headerOrderType = headerRef.value.orderType
  const headerErpOrderStatus = headerRef.value.erpOrderStatus

  if (headerOrderType === '-1') {
    // 原始订单，不需要status参数
    return undefined
  } else if (headerOrderType === '' && headerErpOrderStatus) {
    // ERP历史订单，从headerRef中获取ERP状态
    return headerErpOrderStatus
  } else if (headerOrderType === '') {
    // ERP历史订单但没有选择具体状态
    return undefined
  } else {
    // 具体的订单状态，直接使用headerOrderType的值
    return headerOrderType
  }
}

// 通用函数：获取当前所有查询参数
function getCurrentQueryParams(extraParams = {}) {
  const baseParams = {
    currentpage: 1,
    pagesize: pageSize.value,
    platformCodes: getPlatformCodesForQuery(),
    existOriginalOrder: headerRef.value?.orderType === '-1',
    status: getCorrectStatus(),
    // 以下为headerRef的所有搜索条件
    orderId: headerRef.value?.orderId,
    platformSku: headerRef.value?.platformSku,
    name: headerRef.value?.name,
    platformOrderId: headerRef.value?.platformOrderId,
    warehouseOrderId: headerRef.value?.warehouseOrderId,
    trackingNumber: headerRef.value?.trackingNumber,
    uploadTrackingFlag: headerRef.value?.uploadTrackingFlag,
    orderTagId: headerRef.value?.orderTagId,
    buyerMsgFlag: headerRef.value?.buyerMsgFlag,
    orderDescription: headerRef.value?.orderDescription,
    labelStatus: headerRef.value?.labelStatus,
    orderType: headerRef.value?.orderType,
    timeType: headerRef.value?.timeType,
    operatorType: headerRef.value?.operatorType,
    pushStatus: headerRef.value?.pushStatus === null ? undefined : Number(headerRef.value?.pushStatus),
    orderItemId: headerRef.value?.orderItemId,
    warehouseSku: headerRef.value?.warehouseSku,
    orderCategory: headerRef.value?.orderCategory === null ? undefined : Number(headerRef.value?.orderCategory),
    startTime: headerRef.value?.dateRange && headerRef.value.dateRange.length > 0 ? headerRef.value.dateRange[0] : '',
    endTime: headerRef.value?.dateRange && headerRef.value.dateRange.length > 1 ? headerRef.value.dateRange[1] : '',
    warehouseIdList: headerRef.value?.warehouseIdList,
    supplierCodes: headerRef.value?.supplierCodes,
    buyerIdList: headerRef.value?.buyerIdList,
    salesChannel: headerRef.value?.salesChannel,
    country: headerRef.value?.country,
    skuRelationFlag: headerRef.value?.skuRelationFlag,
    shipByDate: headerRef.value?.shipByDate,
    originalWarehouse: headerRef.value?.originalWarehouse,
    supplierName: headerRef.value?.supplierName,
    orderClassification: headerRef.value?.orderClassification,
    promotion: headerRef.value?.promotion
  }

  // 当平台为AU_HRN且operatorType不为空时，确保operatorType条件被带入查询
  if (currentPlatformCode.value === 'AU_HRN' && headerRef.value?.operatorType) {
    baseParams.operatorType = headerRef.value.operatorType
  }

  // 合并额外的参数
  const mergedParams = {...baseParams, ...extraParams}

  // AU_TNW平台的特殊处理：根据orderType决定presale参数的传递逻辑
  // 如果isAllPlatform=true时，不需要传accessoryFlag参数
  if (props.platformCode !== 'ALL' && currentPlatformCode.value === 'AU_TNW') {
    if (headerRef.value?.orderType === '-1') {
      // orderType为'-1'时，根据presaleType决定是否传递presale参数
      if (presaleType.value === '2') {
        mergedParams.presale = null
        mergedParams.accessoryFlag = 'true'
      } else {
        mergedParams.presale = presaleType.value
      }
    } else {
      // orderType不为'-1'时，presale不传值
      mergedParams.presale = null
      // 如果extraParams中没有accessoryFlag，则使用当前的accessoryFlag.value
      if (extraParams.accessoryFlag === undefined) {
        // 确保accessoryFlag是布尔值（radio-button的label是字符串，需要转换）
        mergedParams.accessoryFlag = accessoryFlag.value === 'true' || accessoryFlag.value === true
      }
      // 如果extraParams中已有accessoryFlag，则保持不变（已通过...extraParams合并）
    }
  }

  return mergedParams
}

// 处理分页变化
function handlePageChange(page) {
  currentPage.value = page
  const queryParams = {
    currentpage: page,
    pagesize: pageSize.value,
    platformCodes: getPlatformCodesForQuery(),
    existOriginalOrder: headerRef.value?.orderType === '-1',
    // 添加当前订单状态
    status: getCorrectStatus(),
    // 以下为headerRef的所有搜索条件
    orderId: headerRef.value?.orderId,
    platformSku: headerRef.value?.platformSku,
    name: headerRef.value?.name,
    platformOrderId: headerRef.value?.platformOrderId,
    warehouseOrderId: headerRef.value?.warehouseOrderId,
    trackingNumber: headerRef.value?.trackingNumber,
    uploadTrackingFlag: headerRef.value?.uploadTrackingFlag,
    orderTagId: headerRef.value?.orderTagId,
    buyerMsgFlag: headerRef.value?.buyerMsgFlag,
    orderDescription: headerRef.value?.orderDescription,
    labelStatus: headerRef.value?.labelStatus,
    orderType: headerRef.value?.orderType,
    timeType: headerRef.value?.timeType,
    operatorType: headerRef.value?.operatorType,
    pushStatus: headerRef.value?.pushStatus === null ? undefined : Number(headerRef.value?.pushStatus),
    // 添加其他搜索条件
    orderItemId: headerRef.value?.orderItemId,
    warehouseSku: headerRef.value?.warehouseSku,
    orderCategory: headerRef.value?.orderCategory === null ? undefined : Number(headerRef.value?.orderCategory),
    startTime: headerRef.value?.dateRange && headerRef.value.dateRange.length > 0 ? headerRef.value.dateRange[0] : '',
    endTime: headerRef.value?.dateRange && headerRef.value.dateRange.length > 1 ? headerRef.value.dateRange[1] : '',
    warehouseIdList: headerRef.value?.warehouseIdList,
    supplierCodes: headerRef.value?.supplierCodes,
    buyerIdList: headerRef.value?.buyerIdList,
    salesChannel: headerRef.value?.salesChannel,
    country: headerRef.value?.country,
    skuRelationFlag: headerRef.value?.skuRelationFlag,
    shipByDate: headerRef.value?.shipByDate,
    originalWarehouse: headerRef.value?.originalWarehouse,
    supplierName: headerRef.value?.supplierName,
    orderClassification: headerRef.value?.orderClassification,
    promotion: headerRef.value?.promotion
  }

  // 当平台为AU_HRN且operatorType不为空时，确保operatorType条件被带入查询
  if (currentPlatformCode.value === 'AU_HRN' && headerRef.value?.operatorType) {
    queryParams.operatorType = headerRef.value.operatorType
  }

  if (props.platformCode !== 'ALL' && props.platformCode === 'AU_TNW') {
    // 当orderType为'-1'时，根据presaleType决定是否传递presale参数
    if (headerRef.value?.orderType === '-1') {
      if (presaleType.value === '2') {
        queryParams.presale = null
        queryParams.accessoryFlag = 'true'
      } else {
        queryParams.presale = presaleType.value
      }
    } else {
      // 当orderType不为'-1'时，presale不传值
      queryParams.presale = null
      // 确保accessoryFlag是布尔值（radio-button的label是字符串，需要转换）
      queryParams.accessoryFlag = accessoryFlag.value === 'true' || accessoryFlag.value === true
    }
  }

  loadTableDataDirectly(queryParams, {immediate: true}) // 用户主动分页，立即执行
}

// 处理每页条数变化
function handleSizeChange(size) {
  pageSize.value = size
  currentPage.value = 1 // 重置到第一页
  const queryParams = {
    currentpage: 1,
    pagesize: size,
    platformCodes: getPlatformCodesForQuery(),
    existOriginalOrder: headerRef.value?.orderType === '-1',
    // 添加当前订单状态
    status: getCorrectStatus(),
    // 以下为headerRef的所有搜索条件
    orderId: headerRef.value?.orderId,
    platformSku: headerRef.value?.platformSku,
    name: headerRef.value?.name,
    platformOrderId: headerRef.value?.platformOrderId,
    warehouseOrderId: headerRef.value?.warehouseOrderId,
    trackingNumber: headerRef.value?.trackingNumber,
    uploadTrackingFlag: headerRef.value?.uploadTrackingFlag,
    orderTagId: headerRef.value?.orderTagId,
    buyerMsgFlag: headerRef.value?.buyerMsgFlag,
    orderDescription: headerRef.value?.orderDescription,
    labelStatus: headerRef.value?.labelStatus,
    orderType: headerRef.value?.orderType,
    timeType: headerRef.value?.timeType,
    operatorType: headerRef.value?.operatorType,
    pushStatus: headerRef.value?.pushStatus === null ? undefined : Number(headerRef.value?.pushStatus),
    // 添加其他搜索条件
    orderItemId: headerRef.value?.orderItemId,
    warehouseSku: headerRef.value?.warehouseSku,
    orderCategory: headerRef.value?.orderCategory === null ? undefined : Number(headerRef.value?.orderCategory),
    startTime: headerRef.value?.dateRange && headerRef.value.dateRange.length > 0 ? headerRef.value.dateRange[0] : '',
    endTime: headerRef.value?.dateRange && headerRef.value.dateRange.length > 1 ? headerRef.value.dateRange[1] : '',
    warehouseIdList: headerRef.value?.warehouseIdList,
    supplierCodes: headerRef.value?.supplierCodes,
    buyerIdList: headerRef.value?.buyerIdList,
    salesChannel: headerRef.value?.salesChannel,
    country: headerRef.value?.country,
    skuRelationFlag: headerRef.value?.skuRelationFlag,
    shipByDate: headerRef.value?.shipByDate,
    originalWarehouse: headerRef.value?.originalWarehouse,
    supplierName: headerRef.value?.supplierName,
    orderClassification: headerRef.value?.orderClassification,
    promotion: headerRef.value?.promotion
  }

  // 当平台为AU_HRN且operatorType不为空时，确保operatorType条件被带入查询
  if (currentPlatformCode.value === 'AU_HRN' && headerRef.value?.operatorType) {
    queryParams.operatorType = headerRef.value.operatorType
  }

  if (props.platformCode !== 'ALL' && props.platformCode === 'AU_TNW') {
    // 当orderType为'-1'时，根据presaleType决定是否传递presale参数
    if (headerRef.value?.orderType === '-1') {
      if (presaleType.value === '2') {
        queryParams.presale = null
        queryParams.accessoryFlag = 'true'
      } else {
        queryParams.presale = presaleType.value
      }
    } else {
      // 当orderType不为'-1'时，presale不传值
      queryParams.presale = null
      // 确保accessoryFlag是布尔值（radio-button的label是字符串，需要转换）
      queryParams.accessoryFlag = accessoryFlag.value === 'true' || accessoryFlag.value === true
    }
  }

  loadTableDataDirectly(queryParams, {immediate: true}) // 用户主动分页，立即执行
}

async function rmaCertain(row) {
  try {
    rowData.value = row
    getProgressingWorkOrderCount(row.orderId).then(res => {
      if (res.data && Object.keys(res.data).length > 0) {
        rmaDialogCertainVisible.value = true
        if (res.data[0] > 0) {
          rmaDialogMessage.value = '当前订单存在待处理的工单，是否继续创建工单？'
        } else if (res.data[1] > 0) {
          rmaDialogMessage.value = '当前订单存在处理中的工单，是否继续创建工单？'
        } else if (res.data[3] > 0) {
          rmaDialogMessage.value = '当前订单存在不了了之的工单，是否继续创建工单？'
        } else if (res.data[2] > 0) {
          rmaDialogMessage.value = '当前订单存在已完成的工单，是否继续创建工单？'
        } else if (res.data[4] > 0) {
          rmaDialogMessage.value = '当前订单存在待退款的工单，是否继续创建工单？'
        } else if (res.data[5] > 0) {
          rmaDialogMessage.value = '当前订单存在待补发配件的工单，是否继续创建工单？'
        }
      } else {
        rmaManage()
      }
    })
  } catch (error) {
    console.error('打开RMA管理对话框失败:', error)
  }
}

// 处理RMA管理
async function rmaManage() {
  try {
    // 打开RMA管理对话框
    rmaDialogCertainVisible.value = false
    rmaDialogMessage.value = ''
    rmaDialogRef.value.state.dialogVisible = true
    rmaDialogRef.value.state.rowData = rowData.value
  } catch (error) {
    console.error('打开RMA管理对话框失败:', error)
  }
}

// 处理eBay站点消息
async function ebaySiteMessage(row) {
  try {
    // 打开eBay站点消息对话框
    ebaySiteMessageRef.value.state.dialogVisible = true
    ebaySiteMessageRef.value.state.rowData = row
    if (selectRows.value.length > 0 && (row === null || row === undefined)) {
      ebaySiteMessageRef.value.state.orderIds = [...selectRows.value]
    }
  } catch (error) {
    console.error('打开eBay站点消息对话框失败:', error)
  }
}

async function handleResend(row) {
  try {
    resendDialogRef.value.state.resendDialogVisible = true
    resendDialogRef.value.state.rowData = row
  } catch (error) {
    console.error('打开重发订单对话框失败:', error)
  }
}

function handleResendSuccess() {
  const params = getCurrentQueryParams({currentpage: currentPage.value})
  getdataArea(params)
}

// 暴露方法给父组件
defineExpose({
  getdataArea,
  downloadOrderXlsx,
  loadTableData: loadTableDataDirectly
})

const skuInfo = ref({})
const similarSkuInfo = ref({})

// 订单状态映射
const orderStatusMap = {
  1: {text: '待发货审核', type: 'primary'},    // 蓝色
  2: {text: '待发货', type: 'warning'}, // 黄色
  3: {text: '已发货', type: 'success'},        // 绿色
  4: {text: '问题件', type: 'danger'},         // 红色
  5: {text: '缺货', type: 'info'},            // 灰色
  6: {text: '冻结', type: 'dark'},            // 深色
  7: {text: '作废', type: 'danger'}           // 红色
}

async function showSkuInfo(sku, name) {
  orderListApi.showSkuInfo(sku).then(res => {
    skuInfoVisible.value = true
    activeName.value = name
    skuInfo.value = res.data.inventoryListVOS
    similarSkuInfo.value = res.data.similarSkuRelationVOS
  })
}

function handleCalculatorClick(row) {
  let sku = row.sku;
  if (!sku) {
    sku = row.orderItemSkuList?.[0]?.platformSku;
  }
  if (!sku) {
    ElMessage.error("sku不存在");
    return
  }
  let zipCode = row.zipcode;
  orderListApi.handleCalculatorFee({hrnSku: sku, zipCode}).then(res => {
    if (res.code === '201') {
      let data = res.data
      row["iosCode"] = data.isocode
      row["logisticsFee"] = data.logisticsFee
    }
  }).catch(e => {
    ElMessage.error(er.msg)
  })


}

// 显示平台SKU关联仓库SKU弹窗
function showPlatformSkuRelation(platformCode, platformSku) {
  if (platformSkuRelationRef.value) {
    platformSkuRelationRef.value.openDialog(platformCode, platformSku)
  }
}

// 通用的清空表格勾选方法
function clearTableSelection() {
  if (tableRef.value && tableRef.value.clearSelection) {
    tableRef.value.clearSelection()
  }
  // 同时清空selectRows
  selectRows.value = []
}

onMounted(() => {
  ws.value = useWebSocketStore();
//链接WebSocket
  ws.value.connect();
  //监听后端WebSocktet消息
  ws.value.onMessage(handleWebSocketMessage)
})

// 组件卸载时关闭WebSocket连接
onUnmounted(() => {
  if (ws.value) {
    ws.value.disconnect()
    console.log('组件卸载，已关闭WebSocket连接')
  }
})

function handleWebSocketMessage(event) {
  //有信息就弹框
  if (event && event.msgType === 'pushOrder') {
    showResultRef.value.show("操作提示")
    showResultRef.value.handlerMsg(event)
  }
}


// 显示批量修改客服备注弹窗
function showBatchEditRemarkDialog() {
  batchEditRemarkList.value = selectRows.value.map(row => ({
    id: row.id,
    orderId: row.orderId,
    orderItemId: row.orderItemId,
    remark: row.remark,
  }))
  // 重置表单数据
  batchRemarkContent.value = ''
  batchEditRemarkDialogVisible.value = true
}


// 显示手工建单弹窗
async function showManualOrderDialog() {
  // 重置表单数据
  manualOrderForm.value = {
    platform: currentPlatformCode.value || '',
    orderId: '',
    orderDate: '',
    planShipDate: '',
    orderAmount: '',
    salesFreight: '',
    platformFee: '',
    currency: '',
    skuList: [{
      sku: '',
      price: '',
      quantity: ''
    }],
    orderDescription: '',
    country: '',
    province: '',
    city: '',
    street1: '',
    street2: '',
    zipcode: '',
    company: '',
    name: '',
    email: '',
    phone: '',
    supplierName: '',
    trackingNumber: '',
    referenceCode: '',
    orderClassification: '',
    platformOrderId: '',
    salesChannel: '',
    orderLabel: '',
    presale: 0,
    deliveryType: true,
    buyerId: '',
    buyerMessage: '',
    site: ''
  }

  // 初始化SKU选项
  await loadSkuOptions()

  // 清空平台SKU选项
  platformSkuOptions.value = []

  manualOrderDialogVisible.value = true
}

// 加载SKU选项
async function loadSkuOptions() {
  try {
    skuLoading.value = true
    const res = await orderListApi.getSkuRelationList({
      platformCode: currentPlatformCode.value,
      materialSku: ''
    })
    if (res.code === '200' || res.code === '201') {
      skuOptions.value = res.data.map(item => ({
        value: item.warehouseSku || item.materialSku,
        label: item.warehouseSku || item.materialSku,
        platformSku: item.variantSku || item.platformSku
      }))
    }
  } catch (error) {
    console.error('获取SKU列表失败:', error)
    skuOptions.value = []
  } finally {
    skuLoading.value = false
  }
}

// 组件卸载时清理资源
onUnmounted(() => {
  // 取消当前请求
  if (currentRequestController) {
    currentRequestController.abort()
    currentRequestController = null
  }

  // 清除防抖定时器
  if (requestDebounceTimer) {
    clearTimeout(requestDebounceTimer)
    requestDebounceTimer = null
  }
})

// 复制方法
const copyText = (text, successMessage = '复制成功') => {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text)
        .then(() => {
          ElMessage.success(successMessage);
        })
        .catch(() => {
          fallbackCopyTextToClipboard(text, successMessage);
        });
  } else {
    fallbackCopyTextToClipboard(text, successMessage);
  }
};

const copyTrackingNoByOrderId = async (orderId) => {
  if (!orderId) {
    ElMessage.warning('订单号不存在，无法复制物流单号');
    return;
  }
  try {
    const res = await orderListApi.getTrackingNumbers(orderId);
    const trackingNo = typeof res?.data === 'string' ? res.data : '';
    if (!trackingNo) {
      ElMessage.warning('未查询到物流单号');
      return;
    }
    copyText(trackingNo, '复制物流跟踪号成功');
  } catch (error) {
    console.error('复制物流单号失败:', error);
    ElMessage.error('复制物流单号失败');
  }
};

function fallbackCopyTextToClipboard(text, successMessage = '复制成功') {
  const textArea = document.createElement("textarea");
  textArea.value = text;

  // 避免影响页面布局
  textArea.style.position = "fixed";
  textArea.style.top = 0;
  textArea.style.left = 0;
  textArea.style.width = "2em";
  textArea.style.height = "2em";
  textArea.style.padding = 0;
  textArea.style.border = "none";
  textArea.style.outline = "none";
  textArea.style.boxShadow = "none";
  textArea.style.background = "transparent";

  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();

  try {
    const successful = document.execCommand('copy');
    if (successful) {
      ElMessage.success(successMessage);
    } else {
      ElMessage.error('复制失败，请手动复制');
    }
  } catch (err) {
    ElMessage.error('复制失败，请手动复制');
  }

  document.body.removeChild(textArea);
};

function getHref(row) {
  const hrefs = {
    'aus-living': 'https://www.ebay.com.au/itm/',
    'oz-g-day': 'https://www.ebay.com.au/itm/',
    'utopia_online': 'https://www.ebay.com.au/itm/',
    'UK_elfordson': 'https://www.ebay.co.uk/itm/',
    'homewares-habitat': 'https://www.ebay.co.uk/itm/',
    'westfield_mall': 'https://www.ebay.co.uk/itm/',
    'alfordson_fr': 'https://www.ebay.fr/itm/',
    'alfordson_es': 'https://www.ebay.es/itm/',
    'alfordson_de': 'https://www.ebay.de/itm/',
    'alfordson_it': 'https://www.ebay.it/itm/',
    'us_aireys': 'https://www.ebay.com/itm/',
    'furnishings-plaza': 'https://www.ebay.com/itm/',
    'Alfordson Furnishings': 'https://www.ebay.com/itm/',
  }
  const href = hrefs[row.buyerId]
  if (href) {
    return href + row.lineItemId
  }
  return ''
}


function getAmazonHref(salesChannel, otherInformation) {
  const hrefs = {
    // 澳洲
    'Danny': 'www.amazon.com.au',

    // 欧洲 第三网络
    'ALFORDSON_Atelier_UK': 'www.amazon.co.uk',
    'ALFORDSON_Atelier_DE': 'www.amazon.de',
    'ALFORDSON_Atelier_FR': 'www.amazon.fr',
    'ALFORDSON_Atelier_ES': 'www.amazon.es',
    'ALFORDSON_Atelier_IT': 'www.amazon.it',
    'ALFORDSON_Atelier_IE': 'www.amazon.ie',
    'ALFORDSON_Atelier_NL': 'www.amazon.nl',
    'ALFORDSON_Atelier_BE': 'www.amazon.com.be',
    'ALFORDSON_Atelier_SE': 'www.amazon.se',
    'ALFORDSON_Atelier_PL': 'www.amazon.pl',
    'ALFORDSON_Atelier_US': 'www.amazon.com',

    // 欧洲 小号
    'Elfordson_furnishings_UK': 'www.amazon.co.uk',
    'Alfordson_furnishings_DE': 'www.amazon.de',
    'Alfordson_furnishings_FR': 'www.amazon.fr',
    'Alfordson_furnishings_ES': 'www.amazon.es',
    'Alfordson_furnishings_IT': 'www.amazon.it',
    'Alfordson_furnishings_IE': 'www.amazon.ie',
    'Alfordson_furnishings_NL': 'www.amazon.nl',
    'Alfordson_furnishings_BE': 'www.amazon.com.be',
    'Alfordson_furnishings_SE': 'www.amazon.se',
    'Alfordson_furnishings_PL': 'www.amazon.pl',
    'Alfordson_furnishings_US': 'www.amazon.com'
  }
  const href = hrefs[salesChannel]
  if (href) {
    return 'https://' + href + '/dp/' + otherInformation
  }
  return ''
}
</script>

<style scoped>
/* 物流单号链接样式 - 类似a标签但无下划线 */
.tracking-link-style {
  color: var(--el-color-primary);
  cursor: pointer;
  transition: color 0.3s ease;
}

.tracking-link-style:hover {
  color: var(--el-color-primary-light-3);
}

/* 表头字体加粗并添加深色背景 */
::v-deep(.sku-info-dialog .el-dialog__header) {
  display: none;
}

:deep(.el-table th) {
  background-color: #eceff5 !important;
  font-weight: bold;
  height: 33px !important;
  padding: 4px 0 !important;
}

:deep(.el-table th .cell) {
  font-weight: bold;
  color: #303133;
}

/* 表格单元格内容顶部对齐 */
:deep(.el-table td) {
  vertical-align: top;
}

:deep(.el-table td .cell) {
  vertical-align: top;
}

/* 操作列保持居中对齐 */
:deep(.el-table td:last-child) {
  vertical-align: middle;
}

:deep(.el-table td:last-child .cell) {
  vertical-align: middle;
  text-align: center;
}

/* 订单明细分区 - 备注和系统信息分组样式 */
.order-notes-section {
  margin-top: 10px;
  padding-top: 6px;
}

.page-container {
  height: 100vh;
  overflow-y: auto;
  position: relative;
}

.content {
  padding: 20px;
}

.content-item {
  padding: 20px;
  margin: 10px 0;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.scroll-buttons {
  position: fixed;
  right: 40px;
  bottom: 40px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  z-index: 2000;
}

.scroll-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  color: white;
  cursor: pointer;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
}

.scroll-button:hover {
  transform: scale(1.1);
}

.scroll-button.top {
  background-color: var(--el-color-primary);
}

.scroll-button.bottom {
  background-color: var(--el-color-success);
}

.cell_div {
  font-size: 12px;
  color: var(--el-text-color-regular);
  padding: 0px 6px;
}

.platform-content {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background: var(--el-fill-color-lighter);
  /* padding: 16px; */
}

.platform-header {
  padding: 12px 16px 8px 16px;
  background: var(--el-bg-color);
  border-radius: 4px;
  box-shadow: 0 1px 4px rgba(0, 21, 41, .08);
  margin-bottom: 8px;
}

.platform-header h2 {
  margin: 0;
  font-size: 18px;
  color: var(--el-text-color-primary);
}

.presale-tabs {
  margin-bottom: 5px;
  margin-top: 0;
  background: var(--el-bg-color);
  border-radius: 4px;
  box-shadow: 0 1px 4px rgba(0, 21, 41, .08);
  padding: 1px 5px;
  text-align: left;
  display: flex;
  justify-content: flex-start;
}

.presale-tabs .el-radio-group {
  width: auto;
  max-width: 360px;
}

.presale-tabs .el-radio-button {
  width: auto;
}

.presale-tabs :deep(.el-radio-button__inner) {
  min-width: 80px;
  height: 25px;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  /* padding: 0 8px; */
  line-height: 1;
}

.tab-label {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
}

.tab-label .el-icon {
  font-size: 12px;
}

.table-flex-area {
  flex: 1 1 0%;
  min-height: 0;
  /* 让内容区可滚动 */
  overflow-y: auto;
  background: var(--el-bg-color);
  border-radius: 12px 12px 0 0;
  box-shadow: 0 2px 12px rgba(0, 21, 41, 0.08);
  margin-top: 0;
  font-size: 15px;
  border: none;
  display: flex;
  flex-direction: column;
  /* 确保在不同缩放比例下都能正确填充空间 */
  height: 100%;
}

.el-table {
  --el-table-border-color: var(--el-border-color);
  --el-table-header-bg-color: var(--el-fill-color-lighter);
  --el-table-row-hover-bg-color: var(--el-fill-color-light);
}

.el-table th {
  background: var(--el-table-header-bg-color);
  color: var(--el-text-color-primary);
  font-weight: 600;
  font-size: 14px;
  border-bottom: 1px solid var(--el-table-border-color);
  padding: 6px 0;
  letter-spacing: 0.5px;
}

.el-table td {
  background: var(--el-bg-color);
  border-bottom: 1px solid var(--el-table-border-color);
  font-size: 12px;
  padding: 4px 0;
  transition: background-color 0.2s ease;
}

.el-table__body tr:hover>td {
  background: var(--el-table-row-hover-bg-color) !important;
}

.cell-block {
  display: flex;
  flex-direction: column;
  gap: 1px;
  font-size: 12px;
  color: var(--el-text-color-regular);
  line-height: 1.4;
  padding: 4px 0;
  border-bottom: 1px solid var(--el-border-color-lighter);
  background: transparent;
  border-radius: 0;
  box-shadow: none;
  margin-bottom: 0;
  word-break: break-all;
  white-space: normal;
}

.cell-block:last-child {
  border-bottom: none;
}

.cell-block b {
  color: var(--el-text-color-primary);
  font-weight: 100;
}

.cell-block .address {
  color: var(--el-text-color-regular);
  font-size: 12px;
  background: var(--el-fill-color-lighter);
  border-radius: 4px;
  padding: 2px 6px;
  margin-top: 1px;
  border: 1px solid var(--el-border-color-light);
}

.el-tag {
  margin-top: 1px;
  font-size: 12px;
  border-radius: 4px;
  padding: 1px 4px;
  background: var(--el-fill-color);
  color: var(--el-color-primary);
  border: none;
  font-weight: 500;
  height: 18px;
  line-height: 16px;
}

.el-tag[type='success'] {
  background: var(--el-color-success-light-9);
  color: var(--el-color-success);
}

.el-tag[type='info'] {
  background: var(--el-color-info-light-9);
  color: var(--el-color-info);
}

.el-tag[type='warning'] {
  background: var(--el-color-warning-light-9);
  color: var(--el-color-warning);
}

.el-tag[type='danger'] {
  background: var(--el-color-danger-light-9);
  color: var(--el-color-danger);
}

.badge-container {
  position: absolute;
  top: 0px;
  right: 0px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  z-index: 2;
}

.push-status-badge {
  position: relative;
  right: 0;
  font-size: 11px;
  padding: 2px 12px;
  color: #fff;
  font-weight: 500;
  letter-spacing: 0.5px;
  white-space: nowrap;
  clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, 12px 50%);
  padding-left: 24px;
  border-radius: 0 4px 4px 0;
}

.badge-success {
  background: var(--el-color-success);
}

.badge-default {
  background: var(--el-color-info);
}

.badge-info {
  background: var(--el-color-info);
}

.badge-warning {
  background: var(--el-color-warning);
}

.badge-danger {
  background: var(--el-color-danger);
}

.badge-primary {
  background: var(--el-color-primary);
}

.badge-dark {
  background: var(--el-text-color-primary);
}

.badge-manual {
  background: var(--el-color-warning);
  color: #fff;
}

.badge-platform {
  background: #6366f1;
  color: #fff;
}

.sku-list {
  margin-top: 2px;
  padding: 4px;
  background: var(--el-fill-color-lighter);
  border-radius: 4px;
  border: 1px solid var(--el-border-color-light);
}

.sku-title {
  color: var(--el-color-danger);
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 2px;
}

.sku-list-header {
  margin-bottom: 2px;
  color: var(--el-color-primary);
  font-weight: 500;
  font-size: 13px;
}

.edit-section-card {
  background: var(--el-fill-color-lighter);
  border-radius: 6px;
  border: 1px solid var(--el-border-color-light);
  /* padding: 6px; */
  margin-bottom: 8px;
}

.section-header {
  color: var(--el-color-primary);
  font-size: 15px;
}

.sku-item {
  padding: 2px 0;
  border-bottom: 1px dashed var(--el-border-color-light);
}

.sku-item:last-child {
  border-bottom: none;
}

.sku-item-row {
  display: flex;
  align-items: center;
  margin: 2px 0;
}

.address-label {
  color: var(--el-color-warning);
  font-size: 12px;
  min-width: 60px;
}

.sku-label {
  color: var(--el-color-warning);
  font-size: 12px;
  min-width: 60px;
}

.sku-value {
  color: var(--el-text-color-primary);
  font-size: 12px;
}

.table-footer {
  position: sticky;
  padding: 0 12px 8px 0;
  border-radius: 0 0 12px 12px;
  border-top: 1px solid var(--el-border-color-lighter);
  background: var(--el-bg-color);
  display: flex;
  justify-content: flex-end;
  align-items: center;
  min-height: 48px;
  box-shadow: 0 2px 12px rgba(0, 21, 41, 0.02);
}

.table-footer :deep(.el-pagination) {
  display: flex;
  align-items: center;
  gap: 8px;
}

@media (max-width: 768px) {
  .table-footer {
    padding: 0 4px 6px 0;
    min-height: 36px;
  }

  .table-footer :deep(.el-pagination) {
    flex-wrap: wrap;
    justify-content: center;
    gap: 4px;
  }
}

@media (max-width: 1200px) {
  .platform-content {
    padding: 12px;
    height: 100vh;
    min-height: 600px;
  }

  .table-flex-area {
    min-height: 0;
    flex: 1;
  }

  .el-table th,
  .el-table td {
    font-size: 13px;
    /* padding: 12px 0; */
  }

  .cell-block {
    font-size: 12px;
    padding: 3px 0;
  }

  .sku-list {
    padding: 3px;
  }
}

@media (max-width: 768px) {
  .platform-content {
    padding: 8px;
    height: 100vh;
    min-height: 500px;
  }

  .table-flex-area {
    min-height: 0;
    flex: 1;
  }

  .el-table th,
  .el-table td {
    font-size: 12px;
    padding: 3px 0;
  }

  .cell-block {
    font-size: 11px;
    padding: 2px 0;
  }

  .sku-list {
    padding: 3px;
  }
}

/* 针对不同缩放比例的优化 */
@media screen and (max-height: 800px) {
  .platform-content {
    height: 100vh;
    min-height: 0;
  }

  .table-flex-area {
    flex: 1;
    min-height: 0;
  }
}

/* 确保表格在不同缩放比例下都能正确显示 */
@media screen and (max-width: 1400px) {
  .platform-content {
    height: 100vh;
    min-height: 0;
  }
}
</style>

<style scoped>
.order_log {
  align-items: center;
  font-size: 20px;
  max-height: 300px;
}

.batch-edit-top-stat {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  font-size: 20px;
  font-weight: bold;
}

.batch-edit-stat-icon {
  font-size: 24px;
  margin-right: 8px;
}

.batch-edit-card-list-vertical {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: calc(100vh - 300px);
  overflow-y: auto;
}

.batch-edit-card-vertical {
  width: 100%;
  border-radius: 8px;
  box-shadow: 0 2px 8px 0 rgba(22, 93, 255, 0.08);
  transition: box-shadow 0.2s;
  margin-bottom: 0;
  overflow: visible;
}

.batch-edit-card-header {
  background: var(--el-color-primary-light-9);
  font-weight: bold;
  color: var(--el-color-primary);
  border-radius: 8px 8px 0 0;
  font-size: 14px;
  line-height: 1.4;
}

.batch-edit-form-nice {
  padding: 0px 12px 1px 0px;
}

.batch-edit-form-nice .el-form-item {
  margin-bottom: 4px;
}

.batch-edit-form-nice .el-form-item__label {
  text-align: right;
  color: var(--el-text-color-primary);
  font-weight: 500;
  font-size: 14px;
  padding-right: 6px;
}

.batch-edit-form-nice .el-input__wrapper {
  min-width: 0;
  width: 100%;
}

.batch-edit-form-nice .el-form-item__content {
  flex: 1 1 0%;
  min-width: 0;
}

.batch-edit-form-nice .el-row {
  flex-wrap: wrap;
}

.batch-edit-card-vertical {
  margin-bottom: 10px;
  box-sizing: border-box;
}

@media (max-width: 900px) {
  .batch-edit-card-vertical {
    width: 100%;
  }

  .batch-edit-form-nice .el-col-6 {
    width: 100%;
    max-width: 100%;
    flex: 0 0 100%;
  }
}

.flex-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-right: 16px;
  padding-left: 16px;
}

.ref-id {
  color: var(--el-text-color-regular);
  font-weight: bold;
  font-size: 14px;
}

/* 操作按钮样式 */
.operation-buttons {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 100%;
  min-height: 60px;
}

.operation-buttons .el-button {
  margin: 0;
  border-radius: 4px;
  font-size: 12px;
  padding: 4px 12px;
  border-width: 1px;
}

.operation-buttons .el-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  background-color: var(--el-color-warning);
  color: #fff;
}
</style>

<style scoped>
/* 试算运费弹窗表单紧凑化 */
.calc-logi-fee-form .el-form-item {
  margin-bottom: 5px;
}

.calc-logi-fee-form .el-form-item__label {
  font-size: 13px;
  color: var(--el-text-color-primary);
  font-weight: 500;
  padding-right: 6px;
}

.calc-logi-fee-form .el-input,
.calc-logi-fee-form .el-select {
  font-size: 13px;
  min-height: 28px;
}

.calc-logi-fee-form .el-row {
  margin-bottom: 0;
}

.calc-logi-fee-form .spec-inputs {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.calc-logi-fee-form .spec-input {
  width: 145px;
}

@media (max-width: 900px) {
  .calc-logi-fee-form .el-row {
    flex-direction: column;
  }

  .calc-logi-fee-form .el-col-12 {
    width: 100% !important;
    max-width: 100% !important;
    flex: 0 0 100% !important;
  }
}
</style>

<style scoped>
/* 编辑弹窗样式优化 */
:deep(.order-edit-dialog) {
  display: flex;
  flex-direction: column;
  margin: 0 auto;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  max-height: 90vh;
  overflow-y: auto;
}

:deep(.order-edit-dialog .el-dialog__body) {
  padding: 12px;
}

:deep(.order-edit-dialog .el-dialog__header) {
  padding: 12px 16px;
  margin: 0;
  border-bottom: 1px solid var(--el-border-color-light);
}

:deep(.order-edit-dialog .el-dialog__footer) {
  padding: 8px 16px;
  border-top: 1px solid var(--el-border-color-light);
}

:deep(.order-edit-dialog .el-dialog__title) {
  font-size: 16px;
  font-weight: 500;
}

.order-edit-form {
  padding: 0 12px;
}

.order-edit-form :deep(.el-form-item) {
  margin-bottom: 8px;
}

.order-edit-form :deep(.el-form-item__label) {
  font-size: 13px;
  color: var(--el-text-color-primary);
  font-weight: 500;
  padding-right: 6px;
  line-height: 28px;
}

.order-edit-form :deep(.el-input),
.order-edit-form :deep(.el-select) {
  font-size: 13px;
  min-height: 28px;
}

.order-edit-form :deep(.el-row) {
  margin-bottom: 0;
}

.edit-section-card {
  margin-bottom: 8px;
  padding: 8px;
}

.edit-section-card :deep(.el-card__header) {
  padding: 8px 12px;
}

.edit-section-card :deep(.el-card__body) {
  padding: 8px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
}

.section-header .el-icon {
  font-size: 16px;
}

.sku-edit-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sku-edit-item {
  margin-bottom: 0;
}

.sku-card {
  margin-bottom: 0;
}

.sku-card :deep(.el-card__header) {
  padding: 6px 12px;
}

.sku-card :deep(.el-card__body) {
  padding: 8px;
}

.sku-edit-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.sku-title {
  font-size: 13px;
  font-weight: 500;
  color: var(--el-color-danger);
}

@media (max-width: 900px) {
  .order-edit-form :deep(.el-row) {
    flex-direction: column;
  }

  .order-edit-form :deep(.el-col-12) {
    width: 100% !important;
    max-width: 100% !important;
    flex: 0 0 100% !important;
  }
}
</style>

<style scoped>
.custom-tag-container {
  display: flex;
  align-items: center;
  margin: 6px 0;
  background: var(--el-fill-color-lighter);
  border-radius: 4px;
}

.custom-order-tag {
  font-weight: bold;
  font-size: 13px;
  display: inline-block;
  white-space: nowrap;
  letter-spacing: 0.5px;
}


.custom-tag-container b {
  color: var(--el-text-color-primary);
  font-size: 13px;
  white-space: nowrap;
  font-weight: 600;
}

.batch-edit-top-stat {
  background: var(--el-color-info-light-9);
  border: 1px solid var(--el-color-info-light-7);
  border-radius: 6px;
  padding: 12px 16px;
  margin-bottom: 16px;
  color: var(--el-color-info);
  font-size: 14px;
  font-weight: 500;
  text-align: center;
}
</style>


<style scoped>
.el-backtop {
  z-index: 9999;
}

/* 发货审核弹窗样式 */
:deep(.shipping-audit-dialog .el-dialog__body) {
  padding: 20px;
}

.shipping-audit-form :deep(.el-form-item__label) {
  font-weight: 500;
  color: var(--el-text-color-primary);
}

.shipping-audit-form :deep(.el-radio) {
  margin-right: 24px;
  font-size: 14px;
}

.shipping-audit-form :deep(.el-radio__label) {
  color: var(--el-text-color-primary);
  font-weight: 500;
}

.shipping-audit-form :deep(.el-select),
.shipping-audit-form :deep(.el-input) {
  width: 100%;
}
</style>

<style scoped>
/* 手工建单弹窗样式 */
:deep(.manual-order-dialog) {
  max-width: 95vw;
  max-height: 90vh;
}

:deep(.manual-order-dialog .el-dialog__header) {
  padding: 12px 16px;
  margin: 0;
  border-bottom: 1px solid var(--el-border-color-light);
}

:deep(.manual-order-dialog .el-dialog__footer) {
  padding: 8px 16px;
  border-top: 1px solid var(--el-border-color-light);
}

:deep(.manual-order-dialog .el-dialog__title) {
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

:deep(.manual-order-dialog .el-dialog__body) {
  max-height: 75vh;
  overflow-y: auto;
  padding: 8px 12px;
}

.manual-order-form {
  padding: 0 4px;
}

.manual-order-form :deep(.el-form-item) {
  margin-bottom: 8px;
}

.manual-order-form :deep(.el-form-item__label) {
  font-size: 13px;
  color: var(--el-text-color-primary);
  font-weight: 500;
  padding-right: 6px;
  line-height: 28px;
}

.manual-order-form :deep(.el-input),
.manual-order-form :deep(.el-select),
.manual-order-form :deep(.el-date-picker),
.manual-order-form :deep(.el-input-number) {
  font-size: 13px;
  width: 100%;
}

.manual-order-form :deep(.el-input__wrapper),
.manual-order-form :deep(.el-input-number .el-input__wrapper) {
  min-height: 28px;
}

.manual-order-form :deep(.el-input-number) {
  width: 100% !important;
}

.manual-order-form :deep(.el-input-number .el-input__inner) {
  text-align: left;
  padding-right: 50px;
}

.manual-order-form :deep(.el-row) {
  margin-bottom: 4px;
}

.form-section-card {
  margin-bottom: 8px;
  border: 1px solid var(--el-border-color-light);
  border-radius: 6px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
}

.form-section-card :deep(.el-card__header) {
  padding: 8px 12px;
  background: var(--el-fill-color-lighter);
  border-bottom: 1px solid var(--el-border-color-light);
}

.form-section-card :deep(.el-card__body) {
  padding: 8px 12px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  width: 100%;
}

.section-header .el-icon {
  font-size: 14px;
  color: var(--el-color-primary);
}

/* SKU列表样式 */
.sku-list-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sku-item-container {
  margin-bottom: 0;
}

.sku-item-card {
  border: 1px solid var(--el-border-color-light);
  border-radius: 6px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
  transition: box-shadow 0.2s ease;
}

.sku-item-card:hover {
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
}

.sku-item-card :deep(.el-card__header) {
  padding: 6px 10px;
  background: var(--el-fill-color-lighter);
  border-bottom: 1px solid var(--el-border-color-light);
}

.sku-item-card :deep(.el-card__body) {
  padding: 8px 10px;
}

.sku-item-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.sku-item-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

/* 移动端适配 */
@media (max-width: 768px) {
  :deep(.manual-order-dialog) {
    width: 95vw !important;
    margin: 0 !important;
  }

  .manual-order-form :deep(.el-row) {
    flex-direction: column;
  }

  .manual-order-form :deep(.el-col-8),
  .manual-order-form :deep(.el-col-12) {
    width: 100% !important;
    max-width: 100% !important;
    flex: 0 0 100% !important;
    margin-bottom: 12px;
  }

  .form-section-card :deep(.el-card__body) {
    padding: 6px 8px;
  }

  .manual-order-form :deep(.el-form-item__label) {
    font-size: 12px;
    line-height: 24px;
  }

  .manual-order-form :deep(.el-form-item) {
    margin-bottom: 6px;
  }

  .sku-list-container {
    gap: 6px;
  }

  .sku-item-card :deep(.el-card__body) {
    padding: 6px 8px;
  }

  .sku-item-card :deep(.el-card__header) {
    padding: 4px 8px;
  }

  .sku-item-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }

  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
}

/* 平板端适配 */
@media (max-width: 1024px) and (min-width: 769px) {
  :deep(.manual-order-dialog) {
    width: 90vw !important;
  }
}

/* 大屏幕 */
@media (min-width: 1400px) {
  :deep(.manual-order-dialog) {
    width: 1200px !important;
  }
}
</style>

<style scoped>
/* 试算运费弹窗响应式样式 */
:deep(.calc-logi-fee-dialog) {
  max-width: 95vw;
  max-height: 90vh;
}

:deep(.calc-logi-fee-dialog .el-dialog__body) {
  max-height: 75vh;
  overflow-y: auto;
  padding: 20px;
}

.calc-logi-fee-form {
  margin-bottom: 20px;
}

.calc-logi-fee-form .spec-inputs {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.calc-logi-fee-form .spec-input {
  flex: 1;
  min-width: 120px;
}

/* 表格响应式 */
:deep(.calc-logi-fee-dialog .el-table) {
  width: 100%;
  overflow-x: auto;
}

/* 移动端适配 */
@media (max-width: 768px) {
  :deep(.calc-logi-fee-dialog) {
    width: 95vw !important;
    margin: 0 !important;
  }

  .calc-logi-fee-form :deep(.el-row) {
    flex-direction: column;
  }

  .calc-logi-fee-form :deep(.el-col-12) {
    width: 100% !important;
    max-width: 100% !important;
    flex: 0 0 100% !important;
    margin-bottom: 10px;
  }

  .calc-logi-fee-form .spec-inputs {
    flex-direction: column;
  }

  .calc-logi-fee-form .spec-input {
    width: 100%;
    margin-bottom: 10px;
  }

  :deep(.calc-logi-fee-dialog .el-table) {
    font-size: 12px;
  }

  :deep(.calc-logi-fee-dialog .el-table th),
  :deep(.calc-logi-fee-dialog .el-table td) {
    padding: 8px 4px;
  }
}

/* 平板端适配 */
@media (max-width: 1024px) and (min-width: 769px) {
  :deep(.calc-logi-fee-dialog) {
    width: 90vw !important;
  }

  .calc-logi-fee-form .spec-inputs {
    flex-wrap: wrap;
  }

  .calc-logi-fee-form .spec-input {
    min-width: 140px;
  }
}

/* 大屏幕 */
@media (min-width: 1400px) {
  :deep(.calc-logi-fee-dialog) {
    width: 1200px !important;
  }
}

/* 自定义标记弹窗表单样式 */
:deep(.el-dialog__body) {
  padding: 20px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
  color: var(--el-text-color-primary);
}

:deep(.el-color-picker) {
  vertical-align: middle;
}

.ellipsis-cell {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}

/* SKU信息弹窗样式 */
.sku-info-card {
  margin-bottom: 16px;
  border: 1px solid var(--el-border-color-light);
  border-radius: 8px;
}

.sku-info-card:last-child {
  margin-bottom: 0;
}

.sku-info-card :deep(.el-card__header) {
  background: var(--el-fill-color-lighter);
  border-bottom: 1px solid var(--el-border-color-light);
  padding: 12px 16px;
}

.sku-info-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.sku-info-header .el-icon {
  color: var(--el-color-primary);
  font-size: 16px;
}

.sku-image-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px;
}

.sku-image {
  width: 120px;
  height: 120px;
  border-radius: 8px;
  border: 1px solid var(--el-border-color-light);
  object-fit: cover;
  cursor: pointer;
  transition: all 0.3s ease;
}

.sku-image:hover {
  border-color: var(--el-color-primary);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.sku-image-large {
  width: 200px;
  height: 200px;
  border-radius: 8px;
}

.sku-info-card :deep(.el-descriptions) {
  --el-descriptions-item-bordered-label-background: var(--el-fill-color-lighter);
}

.sku-info-card :deep(.el-descriptions-item__label) {
  font-weight: 500;
  color: var(--el-text-color-primary);
}

.sku-info-card :deep(.el-table) {
  --el-table-border-color: var(--el-border-color-light);
}

.sku-info-card :deep(.el-table th) {
  background: var(--el-fill-color-lighter);
  color: var(--el-text-color-primary);
  font-weight: 500;
}

/* 客服备注弹窗样式 */
.remark-edit-container {
  padding: 0;
}

.remark-type-selection {
  margin-bottom: 20px;
}

.remark-type-selection :deep(.el-radio-group) {
  display: flex;
  gap: 20px;
}

.remark-warning {
  margin-bottom: 20px;
}

.remark-warning :deep(.el-alert) {
  border-radius: 6px;
}

.remark-warning :deep(.el-alert__title) {
  font-size: 13px;
  line-height: 2;
  color: var(--el-text-color-regular);
  font-weight: normal;
}

.remark-warning :deep(.el-alert__icon) {
  font-size: 16px;
}

.remark-input-container {
  margin-bottom: 10px;
}

.remark-input-container :deep(.el-textarea__inner) {
  border-radius: 6px;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .sku-image-container {
    padding: 8px;
  }

  .sku-image {
    width: 80px;
    height: 80px;
  }

  .sku-info-card :deep(.el-descriptions) {
    --el-descriptions-item-bordered-label-width: 80px;
  }

  .remark-type-selection :deep(.el-radio-group) {
    flex-direction: column;
    gap: 10px;
  }
}
</style>
