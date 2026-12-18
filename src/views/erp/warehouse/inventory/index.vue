<template>
  <div class="main-sty el-white-bg">
    <el-form ref="queryFormRef" :model="queryParams" :inline="true">

      <!-- <el-form-item prop="name" label="名称/SKU">
             <el-input v-model="queryParams.search" clearable placeholder="多个以,(逗号)或者回车分割" />
           </el-form-item> -->
      <el-form-item prop="name" label="SKU/英文名">
        <div class="search-wrapper">
          <!-- SKU查询类型 -->
          <el-select v-model="queryParams.skuQueryType" class="search-select" style="min-width: 125px">
            <el-option label="模糊查询" value="1"/>
            <el-option label="左模糊查询" value="2"/>
            <el-option label="右模糊查询" value="3"/>
            <el-option label="精确查询" value="4"/>
          </el-select>

          <!-- 关键字搜索框 -->
          <el-input class="search-input" v-model="queryParams.search" style="min-width: 280px" clearable
                    placeholder="多个以,(逗号)或者回车分割">
            <!-- 右侧提醒按钮 -->
            <template #append>
              <el-tooltip content="多个关键字时，仅支持精确查，并且已选择的查询类型不纳入查询条件" placement="top"
                          effect="dark">
                <el-icon style="width: auto; cursor: help;">
                  <QuestionFilled/>
                </el-icon>
              </el-tooltip>
            </template>
          </el-input>
        </div>
      </el-form-item>

      <el-form-item prop="remark" label="备注">
        <el-input v-model="queryParams.remark" style="min-width: 280px" clearable
                  placeholder="多个以,(逗号)或者回车分割"/>
      </el-form-item>
      <el-form-item prop="warehouseList" label="仓库">
        <el-select v-model="queryParams.warehouseList" placeholder="选择仓库" style="min-width: 150px" clearable
                   multiple
                   filterable @change="warehouseChange">
          <el-option v-for="item in state.warehouseList" :key="item.id" :label="item.name" :value="item.id"/>
        </el-select>
      </el-form-item>
      <el-form-item prop="warehouseCountryList" label="仓库所在地">
        <el-select v-model="queryParams.warehouseCountryList" placeholder="选择仓库所在地" style="min-width: 150px"
                   clearable
                   multiple filterable @change="warehouseChange">
          <el-option label="AU" value="AU"/>
          <el-option label="UK" value="UK"/>
          <el-option label="DE" value="DE"/>
          <el-option label="US" value="US"/>
          <el-option label="IT" value="IT"/>
        </el-select>
      </el-form-item>
      <el-form-item prop="lineIds" label="产品线">
        <el-select v-model="queryParams.lineIds" placeholder="选择产品线" style="min-width: 150px"
                   clearable
                   multiple filterable @change="warehouseChange">
          <el-option v-for="item in state.lineList" :key="item.id" :value="item.id" :label="item.lineName"/>
        </el-select>
      </el-form-item>
      <el-form-item prop="hasStock" label="库存">
        <el-select v-model="queryParams.hasStock" style="min-width: 120px" placeholder="选择库存" clearable filterable>
          <el-option v-for="item in [{ name: '全部', value: 0 }, { name: '库存大于0', value: 1 }, { name: '冻结库存大于0', value: 2 }]" :key="item.value"
                     :label="item.name" :value="item.value"/>
        </el-select>
      </el-form-item>
      <el-form-item prop="partFlag" label="是否配件" class="part-flag-item">
        <el-select v-model="queryParams.partFlag" style="width: 120px; flex: none" placeholder="是/否" clearable filterable>
          <el-option v-for="item in [{ name: '全部', value: null }, { name: '是', value: 1 }, { name: '否', value: 0 }]"
                     :key="item.value" :label="item.name" :value="item.value"/>
        </el-select>
        <!--        <el-checkbox style="margin-left: 5px" v-model="queryParams.hasStock" label="库存大于0" border />-->
        <el-button type="primary" @click="handleQuery" :icon="Search" style="margin-left: 5px; flex: none">搜索</el-button>
        <el-button @click="resetQuery" :icon="Refresh" style="flex: none">重置</el-button>
      </el-form-item>

      <el-form-item>
        <el-button type="success" :disabled="single" :loading="state.syncStockLoading" :icon="Refresh"
                   @click="syncWarehouseStock">同步库存
        </el-button>
        <el-button type="success" :disabled="single" v-hasPerm="'erp:sync:spec'" :loading="state.syncCartonSpecLoading"
                   :icon="Refresh"
                   @click="syncsyncCartonSpecLoading">同步箱规
        </el-button>
        <el-button v-hasPerm="'erp:inventory:export'" @click="exportInventory" v-loading="state.downloadLoading"
                   :icon="Download">导出库存
        </el-button>
        <el-button @click="openUpload('agePriority')" :icon="Upload" type="info" v-loading="state.uploadLoading"
                   v-hasPerm="'erp:priority:set'">设置高库龄优先
        </el-button>
        <el-button @click="openUpload('freezeQty')" :icon="Upload" type="danger" v-loading="state.uploadLoading"
                   v-hasPerm="'erp:freeze:set'">导入冻结库存
        </el-button>
        <!--            <el-button :disabled="single" @click="platformExclusive">设置平台独家</el-button>-->
        <el-button v-hasPerm="'erp:similar:import'" :icon="Upload" @click="openUpload('similarSku')">
          导入相似SKU
        </el-button>
        <el-button v-hasPerm="'erp:similar:export'" :icon="Download" @click="downloadSimilarSku">
          导出相似SKU
        </el-button>
        <el-button type="primary" v-hasPerm="'erp:freight:calc'" @click="handleAddFee" :icon="Add">运费试算</el-button>
      </el-form-item>

    </el-form>


    <div class="nested-table">
      <GlobalTable height="calc(100vh - 220px)" :queryParams="queryParams" @loadTable="loadtableData"
                   :defaultSort="{ prop: 'opttime', order: 'descending' }" @selectionChange="handleSelectionChange"
                   :stripe="true"
                   style="width: 100%;margin-bottom:16px;">
        <template #field>
          <el-table-column type="selection" width="30"/>
          <el-table-column type="index" width="30"/>
          <!--					<el-table-column prop="productImage" label="产品图片" width="70">-->
          <!--						<template #default="scope">-->
          <!--							<el-image style="width: 50px; height: 50px" :src="scope.row.image" fit="cover"-->
          <!--								:preview-src-list="[scope.row.image]" :preview-teleported="true" :initial-index="0"-->
          <!--								:hide-on-click-modal="true">-->
          <!--								<template #error>-->
          <!--									<div class="image-slot">暂无图片</div>-->
          <!--								</template>-->
          <!--							</el-image>-->
          <!--						</template>-->
          <!--					</el-table-column>-->
          <el-table-column prop="productInfo" label="产品信息" width="300">
            <template #default="scope">
              <!--              <div>产品代码: {{ scope.row.productCode }}</div>-->
              <div>产品SKU: {{ scope.row.sku }}
                <el-icon @click="copyText(scope.row.sku)" style="cursor: pointer;  color: #409EFF;">
                  <DocumentCopy/>
                </el-icon>
              </div>
              <div v-if="scope.row.lineName">产品线: {{ scope.row.lineName }}
                <el-icon @click="copyText(scope.row.lineName)" style="cursor: pointer;  color: #409EFF;">
                  <DocumentCopy/>
                </el-icon>
              </div>
              <div>英文名: {{ scope.row.name }}
                <el-icon @click="copyText(scope.row.name)" style="cursor: pointer;  color: #409EFF;">
                  <DocumentCopy/>
                </el-icon>
              </div>
              <div v-if="scope.row.nameCn">中文名: {{ scope.row.nameCn }}
                <el-icon @click="copyText(scope.row.nameCn)" style="cursor: pointer;  color: #409EFF;">
                  <DocumentCopy/>
                </el-icon>
              </div>
              <div>产品重量: {{ scope.row.weight }}kg</div>
              <div>产品规格: {{ scope.row.spec }}</div>
              <div>是否配件: {{ scope.row.partFlag ? '是' : '否' }}</div>
              <div>采购员: {{ scope.row.ownerName }}</div>
              <div>
                <el-dropdown>
                  <span class="el-dropdown-link">更多负责人<el-icon class="el-icon--right"><arrow-down/></el-icon></span>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item>
                        <el-col :span="15">采购主管：</el-col>
                        <el-col :span="9">{{ scope.row.depteManagerName }}</el-col>
                      </el-dropdown-item>
                      <el-dropdown-item>
                        <el-col :span="15">采购助理：</el-col>
                        <el-col :span="9">{{
                            scope.row.purchaseAssistantName
                          }}
                        </el-col>
                      </el-dropdown-item>
                      <el-dropdown-item>
                        <el-col :span="15">售后负责人：</el-col>
                        <el-col :span="9">{{
                            scope.row.afterSalesManagerName
                          }}
                        </el-col>
                      </el-dropdown-item>
                      <el-dropdown-item>
                        <el-col :span="15">船务：</el-col>
                        <el-col :span="9">{{
                            scope.row.shippingClerkName
                          }}
                        </el-col>
                      </el-dropdown-item>
                      <el-dropdown-item>
                        <el-col :span="15">运营主管：</el-col>
                        <el-col :span="9">{{
                            scope.row.operationManagerName
                          }}
                        </el-col>
                      </el-dropdown-item>
                      <el-dropdown-item>
                        <el-col :span="15">运营组长：</el-col>
                        <el-col :span="9">{{
                            scope.row.operationLeaderName
                          }}
                        </el-col>
                      </el-dropdown-item>
                      <el-dropdown-item>
                        <el-col :span="15">运营：</el-col>
                        <el-col :span="9">{{
                            scope.row.operationStaffName
                          }}
                        </el-col>
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
              <div>备注:
                <el-tooltip class="item" effect="dark" :content="scope.row.remark">
                  {{ scope.row.remark }}
                </el-tooltip>

              </div>
            </template>
          </el-table-column>
          <el-table-column prop="name" label="配件/SKU" width="80">
            <template #default="{ row }">
              <span style="color: #2864c5;cursor: pointer" @click="openPartList(row)">展开</span>
            </template>
          </el-table-column>
          <!--          <el-table-column prop="platformName" :show-overflow-tooltip="true" label="独家平台" width="120" >-->
          <!--            <template #default="scope">-->
          <!--              <div>{{ scope.row.platformName }}</div>-->
          <!--            </template>-->
          <!--          </el-table-column>-->
          <el-table-column label="仓库信息" min-width="1000">
            <template #default="scope">
              <el-table :data="getTableDataWithTotal(scope.row.details)" style="width: 100%" size="small" border>
                <el-table-column prop="warehouseCode" label="仓库编码" width="80">
                  <template #default="{ row }">
                    <span>{{ row.warehouseCode }}</span>
                    <!--                    <el-icon @click="copyText(row.warehouseCode)"-->
                    <!--                             style="cursor: pointer;  color: #409EFF;">-->
                    <!--                      <DocumentCopy />-->
                    <!--                    </el-icon>-->
                  </template>
                </el-table-column>
                <el-table-column prop="name" label="仓库名称" width="50">
                  <template #default="{ row }">
                    <span>{{ row.name }}</span>
                  </template>
                </el-table-column>
                <el-table-column label="可售" width="40">
                  <template #default="{ row }">
                    <span :class="{ 'total-row': row.quantity }">
                      {{
                        row.quantity - row.waitOutQty - row.freezeQty < 0 ? 0 : row.quantity - row.waitOutQty - row.freezeQty
                      }}
                    </span>
                  </template>
                </el-table-column>
                <el-table-column prop="quantity" label="可用" width="40">
                  <template #default="{ row }">
                    <span :class="{ 'total-row': row.isTotal }">{{ row.quantity }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="waitOutQty" label="待出库" width="40">
                  <template #default="{ row }">
                    <span v-if="!row.isTotal && row.warehouseCode && hasPermission('erp:inventory:outbound')"
                          class="wait-out-link" @click="showOutboundList(scope.row, row)">{{ row.waitOutQty }}</span>
                    <span v-else>{{ row.waitOutQty }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="freezeQty" label="冻结" width="40">
                  <template #default="{ row }">
                    <span :class="{ 'total-row': row.freezeQty }">{{ row.freezeQty }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="turnoverDays" label="仓库规格(CM)" width="60">
                  <template #default="{ row }">
                    <span>{{ row.length }}*{{ row.width }}*{{ row.height }}</span>
                  </template>
                </el-table-column>

                <el-table-column prop="total" label="毛重(KG)" width="40">
                  <template #default="{ row }">
                    <span>{{ row.grossWeight }}</span>
                  </template>
                </el-table-column>

                <el-table-column prop="agePriority" label="高库龄优先" width="60">
                  <template #default="{ row }">
                    <div class="age-priority-cell" :class="{
                      'age-priority-active': row.agePriority
                    }" v-hasPerm="'erp:priority:set'"
                         @click="handleAgePriorityClick(scope.row.details, row, 'agePriority')">
                      <span v-if="!row.isTotal">
                        <span v-if="row.agePriority" class="star-icon">⭐️</span>
                        <span v-else class="star-icon-empty">☆</span>
                      </span>

                    </div>
                  </template>
                </el-table-column>
                <el-table-column prop="" label="操作" width="90">
                  <template #default="{ row }">
                    <span v-if="!row.isTotal">
                      <el-button
                          type="primary"
                          v-hasPerm="'erp:sync:spec'"
                          :icon="Refresh"
                          @click="sysncCartonSpec([row])">
                        同步箱规
                      </el-button>
                      <el-button
                          type="danger"
                          v-hasPerm="'erp:freeze:set'"
                          @click="openFreezeDialog(row)">
                        设置冻结
                      </el-button>
                    </span>
                  </template>
                </el-table-column>


                <!--                <el-table-column prop="tnwStockPriority" label="TNW库存优先" width="60">-->
                <!--                  <template #default="{ row }">-->
                <!--                    <div class="age-priority-cell" :class="{-->
                <!--											'age-priority-active': row.tnwStockPriority-->
                <!--										}" >-->
                <!--&lt;!&ndash;											<span v-if="!row.isTotal" @click="handleAgePriorityClick(scope.row.details, row,'tnwStockPriority',['tnwPriorityCount'])">&ndash;&gt;-->
                <!--											<span v-if="!row.isTotal" @click="changeStockPriority(row,scope.row.details)">-->
                <!--												<span v-if="row.tnwStockPriority" class="star-icon">⭐️</span>-->
                <!--												<span v-else class="star-icon-empty">☆</span>-->
                <!--											</span>-->
                <!--                    </div>-->

                <!--                  </template>-->
                <!--                </el-table-column>-->
                <!--                <el-table-column  label="优先数量" width="40">-->
                <!--                  <template #default="{ row }" >-->
                <!--                    <div v-if="!row.isTotal && row.tnwStockPriority">-->
                <!--                      {{row.tnwPriorityCount}}-->
                <!--                    </div>-->
                <!--                  </template>-->
                <!--                </el-table-column>-->
                <!--                <el-table-column prop="tnwPresale" label="TNW预售" width="40">-->
                <!--                  <template #default="{ row }">-->
                <!--                    <div class="age-priority-cell" :class="{-->
                <!--											'age-priority-active': row.tnwPresale-->
                <!--										}" >-->
                <!--&lt;!&ndash;											<span v-if="!row.isTotal" @click="handleAgePriorityClick(scope.row.details, row,'tnwPresale',['tnwPresaleDate','tnwPresaleCount'])">&ndash;&gt;-->
                <!--											<span v-if="!row.isTotal" @click="changePreSale(row,scope.row.details)">-->
                <!--												<span v-if="row.tnwPresale" class="star-icon">⭐️</span>-->
                <!--												<span v-else class="star-icon-empty">☆</span>-->
                <!--											</span>-->
                <!--                    </div>-->
                <!--                  </template>-->
                <!--                </el-table-column>-->
                <!--								<el-table-column  label="预售数量" width="40">-->
                <!--                  <template #default="{ row }" >-->
                <!--                    <div v-if="!row.isTotal && row.tnwPresale ">-->
                <!--                      {{row.tnwPresaleCount}}-->
                <!--                    </div>-->
                <!--                  </template>-->
                <!--								</el-table-column>-->
                <!--                <el-table-column  label="预售时间" width="60">-->
                <!--                  <template #default="{ row }" >-->
                <!--                    <div v-if="!row.isTotal && row.tnwPresale ">-->
                <!--                      {{new Date(row.tnwPresaleDate).toLocaleDateString()}}-->
                <!--                    </div>-->
                <!--                  </template>-->
                <!--                </el-table-column>-->
              </el-table>
            </template>
          </el-table-column>
        </template>
      </GlobalTable>
    </div>


    <el-dialog v-model="freezeDialogVisible" title="设置冻结库存" width="400"
               :before-close="handleFreezeDialogClose">
      <el-form label-width="auto">
        <el-form-item label="仓库SKU：">
          <span>{{ freezeForm.materialSku }}</span>
        </el-form-item>
        <el-form-item label="仓库：">
          <span>{{ freezeForm.name }}（{{ freezeForm.warehouseCode }}）</span>
        </el-form-item>
        <el-form-item label="当前冻结库存：">
          <span>{{ freezeForm.currentFreezeQty ?? 0 }}</span>
        </el-form-item>
        <el-form-item label="冻结库存数：">
          <el-input-number v-model="freezeForm.freezeQty" :min="0" :precision="0" :step="1"
                           controls-position="right" placeholder="请输入冻结库存数"
                           style="width: 100%"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="freezeDialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="state.freezeLoading" @click="submitFreezeInventory">
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="tnwStockPriorityVisible" title="TNW库存优先" width="400"
               :before-close="handleTnwStockPriorityClose">
      <el-form label-width="auto">
        <el-form-item label="库存优先数量">
          <el-input v-model="currentRow.tnwPriorityCount"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="tnwStockPriorityVisible = false">取消</el-button>
          <el-button type="primary" @click="submitTnwStockPriority">
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="tnwPresaleVisible" title="TNW库存优先" width="400" :before-close="handleTnwPreSaleClose">
      <el-form label-width="auto">
        <el-form-item label="预售数量">
          <el-input v-model="currentRow.tnwPresaleCount"/>
        </el-form-item>
        <el-form-item label="预售时间">
          <el-date-picker v-model="currentRow.tnwPresaleDate" type="date"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="tnwPresaleVisible = false">取消</el-button>
          <el-button type="primary" @click="submitTnwPreSale">
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>

    <div>
      <el-drawer v-model="drawer" :with-header="true">
        <template #title>
          <span style="font-weight: bold">SKU: {{ currentSku }} <span v-if="partFlag === 1"
                                                                      style="color: orange">(配件)</span></span>
          <div>
            <el-input size="small" clearable v-model="searchPartKeyword" style="width: 180px"/>
            <el-button size="small"
                       @click="searchPartList()" style="margin-right: 10px">搜索
            </el-button>
          </div>
        </template>
        <el-tabs v-model="activeName" class="demo-tabs" @tab-click="handleClick">
          <el-tab-pane label="SKU/配件" name="first">
            <el-table :data="partTableData" highlight-current-row style="width: 100%">
              <el-table-column v-if="partFlag === 1" :show-overflow-tooltip="true" prop="sku" label="SKU" width="180">
              </el-table-column>
              <el-table-column v-else :show-overflow-tooltip="true" prop="partSku" label="配件SKU" width="180">
              </el-table-column>
              <el-table-column width="180" v-if="partFlag === 1" :show-overflow-tooltip="true" prop="mremark"
                               label="备注"/>
              <el-table-column width="180" v-else :show-overflow-tooltip="true" prop="premark" label="备注"/>
              <el-table-column v-if="partFlag === 1" prop="mqty" width="120" label="可售库存"/>
              <el-table-column v-else prop="pqty" width="120" label="可售库存"/>
              <el-table-column prop="bindingTime" label="操作">
                <template #default="scope">
                  <el-button v-hasPerm="'erp:part:del'" v-if="scope.row.sku || scope.row.partSku"
                             v-loading="state.delLoading" size="small"
                             @click="delRow(scope.row)" type="danger"> 删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <!--          similarSkuTableData-->
          <el-tab-pane label="相似SKU" name="second">
            <el-table :data="similarSkuTableData" highlight-current-row style="width: 100%">
              <el-table-column :show-overflow-tooltip="true" prop="similarSku" label="SKU" width="200">
                <template #default="scope">
                  <span>{{ scope.row.similarSku }}</span>
                  <el-icon @click="copyText(scope.row.similarSku)"
                           style="cursor: pointer;color: #409EFF;margin-left: 8px">
                    <DocumentCopy/>
                  </el-icon>
                </template>
              </el-table-column>
              <el-table-column prop="stockCount" width="180" label="库存"/>
              <el-table-column prop="opName" label="操作人"/>
            </el-table>
          </el-tab-pane>
        </el-tabs>

      </el-drawer>
    </div>


    <el-dialog :title="feeDialog.title" v-model="feeDialog.visible" width="1200px" @closed="cancelFee" draggable>
      <el-form ref="dataFeeFormRef" :model="formFeeData" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="仓库" prop="name">
              <el-select v-model="formFeeData.warehouseId" placeholder="请选择仓库" clearable filterable
                         style="width: 100%"
                         @change="warehouseSwitch">
                <el-option v-for="item in state.warehouseList" :key="item.id" :label="item.name" :value="item.id"/>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="仓库SKU" prop="number">
              <el-select v-model="formFeeData.skuId" placeholder="请选择仓库SKU" clearable filterable
                         style="width: 100%"
                         remote :remote-method="remoteMethod" @change="selectMaterial">
                <el-option v-for="item in state.skuList" :key="item.id" :label="item.sku + ' (' + item.name + ')'"
                           :value="item.id"/>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="国家">
              <el-select v-model="formFeeData.country" filterable style="width: 100%">
                <el-option v-for="item in state.marketList" :key="item.market" :label="`${item.market}(${item.name})`"
                           :value="item.market"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="省/州">
              <el-input v-model="formFeeData.state" placeholder="省/州" clearable style="width: 100%"/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="城市">
              <el-input v-model="formFeeData.cityName" placeholder="城市" clearable style="width: 100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮编">
              <el-input v-model="formFeeData.postCode" placeholder="邮编" clearable style="width: 100%"/>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="长(CM)">
              <el-input v-model="formFeeData.length" placeholder="长" clearable style="width: 100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="宽(CM)">
              <el-input v-model="formFeeData.width" placeholder="宽" clearable style="width: 100%"/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="高(CM)">
              <el-input v-model="formFeeData.height" placeholder="高" clearable style="width: 100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="毛重(KG)">
              <el-input v-model="formFeeData.grossWeight" placeholder="毛重" clearable style="width: 100%"/>
            </el-form-item>
          </el-col>
        </el-row>

      </el-form>

      <el-row>
        <el-col :span="24">
          <el-table :data="feeTable" style="width: 100%">
            <el-table-column prop="logiName" width="250" label="物流渠道">
              <template #default="scope">
                <el-tooltip class="item" effect="dark" :content="scope.row.logiName">
                  <span>{{ scope.row.logiName }}</span>
                </el-tooltip>
              </template>
            </el-table-column>
            <el-table-column prop="bw" width="80" label="计费重"/>
            <el-table-column prop="zoneName" width="80" label="分区"/>
            <el-table-column prop="logisticsFee" width="80" label="普通运费"/>
            <el-table-column prop="otherFee" width="80" label="其他费用"/>
            <el-table-column prop="totalFee" width="80" label="总费用"/>
            <el-table-column prop="isocode" width="80" label="币种"/>
            <el-table-column prop="remark" width="250" label="详情">
              <template #default="scope">
                <el-tooltip class="item" effect="dark" :content="scope.row.remark">
                  <span>{{ scope.row.remark }}</span>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>
        </el-col>
      </el-row>

      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" :loading="state.calcLoading" @click="calcForm"> 确 定</el-button>
          <el-button @click="cancelFee"> 取 消</el-button>
        </div>
      </template>
    </el-dialog>


    <el-dialog v-model="platformExclusiveVisible" title="独家平台" width="400"
               :before-close="handlePlatformExclusiveClose">
      <el-form label-width="auto" style="max-width: 400px">
        <el-form-item label="平台">
          <el-select v-model="tnwExclusive" placeholder="选择平台" clearable filterable>
            <el-option v-for="(val, key) in platformList" :key="key"
                       :label="val.platformName + '(' + val.platformCode + ')'" :value="val.platformCode"/>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="platformExclusiveVisible = false">取消</el-button>
          <el-button type="primary" @click="submitPlatformExclusive">
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>


  </div>

  <!-- 导入高库龄优先弹窗 -->
  <UploadDialog ref="uploadDialogRef" @upload="handleUpload"></UploadDialog>
  <OutboundListDialog ref="outboundListDialogRef" @jump="jumpToPendingShip" />
</template>
<script>
export default {name: "仓库库存管理"};
</script>
<script setup>
// Vue依赖
import {onMounted, reactive, ref, toRefs, cloneVNode} from 'vue';
import {useRouter} from 'vue-router';
// API依赖
import warehouseAddressApi from '@/api/erp/warehouse/warehouseAddressApi.js';
import warehouseAPI from '@/api/erp/warehouse/warehouseApi.js';
import materialApi from '@/api/erp/material/materialApi';
import {selectPlatformList} from '@/api/amazon/platform/platform'
import lineAp from '@/api/erp/line/line'
import {
  inventoryList,
  handleAgePriority,
  handleFreezeInventory,
  inventoryInfoExport,
  importAgePriority,
  importFreezeInventory,
  importSimilarSku,
  exportSimilarSku,
  delSkuWarehouseBind
} from '@/api/erp/warehouse/inventoryApi.js';
import logiApi from "@/api/erp/logistics/index"
import marketApi from "@/api/amazon/market/marketApi";
import saleCalendarApi from '@/api/amazon/order/saleCalendarApi.js'
// 组件依赖
import {Search, Edit, Refresh, Delete, Upload, Download, DocumentCopy} from '@element-plus/icons-vue';
import {Plus, Help, Add} from '@icon-park/vue-next';
import {ElForm, ElMessage, ElMessageBox} from 'element-plus';
import GlobalTable from "@/components/Table/GlobalTable/index.vue";

import WarehouseDialog from "@/views/erp/warehouse/base/warehouseDialog.vue"
import downloadFile from "@/utils/download-handler";
import UploadDialog from "@/components/Upload/uploadDialog.vue";
import OutboundListDialog from "@/views/amazon/order/order_manager/components/outbound_list_dialog.vue";
import {copyText, isInt} from "@/utils";
import {hasPermission} from "@/utils/permission.js";
import inventoryApi from "@/api/erp/inventory/inventoryApi";

const queryFormRef = ref(ElForm);
const dataFormRef = ref(ElForm);
const dataFeeFormRef = ref(ElForm);
const uploadDialogRef = ref();
const drawer = ref(false)
const activeName = ref("first")
const state = reactive({
  // 选中ID数组
  ids: [],
  // 非单个禁用
  single: true,
  downloadLoading: false,
  syncStockLoading: false,
  syncCartonSpecLoading: false,
  uploadLoading: false,
  calcLoading: false,
  delLoading: false,
  freezeLoading: false,
  freezeDialogVisible: false,
  freezeForm: {
    materialSku: null,
    inventoryId: null,
    freezeQty: 0,
    currentFreezeQty: 0,
    name: '',
    warehouseCode: ''
  },
  currentRow: null,
  currentDetails: [],
  platformList: [],
  marketList: [],
  tnwStockPriorityVisible: false,
  tnwPresaleVisible: false,
  platformExclusiveVisible: false,
  tnwExclusive: null,
  searchPartKeyword: null,
  currentSku: null,
  lineList: [],
  partTableData: null,
  similarSkuTableData: null,
  partFlag: null,
  handlerid: "",
  uploadType: '',
  // 表格树数据
  tableData: {records: [], total: 0},
  // 弹窗属性
  dialog: {visible: false},
  warehouseDailog: {visible: false},
  // 查询参数
  queryParams: {
    skuQueryType: '1', status: 1, name: '', search: "", hasStock: 0, warehouseList: [], remark: null,
    warehouseCountryList: [], lineIds: []
  },
  // 表单数据
  formData: {},
  rules: {},
  warehouseList: [],
  selection: [],
  feeDialog: {visible: false, title: ''},
  formFeeData: {},
  skuList: [],
  feeTable: [],
});
const getTableDataWithTotal = (details) => {
  const totalRow = {
    isTotal: true,
    name: '产品小计',
    quantity: `${getProductTotal(details, 'quantity')}`,
    waitOutQty: `${getProductTotal(details, 'waitOutQty')}`,
    freezeQty: `${getProductTotal(details, 'freezeQty')}`,
    total: getProductTotal(details, 'quantity')
  }
  return [...details, totalRow]
}

function handlePlatformExclusiveClose() {
  platformExclusiveVisible.value = false
}

function handleClick(context, e) {

  console.log(context.name, e)

}


function delRow(row) {
  ElMessageBox.confirm(`确认删除已选中的数据项?`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    state.delLoading = true
    inventoryApi.delSkuRelation(row.id).then(res => {
      state.delLoading = false
      searchPartList();
      ElMessage.success("操作成功");
      return
    }).catch(e => {
      state.delLoading = false
    })
  }).catch(() => {
    ElMessage.info('已取消删除');
  });


}

function searchPartList() {
  let obj = {
    sku: currentSku.value,
    searchPartKeyword: searchPartKeyword.value,
    partFlag: partFlag.value
  }
  openPartList(obj)

}

function openPartList(obj) {
  drawer.value = true
  obj['partFlag'] = obj.partFlag ? 1 : 0;
  inventoryApi.getPartBySku(obj).then(res => {
    currentSku.value = obj.sku
    partFlag.value = obj.partFlag
    partTableData.value = res.data.skuPartRelations
    similarSkuTableData.value = res.data.similarSkuRelationVOS
  })
}

function handleTnwPreSaleClose() {
  tnwPresaleVisible.value = false
}

function handleTnwStockPriorityClose() {
  tnwStockPriorityVisible.value = false
}

function handleFreezeDialogClose(done) {
  freezeDialogVisible.value = false
  done && done()
}

function openFreezeDialog(row) {
  if (row.isTotal) {
    return
  }
  freezeForm.value = {
    materialSku: row.sku,
    inventoryId: row.inventoryId,
    freezeQty: row.freezeQty ?? 0,
    currentFreezeQty: row.freezeQty ?? 0,
    name: row.name,
    warehouseCode: row.warehouseCode
  }
  freezeDialogVisible.value = true
}

function submitFreezeInventory() {
  if (freezeForm.value.freezeQty === null || freezeForm.value.freezeQty === undefined || freezeForm.value.freezeQty === '') {
    ElMessage.error("请输入冻结库存数量");
    return
  }
  if (!isInt(freezeForm.value.freezeQty) || freezeForm.value.freezeQty < 0) {
    ElMessage.error("冻结库存数量必须为非负整数");
    return
  }
  if (!freezeForm.value.inventoryId) {
    ElMessage.error("库存ID缺失，无法设置冻结");
    return
  }
  state.freezeLoading = true
  handleFreezeInventory({
    inventoryId: freezeForm.value.inventoryId,
    freezeQty: freezeForm.value.freezeQty
  }).then(() => {
    ElMessage.success("设置成功");
    freezeDialogVisible.value = false
    handleQuery();
  }).finally(() => {
    state.freezeLoading = false
  })
}

function changeStockPriority(row, details) {
  currentRow.value = row
  currentDetails.value = details
  if (row.tnwStockPriority) {
    handleAgePriorityClick(currentDetails.value, currentRow.value, "tnwStockPriority", ['tnwPriorityCount']);
  } else {
    tnwStockPriorityVisible.value = true
  }
}

function submitPlatformExclusive() {
  if (!tnwExclusive.value) {
    ElMessage.error("请选择需要独家的平台");
    return
  }
  let matertialIds = []
  for (let i = 0; i < state.selection.length; i++) {
    matertialIds.push(state.selection[i]['id'])
  }
  let obj = {
    materialList: matertialIds,
    tnwExclusive: tnwExclusive.value
  }
  materialApi.platformExclusive(obj).then(res => {
    platformExclusiveVisible.value = false
    if (res.code == 201) {
      handleQuery()
      ElMessage.success("操作成功 ！");
    } else {
      ElMessage.success("操作失败 ！");
    }
  })

}

function changePreSale(row, details) {
  currentRow.value = row
  currentDetails.value = details
  if (row.tnwPresale) {
    handleAgePriorityClick(currentDetails.value, currentRow.value, "tnwPresale", ['tnwPresaleCount', 'tnwPresaleDate']);
  } else {
    tnwPresaleVisible.value = true
  }
}

function submitTnwStockPriority() {
  if (!currentRow.value['tnwPriorityCount'] || currentRow.value['tnwPriorityCount'] < 1) {
    ElMessage.error("请输入优先售卖的库存数量");
    return
  }
  if (!isInt(currentRow.value['tnwPriorityCount'])) {
    ElMessage.error("优先售卖库存必须为整数");
    return
  }
  handleAgePriorityClick(currentDetails.value, currentRow.value, "tnwStockPriority", ['tnwPriorityCount']);
}

function submitTnwPreSale() {
  if (!currentRow.value['tnwPresaleCount'] || currentRow.value['tnwPresaleCount'] < 1) {
    ElMessage.error("请输入预售的库存数量");
    return
  }
  if (!isInt(currentRow.value['tnwPresaleCount'])) {
    ElMessage.error("预售库存数量必须为整数");
    return
  }
  if (!currentRow.value['tnwPresaleDate']) {
    ElMessage.error("请选择预售日期");
    return
  }
  handleAgePriorityClick(currentDetails.value, currentRow.value, "tnwPresale", ['tnwPresaleCount', 'tnwPresaleDate']);
}

function sysncCartonSpec(rows) {
  let cartonSpecs = {};
  for (let i = 0; i < rows.length; i++) {
    let o = rows[i];
    let specs = cartonSpecs[o.sku] ? cartonSpecs[o.sku] : new Set();
    cartonSpecs[o.sku] = specs;
    specs.add(o.warehouseType);
  }
  for (let key in cartonSpecs) {
    cartonSpecs[key] = [...cartonSpecs[key]];

  }
  materialApi.syncCartonSpec(JSON.stringify(cartonSpecs)).then(res => {
    ElMessage.success("同步成功");
  })
}

function syncsyncCartonSpecLoading() {
  if (!state.selection || state.selection.length < 1) {
    ElMessage.error("请先选择要同步的SKU");
    return
  }
  let details = [];
  for (let i = 0; i < state.selection.length; i++) {
    details.push(...state.selection[i].details)
  }
  sysncCartonSpec(details)
}

function syncWarehouseStock() {
  if (!state.selection || state.selection.length < 1) {
    ElMessage.error("请先选择要同步的SKU");
    return
  }
  let skuList = [];
  for (let i = 0; i < state.selection.length; i++) {
    skuList.push(state.selection[i].sku)
  }
  state.syncStockLoading = true;
  materialApi.sysncWarehouseStock(skuList).then(res => {
    var data = res.data;
    if (data.success) {
      ElMessage.success("同步成功");
    } else {
      ElMessage.error(data.msg)
    }
    state.syncStockLoading = false;
    handleQuery();
  }).catch(e => {
    state.syncStockLoading = false;
  })


}

const getProductTotal = (details, field) => {
  return details.reduce((sum, item) => {
    const value = typeof item[field] === 'string' ?
        parseInt(item[field]) || 0 :
        (typeof item[field] === 'number' ? item[field] : 0)
    return sum + value
  }, 0)
}


const {
  single,
  queryParams,
  formData,
  rules,
  dialog,
  tnwStockPriorityVisible,
  freezeDialogVisible,
  freezeForm,
  currentRow,
  uploadType,
  platformList,
  currentDetails,
  tnwPresaleVisible,
  platformExclusiveVisible,
  tnwExclusive,
  warehouseDailog,
  searchPartKeyword,
  currentSku,
  partTableData,
  similarSkuTableData,
  partFlag,
  feeDialog,
  formFeeData,
  feeTable
} = toRefs(state);


//切换仓库
function warehouseChange(val) {
  handleQuery();
}


const router = useRouter();
const outboundListDialogRef = ref();

function showOutboundList(product, warehouse) {
  const materialSku = warehouse?.materialSku || warehouse?.sku || product?.sku
  const warehouseCode = warehouse?.warehouseCode
  if (!materialSku || !warehouseCode) {
    ElMessage.warning('缺少仓库SKU或仓库编码')
    return
  }
  outboundListDialogRef.value?.openDialog(materialSku, warehouseCode, warehouse.name)
}

function jumpToPendingShip(orderItemId) {
  if (!orderItemId) return
  router.push({
    path: '/amazon/sale/order/list',
    query: {
      title: '订单列表',
      path: '/amazon/sale/order/list',
      closable: true,
      scrolltop: 0,
      pendingOrderItemId: orderItemId,
    }
  })
}

function handleAddFee() {
  router.push({
    path: '/logi/feecalc',
    query: {
      title: '运费试算',
      path: '/logi/feecalc',
    },
  });
}

function cancelFee() {
  feeDialog.value.visible = false;
  state.formFeeData = {};
  state.feeTable = [];
}

function loadAllMarket() {
  marketApi.getMarketAll().then((res) => {
    state.marketList = res.data;
  });
}

function warehouseSwitch() {
  state.skuList = [];
  state.formFeeData = {
    warehouseId: state.formFeeData.warehouseId,
    postCode: state.formFeeData.postCode,
    cityName: state.formFeeData.cityName,
    state: state.formFeeData.state,
    country: state.formFeeData.country,
  }
  remoteRequestMaterial(null);
}

function remoteRequestMaterial(val) {
  let obj = {
    currentpage: 1,
    order: 'desc',
    pagesize: 10,
    sort: 'opttime',
    warehouseid: state.formFeeData.warehouseId,
  }
  if (val) {
    obj.search = val;
  }
  inventoryList(obj).then(res => {
    state.skuList = res.data.records
  })
}

function remoteMethod(row) {
  remoteRequestMaterial(row)
}

function selectMaterial(skuId) {
  if (!skuId) {
    state.formFeeData = {
      width: null,
      length: null,
      height: null,
      grossWeight: null,
    }
  }
  let len = state.skuList.length;
  for (let i = 0; i < len; i++) {
    if (skuId == state.skuList[i].id) {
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

function calcForm() {
  dataFeeFormRef.value.validate(isValid => {
    if (isValid) {
      state.calcLoading = true;
      logiApi.calcLogiFee(state.formFeeData).then(res => {
        state.feeTable = res.data
        state.calcLoading = false;
      }).catch(() => {
        state.calcLoading = false;
      })
    }
  })
}


/**
 * 导出库存
 */

function exportInventory() {
  let skuList = [];
  for (let i = 0; i < state.selection.length; i++) {
    skuList.push(state.selection[i].sku)
  }
  state.queryParams.skuList = skuList
  state.downloadLoading = true
  inventoryInfoExport(state.queryParams).then(res => {
    state.queryParams.skuList = []
    state.downloadLoading = false
    let time = new Date().getTime();
    downloadFile.downloadError(res.data, "inventory_info_" + time + ".xlsx")
  }).catch(e => {
    state.downloadLoading = false
  })
}

/**
 * 查询
 */
function handleQuery() {
  state.queryParams.searchSession = new Date();
}

function warehouseList() {
  warehouseAPI.getSelfWarehouseList().then(res => {
    state.warehouseList = res.data
  })
}

function handleClose() {
  state.warehouseDailog.visible = false;
}

function handleBound(row) {
  state.warehouseDailog.visible = true;
  state.handlerid = row.id;
}

function unboundAddress(addressid, warehouseid) {
  warehouseAddressApi.unboundWarehouseAddress(addressid, {"warehouseids": warehouseid}).then(res => {
    ElMessage.success('解绑成功');
    handleQuery();
  })
}

function dataChange(ids) {
  state.warehouseDailog.visible = false;
  var myids = "";
  ids.forEach(item => {
    if (myids == "") {
      myids = item;
    } else {
      myids = myids + "," + item;
    }
  })
  warehouseAddressApi.bindWarehouseAddress(state.handlerid, {"warehouseids": myids}).then(res => {
    ElMessage.success('绑定成功');
    handleQuery();
  })
}

function loadtableData(params, callback) {
  //请求库存数据
  params.type = "pur"
  inventoryList(params).then(callback);
}

/**
 * 重置查询
 */
function resetQuery() {
  queryFormRef.value.resetFields();
  // 重置查询参数
  Object.assign(state.queryParams, {
    status: 1,
    name: '',
    skuQueryType: '1',
    search: '',
    warehouseid: null,
    searchSession: new Date().getTime() // 确保触发表格刷新
  });
}


function handleSelectionChange(selection) {
  state.ids = selection.map((item) => item.id);
  state.single = selection.length === 0;
  state.selection = selection
}

/**
 * 取消/关闭弹窗
 **/
function cancel() {
  dialog.value.visible = false;
  formData.value.id = undefined;
  dataFormRef.value.resetFields();
  dataFormRef.value.clearValidate();
}

// 处理高库龄优先点击
function handleAgePriorityClick(details, warehouseRow, typeStr, args) {
  // 如果是总计行，不处理
  if (warehouseRow.isTotal) {
    return;
  }


  // 立即更新UI状态 - 如果当前已经是true，则设置为false（取消），否则设置为true
  // const newAgePriority = !warehouseRow.agePriority;
  // details.forEach(detail => {
  // 	detail.agePriority = detail.inventoryId === warehouseRow.inventoryId ? newAgePriority : false;
  // });

  // 构建agePriorityList
  const agePriorityList = [];

  details.map(detail => {
    let obj = {
      updateType: typeStr,
      inventoryId: detail.inventoryId,
    }
    if (detail.inventoryId === warehouseRow.inventoryId) {
      detail[typeStr] = !detail[typeStr]
      if (args) {
        args.forEach(arg => obj[arg] = detail[arg])
      }
    } else {
      detail[typeStr] = false
      if (args) {
        args.forEach(arg => {
          detail[arg] = null;
          obj[arg] = null
        })
      }
    }
    obj[typeStr] = detail[typeStr]
    agePriorityList.push(obj)
  });


  // 调用API
  handleAgePriority({agePriorityList}).then(res => {
    tnwStockPriorityVisible.value = false
    tnwPresaleVisible.value = false
    if (!(res.code === '200' || res.code === '201')) {
      ElMessage.error(res.data.msg || "设置失败");
    }
  }).catch(e => {
    ElMessage.error("设置失败");
  });
}


function platformExclusive() {
  platformExclusiveVisible.value = true
}


function downloadSimilarSku() {
  let skuList = [];
  for (let i = 0; i < state.selection.length; i++) {
    skuList.push(state.selection[i].sku)
  }
  state.queryParams.skuList = skuList
  exportSimilarSku(state.queryParams).then(res => {
    state.queryParams.skuList = []
    let time = new Date().getTime();
    downloadFile.downloadError(res.data, "similarSKU_info_" + time + ".xlsx")
  })


}


// 打开导入弹窗
function openUpload(tp) {
  let title;
  let template;
  if (tp === 'agePriority') {
    title = '导入设置高库龄优先'
    template = 'age_priority_tem'
  } else if (tp === 'freezeQty') {
    title = '导入冻结库存';
    template = 'freeze_qty_tem';
  } else {
    title = '导入相似SKU'
    template = 'similar_sku_relation_tmp'
  }
  uploadType.value = tp
  uploadDialogRef.value.show({
    action: "/erp/api/v1/variant/sku/dowloadMskuTemp",
    template: template,
    title: title
  });
}

// 处理导入
function handleUpload(formData) {
  state.uploadLoading = true;
  if (uploadType.value === 'agePriority') {
    uploadAgePriority(formData)
  } else if (uploadType.value === 'freezeQty') {
    uploadFreezeInventory(formData)
  } else {
    uploadSimilarSku(formData)
  }
}

function uploadSimilarSku(formData) {
  importSimilarSku(formData).then(res => {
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

function uploadAgePriority(formData) {
  importAgePriority(formData).then(res => {
    if ("error" === res.headers?.flag) {
      ElMessage.error("上传有误,详情请看Excel附件 ！");
      downloadFile.downloadError(res.data, "设置高库龄优先异常结果.xlsx");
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

function uploadFreezeInventory(formData) {
  importFreezeInventory(formData).then(res => {
    if ("error" === res.headers?.flag) {
      ElMessage.error("上传有误,详情请看Excel附件 ！");
      downloadFile.downloadError(res.data, "设置冻结库存异常结果.xlsx");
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

onMounted(() => {
  handleQuery();
  warehouseList();
  selectPlatformList().then(res => {
    platformList.value = res.data
  })
  loadAllMarket();
  getLineList();

});

function getLineList() {
  // lineAp.selectListPage( {pagesize: 300}).then(res=>{
  //     state.lineList = res.data.records
  // })

  saleCalendarApi.getProductLineList().then(res => {
    state.lineList = res.data
  })
}

</script>
<style scoped="scoped">
.main-sty {
  margin: 5px;
}

.nested-table {
  padding: 5px;
}

::v-deep(.el-drawer__header) {
  margin: 0;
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

:deep(.el-form-item) {
  min-width: 150px !important;
}

:deep(.el-table__expanded-cell) {
  padding: 20px 50px !important;
}

:deep(.el-table__expand-icon) {
  margin-right: 10px;
}

.el-form--inline .el-form-item {
  margin-right: 8px;
}

/* 高库龄优先标识样式 */
.age-priority-cell {
  display: flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.age-priority-cell:hover {
  background-color: #f5f7fa;
}

.age-priority-active {
  background-color: #e6f7ff;
  color: #1890ff;
  font-weight: 500;
}

.star-icon {
  font-size: 14px;
  color: #faad14;
}

.star-icon-empty {
  font-size: 14px;
  color: #d9d9d9;
}

.wait-out-link {
  color: #409eff;
  cursor: pointer;
}

.wait-out-link:hover {
  text-decoration: underline;
}

.age-priority-cell:hover .star-icon-empty {
  color: #faad14;
}

.age-priority-total {
  cursor: default;
  background-color: #fafafa;
  color: #999;
}

.age-priority-total:hover {
  background-color: #fafafa;
}

.search-wrapper {
  display: inline-flex;
  align-items: stretch;
  border-radius: 4px;
  overflow: hidden;
}

.search-select,
.search-input {
  border: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}

.search-select {
  width: 110px;
}

.search-input {
  flex: 1;
}

.search-input:deep(.el-input-group__append) {
  padding: 0 6px;
}

/* “是否配件”查询项：下拉框与搜索/重置按钮必须同一行，避免被折行错位 */
.part-flag-item :deep(.el-form-item__content) {
  flex-wrap: nowrap;
}
</style>
