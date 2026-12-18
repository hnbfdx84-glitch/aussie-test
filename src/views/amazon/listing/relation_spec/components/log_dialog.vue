<template>
    <el-dialog title="SKU配对变更日志" v-model="dialogVisible" width="600px" :before-close="handleClose">
        <div class="order_log">
            <div v-if="loading" class="loading-container">
                <el-skeleton :rows="5" animated />
            </div>

            <div v-else-if="logList.length === 0" style="text-align: center;font-size: 14px">
                <p>暂无日志</p>
            </div>

            <div v-else>
                <el-timeline style="max-width: 600px;">
                    <el-timeline-item v-for="(log, index) in logList" :key="index" color="#0bbd87"
                        :timestamp="dateTimesFormat(log.createTime) + ' --- ' + log.opName" placement="top">
                        <el-card>
                            <h4>{{ log.changeContent }}</h4>
                        </el-card>
                    </el-timeline-item>
                </el-timeline>
            </div>
        </div>

        <template #footer>
            <el-button @click="handleClose">关闭</el-button>
        </template>
    </el-dialog>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import listingApi from '@/api/amazon/listing/listingApi'
import { dateTimesFormat } from '@/utils/index.js';

const dialogVisible = ref(false)
const loading = ref(false)
const logList = ref([])

// 显示弹窗
function show(rowData) {
    dialogVisible.value = true
    loading.value = true
    logList.value = []

    // 调用接口获取配对变更日志数据
    listingApi.getRelationSkuLogList({
        platformCode: rowData.hrnType || rowData.platformCode,
        platformSku: rowData.platformSku
    })
        .then(res => {
            if (res.code === '200' || res.code === '201') {
                logList.value = res.data || []
            } else {
                ElMessage.error(res.msg || '获取配对变更日志失败')
            }
        })
        .catch(error => {
            console.error('获取配对变更日志失败:', error)
            ElMessage.error('获取配对变更日志失败')
        })
        .finally(() => {
            loading.value = false
        })
}

// 关闭弹窗
function handleClose() {
    dialogVisible.value = false
    logList.value = []
}

defineExpose({
    show
})
</script>

<style scoped>
.order_log {
    align-items: center;
    font-size: 20px;
    max-height: 400px;
    overflow-y: auto;
}

.loading-container {
    padding: 20px;
}

:deep(.el-timeline-item__timestamp) {
    color: #666;
    font-size: 12px;
}

:deep(.el-card) {
    border-radius: 4px;
    margin-bottom: 4px;
}

:deep(.el-card__body) {
    padding: 12px;
}

:deep(.el-card) h4 {
    margin: 0;
    font-size: 13px;
    line-height: 1.5;
    color: #333;
    white-space: pre-wrap;
    word-break: break-all;
}
</style>