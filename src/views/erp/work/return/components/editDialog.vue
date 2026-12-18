<template>
  <el-dialog width="80%" :title="state.row.id ? '编辑退件记录' : '新增退件记录'" @close="handleClose"
             destroy-on-close>
    <el-form :model="state">
      <record-info ref="returnInfoRef" :is-edit="Boolean(state.row.id)" @handleClose="handleClose"/>
      <el-form-item>
        <el-button type="primary" @click="handleClose">取消</el-button>
        <el-button type="success" :loading="state.saving" @click="saveRecords">保存</el-button>
      </el-form-item>
    </el-form>
  </el-dialog>
</template>
<script setup lang="ts">
import recordInfo from "@/views/erp/work/return/components/recordInfo.vue";
import {inject, reactive, ref, watch} from "vue";
import {ElMessage} from "element-plus";
import {addReturnRecords} from "@/api/amazon/order/returnRecord";

const emit = defineEmits(['handleClose', 'refreshRecordsListPage']);
const emitter = inject<{emit: (event: string) => void}>('emitter');
const returnInfoRef = ref();
const state = reactive({
  row: {},
  saving: false,
});

watch(() => state.row, (newVal) => {
  if (!returnInfoRef.value) {
    return;
  }
  if (newVal?.id) {
    returnInfoRef.value.initWithReturnInfoList([{...newVal}]);
  } else {
    returnInfoRef.value.resetReturnInfoList();
  }
}, {deep: true});

function handleClose() {
  state.row = {};
  returnInfoRef.value?.resetReturnInfoList?.();
  emit('handleClose');
}

async function saveRecords() {
  if (state.saving) {
    return;
  }
  state.saving = true;

  try {
    let payload: {
      records: Array<{ orderItemId: string }>;
      fileIndexes: number[][];
      files: File[];
    };
    try {
      await returnInfoRef.value.validate();
      payload = returnInfoRef.value.getSubmitPayload();
    } catch (error) {
      ElMessage.error('请检查退件记录信息填写是否正确');
      return;
    }

    const ids = payload.records.map(item => item.orderItemId);
    if (new Set(ids).size !== ids.length) {
      ElMessage.error('ERP订单号不能重复');
      return;
    }

    const formData = new FormData();
    formData.append('request', JSON.stringify({
      records: payload.records,
      fileIndexes: payload.fileIndexes,
    }));
    payload.files.forEach(file => formData.append('files', file));

    try {
      const res = await addReturnRecords(formData);
      if (res.code === '201') {
        ElMessage.success('保存成功');
        emitter?.emit('refreshRecordsListPage');
        emit('refreshRecordsListPage');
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
