<template>
    <el-dialog v-model="dialogVisible" title="更换面单" width="700px" :close-on-click-modal="false"
        :close-on-press-escape="false" @close="handleClose">
        <div class="change-label-container">
            <div class="batch-edit-top-stat">
                当前共选择了 {{ orderList.length }} 个订单
            </div>

            <!-- 订单列表 -->
            <div class="order-list">
                <el-card v-for="(order, index) in orderList" :key="order.orderItemId" class="order-item-card"
                    shadow="hover">
                    <template #header>
                        <div class="order-header">
                            <el-icon>
                                <Document />
                            </el-icon>
                            <span class="order-title">订单 #{{ index + 1 }}</span>
                        </div>
                    </template>

                    <el-form :model="order" label-width="130px" class="order-form">
                        <!-- 订单号 -->
                        <el-form-item label="订单号">
                            <el-input v-model="order.orderItemId" disabled style="border: none; box-shadow: none;" />
                        </el-form-item>

                        <!-- 物流单号 -->
                        <el-form-item label="物流单号">
                            <el-input v-model="order.trackingNumberItem" placeholder="请输入物流单号" clearable />
                        </el-form-item>

                        <!-- 仓库及运输方式选择 -->
                        <el-form-item label="仓库及运输方式选择">
                            <el-radio-group v-model="order.operationType" @change="handleOperationTypeChange(index)">
                                <el-radio :label="1">选择已分配仓库</el-radio>
                                <el-radio :label="2">重新指定仓库</el-radio>
                            </el-radio-group>
                        </el-form-item>

                        <!-- 重新指定仓库时显示 -->
                        <template v-if="order.operationType === 2">
                            <el-form-item label="仓库">
                                <el-select v-model="order.warehouseId" placeholder="请选择仓库"
                                    @change="handleWarehouseChange(index)" style="width: 100%" filterable clearable>
                                    <el-option v-for="warehouse in warehouseList" :key="warehouse.warehouseId"
                                        :label="warehouse.warehouseName" :value="warehouse.warehouseId" />
                                </el-select>
                            </el-form-item>

                            <el-form-item label="运输方式">
                                <el-select v-model="order.logisticsId" placeholder="请先选择仓库"
                                    @change="handleLogisticsChange(index)" style="width: 100%"
                                    :disabled="!order.warehouseId || order.logisticsLoading"
                                    :loading="order.logisticsLoading">
                                    <el-option v-for="logistics in order.logisticsList" :key="logistics.logisticsId"
                                        :label="logistics.logisticsName" :value="logistics.logisticsId" />
                                </el-select>
                            </el-form-item>
                        </template>

                        <!-- 上传Label文件 -->
                        <el-form-item label="上传Label文件">
                            <div class="upload-wrapper">
                                <div class="upload-container">
                                    <el-upload :auto-upload="false"
                                        :on-change="(file, fileList) => handleFileChange(index, file, fileList)"
                                        :on-remove="() => handleFileRemove(index)" :file-list="order.labelFiles"
                                        :show-file-list="false" accept=".pdf,.png,.jpg,.jpeg" class="label-upload">
                                        <template #trigger>
                                            <el-button type="primary" size="small" :icon="Upload">
                                                {{ order.labelFiles.length > 0 ? '重新选择' : '选择文件' }}
                                            </el-button>
                                        </template>
                                    </el-upload>
                                    <span class="upload-tip">
                                        仅支持上传一张PDF文件，重复上传会自动覆盖
                                    </span>
                                </div>
                                <!-- 文件列表 -->
                                <div v-if="order.labelFiles.length > 0" class="file-list">
                                    <div v-for="file in order.labelFiles" :key="file.uid" class="file-item">
                                        <el-icon class="file-icon">
                                            <Document />
                                        </el-icon>
                                        <span class="file-name">{{ file.name }}</span>
                                        <el-icon class="remove-icon" @click="handleFileRemove(index)">
                                            <Close />
                                        </el-icon>
                                    </div>
                                </div>
                            </div>
                        </el-form-item>
                    </el-form>
                </el-card>
            </div>
        </div>

        <template #footer>
            <span class="dialog-footer">
                <el-button @click="handleClose">取消</el-button>
                <el-button type="primary" @click="handleConfirm" :loading="confirmLoading">
                    确认更换
                </el-button>
            </span>
        </template>
    </el-dialog>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Document, Upload, Close } from '@element-plus/icons-vue'
import orderListApi from '@/api/amazon/order/orderListApi.js'

const props = defineProps({
    modelValue: {
        type: Boolean,
        default: false
    },
    selectedOrders: {
        type: Array,
        default: () => []
    }
})

const emit = defineEmits(['update:modelValue', 'confirm'])

const dialogVisible = ref(false)
const confirmLoading = ref(false)
const orderList = ref([])
const warehouseList = ref([])

// 监听 modelValue 变化
watch(() => props.modelValue, (val) => {
    dialogVisible.value = val
    if (val) {
        getWarehouseList()
        initOrderList()
    }
})

// 监听 dialogVisible 变化
watch(dialogVisible, (val) => {
    emit('update:modelValue', val)
})

// 获取仓库列表
async function getWarehouseList() {
    try {
        const res = await orderListApi.getWarehouseListByCountry()
        if (res.code === '200' || res.code === '201') {
            warehouseList.value = res.data.map(item => ({
                warehouseId: item.warehouseId,
                warehouseName: item.warehouseName,
                warehouseCode: item.warehouseCode,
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

// 初始化订单列表
const initOrderList = () => {
    orderList.value = props.selectedOrders.map(order => ({
        id: order.id,
        platformCode: order.platformCode || order.platform,
        orderId: order.orderId,
        orderItemId: order.orderItemId,
        trackingNumberItem: order.trackingNumberItem || '',
        operationType: 1, // 默认选择已分配仓库（1-已分配，2-重新指定）
        warehouseId: order.warehouseId || '',
        warehouse: order.warehouse || '',
        logisticsId: order.logisticsId || '',
        logisticsName: order.shippingMethod || '',
        shoppingCode: order.supplierCode || '',
        logisticsList: [],
        logisticsLoading: false,
        labelFiles: [],
        labelFile: null
    }))
}

// 操作类型改变
const handleOperationTypeChange = (index) => {
    const order = orderList.value[index]
    if (order.operationType === 1) {
        // 恢复到已分配的仓库
        order.logisticsList = []
    } else {
        // 重新指定仓库时，清空仓库和运输方式
        order.warehouseId = ''
        order.warehouse = ''
        order.logisticsId = ''
        order.logisticsName = ''
        order.shoppingCode = ''
        order.logisticsList = []
    }
}

// 运输方式改变
const handleLogisticsChange = (index) => {
    const order = orderList.value[index]
    if (order.logisticsId) {
        // 保存运输方式名称和shoppingCode
        const selectedLogistics = order.logisticsList.find(l => l.logisticsId === order.logisticsId)
        if (selectedLogistics) {
            order.logisticsName = selectedLogistics.logistics
            order.shoppingCode = selectedLogistics.shoppingCode
        }
    } else {
        order.logisticsName = ''
        order.shoppingCode = ''
    }
}

// 仓库改变，获取对应的运输方式
const handleWarehouseChange = async (index) => {
    const order = orderList.value[index]
    // 清空运输方式选择
    order.logisticsId = ''
    order.logisticsName = ''
    order.logistics = ''
    order.shoppingCode = ''
    order.logisticsList = []

    if (!order.warehouseId) {
        order.warehouse = ''
        return
    }

    // 保存仓库名称
    const selectedWarehouse = warehouseList.value.find(w => w.warehouseId === order.warehouseId)
    if (selectedWarehouse) {
        order.warehouse = selectedWarehouse.warehouse
    }

    try {
        order.logisticsLoading = true
        const res = await orderListApi.getLogisticsTypeList({
            warehouseId: order.warehouseId
        })
        if (res.code === '200' || res.code === '201') {
            order.logisticsList = res.data.map(item => ({
                logisticsId: item.logisticsId,
                logisticsName: item.logisticsName,
                logistics: item.logistics,
                shoppingCode: item.shoppingCode // 添加shoppingCode字段
            }))
        } else {
            order.logisticsList = []
            ElMessage.error(res.msg || '获取运输方式失败')
        }
    } catch (error) {
        console.error('获取运输方式失败:', error)
        order.logisticsList = []
        ElMessage.error('获取运输方式失败')
    } finally {
        order.logisticsLoading = false
    }
}

// 文件改变
const handleFileChange = (index, file, fileList) => {
    const order = orderList.value[index]

    // 验证文件大小
    if (file.raw && file.raw.size > 10 * 1024 * 1024) {
        ElMessage.error('文件大小不能超过10MB')
        // 不添加这个文件，保持原有状态
        return
    }

    // 验证文件类型
    const validTypes = ['application/pdf', 'image/png', 'image/jpg', 'image/jpeg']
    if (file.raw && !validTypes.includes(file.raw.type)) {
        ElMessage.error('只支持PDF、PNG、JPG格式的文件')
        // 不添加这个文件，保持原有状态
        return
    }

    // 检查是否是替换操作（之前已经有文件）
    const isReplacing = order.labelFiles.length > 0

    // 只保留最新的一个文件（自动替换之前的文件）
    order.labelFiles = [file]
    order.labelFile = file.raw

    // 如果是替换操作，提示用户
    if (isReplacing) {
        ElMessage.success('文件已替换')
    }
}

// 移除文件
const handleFileRemove = (index) => {
    const order = orderList.value[index]
    order.labelFiles = []
    order.labelFile = null
}

// 确认更换
const handleConfirm = async () => {
    // 验证数据
    for (let i = 0; i < orderList.value.length; i++) {
        const order = orderList.value[i]

        if (!order.trackingNumberItem) {
            ElMessage.warning(`订单 #${i + 1} 请填写物流单号`)
            return
        }

        if (order.operationType === 2) {
            if (!order.warehouseId) {
                ElMessage.warning(`订单 #${i + 1} 请选择仓库`)
                return
            }
            if (!order.logisticsId) {
                ElMessage.warning(`订单 #${i + 1} 请选择运输方式`)
                return
            }
        }

        if (!order.labelFile) {
            ElMessage.warning(`订单 #${i + 1} 请上传Label文件`)
            return
        }
    }

    try {
        confirmLoading.value = true

        // 批量处理每个订单
        const promises = orderList.value.map((order, index) => {
            // 使用 FormData 上传文件
            const formData = new FormData()

            // 添加订单数据
            formData.append('id', order.id)
            formData.append('platformCode', order.platformCode)
            formData.append('orderId', order.orderId)
            formData.append('orderItemId', order.orderItemId)
            formData.append('trackingNumberItem', order.trackingNumberItem)
            formData.append('operationType', order.operationType)

            // 只有重新指定仓库时才添加仓库和物流信息
            if (order.operationType === 2) {
                if (order.warehouseId) formData.append('warehouseId', order.warehouseId)
                if (order.warehouse) formData.append('warehouseName', order.warehouse)
                if (order.logisticsId) formData.append('logisticsId', order.logisticsId)
                if (order.logisticsName) formData.append('logisticsName', order.logisticsName)
                if (order.shoppingCode) formData.append('shoppingCode', order.shoppingCode)
            }

            // 添加label文件
            formData.append('labelFile', order.labelFile)

            // 调用接口，并包装错误处理
            return orderListApi.changeLabel(formData)
                .then(res => ({ success: true, data: res, orderIndex: index, orderItemId: order.orderItemId }))
                .catch(error => ({ success: false, error, orderIndex: index, orderItemId: order.orderItemId }))
        })

        // 等待所有请求完成（使用 allSettled 确保所有请求都执行完）
        const results = await Promise.allSettled(promises)

        // 统计成功和失败的订单
        let successCount = 0
        let failedCount = 0
        const failedOrders = []

        results.forEach(result => {
            if (result.status === 'fulfilled') {
                const response = result.value
                if (response.success && (response.data.code == '200' || response.data.code == '201')) {
                    successCount++
                } else {
                    failedCount++
                    failedOrders.push({
                        orderItemId: response.orderItemId,
                        message: response.error?.message || response.data?.msg || '未知错误'
                    })
                }
            } else {
                failedCount++
                failedOrders.push({
                    message: result.reason?.message || '请求失败'
                })
            }
        })

        // 显示结果
        if (failedCount === 0) {
            ElMessage.success(`成功更换 ${successCount} 个订单的面单`)
            dialogVisible.value = false
            // 触发确认事件，通知父组件刷新
            emit('confirm')
        } else if (successCount === 0) {
            ElMessage.error(`所有订单更换面单失败`)
        } else {
            ElMessage.warning(`成功 ${successCount} 个，失败 ${failedCount} 个`)
            // 部分成功也关闭弹窗并刷新
            dialogVisible.value = false
            emit('confirm')
        }

    } catch (error) {
        console.error('更换面单失败:', error)
        ElMessage.error('更换面单失败')
    } finally {
        confirmLoading.value = false
    }
}

// 关闭弹窗
const handleClose = () => {
    dialogVisible.value = false
    confirmLoading.value = false
    // 清空所有数据
    orderList.value.forEach(order => {
        order.labelFiles = []
        order.labelFile = null
    })
    orderList.value = []
    warehouseList.value = []
}
</script>

<style scoped>
.change-label-container {
    max-height: 650px;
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
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.order-item-card {
    border: 1px solid var(--el-border-color-light);
    border-radius: 6px;
}

.order-item-card :deep(.el-card__header) {
    background: var(--el-fill-color-lighter);
    border-bottom: 1px solid var(--el-border-color-light);
    padding: 8px 12px;
}

.order-item-card :deep(.el-card__body) {
    padding: 12px;
}

.order-header {
    display: flex;
    align-items: center;
    gap: 6px;
    font-weight: 600;
    color: var(--el-text-color-primary);
}

.order-header .el-icon {
    color: var(--el-color-primary);
    font-size: 14px;
}

.order-title {
    font-size: 13px;
}

.order-form {
    padding: 0;
}

.order-form :deep(.el-form-item) {
    margin-bottom: 12px;
}

.order-form :deep(.el-form-item:last-child) {
    margin-bottom: 0;
}

.order-form :deep(.el-form-item__label) {
    font-size: 13px;
    line-height: 32px;
}

.order-form :deep(.el-input),
.order-form :deep(.el-select) {
    font-size: 13px;
}

.order-form :deep(.el-radio-group) {
    font-size: 13px;
}

.order-form :deep(.el-radio__label) {
    font-size: 13px;
}

.upload-wrapper {
    width: 100%;
}

.upload-container {
    display: flex;
    align-items: center;
    gap: 12px;
}

.upload-tip {
    color: var(--el-text-color-secondary);
    font-size: 12px;
    line-height: 1.4;
    flex: 1;
}

.label-upload {
    display: inline-block;
}

.label-upload :deep(.el-upload) {
    display: inline-block;
}

.file-list {
    margin-top: 8px;
}

.file-item {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 10px;
    background: var(--el-fill-color-light);
    border: 1px solid var(--el-border-color);
    border-radius: 4px;
    font-size: 12px;
    transition: all 0.2s;
}

.file-item:hover {
    background: var(--el-fill-color);
}

.file-icon {
    color: var(--el-color-primary);
    font-size: 14px;
    flex-shrink: 0;
}

.file-name {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--el-text-color-regular);
}

.remove-icon {
    color: var(--el-color-danger);
    font-size: 14px;
    cursor: pointer;
    flex-shrink: 0;
    transition: transform 0.2s;
}

.remove-icon:hover {
    transform: scale(1.2);
}

/* 移动端适配 */
@media (max-width: 768px) {
    .change-label-container {
        max-height: 500px;
    }

    .order-form {
        padding: 0;
    }

    .order-form :deep(.el-form-item__label) {
        font-size: 12px;
    }

    .batch-edit-top-stat {
        font-size: 12px;
        padding: 6px 10px;
    }

    .upload-container {
        flex-direction: column;
        align-items: flex-start;
        gap: 6px;
    }

    .upload-tip {
        font-size: 11px;
    }
}
</style>
