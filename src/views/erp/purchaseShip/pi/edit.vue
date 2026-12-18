<template>
  <PageShell :title="current ? current.piNo : 'PI 合同制作'" desc="附加费用在这里勾选。订金按全部批次平均分摊，尾差进最后一个批次。">
    <template #actions>
      <el-button @click="openPurchaseShip('pi')">返回列表</el-button>
      <el-button v-if="!current" type="primary" :disabled="!can('buy')" @click="generate">生成 PI 并创建请款单</el-button>
      <el-button v-else type="primary" @click="openPurchaseShip('paymentDetail', { id: current.paymentId, bizNo: current.piNo })">打开请款单</el-button>
    </template>

    <el-alert v-if="current" class="ps-card" type="success" :closable="false" title="合同已生成，订金、附加费用和批次已冻结。请到请款单上传盖章合同后提交财务。"/>

    <el-card class="ps-card" shadow="never">
      <template #header><span class="section-title">来源规划</span></template>
      <el-table :data="plans" border>
        <el-table-column label="规划订单号">
          <template #default="{ row }"><PlanNos :plan-nos="[row.planNo]"/></template>
        </el-table-column>
        <el-table-column label="供应商" prop="supplier"/>
        <el-table-column label="产品线" prop="lineName"/>
        <el-table-column label="价单" prop="priceListNo"/>
        <el-table-column label="采购" prop="purchaser"/>
        <el-table-column label="货值">
          <template #default="{ row }">{{ money(goodsAmount(row.skus), row.currency) }}</template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card class="ps-card" shadow="never">
      <template #header><span class="section-title">附加费用</span></template>
      <FeeEditor v-if="!current" :fees="piFees"/>
      <el-table v-else :data="feeRows" border>
        <el-table-column label="事项" prop="name"/>
        <el-table-column label="方向" width="80">
          <template #default="{ row }">{{ row.direction === 'minus' ? '减项' : '加项' }}</template>
        </el-table-column>
        <el-table-column label="金额" prop="amount"/>
      </el-table>
      <div class="font-extraSmall m-t-8">未勾选的事项不进入合同。金额在生成 PI 时确定，之后不能在规划里改。</div>
    </el-card>

    <el-card class="ps-card" shadow="never">
      <template #header><span class="section-title">批次号</span></template>
      <el-table :data="batchForm" border>
        <el-table-column label="规划订单号" prop="planNo" width="160"/>
        <el-table-column label="批次号">
          <template #default="{ row }">
            <el-input v-if="!current" v-model="row.batchNo" placeholder="生成后回写规划"/>
            <span v-else>{{ row.batchNo }}</span>
          </template>
        </el-table-column>
        <el-table-column label="分摊订金" width="140">
          <template #default="{ row }">{{ money(row.deposit || 0, currency) }}</template>
        </el-table-column>
        <el-table-column v-if="!current" width="80">
          <template #default="{ $index }"><el-button link type="danger" @click="batchForm.splice($index, 1)">删除</el-button></template>
        </el-table-column>
      </el-table>
      <el-button v-if="!current" class="m-t-8" @click="addBatch">增加批次</el-button>
    </el-card>

    <el-card shadow="never">
      <template #header><span class="section-title">订金与合同额</span></template>
      <el-form :inline="true">
        <el-form-item label="买方">
          <el-input v-model="buyer" :disabled="!!current" style="width: 240px"/>
        </el-form-item>
        <el-form-item label="收款账号">
          <el-input v-model="account" :disabled="!!current" style="width: 220px"/>
        </el-form-item>
        <el-form-item label="订金比例 %">
          <el-input-number v-model="ratio" :min="0" :max="100" :precision="2" :disabled="!!current" @change="syncDeposit"/>
        </el-form-item>
        <el-form-item label="订金金额">
          <el-input-number v-model="deposit" :min="0" :precision="2" :disabled="!!current" @change="refreshShare"/>
        </el-form-item>
      </el-form>
      <div class="amount-bar">
        <div><span>总货值 </span><b>{{ money(goods, currency) }}</b></div>
        <div><span>附加费用 </span><b>{{ money(extra, currency) }}</b></div>
        <div><span>合同总额 </span><b>{{ money(total, currency) }}</b></div>
        <div><span>合同尾款 </span><b>{{ money(balance, currency) }}</b></div>
      </div>
      <div class="font-extraSmall m-t-8">订金 + 尾款必须等于合同总额。多个批次平均分摊，不能整除时差额放在最后一行。</div>
    </el-card>
  </PageShell>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import PageShell from '../components/PageShell.vue'
import PlanNos from '../components/PlanNos.vue'
import FeeEditor from '../components/FeeEditor.vue'
import { allocateDeposit, can, contractFigures, createPi, feeAmount, goodsAmount, money, shipStore } from '../mock.js'
import { emptyFees } from '@/views/erp/purchase/plan_amz/planExtra.js'
import { openPurchaseShip } from '@/utils/purchaseShipNav.js'
import '../purchaseShip.css'

const route = useRoute()
const ratio = ref(30)
const deposit = ref(0)
const buyer = ref('')
const account = ref('')
const batchForm = ref([])
const piFees = ref(emptyFees())

const current = computed(() => shipStore.pis.find(item => item.id === route.query.id))
const plans = computed(() => {
  if (current.value) return current.value.planIds.map(id => shipStore.plans.find(item => item.id === id)).filter(Boolean)
  const ids = String(route.query.planIds || '').split(',').filter(Boolean)
  return ids.map(id => shipStore.plans.find(item => item.id === id)).filter(Boolean)
})
const currency = computed(() => (plans.value[0] && plans.value[0].currency) || 'USD')
const goods = computed(() => current.value ? current.value.goods : plans.value.reduce((sum, plan) => sum + goodsAmount(plan.skus), 0))
const feeRows = computed(() => current.value ? current.value.fees.filter(item => item.checked) : piFees.value.filter(item => item.checked))
const extra = computed(() => current.value ? current.value.extra : feeAmount(piFees.value))
const total = computed(() => current.value ? current.value.total : contractFigures(goods.value, piFees.value, ratio.value, deposit.value).total)
const balance = computed(() => current.value ? current.value.balance : contractFigures(goods.value, piFees.value, ratio.value, deposit.value).balance)

watch(plans, () => {
  if (current.value) {
    ratio.value = current.value.ratio
    deposit.value = current.value.deposit
    buyer.value = current.value.buyer
    account.value = current.value.account
    batchForm.value = current.value.batches.map(item => ({ ...item }))
    return
  }
  const first = plans.value[0]
  if (!first) return
  buyer.value = first.buyer
  account.value = first.account
  if (!batchForm.value.length) {
    batchForm.value = plans.value.map(plan => ({ planId: plan.id, planNo: plan.planNo, batchNo: '', deposit: 0 }))
  }
  syncDeposit()
}, { immediate: true })

watch(piFees, () => {
  if (!current.value) syncDeposit()
}, { deep: true })

function syncDeposit() {
  if (current.value) return
  deposit.value = contractFigures(goods.value, piFees.value, ratio.value).deposit
  refreshShare()
}

function refreshShare() {
  if (current.value) return
  const shares = allocateDeposit(deposit.value, batchForm.value.length)
  batchForm.value.forEach((item, index) => { item.deposit = shares[index] || 0 })
}

function addBatch() {
  const plan = plans.value[0]
  if (!plan) return
  batchForm.value.push({ planId: plan.id, planNo: plan.planNo, batchNo: '', deposit: 0 })
  refreshShare()
}

function generate() {
  const result = createPi({
    planIds: plans.value.map(item => item.id),
    batches: batchForm.value.map(item => ({ planId: item.planId, batchNo: item.batchNo })),
    ratio: ratio.value,
    deposit: deposit.value,
    buyer: buyer.value,
    account: account.value,
    fees: piFees.value,
  })
  if (result.error) return ElMessage.error(result.error)
  ElMessage.success('PI 已生成，请款单已创建')
  openPurchaseShip('piEdit', { id: result.pi.id, bizNo: result.pi.piNo })
}
</script>

<script>
export default { name: 'PI合同制作' }
</script>
