/**
 * 采购船务前端路由表。
 * 页面跳转只使用 key，路径和组件路径集中在这里，不写进 Vue 文件。
 * componentPath 与后端菜单 component 字段一致：views/${componentPath}.vue
 */
const catalog = [
  { key: 'workbench', name: 'purchase_ship_workbench', path: 'purchase/ship/workbench', title: '采购船务工作台', componentPath: 'erp/purchaseShip/workbench/index', component: () => import('@/views/erp/purchaseShip/workbench/index.vue') },
  { key: 'plan', name: 'purchase_plan_page', path: 'purchase/plan', title: '采购规划', componentPath: 'erp/purchase/plan_amz/index', component: () => import('@/views/erp/purchase/plan_amz/index.vue') },
  { key: 'pi', name: 'purchase_ship_pi', path: 'purchase/ship/pi', title: 'PI合同', componentPath: 'erp/purchaseShip/pi/index', component: () => import('@/views/erp/purchaseShip/pi/index.vue') },
  { key: 'contract', name: 'purchase_contract_order', path: 'purchase/contract/order', title: '合同列表', componentPath: 'erp/purchase/contract/order/index', component: () => import('@/views/erp/purchase/contract/order/index.vue') },
  { key: 'contractDetail', name: 'purchase_contract_order_detail', path: 'purchase/contract/order/detail', title: '合同详情', componentPath: 'erp/purchase/contract/order/detail/index', component: () => import('@/views/erp/purchase/contract/order/detail/index.vue') },
  { key: 'piEdit', name: 'purchase_ship_pi_edit', path: 'purchase/ship/pi/edit', title: 'PI合同制作', componentPath: 'erp/purchaseShip/pi/edit', component: () => import('@/views/erp/purchaseShip/pi/edit.vue') },
  { key: 'payment', name: 'purchase_ship_payment', path: 'purchase/ship/payment', title: '合同请款', componentPath: 'erp/purchaseShip/payment/index', component: () => import('@/views/erp/purchaseShip/payment/index.vue') },
  { key: 'paymentDetail', name: 'purchase_ship_payment_detail', path: 'purchase/ship/payment/detail', title: '请款单详情', componentPath: 'erp/purchaseShip/payment/detail', component: () => import('@/views/erp/purchaseShip/payment/detail.vue') },
  { key: 'shipment', name: 'purchase_ship_shipment', path: 'purchase/ship/shipment', title: '出货计划', componentPath: 'erp/purchaseShip/shipment/index', component: () => import('@/views/erp/purchaseShip/shipment/index.vue') },
  { key: 'shipmentDetail', name: 'purchase_ship_shipment_detail', path: 'purchase/ship/shipment/detail', title: '出货单详情', componentPath: 'erp/purchaseShip/shipment/detail', component: () => import('@/views/erp/purchaseShip/shipment/detail.vue') },
  { key: 'booking', name: 'purchase_ship_booking', path: 'purchase/ship/booking', title: '订舱计划', componentPath: 'erp/purchaseShip/booking/index', component: () => import('@/views/erp/purchaseShip/booking/index.vue') },
  { key: 'bookingDetail', name: 'purchase_ship_booking_detail', path: 'purchase/ship/booking/detail', title: '订舱计划详情', componentPath: 'erp/purchaseShip/booking/detail', component: () => import('@/views/erp/purchaseShip/booking/detail.vue') },
  { key: 'supplement', name: 'purchase_ship_supplement', path: 'purchase/ship/supplement', title: '补料差异申请', componentPath: 'erp/purchaseShip/supplement/index', component: () => import('@/views/erp/purchaseShip/supplement/index.vue') },
  { key: 'supplementDetail', name: 'purchase_ship_supplement_detail', path: 'purchase/ship/supplement/detail', title: '补料差异详情', componentPath: 'erp/purchaseShip/supplement/detail', component: () => import('@/views/erp/purchaseShip/supplement/detail.vue') },
  { key: 'ci', name: 'purchase_ship_ci', path: 'purchase/ship/ci', title: 'CI合同', componentPath: 'erp/purchaseShip/ci/index', component: () => import('@/views/erp/purchaseShip/ci/index.vue') },
  { key: 'ciDetail', name: 'purchase_ship_ci_detail', path: 'purchase/ship/ci/detail', title: 'CI合同详情', componentPath: 'erp/purchaseShip/ci/detail', component: () => import('@/views/erp/purchaseShip/ci/detail.vue') },
]

export const purchaseShipCatalog = catalog.map(item => ({
  key: item.key,
  name: item.name,
  path: item.path,
  fullPath: `/${item.path}`,
  title: item.title,
  componentPath: item.componentPath,
}))

export const purchaseShipRouteMap = Object.fromEntries(purchaseShipCatalog.map(item => [item.key, item]))

purchaseShipRouteMap.planDetail = {
  key: 'planDetail',
  name: 'purchase_plan_detail',
  title: '采购规划详情',
  componentPath: 'erp/purchase/plan_amz/detail/index',
}

purchaseShipRouteMap.planPi = {
  key: 'planPi',
  name: 'purchase_plan_pi',
  title: '制作PI合同',
  componentPath: 'erp/purchase/plan_amz/detail/pi',
}

export default catalog.map(item => ({
  path: item.path,
  name: item.name,
  meta: { keepAlive: true },
  component: item.component,
  beforeEnter(to) {
    if (to.query.title && to.query.path) return true
    const title = to.query.bizNo ? `${item.title} ${to.query.bizNo}` : item.title
    return {
      name: item.name,
      query: { ...to.query, title, path: `/${item.path}` },
      replace: true,
    }
  },
}))
