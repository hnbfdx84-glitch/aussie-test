<template>
  <el-dialog :model-value="modelValue" width="70%" :title="props.initialInfo.id ? '编辑采购配件工单' : '新增采购配件工单'"
             :append-to-body="true"
             @close="handleClose"
             destroy-on-close>
    <el-form>
      <purchase-record-info ref="purchaseRecordInfoRef" @handleClose="handleClose"/>
      <el-form-item>
        <el-button type="primary" @click="handleClose">取消</el-button>
        <el-button type="success" @click="savePurchase">保存</el-button>
      </el-form-item>
    </el-form>
  </el-dialog>
</template>
<script setup lang="ts">
import {nextTick, ref, watch} from "vue";
import PurchaseRecordInfo from "@/views/erp/work/purchase/components/purchaseRecordInfo.vue";
import {ElMessage} from "element-plus";

const props = defineProps({
  modelValue: {type: Boolean, default: false},
  initialInfo: {type: Object, default: () => ({})},
});
const emit = defineEmits(['update:modelValue', 'handleClose', 'savePurchaseInfo']);
const purchaseRecordInfoRef = ref();

// destroy-on-close：弹窗内容在打开后才挂载，等挂载后再用最新数据回填一次
watch(() => props.modelValue, async (visible) => {
  if (!visible) {
    return;
  }
  await nextTick();
  await purchaseRecordInfoRef.value?.initWithPurchaseInfo({...props.initialInfo});
});

function handleClose() {
  purchaseRecordInfoRef.value?.resetForm();
  emit('update:modelValue', false);
  emit('handleClose');
}

async function savePurchase() {
  // el-form.validate() 返回 Promise，校验失败是 reject，必须 await 才能用 try/catch 接住
  try {
    await purchaseRecordInfoRef.value?.validate();
  } catch (error) {
    ElMessage.error('请检查采购配件工单信息填写是否正确');
    return;
  }
  // 保存只是暂存，随工单一起提交
  emit('savePurchaseInfo', {...(purchaseRecordInfoRef.value?.state.formModel || {})});
}

defineExpose({});
</script>
