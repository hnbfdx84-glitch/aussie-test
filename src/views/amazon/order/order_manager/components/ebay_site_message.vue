<template>
  <el-dialog
      title="eBay站点消息"
      v-model="dialogVisible"
      width="80%"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      @close="handleClose"
  >
    <!-- 基本信息区域 -->
    <el-form :model="siteForm" :rules="baseRules" ref="siteFormRef" class="rma-work-order-form">
      <el-row :gutter="20">
        <el-col>
          <el-form-item label="接收人" prop="recipient" v-if="rowData">
            <el-input v-model="siteForm.recipient" placeholder="请输入接收人" disabled style="width: 100%"/>
          </el-form-item>
          <el-form-item label="平台订单号" prop="orderId" v-else>
            <el-input v-model="siteForm.orderId" placeholder="请输入平台订单号" style="width: 100%"/>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col>
          <el-form-item label="标题" prop="subject">
            <el-input v-model="siteForm.subject" placeholder="请输入标题" style="width: 100%"/>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col>
          <el-form-item label="内容" prop="body">
            <el-input
                v-model="siteForm.body"
                type="textarea"
                :autosize="{ minRows: 3, maxRows: 12 }"
                placeholder="请输入内容"
                show-word-limit
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col>
          <el-form-item label="上传附件" prop="attachments">
            <el-upload
                action="#"
                :auto-upload="false"
                :on-change="handleAttachmentChange"
                :on-remove="handleAttachmentRemove"
                :file-list="siteForm.attachments"
                :limit="1"
                list-type="picture-card"
                :on-preview="previewAttachment"
            >
              <el-icon>
                <Plus/>
              </el-icon>
            </el-upload>
            <div class="upload-tip">
              <p>支持格式：JPG、PNG、GIF</p> <!-- 、MP4、AVI、MOV -->
              <p>文件大小：不超过2MB，最多上传1个文件</p>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button
            type="primary"
            @click="sendMessage"
            :loading="loading"
        >
          发送
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import {h, inject, reactive, ref, toRefs, watch} from 'vue';
import {Plus} from '@element-plus/icons-vue'
import {sendSiteMessage} from '@/api/amazon/order/eBay.js';
import {ElMessage, ElMessageBox} from 'element-plus';

const emitter = inject('emitter');

const state = reactive({
  dialogVisible: false,
  rowData: {},
  loading: false,
  orderIds: [],
  siteForm: {
    // 投诉相关字段
    recipient: '',
    subject: '',
    body: '',
    orderId: '',
    attachments: []
  },
})
const {
  dialogVisible, rowData, siteForm, loading
} = toRefs(state);
const emit = defineEmits(['close']);

const siteFormRef = ref(null);

const baseRules = {
  subject: [
    {required: true, message: '请输入标题', trigger: 'blur'}
  ],
  body: [
    {required: true, message: '请输入内容', trigger: 'blur'}
  ],
  orderId: [
    {required: true, message: '请输入平台订单号', trigger: 'blur'}
  ],
};

watch(() => dialogVisible.value, (newVal) => {
  if (newVal && rowData.value) {
    siteForm.value.recipient = rowData.value.name + "【" + rowData.value.orderId + "】";
  } else if (newVal && state.orderIds.length > 0) {
    siteForm.value.recipient = state.orderIds.map(row => row.name + "【" + row.orderId + "】").join(',');
    siteForm.value.orderId = state.orderIds.map(row => row.orderId).join(',');
  }
})

const handleClose = () => {
  dialogVisible.value = false;
  state.loading = false;
  state.orderIds = [];
  siteForm.value = {
    recipient: '',
    subject: '',
    body: '',
    orderId: '',
    attachments: [],
  };
  emit('close');
};

function sendMessage() {
  state.loading = true;
  const params = {
    orderId: rowData.value ? rowData.value.orderId : siteForm.value.orderId,
    subject: siteForm.value.subject,
    body: siteForm.value.body,
  }
  sendSiteMessage(params, siteForm.value.attachments).then(res => {
    if (res.data && res.data.toString().length > 0) {
      ElMessage.error(res.data);
    } else {
      ElMessage.success('发送成功');
    }
    handleClose();
  }).finally(() => {
    state.loading = false;
  })
}


// 处理附件上传
const handleAttachmentChange = (file, fileList) => {
  // 检查文件类型
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
  if (!allowedTypes.includes(file.raw.type)) {
    ElMessage.error('只支持图片文件');
    return false;
  }

  // 检查文件大小（限制2MB）
  const maxSize = 2 * 1024 * 1024;
  if (file.raw.size > maxSize) {
    ElMessage.error('文件大小不能超过2MB');
    return false;
  }

  // 创建预览URL
  file.url = URL.createObjectURL(file.raw);
  siteForm.value.attachments = fileList;
};

// 处理附件删除
const handleAttachmentRemove = (file, fileList) => {
  siteForm.value.attachments = fileList;
  // 释放预览URL
  if (file.url) {
    URL.revokeObjectURL(file.url);
  }
};

// 预览附件
const previewAttachment = (file) => {
  if (file.raw.type.startsWith('image/')) {
    // 图片预览
    ElMessageBox({
      title: '图片预览',
      message: h('div', {style: 'text-align: center;'}, [
        h('img', {
          src: file.url,
          style: 'max-width: 100%; max-height: 400px; object-fit: contain;'
        })
      ]),
      showCancelButton: false,
      confirmButtonText: '关闭'
    });
  } else if (file.raw.type.startsWith('video/')) {
    // 视频预览
    ElMessageBox({
      title: '视频预览',
      message: h('div', {style: 'text-align: center;'}, [
        h('video', {
          src: file.url,
          controls: true,
          style: 'max-width: 100%; max-height: 400px;'
        })
      ]),
      showCancelButton: false,
      confirmButtonText: '关闭'
    });
  }
};

defineExpose({
  state
})
</script>

<style scoped>

.form-section-card {
  margin-bottom: 20px;
}

/* 订单信息卡片固定定位 */
.form-section-card:first-child {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.rma-work-order-form {
  margin-top: 20px;
  position: relative;
  z-index: 1;
}

.section-header {
  display: flex;
  align-items: center;
  font-weight: 600;
  color: #303133;
}

.section-header .el-icon {
  margin-right: 8px;
  color: #409eff;
}

.upload-tip {
  margin-left: 10px;
  color: #909399;
  font-size: 12px;
}

.upload-tip p {
  margin: 2px 0;
}

:deep(.el-upload--picture-card) {
  width: 100px;
  height: 100px;
  line-height: 100px;
}

:deep(.el-upload-list--picture-card .el-upload-list__item) {
  width: 100px;
  height: 100px;
}
</style>