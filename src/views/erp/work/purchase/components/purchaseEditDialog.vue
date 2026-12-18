<template>
  <el-dialog :model-value="modelValue" width="70%"
             :title="state.row.id ? '编辑采购配件工单' : '新增采购配件工单'" @close="handleClose"
             destroy-on-close>
    <el-form :model="state">
      <purchase-record-info ref="purchaseRecordInfoRef" @handleClose="handleClose"/>
      <el-form-item>
        <el-button type="primary" @click="handleClose">取消</el-button>
        <el-button type="success" :loading="state.saving" @click="savePurchase">保存</el-button>
      </el-form-item>
    </el-form>
  </el-dialog>
</template>
<script setup lang="ts">
import {inject, nextTick, reactive, ref, watch} from "vue";
import {ElMessage} from "element-plus";
import {savePurchaseTicket} from "@/api/amazon/order/purchaseTicket.js";
import PurchaseRecordInfo from "@/views/erp/work/purchase/components/purchaseRecordInfo.vue";

const props = defineProps({modelValue: {type: Boolean, default: false}});
const emit = defineEmits(['update:modelValue', 'handleClose', 'refreshPurchaseListPage']);
const emitter = inject<{ emit: (event: string) => void }>('emitter');
const purchaseRecordInfoRef = ref();
const state = reactive({
  row: {} as Record<string, any>,
  saving: false,
});

function initWithRow() {
  if (!purchaseRecordInfoRef.value || !state.row?.id) {
    return;
  }
  purchaseRecordInfoRef.value.initWithPurchaseInfo({...state.row});
}

// 只在整行被替换时回填；deep 会让改配件列表误触发 init → fillLineIdsIfMissing
watch(() => state.row, initWithRow);

// destroy-on-close 下弹窗内容在打开后才挂载，打开后需再补一次回填
watch(() => props.modelValue, async (visible) => {
  if (!visible) {
    return;
  }
  await nextTick();
  initWithRow();
});

function handleClose() {
  state.row = {};
  purchaseRecordInfoRef.value?.resetForm();
  emit('update:modelValue', false);
  emit('handleClose');
}

async function savePurchase() {
  if (state.saving) {
    return;
  }
  state.saving = true;

  try {
    try {
      await purchaseRecordInfoRef.value.validate();
    } catch (error) {
      ElMessage.error('请检查采购配件工单信息填写是否正确');
      return;
    }

    const params = {...purchaseRecordInfoRef.value.state.formModel}
    try {
      const res = await savePurchaseTicket(params);
      if (res.code === '201') {
        ElMessage.success('保存成功');
        emitter?.emit('refreshPurchaseListPage');
        handleClose();
      } else {
        ElMessage.error(res.msg || '保存失败');
      }
    } catch (error) {
      ElMessage.error('保存失败');
    }
  } finally {
    state.saving = false;
  }
}

defineExpose({
  state,
});
</script>
