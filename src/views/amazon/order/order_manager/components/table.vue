<template>
	<div class="platform-content" ref="pageContainer">
		<!-- 搜索区域 -->
    <Header ref="headerRef" :platform-code="props.platformCode" :route-order-id="props.routeOrderId"
            :pending-order-item-id="props.pendingOrderItemId"
            :selected-order-ids="selectedOrderIds" :selected-order-nos="selectedOrderNos"
			@refreshTable="getdataArea" :totalCount="tableData.total" :selectedCount="selectRows.length"
			@downloadOrderlist="downloadOrder" @callbackReview="callbackReview" @manualOrder="showManualOrderDialog"
			@openEbaySiteMessage="ebaySiteMessage" @clearSelection="clearTableSelection" :presaleType="presaleType"
			:accessoryFlag="accessoryFlag" />

		<!-- AU_TNW平台的预售/非预售选项卡 -->
		<div class="presale-tabs"
			v-if="(props.platformCode === 'AU_TNW' || currentPlatformCode === 'AU_TNW') && headerRef?.orderType === '-1'">
			<el-radio-group v-model="presaleType" @change="handlePresaleTypeChange">
				<el-radio-button label="0">
					<div class="tab-label">
						<el-icon>
							<Box />
						</el-icon>
						<span>非预售订单</span>
					</div>
				</el-radio-button>
				<el-radio-button label="1">
					<div class="tab-label">
						<el-icon>
							<Calendar />
						</el-icon>
						<span>预售订单</span>
					</div>
				</el-radio-button>
				<el-radio-button label="2">
					<div class="tab-label">
						<el-icon>
							<Edit />
						</el-icon>
						<span>配件订单</span>
					</div>
				</el-radio-button>
			</el-radio-group>

			<el-button v-hasPerm="'erp:transfor:warehouse'" type="primary" size="small"
				:disabled="!selectRows || selectRows.length === 0" @click="handleChangeWarehouse"
				style="margin-left: 16px;">
				<el-icon>
					<House />
				</el-icon>
				<span>转仓</span>
			</el-button>

			<el-button v-hasPerm="'erp:order:transfor:presale'"
				v-if="headerRef?.orderType === '-1' && presaleType === '0'" type="success" size="small"
				:disabled="!selectRows || selectRows.length === 0" @click="handleChangePresale(true)"
				:loading="changePresaleLoading" style="margin-left: 16px;">
				<el-icon>
					<Switch />
				</el-icon>
				<span>转至预售</span>
			</el-button>

			<el-button v-hasPerm="'erp:transfor:not:presale'"
				v-if="headerRef?.orderType === '-1' && presaleType === '1'" type="success" size="small"
				:disabled="!selectRows || selectRows.length === 0" @click="handleChangePresale(false)"
				:loading="changePresaleLoading" style="margin-left: 16px;">
				<el-icon>
					<Switch />
				</el-icon>
				<span>转至非预售</span>
			</el-button>

			<!-- AU_TNW平台的批量设置仓库SKU按钮 -->
			<el-button v-hasPerm="'erp:order:sku:set'" v-if="headerRef?.orderType === '-1' && presaleType === '2'"
				type="warning" size="small" plain :disabled="!selectRows || selectRows.length === 0"
				@click="handleBatchSkuMapping" style="margin-left: 16px;">
				<el-icon>
					<Setting />
				</el-icon>
				<span>设置仓库SKU</span>
			</el-button>
		</div>

		<!-- 选项卡 -->
		<div v-if="headerRef?.orderType !== '-1'" class="presale-tabs">
			<el-radio-group v-if="props.platformCode === 'AU_TNW' || currentPlatformCode === 'AU_TNW'"
				v-model="accessoryFlag" @change="handleAccessoryFlagChange">
				<el-radio-button label="false">
					<div class="tab-label">
						<el-icon>
							<Calendar />
						</el-icon>
						<span>客户订单</span>
					</div>
				</el-radio-button>
				<el-radio-button label="true">
					<div class="tab-label">
						<el-icon>
							<Edit />
						</el-icon>
						<span>配件订单</span>
					</div>
				</el-radio-button>
			</el-radio-group>

			<el-button v-hasPerm="'erp:order:transform:unshipping'"
				v-if="headerRef?.orderType === '4' || headerRef?.orderType === '6' || headerRef?.orderType === '7'"
				type="success" size="small" :disabled="!selectRows || selectRows.length === 0"
				@click="handleUpdateStatus('SHIPPING_AUDIT_WAIT')" style="margin-left: 16px;">
				<el-icon>
					<Change />
				</el-icon>
				<span>转待发货审核</span>
			</el-button>
			<el-button v-hasPerm="'erp:tracking:return'"
				v-if="headerRef?.orderType === '2' || headerRef?.orderType === '3'" type="primary" size="small"
				:disabled="!selectRows || selectRows.length === 0" @click="showBatchChangeShippedDialog('tracking')"
				style="margin-left: 16px;">
				<el-icon>
					<Change />
				</el-icon>
				<span>回传跟踪号</span>
			</el-button>
			<el-button v-hasPerm="'erp:order:transform:shipping'" v-if="headerRef?.orderType === '6'" type="primary"
				size="small" :disabled="!selectRows || selectRows.length === 0"
				@click="showBatchChangeShippedDialog('shipped')" style="margin-left: 16px;">
				<el-icon>
					<Change />
				</el-icon>
				<span>转已发货</span>
			</el-button>
			<el-button v-hasPerm="'erp:shipping:audit'"
				v-if="headerRef?.orderType === '1' || headerRef?.orderType === '4' || headerRef?.orderType === '6'"
				type="success" size="small" :disabled="!selectRows || selectRows.length === 0"
				:loading="shippingAuditLoading" @click="showShippingAuditDialog" style="margin-left: 16px;">
				<el-icon>
					<Check />
				</el-icon>
				<span>发货审核</span>
			</el-button>
			<el-button v-hasPerm="'erp:order:transform:pendingShip'"
				v-if="headerRef?.orderType === '1' || headerRef?.orderType === '4' || headerRef?.orderType === '6'"
				type="primary" size="small" :disabled="!selectRows || selectRows.length === 0"
				@click="showBatchChangePendingShipDialog" style="margin-left: 16px;">
				<el-icon>
					<Change />
				</el-icon>
				<span>转待发货</span>
			</el-button>
			<el-button v-hasPerm="'erp:order:freeze'"
				v-if="headerRef?.orderType === '1' || headerRef?.orderType === '4'"
				type="warning" size="small" :disabled="!selectRows || selectRows.length === 0"
				@click="handleUpdateStatus('FREEZE')" style="margin-left: 16px;">
				<el-icon>
					<Lock />
				</el-icon>
				<span>冻结</span>
			</el-button>
			<el-button v-hasPerm="'erp:order:invalid'"
				v-if="headerRef?.orderType === '1' || headerRef?.orderType === '4' || headerRef?.orderType === '6'"
				type="danger" size="small" :disabled="!selectRows || selectRows.length === 0"
				@click="showBatchInvalidDialog" style="margin-left: 16px;">
				<el-icon>
					<Delete />
				</el-icon>
				<span>作废</span>
			</el-button>
			<el-button v-hasPerm="'erp:order:transform:question'"
				v-if="headerRef?.orderType === '1' || headerRef?.orderType === '6'" type="warning" size="small"
				:disabled="!selectRows || selectRows.length === 0" @click="handleUpdateStatus('PROBLEM')"
				style="margin-left: 16px;">
				<el-icon>
					<Change />
				</el-icon>
				<span>转问题件</span>
			</el-button>
			<el-button v-hasPerm="'erp:order:Intercept'"
				v-if="headerRef?.orderType === '2' || headerRef?.orderType === '5'" type="danger" size="small"
				:disabled="!selectRows || selectRows.length === 0" @click="showBatchHoldupDialog"
				style="margin-left: 16px;">
				<el-icon>
					<Delete />
				</el-icon>
				<span>截单</span>
			</el-button>
			<el-button v-hasPerm="'erp:order:CancelOrder'" v-if="(props.platformCode === 'EBAY') &&
				(headerRef?.orderType === '1' || headerRef?.orderType === '4' ||
					headerRef?.orderType === '6')" size="small" :disabled="!selectRows || selectRows.length === 0" type="danger"
				@click="showBatchCancelOrderDialog">
				<el-icon>
					<Close />
				</el-icon>
				<span>取消订单</span>
			</el-button>
			<el-button v-hasPerm="'erp:order:change:addr'"
				v-if="headerRef?.orderType === '1' || headerRef?.orderType === '4'" type="primary" size="small"
				:disabled="!selectRows || selectRows.length === 0" @click="showBatchEditAddressDialog"
				style="margin-left: 16px;">
				<el-icon>
					<Edit />
				</el-icon>
				<span>修改地址</span>
			</el-button>
			<el-button v-hasPerm="'erp:customer:service:remark'" type="info" size="small"
				:disabled="!selectRows || selectRows.length === 0" @click="showBatchEditRemarkDialog"
				style="margin-left: 16px;">
				<el-icon>
					<Edit />
				</el-icon>
				<span>客服备注</span>
			</el-button>
			<el-button v-hasPerm="'erp:order:status:sync'" v-if="headerRef?.orderType === '2' || headerRef?.orderType ===
				'3'" type="primary" size="small" :disabled="!selectRows || selectRows.length === 0"
				:loading="syncStatusLoading" @click="handleUpdateStatus('SYNC_STATUS')" style="margin-left: 16px;">
				<el-icon>
					<Change />
				</el-icon>
				<span>同步状态</span>
			</el-button>
			<el-button v-hasPerm="'erp:order:change:sku'"
				v-if="headerRef?.orderType === '1' || headerRef?.orderType === '4' || headerRef?.orderType === '7'"
				:disabled="!selectRows || selectRows.length === 0" size="small" @click="showBatchEditSkuDialog"
				style="margin-left: 16px;">
				<el-icon>
					<Edit />
				</el-icon>
				<span>修改SKU</span>
			</el-button>
			<el-button v-hasPerm="'erp:custom:tag'" v-if="headerRef?.orderType !== ''" type="warning" size="small"
				:disabled="!selectRows || selectRows.length === 0" @click="handleCustomTag" style="margin-left: 16px;">
				<el-icon>
					<Edit />
				</el-icon>
				<span>自定义标记</span>
			</el-button>
			<el-button v-hasPerm="'erp:auto:warehouse'"
				v-if="headerRef?.orderType === '1' || headerRef?.orderType === '4' || headerRef?.orderType === '6'"
				type="danger" size="small" :disabled="!selectRows || selectRows.length === 0"
				@click="handleAutoSplitWarehouse" :loading="autoSplitLoading" style="margin-left: 16px;">
				<el-icon>
					<House />
				</el-icon>
				<span>自动分仓</span>
			</el-button>
			<el-button v-hasPerm="'erp:order:change:label'"
				v-if="(props.platformCode === 'AU_TNW' || props.platformCode === 'FREEDOM') && (headerRef?.orderType === '1' || headerRef?.orderType === '6')"
				type="primary" size="small" :disabled="!selectRows || selectRows.length === 0"
				@click="handleChangeLabel" :loading="changeLabelLoading" style="margin-left: 16px;">
				<el-icon>
					<Printer />
				</el-icon>
				<span>更换面单</span>
			</el-button>
			<el-button v-hasPerm="'erp:shipping:changeOrderItemIdAudit'"
				v-if="headerRef?.orderType === '1' || headerRef?.orderType === '4' || headerRef?.orderType === '6'"
				type="success" size="small" :disabled="!selectRows || selectRows.length === 0"
				:loading="changeOrderItemIdLoading"
				@click="handleChangeOrderItemIdAudit" style="margin-left: 16px;">
				<el-icon>
					<Check />
				</el-icon>
				<span>自定义订单号</span>
			</el-button>
			<el-button v-hasPerm="'erp:order:merge'"
				v-if="headerRef?.orderType === '1' || headerRef?.orderType === '4' || headerRef?.orderType === '5' || headerRef?.orderType === '6'"
				type="warning" size="small" :disabled="!selectRows || selectRows.length < 2" @click="openMergeOrder"
				style="margin-left: 16px;">
				<el-icon>
					<Connection />
				</el-icon>
				<span>合并订单</span>
			</el-button>
			<el-button v-hasPerm="'erp:order:tiktok:label'"
				v-if="(props.platformCode === 'TIKTOK' || currentPlatformCode === 'TIKTOK') && (headerRef?.orderType === '1' || headerRef?.orderType === '4' || headerRef?.orderType === '6')"
				type="primary" size="small" :disabled="!selectRows || selectRows.length === 0"
				:loading="generateTikTokLabelLoading" @click="handleGenerateTikTokLabel" style="margin-left: 16px;">
				<el-icon>
					<Printer />
				</el-icon>
				<span>购买面单</span>
			</el-button>
		</div>

		<!-- 表格分区美化展示区域 -->
		<div class="table-flex-area">
			<el-table ref="tableRef" :data="tableData.records" stripe style="width: 100%" v-loading="loading"
				@selection-change="selectionChange">
				<el-table-column type="selection" width="30" fixed="left" />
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
								<template v-if="headerRef?.orderType === '-1'">
									<span class="push-status-badge"
										:class="scope.row.yicangSyncStatus === 1 ? 'badge-success' : 'badge-default'">
										{{ scope.row.yicangSyncStatus === 1 ? '已推送' : '未推送' }}
									</span>
								</template>
								<!-- 订单状态角标 -->
								<template v-if="headerRef?.orderType === '' && scope.row.status">
									<span class="push-status-badge"
										:class="'badge-' + orderStatusMap[scope.row.status]?.type">
										{{ orderStatusMap[scope.row.status]?.text }}
									</span>
								</template>
                <template v-if="headerRef?.orderType !== '-1' && scope.row.virtualFlag && scope.row.virtualFlag === true">
                <span class="push-status-badge" :class="'badge-danger'">
									已虚标
								</span>
                </template>
							</div>
							<div class="cell_div">
								<div>
									<span>订单号：</span>
									<span class="order-id-link" @click="showOrderModal(scope.row)">{{ headerRef?.orderType === '-1' ? scope.row.orderId :
										scope.row.orderItemId
									}}</span>
									<el-icon
										@click="copyText(headerRef?.orderType === '-1' ? scope.row.orderId : scope.row.orderItemId)"
										style="cursor: pointer; margin-left: 8px; color: #409EFF;">
										<DocumentCopy />
									</el-icon>
									<el-icon v-if="scope.row.yicangSyncStatus === 1" @click="copyTrackingNoByOrderId(scope.row.orderId)"
										style="cursor: pointer; margin-left: 8px; color: #67C23A; font-size: 13px;" title="复制物流单号">
										<Box />
									</el-icon>
								</div>
								<div v-if="headerRef?.orderType !== '-1'"><span>参考编号：</span>{{ scope.row.orderId }}
									<el-icon @click="copyText(scope.row.orderId)"
										style="cursor: pointer; margin-left: 8px; color: #409EFF;">
										<DocumentCopy />
									</el-icon>
									<el-icon v-if="scope.row.status === 2 || scope.row.status === 3 || scope.row.status === ''" @click="copyTrackingNoByOrderId(scope.row.orderId)"
										style="cursor: pointer; margin-left: 8px; color: #67C23A; font-size: 13px;" title="复制物流单号">
										<Box />
									</el-icon>
								</div>
								<div><span>平台：</span>{{ scope.row.platform || scope.row.platformCode }}</div>

								<div><span>销售渠道：</span>
									{{ scope.row.salesChannel === null ? scope.row.platformCode : scope.row.salesChannel
									}}
								</div>
								<div><span>买家ID：</span>
									{{ scope.row.buyerId === null ? scope.row.salesChannel : scope.row.buyerId }}
									<el-icon
										@click="copyText(scope.row.buyerId === null ? scope.row.salesChannel : scope.row.buyerId)"
										style="cursor: pointer; margin-left: 8px; color: #409EFF;">
										<DocumentCopy />
									</el-icon>
								</div>
								<div v-if="scope.row.platform === 'EBAY' || scope.row.platformCode === 'EBAY'">
									<span>eBay ID：</span>
									{{ scope.row.thirdBuyerId }}
									<el-icon @click="copyText(scope.row.thirdBuyerId)"
										style="cursor: pointer; margin-left: 8px; color: #409EFF;">
										<DocumentCopy />
									</el-icon>
								</div>
								<div v-if="scope.row.buyerName || scope.row.name">
									<span>买家：</span> {{ scope.row.buyerName || scope.row.name }}
									<el-icon v-if="scope.row.platform === 'TEMU' && scope.row.name.includes('***')  && headerRef?.orderType === '-1'"
										@click="handleTemuParseAddress(scope.row)"
										style="cursor: pointer; margin-left: 8px; color: green; vertical-align: middle;"
										title="解析地址">
										<Setting />
									</el-icon>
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
										<DocumentCopy />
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
              <div class="flex gap-2" style="display: inline-flex; gap: 8px;">
                <div v-if="scope.row.yicangSyncStatus === 1 && scope.row.workOrderNum > 0">
                  <el-tag type="danger" effect="dark" @click="clickWorkOrderTag(scope.row.orderId)"
                          style="cursor: pointer">
                    工单：{{ scope.row.workOrderNum }}
                  </el-tag>
                </div>
                <div v-if="scope.row.returnCount > 0">
                  <el-tag v-if="headerRef?.orderType === '-1'" type="danger" circle @click="clickReturnTag(scope.row.orderId,
                  scope.row.orderItemId)"
                          style="cursor: pointer">
                    退{{ scope.row.returnCount }}
                  </el-tag>
                  <el-button v-else type="danger" circle @click="clickReturnTag(scope.row.orderId,
                  scope.row.orderItemId)" style="cursor: pointer; width: 20px; height: 20px;font-size: 11px;">
                    退
                  </el-button>
                </div>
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
									<DocumentCopy />
								</el-icon>
								<el-icon v-if="scope.row.platform === 'AU_HRN'" @click="handleCalculatorClick(scope.row)"
									style="cursor: pointer; margin-left: 8px; margin-right: 8px; color: red; font-size: 18px; vertical-align: middle;">
									<Van />
								</el-icon>

                <div v-if="scope.row.logisticsFee != null && scope.row.logisticsFee !== ''" style="white-space: nowrap; display: inline-flex; align-items: center; gap: 4px; font-weight: 600; font-size: 15px; color: #f56c6c; vertical-align: middle;">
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
							<div v-if="scope.row.platform === 'EBAY' && scope.row.otherInformation">
								<span>{{ scope.row.otherInformation.split(";")[0].split(":_:")[0] }}：</span><span
									style="font-weight: bolder;">{{
										scope.row
											.otherInformation.split(";")[0].split(":_:")[1]
									}}</span>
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
												<DocumentCopy />
											</el-icon>
										</div>
										<div class="sku-item-row">
											<span class="sku-label">数量：</span>
											<span>{{ sku.qty }} {{ sku.qty > 1 && sku.splitFlag === true ? '(拆单)' : ''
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
												<DocumentCopy />
											</el-icon>

                      <el-icon v-if="scope.row.platformCode === 'AU_HRN'" @click="handleCalculatorClick(scope.row)"
                               style="cursor: pointer; margin-left: 8px; margin-right: 8px; color: red; font-size: 18px; vertical-align: middle;">
                        <Van />
                      </el-icon>

                      <div v-if="scope.row.logisticsFee != null && scope.row.logisticsFee !== ''" style="white-space: nowrap;margin-top: 4px; display: inline-flex; align-items: center; gap: 4px; font-weight: 600; font-size: 15px; color: #f56c6c; vertical-align: middle;">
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
												<DocumentCopy />
											</el-icon>
											<span @click="showSkuInfo(sku.materialSku, 'second')"
												style="margin-left: 7px;margin-top: 5px;color: red;cursor: pointer"
												v-if="scope.row.similarSkuFlag"><el-icon>
													<View />
												</el-icon></span>
										</div>
										<div class="sku-item-row">
											<span class="sku-label">数量：</span>
											<span>{{ sku.qty }}</span>
										</div>
										<div class="sku-item-row">
											<span class="sku-label">费用比例：</span>
											<span>{{ (sku.amountRate * 100).toFixed(2) + '%' }}</span>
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

              <div v-if="['WALMART','WAYFAIR'].indexOf(currentPlatformCode) >= 0 || ['WALMART','WAYFAIR'].indexOf(scope.row.platform) >= 0  ||
              ['WALMART','WAYFAIR'].indexOf(scope.row.platformCode) >= 0 ">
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

              <!-- AU_TNW平台特有字段 -->
              <div v-if="currentPlatformCode === 'AU_TNW' && headerRef?.orderType !== '-1'
              && scope.row.rfpDate && scope.row.confirmStatus === 1">
                <span><b>确认时间(AU)：</b></span>{{ scope.row.rfpDate }}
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
              <div v-if="((currentPlatformCode === 'TIKTOK' || scope.row.platform === 'TIKTOK' || scope.row.platformCode === 'TIKTOK')
              || ((currentPlatformCode && currentPlatformCode.includes('SHEIN')) || (scope.row.platform && scope.row.platform.includes('SHEIN'))
              || (scope.row.platformCode && scope.row.platformCode.includes('SHEIN'))))
              && scope.row.sellerDiscount">
                <span>卖家折扣：</span>{{ scope.row.sellerDiscount }}
              </div>
							<div v-if="(currentPlatformCode === 'TIKTOK' || scope.row.platform === 'TIKTOK' || scope.row.platformCode === 'TIKTOK') && scope.row.platformDiscount">
                  <span>平台折扣：</span>{{ scope.row.platformDiscount }}
              </div>
              <div v-if="(currentPlatformCode === 'OTHER' || scope.row.platform === 'OTHER' || scope.row.platformCode === 'OTHER')
              && scope.row.salesPrice">
                <span>前端售价：</span>{{ scope.row.salesPrice }}
              </div>
							<div><span>币种：</span>{{ scope.row.currency }}</div>
						</div>
						<div class="cell-block">
							<div v-if="orderType !== '-1' && scope.row.calculateFreight">
								<span style="color: red;">试算运费：</span>
								<span style="color: red;">{{ scope.row.calculateFreight.toFixed(2) }}</span>
							</div>
							<div v-if="scope.row.calculateFreightPercent"><span style="color: blue;">试算运费占比：</span><span
									style="color: blue;">{{ (scope.row.calculateFreightPercent * 100).toFixed(2)
									}}%</span></div>
						</div>
					</template>
				</el-table-column>
				<!-- 发货信息分区 -->
				<el-table-column label="发货信息" min-width="200" header-align="center">
					<template #default="scope">
						<div class="cell-block" style="position:relative;">
							<!-- 分仓和配送方式角标容器 -->
<!--							<div class="badge-container"-->
<!--              -->
<!--								v-if="headerRef?.orderType === '1' || headerRef?.orderType === ''">-->
<!--								<span class="push-status-badge" :class="'badge-success'">-->
<!--									{{ scope.row.deliveryType === false ? '自提' : scope.row.orderClassification ===-->
<!--										'AMAZON' ? '平台配送' : '仓库配送' }}-->
<!--								</span>-->
<!--							</div>-->

              <div class="badge-container">
              <template v-if="headerRef?.orderType === '1' || headerRef?.orderType === ''">
                <span class="push-status-badge" :class="'badge-success'">
									{{ scope.row.deliveryType === false ?
                    '自提' : scope.row.orderClassification === 'AMAZON' ? '平台配送' : '仓库配送' }}
								</span>
              </template>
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
<!--                跳转 17Track-->
<!--                <el-link  v-else-if="scope.row.trackingNumberItem"-->
<!--                         :href="`https://t.17track.net/en#nums=${scope.row.trackingNumberItem}`"-->
<!--                         target="_blank" type="primary">-->
<!--                  {{ scope.row.trackingNumberItem }}-->
<!--                </el-link>-->

<!--                跳转 track718-->
                <el-link  v-else-if="scope.row.trackingNumberItem"
                          :href="`https://www.track718.com/zh-CN/detail?nums=${scope.row.trackingNumberItem}`"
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
              <div v-if="headerRef?.orderType !== '-1'
              && scope.row.trackingNumber
              && scope.row.supplierCode && (scope.row.supplierCode.includes('GC_PARCEL') || scope.row.supplierCode.includes('GC_GROUND') || scope.row.supplierCode.includes('AU_STANDARD_PARCEL'))">
                <span>原跟踪号：</span>
                <el-link :href="`https://www.yuntrack.com/parcelTracking?id=${scope.row.trackingNumber}`"
                          target="_blank" type="primary">
                  {{ scope.row.trackingNumber }}
                </el-link>
                <el-icon v-if="scope.row.trackingNumber" @click="copyText(scope.row.trackingNumber)"
                         style="cursor: pointer; margin-left: 8px; color: #409EFF;">
                  <DocumentCopy />
                </el-icon>
              </div>
							<div v-if="headerRef?.orderType !== '-1'"><span>承运商编码：</span>{{ scope.row.supplierCode }}
							</div>
							<div v-if="headerRef?.orderType !== '-1'"><span>承运商名称：</span>{{ scope.row.supplierName }}
							</div>
							<div v-if="headerRef?.orderType !== '-1' && scope.row.carrier"><span>Carrier：</span>
                {{ scope.row.carrier }}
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
							<div><span>下单时间：</span>{{ formatOrderTime(scope.row.orderDate || scope.row.createTime) }}</div>
							<!-- 如果orderType为1，则显示推送时间，反之则显示创建时间e -->
							<div v-if="headerRef?.orderType === '1'"><span>推送时间：</span>{{
								dateTimesFormat(scope.row.createTime) }}</div>
							<div v-else><span>创建时间：</span>{{ dateTimesFormat(scope.row.createTime) }}</div>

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
							<template v-if="headerRef?.orderType === '-1'">
								<el-button v-if="scope.row.platform === 'AU_TNW'" size="small" plain
									@click="openOrderLog(scope.row, 'order')">
									日志
								</el-button>
								<el-button v-if="scope.row.yicangSyncStatus === 1" size="small" type="danger" plain
									@click="rmaCertain(scope.row)">
									RMA管理
								</el-button>
								<el-button v-if="scope.row.platform === 'EBAY' || scope.row.platformCode === 'EBAY'"
									size="small" type="warning" plain @click="ebaySiteMessage(scope.row)">
									eBay站点消息
								</el-button>
								<!-- AU_TNW平台的设置仓库SKU按钮 -->
								<el-button v-if="(currentPlatformCode === 'AU_TNW' || props.platformCode === 'AU_TNW')
									&& scope.row.yicangSyncStatus !== 1 && scope.row.accessoryFlag === true" size="small" type="warning" plain
									v-hasPerm="'erp:order:sku:set'" @click="handleSkuMapping(scope.row)">
									设置仓库SKU
								</el-button>
								<!-- 原始订单状态下的手工建单编辑和删除 -->
								<template v-if="scope.row.orderCategory === true">
									<el-button v-hasPerm="'erp:order:edit'" size="small" plain
										@click="handleManualOrderEdit(scope.row)">
										编辑
									</el-button>
									<el-button v-hasPerm="'erp:order:delete'" size="small" type="danger" plain
										@click="handleDeleteManualOrder(scope.row)">
										删除
									</el-button>
								</template>
							</template>
							<!-- 非原始订单状态下的编辑 -->
							<template v-else-if="headerRef?.orderType !== '-1'">
								<el-button v-hasPerm="'erp:order:edit'" size="small" plain
									@click="handleEdit(scope.row)"
									v-if="notEditOrderStatus.indexOf(scope.row.status) < 0">
									编辑
								</el-button>
								<el-button size="small" plain @click="openOrderLog(scope.row, 'orderItem')">
									日志
								</el-button>
								<el-button v-hasPerm="'erp:order:freight:calc'"
									v-if="scope.row.status === 1 || scope.row.status === 4 || scope.row.status === 6"
									size="small" type="danger" plain
									:loading="calcLogiFeeRowLoadingMap.get(scope.row.id) || false"
									@click="handleCalcLogiFee(scope.row)">
									试算运费
								</el-button>
                <el-button v-hasPerm="'erp:order:freight:calc'"
                           v-if="(scope.row.status === 1 || scope.row.status === 4 || scope.row.status === 6) && scope.row.platformCode === 'TEMU'"
                           size="small" type="danger" plain
                           @click="getTemuLabelInfo(scope.row)">
                  获取面单信息
                </el-button>
								<el-button v-hasPerm="'erp:order:resend'"
									v-if="scope.row.status === 3 || scope.row.status === 4" size="small" type="danger"
									plain @click="handleResend(scope.row)">
									重发
								</el-button>
								<el-button v-if="scope.row.status === 3" size="small" type="success"
									@click="getPodInfo(scope.row)">
									查件信息
								</el-button>
							</template>
						</div>
					</template>
				</el-table-column>
			</el-table>

			<div class="table-footer">
				<el-pagination :current-page="currentPage" :page-size="pageSize" :total="tableData.total"
					@current-change="handlePageChange" @size-change="handleSizeChange"
					layout="total, sizes, prev, pager, next, jumper" :page-sizes="[10, 20, 50, 100, 300, 500]"
					background />
			</div>

			<div style="width: 55px;height: 100px;position: absolute;right: 10px;bottom: 90px;z-index: 999999">
				<p class="scroll-button top" @click="scrollToTop"><el-icon :size="20">
						<Top />
					</el-icon></p>
				<p class="scroll-button bottom" style="margin-top: 8px" @click="scrollToBottom"><el-icon :size="20">
						<Bottom />
					</el-icon></p>
			</div>


		</div>

		<OrderDetail ref="orderDetailRef" @change="orderDetailChangeHandle"></OrderDetail>
		<Invoice ref="invoiceRef"></Invoice>
		<Message ref="messageRef"></Message>

		<!-- 转仓弹窗 -->
		<el-dialog v-model="warehouseDialogVisible" title="转仓" width="30%">
			<el-form>
				<el-form-item label="目标仓库">
					<el-select v-model="selectedWarehouse" placeholder="请选择仓库" style="width: 100%">
						<el-option v-for="code in tnwWarehouseCodes" :key="code" :label="code" :value="code" />
					</el-select>
				</el-form-item>
			</el-form>
			<template #footer>
				<span class="dialog-footer">
					<el-button @click="warehouseDialogVisible = false" :disabled="changeWarehouseLoading">取消</el-button>
					<el-button type="primary" @click="confirmChangeWarehouse"
						:loading="changeWarehouseLoading">确定</el-button>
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
									<Goods />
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
											<img :src="skuInfo.image" class="sku-image" />
										</template>
										<el-image :src="skuInfo.image" class="sku-image-large" />
									</el-popover>
									<el-image v-else class="sku-image" :src="$require('empty/noimage40.png')" />
								</div>
							</el-col>
							<el-col :span="20">
								<el-descriptions :column="3" border>
									<el-descriptions-item label="产品代码">{{ skuInfo.sku }}</el-descriptions-item>
									<el-descriptions-item label="产品名称">{{ skuInfo.name }}</el-descriptions-item>
									<el-descriptions-item label="产品线">
                    <el-tooltip :content="skuInfo.lineName" :show-after="30" placement="top">
                      <span class="text-ellipsis">{{ skuInfo.lineName }}</span>
                    </el-tooltip>
                  </el-descriptions-item>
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
									<el-descriptions-item label="售后负责人">{{ skuInfo.afterSalesManagerName
									}}</el-descriptions-item>
									<el-descriptions-item label="船务">{{ skuInfo.shippingClerkName
									}}</el-descriptions-item>
									<el-descriptions-item label="运营专员">{{ skuInfo.operationStaffName
									}}</el-descriptions-item>
									<el-descriptions-item label="运营组长">{{ skuInfo.operationLeaderName
									}}</el-descriptions-item>
									<el-descriptions-item label="运营主管">{{ skuInfo.operationManagerName
									}}</el-descriptions-item>
								</el-descriptions>
							</el-col>
						</el-row>
					</el-card>
					<!-- 库存信息部分 -->
					<el-card class="sku-info-card" shadow="never">
						<template #header>
							<div class="sku-info-header">
								<el-icon>
									<Box />
								</el-icon>
								<span>库存信息</span>
							</div>
						</template>
						<el-table :data="skuInfo.details" stripe style="width: 100%">
							<el-table-column align="center" prop="name" label="仓库" />
							<el-table-column align="center" label="可售库存">
								<template #default="{ row }">
									{{ getFinalQuantity(row) }}
										</template>
							</el-table-column>
							<el-table-column align="center" prop="quantity" label="可用库存" />
							<el-table-column align="center" prop="waitOutQty" label="待出库库存">
								<template #default="{ row }">
									<span v-if="!row.isTotal && row.warehouseCode && hasPermission('erp:order:outbound')"
										style="cursor: pointer;color: dodgerblue"
										@click="showOutboundList(row)">{{ row.waitOutQty ?? 0 }}</span>
									<span v-else>{{ row.waitOutQty ?? 0 }}</span>
								</template>
							</el-table-column>
							<el-table-column align="center" prop="freezeQty" label="冻结库存" />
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
									<DocumentCopy />
								</el-icon>
							</template>
						</el-table-column>
						<el-table-column prop="stockCount" label="可售库存" />
						<el-table-column prop="opName" label="操作人" />
					</el-table>
				</el-tab-pane>
			</el-tabs>


			<template #footer>
				<span class="dialog-footer">
					<el-button @click="skuInfoVisible = false">关闭</el-button>
				</span>
			</template>
		</el-dialog>


		<!-- 编辑弹窗 -->
		<el-dialog v-model="editDialogVisible" title="编辑订单信息" width="900px" class="order-edit-dialog">
			<el-form :model="editForm" label-width="120px" class="order-edit-form">
				<!-- 基本信息区域 -->
				<el-card class="edit-section-card">
					<template #header>
						<div class="section-header">
							<el-icon>
								<Document />
							</el-icon>
							<span>基本信息</span>
						</div>
					</template>
					<el-row :gutter="20">
						<el-col :span="12">
							<el-form-item label="参考编号">
								<el-input v-model="editForm.orderId" disabled />
							</el-form-item>
							<el-form-item label="订单总金额">
								<el-input v-model="editForm.orderAmount" disabled />
							</el-form-item>
							<el-form-item label="平台手续费">
								<el-input v-model="editForm.platformFee" disabled />
							</el-form-item>
							<el-form-item label="卖家折扣">
								<el-input v-model="editForm.sellerDiscount" disabled />
							</el-form-item>
							<el-form-item label="配运仓库">
								<el-input v-model="editForm.warehouse" disabled type="textarea"
									:autosize="{ minRows: 1, maxRows: 3 }"
									style="white-space: normal; word-break: break-all;" />
							</el-form-item>
							<el-form-item label="承运商名称">
								<el-input v-model="editForm.supplierName" />
							</el-form-item>
							<el-form-item label="仓库备注">
								<el-input v-model="editForm.warehouseRemark" />
							</el-form-item>
						</el-col>
						<el-col :span="12">
							<el-form-item label="订单号">
								<el-input v-model="editForm.orderItemId" disabled />
							</el-form-item>
							<el-form-item label="运费">
								<el-input v-model="editForm.salesFreight" disabled />
							</el-form-item>
							<el-form-item label="币种">
								<el-input v-model="editForm.currency" disabled />
							</el-form-item>
							<el-form-item label="平台折扣">
								<el-input v-model="editForm.platformDiscount" disabled />
							</el-form-item>
							<el-form-item label="运输方式">
								<el-input v-model="editForm.shippingMethod" disabled type="textarea"
									:autosize="{ minRows: 1, maxRows: 3 }"
									style="white-space: normal; word-break: break-all;" />
							</el-form-item>
							<el-form-item label="物流单号">
								<el-input v-model="editForm.trackingNumberItem" />
							</el-form-item>
              <el-form-item label="原跟踪号">
                <el-input v-model="editForm.trackingNumber" />
              </el-form-item>
						</el-col>
						<el-col :span="24">
							<el-form-item label="label">
								<el-input v-model="editForm.labelUrl" type="textarea"
									:autosize="{ minRows: 1, maxRows: 4 }" />
							</el-form-item>
						</el-col>
					</el-row>
				</el-card>


				<!-- 清关区域 -->
				<el-card class="edit-section-card">
					<template #header>
						<div class="section-header">
							<el-icon>
								<Histogram />
							</el-icon>
							<span>清关信息</span>
						</div>
					</template>
					<el-row :gutter="20">
						<el-col :span="12">
							<el-form-item label="税号">
								<el-input v-model="editForm.taxNumber" />
							</el-form-item>
							<el-form-item label="IOSS">
								<el-input v-model="editForm.ioss" />
							</el-form-item>
						</el-col>
						<el-col :span="12">
							<el-form-item label="EORI">
								<el-input v-model="editForm.eori" />
							</el-form-item>
							<el-form-item label="使用VAT地址">
								<div class="vat-address-flag">
									<el-switch v-model="editForm.useVatAddressFlag" active-text="是" inactive-text="否" />
									<el-tooltip content="谷仓UK仓DPD国际件需开启后再推单" placement="top" effect="dark">
										<el-icon class="vat-address-help">
											<QuestionFilled />
										</el-icon>
									</el-tooltip>
								</div>
							</el-form-item>
						</el-col>
					</el-row>
				</el-card>


				<!-- 收货信息区域 -->
				<el-card class="edit-section-card">
					<template #header>
						<div class="section-header">
							<el-icon>
								<Location />
							</el-icon>
							<span>收货信息</span>
						</div>
					</template>
					<el-row :gutter="20">
						<el-col :span="12">
							<el-form-item label="买家ID">
								<el-input v-model="editForm.buyerId" />
							</el-form-item>
							<el-form-item label="买家">
								<el-input v-model="editForm.name" />
							</el-form-item>
							<el-form-item label="收件人公司">
								<el-input v-model="editForm.company" />
							</el-form-item>
							<el-form-item label="收件人邮箱">
								<el-input v-model="editForm.email" />
							</el-form-item>
							<el-form-item label="收件人电话">
								<el-input v-model="editForm.phone" />
							</el-form-item>
							<el-form-item label="街道2">
								<el-input v-model="editForm.street2" />
							</el-form-item>
						</el-col>
						<el-col :span="12">
							<el-form-item label="国家">
								<el-input v-model="editForm.country" disabled />
							</el-form-item>
							<el-form-item label="州/省">
								<el-input v-model="editForm.province" />
							</el-form-item>
							<el-form-item label="城市">
								<el-input v-model="editForm.city" />
							</el-form-item>
							<el-form-item label="邮编">
								<el-input v-model="editForm.zipcode" />
							</el-form-item>
							<el-form-item label="街道1">
								<el-input v-model="editForm.street1" type="textarea"
									:autosize="{ minRows: 1, maxRows: 3 }"
									style="white-space: normal; word-break: break-all;" />
							</el-form-item>
							<el-form-item label="门牌号">
								<el-input v-model="editForm.houseNumber" />
							</el-form-item>
						</el-col>
					</el-row>
				</el-card>

				<!-- SKU列表编辑区域 -->
				<template v-if="editForm.orderItemSkuList && editForm.orderItemSkuList.length > 0">
					<el-card class="edit-section-card">
						<template #header>
							<div class="section-header">
								<el-icon>
									<Goods />
								</el-icon>
								<span>SKU明细</span>
							</div>
						</template>
						<div class="sku-edit-list">
							<div v-for="(sku, index) in editForm.orderItemSkuList" :key="sku.id" class="sku-edit-item">
								<el-card shadow="hover" class="sku-card">
									<template #header>
										<div class="sku-edit-header">
											<span class="sku-title">SKU #{{ index + 1 }}</span>
										</div>
									</template>
									<el-row :gutter="24">
										<el-col :span="12">
											<el-form-item label="平台SKU">
												<el-input v-model="sku.platformSku" disabled />
											</el-form-item>
										</el-col>
										<el-col :span="12">
											<el-form-item label="仓库SKU">
												<el-select v-model="sku._selectValue" filterable remote
													:remote-method="(query) => handleWarehouseSkuSearch(query, editForm.platformCode)"
													:loading="warehouseSkuLoading" placeholder="请输入仓库SKU"
													style="width: 100%" clearable :reserve-keyword="false"
													:multiple="false" @clear="handleWarehouseSkuClear"
													@change="(value) => handleSkuChange(value, sku)">
													<el-option v-for="(option, idx) in warehouseSkuOptions"
														:key="option.value" :label="option.label"
														:value="option.value" />
												</el-select>
											</el-form-item>
										</el-col>
									</el-row>
									<el-row :gutter="24">
										<el-col :span="12">
											<el-form-item label="数量">
												<el-input v-model="sku.qty" disabled />
											</el-form-item>
										</el-col>
										<el-col :span="12">
											<el-form-item label="费用比例">
												<el-input :value="(sku.amountRate * 100).toFixed(2) + '%'" disabled />
											</el-form-item>
										</el-col>
									</el-row>
								</el-card>
							</div>
						</div>
					</el-card>
				</template>
			</el-form>
			<template #footer>
				<span class="dialog-footer">
					<el-button @click="editDialogVisible = false">取消</el-button>
					<el-button type="primary" @click="confirmEdit" :loading="editLoading">确定</el-button>
				</span>
			</template>
		</el-dialog>

		<!-- 批量修改地址弹窗 -->
		<el-dialog v-model="batchEditAddressDialogVisible" title="修改订单收件地址" width="1100px">
			<div class="batch-edit-top-stat">
				<el-icon class="batch-edit-stat-icon">
					<Edit />
				</el-icon>
				当前共选择了{{ batchEditAddressList.length }}条订单
			</div>
			<div class="batch-edit-card-list-vertical">
				<el-card v-for="(item, idx) in batchEditAddressList" :key="item.id" shadow="always"
					class="batch-edit-card-vertical">
					<template #header>
						<div class="batch-edit-card-header flex-header">
							<span>订单号：{{ item.orderItemId }}</span>
							<span class="ref-id">参考编号：{{ item.orderId }}</span>
						</div>
					</template>
					<el-form :model="item" label-width="110px" class="batch-edit-form-nice">
						<el-row :gutter="24">
							<el-col :span="8"><el-form-item label="买家ID"><el-input v-model="item.buyerId"
										disabled /></el-form-item></el-col>
							<el-col :span="8"><el-form-item label="买家"><el-input
										v-model="item.name" /></el-form-item></el-col>
							<!-- <el-col :span="8"><el-form-item label="国家">
							<el-select v-model="item.country" filterable clearable placeholder="请选择国家" style="width: 100%">
								<el-option
									v-for="opt in countryOptions"
									:key="opt.value"
									:label="opt.label"
									:value="opt.value"
								/>
							</el-select>
						</el-form-item></el-col> -->
							<el-col :span="8"><el-form-item label="国家"><el-input v-model="item.country"
										disabled /></el-form-item></el-col>
						</el-row>
						<el-row :gutter="24">
							<el-col :span="8"><el-form-item label="省/州"><el-input
										v-model="item.province" /></el-form-item></el-col>
							<el-col :span="8"><el-form-item label="城市"><el-input
										v-model="item.city" /></el-form-item></el-col>
							<el-col :span="8"><el-form-item label="邮编"><el-input
										v-model="item.zipcode" /></el-form-item></el-col>
						</el-row>
						<el-row :gutter="24">
							<el-col :span="8"><el-form-item label="街道1"><el-input
										v-model="item.street1" /></el-form-item></el-col>
							<el-col :span="8"><el-form-item label="街道2"><el-input
										v-model="item.street2" /></el-form-item></el-col>
							<el-col :span="8"><el-form-item label="门牌号"><el-input
										v-model="item.houseNumber" /></el-form-item></el-col>
						</el-row>
						<el-row :gutter="24">
							<el-col :span="8"><el-form-item label="收件人邮箱"><el-input
										v-model="item.email" /></el-form-item></el-col>
							<el-col :span="8"><el-form-item label="收件人电话"><el-input
										v-model="item.phone" /></el-form-item></el-col>
							<el-col :span="8"><el-form-item label="收件人公司"><el-input
										v-model="item.company" /></el-form-item></el-col>
						</el-row>
					</el-form>
				</el-card>
			</div>
			<template #footer>
				<span class="dialog-footer">
					<el-button @click="batchEditAddressDialogVisible = false">关闭</el-button>
					<el-button type="primary" @click="saveBatchEditAddress">确定</el-button>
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

		<!-- 批量作废弹窗 -->
		<el-dialog v-model="batchInvalidDialogVisible" title="作废订单" width="550px">
			<div class="batch-edit-top-stat">
				<el-icon class="batch-edit-stat-icon">
					<Edit />
				</el-icon>
				当前共选择了{{ batchInvalidList.length }}条订单
			</div>

			<!-- 显示选中的订单列表 -->
			<div class="selected-orders-summary"
				style="margin-bottom: 16px; padding: 12px; background-color: var(--el-color-info-light-9); border-radius: 6px;">
				<div style="margin-bottom: 8px; font-weight: 600;">选中的订单：</div>
				<div style="max-height: 100px; overflow-y: auto;">
					<el-tag v-for="item in batchInvalidList" :key="item.id" size="small" style="margin: 2px 4px 2px 0;">
						{{ item.orderItemId }}
					</el-tag>
				</div>
			</div>

			<!-- 作废原因输入 -->
			<div style="margin-bottom: 16px;">
				<el-form label-width="110px">
					<el-form-item label="作废原因：">
						<el-input v-model="invalidReasonText" type="textarea" :rows="5"
							:autosize="{ minRows: 3, maxRows: 10 }" placeholder="请输入作废原因"
							style="white-space: normal; word-break: break-all;" />
					</el-form-item>
				</el-form>
			</div>

			<template #footer>
				<span class="dialog-footer">
					<el-button @click="batchInvalidDialogVisible = false">关闭</el-button>
					<el-button type="primary" @click="saveBatchInvalid" :loading="batchInvalidLoading">确定</el-button>
				</span>
			</template>
		</el-dialog>

		<!-- 批量截单弹窗 -->
		<el-dialog v-model="batchHoldupDialogVisible" title="截单" width="550px">
			<div class="batch-edit-top-stat">
				<el-icon class="batch-edit-stat-icon">
					<Edit />
				</el-icon>
				当前共选择了{{ batchHoldupList.length }}条订单
			</div>

			<!-- 显示选中的订单列表 -->
			<div class="selected-orders-summary"
				style="margin-bottom: 16px; padding: 12px; background-color: var(--el-color-info-light-9); border-radius: 6px;">
				<div style="margin-bottom: 8px; font-weight: 600;">选中的订单：</div>
				<div style="max-height: 100px; overflow-y: auto;">
					<el-tag v-for="item in batchHoldupList" :key="item.id" size="small" style="margin: 2px 4px 2px 0;">
						{{ item.orderItemId }}
					</el-tag>
				</div>
			</div>

			<!-- 截单原因选择 -->
			<div style="margin-bottom: 16px;">
				<el-form label-width="110px">
					<el-form-item label="截单原因：">
						<el-select v-model="selectedHoldupReason" placeholder="请选择截单原因"
							style="width: 100%; margin-bottom: 8px;" @change="onHoldupReasonChange" clearable>
							<el-option v-for="option in holdupReasonOptions" :key="option.value" :label="option.label"
								:value="option.value" />
						</el-select>
						<el-input v-model="holdupReasonText" type="textarea" :rows="5"
							:autosize="{ minRows: 3, maxRows: 10 }" placeholder="请输入截单原因或从上方下拉选择"
							style="white-space: normal; word-break: break-all;" />
					</el-form-item>
				</el-form>
			</div>

			<template #footer>
				<span class="dialog-footer">
					<el-button @click="batchHoldupDialogVisible = false">关闭</el-button>
					<el-button type="primary" @click="saveBatchHoldup" :loading="batchHoldupLoading">确定</el-button>
				</span>
			</template>
		</el-dialog>

		<!-- 转已发货弹窗（回传跟踪号） -->
		<el-dialog v-model="batchChangeShippedDialogVisible"
			:title="batchChangeShippedMode === 'tracking' ? '订单回传跟踪号' : '订单转已发货'" width="800px">
			<div class="batch-edit-top-stat">
				<el-icon class="batch-edit-stat-icon">
					<Edit />
				</el-icon>
				当前共选择了{{ batchChangeShippedList.length }}条订单
			</div>
			<div class="batch-edit-card-list-vertical">
				<el-card v-for="(item, idx) in batchChangeShippedList" :key="item.id" shadow="always"
					class="batch-edit-card-vertical">
					<template #header>
						<div class="batch-edit-card-header flex-header">
							<span>订单号：{{ item.orderItemId }}</span>
							<span class="ref-id">参考编号：{{ item.orderId }}</span>
						</div>
					</template>
					<el-row :gutter="24">
						<el-col :span="12">
							<el-form :model="item" class="batch-edit-form-nice">
								<el-form-item label="承运商">
									<el-input v-model="item.supplierName" type="textarea"
										:autosize="{ minRows: 1, maxRows: 3 }"
										style="white-space: normal; word-break: break-all;" />
								</el-form-item>
							</el-form>
						</el-col>
						<el-col :span="12">
							<el-form :model="item" class="batch-edit-form-nice" :ref="`trackingForm_${idx}`">
								<el-form-item label="物流跟踪号" :rules="trackingNumberRule" prop="trackingNumberItem">
									<el-input v-model="item.trackingNumberItem" type="textarea"
										:autosize="{ minRows: 1, maxRows: 3 }"
										style="white-space: normal; word-break: break-all;" />
								</el-form-item>
							</el-form>
						</el-col>
					</el-row>
				</el-card>
			</div>
			<template #footer>
				<span class="dialog-footer">
					<el-button @click="batchChangeShippedDialogVisible = false">关闭</el-button>
					<el-button type="primary" @click="saveBatchChangeShipped"
						:loading="batchChangeShippedLoading">确定</el-button>
				</span>
			</template>
		</el-dialog>

		<!-- 批量转待发货弹窗 -->
		<el-dialog v-model="batchChangePendingShipDialogVisible" title="订单转待发货" width="800px">
			<div class="batch-edit-top-stat">
				<el-icon class="batch-edit-stat-icon">
					<Edit />
				</el-icon>
				当前共选择了{{ batchChangePendingShipList.length }}条订单
			</div>
			<div class="batch-edit-card-list-vertical">
				<el-card v-for="(item, idx) in batchChangePendingShipList" :key="item.id" shadow="always"
					class="batch-edit-card-vertical">
					<template #header>
						<div class="batch-edit-card-header flex-header">
							<span>订单号：{{ item.orderItemId }}</span>
							<span class="ref-id">参考编号：{{ item.orderId }}</span>
						</div>
					</template>
					<el-row :gutter="24">
						<el-col :span="24">
							<el-form :model="item" class="batch-edit-form-nice">
								<el-form-item label="仓库单号" :rules="warehouseOrderIdRule" prop="warehouseOrderId">
									<el-input v-model="item.warehouseOrderId" type="textarea"
										:autosize="{ minRows: 1, maxRows: 3 }" placeholder="请输入仓库单号"
										style="white-space: normal; word-break: break-all;" />
								</el-form-item>
							</el-form>
						</el-col>
					</el-row>
				</el-card>
			</div>
			<template #footer>
				<span class="dialog-footer">
					<el-button @click="batchChangePendingShipDialogVisible = false">关闭</el-button>
					<el-button type="primary" @click="saveBatchChangePendingShip"
						:loading="batchChangePendingShipLoading">确定</el-button>
				</span>
			</template>
		</el-dialog>

		<el-dialog v-model="rmaDialogCertainVisible" :title="'新增RMA工单二次确认'" width="400px">
			<h3 style="color: red">{{ rmaDialogMessage }}</h3>
			<template #footer>
				<span class="dialog-footer">
					<el-button @click="rmaDialogCertainVisible = false">关闭</el-button>
					<el-button type="primary" @click="rmaManage(rowData)">确定</el-button>
				</span>
			</template>
		</el-dialog>


		<!-- 批量修改SKU弹窗 -->
		<el-dialog v-model="batchEditSkuDialogVisible" title="修改仓库SKU" width="700px">
			<div class="batch-edit-top-stat">
				<el-icon class="batch-edit-stat-icon">
					<Edit />
				</el-icon>
				当前共选择了{{ batchEditSkuList.length }}条订单
			</div>
			<div class="batch-edit-card-list-vertical">
				<el-card v-for="(item, idx) in batchEditSkuList" :key="item.id" shadow="always"
					class="batch-edit-card-vertical">
					<template #header>
						<div class="batch-edit-card-header flex-header">
							<span>订单号：{{ item.orderItemId }}</span>
							<span class="ref-id">参考编号：{{ item.orderId }}</span>
						</div>
					</template>
					<div v-for="(sku, skuIndex) in item.orderItemSkuList" :key="sku.id" class="sku-edit-section">
						<div class="sku-title">SKU #{{ skuIndex + 1 }}</div>
						<el-form :model="sku" label-width="100px" class="batch-edit-form-nice">
							<el-row>
								<el-form-item label="平台SKU">
									<el-input v-model="sku.platformSku" disabled />
								</el-form-item>
							</el-row>
							<el-row>
								<el-form-item label="仓库SKU">
									<el-select v-model="sku._selectValue" filterable remote
										:remote-method="(query) => handleBatchWarehouseSkuSearch(query, sku, item.platformCode)"
										:loading="warehouseSkuLoading" placeholder="请输入仓库SKU" style="width: 100%"
										clearable :reserve-keyword="false" :multiple="false"
										@clear="() => handleBatchWarehouseSkuClear(sku)"
										@change="(value) => handleBatchWarehouseSkuChange(value, sku)">
										<el-option v-for="(option, idx) in sku.warehouseSkuOptions" :key="option.value"
											:label="option.label" :value="option.value" />
									</el-select>
								</el-form-item>
							</el-row>
						</el-form>
					</div>
				</el-card>
			</div>
			<template #footer>
				<span class="dialog-footer">
					<el-button @click="batchEditSkuDialogVisible = false">关闭</el-button>
					<el-button type="primary" @click="saveBatchUpdateWarehouseSku">确定</el-button>
				</span>
			</template>
		</el-dialog>

		<!-- 试算运费弹窗 -->
		<el-dialog v-model="calcLogiFeeDialogVisible" title="试算运费" width="90%" :fullscreen="false"
			:close-on-click-modal="false" :destroy-on-close="true" class="calc-logi-fee-dialog">
			<el-form :model="calcLogiFeeForm" label-width="90px" class="calc-logi-fee-form">
				<!-- 表单内容同前 -->
				<el-row :gutter="20">
					<el-col :span="12">
						<el-form-item label="仓库">
							<el-select v-model="calcLogiFeeForm.warehouseId" placeholder="请选择仓库" style="width: 100%"
								@change="handleWarehouseChange" filterable>
								<el-option v-for="item in warehouseOptions" :key="item.value" :label="item.label"
									:value="item.value" />
							</el-select>
						</el-form-item>
					</el-col>
					<el-col :span="12">
						<el-form-item label="运输方式">
							<el-select v-model="calcLogiFeeForm.logiIds" multiple placeholder="请选择运输方式"
								style="width: 100%" @change="handleLogisticsChange" filterable>
								<el-option v-for="item in logisticsTypeOptions" :key="item.value" :label="item.label"
									:value="item.value" />
							</el-select>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row :gutter="20">
					<el-col :span="12">
						<el-form-item label="国家">
							<el-select v-model="calcLogiFeeForm.country" placeholder="请选择国家" style="width: 100%"
								@change="handleCountryChange" filterable>
								<el-option v-for="item in countryOptions" :key="item.value" :label="item.label"
									:value="item.value" />
							</el-select>
						</el-form-item>
					</el-col>
					<el-col :span="12">
						<el-form-item label="省/州">
							<el-input v-model="calcLogiFeeForm.province" />
						</el-form-item>
					</el-col>
				</el-row>
				<el-row :gutter="20">
					<el-col :span="12">
						<el-form-item label="城市">
							<el-input v-model="calcLogiFeeForm.city" />
						</el-form-item>
					</el-col>
					<el-col :span="12">
						<el-form-item label="邮编">
							<el-input v-model="calcLogiFeeForm.zipcode" />
						</el-form-item>
					</el-col>
				</el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="仓库SKU">
              <el-input v-model="calcLogiFeeForm.warehouseSku" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="可选仓库：">
              <span v-if="gatherWarehouseList.length === 0">暂无可选仓库</span>
              <span v-else style="margin-left: 8px;">
								<el-tag v-for="item in gatherWarehouseList" :key="item.warehouseId" size="small"
                        style="margin-right: 4px; cursor: pointer;"
                        :type="calcLogiFeeForm.warehouseId === item.warehouseId ? 'primary' : 'info'"
                        @click="handleSelectGatherWarehouse(item)">
									{{ item.warehouseName + '(' + item.warehouseCode + ')' }}
								</el-tag>
							</span>
            </el-form-item>
          </el-col>
        </el-row>
				<el-row :gutter="20">
					<el-col :span="20">
						<el-form-item label="规格">
							<div class="spec-inputs">
								<el-input v-model="calcLogiFeeForm.length" placeholder="长" class="spec-input">
									<template #append>长(cm)</template>
								</el-input>
								<el-input v-model="calcLogiFeeForm.width" placeholder="宽" class="spec-input">
									<template #append>宽(cm)</template>
								</el-input>
								<el-input v-model="calcLogiFeeForm.height" placeholder="高" class="spec-input">
									<template #append>高(cm)</template>
								</el-input>
								<el-input v-model="calcLogiFeeForm.grossWeight" placeholder="重量" class="spec-input">
									<template #append>毛重(kg)</template>
								</el-input>
							</div>
						</el-form-item>
					</el-col>
          <el-col v-if="calcLogiFeeForm.platformCode === 'TEMU'" style="margin-left: -50px;margin-top: 2px;" :span="2">
            <el-form-item  label-width="120px"  label="TEMU线上物流">
              <el-switch
                v-model="temuOnlineLogistics"
                active-text="启用"
                inactive-text="禁用"
                @change="switchTemuOnline"
                :active-value="1"
                :inactive-value="0"
                inline-prompt
                style="margin-left: 0; text-align: left;" />
            </el-form-item>
          </el-col>
				</el-row>
			</el-form>

			<!-- 运费明细表格 -->
			<el-table :data="calcLogiFeeResult" style="margin-top: 16px;">
				<el-table-column prop="logiName" label="物流渠道" width="250px" :show-overflow-tooltip="false">
					<template #default="scope">
						<div style="white-space: pre-wrap; line-height: 1.5;">
							{{ scope.row.logiName }}
						</div>
					</template>
				</el-table-column>
				<el-table-column v-if="temuOnlineLogistics" width="250px" prop="remark" label="描述" />
				<el-table-column v-else prop="bw" label="计费重" />
				<el-table-column prop="zoneName" label="分区" />
				<!-- <el-table-column prop="logisticsFee" label="基本费用" /> -->
				<!-- <el-table-column prop="otherFee" label="其他费用" /> -->
				<el-table-column prop="totalFee" label="总费用">
					<template #default="scope">
						<span style="font-weight: 700; color: #f56c6c; font-size: 14px;">
							{{ scope.row.totalFee }}
						</span>
					</template>
				</el-table-column>
				<el-table-column prop="isocode" label="币种" />
				<!--				<el-table-column prop="remark" label="详情" width="350px" :show-overflow-tooltip="false">-->
				<!--					<template #default="scope">-->
				<!--						<div style="white-space: pre-wrap; word-break: break-all; line-height: 1.5;">-->
				<!--							{{ scope.row.remark }}-->
				<!--						</div>-->
				<!--					</template>-->
				<!--				</el-table-column>-->
				<el-table-column prop="pickUpFlag" label="配送方式" width="80">
					<template #default="scope">
						<span v-if="scope.row.pickUpFlag" style="font-weight: 700; color: #FF7C00;">自提</span>
						<span v-else>仓配</span>
					</template>
				</el-table-column>
				<el-table-column label="操作" width="250">
					<template #default="scope">
						<el-button v-if="scope.row.totalFee" size="small" type="danger" @click="handleChooseCalcLogiFee(scope.row)">选择</el-button>
						<el-button v-if="temuOnlineLogistics" size="small" type="danger" :loading="temuOnlineLogisticsLoading" @click="buyTemuLabel(scope.row)">购买</el-button>
					</template>
				</el-table-column>
			</el-table>

			<template #footer>
				<span class="dialog-footer">
					<el-button @click="calcLogiFeeDialogVisible = false">关闭</el-button>
					<el-button type="primary" :loading="calcLogiFeeLoading" @click="calcLogiFeeAction">试算</el-button>
				</span>
			</template>
		</el-dialog>
	</div>

	<!-- 自定义标记弹窗 -->
	<el-dialog v-model="customTagDialogVisible" title="设置自定义标记" width="600px" :close-on-click-modal="false">
		<el-form :model="customTagForm" label-width="100px">
			<div class="batch-edit-top-stat">
				当前共选择了{{ selectRows?.length || 0 }} 个订单
			</div>

			<!-- 操作类型选择 -->
			<el-form-item label="操作类型:">
				<el-radio-group v-model="customTagForm.operationType">
					<el-radio :label="1">选择已有标记</el-radio>
					<el-radio :label="2">新增标记</el-radio>
				</el-radio-group>
			</el-form-item>

			<!-- 选择已有标记 -->
			<template v-if="customTagForm.operationType === 1">
				<el-form-item label="自定义标记:">
					<el-select v-model="customTagForm.selectedTag" placeholder="请选择标记" style="width: 100%" clearable
						value-key="id">
						<el-option v-for="tag in orderTagList" :key="tag.id" :label="tag.name" :value="tag">
							<div style="display: flex; align-items: center; justify-content: space-between;">
								<span>{{ tag.name }}</span>
								<span style="width: 12px; height: 12px; border-radius: 2px; margin-left: 8px;"
									:style="{ backgroundColor: tag.code }"></span>
							</div>
						</el-option>
					</el-select>
				</el-form-item>
			</template>

			<!-- 新增标记 -->
			<template v-if="customTagForm.operationType === 2">
				<el-form-item label="标记名称:" prop="name" :rules="tagRules.name">
					<el-input v-model="customTagForm.name" placeholder="请输入标记名称" maxlength="50" show-word-limit />
				</el-form-item>

				<el-form-item label="标记颜色:" prop="conditions" :rules="tagRules.conditions">
					<el-color-picker v-model="customTagForm.conditions" size="default" />
					<span style="margin-left: 10px; color: #606266;">{{ customTagForm.conditions || '#409EFF' }}</span>
				</el-form-item>

				<el-form-item label="冻结订单:" prop="method">
					<el-switch v-model="customTagForm.method" active-text="是" inactive-text="否" active-value="1"
						inactive-value="0" />
				</el-form-item>

				<el-form-item prop="status" label="状态:">
					<el-switch v-model="customTagForm.status" active-text="启用" inactive-text="禁用" />
				</el-form-item>

				<el-form-item label="备注:" prop="remark">
					<el-input v-model="customTagForm.remark" type="textarea" :rows="3" placeholder="请输入备注信息（可选）"
						maxlength="200" show-word-limit />
				</el-form-item>
			</template>
		</el-form>
		<template #footer>
			<span class="dialog-footer">
				<el-button @click="customTagDialogVisible = false">取消</el-button>
				<el-button type="primary" @click="handleCustomTagSave" :loading="customTagSaving">
					确定
				</el-button>
			</span>
		</template>
	</el-dialog>

	<!-- 发货审核弹窗 -->
	<el-dialog v-model="shippingAuditDialogVisible" title="发货审核" width="650px" class="shipping-audit-dialog">
		<el-form :model="shippingAuditForm" label-width="140px" class="shipping-audit-form">
			<div class="batch-edit-top-stat">
				当前共选择了{{ selectRows?.length || 0 }} 个订单
			</div>

			<!-- 操作类型选择 -->
			<el-form-item label-width="150px" label="仓库及运输方式选择">
				<el-radio-group v-model="shippingAuditForm.warehouseOption" @change="handleWarehouseOptionChange">
					<el-radio :label="1">按已分配仓库</el-radio>
					<el-radio :label="2">重新指定仓库</el-radio>
				</el-radio-group>
			</el-form-item>

			<template v-if="shippingAuditForm.warehouseOption === 2">
				<el-form-item label="仓库">
					<el-select v-model="shippingAuditForm.warehouseId" placeholder="请选择仓库"
						@change="handleShippingAuditWarehouseChange" style="width: 100%" filterable clearable>
						<el-option v-for="warehouse in warehouseList" :key="warehouse.warehouseId"
							:label="warehouse.warehouseName" :value="warehouse.warehouseId" />
					</el-select>
				</el-form-item>

				<el-form-item label="运输方式">
					<el-select v-model="shippingAuditForm.logisticsId" placeholder="请先选择仓库" style="width: 100%"
						filterable clearable :disabled="!shippingAuditForm.warehouseId || logisticsLoading"
						:loading="logisticsLoading">
						<el-option v-for="logistics in logisticsList" :key="logistics.logisticsId"
							:label="logistics.logisticsName" :value="logistics.logisticsId" />
					</el-select>
				</el-form-item>
			</template>
		</el-form>

		<template #footer>
			<span class="dialog-footer">
				<el-button @click="shippingAuditDialogVisible = false">取消</el-button>
				<el-button type="primary" @click="confirmShippingAudit" :loading="shippingAuditLoading">
					确认审核
				</el-button>
			</span>
		</template>
	</el-dialog>
	<!-- 手工建单弹窗 -->
	<el-dialog v-model="manualOrderDialogVisible" title="创建平台订单" width="1100px" class="manual-order-dialog"
		:close-on-click-modal="false">
		<el-form :model="manualOrderForm" :rules="manualOrderRules" ref="manualOrderFormRef" label-width="120px"
			class="manual-order-form">
			<!-- 基本信息区域 -->
			<el-card class="form-section-card">
				<template #header>
					<div class="section-header">
						<el-icon>
							<Document />
						</el-icon>
						<span>基本信息</span>
					</div>
				</template>
				<el-row :gutter="20">
					<el-col :span="8">
						<el-form-item label="平台标识" prop="platform">
							<template
								v-if="manualOrderForm.platform === 'AU_HRN' || manualOrderForm.platform === 'IE_HRN' || manualOrderForm.platform === 'UK_HRN'">
								<el-select v-model="manualOrderForm.platform" placeholder="请选择平台标识" style="width: 100%">
									<el-option label="AU_HRN" value="AU_HRN" />
									<el-option label="IE_HRN" value="IE_HRN" />
									<el-option label="UK_HRN" value="UK_HRN" />
								</el-select>
							</template>
							<template v-else>
								<el-input v-model="manualOrderForm.platform" disabled />
							</template>
						</el-form-item>
					</el-col>
          <el-col :span="8">
            <el-form-item label="买家ID" prop="buyerId">
              <el-input v-model="manualOrderForm.buyerId" placeholder="请输入买家ID"/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="销售渠道" prop="salesChannel">
              <el-input v-model="manualOrderForm.salesChannel" placeholder="请输入销售渠道" />
            </el-form-item>
          </el-col>
				</el-row>
				<el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="订单号" prop="orderId">
              <el-input v-model="manualOrderForm.orderId" placeholder="请输入订单号" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="平台订单号" prop="platformOrderId">
              <el-input v-model="manualOrderForm.platformOrderId" placeholder="请输入平台订单号" />
            </el-form-item>
          </el-col>
					<el-col :span="8">
						<el-form-item label="站点" prop="site">
							<el-input v-model="manualOrderForm.site" placeholder="请输入站点" />
						</el-form-item>
					</el-col>
				</el-row>
				<el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="下单时间" prop="orderDate">
              <el-date-picker v-model="manualOrderForm.orderDate" type="datetime" placeholder="请选择下单时间"
                              format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" style="width: 100%" />
            </el-form-item>
          </el-col>
					<el-col :span="8">
						<el-form-item label="计划发货时间" prop="planShipDate">
							<el-date-picker v-model="manualOrderForm.planShipDate" type="date" placeholder="请选择计划发货时间"
								format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 100%" />
						</el-form-item>
					</el-col>
          <el-col :span="8" v-if="manualOrderForm.platform === 'EBAY'">
            <el-form-item label="eBay ID" prop="thirdBuyerId">
              <el-input v-model="manualOrderForm.thirdBuyerId" placeholder="请输入订单号"/>
            </el-form-item>
          </el-col>
				</el-row>
			</el-card>

			<!-- 商品信息区域 -->
			<el-card class="form-section-card">
				<template #header>
					<div class="section-header">
						<el-icon>
							<Goods />
						</el-icon>
						<span>商品信息</span>
						<span v-if="!manualOrderForm.id"
							style="margin-left: 10px; color: red;">(选择多个平台SKU,保存时会按平台SKU拆分成多个平台订单)</span>
						<el-button v-if="!manualOrderForm.id" type="primary" size="small" @click="addSku"
							style="margin-left: auto;" :icon="Plus">
							添加平台SKU
						</el-button>
					</div>
				</template>
				<div class="sku-list-container">
					<div v-for="(sku, index) in manualOrderForm.skuList" :key="index" class="sku-item-container">
						<el-card shadow="hover" class="sku-item-card">
							<template #header>
								<div class="sku-item-header">
									<span class="sku-item-title">SKU #{{ index + 1 }}</span>
									<el-button v-if="!manualOrderForm.id && manualOrderForm.skuList.length > 1"
										type="danger" size="small" @click="removeSku(index)" :icon="Delete" circle />
								</div>
							</template>
							<el-row :gutter="20">
								<el-col :span="8">
									<el-form-item :label="'平台SKU'" :prop="`skuList.${index}.sku`"
										:rules="[{ required: true, message: '请选择平台SKU', trigger: 'change' }]">
										<el-select v-model="sku.sku" filterable remote
											:remote-method="(query) => handlePlatformSkuSearch(query)"
											:loading="platformSkuLoading" placeholder="请输入平台SKU搜索" style="width: 100%"
											clearable :reserve-keyword="false" @clear="handlePlatformSkuClear">
											<el-option v-for="option in platformSkuOptions" :key="option.value"
												:label="option.label" :value="option.value" />
										</el-select>
									</el-form-item>
								</el-col>
								<el-col :span="8">
									<el-form-item :label="'单价'" :prop="`skuList.${index}.price`"
										:rules="[{ required: true, message: '请输入单价', trigger: 'blur' }]">
										<el-input-number v-model="sku.price" placeholder="请输入单价" :min="0" :precision="2"
											:step="0.01" controls-position="right" style="width: 100%" />
									</el-form-item>
								</el-col>
								<el-col :span="8">
									<el-form-item :label="'数量'" :prop="`skuList.${index}.quantity`"
										:rules="[{ required: true, message: '请输入数量', trigger: 'blur' }]">
										<el-input-number v-model="sku.quantity" placeholder="请输入数量" :min="1"
											:max="99999" :step="1" controls-position="right" style="width: 100%" />
									</el-form-item>
								</el-col>
                <el-col :span="8">
                  <el-form-item :label="'前端售价'" :prop="`skuList.${index}.salesPrice`">
                    <el-input-number v-model="sku.salesPrice" placeholder="请输入前端售价" :min="0" :precision="2"
                                     :step="0.01" controls-position="right" style="width: 100%" />
                  </el-form-item>
                </el-col>
                <el-col :span="8" v-if="manualOrderForm.platform === 'EBAY'">
                  <el-form-item :label="'Transaction ID'" :prop="`skuList.${index}.lineOrderId`"
                                :rules="[{ required: true, message: '请输入Transaction ID', trigger: 'blur' }]">
                    <el-input v-model="sku.lineOrderId" placeholder="请输入Transaction ID" style="width: 100%"/>
                  </el-form-item>
                </el-col>
                <el-col :span="8" v-if="manualOrderForm.platform === 'EBAY'">
                  <el-form-item :label="'Item number'" :prop="`skuList.${index}.lineItemId`"
                                :rules="[{ required: true, message: '请输入Item number', trigger: 'blur' }]">
                    <el-input v-model="sku.lineItemId" placeholder="请输入Item number" style="width: 100%"/>
                  </el-form-item>
                </el-col>
							</el-row>
						</el-card>
					</div>
				</div>
			</el-card>

			<!-- 金额信息区域 -->
			<el-card class="form-section-card">
				<template #header>
					<div class="section-header">
						<el-icon>
							<Document />
						</el-icon>
						<span>金额信息</span>
					</div>
				</template>
				<el-row :gutter="20">
					<el-col :span="8">
						<el-form-item label="订单总金额" prop="orderAmount">
							<el-input-number v-model="manualOrderForm.orderAmount" placeholder="请输入订单总金额" :min="0"
								:precision="2" :step="0.01" controls-position="right" style="width: 100%" />
						</el-form-item>
					</el-col>
					<el-col :span="8">
						<el-form-item label="运费" prop="salesFreight">
							<el-input-number v-model="manualOrderForm.salesFreight" placeholder="请输入运费" :min="0"
								:precision="2" :step="0.01" controls-position="right" style="width: 100%" />
						</el-form-item>
					</el-col>
					<el-col :span="8">
						<el-form-item label="平台手续费" prop="platformFee">
							<el-input-number v-model="manualOrderForm.platformFee" placeholder="平台手续费" :min="0"
								:precision="2" :step="0.01" controls-position="right" style="width: 100%" />
						</el-form-item>
					</el-col>
				</el-row>
				<el-row :gutter="20">
					<el-col :span="8">
						<el-form-item label="卖家折扣" prop="sellerDiscount">
							<el-input-number v-model="manualOrderForm.sellerDiscount" placeholder="请输入卖家折扣" :min="0"
								:precision="2" :step="0.01" controls-position="right" style="width: 100%" />
						</el-form-item>
					</el-col>
					<el-col :span="8">
						<el-form-item label="平台折扣" prop="platformDiscount">
							<el-input-number v-model="manualOrderForm.platformDiscount" placeholder="请输入平台折扣" :min="0"
								:precision="2" :step="0.01" controls-position="right" style="width: 100%" />
						</el-form-item>
					</el-col>
          <el-col :span="8">
            <el-form-item label="币种" prop="currency">
              <el-select v-model="manualOrderForm.currency" filterable clearable placeholder="请选择币种"
                         style="width: 100%">
                <el-option v-for="opt in currencyOptions" :key="opt.value" :label="opt.label"
                           :value="opt.value" />
              </el-select>
            </el-form-item>
          </el-col>
				</el-row>
			</el-card>

			<!-- 收货信息区域 -->
			<el-card class="form-section-card">
				<template #header>
					<div class="section-header">
						<el-icon>
							<Location />
						</el-icon>
						<span>收货信息</span>
					</div>
				</template>
				<el-row :gutter="20">
					<el-col :span="8">
						<el-form-item label="收件人姓名" prop="name">
							<el-input v-model="manualOrderForm.name" placeholder="请输入收件人姓名" />
						</el-form-item>
					</el-col>
					<el-col :span="8">
						<el-form-item label="收件人电话" prop="phone">
							<el-input v-model="manualOrderForm.phone" placeholder="请输入收件人电话" />
						</el-form-item>
					</el-col>
          <el-col :span="8">
            <el-form-item label="收件人邮箱" prop="email">
              <el-input v-model="manualOrderForm.email" placeholder="请输入收件人邮箱" />
            </el-form-item>
          </el-col>
				</el-row>
				<el-row :gutter="20">
					<el-col :span="8">
						<el-form-item label="国家" prop="country">
							<el-select v-model="manualOrderForm.country" filterable clearable placeholder="请选择国家"
								style="width: 100%">
								<el-option v-for="opt in countryOptions" :key="opt.value" :label="opt.label"
									:value="opt.value" />
							</el-select>
						</el-form-item>
					</el-col>
          <el-col :span="8">
            <el-form-item label="省/州" prop="province">
              <el-input v-model="manualOrderForm.province" placeholder="请输入省/州" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="城市" prop="city">
              <el-input v-model="manualOrderForm.city" placeholder="请输入城市" />
            </el-form-item>
          </el-col>
				</el-row>
				<el-row :gutter="20">
					<el-col :span="8">
						<el-form-item label="邮编" prop="zipcode">
							<el-input v-model="manualOrderForm.zipcode" placeholder="请输入邮编" />
						</el-form-item>
					</el-col>
          <el-col :span="8">
            <el-form-item label="公司" prop="company">
              <el-input v-model="manualOrderForm.company" placeholder="请输入公司" />
            </el-form-item>
          </el-col>
				</el-row>
				<el-row :gutter="20">
					<el-col :span="12">
						<el-form-item label="街道1" prop="street1">
							<el-input v-model="manualOrderForm.street1" placeholder="请输入街道1" />
						</el-form-item>
					</el-col>
					<el-col :span="12">
						<el-form-item label="街道2" prop="street2">
							<el-input v-model="manualOrderForm.street2" placeholder="请输入街道2" />
						</el-form-item>
					</el-col>
				</el-row>
			</el-card>

			<!-- 其他信息区域 -->
			<el-card class="form-section-card">
				<template #header>
					<div class="section-header">
						<el-icon>
							<Edit />
						</el-icon>
						<span>其他信息</span>
					</div>
				</template>
				<el-row :gutter="20">
					<el-col :span="8">
						<el-form-item label="配运仓库" prop="orderDescription">
							<el-input v-model="manualOrderForm.orderDescription" placeholder="请输入配运仓库" />
						</el-form-item>
					</el-col>
					<el-col :span="8">
						<el-form-item label="订单分类" prop="orderClassification">
							<el-input v-model="manualOrderForm.orderClassification" placeholder="请输入订单类别" />
						</el-form-item>
					</el-col>
					<el-col :span="8">
						<el-form-item label="物流承运商" prop="supplierName">
							<el-input v-model="manualOrderForm.supplierName" placeholder="请输入物流承运商" />
						</el-form-item>
					</el-col>
				</el-row>
				<el-row :gutter="20">
					<el-col :span="8">
						<el-form-item label="物流单号" prop="trackingNumber">
							<el-input v-model="manualOrderForm.trackingNumber" placeholder="请输入物流单号" />
						</el-form-item>
					</el-col>
					<el-col :span="8">
						<el-form-item label="配送方式" prop="deliveryType">
							<el-select v-model="manualOrderForm.deliveryType" placeholder="请选择配送方式" style="width: 100%">
								<el-option label="自提" :value="false" />
								<el-option label="仓库配送" :value="true" />
							</el-select>
						</el-form-item>
					</el-col>
					<el-col :span="8">
						<el-form-item label="是否预售" prop="presale">
							<el-select v-model="manualOrderForm.presale" placeholder="请选择是否预售" style="width: 100%">
								<el-option label="否" :value="0" />
								<el-option label="是" :value="1" />
							</el-select>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row :gutter="20">
					<el-col :span="12">
						<el-form-item label="买家留言" prop="buyerMessage">
							<el-input v-model="manualOrderForm.buyerMessage" type="textarea"
								:autosize="{ minRows: 2, maxRows: 4 }" placeholder="请输入买家留言" />
						</el-form-item>
					</el-col>
				</el-row>
			</el-card>
		</el-form>

		<template #footer>
			<span class="dialog-footer">
				<el-button @click="manualOrderDialogVisible = false">取消</el-button>
				<el-button type="primary" @click="confirmManualOrder" :loading="manualOrderSaving">
					保存
				</el-button>
			</span>
		</template>
	</el-dialog>

	<!-- 订单日志弹窗 -->
	<el-dialog v-model="orderLogVisible" title="订单日志" style="max-width: 600px">
		<div class="order_log">
			<el-timeline v-if="activities != null && activities.length > 0" style="max-width: 600px;">
				<el-timeline-item v-for="(item, index) in activities" :key="index" color="#0bbd87"
					:timestamp="item.createTime" placement="top">
					<el-card>
						<h4>{{ item.opName }} -- {{ item.remark }}</h4>
						<div v-if="item.paramKeyword" style="margin-top: 8px">{{ item.paramKeyword }}</div>
					</el-card>
				</el-timeline-item>
			</el-timeline>
			<div style="text-align: center;font-size: 14px" v-else>
				<p>暂无日志</p>
			</div>
		</div>
		<template #footer>
			<span class="dialog-footer">
				<el-button @click="orderLogVisible = false">关闭</el-button>
			</span>
		</template>
	</el-dialog>

  <!-- 订单日志弹窗 -->
  <el-dialog v-model="singleWarehouseDialogVisible" title="切换仓库" style="max-width: 350px">
    <div class="order_log">

      <el-form  label-width="auto" >
        <el-form-item label="仓库">
          <el-select v-model="currentChangeWarehouseOrder.specifyWarehouseId" placeholder="please select your zone">
            <el-option v-for="item in wayfairWarehouse" :key="item.name"  :label="item.value" :value="item.name" />
          </el-select>
        </el-form-item>
      </el-form>
    </div>
    <template #footer>
			<span class="dialog-footer">
				<el-button @click="switchWarehouse">确定</el-button>
				<el-button @click="singleWarehouseDialogVisible = false">关闭</el-button>
			</span>
    </template>
  </el-dialog>



	<RmaDialog ref="rmaDialogRef" />
	<CancelDialog ref="cancelDialogRef" />
	<EbaySiteMessage ref="ebaySiteMessageRef" width="600px" />
	<ShowResult ref="showResultRef" />
	<ResendDialog ref="resendDialogRef" @success="handleResendSuccess" />
	<PodDialog ref="podDialogRef" />
	<AccessoryDialog ref="accessoryDialogRef" v-model:visible="showAccessoryDialog"
		:selected-rows="selectedRowForSkuMapping" :is-single-order="isSingleOrderMapping"
		@success="handleSkuMappingSuccess" />
	<ChangeLabelDialog ref="changeLabelDialogRef" v-model="changeLabelDialogVisible" :selected-orders="selectRows"
		@confirm="handleChangeLabelConfirm" />
	<ChangeOrderItemIdDialog v-model="changeOrderItemIdDialogVisible" :selected-orders="selectRows"
		:loading="changeOrderItemIdLoading" @confirm="handleChangeOrderItemIdConfirm" />
	<MergeOrderDialog v-model="mergeOrderVisible" :selected-rows="selectRows" @success="handleMergeSuccess" />
	<!-- 平台SKU关联仓库SKU弹窗 -->
	<PlatformSkuRelation ref="platformSkuRelationRef" />
	<OutboundListDialog ref="outboundListDialogRef" @jump="jumpToPendingShip" />
	<!-- 回到顶部 -->

</template>

<script setup>
import {computed, nextTick, onMounted, onUnmounted, reactive, ref, watch} from 'vue';
import orderListApi from '@/api/amazon/order/orderListApi.js';
import {getProgressingWorkOrderCount, getEBayUrl} from '@/api/amazon/order/workOrder.js';
import {listDictsByCode} from '@/api/sys/admin/dict.js';
import {dateFormat, dateTimesFormat} from '@/utils/index.js';
import {hasPermission} from '@/utils/permission.js';
import {format as formatDateTime} from '@/utils/formatDates.js';
import {ElMessage, ElMessageBox} from 'element-plus';
import {
  Bottom,
  Box,
  Calendar,
  Check,
  Connection,
  Close,
  Delete,
  Document,
  DocumentCopy,
  Edit,
  Goods,
  House,
  Location,
  Lock,
  Plus,
  Printer,
  QuestionFilled,
  Setting,
  Switch,
  Tickets,
  Top,
  Van,
  View, ChatDotSquare
} from '@element-plus/icons-vue'
import Message from "./message.vue";
import OrderDetail from "./order_detail.vue";
import Invoice from "./invoice.vue";
import Header from "./header.vue";
import RmaDialog from "./rma_dialog.vue";
import CancelDialog from "./cancel_dialog.vue";
import EbaySiteMessage from "./ebay_site_message.vue";
import ResendDialog from "./resend_dialog.vue";
import PodDialog from "./pod_dialog.vue";
import AccessoryDialog from "./accessory_dialog.vue";
import ChangeLabelDialog from "./change_label_dialog.vue";
import ChangeOrderItemIdDialog from "./change_orderItemId.vue";
import MergeOrderDialog from "./merge_order_dialog.vue";
import PlatformSkuRelation from "./platformSkuRelation.vue";
import OutboundListDialog from "./outbound_list_dialog.vue";
import TrackingPopover from "@/components/TrackingPopover.vue";
import {Change} from '@icon-park/vue-next';
import {useDark} from '@vueuse/core';
import {useRouter} from "vue-router";

import ShowResult from "@/components/dialog/showResult.vue"

import {useWebSocketStore} from "@/api/erp/ws/websocketService"

const router = useRouter();
// 黑夜模式状态
const isDark = useDark();

const props = defineProps({
	platformCode: {
		type: String,
		default: ''
  },
  routeOrderId: {
    type: [String, Array],
    default: ''
	},
  pendingOrderItemId: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:loading'])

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

function switchWarehouse(){
  let warehouseName = null;
  for(let i=0;i<wayfairWarehouse.value.length;i++){
    if (wayfairWarehouse.value[i].name === currentChangeWarehouseOrder.value.specifyWarehouseId){
      warehouseName = wayfairWarehouse.value[i].value;
      break
    }
  }
  orderListApi.updateWarehouse({
    id: currentChangeWarehouseOrder.value.id,
    specifyWarehouseId: currentChangeWarehouseOrder.value.specifyWarehouseId,
    warehouseName: warehouseName
  }).then(res=>{
    ElMessage.success("切换仓库成功")
    singleWarehouseDialogVisible.value = false
    refreshTable()
  })

}


const activities = ref([])

// 预售类型，1=预售，0=非预售
const presaleType = ref('0')
// 是否为配件订单
const accessoryFlag = ref(false)
// 订单类型（-1为原始订单）
const orderType = ref('-1')

const rowData = ref(null)



// 表格数据
const tableData = reactive({ records: [], total: 0 })
const loading = ref(false)
const headerRef = ref(null)
const messageRef = ref(null)
const invoiceRef = ref(null)
const orderDetailRef = ref(null)
const globalTable = ref(null)
const tableRef = ref(null)
let rmaDialogRef = ref()
let cancelDialogRef = ref()
let ebaySiteMessageRef = ref()
let showResultRef = ref()
let resendDialogRef = ref()
let podDialogRef = ref()
let accessoryDialogRef = ref()
let changeLabelDialogRef = ref()
let platformSkuRelationRef = ref()
let outboundListDialogRef = ref()

// 设置仓库SKU弹窗状态
const showAccessoryDialog = ref(false)
const selectedRowForSkuMapping = ref(null)
const isSingleOrderMapping = ref(false)




let pageContainer = ref(null)
const showBackTop = ref(false)
const showBackBottom = ref(false)

// 检查滚动位置
const checkScrollPosition = () => {
	const container = pageContainer.value
	if (!container) return

	const scrollTop = container.scrollTop
	const clientHeight = container.clientHeight
	const scrollHeight = container.scrollHeight

	//   console.log("scrollTop ======",scrollTop)
	//   console.log("clientHeight ======",clientHeight)
	//   console.log("scrollHeight ======",scrollHeight)

	// 显示/隐藏回到顶部按钮（距离顶部超过200px时显示）
	showBackTop.value = scrollTop > 200

	// 显示/隐藏回到底部按钮（距离底部超过200px时显示）
	showBackBottom.value = scrollHeight - (scrollTop + clientHeight) > 200
}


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




// 自定义标记规则
const tagRules = {
	name: [
		{ required: true, message: '请输入标记名称', trigger: 'blur' },
		{ min: 1, max: 50, message: '长度在 1 到 50 个字符', trigger: 'blur' }
	],
	conditions: [
		{ required: true, message: '请选择标记颜色', trigger: 'change' }
	]
}

// 物流跟踪号验证
const trackingNumberRule = [
	{ required: true, message: '请输入物流跟踪号', trigger: 'blur' }
]

// 仓库单号验证
const warehouseOrderIdRule = [
	{ required: true, message: '请输入仓库单号', trigger: 'blur' }
]

// 转仓相关
const warehouseDialogVisible = ref(false)
const selectedWarehouse = ref('')
const tnwWarehouseCodes = ref([])
const changeWarehouseLoading = ref(false)

// 单个订单切换仓库相关
const singleWarehouseDialogVisible = ref(false)
const singleSelectedWarehouse = ref('')
const singleChangeWarehouseLoading = ref(false)
const currentChangeWarehouseOrder = ref(null)

// 发货审核相关
const shippingAuditDialogVisible = ref(false)
const shippingAuditLoading = ref(false)
const logisticsLoading = ref(false)
const shippingAuditForm = ref({
	warehouseOption: 1, // 默认按已分配仓库
	selectedWarehouse: '',
	selectedLogistics: ''
})















const warehouseList = ref([])
const logisticsList = ref([])
const activeName = ref("first")
const notEditOrderStatus = ref([2, 3, 7])

const orderLogVisible = ref(false)
// const pushOrderVisible = ref(true)


// 手工建单相关
const manualOrderDialogVisible = ref(false)
const manualOrderSaving = ref(false)
const manualOrderFormRef = ref(null)
const manualOrderForm = ref({
	platform: '',
	orderId: '',
	orderDate: '',
	planShipDate: '',
	orderAmount: 0,
	salesFreight: 0,
	platformFee: 0,
	sellerDiscount: 0,
	platformDiscount: 0,
	currency: '',
	skuList: [{
		sku: '',
		price: 0,
    quantity: 1,
    salesPrice: 0,
    lineOrderId: '',
    lineItemId: '',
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
  site: '',
  thirdBuyerId: '',
})

// 仓库SKU下拉选项相关
const skuOptions = ref([])
const skuLoading = ref(false)

// 平台SKU下拉选项相关
const platformSkuOptions = ref([])
const platformSkuLoading = ref(false)

// 手工建单表单验证规则
const manualOrderRules = {
	platform: [
		{ required: true, message: '请输入平台标识', trigger: 'blur' }
	],
	orderId: [
		{ required: true, message: '请输入订单号', trigger: 'blur' }
	],
	platformOrderId: [
		{ required: true, message: '请输入平台订单号', trigger: 'blur' }
	],
	orderAmount: [
		{ required: true, message: '请输入订单总金额', trigger: 'blur' },
		{ type: 'number', min: 0, message: '订单总金额不能为负数', trigger: 'blur' }
	],
	salesFreight: [
		{ type: 'number', min: 0, message: '运费不能为负数', trigger: 'blur' }
	],
	platformFee: [
		{ type: 'number', min: 0, message: '平台手续费不能为负数', trigger: 'blur' }
	],
	sellerDiscount: [
		{ type: 'number', min: 0, message: '卖家折扣不能为负数', trigger: 'blur' }
	],
	platformDiscount: [
		{ type: 'number', min: 0, message: '平台折扣不能为负数', trigger: 'blur' }
	],
	salesPrice: [
		{ type: 'number', min: 0, message: '前端售价不能为负数', trigger: 'blur' }
	],
	currency: [
		{ required: true, message: '请选择币种', trigger: 'change' }
	],
	name: [
		{ required: true, message: '请输入收件人姓名', trigger: 'blur' }
	],
	country: [
		{ required: true, message: '请选择国家', trigger: 'change' }
	],
	city: [
		{ required: true, message: '请输入城市', trigger: 'blur' }
	],
	street1: [
		{ required: true, message: '请输入街道地址', trigger: 'blur' }
	],
	zipcode: [
		{ required: true, message: '请输入邮编', trigger: 'blur' }
	],
	salesChannel: [
		{ required: true, message: '请输入销售渠道', trigger: 'blur' }
	],
	buyerId: [
		{ required: true, message: '请输入卖家ID', trigger: 'blur' }
  ],
  thirdBuyerId: [
    {required: true, message: '请输入eBay ID', trigger: 'blur'}
  ]
}




function formatOrderTime(time) {
	if (!time) return '-'
	const text = String(time).trim()
	let value = time
	if (/^\d+$/.test(text)) {
		const num = Number(text)
		if (text.length === 10) {
			value = num * 1000
		} else if (text.length === 13) {
			value = num
		} else if (text.length === 14) {
			value = Math.floor(num / 10)
		}
	} else {
		const slashDate = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[- ](\d{1,2}:\d{2}(?::\d{2})?))?$/)
		if (slashDate) {
			const [, day, month, year, clock] = slashDate
			value = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}${clock ? ` ${clock}` : ''}`
		}
	}
	const formatted = formatDateTime(value)
	return formatted && formatted !== 'Invalid Date' ? formatted : text
}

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

// 计算选中订单的orderId列表
const selectedOrderNos = computed(() => {
	return selectRows.value.map(row => row.orderId)
})

// 分页相关
const currentPage = ref(1)
const pageSize = ref(50)

// 编辑相关
const editDialogVisible = ref(false)
const editLoading = ref(false)
const skuInfoVisible = ref(false)
const editForm = ref({
	id: '',
	orderId: '',
	platformCode: '',
	platformSku: '',
	materialSku: '',
	quantity: '',
	price: '',
	currency: '',
	orderAmount: '',
	salesFreight: '',
	platformFee: '',
	sellerDiscount: '',
	platformDiscount: '',
	salesPrice: '',
	buyerId: '',
	name: '',
	company: '',
	email: '',
	phone: '',
	country: '',
	province: '',
	city: '',
	street1: '',
	street2: '',
	zipcode: '',
	houseNumber: '',
	trackingNumberItem: '',
	trackingNumber: '',
	supplierName: '',
	warehouseRemark: '',
	labelUrl: '',
	taxNumber: '',
	eori: '',
	ioss: '',
	useVatAddressFlag: false
})

// 批量修改地址相关
const batchEditAddressDialogVisible = ref(false)
const batchEditAddressList = ref([])

// 批量修改备注相关
const batchEditRemarkDialogVisible = ref(false)
const batchEditRemarkList = ref([])
const remarkEditType = ref(1) // 1: 覆盖, 2: 追加
const batchRemarkContent = ref('') // 批量备注内容

// 批量作废相关
const batchInvalidDialogVisible = ref(false)
const batchInvalidList = ref([])
const batchInvalidLoading = ref(false)
const invalidReasonText = ref('')

// 批量截单相关
const batchHoldupDialogVisible = ref(false)
const batchHoldupList = ref([])
const batchHoldupLoading = ref(false)
const holdupReasonOptions = ref([])
const selectedHoldupReason = ref('')
const holdupReasonText = ref('')

// 批量转待发货相关
const batchChangePendingShipDialogVisible = ref(false)
const batchChangePendingShipList = ref([])
const batchChangePendingShipLoading = ref(false)

// 批量转已发货相关
const batchChangeShippedDialogVisible = ref(false)
const batchChangeShippedList = ref([])
const batchChangeShippedLoading = ref(false)
const batchChangeShippedMode = ref('shipped') // shipped | tracking

// 批量修改仓库SKU相关
const batchEditSkuDialogVisible = ref(false)
const batchEditSkuList = ref([])

const rmaDialogCertainVisible = ref(false)
const rmaDialogMessage = ref('')

// 国家下拉选项
const countryOptions = ref([]);
// 币种下拉选项
const currencyOptions = ref([]);

// 自动分仓加载状态
const autoSplitLoading = ref(false)
// 同步状态加载状态
const syncStatusLoading = ref(false)

// 转至预售加载状态
const changePresaleLoading = ref(false)

// 更换面单相关状态
const changeLabelLoading = ref(false)
const changeLabelDialogVisible = ref(false)
const generateTikTokLabelLoading = ref(false)
// 自定义单号发货审核弹窗
const changeOrderItemIdDialogVisible = ref(false)
const changeOrderItemIdLoading = ref(false)
const mergeOrderVisible = ref(false)

const wayfairWarehouse = ref([])

const tnwWarehouseCodeList = ref([])

const tnwWarehouseCodeMap = ref({})

const ws = ref(null)

const eBayUrls = ref([])

onMounted(async () => {
  listDictsByCode("WAYFAIR_WAREHOUSE_MAP").then(res=>{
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
		await fetchTnwWarehouseCodes();
	} catch (e) {
		countryOptions.value = [];
		currencyOptions.value = [];
	}

  fetchEbayHrefs()



});






// 试算运费相关
const calcLogiFeeDialogVisible = ref(false)
const calcLogiFeeLoading = ref(false) // 试算loading状态
const calcLogiFeeRowLoadingMap = ref(new Map()) // 列表中每行试算运费按钮的loading状态
const temuOnlineLogistics = ref(0)
const temuOnlineLogisticsLoading = ref(false)
const calcLogiFeeForm = ref({
	warehouseId: '',
	logiIds: [],
	country: '',
	name: '',
	phone: '',
	email: '',
  platformCode: '',
  salesChannel: '',
  orderItemId: null,
	province: '',
	city: '',
	street1: '',
	street2: '',
	zipcode: '',
	warehouseSku: '',
	length: '',
	width: '',
	height: '',
	grossWeight: '',
	shoppingCodeList: []
})
const warehouseOptions = ref([])
const logisticsTypeOptions = ref([])
const currentDetailId = ref('')

async function fetchTnwWarehouseCodes() {
	const tnwWarehouseRes = await orderListApi.getTnwWarehouseCodes();
	if (tnwWarehouseRes.code === '200' || tnwWarehouseRes.code === '201') {
		tnwWarehouseCodes.value = tnwWarehouseRes.data || [];
	}
}

// 监听平台变化
watch(() => props.platformCode, (newVal, oldVal) => {
	if (newVal) {
		// 只在AU_TNW平台时设置预售状态
		presaleType.value = newVal === 'AU_TNW' ? '0' : ''

		// 从其他平台切换到 AU_TNW 时重新拉取仓库代码（初始化仍由 onMounted 负责）
		if (newVal === 'AU_TNW' && oldVal && oldVal !== 'AU_TNW') {
			fetchTnwWarehouseCodes().catch(() => {})
		}

		// 重置Header组件的搜索条件
		if (headerRef.value) {
			headerRef.value.initSearchParams()
		}

		// 重置分页
		if (globalTable.value) {
			globalTable.value.resetPagination()
		}
	}
}, { immediate: true })

function fetchEbayHrefs() {
  getEBayUrl().then(res => {
    eBayUrls.value = [...res.data]
  })
}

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

// 处理预售类型变化
function handlePresaleTypeChange() {
	if (props.platformCode !== 'AU_TNW') return

	// 使用通用函数获取查询参数
	// getCurrentQueryParams会自动处理AU_TNW平台的presale和accessoryFlag逻辑
	const requestParams = getCurrentQueryParams()

	// 直接调用loadTableDataDirectly，避免getdataArea内部的重复处理
	currentPage.value = 1 // 重置页码
	loadTableDataDirectly(requestParams)
}

function handleAccessoryFlagChange() {
	if (props.platformCode !== 'AU_TNW') return

	// 使用通用函数获取查询参数，并设置配件标志
	// getCurrentQueryParams会自动处理AU_TNW平台的presale和accessoryFlag逻辑
	const accessoryFlagValue = accessoryFlag.value === 'true' || accessoryFlag.value === true
	const requestParams = getCurrentQueryParams({ accessoryFlag: accessoryFlagValue })

	// 直接调用loadTableDataDirectly，避免getdataArea内部的重复处理
	currentPage.value = 1 // 重置页码
	loadTableDataDirectly(requestParams)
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

function clickReturnTag(orderId, orderItemId) {
  if (orderItemId) {
    router.push({
      path: '/return/records',
      query: {
        title: '退件记录',
        path: '/return/records',
        rOId: orderItemId,
      }
    })
  } else {
    router.push({
      path: '/return/records',
      query: {
        title: '退件记录',
        path: '/return/records',
        wOrderId: orderId,
      }
    })
  }
}

function setTableLoading(val) {
	loading.value = !!val
	headerRef.value?.setSearchLoading?.(!!val)
	emit('update:loading', !!val)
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

	setTableLoading(true)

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
		...(currentRequestController && { signal: currentRequestController.signal })
	}


	// 调用API时传入配置
	const apiCall = requestConfig.signal
		? orderListApi.getOrderList(params, requestConfig)
		: orderListApi.getOrderList(params)
	apiCall.then(res => {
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
				setTableLoading(false)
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

// 显示消息模态框
function showMessageModal(row) {
	messageRef.value.show(row)
}

// 显示订单详情模态框
function showOrderModal(row) {
	orderDetailRef.value.show(row)
}

// 显示发票模态框
function showVatModal(row) {
	invoiceRef.value.show(row)
}

// 订单详情变化处理
function orderDetailChangeHandle(data) {
	tableData.records.forEach(item => {
		if (item.orderid === data.orderid) {
			item.remark = data.remark
		}
	})
}

// 选择行变化
function selectionChange(rows) {
	selectRows.value = rows
}

// 处理转至预售或非预售
async function handleChangePresale(isPresale) {
	if (!selectRows.value.length) {
		ElMessage.warning('请选择要转至' + (isPresale ? '预售' : '非预售') + '的订单')
		return
	}

	try {
		// 显示确认弹窗
		await ElMessageBox.confirm(
			`确定要将选中订单切换为${isPresale ? '预售' : '非预售'}订单？`,
			`转至${isPresale ? '预售' : '非预售'}确认`,
			{
				confirmButtonText: '确定',
				cancelButtonText: '取消',
				type: 'warning'
			}
		)

		changePresaleLoading.value = true
		const idList = selectRows.value.map(row => row.id)
		const res = await orderListApi.changePresaleType({
			idList,
			platformCode: currentPlatformCode.value,
			isPresale: isPresale
		})

		if (res.code === '200' || res.code === '201') {
			ElMessage.success(`转至${isPresale ? '预售' : '非预售'}成功`)
			// 清空勾选
			clearTableSelection()
			// 通过header组件刷新表格，保持所有搜索条件
			headerRef.value.refreshTable()
		} else {
			ElMessage.error(res.msg || `转至${isPresale ? '预售' : '非预售'}失败`)
		}
	} catch (error) {
		if (error !== 'cancel') {
			console.error(`转至${isPresale ? '预售' : '非预售'}失败:`, error)
			ElMessage.error(`转至${isPresale ? '预售' : '非预售'}失败`)
		}
	} finally {
		changePresaleLoading.value = false
	}
}

// 处理转仓
async function handleChangeWarehouse() {
	if (!selectRows.value.length) {
		ElMessage.warning('请选择要转仓的订单')
		return
	}
	warehouseDialogVisible.value = true
	selectedWarehouse.value = ''
}

// 处理单个订单切换仓库
function handleSingleChangeWarehouse(row) {
	currentChangeWarehouseOrder.value = row
	singleSelectedWarehouse.value = ''
	singleWarehouseDialogVisible.value = true
}

// 确认单个订单切换仓库
async function confirmSingleChangeWarehouse() {
	if (!singleSelectedWarehouse.value) {
		ElMessage.warning('请选择目标仓库')
		return
	}

	singleChangeWarehouseLoading.value = true
	try {
		const res = await orderListApi.changeWarehouse({
			idList: [currentChangeWarehouseOrder.value.id],
			originalWarehouse: singleSelectedWarehouse.value,
			platformCode: currentPlatformCode.value
		})

		if (res.code === '200' || res.code === '201') {
			ElMessage.success('切换仓库成功')
			singleWarehouseDialogVisible.value = false
			// 通过header组件刷新表格，保持所有搜索条件
			headerRef.value.refreshTable()
		} else {
			ElMessage.error(res.msg || '切换仓库失败')
		}
	} catch (error) {
		console.error('切换仓库失败:', error)
		ElMessage.error('切换仓库失败')
	} finally {
		singleChangeWarehouseLoading.value = false
	}
}

// 确认转仓
async function confirmChangeWarehouse() {
	if (!selectedWarehouse.value) {
		ElMessage.warning('请选择目标仓库')
		return
	}

	changeWarehouseLoading.value = true
	try {
		const idList = selectRows.value.map(row => row.id)
		const res = await orderListApi.changeWarehouse({
			idList,
			originalWarehouse: selectedWarehouse.value,
			platformCode: currentPlatformCode.value
		})

		if (res.code === '200' || res.code === '201') {
			ElMessage.success('转仓成功')
			// 清空勾选
			clearTableSelection()
			// 通过header组件刷新表格，保持所有搜索条件
			headerRef.value.refreshTable()
			warehouseDialogVisible.value = false
		} else {
			ElMessage.error(res.msg || '转仓失败')
		}
	} catch (error) {
		console.error('转仓失败:', error)
		ElMessage.error('转仓失败')
	} finally {
		changeWarehouseLoading.value = false
	}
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
		countryList: headerRef.value?.countryList,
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
	const mergedParams = { ...baseParams, ...extraParams }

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

// 刷新表格
function refreshTable() {
	currentPage.value = 1

	// getCurrentQueryParams会自动处理AU_TNW平台的presale和accessoryFlag逻辑
	const queryParams = getCurrentQueryParams()
	loadTableDataDirectly(queryParams, { immediate: true }) // 用户主动操作，立即执行
}

// 新增推送状态搜索条件
function handlePushStatusChange(val) {
	// 触发表格刷新，带上推送状态参数
	const queryParams = {
		currentpage: 1,
		pagesize: 10,
		platformCodes: getPlatformCodesForQuery(),
		pushStatus: val,
	}
	if (props.platformCode === 'AU_TNW') {
		// 让getdataArea函数内部处理presale和accessoryFlag的逻辑
		// 这里不直接传递这些参数，避免覆盖内部逻辑
	}
	getdataArea(queryParams)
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
		countryList: headerRef.value?.countryList,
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

	loadTableDataDirectly(queryParams, { immediate: true }) // 用户主动分页，立即执行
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
		countryList: headerRef.value?.countryList,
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

	loadTableDataDirectly(queryParams, { immediate: true }) // 用户主动分页，立即执行
}

// 处理编辑
async function handleEdit(row) {
	editForm.value = {
		id: row.id,
		orderId: row.orderId,
		orderItemId: row.orderItemId,
		orderAmount: row.orderAmount,
		platformCode: row.platformCode,
		salesFreight: row.salesFreight,
		platformFee: row.platformFee,
		sellerDiscount: row.sellerDiscount,
		platformDiscount: row.platformDiscount,
		salesPrice: row.salesPrice,
		currency: row.currency,
		buyerId: row.buyerId === null ? row.salesChannel : row.buyerId,
		name: row.name,
		company: row.company || '',
		email: row.email || '',
		phone: row.phone || '',
		country: row.country,
		province: row.province,
		city: row.city,
		street1: row.street1,
		street2: row.street2,
		zipcode: row.zipcode,
		houseNumber: row.houseNumber || '',
		warehouse: row.warehouse,
		shippingMethod: row.shippingMethod,
		trackingNumberItem: row.trackingNumberItem || '',
    trackingNumber: row.trackingNumber || '',
		supplierName: row.supplierName || '',
		labelUrl: row.labelUrl || '',
		warehouseRemark: row.warehouseRemark || '',
		taxNumber: row.taxNumber || '',
		eori: row.eori || '',
		ioss: row.ioss || '',
		useVatAddressFlag: row.useVatAddressFlag === true || row.useVatAddressFlag === 1,
		orderItemSkuList: row.orderItemSkuList ? row.orderItemSkuList.map(sku => ({
			...sku,
			materialSku: sku.materialSku || '',
			platformSku: sku.platformSku || '',
			amountRate: sku.amountRate || 1,
			_selectValue: sku.materialSku || '',
		})) : []
	}
	editDialogVisible.value = true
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

/**
 * 批量取消订单
 */
function showBatchCancelOrderDialog() {
	cancelDialogRef.value.state.dialogVisible = true
	cancelDialogRef.value.state.rowDatas = selectRows.value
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
		console.error('打开RMA管理对话框失败:', error)
	}
}

function handleResendSuccess() {
	const params = getCurrentQueryParams({ currentpage: currentPage.value })
	getdataArea(params)
}

async function getPodInfo(row) {
	try {
		podDialogRef.value.state.rowData = row
		podDialogRef.value.state.podDialogVisible = true
	} catch (error) {
		console.error('打开查件信息对话框失败:', error)
	}
}



async function openOrderLog(row, type) {
	orderLogVisible.value = true

	orderListApi.getOrderOpLog({
		...(type === 'order' ? { orderId: row.orderId } : { orderItemId: row.orderItemId }),
		param: type
	}).then(res => {
		activities.value = res.data
	})
}

// 处理设置仓库SKU
function handleSkuMapping(row) {
	selectedRowForSkuMapping.value = [row]
	isSingleOrderMapping.value = true  // 单个订单操作，需要回显
	showAccessoryDialog.value = true
}

// 处理批量设置仓库SKU
function handleBatchSkuMapping() {
	if (!selectRows.value || selectRows.value.length === 0) {
		ElMessage.warning('请先选择要设置仓库SKU的订单')
		return
	}
	selectedRowForSkuMapping.value = selectRows.value
	isSingleOrderMapping.value = false  // 批量操作，不需要回显
	showAccessoryDialog.value = true
}

// 处理设置仓库SKU成功后的回调
function handleSkuMappingSuccess() {
	// 刷新表格数据
	if (headerRef.value) {
		headerRef.value.refreshTable()
	} else {
		// 如果headerRef不存在，直接调用getdataArea
		const queryParams = {
			currentpage: currentPage.value,
			pagesize: pageSize.value,
			platformCode: props.platformCode,
			existOriginalOrder: headerRef.value?.orderType === '-1',
			status: headerRef.value?.orderType !== '-1' ? headerRef.value.orderType : undefined
		}

		if (props.platformCode === 'AU_TNW') {
			// 让getdataArea函数内部处理presale和accessoryFlag的逻辑
			// 这里不直接传递这些参数，避免覆盖内部逻辑
		}

		getdataArea(queryParams)
	}
	// 成功消息已在弹窗组件中显示，这里不再重复显示
}

// 处理手工建单编辑
async function handleManualOrderEdit(row) {
	// 填充手工建单表单数据
	const parsedOrderAmount = parseFloat(row.orderAmount)
	const parsedSalesFreight = parseFloat(row.salesFreight)
	const parsedPlatformFee = parseFloat(row.platformFee)
	const parsedSellerDiscount = parseFloat(row.sellerDiscount)
	const parsedPlatformDiscount = parseFloat(row.platformDiscount)
  const parsedSalesPrice = parseFloat(row.salesPrice)
	const parsedPrice = parseFloat(row.price)
	manualOrderForm.value = {
		id: row.id, // 添加ID用于更新
		platform: row.platform || row.platformCode,
		orderId: row.orderId,
		orderDate: row.orderDate,
		planShipDate: row.planShipDate || row.mustShipDate,
		orderAmount: Number.isNaN(parsedOrderAmount) ? null : parsedOrderAmount,
		salesFreight: Number.isNaN(parsedSalesFreight) ? null : parsedSalesFreight,
		platformFee: Number.isNaN(parsedPlatformFee) ? null : parsedPlatformFee,
		sellerDiscount: Number.isNaN(parsedSellerDiscount) ? null : parsedSellerDiscount,
		platformDiscount: Number.isNaN(parsedPlatformDiscount) ? null : parsedPlatformDiscount,
		currency: row.currency,
		skuList: [{
			sku: row.sku,
			price: Number.isNaN(parsedPrice) ? null : parsedPrice,
      quantity: parseInt(row.quantity) || 1,
      salesPrice: Number.isNaN(parsedSalesPrice) ? null : parsedSalesPrice,
      lineOrderId: row.lineOrderId || '',
      lineItemId: row.lineItemId || ''
		}],
		orderDescription: row.orderDescription,
		country: row.country,
		province: row.province,
		city: row.city,
		street1: row.street1,
		street2: row.street2,
		zipcode: row.zipcode,
		company: row.company || '',
		name: row.name,
		email: row.email || '',
		phone: row.phone || '',
		supplierName: row.supplierName || '',
		trackingNumber: row.trackingNumber || '',
		referenceCode: row.referenceCode || '',
		orderClassification: row.orderClassification || '',
		platformOrderId: row.platformOrderId || '',
		salesChannel: row.salesChannel || '',
		orderLabel: row.orderLabel || '',
		presale: row.presale || 0,
		deliveryType: row.deliveryType !== undefined ? row.deliveryType : true,
		buyerId: row.buyerId || '',
		buyerMessage: row.buyerMessage || '',
    site: row.site || '',
    thirdBuyerId: row.thirdBuyerId || ''
	}

	// 加载SKU选项
	await loadSkuOptions()

	// 清空平台SKU选项
	platformSkuOptions.value = []

	manualOrderDialogVisible.value = true
}

// 处理删除手工建单
async function handleDeleteManualOrder(row) {
	try {
		await ElMessageBox.confirm(
			`确定要删除订单号为 "${row.orderId}"，平台SKU为 "${row.sku}" 的手工建单吗？`,
			'删除确认',
			{
				confirmButtonText: '确定',
				cancelButtonText: '取消',
				type: 'warning',
			}
		)

		const res = await orderListApi.deleteManualOrder(row.id)

		if (res.code === '200' || res.code === '201') {
			ElMessage.success('删除手工建单成功')

			// 刷新表格数据
			if (headerRef.value) {
				headerRef.value.refreshTable()
			} else {
				const queryParams = {
					currentpage: currentPage.value,
					pagesize: pageSize.value,
					platformCode: props.platformCode,
					existOriginalOrder: true, // orderType === '-1'
					status: undefined // 删除手工建单是在原始订单状态下，不需要status参数
				}

				if (props.platformCode !== 'ALL' && props.platformCode === 'AU_TNW') {
					// existOriginalOrder: true 表示是原始订单状态，按orderType为'-1'的逻辑处理
					if (presaleType.value === '2') {
						queryParams.presale = null
						queryParams.accessoryFlag = 'true'
					} else {
						queryParams.presale = presaleType.value
					}
				}

				loadTableDataDirectly(queryParams, { immediate: true })
			}
		} else {
			ElMessage.error(res.msg || '删除手工建单失败')
		}
	} catch (error) {
		if (error !== 'cancel') {
			console.error('删除手工建单失败:', error)
			ElMessage.error('删除手工建单失败')
		}
	}
}

// 确认编辑
async function confirmEdit() {
	editLoading.value = true
	try {
    const finalEditForm = {
      ...editForm.value,
      // 订单相关的金额都设置为空，避免误更新
      orderAmount: null,
      platformFee: null,
	  sellerDiscount: null,
	  platformDiscount: null,
      salesPrice: null,
      salesFreight: null
    }
		const res = await orderListApi.updateOrderItem(finalEditForm)
		if (res.code === '200' || res.code === '201') {
			ElMessage.success('编辑成功')
			// 刷新表格 - 使用getCurrentQueryParams获取完整的查询参数，保持当前页码
			const queryParams = getCurrentQueryParams({
				currentpage: currentPage.value
			})
			loadTableDataDirectly(queryParams, { immediate: true })
		} else {
			ElMessage.error(res.msg || '编辑失败')
		}
	} catch (error) {
		console.error('编辑失败:', error)
		ElMessage.error('编辑失败')
	} finally {
		editLoading.value = false
		editDialogVisible.value = false
	}
}

// 显示批量修改地址弹窗
function showBatchEditAddressDialog() {
	batchEditAddressList.value = selectRows.value.map(row => ({
		id: row.id,
		orderId: row.orderId,
		orderItemId: row.orderItemId,
		buyerId: row.buyerId === null ? row.salesChannel : row.buyerId,
		name: row.name,
		company: row.company,
		phone: row.phone,
		email: row.email,
		country: row.country,
		province: row.province,
		city: row.city,
		street1: row.street1,
		street2: row.street2,
		zipcode: row.zipcode,
		houseNumber: row.houseNumber,
	}))
	batchEditAddressDialogVisible.value = true
}

// 保存批量修改地址
async function saveBatchEditAddress() {
	try {
		const res = await orderListApi.batchUpdateAddress(batchEditAddressList.value)
		if (res.code === '200' || res.code === '201') {
			ElMessage.success('修改成功')
			// 清空勾选
			clearTableSelection()
			refreshTable()
		} else {
			ElMessage.error(res.msg || '修改失败')
		}
	} catch (e) {
		ElMessage.error('修改失败')
	} finally {
		batchEditAddressDialogVisible.value = false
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
	remarkEditType.value = 1
	batchRemarkContent.value = ''
	batchEditRemarkDialogVisible.value = true
}

// 显示批量转待发货弹窗
function showBatchChangePendingShipDialog() {
	batchChangePendingShipList.value = selectRows.value.map(row => ({
		id: row.id,
		orderId: row.orderId,
		orderItemId: row.orderItemId,
		warehouseOrderId: row.warehouseOrderId
	}))
	// 重置表单数据
	batchChangePendingShipDialogVisible.value = true
}

// 保存批量转待发货
async function saveBatchChangePendingShip() {
	// 检查所有订单的仓库单号是否都已填写
	const missingWarehouseOrderIds = []
	for (let i = 0; i < batchChangePendingShipList.value.length; i++) {
		const item = batchChangePendingShipList.value[i]
		if (!item.warehouseOrderId || item.warehouseOrderId.trim() === '') {
			missingWarehouseOrderIds.push(item.orderItemId)
		}
	}

	// 如果有缺失的仓库单号，提示用户并阻止保存
	if (missingWarehouseOrderIds.length > 0) {
		ElMessage.error(`以下订单的仓库单号不能为空：${missingWarehouseOrderIds.join('、')}，请补全后再保存`)
		batchChangePendingShipLoading.value = false
		return
	}

	batchChangePendingShipLoading.value = true
	try {
		const res = await orderListApi.batchChangePendingShip(batchChangePendingShipList.value)
		if (res.code === '200' || res.code === '201') {
			ElMessage.success('转待发货成功')
			// 清空勾选
			clearTableSelection()
			refreshTable()
			// 关闭弹窗
			batchChangePendingShipDialogVisible.value = false
		} else {
			ElMessage.error(res.msg || '转待发货失败')
		}
	} catch (e) {
		ElMessage.error('转待发货失败')
	} finally {
		batchChangePendingShipLoading.value = false
	}
}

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

		const res = await orderListApi.batchUpdateRemark(params)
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

// 显示批量作废弹窗
function showBatchInvalidDialog() {
	batchInvalidList.value = selectRows.value.map(row => ({
		id: row.id,
		orderId: row.orderId,
		orderItemId: row.orderItemId,
		reason: '',
	}))

	// 清空之前的输入
	invalidReasonText.value = ''

	batchInvalidDialogVisible.value = true
}

// 保存批量作废
async function saveBatchInvalid() {
	// 更新所有订单的作废原因
	batchInvalidList.value.forEach(item => {
		item.reason = invalidReasonText.value
	})

	batchInvalidLoading.value = true
	try {
		const res = await orderListApi.batchInvalid(batchInvalidList.value)
		if (res.code === '200' || res.code === '201') {
			ElMessage.success('作废成功')
			// 清空勾选
			clearTableSelection()
			refreshTable()
		} else {
			ElMessage.error(res.msg || '作废失败')
		}
	} catch (e) {
		ElMessage.error('作废失败')
	} finally {
		batchInvalidDialogVisible.value = false
		batchInvalidLoading.value = false
	}
}

// 显示批量截单弹窗
async function showBatchHoldupDialog() {
	batchHoldupList.value = selectRows.value.map(row => ({
		id: row.id,
		orderId: row.orderId,
		orderItemId: row.orderItemId,
		status: row.status,
		reason: '',
	}))

	// 清空之前的选择
	selectedHoldupReason.value = ''
	holdupReasonText.value = ''

	// 加载截单原因选项
	await loadHoldupReasonOptions()

	batchHoldupDialogVisible.value = true
}

// 加载截单原因选项
async function loadHoldupReasonOptions() {
	try {
		const res = await listDictsByCode('ORDER_HOLDUP_REMARK')
		if (res.code === '201' && res.data) {
			holdupReasonOptions.value = res.data.map(item => ({
				label: item.name,
				value: item.value
			}))
		}
	} catch (error) {
		console.error('加载截单原因选项失败:', error)
	}
}

// 处理截单原因下拉选择变化
function onHoldupReasonChange(value) {
	if (value) {
		// 直接覆盖输入框内容
		holdupReasonText.value = value
	}
}

// 保存批量截单
async function saveBatchHoldup() {
	// 更新所有订单的截单原因
	batchHoldupList.value.forEach(item => {
		item.reason = holdupReasonText.value
	})

	batchHoldupLoading.value = true
	try {
		const res = await orderListApi.batchHoldupOrder(batchHoldupList.value)
		if (res.code === '200' || res.code === '201') {
			if (res.data && res.data.length > 0) {
				ElMessage.warning(res.data)
			} else {
				ElMessage.success('截单成功')
			}
			// 清空勾选
			clearTableSelection()
			refreshTable()
		} else {
			ElMessage.error(res.msg || '截单失败')
		}
	} catch (error) {
		// 检查是否是 Z0001 错误
		if (error && error.code === 'Z0001') {
			// Z0001 表示错误信息，显示错误提示
			// ElMessage.error(error.msg || '截单失败')
			// 仍然需要关闭弹窗并刷新数据
			// 使用 nextTick 确保在下一个 DOM 更新循环中关闭弹窗
			await nextTick(() => {
				batchHoldupDialogVisible.value = false
			})

			// 清空勾选
			clearTableSelection()
			refreshTable()
		} else {
			// 其他异常
			ElMessage.error('截单失败')
		}
	} finally {
		batchHoldupDialogVisible.value = false
		batchHoldupLoading.value = false
	}
}

// 非(Amazon平台/AU_TMU_NEW/SHEIN)时，并且是 GC_PARCEL / GC_GROUND / AU_STANDARD_PARCEL 回传时用原跟踪号
function useOriginalTrackingNumber(row) {
  return !!(row?.trackingNumber
      && ((row?.platformCode && row?.platformCode === 'AMAZON') || (row?.salesChannel && row?.salesChannel === 'AU_TMU_NEW') || (row?.salesChannel && row.salesChannel.includes('SHEIN')))
      && row?.supplierCode && (row.supplierCode.includes('GC_PARCEL') || row.supplierCode.includes('GC_GROUND') || row.supplierCode.includes('AU_STANDARD_PARCEL')))
}

// 显示批量转已发货弹窗（回传跟踪号）
function showBatchChangeShippedDialog(mode) {
	batchChangeShippedMode.value = mode
	batchChangeShippedList.value = selectRows.value.map(row => ({
		id: row.id,
		status: row.status,
		orderId: row.orderId,
		orderItemId: row.orderItemId,
		supplierName: row.supplierName,
		supplierCode: row.supplierCode,
		trackingNumber: row.trackingNumber,
		trackingNumberItem: useOriginalTrackingNumber(row) ? row.trackingNumber : (row.trackingNumberItem || ''),
	}))
	batchChangeShippedDialogVisible.value = true
}

// 保存批量转已发货（回传跟踪号）
async function saveBatchChangeShipped() {
	batchChangeShippedLoading.value = true
	try {
		// 两种模式都需要校验跟踪号
		for (let i = 0; i < batchChangeShippedList.value.length; i++) {
			const item = batchChangeShippedList.value[i]
			if (!item.trackingNumberItem || item.trackingNumberItem.trim() === '') {
				ElMessage.error(`订单 ${item.orderItemId} 的物流跟踪号不能为空`)
				batchChangeShippedLoading.value = false
				return
			}
		}

		const apiFn = batchChangeShippedMode.value === 'tracking'
			? orderListApi.batchChangeTrackingNumber
			: orderListApi.batchChangeShipped
		const res = await apiFn(batchChangeShippedList.value)
		if (res.code === '200' || res.code === '201') {
			ElMessage.success('操作成功')
			// 清空勾选
			clearTableSelection()
			refreshTable()
		} else {
			ElMessage.error(res.msg || '操作失败')
		}
	} catch (e) {
		ElMessage.error('操作失败')
	} finally {
		batchChangeShippedDialogVisible.value = false
		batchChangeShippedLoading.value = false
	}
}

// 显示批量修改仓库弹窗
function showBatchEditSkuDialog() {
	batchEditSkuList.value = selectRows.value.map(row => ({
		id: row.id,
		orderId: row.orderId,
		orderItemId: row.orderItemId,
		platformCode: row.platformCode,
		orderItemSkuList: row.orderItemSkuList ? row.orderItemSkuList.map(sku => ({
			id: sku.id,
			platformSku: sku.platformSku,
			materialSku: sku.materialSku || '',
			_selectValue: sku.materialSku || '',
			warehouseSkuOptions: [] // 为每个SKU添加独立的选项数组
		})) : []
	}))
	batchEditSkuDialogVisible.value = true
}

// 处理批量仓库SKU搜索
async function handleBatchWarehouseSkuSearch(query, sku, platformCode) {
	if (query) {
		warehouseSkuLoading.value = true
		try {
			const res = await orderListApi.getWarehouseSkuList({
				keyword: query
			})
			if (res.code === '200' || res.code === '201') {
				sku.warehouseSkuOptions = res.data.map(option => ({
					value: option.id,
					label: option.name,
					warehouseSku: option.code
				}))
			}
		} catch (error) {
			console.error('获取仓库SKU列表失败:', error)
			ElMessage.error('获取仓库SKU列表失败')
		} finally {
			warehouseSkuLoading.value = false
		}
	} else {
		sku.warehouseSkuOptions = []
	}
}

// 处理批量仓库SKU清空
async function handleBatchWarehouseSkuClear(item) {
	warehouseSkuLoading.value = true
	try {
		const res = await orderListApi.getWarehouseSkuList({
			keyword: ''
		})
		if (res.code === '200' || res.code === '201') {
			item.warehouseSkuOptions = res.data.map(option => ({
				value: option.id,
				label: option.name,
				warehouseSku: option.code
			}))
		}
	} catch (error) {
		console.error('获取仓库SKU列表失败:', error)
		ElMessage.error('获取仓库SKU列表失败')
	} finally {
		warehouseSkuLoading.value = false
	}
}

// 处理批量仓库SKU变化
function handleBatchWarehouseSkuChange(value, sku) {
	const selectedOption = sku.warehouseSkuOptions.find(option => option.value === value)
	if (selectedOption) {
		// sku.platformSku = selectedOption.platformSku
		sku.materialSku = selectedOption.warehouseSku
		// sku.amountRate = selectedOption.amountRate
		sku._selectValue = value
	}
}

// 保存批量修改仓库SKU
async function saveBatchUpdateWarehouseSku() {
	try {
		// 将数据转换为后端需要的格式
		const updateData = batchEditSkuList.value.map(item => ({
			id: item.id,
			orderItemId: item.orderItemId,
			orderItemSkuList: item.orderItemSkuList
		}))

		const res = await orderListApi.batchUpdateWarehouseSku(updateData)
		if (res.code === '200' || res.code === '201') {
			ElMessage.success('修改成功')
			// 清空勾选
			clearTableSelection()
			refreshTable()
		} else {
			ElMessage.error(res.msg || '修改失败')
		}
	} catch (e) {
		ElMessage.error('修改失败')
	} finally {
		batchEditSkuDialogVisible.value = false
	}
}

// 处理试算运费
async function handleCalcLogiFee(row) {
	calcLogiFeeRowLoadingMap.value.set(row.id, true) // 开始loading

	try {
		currentDetailId.value = row.id
		calcLogiFeeResult.value = [] // 每次打开弹窗时清空试算结果
		gatherWarehouseList.value = [] // 清空可选仓库列表

		// 从orderItemSkuList中获取第一个SKU的信息
		const firstSku = row.orderItemSkuList && row.orderItemSkuList.length > 0 ? row.orderItemSkuList[0] : null

		calcLogiFeeForm.value = {
			warehouseId: row.warehouseId || '',
			logiIds: row.logisticsId ? [row.logisticsId] : [],
			country: row.country,
			name: row.name,
			platformCode: row.platformCode,
			salesChannel: row.salesChannel || '',
			phone: row.phone,
			email: row.email,
			province: row.province,
			city: row.city,
			street1: row.street1,
      orderItemId: row.orderItemId,
			street2: row.street2,
			zipcode: row.zipcode,
			warehouseSku: firstSku ? firstSku.materialSku : '',
			length: '',
			width: '',
			height: '',
			grossWeight: '',
			shoppingCodeList: row.shoppingCode ? [row.shoppingCode] : []
		}

		// 获取仓库SKU关联的可选仓库列表（接口返回对象数组）
		if (firstSku && firstSku.materialSku) {
			try {
				const res = await orderListApi.gatherWarehouse(
					{
						warehouseSku: firstSku.materialSku,
						country: row.country
					}
				)
				if ((res.code === '200' || res.code === '201') && Array.isArray(res.data)) {
					// 兼容：元素为对象（含 warehouseId/warehouseName 或 id/name）或字符串（仅名称）
					gatherWarehouseList.value = res.data.map(item =>
						typeof item === 'object' && item !== null
							? item
							: { warehouseName: item, name: item }
					)
          listDictsByCode("TEMU_WAREHOUSE_ID").then(res=>{
            tnwWarehouseCodeList.value = res.data
             if (tnwWarehouseCodeList.value){
               tnwWarehouseCodeList.value.forEach(item=>{
                 tnwWarehouseCodeMap.value[item.name] = item.value
               })
               console.log(tnwWarehouseCodeMap.value)
             }
          })
				}
			} catch (e) {
				gatherWarehouseList.value = []
			}
		}

		// 获取仓库列表
		try {
			const res = await orderListApi.getWarehouseListByCountry(
				// {country: row.country}
			)
			if (res.code === '200' || res.code === '201') {
				warehouseOptions.value = res.data.map(item => ({
					value: item.warehouseId,
					label: item.warehouseName,
					// getWarehouseList 里 warehouse 才是仓库编码 number，warehouseCode 字段实际是 id
					warehouseCode: item.warehouse || ''
				}))
				// 如果订单中有仓库ID，则选中对应的仓库
				if (row.warehouseId) {
					calcLogiFeeForm.value.warehouseId = row.warehouseId
					// 触发仓库变化事件，获取SKU规格
					await handleWarehouseChange()
				}
			}
		} catch (error) {
			console.error('获取仓库列表失败:', error)
			ElMessage.error('获取仓库列表失败')
		}

		// 获取运输方式列表
		try {
			const res = await orderListApi.getLogisticsTypeList({
				warehouseId: row.warehouseId
			})
			if (res.code === '200' || res.code === '201') {
				// 保存完整的运输方式数据，包括shoppingCode
				logisticsTypeOptions.value = res.data.map(item => ({
					value: item.logisticsCode,
					label: item.logisticsName,
					logisticsId: item.logisticsId,
					shoppingCode: item.shoppingCode // 保存shoppingCode
				}))
				// 如果订单中有运输方式ID，则选中对应的运输方式
				if (row.logisticsId) {
					// 使用辅助函数同步设置logiIds和shoppingCodeList
					syncLogisticsAndShoppingCodes([row.logisticsId])
				}
			}
		} catch (error) {
			console.error('获取运输方式列表失败:', error)
			ElMessage.error('获取运输方式列表失败')
		}

		calcLogiFeeDialogVisible.value = true
	} catch (error) {
		console.error('试算运费处理失败:', error)
		ElMessage.error('试算运费处理失败')
	} finally {
		calcLogiFeeRowLoadingMap.value.set(row.id, false) // 结束loading
	}
}

// 处理仓库变化（试算运费用）
async function handleWarehouseChange() {
	if (!calcLogiFeeForm.value.warehouseId || !calcLogiFeeForm.value.warehouseSku) return

	// 清空运输方式
	syncLogisticsAndShoppingCodes([]) // 使用辅助函数同步清空
	logisticsTypeOptions.value = []

	// 获取SKU规格
	try {
		const res = await orderListApi.getWarehouseSkuSpec({
			warehouseId: calcLogiFeeForm.value.warehouseId,
			warehouseSku: calcLogiFeeForm.value.warehouseSku
		})
		if (res.code === '200' || res.code === '201') {
			if (res.data === null || res.data === undefined || res.data.length === 0) {
				ElMessage.error('当前仓库无对应SKU规格信息')
				return
			}
			calcLogiFeeForm.value.length = res.data.length
			calcLogiFeeForm.value.width = res.data.width
			calcLogiFeeForm.value.height = res.data.height
			calcLogiFeeForm.value.grossWeight = res.data.grossWeight
		}
	} catch (error) {
		console.error('获取SKU规格失败:', error)
		ElMessage.error('获取SKU规格失败')
	}

	// 获取运输方式列表
	try {
		const res = await orderListApi.getLogisticsTypeList({
			warehouseId: calcLogiFeeForm.value.warehouseId
		})
		if (res.code === '200' || res.code === '201') {
			// 保存完整的运输方式数据，包括shoppingCode
			logisticsTypeOptions.value = res.data.map(item => ({
				value: item.logisticsCode,
				label: item.logisticsName,
				logisticsId: item.logisticsId,
				shoppingCode: item.shoppingCode // 保存shoppingCode
			}))
		}
	} catch (error) {
		console.error('获取运输方式列表失败:', error)
		ElMessage.error('获取运输方式列表失败')
	}
}

// 处理国家变化
async function handleCountryChange() {
	// 保存当前的仓库ID和运输方式ID
	// const currentWarehouseId = calcLogiFeeForm.value.warehouseId
	// const currentLogisticsId = calcLogiFeeForm.value.logiIds.join(',')

	// 清空仓库和运输方式
	// calcLogiFeeForm.value.warehouseId = ''
	// syncLogisticsAndShoppingCodes([]) // 使用辅助函数同步清空
	// warehouseOptions.value = []
	// logisticsTypeOptions.value = []

	// // 重新获取可选仓库名称（基于当前SKU和新选择的国家）
	// if (calcLogiFeeForm.value.warehouseSku) {
	// 	try {
	// 		const res = await orderListApi.gatherWarehouseName({
	// 			warehouseSku: calcLogiFeeForm.value.warehouseSku,
	// 			// country: calcLogiFeeForm.value.country
	// 		})
	// 		if ((res.code === '200' || res.code === '201') && Array.isArray(res.data)) {
	// 			gatherWarehouseNames.value = res.data
	// 		} else {
	// 			gatherWarehouseNames.value = []
	// 		}
	// 	} catch (error) {
	// 		console.error('获取可选仓库名称失败:', error)
	// 		gatherWarehouseNames.value = []
	// 	}
	// }

	// 获取仓库列表
	// try {
	// 	const res = await orderListApi.getWarehouseListByCountry({
	// 		country: calcLogiFeeForm.value.country
	// 	})
	// 	if (res.code === '200' || res.code === '201') {
	// 		warehouseOptions.value = res.data.map(item => ({
	// 			value: item.warehouseId,
	// 			label: item.warehouseName
	// 		}))
	// 		// 如果之前的仓库ID在新列表中还存在，则保持选中
	// 		if (currentWarehouseId && warehouseOptions.value.some(item => item.value === currentWarehouseId)) {
	// 			calcLogiFeeForm.value.warehouseId = currentWarehouseId
	// 			// 触发仓库变化事件，获取SKU规格
	// 			await handleWarehouseChange()
	// 		}
	// 	}
	// } catch (error) {
	// 	console.error('获取仓库列表失败:', error)
	// 	ElMessage.error('获取仓库列表失败')
	// }

	// // 获取运输方式列表
	// try {
	// 	const res = await orderListApi.getLogisticsTypeList({
	// 		country: calcLogiFeeForm.value.country
	// 	})
	// 	if (res.code === '200' || res.code === '201') {
	// 		// 保存完整的运输方式数据，包括shoppingCode
	// 		logisticsTypeOptions.value = res.data.map(item => ({
	// 			value: item.logisticsCode,
	// 			label: item.logisticsName,
	// 			logisticsId: item.logisticsId,
	// 			shoppingCode: item.shoppingCode // 保存shoppingCode
	// 		}))
	// 		// 如果之前的运输方式ID在新列表中还存在，则保持选中
	// 		if (currentLogisticsId && logisticsTypeOptions.value.some(item => item.value === currentLogisticsId)) {
	// 			syncLogisticsAndShoppingCodes(currentLogisticsId.split(',')) // 使用辅助函数同步更新
	// 		}
	// 	}
	// } catch (error) {
	// 	console.error('获取运输方式列表失败:', error)
	// 	ElMessage.error('获取运输方式列表失败')
	// }
}

// 同步更新logiIds和shoppingCodeList的辅助函数
function syncLogisticsAndShoppingCodes(newLogiIds = []) {
	calcLogiFeeForm.value.logiIds = newLogiIds
	// 根据选中的运输方式更新shoppingCodeList
	const selectedShoppingCodes = []
	newLogiIds.forEach(logiId => {
		// 根据logisticsId查找对应的运输方式
		const logistics = logisticsTypeOptions.value.find(item => item.logisticsId === logiId || item.value === logiId)
		if (logistics && logistics.shoppingCode) {
			selectedShoppingCodes.push(logistics.shoppingCode)
		}
	})
	calcLogiFeeForm.value.shoppingCodeList = selectedShoppingCodes
}

// 处理运输方式变化（试算运费用）
function handleLogisticsChange() {
	// 根据选中的运输方式更新shoppingCodeList
	const selectedShoppingCodes = []
	calcLogiFeeForm.value.logiIds.forEach(logiId => {
		const logistics = logisticsTypeOptions.value.find(item => item.value === logiId)
		if (logistics && logistics.shoppingCode) {
			selectedShoppingCodes.push(logistics.shoppingCode)
		}
	})
	calcLogiFeeForm.value.shoppingCodeList = selectedShoppingCodes
}

// 运费明细结果
const calcLogiFeeResult = ref([])

// 当前试算仓库编码（认证仓配置按仓库 number 匹配）
function resolveCalcWarehouseCode() {
	const warehouseId = calcLogiFeeForm.value.warehouseId
	const option = warehouseOptions.value.find(item => String(item.value) === String(warehouseId))
	if (option?.warehouseCode) {
		return option.warehouseCode
	}
	const gather = gatherWarehouseList.value.find(item => String(item.warehouseId ?? item.id) === String(warehouseId))
	return gather?.warehouseCode || ''
}

// 试算运费按钮逻辑
async function calcLogiFeeAction() {
	if (!calcLogiFeeForm.value.warehouseId) {
		ElMessage.warning('请选择仓库')
		return
	}

  let tnwWarehouseId = null;

  if (temuOnlineLogistics.value){
    //线上物流
    tnwWarehouseId = tnwWarehouseCodeMap.value[calcLogiFeeForm.value.warehouseId];
    if (!tnwWarehouseId){
      ElMessage.warning('当前仓库还没有绑定 TEMU ！！！')
      return;
    }
  }

	try {
		const reminderRes = await orderListApi.getEbayNonCertifiedWarehouseReminder({
			platformCode: calcLogiFeeForm.value.platformCode || '',
			salesChannel: calcLogiFeeForm.value.salesChannel || '',
			warehouseCode: resolveCalcWarehouseCode()
		})
		if (Number(reminderRes.data) === 1) {
			try {
				await ElMessageBox.confirm(
					'当前试算仓库非 eBay 第三网络认证仓，确认是否要继续进行试算吗？',
					'试算确认',
					{
						confirmButtonText: '确认',
						cancelButtonText: '取消',
						type: 'warning'
					}
				)
			} catch (e) {
				return
			}
		}
	} catch (error) {
		console.error('试算提醒校验失败:', error)
		if (!error || !error.msg) {
			ElMessage.error('试算提醒校验失败')
		}
		return
	}

	// console.log('开始试算，设置loading为true')
	calcLogiFeeLoading.value = true // 开始loading
	try {
		const params = {
			country: calcLogiFeeForm.value.country,
			warehouseId: calcLogiFeeForm.value.warehouseId,
			logiIds: calcLogiFeeForm.value.logiIds, // 传递数组
			length: calcLogiFeeForm.value.length,
			width: calcLogiFeeForm.value.width,
			height: calcLogiFeeForm.value.height,
			grossWeight: calcLogiFeeForm.value.grossWeight,
			postCode: calcLogiFeeForm.value.zipcode,
			cityName: calcLogiFeeForm.value.city,
			state: calcLogiFeeForm.value.province,
      onlyOnlineFlag: false,
			sku: calcLogiFeeForm.value.warehouseSku,
      tnwWarehouseId: tnwWarehouseId,
      orderItemId: calcLogiFeeForm.value.orderItemId,
			platformCode: calcLogiFeeForm.value.platformCode,
			shoppingCodeList: calcLogiFeeForm.value.shoppingCodeList // 添加shoppingCode参数
		}
		console.log('试算费用 - 发送请求参数:', params)
		console.log('试算费用 - shoppingCodeList:', calcLogiFeeForm.value.shoppingCodeList)
		const res = await orderListApi.calcLogiFee(params)
		if (res.code === '200' || res.code === '201') {
			let data = Array.isArray(res.data) ? res.data : [res.data]
			calcLogiFeeResult.value = data
			// console.log('试算成功，结果:', data)
		} else {
			ElMessage.error(res.msg || '试算运费失败')
			calcLogiFeeResult.value = []
		}
	} catch (error) {
		console.error('试算运费失败:', error)
		ElMessage.error('试算运费失败')
		calcLogiFeeResult.value = []
	} finally {
		// console.log('试算完成，设置loading为false')
		calcLogiFeeLoading.value = false // 结束loading
	}
}

// 暴露方法给父组件
function reloadHeaderOptions() {
	headerRef.value?.reloadHeaderOptions?.()
}

defineExpose({
	getdataArea,
	downloadOrderXlsx,
	loadTableData: loadTableDataDirectly,
	reloadHeaderOptions
})

const skuInfo = ref({})
const similarSkuInfo = ref({})

const gatherWarehouseList = ref([])

// 点击可选仓库标签时，自动匹配并选中对应仓库
async function handleSelectGatherWarehouse(warehouse) {
	const warehouseId = warehouse.warehouseId ?? warehouse.id
	if (!warehouseId) return
	calcLogiFeeForm.value.warehouseId = warehouseId
	await handleWarehouseChange()
}

function switchTemuOnline(){
  calcLogiFeeResult.value = []
}

function getTemuLabelInfo(row){
  const params = {
    orderItemId: row.orderItemId
  }
  orderListApi.getLabelInfo(params).then(res=>{
    ElMessage.success("操作成功")
    refreshTable()
  })
}

// 解析Temu订单地址
async function handleTemuParseAddress(row) {
	if (!row || !row.orderId) {
		ElMessage.warning('订单号不存在，无法解析地址')
		return
	}
	try {
		const res = await orderListApi.temuParseAddress([row.orderId])
		ElMessage.success(res?.msg || '解析成功')
		refreshTable()
	} catch (error) {
		console.error('解析Temu地址失败:', error)
	}
}

async function buyTemuLabel(row){
  try {
    await ElMessageBox.confirm('确定要购买该面单吗？', '购买确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
  } catch (e) {
    // 用户取消购买
    return
  }

  const params = {
    country: calcLogiFeeForm.value.country,
    warehouseId: row.warehouseId,
    length: calcLogiFeeForm.value.length,
    width: calcLogiFeeForm.value.width,
    height: calcLogiFeeForm.value.height,
    grossWeight: calcLogiFeeForm.value.grossWeight,
    postCode: calcLogiFeeForm.value.zipcode,
    cityName: calcLogiFeeForm.value.city,
    state: calcLogiFeeForm.value.province,
    sku: calcLogiFeeForm.value.warehouseSku,
    tnwWarehouseId: row.tnwWarehouseId,
    shipCompanyId: row.shipCompanyId,
    orderItemId: calcLogiFeeForm.value.orderItemId
  }
  temuOnlineLogisticsLoading.value = true;
  try {
    await orderListApi.buyLabel(params)
    ElMessage.success('购买成功')
    calcLogiFeeDialogVisible.value = false
  } catch (error) {
    // 业务错误提示已由 request 拦截器统一弹出，这里只兜底网络异常
    console.error('购买面单失败:', error)
    if (!error?.msg && !error?.response?.data?.msg) {
      ElMessage.error('购买失败，请稍后重试')
    }
  } finally {
    // 无论成功失败都要关闭 loading，否则无法再次购买
    temuOnlineLogisticsLoading.value = false;
  }
}

async function handleChooseCalcLogiFee(row) {
	try {
		const warehouseId = row.warehouseId || calcLogiFeeForm.value.warehouseId
		const warehouseName = row.warehouseName
		const params = {
			id: currentDetailId.value, // 订单的主键ID
			warehouseId,
			warehouse: warehouseName,
			logisticsId: row.logiId,
			supplierCode: row.shippingCode,
			shippingMethod: row.logiName,
			calculateFreight: row.totalFee,
			currency: row.isocode,
      temuOnlineLogistics: temuOnlineLogistics.value
		}
		const res = await orderListApi.chooseCalcLogiFee(params)
		if (res.code === '200' || res.code === '201') {
			ElMessage.success('运费更新成功')

			// 关闭弹窗
			calcLogiFeeDialogVisible.value = false

			// 刷新当前状态的列表
			if (headerRef.value) {
				headerRef.value.refreshTable()
			} else {
				// 如果headerRef不存在，直接调用loadTableDataDirectly刷新当前列表
				const queryParams = {
					currentpage: currentPage.value,
					pagesize: pageSize.value,
					platformCodes: getPlatformCodesForQuery(),
					existOriginalOrder: headerRef.value?.orderType === '-1',
					status: getCorrectStatus()
				}

				// 添加AU_TNW平台的预售参数
				if (props.platformCode === 'AU_TNW') {
					// 根据existOriginalOrder的值决定presale参数的传递逻辑
					if (queryParams.existOriginalOrder) {
						// orderType为'-1'时的逻辑
						if (presaleType.value === '2') {
							queryParams.presale = null
							queryParams.accessoryFlag = 'true'
						} else {
							queryParams.presale = presaleType.value
						}
					} else {
						// orderType不为'-1'时，presale不传值
						queryParams.presale = null
						// 确保accessoryFlag是布尔值（radio-button的label是字符串，需要转换）
						// 如果不是ALL平台，才添加accessoryFlag参数
						if (!isAllPlatform) {
							queryParams.accessoryFlag = accessoryFlag.value === 'true' || accessoryFlag.value === true
						}
					}
				}

				loadTableDataDirectly(queryParams)
			}
		} else {
			ElMessage.error(res.msg || '操作失败')
		}
	} catch (e) {
		console.error('选择运费失败:', e)
		ElMessage.error('操作失败')
	}
}

const statusMap = {
	'SHIPPING_AUDIT_WAIT': '转待发货审核',
	'SHIPPING_AUDIT': '转发货审核',
	'SHIPPED': '已发货',
	'PROBLEM': '问题件',
	'FREEZE': '冻结',
	'INVALID': '作废',
	'SYNC_STATUS': '同步状态'
}

const changeStatusMap = {
	'SHIPPING_AUDIT_WAIT': 1,
	'SHIPPING_AUDIT': 2,
	'SHIPPED': 3,
	'PROBLEM': 4,
	'FREEZE': 6,
	'INVALID': 7
}

// 自动分仓
async function handleAutoSplitWarehouse() {
	if (!selectRows.value.length) {
		ElMessage.warning('请选择要操作的订单')
		return
	}
	// try {
	await ElMessageBox.confirm(
		`确定要将选中订单重新自动分仓？`,
		'操作确认',
		{
			confirmButtonText: '确定',
			cancelButtonText: '取消',
			type: 'warning'
		}
	)
	autoSplitLoading.value = true
	try {
		const idList = selectRows.value.map(row => row.id)
		const res = await orderListApi.autoSplitWarehouse({
			idList
		})
		if (res.code === '200' || res.code === '201') {
			ElMessage.success('操作成功')
		}
		// 刷新表格数据
		if (headerRef.value) {
			headerRef.value.refreshTable()
		} else {
			// 如果headerRef不存在，直接调用getdataArea
			const queryParams = {
				currentpage: currentPage.value,
				pagesize: pageSize.value,
				platformCode: props.platformCode,
				existOriginalOrder: headerRef.value?.orderType === '-1',
				status: getCorrectStatus()
			}
			getdataArea(queryParams)
		}
	} catch (error) {
		ElMessage.error('自动分仓失败')
	} finally {
		autoSplitLoading.value = false
	}
	// } catch (error) {
	// 	console.error('自动分仓失败:', error)
	// 	ElMessage.error('自动分仓失败')
	// }
}

// 更换面单
function handleChangeLabel() {
	if (!selectRows.value.length) {
		ElMessage.warning('请选择要更换面单的订单')
		return
	}
	changeLabelDialogVisible.value = true
}

// TikTok 购买面单
async function handleGenerateTikTokLabel() {
	if (!selectRows.value.length) {
		ElMessage.warning('请选择要购买面单的订单')
		return
	}
	const invalidRows = selectRows.value.filter(row => {
		const platform = row.platform || row.platformCode
		return platform && platform !== 'TIKTOK'
	})
	if (invalidRows.length) {
		ElMessage.warning('仅支持TikTok平台订单购买面单')
		return
	}
	try {
		await ElMessageBox.confirm(
			`确定为选中的 ${selectRows.value.length} 个订单购买面单？`,
			'购买面单',
			{
				confirmButtonText: '确定',
				cancelButtonText: '取消',
				type: 'warning'
			}
		)
	} catch {
		return
	}
	generateTikTokLabelLoading.value = true
	try {
		const idList = selectRows.value.map(row => row.id)
		const res = await orderListApi.generateTikTokLabel({ idList })
		if (res.code === '200' || res.code === '201') {
			ElMessage.success(res.msg || '购买面单成功')
			clearTableSelection()
			if (headerRef.value) {
				headerRef.value.refreshTable()
			} else {
				const queryParams = {
					currentpage: currentPage.value,
					pagesize: pageSize.value,
					platformCode: props.platformCode,
					existOriginalOrder: headerRef.value?.orderType === '-1',
					status: getCorrectStatus()
				}
				getdataArea(queryParams)
			}
		} else {
			ElMessage.error(res.msg || '购买面单失败')
		}
	} catch (error) {
		if (error?.msg) {
			return
		}
		ElMessage.error('购买面单失败')
	} finally {
		generateTikTokLabelLoading.value = false
	}
}

// 确认更换面单
async function handleChangeLabelConfirm() {
	// 更换成功后刷新表格
	changeLabelDialogVisible.value = false
	changeLabelLoading.value = false

	// 清空勾选
	clearTableSelection()

	// 刷新表格数据
	if (headerRef.value) {
		headerRef.value.refreshTable()
	} else {
		// 如果headerRef不存在，直接调用getdataArea
		const queryParams = {
			currentpage: currentPage.value,
			pagesize: pageSize.value,
			platformCode: props.platformCode,
			existOriginalOrder: headerRef.value?.orderType === '-1',
			status: getCorrectStatus()
		}
		getdataArea(queryParams)
	}
}

// 自定义订单号
function handleChangeOrderItemIdAudit() {
	if (!selectRows.value.length) {
		ElMessage.warning('请选择要操作的订单')
		return
	}
	changeOrderItemIdDialogVisible.value = true
}

function skuKeyOf(platformSku, materialSku) {
	return `${platformSku || ''}||${materialSku || ''}`
}

// 合并订单
function openMergeOrder() {
	const rows = selectRows.value || []
	if (rows.length < 2) {
		ElMessage.warning('请至少勾选同一参考编号下的两条订单')
		return
	}
	const orderIds = [...new Set(rows.map(row => row.orderId).filter(Boolean))]
	if (orderIds.length !== 1) {
		ElMessage.warning('一次只能选择同一个参考编号下的订单')
		return
	}
	const skuOrderMap = {}
	rows.forEach(row => {
		const seen = new Set()
		;(row.orderItemSkuList || []).forEach(sku => {
			const key = skuKeyOf(sku.platformSku, sku.materialSku)
			if (!key || key === '||' || seen.has(key)) {
				return
			}
			seen.add(key)
			if (!skuOrderMap[key]) {
				skuOrderMap[key] = new Set()
			}
			skuOrderMap[key].add(row.orderItemId || row.id)
		})
	})
	const hasSameSku = Object.values(skuOrderMap).some(orderSet => orderSet.size >= 2)
	if (!hasSameSku) {
		ElMessage.warning('所选订单没有相同的平台SKU和仓库SKU，无法合并')
		return
	}
	mergeOrderVisible.value = true
}

function handleMergeSuccess() {
	clearTableSelection()
	if (headerRef.value) {
		headerRef.value.refreshTable()
	} else {
		refreshTable()
	}
}

// 自定义订单号确认后刷新表格
async function handleChangeOrderItemIdConfirm(payload) {
	changeOrderItemIdDialogVisible.value = false
	changeOrderItemIdLoading.value = true
	try {
		const res = await orderListApi.batchChangeOrderItemIdAudit(payload)
		if (res.code === '200' || res.code === '201') {
      if (res.data && res.data.length > 0) {
        ElMessage.warning(res.data)
      } else {
        ElMessage.success('操作成功')
      }
      // 清空勾选
      clearTableSelection()
      // 刷新表格数据
      if (headerRef.value) {
        headerRef.value.refreshTable()
      } else {
        const queryParams = {
          currentpage: currentPage.value,
          pagesize: pageSize.value,
          platformCode: props.platformCode,
          existOriginalOrder: headerRef.value?.orderType === '-1',
          status: getCorrectStatus()
        }
        getdataArea(queryParams)
      }
    } else {
      ElMessage.error(res.msg || '操作失败')
    }
  } catch (error) {
    console.error('API调用异常:', error)
    ElMessage.error('操作失败: ' + (error.msg || error.message || ''))
  } finally {
		changeOrderItemIdLoading.value = false
	}
}

// 处理状态更新
async function handleUpdateStatus(status) {
	if (!selectRows.value.length) {
		ElMessage.warning('请选择要操作的订单')
		return
	}

	// try {
	await ElMessageBox.confirm(
		`确定要将选中订单${statusMap[status]}？`,
		'操作确认',
		{
			confirmButtonText: '确定',
			cancelButtonText: '取消',
			type: 'warning'
		}
	)

	const idList = selectRows.value.map(row => row.id)
	if (status === 'SYNC_STATUS') {
		syncStatusLoading.value = true
	}
	try {
		const res = status === 'SYNC_STATUS' ? await orderListApi.syncShippedStatus({
			idList
		}) : await orderListApi.updateStatus({
			idList,
			status: changeStatusMap[status]
		})

		if (res.code === '200' || res.code === '201') {
			ElMessage.success(`${statusMap[status]}成功`)
			// 清空勾选
			clearTableSelection()
			// 刷新表格数据
			if (headerRef.value) {
				headerRef.value.refreshTable()
			} else {
				// 如果headerRef不存在，直接调用getdataArea
				const queryParams = {
					currentpage: currentPage.value,
					pagesize: pageSize.value,
					platformCode: props.platformCode,
					existOriginalOrder: headerRef.value?.orderType === '-1',
					status: getCorrectStatus()
				}
				getdataArea(queryParams)
			}
		} else {
			ElMessage.error(res.msg || `${statusMap[status]}失败`)
		}
	} finally {
		if (status === 'SYNC_STATUS') {
			syncStatusLoading.value = false
		}
	}
	// } catch (error) {
	// if (error !== 'cancel') {
	// 	console.error(`${statusMap[status]}失败:`, error)
	// 	ElMessage.error(`${statusMap[status]}失败`)
	// }
	// }
}

// 订单状态映射
const orderStatusMap = {
	1: { text: '待发货审核', type: 'primary' },    // 蓝色
	2: { text: '待发货', type: 'warning' }, // 黄色
	3: { text: '已发货', type: 'success' },        // 绿色
	4: { text: '问题件', type: 'danger' },         // 红色
	5: { text: '缺货', type: 'info' },            // 灰色
	6: { text: '冻结', type: 'dark' },            // 深色
	7: { text: '作废', type: 'danger' }           // 红色
}

// 仓库SKU相关
const warehouseSkuLoading = ref(false)
const warehouseSkuOptions = ref([])

// 处理仓库SKU搜索
async function handleWarehouseSkuSearch(query, platformCode) {
	if (query) {
		warehouseSkuLoading.value = true
		try {
			const res = await orderListApi.getWarehouseSkuList({
				keyword: query
			})
			if (res.code === '200' || res.code === '201') {
				warehouseSkuOptions.value = res.data.map(item => ({
					value: item.id,
					label: item.name,
					warehouseSku: item.code
				}))
			}
		} catch (error) {
			console.error('获取仓库SKU列表失败:', error)
			ElMessage.error('获取仓库SKU列表失败')
		} finally {
			warehouseSkuLoading.value = false
		}
	} else {
		warehouseSkuOptions.value = []
	}
}

// 处理仓库SKU清空
async function handleWarehouseSkuClear() {
	warehouseSkuLoading.value = true
	try {
		const res = await orderListApi.getWarehouseSkuList({
			keyword: ''
		})
		if (res.code === '200' || res.code === '201') {
			warehouseSkuOptions.value = res.data.map(item => ({
				value: item.id,
				label: item.name,
				warehouseSku: item.code
			}))
		}
	} catch (error) {
		console.error('获取仓库SKU列表失败:', error)
		ElMessage.error('获取仓库SKU列表失败')
	} finally {
		warehouseSkuLoading.value = false
	}
}

// 处理SKU变化
function handleSkuChange(value, sku) {
	const selectedOption = warehouseSkuOptions.value.find(item => item.value === value)
	if (selectedOption) {
		// sku.platformSku = selectedOption.platformSku
		sku.materialSku = selectedOption.warehouseSku
		// sku.amountRate = selectedOption.amountRate
		sku._selectValue = value
	}
}

function handleCustomTag() {
	// 检查是否有选中的订单
	if (!selectRows.value || selectRows.value.length === 0) {
		ElMessage.warning('请先选择要标记的订单')
		return
	}

	// 重置表单数据
	customTagForm.value = {
		operationType: 1,
		selectedTag: null,
		name: '',
		conditions: '#409EFF',
		method: '0',
		status: true,
		remark: ''
	}

	// 获取标记列表并显示弹窗
	getOrderTagList()
	customTagDialogVisible.value = true
}

// 自定义标记相关
const customTagDialogVisible = ref(false)
const customTagSaving = ref(false)
const orderTagList = ref([])
const customTagForm = ref({
	operationType: 1, // 操作类型：1-选择已有，2-新增
	selectedTag: null,         // 选择的已有标记
	name: '',                  // 新增标记名称
	conditions: '#409EFF',     // 新增标记颜色
	method: '0',               // 冻结订单：默认不冻结
	status: true,              // 状态：默认启用
	remark: ''                 // 备注
})

// 获取订单标记列表
async function getOrderTagList() {
	try {
		const res = await orderListApi.getOrderTagList()
		if (res.code === '200' || res.code === '201') {
			orderTagList.value = res.data || []
		} else {
			ElMessage.error(res.msg || '获取标记列表失败')
			orderTagList.value = []
		}
	} catch (error) {
		console.error('获取标记列表失败:', error)
		ElMessage.error('获取标记列表失败')
		orderTagList.value = []
	}
}

async function showSkuInfo(sku, name) {
	orderListApi.showSkuInfo(sku).then(res => {
		skuInfoVisible.value = true
		activeName.value = name
		skuInfo.value = res.data.inventoryListVOS
		similarSkuInfo.value = res.data.similarSkuRelationVOS
	})
}

function showOutboundList(row) {
	const materialSku = row.materialSku || row.sku || skuInfo.value?.sku
	const warehouseCode = row.warehouseCode
	const name = row.name
	if (!materialSku || !warehouseCode) {
		ElMessage.warning('缺少仓库SKU或仓库编码')
		return
	}
	outboundListDialogRef.value?.openDialog(materialSku, warehouseCode, name)
}

function jumpToPendingShip(orderItemId) {
	if (!orderItemId) return
	skuInfoVisible.value = false
	const current = router.currentRoute.value.query.pendingOrderItemId
	const currentId = Array.isArray(current) ? current[0] : current
	if (currentId === orderItemId && props.platformCode === 'ALL') {
		headerRef.value?.locatePendingShipOrder(orderItemId)
		return
	}
	const nextQuery = { ...router.currentRoute.value.query, pendingOrderItemId: orderItemId }
	delete nextQuery.wOrderId
	router.push({
		path: router.currentRoute.value.path,
		query: nextQuery
	})
}

function handleCalculatorClick(row){
   let sku = row.sku;
   if (!sku){
     sku = row.orderItemSkuList?.[0]?.platformSku;
   }
   if (!sku) {
     ElMessage.error("sku不存在");
     return
   }
   let zipCode = row.zipcode;
  orderListApi.handleCalculatorFee({hrnSku:sku,zipCode}).then(res=>{
      if (res.code === '201'){
        let data = res.data
        row["iosCode"] = data.isocode
        row["logisticsFee"] = data.logisticsFee
      }
  }).catch(e =>{
    ElMessage.error(er.msg)
  })




}

// 显示平台SKU关联仓库SKU弹窗
function showPlatformSkuRelation(platformCode, platformSku) {
	if (platformSkuRelationRef.value) {
		platformSkuRelationRef.value.openDialog(platformCode, platformSku)
	}
}

// 保存自定义标记
async function handleCustomTagSave() {
	let operationType

	if (customTagForm.value.operationType === 1) {
		// 选择已有标记
		if (!customTagForm.value.selectedTag) {
			ElMessage.warning('请选择一个标记')
			return
		}
		operationType = 1
	} else {
		// 新增标记
		if (!customTagForm.value.name.trim()) {
			ElMessage.warning('请输入标记名称')
			return
		}
		operationType = 2
	}

	const idList = selectRows.value.map(row => row.id)

	customTagSaving.value = true

	try {
		const apiData = {
			idList,
			operationType
		}

		// 如果是新增标记，添加完整的标记信息
		if (customTagForm.value.operationType === 2) {
			apiData.name = customTagForm.value.name
			apiData.conditions = customTagForm.value.conditions
			apiData.method = customTagForm.value.method
			apiData.status = customTagForm.value.status ? 1 : 0
			apiData.remark = customTagForm.value.remark || ''
			apiData.ruleType = 6
		}

		// 如果是选择已有标记，添加标记信息用于订单标记
		if (customTagForm.value.operationType === 1) {
			apiData.id = customTagForm.value.selectedTag.id
			apiData.name = customTagForm.value.selectedTag.name
			apiData.conditions = customTagForm.value.selectedTag.code
		}

		const res = await orderListApi.batchAddOrderTag(apiData)

		if (res.code === '200' || res.code === '201') {
			ElMessage.success('自定义标记设置成功')

			// 更新表格数据中的标记信息
			selectRows.value.forEach(selectedRow => {
				const tableRow = tableData.records.find(row => row.id === selectedRow.id)
				if (tableRow) {
					if (customTagForm.value.operationType === 1) {
						// 选择已有标记
						tableRow.orderTag = {
							name: customTagForm.value.selectedTag.name,
							code: customTagForm.value.selectedTag.code
						}
						tableRow.orderTagColor = customTagForm.value.selectedTag.code
					} else {
						// 新增标记
						tableRow.orderTag = {
							name: customTagForm.value.name,
							code: customTagForm.value.conditions
						}
						tableRow.orderTagColor = customTagForm.value.conditions
					}
				}
			})

			// 重置表单
			customTagForm.value = {
				operationType: 1,
				selectedTag: null,
				name: '',
				conditions: '#409EFF',
				method: '0',
				status: true,
				remark: ''
			}

			// 清空选中状态
			clearTableSelection()

			// 刷新表格数据
			if (headerRef.value) {
				headerRef.value.refreshTable()
			} else {
				const queryParams = {
					currentpage: currentPage.value,
					pagesize: pageSize.value,
					platformCode: props.platformCode,
					existOriginalOrder: headerRef.value?.orderType === '-1',
					status: getCorrectStatus()
				}
				getdataArea(queryParams)
			}
		} else {
			ElMessage.error(res.msg || '自定义标记设置失败')
		}
	} catch (error) {
		console.error('自定义标记设置失败:', error)
		ElMessage.error('自定义标记设置失败')
	} finally {
		customTagSaving.value = false
		customTagDialogVisible.value = false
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

// 显示发货审核弹窗
async function showShippingAuditDialog() {
	if (!selectRows.value.length) {
		ElMessage.warning('请选择要审核的订单')
		return
	}

	// 重置表单
	shippingAuditForm.value = {
		warehouseOption: 1,
		warehouseId: '',
		warehouseName: '',
		logisticsId: '',
		logisticsName: ''
	}

	// 获取仓库列表
	await getWarehouseList()

	shippingAuditDialogVisible.value = true
}

// 获取仓库列表
async function getWarehouseList() {
	try {
		const res = await orderListApi.getWarehouseListByCountry()
		if (res.code === '200' || res.code === '201') {
			warehouseList.value = res.data.map(item => ({
				warehouseId: item.warehouseId,
				warehouseName: item.warehouseName,
				warehouse: item.warehouse
			}))
		} else {
			warehouseList.value = []
		}

	} catch (error) {
		console.error('获取仓库列表失败:', error)
		warehouseList.value = []
	}
}

// 处理仓库选项变化
function handleWarehouseOptionChange() {
	// 重新指定仓库选项时清空选择
	if (shippingAuditForm.value.warehouseOption === 2) {
		shippingAuditForm.value.wrehouseId = ''
		shippingAuditForm.value.warehouseName = ''
		shippingAuditForm.value.warehouse = ''
		shippingAuditForm.value.logisticsId = ''
		shippingAuditForm.value.logisticsName = ''
		logisticsList.value = []
	}
}

// 处理仓库变化（发货审核用）
async function handleShippingAuditWarehouseChange() {
	// 清空运输方式选择
	shippingAuditForm.value.logisticsId = ''
	shippingAuditForm.value.logisticsName = ''
	shippingAuditForm.value.shoppingCode = ''
	logisticsList.value = []

	if (shippingAuditForm.value.warehouseId) {
		await getLogisticsList()
	}
}

// 获取运输方式列表（发货审核用）
async function getLogisticsList() {
	if (!shippingAuditForm.value.warehouseId) return

	logisticsLoading.value = true
	try {
		const res = await orderListApi.getLogisticsTypeList({
			warehouseId: shippingAuditForm.value.warehouseId
		})
		if (res.code === '200' || res.code === '201') {
			logisticsList.value = res.data.map(item => ({
				logisticsId: item.logisticsId,
				logisticsName: item.logisticsName,
				shoppingCode: item.shoppingCode // 添加shoppingCode字段
			}))
		} else {
			logisticsList.value = []
			ElMessage.error(res.msg || '获取运输方式失败')
		}
	} catch (error) {
		console.error('获取运输方式失败:', error)
		logisticsList.value = []
		ElMessage.error('获取运输方式失败')
	} finally {
		logisticsLoading.value = false
	}
}

onMounted(()=>{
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


// 确认发货审核
async function confirmShippingAudit() {
	// 验证表单
	if (shippingAuditForm.value.warehouseOption === 2) {
		if (!shippingAuditForm.value.warehouseId) {
			ElMessage.warning('请选择仓库')
			return
		}
		if (!shippingAuditForm.value.logisticsId) {
			ElMessage.warning('请选择运输方式')
			return
		}
	}


	// 先关闭弹窗，但保持loading状态
	shippingAuditDialogVisible.value = false
	shippingAuditLoading.value = true
	try {
		const idList = selectRows.value.map(row => row.id)
		// showResultRef.value.show("操作提示")
		// 根据选择的仓库选项调用不同的API
		let res
		if (shippingAuditForm.value.warehouseOption === 1) {
			// 按已分配仓库审核
			res = await orderListApi.updateStatus({
				idList,
				status: 2, // SHIPPING_AUDIT状态值
				operationType: 1
			})
		} else {
			let warehouseId = shippingAuditForm.value.warehouseId
			let warehouse = warehouseList.value.find(item => item.warehouseId === warehouseId)?.warehouse
			let logisticsId = shippingAuditForm.value.logisticsId
			let shoppingCode = logisticsList.value.find(item => item.logisticsId === logisticsId)?.shoppingCode
			let logisticsName = logisticsList.value.find(item => item.logisticsId === logisticsId)?.logisticsName
			// 重新指定仓库审核
			res = await orderListApi.updateStatus({
				idList,
				status: 2,
				operationType: 2,
				warehouseId: warehouseId,
				warehouseName: warehouse,
				logisticsId: logisticsId,
				logisticsName: logisticsName,
				shoppingCode: shoppingCode
			})
		}

		if (res.code === '200' || res.code === '201') {
			if (res.data && res.data.length > 0) {
				ElMessage.warning(res.data)
			} else {
				ElMessage.success('操作成功')
			}
			// 清空勾选
			clearTableSelection()
			// 刷新表格数据
			if (headerRef.value) {
				headerRef.value.refreshTable()
			} else {
				const queryParams = {
					currentpage: currentPage.value,
					pagesize: pageSize.value,
					platformCode: props.platformCode,
					existOriginalOrder: headerRef.value?.orderType === '-1',
					status: getCorrectStatus()
				}
				getdataArea(queryParams)
			}
		} else {
			ElMessage.error(res.msg || '操作失败')
		}
	} catch (error) {
		console.error('API调用异常:', error)
		ElMessage.error('操作失败: ' + (error.msg || error.message || ''))
	} finally {
		// API调用完成后，重置loading状态
		shippingAuditLoading.value = false
	}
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
		sellerDiscount: '',
		platformDiscount: '',
		currency: '',
		skuList: [{
			sku: '',
			price: '',
      quantity: '',
      salesPrice: '',
      lineOrderId: '',
      lineItemId: '',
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
    site: '',
    thirdBuyerId: '',
	}

	// 初始化SKU选项
	await loadSkuOptions()

	// 清空平台SKU选项
	platformSkuOptions.value = []

	manualOrderDialogVisible.value = true
}

// 添加SKU
function addSku() {
	manualOrderForm.value.skuList.push({
		sku: '',
		price: null,
    quantity: null,
    salesPrice: null,
    lineOrderId: '',
    lineItemId: '',
	})
}

// 删除SKU
function removeSku(index) {
	if (manualOrderForm.value.skuList.length > 1) {
		manualOrderForm.value.skuList.splice(index, 1)
	}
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

// 处理SKU搜索
async function handleSkuSearch(query) {
	if (query) {
		try {
			skuLoading.value = true
			const res = await orderListApi.getSkuRelationList({
				platformCode: currentPlatformCode.value,
				materialSku: query
			})
			if (res.code === '200' || res.code === '201') {
				skuOptions.value = res.data.map(item => ({
					value: item.warehouseSku || item.materialSku,
					label: item.warehouseSku || item.materialSku,
					platformSku: item.variantSku || item.platformSku
				}))
			}
		} catch (error) {
			console.error('搜索SKU失败:', error)
			skuOptions.value = []
		} finally {
			skuLoading.value = false
		}
	} else {
		await loadSkuOptions()
	}
}

// 处理SKU清空
async function handleSkuClear() {
	await loadSkuOptions()
}

// 处理平台SKU搜索
async function handlePlatformSkuSearch(query) {
	if (query) {
		try {
			platformSkuLoading.value = true
			const res = await orderListApi.getSkuRelationListByPlatformSku({
				platformCode: currentPlatformCode.value,
				platformSku: query
			})
			if (res.code === '200' || res.code === '201') {
				platformSkuOptions.value = res.data
					.filter(item => item.platformSku) // 过滤掉platformSku为null或空的数据
					.map(item => ({
						value: item.platformSku,
						label: item.platformSku
					}))
			}
		} catch (error) {
			console.error('搜索平台SKU失败:', error)
			platformSkuOptions.value = []
		} finally {
			platformSkuLoading.value = false
		}
	} else {
		platformSkuOptions.value = []
	}
}

// 处理平台SKU清空
async function handlePlatformSkuClear() {
	platformSkuOptions.value = []
}

// 确认手工建单
async function confirmManualOrder() {
	if (!manualOrderFormRef.value) return
	let shouldCloseDialog = false

	try {
		// 表单验证
		await manualOrderFormRef.value.validate()

		// 验证SKU列表
		if (!manualOrderForm.value.skuList || manualOrderForm.value.skuList.length === 0) {
			ElMessage.error('请至少添加一个平台SKU')
			return
		}

		for (let i = 0; i < manualOrderForm.value.skuList.length; i++) {
			const sku = manualOrderForm.value.skuList[i]
			if (!sku.sku) {
				ElMessage.error(`请选择第${i + 1}个平台SKU`)
				return
			}
			if (sku.price === null || sku.price === undefined || sku.price < 0) {
				ElMessage.error(`请输入第${i + 1}个平台SKU的单价，且不能为负数`)
				return
			}
			if (sku.quantity === null || sku.quantity === undefined || sku.quantity < 1) {
				ElMessage.error(`请输入第${i + 1}个平台SKU的数量`)
				return
			}
		}

		manualOrderSaving.value = true

		// 处理数据格式，为了兼容后端，将第一个SKU的信息作为主要信息
		const submitData = {
			...manualOrderForm.value,
			salesFreight: manualOrderForm.value.salesFreight || 0,
			platformFee: manualOrderForm.value.platformFee || 0,
			sellerDiscount: manualOrderForm.value.sellerDiscount || 0,
			platformDiscount: manualOrderForm.value.platformDiscount || 0,
			sku: manualOrderForm.value.skuList[0].sku,
			price: manualOrderForm.value.skuList[0].price,
			quantity: manualOrderForm.value.skuList[0].quantity
		}

		// 判断是新建还是编辑模式
		const isEdit = !!submitData.id
		const res = await orderListApi.saveOrder(submitData)

		if (res.code === '200' || res.code === '201') {
			ElMessage.success(isEdit ? '手工建单编辑成功' : '手工建单成功')
			shouldCloseDialog = true

			// 编辑完成后清空ID，为下次新建做准备
			if (isEdit) {
				delete manualOrderForm.value.id
			}

			// 刷新表格数据
			if (headerRef.value) {
				headerRef.value.refreshTable()
			} else {
				const queryParams = {
					currentpage: currentPage.value,
					pagesize: pageSize.value,
					platformCode: currentPlatformCode.value,
					existOriginalOrder: true, // orderType === '-1'
					status: undefined // 手工建单是在原始订单状态下，不需要status参数
				}

				if (props.platformCode !== 'ALL' && props.platformCode === 'AU_TNW') {
					// existOriginalOrder: true 表示是原始订单状态，按orderType为'-1'的逻辑处理
					if (presaleType.value === '2') {
						queryParams.presale = null
						queryParams.accessoryFlag = 'true'
					} else {
						queryParams.presale = presaleType.value
					}
				}

				loadTableDataDirectly(queryParams, { immediate: true })
			}
		} else {
			ElMessage.error(res.msg || '手工建单失败')
		}
	} catch (error) {
		if (error !== 'cancel') {
			console.error('手工建单失败:', error)
			ElMessage.error('手工建单失败')
		}
	} finally {
		manualOrderSaving.value = false
		if (shouldCloseDialog) {
			manualOrderDialogVisible.value = false
		}
	}
}

function getFinalQuantity(row) {
  if (!row) return 0;

  const quantity = Number(row.quantity) || 0;
  const waitOutQty = Number(row.waitOutQty) || 0;
  const freezeQty = Number(row.freezeQty) || 0;

  if (quantity <= 0) return 0;

  return Math.max(0, quantity - waitOutQty - freezeQty);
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
  const href = eBayUrls.value.find(item => item.key.includes(row.buyerId))?.value || ''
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

.order-id-link {
	color: #00aaff;
	cursor: pointer;
}

.order-id-link:hover {
	text-decoration: underline;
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

.vat-address-flag {
	display: flex;
	align-items: center;
	gap: 8px;
	min-height: 28px;
}

.vat-address-help {
	cursor: help;
	color: #909399;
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

.text-ellipsis {
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: middle;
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
