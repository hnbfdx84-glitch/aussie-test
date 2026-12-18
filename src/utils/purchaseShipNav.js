import router from '@/router/index.js'
import { purchaseShipRouteMap } from '@/router/modules/purchaseShip.js'

/**
 * 按路由键打开采购船务页面。Vue 文件只传 key 和业务参数，不写路径。
 */
export function openPurchaseShip(key, query = {}) {
  const item = purchaseShipRouteMap[key]
  if (!item) {
    return
  }
  const title = query.title || (query.bizNo ? `${item.title} ${query.bizNo}` : item.title)
  const rest = { ...query }
  delete rest.title
  const resolved = router.resolve({ name: item.name })
  router.push({
    name: item.name,
    query: {
      ...rest,
      title,
      path: resolved.path,
    },
  })
}
