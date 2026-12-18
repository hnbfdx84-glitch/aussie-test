<template>
  <div class="el-white-bg plan-detail-page" v-loading="loading">
    <!-- 顶部操作栏 -->
    <div class="detail-header">
      <div class="header-left">
        <el-button :icon="ArrowLeft" size="small" @click="goBack">返回</el-button>
        <span class="plan-no">制作PI合同 {{ planDetail.planNo || '' }}</span>
        <el-tag v-if="planDetail.planStatus !== undefined && planDetail.planStatus !== null" :type="statusTagType(planDetail.planStatus)">
          {{ statusMap[planDetail.planStatus] }}
        </el-tag>
      </div>
      <div class="header-actions">
        <el-button type="primary" :icon="Download" :loading="downloading" :disabled="!planDetail.id" @click="downloadPlan">
          下载订单信息
        </el-button>
      </div>
    </div>

    <!-- 规划信息 -->
    <el-card class="form-section-card" shadow="never">
      <template #header>
        <div class="section-header">
          <el-icon><Document/></el-icon>
          <span>规划信息</span>
        </div>
      </template>
      <el-descriptions :column="3" border>
        <el-descriptions-item label="订单号">{{ planDetail.planNo || '-' }}</el-descriptions-item>
        <el-descriptions-item label="产品线">{{ planDetail.lineName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag v-if="planDetail.planStatus !== undefined && planDetail.planStatus !== null" :type="statusTagType(planDetail.planStatus)">
            {{ statusMap[planDetail.planStatus] }}
          </el-tag>
          <span v-else>-</span>
        </el-descriptions-item>
        <el-descriptions-item label="币种">{{ planDetail.currency || '-' }}</el-descriptions-item>
        <el-descriptions-item label="货柜类型">{{ containerText }}</el-descriptions-item>
        <el-descriptions-item label="总货柜数量">{{ planDetail.totalContainer ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="出货日期">{{ planDetail.shipmentDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="ETA 到港时间">{{ planDetail.etaDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="采购">{{ planDetail.purchaseName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="采购助理">{{ planDetail.followOrderName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="运营专员">{{ planDetail.operateNameStr || '-' }}</el-descriptions-item>
        <el-descriptions-item label="审核时间">{{ planDetail.auditTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="3">{{ planDetail.remark || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <!-- SKU 明细 -->
    <el-card class="form-section-card" shadow="never">
      <template #header>
        <div class="section-header">
          <el-icon><Goods/></el-icon>
          <span>SKU 明细</span>
          <span class="sku-count-tip">共 {{ skuList.length }} 条</span>
        </div>
      </template>
      <el-table :data="skuList" :border="true" show-summary :summary-method="getSummaries" empty-text="暂无SKU明细">
        <el-table-column label="组合SKU">
          <template #default="{ row }">{{ row.mainSku  }}</template>
        </el-table-column>
        <el-table-column label="组合SKU数量">
          <template #default="{ row }">{{ row.mainSkuCount  }}</template>
        </el-table-column>
        <el-table-column label="SKU">
          <template #default="{ row }">{{ row.sku }}</template>
        </el-table-column>
        <el-table-column label="采购价" prop="fobPrice"/>
        <el-table-column label="关联数量">
          <template #default="{ row }">{{ row.mainSkuCount && row.skuCount ? row.skuCount/row.mainSkuCount : '-' }}</template>
        </el-table-column>
        <el-table-column label="仓库SKU数量" prop="skuCount"/>
      </el-table>
    </el-card>

    <el-card class="form-section-card" shadow="never">
      <template #header>
        <div class="section-header">
          <el-icon><Coin/></el-icon>
          <span>附加费用</span>
          <el-tag v-if="piGenerated" class="fee-status" type="success">已生成，不能再改</el-tag>
        </div>
      </template>
      <FeeEditor :fees="feeList" :disabled="!canGeneratePi"/>
      <div class="fee-tip">未勾选的事项不进入合同。勾选后请填写大于 0 的金额，生成后不能再改。</div>
      <div class="fee-total">
        <span>附加费用合计</span>
        <b>{{ feeTotalText }}</b>
      </div>
    </el-card>

    <el-card class="form-section-card" shadow="never">
      <template #header>
        <div class="section-header">
          <el-icon><Tickets/></el-icon>
          <span>批次与订金</span>
        </div>
      </template>
      <el-empty v-if="!canGeneratePi && !batchList.length" description="生成 PI 时填写批次号，保存后回写到这里"/>
      <template v-else>
        <el-table :data="batchList" :border="true" empty-text="请增加批次号">
          <el-table-column label="批次号" min-width="220">
            <template #default="{ row }">
              <el-input v-if="canGeneratePi" v-model="row.batchNo" clearable placeholder="请输入批次号" @change="shareDeposit"/>
              <span v-else>{{ row.batchNo || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="订单号" min-width="220">
            <template #default="{ row }">
              <el-input v-if="canGeneratePi" v-model="row.orderNo" clearable placeholder="请输入批次号" />
              <span v-else>{{ row.orderNo || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="分摊订金" min-width="160">
            <template #default="{ row }">{{ formatDeposit(row.deposit) }}</template>
          </el-table-column>
          <el-table-column v-if="!canGeneratePi" label="使用状态">
            <template #default="{ row }">{{ row.usedShipmentId ? '已用于出货' : '未使用' }}</template>
          </el-table-column>
          <el-table-column v-if="canGeneratePi" label="操作" width="90">
            <template #default="{ $index }">
              <el-button link type="danger" @click="removeBatch($index)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-button v-if="canGeneratePi" class="batch-add" @click="addBatch">增加批次</el-button>
        <div v-if="canGeneratePi" class="fee-tip">填写批次号后，按订金金额平均分摊。不能整除时，差额放在最后一个批次。</div>
      </template>
    </el-card>

    <el-card class="form-section-card" shadow="never">
      <template #header>
        <div class="section-header">
          <el-icon><OfficeBuilding/></el-icon>
          <span>卖方信息</span>
        </div>
      </template>
      <el-form class="buyer-form seller-form" label-position="right" label-width="100px" :disabled="!canGeneratePi">
        <el-row :gutter="24">
          <el-col :span="5">
            <el-form-item label="供应商" required>
                <el-input v-model="supplier.supplierNameEn" disabled  />
            </el-form-item>
          </el-col>

          <el-col :span="5">
            <el-form-item label="订金比例" required>
              <div class="deposit-field">
                <el-switch
                    v-model="supplier.needDepositFlag"
                    :active-value="1"
                    :inactive-value="0"
                    active-text="是"
                    inactive-text="否"
                    disabled
                />
                <el-input
                    v-if="Number(supplier.needDepositFlag) === 1"
                    v-model="supplier.depositRatio"
                    placeholder="比例(%)"
                    disabled
                    class="deposit-input"
                    style="width: 110px"
                    @change="onRatioChange"
                />
              </div>
            </el-form-item>
          </el-col>

          <el-col :span="5">
            <el-form-item :label="'订金金额' + currencySuffix" required>
              <el-input v-model="sellerForm.deposit" disabled placeholder="请输入订金金额"  @change="onDepositChange"/>
            </el-form-item>
          </el-col>

          <el-col :span="5">
            <el-form-item :label="'合同尾款' + currencySuffix" required>
              <el-input v-model="sellerForm.balance" disabled placeholder="请输入合同尾款" @change="onBalanceChange"/>
            </el-form-item>
          </el-col>

          <el-col :span="4">
            <el-form-item label="Invoice No">
              <el-input v-model="sellerForm.invoiceNo" clearable placeholder="空则取 Task No."/>
            </el-form-item>
          </el-col>


        </el-row>



        <div class="payment-groups">
          <div class="payment-groups-title">工厂端收款账号</div>
          <el-radio-group v-model="selectedAccountGroup" :disabled="!canGeneratePi" class="payment-radio-group">
            <div
              v-for="group in paymentGroups"
              :key="group.index"
              class="payment-group-card"
              :class="{ active: selectedAccountGroup === group.index, empty: !group.hasData }"
              @click="canGeneratePi && group.hasData && (selectedAccountGroup = group.index)"
            >
              <div class="payment-group-header">
                <el-radio :label="group.index" :disabled="!group.hasData">
                  收款信息{{ group.index === 1 ? '一' : '二' }}
                  <span v-if="group.currency" class="payment-currency">{{ group.currency }}</span>
                </el-radio>
              </div>
              <el-descriptions :column="3" border size="small" class="payment-desc">
                <el-descriptions-item label="收款人">{{ group.receiver || '-' }}</el-descriptions-item>
                <el-descriptions-item label="收款人地址">{{ group.receiverAddress || '-' }}</el-descriptions-item>
                <el-descriptions-item label="币种">{{ group.currency || '-' }}</el-descriptions-item>
                <el-descriptions-item label="收款账号">{{ group.receivePaymentNumber || '-' }}</el-descriptions-item>
                <el-descriptions-item label="银行名称">{{ group.bankName || '-' }}</el-descriptions-item>
                <el-descriptions-item label="SWIFT代码">{{ group.swiftCode || '-' }}</el-descriptions-item>
                <el-descriptions-item label="银行地址" :span="3">{{ group.bankAddress || '-' }}</el-descriptions-item>
              </el-descriptions>
            </div>
          </el-radio-group>
        </div>

        <div class="contract-terms">
          <div class="contract-terms-title">合同条款</div>
          <div v-if="contractTermsList.length" class="contract-terms-list">
            <div v-for="(item, index) in contractTermsList" :key="index" class="contract-terms-item">
              <span class="contract-terms-index">{{ index + 1 }}</span>
              <span class="contract-terms-content">{{ item }}</span>
            </div>
          </div>
          <el-empty v-else description="暂无合同条款" :image-size="60"/>
        </div>
      </el-form>
    </el-card>

    <el-card class="form-section-card" shadow="never">
      <template #header>
        <div class="section-header">
          <el-icon><User/></el-icon>
          <span>买方信息</span>
        </div>
      </template>
      <el-form class="buyer-form" label-position="right" label-width="70px" :disabled="!canGeneratePi">
        <el-row :gutter="16">
          <el-col :span="5">
            <el-form-item label="买方" required>
              <el-select v-model="buyerParty.buyerId" filterable clearable placeholder="请选择买方" style="width: 100%" @change="onBuyerChange">
                <el-option v-for="item in buyerOptions" :key="item.id" :label="item.companyName" :value="item.id"/>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="地址" required>
              <el-input v-model="buyerParty.address" disabled clearable placeholder="请输入地址" style="width: 100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="联系人" required>
              <el-input v-model="planDetail.purchaseName" disabled clearable placeholder="请输入联系人" style="width: 100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="电话">
              <el-input v-model="planDetail.purchasePhone" disabled clearable placeholder="请输入电话" style="width: 100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="邮箱" required>
              <el-input v-model="planDetail.purchaseEmail" disabled clearable placeholder="请输入邮箱" style="width: 100%"/>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <div v-if="canGeneratePi" class="detail-footer">
      <el-button type="primary" :loading="piSubmitting" @click="generatePiContract">
        生成PI合同
      </el-button>
    </div>
  </div>
</template>

<script setup>
import {computed, onMounted, reactive, ref, watch} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {ElMessage} from 'element-plus'
import {ArrowLeft, Coin, Document, Download, Goods, OfficeBuilding, Tickets, User} from '@element-plus/icons-vue'
import planOrderApi from '@/api/erp/purchase/plan/planOrderApi.js'
import buyerApi from '@/api/erp/purchase/contract/buyerApi.js'
import contractOrderApi from '@/api/erp/purchase/contract/contractOrderApi.js'
import customerApi from '@/api/erp/material/customerApi.js'
import {listDictsByCode} from '@/api/sys/admin/dict'
import FeeEditor from '@/views/erp/purchaseShip/components/FeeEditor.vue'
import {openPurchaseShip} from '@/utils/purchaseShipNav.js'
import {emptyFees, feeAmount, feesToFlat, normalizeFees, planStatusMap, planStatusTag, resolvePlanExtra, savePlanExtra} from '../planExtra.js'

const route = useRoute()
const router = useRouter()
const planId = route.query.id
const planNo = route.query.planNo

const loading = ref(false)
const downloading = ref(false)
const piSubmitting = ref(false)
const piGenerated = ref(false)
const planDetail = ref({})
const batchList = ref([])
const feeList = ref(emptyFees())
const supplier = ref({})
const containerOptions = ref([])
const sellerOptions = ref([])
const buyerOptions = ref([])
const accountOptions = ref([])
const selectedAccountGroup = ref(1)
const sellerForm = reactive({
  sellerId: '',
  invoiceNo: '',
  accountKey: '',
  ratio: '30',
  deposit: '',
  balance: '',
})
const buyerParty = reactive({
  buyerId: '',
  address: '',
  contact: '',
  phone: '',
  email: '',
})
const skuList = computed(() => planDetail.value.purchasePlanSkuList || [])
const canGeneratePi = computed(() => planDetail.value.planStatus === 1 && !piGenerated.value)
const currencySuffix = computed(() => {
  const currency = planDetail.value.currency || ''
  return currency ? ' (' + currency + ')' : ''
})
const goodsAmount = computed(() => {
  return skuList.value.reduce((sum, item) => {
    const price = Number(item.fobPrice)
    const qty = Number(item.skuCount)
    if (!Number.isFinite(price) || !Number.isFinite(qty)) return sum
    return sum + price * qty
  }, 0)
})
const contractTotal = computed(() => roundMoney(goodsAmount.value + feeAmount(feeList.value)))
const feeTotalText = computed(() => {
  const currency = planDetail.value.currency || ''
  const amount = feeAmount(feeList.value).toFixed(2)
  return currency ? currency + ' ' + amount : amount
})
const containerText = computed(() => {
  const value = planDetail.value.container
  if (value === undefined || value === null || value === '') return '-'
  const found = containerOptions.value.find(item => String(item.value) === String(value) || item.name === value)
  return found ? found.name : value
})

const paymentGroups = computed(() => {
  const row = supplier.value || {}
  return [1, 2].map(index => {
    const group = {
      index,
      receiver: row['receiver' + index] || '',
      receiverAddress: row['receiverAddress' + index] || '',
      currency: row['currency' + index] || '',
      receivePaymentNumber: row['receivePaymentNumber' + index] || '',
      bankName: row['bankName' + index] || '',
      bankAddress: row['bankAddress' + index] || '',
      swiftCode: row['swiftCode' + index] || '',
    }
    group.hasData = !!(group.bankName || group.receivePaymentNumber || group.receiver)
    return group
  })
})

const selectedPayment = computed(() => {
  return paymentGroups.value.find(item => item.index === selectedAccountGroup.value) || paymentGroups.value[0]
})

const contractTermsList = computed(() => {
  const terms = (supplier.value && supplier.value.contractTerms) || []
  if (!Array.isArray(terms)) return []
  return terms
    .map(item => (typeof item === 'string' ? item : (item && (item.content || item.termContent || item.name))) || '')
    .map(item => String(item).trim())
    .filter(Boolean)
})

const statusMap = planStatusMap

function statusTagType(status){
  return planStatusTag(status)
}

function roundMoney(value){
  return Math.round((Number(value) || 0) * 100) / 100
}

function formatAmount(value){
  return roundMoney(value).toFixed(2).replace(/\.?0+$/, '')
}

function fillSeller(seller){
  sellerForm.sellerId = seller && (seller.sellerId || seller.buyerId) ? (seller.sellerId || seller.buyerId) : ''
  sellerForm.invoiceNo = seller && seller.invoiceNo ? seller.invoiceNo : ''
  sellerForm.accountKey = seller && seller.accountKey ? seller.accountKey : ''
  sellerForm.ratio = seller && (seller.ratio === 0 || seller.ratio) ? String(seller.ratio) : '30'
  sellerForm.deposit = seller && (seller.deposit === 0 || seller.deposit) ? String(seller.deposit) : ''
  sellerForm.balance = seller && (seller.balance === 0 || seller.balance) ? String(seller.balance) : ''
  if (seller && (seller.accountGroup === 1 || seller.accountGroup === 2)) {
    selectedAccountGroup.value = seller.accountGroup
  } else if (seller && seller.accountKey) {
    const match = String(seller.accountKey).match(/-([12])$/)
    selectedAccountGroup.value = match ? Number(match[1]) : 1
  } else {
    selectedAccountGroup.value = 1
  }
}

function fillBuyerParty(party){
  buyerParty.buyerId = party && party.buyerId ? party.buyerId : ''
  buyerParty.address = party && party.address ? party.address : ''
  buyerParty.contact = party && party.contact ? party.contact : ''
  buyerParty.phone = party && party.phone ? party.phone : ''
  buyerParty.email = party && party.email ? party.email : ''
}

function onBuyerChange(buyerId){
  const buyer = buyerOptions.value.find(item => String(item.id) === String(buyerId))
  if (!buyer) {
    buyerParty.address = ''
    buyerParty.contact = ''
    buyerParty.phone = ''
    buyerParty.email = ''
    return
  }
  buyerParty.address = buyer.companyAddr || ''
  buyerParty.contact = buyer.contact || buyer.contactName || buyer.linkman || ''
  buyerParty.phone = buyer.phone || buyer.tel || buyer.mobile || buyer.contactPhone || ''
  buyerParty.email = buyer.email || buyer.mail || ''
}

function resolveDepositRatio(){
  if (Number(supplier.value.needDepositFlag) !== 1) {
    return 0
  }
  const ratio = Number(supplier.value.depositRatio ?? sellerForm.ratio)
  return Number.isFinite(ratio) ? ratio : 0
}

function onRatioChange(){
  const ratio = resolveDepositRatio()
  sellerForm.ratio = String(ratio)
  const deposit = roundMoney(contractTotal.value * ratio / 100)
  sellerForm.deposit = formatAmount(deposit)
  sellerForm.balance = formatAmount(roundMoney(contractTotal.value - deposit))
  shareDeposit()
}

function onDepositChange(){
  const deposit = Number(sellerForm.deposit)
  if (!Number.isFinite(deposit)) return
  sellerForm.deposit = formatAmount(deposit)
  sellerForm.balance = formatAmount(roundMoney(contractTotal.value - deposit))
  if (contractTotal.value > 0) {
    sellerForm.ratio = formatAmount(deposit / contractTotal.value * 100)
  }
  shareDeposit()
}

function onBalanceChange(){
  const balance = Number(sellerForm.balance)
  if (!Number.isFinite(balance)) return
  const deposit = roundMoney(contractTotal.value - balance)
  sellerForm.balance = formatAmount(balance)
  sellerForm.deposit = formatAmount(deposit)
  if (contractTotal.value > 0) {
    sellerForm.ratio = formatAmount(deposit / contractTotal.value * 100)
  }
  shareDeposit()
}

function filledBatches(){
  return batchList.value.filter(item => String(item.batchNo || '').trim())
}

function shareDeposit(){
  const filled = filledBatches()
  const deposit = Number(sellerForm.deposit)
  batchList.value.forEach(item => { item.deposit = '' })
  if (!filled.length || !Number.isFinite(deposit)) return
  const cents = Math.round(roundMoney(deposit) * 100)
  const base = Math.floor(cents / filled.length)
  const remain = cents - base * filled.length
  filled.forEach((item, index) => {
    item.deposit = (base + (index === filled.length - 1 ? remain : 0)) / 100
  })
}

function addBatch(){
  batchList.value.push({batchNo: '', orderNo: '', deposit: '', usedShipmentId: ''})
}

function removeBatch(index){
  batchList.value.splice(index, 1)
  shareDeposit()
}

function accountLabel(supplier, index){
  const currency = supplier['currency' + index]
  const bank = supplier['bankName' + index]
  const account = supplier['receivePaymentNumber' + index]
  if (!bank && !account) return ''
  return [currency, bank, supplier.supplierCode, supplier.supplierNameCn].filter(Boolean).join(' · ')
}

function loadBuyerOptions(country){
  buyerApi.list({currentpage: 1, pagesize: 500, search: '',country}).then(page => {
    const records = (page && page.records) || []
    const enabled = records.filter(item => item.enableFlag === 1 || item.enableFlag === true)
    sellerOptions.value = enabled
    buyerOptions.value = enabled
  }).catch(() => {
    sellerOptions.value = []
    buyerOptions.value = []
  })
}

function loadAccountOptions(lineId,country){
  const productLineId = lineId || planDetail.value.productLineId
  if (!productLineId) {
    supplier.value = {}
    accountOptions.value = []
    return
  }
  customerApi.listSupplier({currentpage: 1, pagesize: 500, lineIdList: [productLineId]}).then(res => {
    const records = (res && res.data && res.data.records) || []
    supplier.value = records[0] || {}
    // 与供应商一致：needDepositFlag=否时订金比例按 0 处理
    if (Number(supplier.value.needDepositFlag) !== 1) {
      supplier.value.needDepositFlag = 0
      supplier.value.depositRatio = 0
      sellerForm.ratio = '0'
    } else {
      supplier.value.needDepositFlag = 1
      if (supplier.value.depositRatio === undefined || supplier.value.depositRatio === null || supplier.value.depositRatio === '') {
        supplier.value.depositRatio = sellerForm.ratio || 0
      }
      sellerForm.ratio = String(supplier.value.depositRatio)
    }
    if (!piGenerated.value) onRatioChange()
    if (!paymentGroups.value.some(item => item.index === selectedAccountGroup.value && item.hasData)) {
      const first = paymentGroups.value.find(item => item.hasData)
      selectedAccountGroup.value = first ? first.index : 1
    }
    syncAccountKey()
  }).catch(() => {
    supplier.value = {}
    accountOptions.value = []
  })
  loadBuyerOptions(country)
}

function syncAccountKey(){
  const group = selectedPayment.value
  if (!group || !group.hasData || !supplier.value || !supplier.value.id) {
    sellerForm.accountKey = ''
    return
  }
  sellerForm.accountKey = String(supplier.value.id) + '-' + group.index
}

watch(selectedAccountGroup, () => {
  syncAccountKey()
})

function sortAccountOptions(){
  const currency = planDetail.value.currency
  if (!currency || !accountOptions.value.length) return
  accountOptions.value = [...accountOptions.value].sort((a, b) => {
    const aMatch = a.currency === currency ? 0 : 1
    const bMatch = b.currency === currency ? 0 : 1
    return aMatch - bMatch
  })
}

function applyExtra(record){
  const extra = resolvePlanExtra(record.id || planId, record)
  batchList.value = extra.batches
  feeList.value = normalizeFees(extra.fees).map(item => ({...item}))
  piGenerated.value = extra.piGenerated
  fillSeller(extra.seller)
  fillBuyerParty(extra.buyerParty)
  sortAccountOptions()
  if (!extra.piGenerated) {
    if (!batchList.value.length) {
      batchList.value = [{batchNo: '', orderNo: '', deposit: '', usedShipmentId: ''}]
    }
    onRatioChange()
  }
  const remote = Array.isArray(record.purchasePlanSkuList) ? record.purchasePlanSkuList : []
  if (!remote.length && extra.skus && extra.skus.length) {
    record.purchasePlanSkuList = extra.skus.map(item => ({
      sku: item.mainSku || item.sku,
      mainSku: item.mainSku || item.sku,
      fobPrice: item.price,
      skuCount: item.qty,
    }))
  }
}

function formatDeposit(value){
  if (value === undefined || value === null || value === '') return '-'
  const currency = planDetail.value.currency || ''
  const amount = Number(value).toFixed(2)
  return currency ? currency + ' ' + amount : amount
}

watch([feeList, skuList], () => {
  if (!piGenerated.value) onRatioChange()
}, {deep: true})

onMounted(() => {
  loadBuyerOptions()
  listDictsByCode('CONTAINER_TYPE').then(res => {
    containerOptions.value = res.data || []
  }).catch(() => {})
  if (!planNo && !planId) {
    return
  }
  loading.value = true
  planOrderApi.list({
    currentpage: 1,
    pagesize: 50,
    planNo: planNo,
    productLineIdList: [],
    purchaserIds: []
  }).then(res => {
    let records = (res.data && res.data.records) || []
    console.log(records)
    planDetail.value = records.find(item => String(item.id) === String(planId)) || records[0] || {id: planId, planNo}
    applyExtra(planDetail.value)
    loadAccountOptions(planDetail.value.productLineId,planDetail.value.country)
  }).catch(() => {
    planDetail.value = {id: planId, planNo}
    applyExtra(planDetail.value)
  }).finally(() => {
    loading.value = false
  })
})

function goBack(){
  router.back()
}

function isBlank(value){
  return value === undefined || value === null || String(value).trim() === ''
}

function generatePiContract(){
  const row = planDetail.value
  if (!row || !row.id || isBlank(row.planNo)) {
    ElMessage.error('未找到规划单号，不能生成 PI 合同')
    return
  }

  const batches = filledBatches().map(item => ({
    batchNo: String(item.batchNo).trim(),
    deposit: Number(item.deposit) || 0,
    orderNo: String(item.orderNo).trim(),
    usedShipmentId: item.usedShipmentId || '',
  }))
  if (!batches.length) {
    ElMessage.error('批次号不能为空')
    return
  }
  if (new Set(batches.map(item => item.batchNo)).size !== batches.length) {
    ElMessage.error('批次号不能重复')
    return
  }
  if (isBlank(buyerParty.buyerId)) {
    ElMessage.error('请选择买方信息')
    return
  }

  const invalid = feeList.value.find(item => item.checked && !(Number(item.amount) > 0))
  if (invalid) {
    ElMessage.error('已勾选的「' + invalid.name + '」须填写大于 0 的金额')
    return
  }
  syncAccountKey()
  const payment = selectedPayment.value
  if (!payment || !payment.hasData) {
    ElMessage.error('请选择一组有效的工厂端收款账号')
    return
  }
  if (isBlank(sellerForm.deposit) || isBlank(sellerForm.balance)) {
    ElMessage.error('请完整填写订金金额和合同尾款')
    return
  }
  const ratio = resolveDepositRatio()
  const deposit = Number(sellerForm.deposit)
  const balance = Number(sellerForm.balance)
  if (!Number.isFinite(ratio) || ratio < 0 || ratio > 100) {
    ElMessage.error('订金比例必须在 0 到 100 之间')
    return
  }
  if (Number(supplier.value.needDepositFlag) === 1 && !(ratio > 0)) {
    ElMessage.error('供应商已开启订金，请先在供应商资料中维护订金比例')
    return
  }
  if (!Number.isFinite(deposit) || deposit < 0 || !Number.isFinite(balance) || balance < 0) {
    ElMessage.error('订金金额和合同尾款须为不小于 0 的数字')
    return
  }
  if (Math.abs(roundMoney(deposit + balance) - contractTotal.value) > 0.01) {
    ElMessage.error('订金金额与合同尾款之和必须等于合同总额')
    return
  }

  const buyer = buyerOptions.value.find(item => String(item.id) === String(buyerParty.buyerId))
  const fees = feeList.value.map(item => ({...item}))
  const feeFlat = feesToFlat(fees)
  const invoiceNo = isBlank(sellerForm.invoiceNo) ? String(row.planNo) : String(sellerForm.invoiceNo).trim()
  const accountLabelText = accountLabel(supplier.value, payment.index) || [
    payment.currency,
    payment.bankName,
    payment.receivePaymentNumber,
  ].filter(Boolean).join(' · ')
  const paymentPayload = {
    index: payment.index,
    receiver: payment.receiver,
    receiverAddress: payment.receiverAddress,
    currency: payment.currency,
    receivePaymentNumber: payment.receivePaymentNumber,
    bankName: payment.bankName,
    bankAddress: payment.bankAddress,
    swiftCode: payment.swiftCode,
  }
  const payload = {
    sourcePurchasePlanNo: row.planNo,
    invoiceNo,
    supplierId: supplier.value.id || null,
    depositRatio: ratio,
    deposit,
    balancePayment: balance,
    buyerId: buyerParty.buyerId,
    buyerName: buyer ? buyer.companyName : '',
    buyerAddr: buyerParty.address || (buyer && buyer.companyAddr) || '',
    buyerContact: row.purchaseName || '',
    buyerContactPhone: row.purchasePhone || '',
    buyerContactEmail: row.purchaseEmail || '',
    accountGroup: payment.index,
    payment: paymentPayload,
    feeList: fees,
    batchList: batches.map(item => ({
      batchNo: item.batchNo,
      orderNo: item.orderNo,
      deposit: item.deposit,
    })),
    contractTerms: contractTermsList.value.slice(),
    ...feeFlat,
  }

  piSubmitting.value = true
  contractOrderApi.createContractOrder(payload).then(res => {
    savePlanExtra(row.id, {
      fees,
      planNo: row.planNo,
      piGenerated: true,
      batches,
      seller: {
        sellerId: supplier.value.id || sellerForm.sellerId,
        invoiceNo,
        accountKey: sellerForm.accountKey,
        accountGroup: payment.index,
        accountLabel: accountLabelText,
        payment: paymentPayload,
        contractTerms: contractTermsList.value.slice(),
        ratio,
        deposit,
        balance,
        contractOrderNo: res && res.data && res.data.contractOrderNo,
      },
      buyerParty: {
        buyerId: buyerParty.buyerId,
        address: buyerParty.address,
        contact: row.purchaseName || '',
        phone: row.purchasePhone || '',
        email: row.purchaseEmail || '',
      },
    })
    feeList.value = normalizeFees(fees)
    piGenerated.value = true
    ElMessage.success('PI合同已生成')
    openPurchaseShip('contract')
  }).catch((err) => {
    // 拦截器通常会弹 msg；无 msg 的系统错误这里兜底提示
    const msg = (err && (err.msg || err.message)) || '生成PI合同失败，请稍后重试'
    if (!(err && err.msg)) {
      ElMessage.error(msg)
    }
  }).finally(() => {
    piSubmitting.value = false
  })
}

// 合计行：第一列显示 Total，数量列求和，其余列显示 -
function getSummaries(param){
  const {columns, data} = param
  const sums = []
  columns.forEach((column, index) => {
    if (index === 0) {
      sums[index] = 'Total'
      return
    }
    if (column.property === 'skuCount') {
      sums[index] = data.reduce((prev, item) => prev + (Number(item.skuCount) || 0), 0)
    } else {
      sums[index] = '-'
    }
  })
  return sums
}

// 下载订单信息（后端生成Excel，blob下载）
function downloadPlan(){
  downloading.value = true
  planOrderApi.exportPlanData({id: planDetail.value.id, planNo: planDetail.value.planNo}).finally(() => {
    downloading.value = false
  })
}
</script>

<style scoped>
.plan-detail-page{
  padding: 16px;
}
.detail-header{
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
.header-left,
.header-actions{
  display: flex;
  align-items: center;
  gap: 12px;
}
.plan-no{
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}
.form-section-card{
  margin-bottom: 16px;
}
.detail-footer{
  display: flex;
  justify-content: flex-end;
}
.section-header{
  display: flex;
  align-items: center;
  font-weight: 600;
  color: #303133;
}
.section-header .el-icon{
  margin-right: 8px;
  color: var(--el-color-primary);
}
.sku-count-tip{
  margin-left: 8px;
  font-size: 12px;
  font-weight: 400;
  color: #909399;
}
.fee-status{
  margin-left: 8px;
  font-weight: 400;
}
.batch-add{
  margin-top: 10px;
}
.fee-tip{
  margin-top: 12px;
  color: #909399;
  font-size: 13px;
}
.fee-total{
  display: flex;
  align-items: baseline;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
  color: #606266;
}
.fee-total b{
  color: var(--el-color-primary);
  font-size: 18px;
}
.buyer-form :deep(.el-form-item){
  align-items: center;
}
.buyer-form :deep(.el-form-item__label){
  color: #606266;
  font-weight: 400;
  height: 32px;
  line-height: 32px;
  white-space: nowrap;
  padding-right: 12px;
}
.buyer-form :deep(.el-form-item__content){
  flex: 1;
}
.seller-form :deep(.el-form-item){
  width: 100%;
}
.seller-form :deep(.el-form-item__label){
  flex: none;
}
.seller-form :deep(.el-form-item__content){
  flex: 1;
  min-width: 0;
  width: 100%;
}
.seller-form :deep(.el-input),
.seller-form :deep(.el-select){
  width: 100%;
}
.deposit-field{
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
}
.deposit-input{
  width: 110px;
  flex: none;
}
.deposit-input :deep(.el-input__inner),
.deposit-input :deep(.el-input__wrapper){
  padding-left: 8px;
  padding-right: 8px;
}
.payment-groups{
  margin-top: 8px;
}
.payment-groups-title{
  margin-bottom: 10px;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}
.payment-groups-title::before{
  content: '*';
  margin-right: 4px;
  color: var(--el-color-danger);
}
.payment-radio-group{
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}
.payment-group-card{
  width: 100%;
  padding: 12px 14px;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
  transition: border-color .15s ease, box-shadow .15s ease;
}
.payment-group-card.active{
  border-color: var(--el-color-primary);
  box-shadow: 0 0 0 1px var(--el-color-primary-light-7);
}
.payment-group-card.empty{
  opacity: .55;
  cursor: not-allowed;
}
.payment-group-header{
  margin-bottom: 10px;
}
.payment-currency{
  margin-left: 8px;
  color: #909399;
  font-size: 12px;
}
.payment-desc{
  width: 100%;
}
.contract-terms{
  margin-top: 16px;
}
.contract-terms-title{
  margin-bottom: 10px;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}
.contract-terms-list{
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.contract-terms-item{
  display: flex;
  gap: 10px;
  align-items: flex-start;
  padding: 10px 12px;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  background: #fafafa;
  line-height: 1.6;
  color: #606266;
}
.contract-terms-index{
  flex: none;
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  border-radius: 11px;
  background: var(--el-color-primary-light-8);
  color: var(--el-color-primary);
  font-size: 12px;
  font-weight: 600;
  line-height: 22px;
  text-align: center;
}
.contract-terms-content{
  flex: 1;
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
