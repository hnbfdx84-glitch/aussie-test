<!--
  下载中心抽屉（新建组件，勿改 download_dialog.vue）
  - 顶栏入口：HeaderAvatar
  - 列表字段 bizName / fileName / createdAt 来自任务表
  - WS msgType=downloadTask 刷新；有未读角标任务时 30s 轮询兜底
-->
<template>
  <el-drawer v-model="visible" title="下载中心" size="900px" :destroy-on-close="false" @open="onOpen">
    <el-table :data="list" v-loading="loading" size="small" style="width: 100%">
      <el-table-column label="模块" min-width="130" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.bizName || row.bizType || "-" }}
        </template>
      </el-table-column>
      <el-table-column prop="fileName" label="文件名" min-width="140" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.fileName || row.bizName || row.bizType }}
        </template>
      </el-table-column>
      <el-table-column label="创建时间" width="160">
        <template #default="{ row }">
          {{ dateTimesFormat(row.createdAt) }}
        </template>
      </el-table-column>
      <el-table-column label="过期时间" width="160">
        <template #default="{ row }">
          {{ row.expireAt ? dateTimesFormat(row.expireAt) : "-" }}
        </template>
      </el-table-column>
      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag v-if="row.status === 'queued'" type="info">排队中</el-tag>
          <el-tag v-else-if="row.status === 'running'" type="warning">生成中</el-tag>
          <el-tag v-else-if="row.status === 'success'" type="success">已完成</el-tag>
          <el-tag v-else-if="row.status === 'failed'" type="danger">失败</el-tag>
          <el-tag v-else-if="row.status === 'expired'" type="info">已过期</el-tag>
          <el-tag v-else type="info">{{ row.status }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button v-if="row.status === 'success'" link type="primary" @click="handleDownload(row)">下载</el-button>
          <el-button v-if="row.status === 'queued'" link type="warning" @click="handleCancel(row)">取消</el-button>
          <el-button v-if="row.status !== 'running'" link type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div v-if="list.some(i => i.status === 'failed' && i.errorMsg)" class="error-tips">
      <div v-for="row in list.filter(i => i.status === 'failed' && i.errorMsg)" :key="row.id" class="text-red">
        {{ row.fileName || row.bizName || row.bizType }}：{{ row.errorMsg }}
      </div>
    </div>
    <div class="footer">
      <el-button @click="loadList" :loading="loading">刷新</el-button>
    </div>
  </el-drawer>
</template>

<script setup>
import {onBeforeUnmount, onMounted, ref} from "vue";
import {ElMessage} from "element-plus";
import downloadCenterApi from "@/api/erp/common/downloadCenterApi.js";
import downloadhandler from "@/utils/download-handler.js";
import {useWebSocketStore} from "@/api/erp/ws/websocketService";
import {dateTimesFormat} from "@/utils/index.js";
import {DOWNLOAD_CENTER_WAKE_EVENT} from "@/utils/download-center-export.js";

const visible = ref(false);
const loading = ref(false);
const list = ref([]);
let pollTimer = null;
let unsubscribeWs = null;
const emit = defineEmits(["count-change"]);

function show() {
  visible.value = true;
}

function onOpen() {
  loadList();
}

function loadList() {
  loading.value = true;
  downloadCenterApi.listTasks({current: 1, size: 50}).then(res => {
    list.value = res.data || [];
    // 角标数量走后端 running-count（含未下载的已完成任务），数量为 0 时顶栏隐藏角标
    refreshCount();
  }).finally(() => {
    loading.value = false;
  });
}

function refreshCount() {
  downloadCenterApi.runningCount().then(res => {
    const count = (res.data && res.data.count) || 0;
    emit("count-change", count);
    syncPollByCount(count);
  }).catch(() => {
  });
}

/** 有排队/生成中/未下载完成任务才轮询；否则停掉，靠提交唤醒 / WS 再拉起 */
function syncPollByCount(count) {
  if (count > 0) {
    startPoll();
  } else {
    stopPoll();
  }
}

function startPoll() {
  if (pollTimer) {
    return;
  }
  pollTimer = setInterval(() => {
    if (visible.value) {
      loadList();
    } else {
      refreshCount();
    }
  }, 30000);
}

function stopPoll() {
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
}

function onWake() {
  refreshCount();
}

/** storageType=oss 走签名 URL；local 走 blob 流式下载 */
function handleDownload(row) {
  if (row.storageType === "oss") {
    downloadCenterApi.getSignedUrl(row.id).then(res => {
      const url = res.data && res.data.url;
      if (url) {
        window.open(url, "_blank");
        refreshCount();
      } else {
        ElMessage.error("获取下载链接失败");
      }
    });
    return;
  }
  downloadCenterApi.downloadLocalFile(row.id).then(res => {
    // request 拦截器对 blob 已直接返回文件体，勿再取 .data（否则会得到 undefined 写成 9 字节文件）
    downloadhandler.downloadSuccess(res, row.fileName || "download.zip");
    // 后端已写 downloaded_at，刷新角标
    refreshCount();
  }).catch(e => {
    downloadhandler.downloadFail(e);
  });
}

function handleCancel(row) {
  downloadCenterApi.cancelTask(row.id).then(() => {
    ElMessage.success("已取消");
    loadList();
  });
}

function handleDelete(row) {
  downloadCenterApi.deleteTask(row.id).then(() => {
    ElMessage.success("已删除");
    loadList();
  });
}

onMounted(() => {
  refreshCount();
  window.addEventListener(DOWNLOAD_CENTER_WAKE_EVENT, onWake);
  const ws = useWebSocketStore();
  unsubscribeWs = ws.onMessage((data) => {
    if (data && data.msgType === "downloadTask") {
      if (data.status === "success") {
        ElMessage.success(`下载任务完成：${data.fileName || ""}`);
      } else if (data.status === "failed") {
        ElMessage.error(`下载任务失败：${data.errorMsg || data.fileName || ""}`);
      }
      if (visible.value) {
        loadList();
      } else {
        refreshCount();
      }
    }
  });
});

onBeforeUnmount(() => {
  stopPoll();
  window.removeEventListener(DOWNLOAD_CENTER_WAKE_EVENT, onWake);
  if (unsubscribeWs) {
    unsubscribeWs();
  }
});

defineExpose({show, refreshCount, loadList});
</script>

<style scoped>
.footer {
  margin-top: 12px;
  text-align: right;
}

.error-tips {
  margin-top: 8px;
  font-size: 12px;
}

.text-red {
  color: #f56c6c;
  margin-bottom: 4px;
}
</style>
