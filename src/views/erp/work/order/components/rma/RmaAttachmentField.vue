<template>
  <div v-if="mode === 'upload'">
    <el-upload
        action="#"
        :auto-upload="false"
        :on-change="onAttachmentChange"
        :on-remove="onAttachmentRemove"
        :file-list="modelValue"
        :limit="limit - savedUrls.length"
        list-type="picture-card"
        :on-preview="previewAttachment"
        drag
        multiple
    >
      <el-icon class="el-icon--upload">
        <upload-filled/>
      </el-icon>
      <div class="el-upload__text">
        点击上传或拖拽文件到此处
      </div>
      <div class="el-upload__tip">
        支持图片格式：JPG、PNG、GIF；文件大小：不超过10MB
        <br>支持视频格式：MP4、AVI、MOV；文件大小：不超过30MB
        <br>最多上传10个文件
      </div>
    </el-upload>
  </div>
  <div v-else>
    <div v-if="savedUrls && savedUrls.length" class="attachments-scroll">
      <div
          v-for="(url, idx) in savedUrls"
          :key="url"
          class="preview-thumb"
          style="position: relative; display: inline-block; margin-right: 8px;"
      >
        <el-image
            v-if="!isVideo(url)"
            :src="url"
            :preview-src-list="savedUrls"
            :initial-index="idx"
            fit="cover"
            hide-on-click-modal
            style="width:60px;height:60px;border-radius:4px;cursor:pointer;"
        />
        <video v-else :src="url" style="width:60px;height:60px;border-radius:4px;cursor:pointer;"
               @click="emit('video-click', url)"/>
        <el-icon
            class="delete-icon"
            style="position: absolute; top: -8px; right: -8px; cursor: pointer; color: #f56c6c; background: #fff; border-radius: 50%;"
            @click="emit('remove-saved', idx)"
        >
          <close/>
        </el-icon>
      </div>
    </div>
    <div v-else>
      <span style="color: #8c8c8c">暂无附件</span>
    </div>
  </div>
</template>

<script setup>
import {ref, watch} from 'vue';
import {Close, UploadFilled} from '@element-plus/icons-vue';
import {useRmaAttachments} from '@/views/erp/work/order/composables/useRmaWorkOrderForm.js';

/**
 * 工单附件字段（上传 + 已存附件回显）。
 *
 * 使用位置：
 * - add / rma_dialog：只用 mode="upload"；
 * - edit / copy：mode="readonly" 回显服务端附件 + mode="upload" 继续追加；
 * - details 页不使用（它的附件区是 80px 图片/视频分组列表，形态不同）。
 *
 * 待上传文件通过 v-model 与页面 rmaForm.attachments 双向同步，所以 saveOrder 里读
 * rmaForm.value.attachments 的写法不变；已存附件走 savedUrls，与待上传列表互不干扰。
 *
 * props：
 * - modelValue：待上传文件列表（同时作为 el-upload 的 file-list）
 * - savedUrls：服务端已保存的附件 URL，只读回显用，并从 limit 里扣减
 * - mode：'upload'（默认）| 'readonly'
 * - limit：文件总数上限，实际可再选数量 = limit - savedUrls.length
 *
 * emits：
 * - update:modelValue：上传/删除后回写文件列表
 * - video-click：只读模式点视频缩略图，由页面打开视频弹窗
 * - remove-saved：只读模式点删除角标，由页面从 attachmentUrls 里移除（index 为下标）
 */
const props = defineProps({
  modelValue: {
    type: Array,
    default: () => [],
  },
  savedUrls: {
    type: Array,
    default: () => [],
  },
  mode: {
    type: String,
    default: 'upload',
  },
  limit: {
    type: Number,
    default: 10,
  },
});

const emit = defineEmits(['update:modelValue', 'video-click', 'remove-saved']);

// 复用附件的压缩/移除逻辑，需要以表单对象的形式喂给它（组件内持一个临时 form）
const localForm = ref({attachments: []});
watch(() => props.modelValue, (list) => {
  localForm.value.attachments = list || [];
}, {immediate: true});

const {handleAttachmentChange, handleAttachmentRemove, previewAttachment} = useRmaAttachments({form: localForm});

// useRmaAttachments 内部是异步压缩后替换 attachments 数组，所以必须等 then 再回写 v-model
function onAttachmentChange(file) {
  handleAttachmentChange(file).then(() => {
    emit('update:modelValue', localForm.value.attachments);
  });
}

function onAttachmentRemove(file, fileList) {
  handleAttachmentRemove(file, fileList);
  emit('update:modelValue', localForm.value.attachments);
}

// 只读回显时按扩展名区分图片/视频：视频给页面发 video-click，图片用 el-image 自带预览
function isVideo(url) {
  const ext = url.split('.').pop().toLowerCase();
  return ext === 'mp4' || ext === 'avi' || ext === 'mov';
}
</script>
