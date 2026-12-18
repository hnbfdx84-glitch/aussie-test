# 物流追踪悬浮提示组件 (TrackingPopover)

## 功能说明

这是一个用于显示物流追踪信息的悬浮提示组件。当用户鼠标悬停在物流单号上时，会自动显示该运单的详细物流信息，按时间倒序排列（最新的在最上面）。

## 主要特性

1. **悬浮触发**：鼠标悬停300ms后自动显示物流信息
2. **远程搜索**：自动调用API获取物流追踪数据
3. **倒序显示**：物流信息按时间倒序展示，最新状态优先
4. **加载状态**：显示loading动画，提升用户体验
5. **错误处理**：友好的错误提示
6. **手动刷新**：支持手动刷新物流信息
7. **自定义内容**：通过slot支持自定义显示内容

## 使用方法

### 基础用法

```vue
<template>
  <TrackingPopover :tracking-number="trackingNumber">
    <template #default>
      <el-link type="primary">{{ trackingNumber }}</el-link>
    </template>
  </TrackingPopover>
</template>

<script setup>
import TrackingPopover from '@/components/TrackingPopover.vue'
import { ref } from 'vue'

const trackingNumber = ref('123456789')
</script>
```

### 在订单列表中使用

```vue
<template>
  <el-table-column label="物流单号">
    <template #default="scope">
      <TrackingPopover 
        v-if="scope.row.trackingNumberItem" 
        :tracking-number="scope.row.trackingNumberItem"
      >
        <template #default>
          <el-link
                  :href="`https://www.track718.us/zh-CN/detail?nums=${scope.row.trackingNumberItem}`"
            target="_blank" 
            type="primary"
          >
            {{ scope.row.trackingNumberItem }}
          </el-link>
          <el-icon @click="copyText(scope.row.trackingNumberItem)">
            <DocumentCopy />
          </el-icon>
        </template>
      </TrackingPopover>
    </template>
  </el-table-column>
</template>
```

### 禁用自动加载

```vue
<template>
  <TrackingPopover 
    :tracking-number="trackingNumber"
    :auto-load="false"
    @load-success="handleSuccess"
  >
    <el-button @click="loadTracking">加载物流信息</el-button>
  </TrackingPopover>
</template>

<script setup>
import { ref } from 'vue'

const trackingPopoverRef = ref(null)

function loadTracking() {
  trackingPopoverRef.value.fetchTrackingInfo()
}
</script>
```

## Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| trackingNumber | 物流单号 | String | '' |
| autoLoad | 是否自动加载物流信息 | Boolean | true |

## Events

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| load-success | 加载成功时触发 | (data) - 物流数据 |
| load-error | 加载失败时触发 | (error) - 错误信息 |

## Methods

| 方法名 | 说明 | 参数 |
|--------|------|------|
| fetchTrackingInfo | 获取物流追踪信息 | - |
| refreshTracking | 刷新物流信息 | - |

## API接口配置

组件使用以下API接口获取物流信息：

```javascript
// api/amazon/order/orderListApi.js
function getTrackingInfo(data){ 
  return request.get('/erp/api/v1/logistics/tracking/info', {params: data});
}
```

**请求参数：**
- `trackingNumber`: 物流单号

**返回数据结构（示例）：**
```json
{
  "code": "200",
  "data": {
    "logisticsSteps": [
      {
        "acceptTime": "2024-01-15 10:30:00",
        "remark": "已签收",
        "location": "北京市朝阳区"
      },
      {
        "acceptTime": "2024-01-14 15:20:00",
        "remark": "派送中",
        "location": "北京市朝阳区配送站"
      }
    ]
  }
}
```

如果API返回的数据结构不同，需要修改 `TrackingPopover.vue` 中的数据处理逻辑。

## 样式定制

可以通过覆盖CSS变量来自定义组件样式：

```css
/* 自定义popover样式 */
.tracking-popover {
  padding: 16px !important;
}

/* 自定义时间轴样式 */
.tracking-timeline {
  padding-left: 8px;
}

/* 自定义状态文本样式 */
.status-text {
  font-size: 13px;
  color: var(--el-text-color-primary);
}
```

## 注意事项

1. **API接口**：确保后端已实现 `/erp/api/v1/logistics/tracking/info` 接口
2. **数据结构**：根据实际API返回的数据结构调整组件中的数据解析逻辑
3. **性能优化**：组件使用了300ms的延迟显示，避免频繁请求
4. **错误处理**：建议在父组件中监听 `load-error` 事件进行统一错误处理

## 集成17track（可选）

如果需要直接集成17track API，可以修改 `fetchTrackingInfo` 方法：

```javascript
async function fetchTrackingInfo() {
  // 使用17track API
  const response = await fetch('https://api.17track.net/track/v1/query', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'YOUR_API_KEY'
    },
    body: JSON.stringify({
      numbers: [props.trackingNumber]
    })
  })
  
  const result = await response.json()
  // 处理17track返回的数据
  // ...
}
```

## 更新日志

- **v1.0.0** (2024-01-15)
  - 初始版本发布
  - 支持悬浮显示物流信息
  - 支持倒序展示
  - 支持手动刷新
