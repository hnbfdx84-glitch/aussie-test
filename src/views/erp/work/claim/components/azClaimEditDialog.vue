<template>
  <el-dialog width="80%" :title="state.row.id ? '编辑A-Z索赔记录' : '新增A-Z索赔记录'" @close="handleClose"
             destroy-on-close>
    <el-form :model="state">
      <claim-info ref="claimInfoRef" :is-edit="state.row.id" :show-alert="!state.row.id" :show-related="true"/>
      <el-form-item>
        <el-button type="primary" @click="handleClose">取消</el-button>
        <el-button type="success" @click="saveRecords">保存</el-button>
      </el-form-item>
    </el-form>
  </el-dialog>
</template>
<script setup lang="ts">
import ClaimInfo from "@/views/erp/work/claim/components/azClaimInfo.vue";
import {inject, reactive, ref, toRefs, watch} from "vue";
import {ElMessage} from "element-plus";
import {addClaimRecords} from "@/api/amazon/order/azClaimRecord";
import {formatDay} from "@/utils/formatDates.js";

const emitter = inject('emitter');
const emit = defineEmits(['handleClose']);
const claimInfoRef = ref();
const state = reactive({
  row: {},
  azAccounts: [],
})
const {
  row,
  azAccounts,
} = toRefs(state);

watch(() => row.value, (newVal) => {
  if (!newVal?.id || !claimInfoRef.value) return
  const formRow = {
    ...newVal,
    orderDate: formatDay(newVal.orderDate),
    claimReceived: formatDay(newVal.claimReceived),
    grantedDate: formatDay(newVal.grantedDate),
    appealDeadline: formatDay(newVal.appealDeadline),
    materialSkus: typeof newVal.materialSku === 'string' && newVal.materialSku
        ? newVal.materialSku.split(',')
        : Array.isArray(newVal.materialSkus) ? [...newVal.materialSkus] : [],
    claimStatus: newVal.claimStatus != null ? String(newVal.claimStatus) : newVal.claimStatus,
  }
  claimInfoRef.value.state.azClaimInfoList = [formRow]
  claimInfoRef.value.state.selectedWorkOrderId = formRow.workOrderId
  claimInfoRef.value.fetchNotRelatedOrder(formRow.orderId)
})

watch(() => azAccounts.value, (newVal, oldVal) => {
  if (newVal.length) {
    claimInfoRef.value.state.azAccounts = newVal
  }
})

function handleClose() {
  claimInfoRef.value?.resetClaimInfoList?.()
  state.row = {}
  emit('handleClose');
}

function saveRecords() {
  try {
    claimInfoRef.value.validate().then(() => {
      claimInfoRef.value.state.azClaimInfoList.forEach(a => {
        a.workOrderId = claimInfoRef.value.state.selectedWorkOrderId
      })
      addClaimRecords(claimInfoRef.value.state.azClaimInfoList).then(res => {
        if (res.code === '201') {
          ElMessage.success('保存成功');
          emitter.emit('refreshAZClaimListPage');
          handleClose()
        } else {
          ElMessage.error(res.msg || '保存失败');
        }
      })
    })
  } catch (error) {
    ElMessage.error('请检查A-Z仓库索赔信息填写是否正确');
    return
  }
}

defineExpose({
  state
})
</script>
