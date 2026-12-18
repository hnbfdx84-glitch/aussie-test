<template>
  <el-dialog
      v-model="visible"
      :title="dialogTitle"
      width="90%"
      top="4vh"
      destroy-on-close
      class="attachment-preview-dialog"
      @closed="handleClosed"
  >
    <div class="preview-layout">
      <div class="file-side" v-if="normalizedFiles.length > 1">
        <div
            v-for="(file, index) in normalizedFiles"
            :key="file.key"
            class="file-item"
            :class="{ active: index === activeIndex }"
            @click="activeIndex = index"
        >
          <div class="file-name" :title="file.name">{{ file.name }}</div>
          <div class="file-ext">{{ (file.ext || 'file').toUpperCase() }}</div>
        </div>
      </div>

      <div class="preview-main" v-loading="loading">
        <div class="preview-toolbar">
          <span class="current-name" :title="currentFile?.name">{{ currentFile?.name || '暂无附件' }}</span>
          <el-space>
            <el-button
                type="danger"
                :icon="Delete"
                :disabled="!canDelete"
                :loading="deleting"
                @click="confirmDelete"
            >删除</el-button>
            <el-button
                type="primary"
                :icon="Download"
                :disabled="!currentFile?.url"
                :loading="downloading"
                @click="downloadCurrent"
            >下载</el-button>
            <el-button
                :disabled="!currentFile?.url"
                @click="openInNewTab"
            >新窗口打开</el-button>
          </el-space>
        </div>

        <div class="preview-body" v-if="currentFile?.url">
          <iframe
              v-if="previewMode === 'pdf' || previewMode === 'office'"
              class="preview-frame"
              :src="previewSrc"
              frameborder="0"
          />
          <pre v-else-if="previewMode === 'txt'" class="preview-text">{{ textContent }}</pre>
          <img v-else-if="previewMode === 'image'" class="preview-image" :src="currentFile.url" alt="preview"/>
          <div v-else class="preview-empty">
            <el-empty :description="unsupportedTip">
              <el-button type="primary" :icon="Download" :loading="downloading" @click="downloadCurrent">下载文件</el-button>
            </el-empty>
          </div>
        </div>
        <el-empty v-else description="暂无附件可预览"/>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import {computed, ref, watch} from 'vue'
import {Delete, Download} from '@element-plus/icons-vue'
import {ElMessage, ElMessageBox} from 'element-plus'
import contractPaymentApi from '@/api/erp/purchase/contract/contractPaymentApi.js'

const props = defineProps({
  modelValue: {type: Boolean, default: false},
  title: {type: String, default: '附件预览'},
  /** [{ id, name, url }] 或单个 { id, name, url } */
  files: {type: [Array, Object], default: () => []},
  /** 是否允许删除附件 */
  deletable: {type: Boolean, default: true},
})
const emit = defineEmits(['update:modelValue', 'deleted'])

const loading = ref(false)
const downloading = ref(false)
const deleting = ref(false)
const activeIndex = ref(0)
const textContent = ref('')
const localFiles = ref([])

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const normalizedFiles = computed(() => localFiles.value)

const currentFile = computed(() => normalizedFiles.value[activeIndex.value] || null)
const dialogTitle = computed(() => props.title || '附件预览')
const canDelete = computed(() => props.deletable && !!currentFile.value?.id)

const previewMode = computed(() => {
  const ext = currentFile.value?.ext || ''
  if (['pdf'].includes(ext)) return 'pdf'
  if (['txt', 'log', 'csv', 'md', 'json', 'xml'].includes(ext)) return 'txt'
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp'].includes(ext)) return 'image'
  if (['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx'].includes(ext)) return 'office'
  return 'unsupported'
})

const previewSrc = computed(() => {
  const url = currentFile.value?.url
  if (!url) return ''
  if (previewMode.value === 'pdf') return url
  if (previewMode.value === 'office') {
    return `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(url)}`
  }
  return url
})

const unsupportedTip = computed(() => {
  const ext = (currentFile.value?.ext || '').toUpperCase()
  return ext ? `暂不支持在线预览 ${ext} 文件，请下载后查看` : '暂不支持在线预览该文件，请下载后查看'
})

watch(() => props.modelValue, (open) => {
  if (!open) return
  syncLocalFiles()
  activeIndex.value = 0
  loadTextIfNeeded()
})

watch(() => props.files, () => {
  if (!props.modelValue) return
  const currentId = currentFile.value?.id
  const currentUrl = currentFile.value?.url
  syncLocalFiles()
  if (!normalizedFiles.value.length) {
    activeIndex.value = 0
    return
  }
  const keepIndex = normalizedFiles.value.findIndex(item =>
      (currentId && item.id === currentId) || (currentUrl && item.url === currentUrl))
  activeIndex.value = keepIndex >= 0 ? keepIndex : Math.min(activeIndex.value, normalizedFiles.value.length - 1)
}, {deep: true})

watch([activeIndex, () => currentFile.value?.url], () => {
  if (props.modelValue) loadTextIfNeeded()
})

function syncLocalFiles(){
  const raw = props.files
  const list = Array.isArray(raw) ? raw : (raw ? [raw] : [])
  localFiles.value = list
      .map((item, index) => {
        const url = String(item?.url || '').trim()
        if (!url) return null
        const name = String(item?.name || item?.fileName || guessNameFromUrl(url) || `附件${index + 1}`).trim()
        const ext = getExt(name) || getExt(url) || String(item?.fileExt || '').toLowerCase()
        return {
          key: `${item?.id || url}-${index}`,
          id: item?.id || null,
          name,
          url,
          ext,
        }
      })
      .filter(Boolean)
}

function getExt(value){
  const text = String(value || '').split('?')[0].split('#')[0]
  const idx = text.lastIndexOf('.')
  if (idx < 0) return ''
  return text.slice(idx + 1).toLowerCase()
}

function guessNameFromUrl(url){
  try {
    const path = decodeURIComponent(String(url).split('?')[0])
    const parts = path.split('/')
    return parts[parts.length - 1] || ''
  } catch (e) {
    return ''
  }
}

async function loadTextIfNeeded(){
  textContent.value = ''
  if (previewMode.value !== 'txt' || !currentFile.value?.url) return
  loading.value = true
  try {
    const response = await fetch(currentFile.value.url)
    if (!response.ok) throw new Error(`load failed: ${response.status}`)
    textContent.value = await response.text()
  } catch (e) {
    textContent.value = '文本加载失败，请尝试下载后查看。'
  } finally {
    loading.value = false
  }
}

async function downloadCurrent(){
  const file = currentFile.value
  if (!file?.url) {
    ElMessage.warning('暂无附件可下载')
    return
  }
  downloading.value = true
  try {
    const response = await fetch(file.url)
    if (!response.ok) throw new Error(`download failed: ${response.status}`)
    const blob = await response.blob()
    const objectUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = objectUrl
    link.download = file.name || 'attachment'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(objectUrl)
  } catch (e) {
    window.open(file.url, '_blank')
  } finally {
    downloading.value = false
  }
}

function openInNewTab(){
  if (!currentFile.value?.url) return
  window.open(currentFile.value.url, '_blank')
}

async function confirmDelete(){
  const file = currentFile.value
  if (!canDelete.value || !file?.id) {
    ElMessage.warning('当前附件无法删除')
    return
  }
  try {
    await ElMessageBox.confirm(
        `确认删除附件「${file.name}」吗？删除后不可恢复。`,
        '删除确认',
        {
          type: 'warning',
          confirmButtonText: '确定',
          cancelButtonText: '取消',
        },
    )
  } catch (e) {
    return
  }

  deleting.value = true
  try {
    await contractPaymentApi.deleteAttachment(file.id)
    ElMessage.success('附件已删除')
    const removeIndex = activeIndex.value
    localFiles.value = localFiles.value.filter((_, index) => index !== removeIndex)
    if (!localFiles.value.length) {
      activeIndex.value = 0
      visible.value = false
    } else if (activeIndex.value >= localFiles.value.length) {
      activeIndex.value = localFiles.value.length - 1
    }
    emit('deleted', file)
  } catch (e) {
    // request 拦截器已提示
  } finally {
    deleting.value = false
  }
}

function handleClosed(){
  activeIndex.value = 0
  textContent.value = ''
  loading.value = false
  downloading.value = false
  deleting.value = false
  localFiles.value = []
}
</script>

<style scoped>
.preview-layout{
  display: flex;
  gap: 12px;
  min-height: 70vh;
}
.file-side{
  width: 220px;
  flex: none;
  border-right: 1px solid #ebeef5;
  padding-right: 12px;
  overflow: auto;
}
.file-item{
  padding: 10px 12px;
  border-radius: 6px;
  cursor: pointer;
  margin-bottom: 8px;
  background: #f5f7fa;
}
.file-item.active,
.file-item:hover{
  background: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
}
.file-name{
  font-size: 13px;
  line-height: 1.4;
  word-break: break-all;
}
.file-ext{
  margin-top: 4px;
  font-size: 12px;
  color: #909399;
}
.preview-main{
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.preview-toolbar{
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}
.current-name{
  font-weight: 600;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.preview-body{
  flex: 1;
  min-height: 0;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  overflow: hidden;
  background: #fff;
}
.preview-frame{
  width: 100%;
  height: 68vh;
  border: 0;
}
.preview-text{
  margin: 0;
  padding: 16px;
  height: 68vh;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: Consolas, Monaco, monospace;
  font-size: 13px;
  line-height: 1.6;
}
.preview-image{
  display: block;
  max-width: 100%;
  max-height: 68vh;
  margin: 0 auto;
  object-fit: contain;
}
.preview-empty{
  height: 68vh;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
