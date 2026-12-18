import { reactive } from 'vue'
import { emptyFees, feeAmount, savePlanExtra } from '@/views/erp/purchase/plan_amz/planExtra.js'

export { FEE_ITEMS, emptyFees, feeAmount } from '@/views/erp/purchase/plan_amz/planExtra.js'

export const ROLES = ['采购', '跟单', '采购总监', '船务', '船务组长', '总经理', '财务']

export const PRODUCTS = [
  { sku: 'KA-AF580-BK', name: '5.8L 智能空气炸锅', price: 28.5, kind: '正品' },
  { sku: 'KA-EK170-WH', name: '1.7L 不锈钢电热水壶', price: 12.8, kind: '正品' },
  { sku: 'KA-CM120-BK', name: '全自动美式咖啡机', price: 36.2, kind: '正品' },
  { sku: 'ACC-PLUG-EU', name: '欧规插头配件', price: null, kind: '配件' },
]

export const SUPPLIERS = [
  { name: '宁波优品电器有限公司', currency: 'USD', lineName: '厨房电器', country: '德国', warehouse: 'SF 德国一仓', account: 'Bank of China · 6821', buyer: 'CROSSBORDER TRADING GMBH' },
  { name: '广东森悦家居有限公司', currency: 'GBP', lineName: '家居生活', country: '英国', warehouse: 'SF 英国一仓', account: 'HSBC · 3390', buyer: 'UK HOME LTD' },
]

export const FORWARDERS = [
  { id: 'FW01', name: '华运国际物流', segments: ['头程', '合程'] },
  { id: 'FW02', name: '宁波海程', segments: ['头程'] },
  { id: 'FW03', name: '欧线海外派送', segments: ['尾程'] },
  { id: 'FW04', name: '联程全球货运', segments: ['合程', '头程', '尾程'] },
]

const BUYER_ROLES = ['采购', '跟单']

export const shipStore = reactive({
  role: '采购',
  plans: [],
  pis: [],
  payments: [],
  shipments: [],
  bookings: [],
  supplements: [],
  cis: [],
})

let seq = 20

function nid(prefix) {
  seq += 1
  return `${prefix}${String(seq).padStart(3, '0')}`
}

export function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100
}

export function money(value, currency) {
  const sign = { USD: '$', GBP: '£', EUR: '€' }[currency] || ''
  return `${sign}${roundMoney(value || 0).toFixed(2)}`
}

export function can(action) {
  const role = shipStore.role
  if (action === 'buy') return BUYER_ROLES.includes(role)
  if (action === 'director') return role === '采购总监'
  if (action === 'shipping') return role === '船务' || role === '船务组长'
  if (action === 'gm') return role === '总经理'
  if (action === 'finance') return role === '财务'
  return false
}

export function goodsAmount(skus = []) {
  return roundMoney(skus.reduce((sum, sku) => {
    if (sku.kind === '配件' || sku.price === null || sku.price === undefined || sku.price === '') return sum
    return sum + Number(sku.qty || 0) * Number(sku.price || 0)
  }, 0))
}

export function allocateDeposit(amount, count) {
  if (!count) return []
  const cents = Math.round(roundMoney(amount) * 100)
  const base = Math.floor(cents / count)
  const remain = cents - base * count
  return Array.from({ length: count }, (_, index) => (base + (index === count - 1 ? remain : 0)) / 100)
}

export function contractFigures(goods, fees, ratio, depositInput) {
  const extra = feeAmount(fees)
  const total = roundMoney(goods + extra)
  const deposit = depositInput === undefined || depositInput === null || depositInput === ''
    ? roundMoney(total * Number(ratio || 0) / 100)
    : roundMoney(depositInput)
  const balance = roundMoney(total - deposit)
  return { extra, total, deposit, balance }
}

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function planById(id) {
  return shipStore.plans.find(item => item.id === id)
}

function planByNo(planNo) {
  return shipStore.plans.find(item => item.planNo === planNo)
}

export function shippedQty(planId, sku) {
  return shipStore.shipments
    .filter(item => item.status !== '已作废' && item.status !== '已驳回')
    .reduce((sum, shipment) => sum + shipment.lines
      .filter(line => line.planId === planId && line.sku === sku)
      .reduce((inner, line) => inner + Number(line.qty || 0), 0), 0)
}

export function remainRows(planIds) {
  const rows = []
  planIds.forEach(planId => {
    const plan = planById(planId)
    if (!plan) return
    plan.skus.forEach(sku => {
      rows.push({
        planId: plan.id,
        planNo: plan.planNo,
        sku: sku.sku,
        name: sku.name,
        remainQty: Math.max(0, Number(sku.qty) - shippedQty(plan.id, sku.sku)),
      })
    })
  })
  return rows
}

function refreshPlanProgress(plan) {
  if (!plan || ['草稿', '待总监审批', '已驳回', '已取消', '待生成PI', 'PI已生成'].includes(plan.status)) return
  const shipments = shipStore.shipments.filter(item => item.planIds.includes(plan.id) && !['已作废', '已驳回'].includes(item.status))
  if (!shipments.length) {
    if (['订金已支付', '无需支付', '订金已审核'].includes(plan.payStatus)) plan.status = '生产中'
    return
  }
  const skuDone = plan.skus.every(sku => shippedQty(plan.id, sku.sku) >= Number(sku.qty))
  const batchDone = plan.batches.length > 0 && plan.batches.every(batch => batch.usedShipmentId)
  const finished = shipments.every(item => item.status === '出货完成')
  plan.status = skuDone && batchDone && finished ? '已出货完成' : '部分出货'
}

function occupy(shipment) {
  shipment.lines.forEach(line => {
    const plan = planById(line.planId)
    const batch = plan && plan.batches.find(item => item.batchNo === line.batchNo)
    if (batch) batch.usedShipmentId = shipment.id
  })
}

function release(shipment) {
  shipStore.plans.forEach(plan => {
    plan.batches.forEach(batch => {
      if (batch.usedShipmentId === shipment.id) batch.usedShipmentId = ''
    })
  })
}

export function validateFile(file) {
  if (!file) return '请上传合同或附件'
  const name = file.name || ''
  if (!/\.(pdf|jpg|jpeg|png)$/i.test(name)) return '仅支持 PDF / JPG / PNG'
  if (file.size > 5 * 1024 * 1024) return '单个文件不超过 5MB'
  return ''
}

export function createPlan(form) {
  if (!can('buy')) return { error: '仅采购或跟单可新建规划' }
  if (!form.skus.length) return { error: '请至少添加一个 SKU' }
  const id = nid('PL')
  const plan = {
    id,
    planNo: `PP-202511-${String(seq).padStart(3, '0')}`,
    status: '草稿',
    payStatus: '',
    ...form,
    skus: form.skus.map(item => ({ ...item, kind: '正品' })),
    fees: clone(form.fees),
    batches: [],
    piId: '',
    priceListNo: form.priceListNo || `PL-${form.lineName === '家居生活' ? 'UK' : 'DE'}-1101`,
  }
  shipStore.plans.unshift(plan)
  return { plan }
}

export function submitPlan(id) {
  if (!can('buy')) return { error: '仅采购或跟单可提交' }
  const plan = planById(id)
  if (!plan || !['草稿', '已驳回'].includes(plan.status)) return { error: '当前状态不能提交' }
  plan.status = '待总监审批'
  plan.rejectReason = ''
  return { plan }
}

export function auditPlan(id, pass, reason) {
  if (!can('director')) return { error: '仅采购总监可审批规划' }
  const plan = planById(id)
  if (!plan || plan.status !== '待总监审批') return { error: '当前规划不在待审批' }
  if (!pass && !reason) return { error: '驳回时请填写理由' }
  plan.status = pass ? '待生成PI' : '已驳回'
  plan.rejectReason = pass ? '' : reason
  return { plan }
}

export function cancelPlan(id) {
  if (!can('buy')) return { error: '仅采购或跟单可取消' }
  const plan = planById(id)
  if (!plan || !['草稿', '已驳回', '待总监审批'].includes(plan.status)) return { error: '当前状态不能取消' }
  plan.status = '已取消'
  return { plan }
}

export function updatePlanDraft(id, form) {
  if (!can('buy')) return { error: '仅采购或跟单可修改' }
  const plan = planById(id)
  if (!plan || !['草稿', '已驳回'].includes(plan.status)) return { error: '审批后不能修改规划' }
  Object.assign(plan, form, { skus: form.skus.map(item => ({ ...item, kind: item.kind || '正品' })), fees: clone(form.fees) })
  return { plan }
}

function sameTrade(plans) {
  const first = plans[0]
  if (plans.some(item => item.supplier !== first.supplier || item.currency !== first.currency)) return '同一 PI 须为同供应商、同币种'
  if (plans.some(item => item.warehouse !== first.warehouse || item.country !== first.country)) return '同一 PI 须为同国家、同仓库'
  return ''
}

export function createPi(payload) {
  if (!can('buy')) return { error: '仅采购或跟单可生成 PI' }
  const plans = payload.planIds.map(planById).filter(Boolean)
  if (!plans.length) return { error: '请选择采购规划' }
  if (plans.some(item => item.status !== '待生成PI' || item.piId)) return { error: '只能选择待生成 PI 且尚未生成合同的规划' }
  const tradeError = sameTrade(plans)
  if (tradeError) return { error: tradeError }
  const batchRows = payload.batches || []
  if (!batchRows.length) return { error: '请至少填写一个批次号' }
  const batchNos = batchRows.map(item => item.batchNo.trim())
  if (batchNos.some(item => !item)) return { error: '批次号不能为空' }
  if (new Set(batchNos).size !== batchNos.length) return { error: '同一 PI 内批次号不能重复' }
  if (plans.some(plan => !batchRows.some(item => item.planId === plan.id))) return { error: '每张规划至少填写一个批次号' }
  const ratio = Number(payload.ratio)
  if (!Number.isFinite(ratio) || ratio < 0 || ratio > 100) return { error: '订金比例必须在 0% 至 100% 之间' }
  const skus = plans.flatMap(plan => plan.skus.map(sku => ({ ...sku, planId: plan.id, planNo: plan.planNo })))
  const fees = (payload.fees || []).map(item => ({
    name: item.name,
    direction: item.direction,
    checked: !!item.checked,
    amount: item.checked ? Number(item.amount) || 0 : 0,
  }))
  if (fees.some(item => item.checked && item.amount <= 0)) return { error: '已勾选的附加费用须填写大于 0 的金额' }
  const figures = contractFigures(goodsAmount(skus), fees, ratio, payload.deposit)
  if (figures.deposit < 0 || figures.balance < 0) return { error: '订金和尾款不能为负数' }
  if (Math.abs(figures.deposit + figures.balance - figures.total) > 0.001) return { error: '订金金额与尾款之和必须等于合同总额' }
  const shares = allocateDeposit(figures.deposit, batchRows.length)
  const piId = nid('PI')
  const piNo = `PI-202511-${String(seq).padStart(3, '0')}`
  const paymentId = nid('PR')
  const paymentNo = `QK-PI-${String(seq).padStart(3, '0')}`
  const batches = batchRows.map((item, index) => ({
    planId: item.planId,
    planNo: planById(item.planId).planNo,
    batchNo: item.batchNo.trim(),
    deposit: shares[index],
    usedShipmentId: '',
  }))
  const pi = {
    id: piId,
    piNo,
    status: '待上传合同',
    supplier: plans[0].supplier,
    lineName: plans[0].lineName,
    currency: plans[0].currency,
    country: plans[0].country,
    warehouse: plans[0].warehouse,
    priceListNo: plans.map(item => item.priceListNo).filter((item, index, list) => list.indexOf(item) === index).join('、'),
    purchaser: plans.map(item => item.purchaser).filter((item, index, list) => list.indexOf(item) === index).join('、'),
    buyer: payload.buyer,
    account: payload.account,
    planIds: plans.map(item => item.id),
    planNos: plans.map(item => item.planNo),
    skus,
    fees,
    goods: goodsAmount(skus),
    ratio,
    ...figures,
    batches,
    paymentId,
    frozen: true,
  }
  const payment = {
    id: paymentId,
    number: paymentNo,
    type: 'PI订金',
    status: '待提交',
    sourceId: piId,
    sourceNo: piNo,
    supplier: pi.supplier,
    lineName: pi.lineName,
    priceListNo: pi.priceListNo,
    currency: pi.currency,
    goods: pi.goods,
    deposit: pi.deposit,
    ratio: pi.ratio,
    purchaser: pi.purchaser,
    planIds: pi.planIds,
    planNos: pi.planNos,
    requestAmount: pi.deposit,
    contractName: `${piNo}.pdf`,
    attachments: [],
    remark: '',
  }
  plans.forEach(plan => {
    plan.piId = piId
    plan.status = 'PI已生成'
    plan.payStatus = '待支付订金'
    plan.batches = batches.filter(item => item.planId === plan.id).map(item => ({ ...item }))
    savePlanExtra(plan.id, { batches: plan.batches })
  })
  shipStore.pis.unshift(pi)
  shipStore.payments.unshift(payment)
  return { pi, payment }
}

export function saveAttachment(paymentId, file) {
  const error = validateFile(file)
  if (error) return { error }
  const payment = shipStore.payments.find(item => item.id === paymentId)
  if (!payment || !['待提交', '已驳回'].includes(payment.status)) return { error: '当前请款单不能上传' }
  payment.attachments.push({ name: file.name, size: file.size })
  return { payment }
}

export function submitPayment(id) {
  if (!can('buy')) return { error: '仅采购或跟单可提交请款' }
  const payment = shipStore.payments.find(item => item.id === id)
  if (!payment || !['待提交', '已驳回'].includes(payment.status)) return { error: '当前状态不能提交' }
  if (!payment.attachments.length) return { error: '请先上传合同或附件' }
  payment.status = '待财务审核'
  syncContractStatus(payment, payment.type === 'PI订金' ? '请款待财务审核' : '已请款')
  return { payment }
}

export function auditPayment(id, pass, reason) {
  if (!can('finance')) return { error: '仅财务可审核请款' }
  const payment = shipStore.payments.find(item => item.id === id)
  if (!payment || payment.status !== '待财务审核') return { error: '当前请款单不在待审核' }
  if (!pass && !reason) return { error: '驳回时请填写理由' }
  if (!pass) {
    payment.status = '已驳回'
    payment.rejectReason = reason
    if (payment.type === 'PI订金') syncContractStatus(payment, '请款已驳回')
    return { payment }
  }
  payment.rejectReason = ''
  if (roundMoney(payment.requestAmount) === 0) {
    payment.status = '已付款'
    finishPayment(payment, true)
    return { payment }
  }
  payment.status = '待付款'
  if (payment.type === 'PI订金') syncContractStatus(payment, '订金已审核')
  return { payment }
}

export function payPayment(id) {
  if (!can('finance')) return { error: '仅财务可登记付款' }
  const payment = shipStore.payments.find(item => item.id === id)
  if (!payment || payment.status !== '待付款') return { error: '当前请款单不是待付款' }
  payment.status = '已付款'
  finishPayment(payment, false)
  return { payment }
}

function syncContractStatus(payment, status) {
  if (payment.type === 'PI订金') {
    const pi = shipStore.pis.find(item => item.id === payment.sourceId)
    if (pi) pi.status = status
  } else {
    const ci = shipStore.cis.find(item => item.id === payment.sourceId)
    if (ci && status === '已请款') ci.status = '已请款'
  }
}

function finishPayment(payment, zero) {
  if (payment.type === 'PI订金') {
    const pi = shipStore.pis.find(item => item.id === payment.sourceId)
    if (pi) pi.status = zero ? '无需支付' : '订金已支付'
    pi && pi.planIds.forEach(planId => {
      const plan = planById(planId)
      if (!plan) return
      plan.payStatus = zero ? '无需支付' : '订金已支付'
      plan.status = '生产中'
    })
  } else {
    const ci = shipStore.cis.find(item => item.id === payment.sourceId)
    if (!ci) return
    const shipment = shipStore.shipments.find(item => item.id === ci.shipmentId)
    if (shipment) {
      shipment.status = '出货完成'
      shipment.planIds.forEach(planId => refreshPlanProgress(planById(planId)))
    }
  }
}

export function voidPayment(id) {
  if (!can('finance') && !can('buy')) return { error: '无权作废请款单' }
  const payment = shipStore.payments.find(item => item.id === id)
  if (!payment || ['已付款', '已作废'].includes(payment.status)) return { error: '当前请款单不能作废' }
  payment.status = '已作废'
  return { payment }
}

export function unusedBatches(planIds) {
  const rows = []
  planIds.forEach(planId => {
    const plan = planById(planId)
    if (!plan) return
    plan.batches.forEach(batch => {
      if (!batch.usedShipmentId) {
        rows.push({ planId: plan.id, planNo: plan.planNo, batchNo: batch.batchNo, deposit: batch.deposit, currency: plan.currency })
      }
    })
  })
  return rows
}

export function shippablePlans() {
  return shipStore.plans.filter(plan => ['生产中', '部分出货'].includes(plan.status) && ['订金已审核', '订金已支付', '无需支付'].includes(plan.payStatus) && unusedBatches([plan.id]).length)
}

export function checkShipmentPlans(planIds) {
  const plans = planIds.map(planById).filter(Boolean)
  if (plans.length < 1) return { error: '请选择采购规划' }
  if (plans.some(plan => !shippablePlans().some(item => item.id === plan.id))) return { error: '仅可选择已审核订金、且仍有未使用批次的规划' }
  const first = plans[0]
  if (plans.some(plan => plan.supplier !== first.supplier || plan.currency !== first.currency)) return { error: '合并出货必须为同供应商、同币种' }
  if (plans.some(plan => plan.warehouse !== first.warehouse)) return { error: '合并出货必须为同仓库' }
  return { plans }
}

export function skuChoices(planId) {
  const plan = planById(planId)
  if (!plan) return []
  return plan.skus.map(sku => ({
    ...sku,
    planId: plan.id,
    planNo: plan.planNo,
    remainQty: Math.max(0, Number(sku.qty) - shippedQty(plan.id, sku.sku)),
  })).filter(item => item.remainQty > 0)
}

export function createShipment(planIds, lines) {
  if (!can('buy')) return { error: '仅采购或跟单可拆分出货' }
  const checked = checkShipmentPlans(planIds)
  if (checked.error) return checked
  if (!lines.length || lines.every(item => Number(item.qty) <= 0)) return { error: '请至少分配一件产品' }
  const batchSet = new Set(lines.map(item => `${item.planId}|${item.batchNo}`))
  if (batchSet.size !== 1) return { error: '一次出货只能选择一个未使用批次' }
  for (const line of lines) {
    const qty = Number(line.qty)
    if (!Number.isInteger(qty) || qty < 0) return { error: '数量必须为非负整数' }
    const choice = skuChoices(line.planId).find(item => item.sku === line.sku)
    if (!choice || qty > choice.remainQty) return { error: `${line.sku} 数量超出该批次所属规划可出数量` }
    const batch = unusedBatches(planIds).find(item => item.planId === line.planId && item.batchNo === line.batchNo)
    if (!batch) return { error: '只能选择尚未使用的批次号' }
  }
  const active = lines.filter(item => Number(item.qty) > 0)
  const plan = planById(active[0].planId)
  const batch = plan.batches.find(item => item.batchNo === active[0].batchNo)
  const id = nid('SH')
  const shipment = {
    id,
    shipNo: `SH-202511-${String(seq).padStart(3, '0')}`,
    status: '草稿',
    supplier: plan.supplier,
    currency: plan.currency,
    country: plan.country,
    warehouse: plan.warehouse,
    lineName: plan.lineName,
    planIds: [plan.id],
    planNos: [plan.planNo],
    lines: active.map(item => ({ ...item, kind: '正品', price: Number(item.price) })),
    depositDeducted: batch.deposit,
    batchNo: batch.batchNo,
    rejectReason: '',
  }
  shipStore.shipments.unshift(shipment)
  occupy(shipment)
  refreshPlanProgress(plan)
  if (plan.status === '生产中') plan.status = '部分出货'
  return { shipment }
}

export function parseBatchImport(text, planIds) {
  const rows = String(text || '').split(/\r?\n/).map(item => item.trim()).filter(Boolean)
  const errors = []
  const lines = []
  rows.forEach((row, index) => {
    if (index === 0 && row.includes('批次号')) return
    const cells = row.split(/[,，\t]/).map(item => item.trim())
    if (cells.length < 4) {
      errors.push(`第 ${index + 1} 行：需包含规划订单号、批次号、SKU、数量`)
      return
    }
    const [planNo, batchNo, sku, qtyText] = cells
    const plan = planByNo(planNo)
    const qty = Number(qtyText)
    if (!plan || !planIds.includes(plan.id)) errors.push(`第 ${index + 1} 行：规划不在本次勾选范围内`)
    else if (!unusedBatches(planIds).some(item => item.planId === plan.id && item.batchNo === batchNo)) errors.push(`第 ${index + 1} 行：批次不可用或已使用`)
    else if (!plan.skus.some(item => item.sku === sku)) errors.push(`第 ${index + 1} 行：SKU 不属于该规划`)
    else if (!Number.isInteger(qty) || qty < 0) errors.push(`第 ${index + 1} 行：数量必须为非负整数`)
    else lines.push({ planId: plan.id, planNo, batchNo, sku, name: plan.skus.find(item => item.sku === sku).name, qty, price: plan.skus.find(item => item.sku === sku).price })
  })
  if (errors.length) return { error: errors.join('；'), errors }
  if (!lines.length) return { error: '没有可导入的数据' }
  return { lines }
}

export function submitShipment(id) {
  if (!can('buy')) return { error: '仅采购或跟单可提交出货' }
  const shipment = shipStore.shipments.find(item => item.id === id)
  if (!shipment || !['草稿', '已驳回'].includes(shipment.status)) return { error: '当前出货单不能提交' }
  if (shipment.status === '已驳回' && !unusedBatches(shipment.planIds).some(item => item.batchNo === shipment.batchNo)) {
    return { error: '批次已被其他出货占用，不能重新提交' }
  }
  shipment.status = '待审批'
  shipment.rejectReason = ''
  occupy(shipment)
  return { shipment }
}

export function auditShipment(id, pass, reason) {
  if (!can('director')) return { error: '仅采购总监可审批出货' }
  const shipment = shipStore.shipments.find(item => item.id === id)
  if (!shipment || shipment.status !== '待审批') return { error: '当前出货单不在待审批' }
  if (!pass && !reason) return { error: '驳回时请填写理由' }
  shipment.status = pass ? '待订舱' : '已驳回'
  shipment.rejectReason = pass ? '' : reason
  if (!pass) release(shipment)
  return { shipment }
}

export function voidShipment(id) {
  if (!can('buy')) return { error: '仅采购或跟单可作废' }
  const shipment = shipStore.shipments.find(item => item.id === id)
  if (!shipment || !['草稿', '已驳回', '待审批'].includes(shipment.status)) return { error: '当前出货单不能作废' }
  shipment.status = '已作废'
  release(shipment)
  shipment.planIds.forEach(planId => refreshPlanProgress(planById(planId)))
  return { shipment }
}

export function recommendForwarders(booking) {
  return [
    { segment: '头程', forwarderId: 'FW01', name: '华运国际物流', reason: `${booking.country} / ${booking.lineName} / 快船`, recommended: true },
    { segment: '尾程', forwarderId: 'FW03', name: '欧线海外派送', reason: booking.warehouse, recommended: true },
    { segment: '合程', forwarderId: 'FW04', name: '联程全球货运', reason: '头程与尾程同一货代', recommended: true },
  ]
}

export function validateForwarders(rows) {
  const selected = rows.filter(item => item.forwarderId && item.segment)
  if (!selected.length) return '请至少选择一条货代'
  const segments = selected.map(item => item.segment)
  if (segments.includes('合程') && (segments.includes('头程') || segments.includes('尾程'))) return '选择合程后不能再选择头程或尾程'
  if (segments.filter(item => item === '头程').length > 1) return '头程最多选择一条'
  if (segments.filter(item => item === '尾程').length > 1) return '尾程最多选择一条'
  if (segments.filter(item => item === '合程').length > 1) return '合程最多选择一条'
  const invalid = selected.find(item => {
    const master = FORWARDERS.find(forwarder => forwarder.id === item.forwarderId)
    return !master || !master.segments.includes(item.segment)
  })
  if (invalid) return '货代与所选头程、尾程或合程不匹配'
  return ''
}

export function createBooking(shipmentId) {
  if (!can('shipping')) return { error: '仅船务或船务组长可创建订舱计划' }
  const shipment = shipStore.shipments.find(item => item.id === shipmentId)
  if (!shipment || shipment.status !== '待订舱') return { error: '出货单尚未到达订舱' }
  if (shipStore.bookings.some(item => item.shipmentId === shipmentId && item.status !== '已作废')) return { error: '该出货单已有订舱计划' }
  const id = nid('BK')
  const booking = {
    id,
    bookingNo: `BK-202511-${String(seq).padStart(3, '0')}`,
    shipmentId,
    shipNo: shipment.shipNo,
    status: '待完善',
    country: shipment.country,
    warehouse: shipment.warehouse,
    lineName: shipment.lineName,
    planIds: shipment.planIds,
    planNos: shipment.planNos,
    speed: '快船',
    port: '宁波港',
    destination: shipment.country === '英国' ? '费利克斯托港' : '汉堡港',
    shipName: '',
    voyage: '',
    etd: '',
    eta: '',
    contact: '',
    note: '',
    forwarders: [],
    rejectReason: '',
  }
  shipStore.bookings.unshift(booking)
  return { booking }
}

export function saveBooking(id, form) {
  if (!can('shipping')) return { error: '仅船务或船务组长可维护订舱' }
  const booking = shipStore.bookings.find(item => item.id === id)
  if (!booking || !['待完善', '已驳回'].includes(booking.status)) return { error: '当前订舱计划不能修改' }
  const error = validateForwarders(form.forwarders)
  if (error) return { error }
  Object.assign(booking, form, { forwarders: clone(form.forwarders) })
  return { booking }
}

export function submitBooking(id) {
  if (!can('shipping')) return { error: '仅船务或船务组长可提交' }
  const booking = shipStore.bookings.find(item => item.id === id)
  if (!booking || !['待完善', '已驳回'].includes(booking.status)) return { error: '当前状态不能提交' }
  const error = validateForwarders(booking.forwarders)
  if (error) return { error }
  if (!booking.etd || !booking.shipName) return { error: '请完善船名和 ETD' }
  booking.status = '待总经理审批'
  booking.rejectReason = ''
  return { booking }
}

export function auditBooking(id, pass, reason) {
  if (!can('gm')) return { error: '仅总经理可审批订舱' }
  const booking = shipStore.bookings.find(item => item.id === id)
  if (!booking || booking.status !== '待总经理审批') return { error: '当前订舱计划不在待审批' }
  if (!pass && !reason) return { error: '驳回时请填写理由' }
  booking.status = pass ? '待执行' : '已驳回'
  booking.rejectReason = pass ? '' : reason
  return { booking }
}

export function executeBooking(id) {
  if (!can('shipping')) return { error: '仅船务或船务组长可执行订舱' }
  const booking = shipStore.bookings.find(item => item.id === id)
  if (!booking || booking.status !== '待执行') return { error: '总经理审批通过后才能执行订舱' }
  booking.status = '已订舱'
  const shipment = shipStore.shipments.find(item => item.id === booking.shipmentId)
  if (shipment) shipment.status = '待补料'
  return { booking }
}

export function createSupplement(shipmentId, lines) {
  if (!can('buy')) return { error: '仅采购或跟单可新建补料差异申请' }
  const shipment = shipStore.shipments.find(item => item.id === shipmentId)
  if (!shipment || shipment.status !== '待补料') return { error: '当前出货单不在装柜补料' }
  if (shipStore.supplements.some(item => item.shipmentId === shipmentId && item.status === '待总监审批')) return { error: '已有待审批的补料差异申请' }
  if (!lines.length) return { error: '请增加需要补料的 SKU 或配件' }
  const normalized = lines.map(line => {
    const master = PRODUCTS.find(item => item.sku === line.sku)
    const kind = line.kind || (master && master.kind) || '正品'
    const price = kind === '配件' ? null : Number(line.price)
    return {
      sku: line.sku,
      name: line.name || (master && master.name) || '',
      qty: Number(line.qty),
      kind,
      price,
      priceMismatch: kind !== '配件' && master && Number(master.price) !== Number(line.price),
    }
  })
  if (normalized.some(item => !item.sku || !Number.isInteger(item.qty) || item.qty <= 0)) return { error: '补料数量必须为正整数' }
  const id = nid('DF')
  const supplement = {
    id,
    applyNo: `DF-202511-${String(seq).padStart(3, '0')}`,
    shipmentId,
    shipNo: shipment.shipNo,
    status: '草稿',
    planIds: shipment.planIds,
    remains: remainRows(shipment.planIds),
    lines: normalized,
    priceMismatch: normalized.some(item => item.priceMismatch),
    rejectReason: '',
  }
  shipStore.supplements.unshift(supplement)
  return { supplement }
}

export function submitSupplement(id) {
  if (!can('buy')) return { error: '仅采购或跟单可提交' }
  const row = shipStore.supplements.find(item => item.id === id)
  if (!row || !['草稿', '已驳回'].includes(row.status)) return { error: '当前申请不能提交' }
  row.status = '待总监审批'
  row.rejectReason = ''
  return { row }
}

export function auditSupplement(id, pass, reason) {
  if (!can('director')) return { error: '仅采购总监可审批补料' }
  const row = shipStore.supplements.find(item => item.id === id)
  if (!row || row.status !== '待总监审批') return { error: '当前申请不在待审批' }
  if (!pass && !reason) return { error: '驳回时请填写理由' }
  row.status = pass ? '已通过' : '已驳回'
  row.rejectReason = pass ? '' : reason
  if (!pass) return { row }
  const shipment = shipStore.shipments.find(item => item.id === row.shipmentId)
  if (shipment) {
    row.lines.forEach(line => {
      shipment.lines.push({
        planId: shipment.planIds[0],
        planNo: shipment.planNos[0],
        batchNo: shipment.batchNo,
        sku: line.sku,
        name: line.name,
        qty: line.qty,
        price: line.price,
        kind: line.kind,
        fromSupplement: true,
      })
    })
  }
  return { row }
}

export function confirmStuffing(shipmentId) {
  if (!can('buy')) return { error: '仅采购或跟单可确认装柜' }
  const shipment = shipStore.shipments.find(item => item.id === shipmentId)
  if (!shipment || shipment.status !== '待补料') return { error: '当前不在装柜补料' }
  if (shipStore.supplements.some(item => item.shipmentId === shipmentId && ['草稿', '待总监审批'].includes(item.status))) return { error: '请先处理未完成的补料差异申请' }
  shipment.status = '待生成CI'
  return { shipment }
}

function shipmentFee(shipment) {
  return roundMoney(shipment.planIds.reduce((sum, planId) => {
    const plan = planById(planId)
    if (!plan) return sum
    const planGoods = goodsAmount(plan.skus)
    const shipGoods = goodsAmount(shipment.lines.filter(line => line.planId === planId))
    const ratio = planGoods ? shipGoods / planGoods : 0
    return sum + feeAmount(plan.feeSnapshot || plan.fees) * ratio
  }, 0))
}

export function ciAmount(shipment) {
  const goods = goodsAmount(shipment.lines)
  const fee = shipmentFee(shipment)
  const requestAmount = roundMoney(goods + fee - Number(shipment.depositDeducted || 0))
  return { goods, fee, requestAmount }
}

export function createCi(shipmentId) {
  if (!can('buy')) return { error: '仅采购或跟单可生成 CI' }
  const shipment = shipStore.shipments.find(item => item.id === shipmentId)
  if (!shipment || shipment.status !== '待生成CI') return { error: '请先确认装柜' }
  if (shipStore.cis.some(item => item.shipmentId === shipmentId && item.status !== '已作废')) return { error: '该出货单已生成 CI' }
  const pi = shipStore.pis.find(item => item.planIds.some(planId => shipment.planIds.includes(planId)))
  const figures = ciAmount(shipment)
  const id = nid('CI')
  const ci = {
    id,
    ciNo: `CI-202511-${String(seq).padStart(3, '0')}`,
    shipmentId,
    shipNo: shipment.shipNo,
    status: '待提交',
    supplier: shipment.supplier,
    lineName: shipment.lineName,
    currency: shipment.currency,
    priceListNo: shipment.planIds.map(planId => planById(planId)?.priceListNo).filter(Boolean).join('、'),
    purchaser: shipment.planIds.map(planId => planById(planId)?.purchaser).filter(Boolean).join('、'),
    planIds: shipment.planIds,
    planNos: shipment.planNos,
    ratio: pi ? pi.ratio : 0,
    deposit: pi ? pi.deposit : 0,
    depositDeducted: shipment.depositDeducted,
    goods: figures.goods,
    fee: figures.fee,
    requestAmount: figures.requestAmount,
    lines: clone(shipment.lines),
    attachments: [],
    paymentId: '',
    rejectReason: '',
  }
  shipStore.cis.unshift(ci)
  return { ci }
}

export function saveCiFile(id, file) {
  const error = validateFile(file)
  if (error) return { error }
  const ci = shipStore.cis.find(item => item.id === id)
  if (!ci || !['待提交', '已驳回'].includes(ci.status)) return { error: '当前 CI 不能上传' }
  ci.attachments.push({ name: file.name, size: file.size })
  return { ci }
}

export function submitCi(id) {
  if (!can('buy')) return { error: '仅采购或跟单可提交 CI' }
  const ci = shipStore.cis.find(item => item.id === id)
  if (!ci || !['待提交', '已驳回'].includes(ci.status)) return { error: '当前 CI 不能提交' }
  if (!ci.attachments.length) return { error: '请先上传 CI 合同或附件' }
  ci.status = '待总监审批'
  ci.rejectReason = ''
  return { ci }
}

export function auditCi(id, pass, reason) {
  if (!can('director')) return { error: '仅采购总监可审批 CI' }
  const ci = shipStore.cis.find(item => item.id === id)
  if (!ci || ci.status !== '待总监审批') return { error: '当前 CI 不在待审批' }
  if (!pass && !reason) return { error: '驳回时请填写理由' }
  ci.status = pass ? '已审批' : '已驳回'
  ci.rejectReason = pass ? '' : reason
  return { ci }
}

export function createCiPayment(id) {
  if (!can('buy')) return { error: '仅采购或跟单可生成请款单' }
  const ci = shipStore.cis.find(item => item.id === id)
  if (!ci || ci.status !== '已审批') return { error: '采购总监审批通过后才能请款' }
  if (ci.paymentId) return { error: '请款单已生成' }
  const paymentId = nid('PR')
  const payment = {
    id: paymentId,
    number: `QK-CI-${String(seq).padStart(3, '0')}`,
    type: 'CI尾款',
    status: '待提交',
    sourceId: ci.id,
    sourceNo: ci.ciNo,
    supplier: ci.supplier,
    lineName: ci.lineName,
    priceListNo: ci.priceListNo,
    currency: ci.currency,
    goods: ci.goods,
    deposit: ci.deposit,
    ratio: ci.ratio,
    depositDeducted: ci.depositDeducted,
    purchaser: ci.purchaser,
    planIds: ci.planIds,
    planNos: ci.planNos,
    requestAmount: ci.requestAmount,
    contractName: `${ci.ciNo}.pdf`,
    attachments: clone(ci.attachments),
    remark: '',
  }
  ci.paymentId = paymentId
  ci.status = '已请款'
  shipStore.payments.unshift(payment)
  return { payment }
}

export function withdrawCiPayment(id) {
  if (!can('buy')) return { error: '仅采购或跟单可撤回请款' }
  const ci = shipStore.cis.find(item => item.id === id)
  const payment = ci && shipStore.payments.find(item => item.id === ci.paymentId)
  if (!payment || !['待提交', '已驳回'].includes(payment.status)) return { error: '只有未进入财务审核的请款可以撤回' }
  payment.status = '已作废'
  ci.paymentId = ''
  ci.status = '待提交'
  return { ci }
}

function seedFees(checked) {
  return emptyFees().map(item => {
    const found = checked.find(row => row.name === item.name)
    return found ? { ...item, checked: true, amount: found.amount } : item
  })
}

function seed() {
  const baseSku = [
    { sku: 'KA-AF580-BK', name: '5.8L 智能空气炸锅', qty: 960, price: 28.5, kind: '正品' },
    { sku: 'KA-EK170-WH', name: '1.7L 不锈钢电热水壶', qty: 720, price: 12.8, kind: '正品' },
    { sku: 'KA-CM120-BK', name: '全自动美式咖啡机', qty: 480, price: 36.2, kind: '正品' },
  ]
  const youpin = SUPPLIERS[0]
  const senyue = SUPPLIERS[1]
  shipStore.plans.push(
    {
      id: 'PL018', planNo: 'PP-202511-018', status: '待总监审批', payStatus: '', piId: '',
      supplier: youpin.name, lineName: youpin.lineName, currency: youpin.currency, country: youpin.country, warehouse: youpin.warehouse,
      buyer: youpin.buyer, account: youpin.account, container: '40HQ', totalContainer: 1, shipmentDate: '2025-12-05', etaDate: '2026-01-08',
      purchaser: '林晓', assistant: '陈悦', operators: 'Jelly', priceListNo: 'PL-DE-1101', remark: '新单待总监审批',
      skus: clone(baseSku), fees: seedFees([{ name: '熏蒸费', amount: 200 }]), batches: [], rejectReason: '',
    },
    {
      id: 'PL017', planNo: 'PP-202511-017', status: '待生成PI', payStatus: '', piId: '',
      supplier: senyue.name, lineName: senyue.lineName, currency: senyue.currency, country: senyue.country, warehouse: senyue.warehouse,
      buyer: senyue.buyer, account: senyue.account, container: '40HQ', totalContainer: 1, shipmentDate: '2025-12-12', etaDate: '2026-01-20',
      purchaser: '陈悦', assistant: '林晓', operators: 'Jelly', priceListNo: 'PL-UK-1108', remark: '附加费用已勾选',
      skus: [{ sku: 'KA-AF580-BK', name: '5.8L 智能空气炸锅', qty: 400, price: 22, kind: '正品' }],
      fees: seedFees([{ name: '认证费', amount: 150 }, { name: '售后扣款', amount: 30 }]), batches: [], rejectReason: '',
    },
    {
      id: 'PL016', planNo: 'PP-202511-016', status: '生产中', payStatus: '订金已支付', piId: 'PI016',
      supplier: youpin.name, lineName: youpin.lineName, currency: youpin.currency, country: youpin.country, warehouse: youpin.warehouse,
      buyer: youpin.buyer, account: youpin.account, container: '40HQ', totalContainer: 2, shipmentDate: '2025-11-28', etaDate: '2025-12-30',
      purchaser: '林晓', assistant: '陈悦', operators: 'Jelly', priceListNo: 'PL-DE-1012', remark: '',
      skus: clone(baseSku), fees: seedFees([{ name: '熏蒸费', amount: 200 }]),
      feeSnapshot: seedFees([{ name: '熏蒸费', amount: 200 }]),
      batches: [
        { planId: 'PL016', planNo: 'PP-202511-016', batchNo: 'BT016A', deposit: 5415.2, usedShipmentId: '' },
        { planId: 'PL016', planNo: 'PP-202511-016', batchNo: 'BT016B', deposit: 5415.2, usedShipmentId: '' },
      ],
      rejectReason: '',
    },
    {
      id: 'PL015', planNo: 'PP-202511-015', status: '生产中', payStatus: '订金已支付', piId: 'PI015',
      supplier: youpin.name, lineName: youpin.lineName, currency: youpin.currency, country: youpin.country, warehouse: youpin.warehouse,
      buyer: youpin.buyer, account: youpin.account, container: '40HQ', totalContainer: 1, shipmentDate: '2025-11-30', etaDate: '2026-01-02',
      purchaser: '林晓', assistant: '陈悦', operators: 'Jelly', priceListNo: 'PL-DE-1018', remark: '可与 016 合并出货',
      skus: [{ sku: 'KA-EK170-WH', name: '1.7L 不锈钢电热水壶', qty: 300, price: 12.8, kind: '正品' }],
      fees: seedFees([]), feeSnapshot: seedFees([]),
      batches: [{ planId: 'PL015', planNo: 'PP-202511-015', batchNo: 'BT015A', deposit: 384, usedShipmentId: '' }],
      rejectReason: '',
    },
  )
  shipStore.pis.push({
    id: 'PI016', piNo: 'PI-202511-016', status: '订金已支付', supplier: youpin.name, lineName: youpin.lineName, currency: 'USD',
    country: youpin.country, warehouse: youpin.warehouse, priceListNo: 'PL-DE-1012', purchaser: '林晓', buyer: youpin.buyer, account: youpin.account,
    planIds: ['PL016'], planNos: ['PP-202511-016'], skus: baseSku.map(item => ({ ...item, planId: 'PL016', planNo: 'PP-202511-016' })),
    fees: seedFees([{ name: '熏蒸费', amount: 200 }]), goods: 53952, extra: 200, total: 54152, ratio: 20, deposit: 10830.4, balance: 43321.6,
    batches: shipStore.plans[2].batches, paymentId: 'PR016', frozen: true,
  })
  shipStore.payments.push({
    id: 'PR016', number: 'QK-PI-016', type: 'PI订金', status: '已付款', sourceId: 'PI016', sourceNo: 'PI-202511-016',
    supplier: youpin.name, lineName: youpin.lineName, priceListNo: 'PL-DE-1012', currency: 'USD', goods: 53952, deposit: 10830.4, ratio: 20,
    purchaser: '林晓', planIds: ['PL016'], planNos: ['PP-202511-016'], requestAmount: 10830.4, contractName: 'PI-202511-016.pdf',
    attachments: [{ name: '优品盖章合同.pdf', size: 102400 }], remark: '',
  })
}

seed()
