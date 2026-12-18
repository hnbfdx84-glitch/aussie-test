<template>
  <el-dialog
    title="查件信息"
    v-model="podDialogVisible"
    width="50%"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    @close="handleClose"
  >

    <el-form :model="podForm" ref="podFormRef" class="rma-work-order-form">
      <el-row :gutter="20">
        <el-col>
          <el-form-item label="Tracking Number" prop="trackingNumber">
            <el-input v-model="podForm.trackingNumberItem" placeholder="请输入运单号" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col>
          <el-form-item label="Name" prop="name">
            <el-input v-model="podForm.name" placeholder="请输入收件人姓名" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col>
          <el-form-item label="Phone" prop="phone">
            <el-input v-model="podForm.phone" placeholder="请输入收件人手机号" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col>
          <el-form-item label="Address 1" prop="street1">
            <el-input v-model="podForm.street1" placeholder="请输入收件人地址1" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col>
          <el-form-item label="Address 2" prop="street2">
            <el-input v-model="podForm.street2" placeholder="请输入收件人地址2" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col>
          <el-form-item label="Suburb" prop="city">
            <el-input v-model="podForm.city" placeholder="请输入收件人城市" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col>
          <el-form-item label="Postcode" prop="zipcode">
            <el-input v-model="podForm.zipcode" placeholder="请输入收件人邮编" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col>
          <el-form-item label="State" prop="province">
            <el-input v-model="podForm.province" placeholder="请输入收件人州/省" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col>
          <el-form-item label="Declared value" prop="importDeclaredValue">
            <el-input v-model="podForm.importDeclaredValue" placeholder="请输入申报价值" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col>
          <el-form-item label="Weight：KG" prop="weight">
            <el-input v-model="podForm.weight" placeholder="请输入重量" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col>
          <el-form-item label="Dimension：CM" prop="dimension">
            <el-input v-model="podForm.dimension" placeholder="请输入尺寸" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col>
          <el-form-item label="English product name" prop="materialName">
            <el-input v-model="podForm.materialName" placeholder="请输入英文商品名称" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col>
          <el-form-item label="Reason of query 1" prop="queryReason1">
            <el-input v-model="podForm.queryReason" placeholder="请输入查询原因" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col>
          <el-form-item label="Reason of query 2" prop="queryReason2">
            <el-input v-model="podForm.queryReason2" placeholder="请输入查询原因" style="width: 100%" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button
            type="primary"
            @click="copyData"
            :loading="loading"
        >
          复制
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import {reactive, ref, toRefs, watch} from 'vue';
import orderListApi from '@/api/amazon/order/orderListApi.js';
import Copy_text from "@/utils/copy_text";

const state = reactive({
  podDialogVisible: false,
  rowData:{},
  loading: false,
  podForm:{
    trackingNumberItem: '',
    name: '',
    phone: '',
    street1: '',
    street2: '',
    city: '',
    zipcode: '',
    province: '',
    importDeclaredValue: '',
    weight: '',
    dimension: '',
    materialName: '',
    queryReason: 'Apply for POD with Delivery photos, thanks.',
    queryReason2: 'Where is the parcel? Please expedite the delivery and update ETA.',
  },
})
const { podDialogVisible, rowData, podForm, loading } = toRefs(state);
const emit = defineEmits(['close']);

const podFormRef = ref(null);

watch(podDialogVisible, (newValue) => {
  if (newValue) {
    orderListApi.getOrderPod(rowData.value.orderItemId).then(res=>{
      podForm.value = res.data;
      podForm.value.importDeclaredValue = rowData.value.orderAmount
      podForm.value.queryReason = 'Apply for POD with Delivery photos, thanks.';
      podForm.value.queryReason2 = 'Where is the parcel? Please expedite the delivery and update ETA.';
    })
  }
})

const handleClose = () => {
  podDialogVisible.value = false;
  podForm.value = {
    trackingNumberItem: '',
    name: '',
    phone: '',
    street1: '',
    street2: '',
    city: '',
    zipcode: '',
    province: '',
    importDeclaredValue: '',
    weight: '',
    dimension: '',
    materialName: '',
    queryReason: 'Apply for POD with Delivery photos, thanks.',
    queryReason2: 'Where is the parcel? Please expedite the delivery and update ETA.',
  };
  emit('close');
};

function copyData(){
  let text = 'Tracking Number: ' + podForm.value.trackingNumberItem + '\n' +
      'Name: ' + podForm.value.name + '\n' +
      'Phone: ' + podForm.value.phone + '\n' +
      'Address 1: ' + podForm.value.street1 + '\n' +
      'Address 2: ' + podForm.value.street2 + '\n' +
      'Suburb: ' + podForm.value.city + '\n' +
      'Postcode: ' + podForm.value.zipcode + '\n' +
      'State: ' + podForm.value.province + '\n' +
      'Declared value: ' + podForm.value.importDeclaredValue + '\n' +
      'Weight:KG: ' + podForm.value.weight + '\n' +
      'Dimension:CM: ' + podForm.value.dimension + '\n' +
      'English product name: ' + podForm.value.materialName + '\n' +
      'Reason of query 1: ' + podForm.value.queryReason + '\n' +
      'Reason of query 2: ' + podForm.value.queryReason2;
  Copy_text(text)
  handleClose()
}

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