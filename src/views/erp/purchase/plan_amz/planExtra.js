const STORAGE_KEY = 'erp_purchase_plan_extra_v1'

export const FEE_ITEMS = [
  { name: '熏蒸费', direction: 'add', code: 'fumigationFee' },
  { name: '认证费', direction: 'add', code: 'certificationFee' },
  { name: '旧订单收货差异补款', direction: 'add', code: 'historyOrderFee' },
  { name: '其他A', direction: 'add', code: 'otherFeeA' },
  { name: '售后扣款', direction: 'minus', code: 'afterSaleFee' },
  { name: '退样费', direction: 'minus', code: 'refundSampleFee' },
  { name: '海外仓返工费用', direction: 'minus', code: 'reworkFee' },
  { name: '其他B', direction: 'minus', code: 'otherFeeB' },
]

export const planStatusMap = { 0: '待审核', 1: '审核通过', 2: '驳回', 3: '取消', 4: '草稿', 5: '已下单' }

export function planStatusTag(status) {
  const value = Number(status)
  if (value === 0) return 'primary'
  if (value === 2) return 'warning'
  if (value === 1 || value === 5) return 'success'
  if (value === 3) return 'danger'
  if (value === 4) return 'info'
  return 'info'
}

export function emptyFees() {
  return FEE_ITEMS.map(item => ({ ...item, checked: false, amount: 0 }))
}

export function normalizeFees(source) {
  // 支持数组 [{ code, name, checked, amount, direction }]，也兼容后端扁平字段 { fumigationFee: 10, ... }
  if (source && !Array.isArray(source) && typeof source === 'object') {
    return FEE_ITEMS.map(item => {
      const amount = Number(source[item.code]) || 0
      return { ...item, checked: amount > 0, amount }
    })
  }
  const rows = Array.isArray(source) ? source : []
  return FEE_ITEMS.map(item => {
    const found = rows.find(row => row && (row.code === item.code || row.name === item.name))
    return {
      ...item,
      checked: !!(found && (found.checked || Number(found.amount) > 0)),
      amount: found ? Number(found.amount) || 0 : 0,
    }
  })
}

export function feeAmount(fees = []) {
  return Math.round(fees.reduce((sum, fee) => {
    if (!fee.checked) return sum
    const amount = Number(fee.amount) || 0
    return sum + (fee.direction === 'minus' ? -amount : amount)
  }, 0) * 100) / 100
}

/** 数组格式转合同实体扁平字段（未勾选为 null） */
export function feesToFlat(fees = []) {
  const flat = {}
  FEE_ITEMS.forEach(item => {
    const found = (fees || []).find(row => row && (row.code === item.code || row.name === item.name))
    flat[item.code] = found && found.checked ? (Number(found.amount) || 0) : null
  })
  return flat
}

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
  } catch (error) {
    return {}
  }
}

function writeAll(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function resolvePlanExtra(id, row = {}) {
  const all = readAll()
  const stored = (id && all[String(id)]) || (row.planNo && all['no:' + row.planNo]) || null
  if (stored) {
    return {
      fees: normalizeFees(stored.fees),
      batches: Array.isArray(stored.batches) ? stored.batches : [],
      skus: Array.isArray(stored.skus) ? stored.skus : [],
      piGenerated: !!stored.piGenerated,
      seller: stored.seller || stored.buyer || null,
      buyerParty: stored.buyerParty || null,
    }
  }
  const remoteBatches = row.batchList || row.batches || []
  const remoteSkus = row.purchasePlanSkuList || row.skus || []
  return {
    fees: normalizeFees(row.feeList || row.fees),
    batches: Array.isArray(remoteBatches) ? remoteBatches : [],
    skus: Array.isArray(remoteSkus) ? remoteSkus : [],
    piGenerated: !!(row.piNo || row.piId || row.piGenerated),
    seller: row.seller || row.buyer || null,
    buyerParty: row.buyerParty || null,
  }
}

export function savePlanExtra(id, patch) {
  if (!id && !patch.planNo) return
  const all = readAll()
  const current = (id && all[String(id)]) || (patch.planNo && all['no:' + patch.planNo]) || {}
  const next = {
    fees: patch.fees ? normalizeFees(patch.fees) : (current.fees || emptyFees()),
    batches: patch.batches !== undefined ? patch.batches : (current.batches || []),
    skus: patch.skus !== undefined ? patch.skus : (current.skus || []),
    piGenerated: patch.piGenerated !== undefined ? !!patch.piGenerated : !!current.piGenerated,
    seller: patch.seller !== undefined ? patch.seller : (current.seller || current.buyer || null),
    buyerParty: patch.buyerParty !== undefined ? patch.buyerParty : (current.buyerParty || null),
  }
  if (id) all[String(id)] = next
  if (patch.planNo) all['no:' + patch.planNo] = next
  writeAll(all)
}

export function batchText(batches) {
  if (!batches || !batches.length) return ''
  return batches.map(item => item.batchNo).filter(Boolean).join('、')
}
