<template>
    <el-dialog v-model="dialogVisible" title="自定义订单号" width="760px" :close-on-click-modal="false"
        :close-on-press-escape="false" @close="handleClose">
        <div class="change-order-item-id-container">
            <div class="batch-edit-top-stat">
                当前共选择了 {{ orderList.length }} 个订单
            </div>

            <div class="order-rule-tip">
                <el-icon class="tip-icon">
                    <WarningFilled />
                </el-icon>
                <span class="tip-text">
                    自定义订单号填写指引："订单号" + _N1(第一次改) / _N2(第二次改)，以此类推，默认填充"订单号" + "_N1"
                </span>
            </div>

            <div class="order-list">
                <div class="order-row order-row-header">
                    <span>订单号</span>
                    <span>自定义订单号</span>
                </div>

                <div v-for="(order, index) in orderList" :key="order.id || order.orderItemId || index" class="order-row">
                    <div class="order-id">{{ order.orderItemId }}</div>
                    <el-input v-model.trim="order.customOrderItemId" placeholder="请输入自定义订单号" clearable />
                </div>
            </div>
        </div>

        <template #footer>
            <span class="dialog-footer">
                <el-button @click="handleClose">取消</el-button>
                <el-button type="primary" :loading="loading" @click="handleConfirm">确认</el-button>
            </span>
        </template>
    </el-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { WarningFilled } from '@element-plus/icons-vue'

const props = defineProps({
    modelValue: {
        type: Boolean,
        default: false
    },
    selectedOrders: {
        type: Array,
        default: () => []
    },
    loading: {
        type: Boolean,
        default: false
    }
})

const emit = defineEmits(['update:modelValue', 'confirm'])

const dialogVisible = ref(false)
const orderList = ref([])

watch(
    () => props.modelValue,
    (val) => {
        dialogVisible.value = val
        if (val) {
            initOrderList()
        }
    }
)

watch(dialogVisible, (val) => {
    emit('update:modelValue', val)
})

function initOrderList() {
    orderList.value = props.selectedOrders.map(order => {
        const sourceOrderNo = order.orderItemId || order.orderId || ''
        return {
            id: order.id,
            orderId: order.orderId || '',
            orderItemId: order.orderItemId || '',
            customOrderItemId: getNextCustomOrderItemId(sourceOrderNo)
        }
    })
}

function getNextCustomOrderItemId(sourceOrderNo) {
    if (!sourceOrderNo) {
        return ''
    }
    const match = sourceOrderNo.match(/^(.*)_N(\d+)$/)
    if (!match) {
        return `${sourceOrderNo}_N1`
    }
    const [, baseOrderNo, currentIndex] = match
    return `${baseOrderNo}_N${Number(currentIndex) + 1}`
}

function handleConfirm() {
    if (!orderList.value.length) {
        ElMessage.warning('请选择要操作的订单')
        return
    }

    const hasEmptyCustomOrderItemId = orderList.value.some(item => !item.customOrderItemId)
    if (hasEmptyCustomOrderItemId) {
        ElMessage.warning('请先填写完所有订单的自定义订单号')
        return
    }

    const payload = orderList.value.map(item => ({
        id: item.id,
        orderId: item.orderId,
        orderItemId: item.orderItemId,
        customOrderItemId: item.customOrderItemId
    }))
    emit('confirm', payload)
}

function handleClose() {
    dialogVisible.value = false
    orderList.value = []
}
</script>

<style scoped>
.change-order-item-id-container {
    max-height: 560px;
    overflow-y: auto;
}

.batch-edit-top-stat {
    background: var(--el-color-primary-light-9);
    border: 1px solid var(--el-color-primary-light-7);
    border-radius: 4px;
    padding: 8px 12px;
    margin-bottom: 12px;
    color: var(--el-color-primary);
    font-weight: 500;
    text-align: center;
    font-size: 13px;
}

.order-list {
    border: 1px solid var(--el-border-color-light);
    border-radius: 6px;
    overflow: hidden;
}

.order-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    align-items: center;
    padding: 10px 12px;
    border-bottom: 1px solid var(--el-border-color-lighter);
}

.order-row:last-child {
    border-bottom: none;
}

.order-row-header {
    background: var(--el-fill-color-lighter);
    font-size: 13px;
    font-weight: 600;
    color: var(--el-text-color-primary);
}

.order-rule-tip {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 10px 12px;
    font-size: 12px;
    color: #7c5a2f;
    background: #fff8e6;
    border: 1px solid #f6d7a6;
    border-radius: 6px;
    margin-bottom: 10px;
}

.tip-icon {
    color: #f59e0b;
    font-size: 14px;
    margin-top: 2px;
    flex-shrink: 0;
}

.tip-text {
    font-size: 13px;
    line-height: 1.6;
}

.order-id {
    color: var(--el-color-primary);
    font-size: 13px;
    word-break: break-all;
}

@media (max-width: 768px) {
    .order-row {
        grid-template-columns: 1fr;
        gap: 8px;
    }
}
</style>
