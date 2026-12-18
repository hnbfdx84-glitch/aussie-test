<template>
  <el-dialog
      title="取消订单"
      v-model="dialogVisible"
      width="30%"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      @close="handleClose"
  >
    <el-divider/>
    <el-form :model="cancelForm" ref="cancelFormRef" class="cancel-order-form">
      <el-row :gutter="20">
        <el-col>
          <el-form-item label="选择的订单" prop="choosedOrders">
            <el-text truncated>{{ [...new Set(state.rowDatas.map(item => item.orderId))].join(",") }}</el-text>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col>
          <el-form-item label="撤销理由" prop="cancelReason">
            <el-select v-model="cancelForm.cancelReason" placeholder="请选择撤销理由" style="width: 100%">
              <el-option v-for="item in cancelReasons" :key="item.key" :label="item.label" :value="item.key"/>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20" style="background-color: #fef6d5">
        <el-col :span="2">
          <el-form-item>
            <p style="color: red">提示：</p>
          </el-form-item>
        </el-col>
        <el-col :span="22">
          <el-form-item class="notice">
            <p>1、点击[提交]将会立即同步到eBay,可能需要等待一些时间!</p>
            <p>2、已发货订单取消订单后会同步到eBay平台(请谨慎操作)</p>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <template #footer>
      <el-divider/>
      <span class="dialog-footer">
        <el-button
            type="primary"
            @click="submitCancelOrders"
            :loading="loading"
        >
          提交
        </el-button>
        <el-button @click="handleClose">关闭</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import {reactive, ref, toRefs, watch} from 'vue';
import {cancelOrder} from '@/api/amazon/order/eBay.js';
import {ElMessage} from "element-plus";

const state = reactive({
  dialogVisible: false,
  rowDatas: [],
  cancelReasons: [{key: "OUT_OF_STOCK_OR_CANNOT_FULFILL", label: "Out of stock or damaged"},
    {key: "BUYER_ASKED_CANCEL", label: "Buyer asked to cancel"},
    {key: "ADDRESS_ISSUES", label: "Issue with buyer's delivery address"}],
  cancelForm: {
    cancelReason: '',
  },
  loading: false,
})
const {
  dialogVisible, rowDatas, cancelReasons, cancelForm, loading
} = toRefs(state);

const cancelFormRef = ref(null);


watch(dialogVisible, (newValue) => {
  if (newValue) {
    state.cancelForm.cancelReason = state.cancelReasons[1].key
  }
})

const handleClose = () => {
  dialogVisible.value = false;
  cancelForm.value = {
    cancelReason: '',
  };
};


function submitCancelOrders() {
  state.loading = true;
  let params = rowDatas.value.map(item => ({
    orderId: item.orderId,
    cancelReason: cancelForm.value.cancelReason,
    buyerId: item.buyerId,
  }))
  cancelOrder(params).then(res => {
    ElMessage.success('提交成功');
    handleClose();
  }).catch(err => {
    ElMessage.error(err.message);
  }).finally(() => {
    state.loading = false;
  })
}

defineExpose({
  state
})
</script>

<style scoped>

.notice p {
  color: black;
}

.section-header .el-icon {
  margin-right: 8px;
  color: #409eff;
}

.upload-tip p {
  margin: 2px 0;
}
</style>