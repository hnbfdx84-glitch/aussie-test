<template>
  <el-dialog width="80%" :title="state.row.id ? '编辑索赔记录' : '新增索赔记录'" @close="handleClose" destroy-on-close>
    <el-form :model="state">
      <claim-info ref="claimInfoRef" :is-edit="state.row.id" :show-alert="!state.row.id"/>
      <el-form-item>
        <el-button type="primary" @click="handleClose">取消</el-button>
        <el-button type="success" @click="saveRecords">保存</el-button>
      </el-form-item>
    </el-form>
  </el-dialog>
</template>
<script setup lang="ts">
import ClaimInfo from "@/views/erp/work/order/components/claimInfo.vue";
import {inject, reactive, ref, toRefs, watch} from "vue";
import {ElMessage} from "element-plus";
import {addClaimRecords} from "@/api/amazon/order/claimRecord";

const emitter = inject('emitter');
const emit = defineEmits(['handleClose']);
const claimInfoRef = ref();
const state = reactive({
  row: {},
})
const {
  row,
} = toRefs(state);

watch(() => row.value, (newVal) => {
  if (!newVal?.id || !claimInfoRef.value) return
  claimInfoRef.value.state.claimInfoList = [{...newVal}]
})

function handleClose() {
  claimInfoRef.value?.resetClaimInfoList?.()
  state.row = {}
  emit('handleClose');
}

function saveRecords() {
  try {
    claimInfoRef.value.validate().then(() => {
      addClaimRecords(claimInfoRef.value.state.claimInfoList).then(res => {
        if (res.code === '201') {
          ElMessage.success('保存成功');
          emitter.emit('refreshClaimListPage');
          handleClose()
        } else {
          ElMessage.error(res.msg || '保存失败');
        }
      })
    }).catch(() => {
      ElMessage.error('请检查仓库索赔信息填写是否正确');
    })
  } catch (error) {
    ElMessage.error('请检查仓库索赔信息填写是否正确');
    return
  }
}

defineExpose({
  state
})
</script>
