<template>
  <el-dialog title="订单操作日志" v-model="dialogVisible" width="600px" :before-close="handleClose">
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
                            :timestamp="log.createTime + ' --- ' + log.opName" placement="top">
            <el-card>
              <h4>{{ log.remark }}</h4>
              <ul class="log-keyword-list" v-if="splitKeyword(log.paramKeyword).length > 0">
                <li v-for="(item, i) in splitKeyword(log.paramKeyword)" :key="i">{{ item }}</li>
              </ul>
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
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import lineApi from '@/api/erp/line/line'

const dialogVisible = ref(false)
const loading = ref(false)
const logList = ref([])

function splitKeyword(paramKeyword) {
  if (!paramKeyword) return []
  return paramKeyword.split('；').filter(item => item.trim() !== '')
}


function show(row) {
  dialogVisible.value = true
  loading.value = true
  logList.value = []
  lineApi.listChooseOpLogByOrderNo({ orderNo: row.orderNo }).then(res => {
    logList.value = res.data || []
  }).catch(e => {
    ElMessage.error('获取订单日志失败')
  }).finally(() => {
    loading.value = false
  })
}

function handleClose() {
  dialogVisible.value = false
  logList.value = []
}

defineExpose({ show })
</script>



<style scoped>
.order_log {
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
.log-keyword-list {
  margin: 6px 0 0;
  padding-left: 18px;
}
.log-keyword-list li {
  font-size: 13px;
  line-height: 1.6;
  color: #666;
  word-break: break-all;
}
</style>