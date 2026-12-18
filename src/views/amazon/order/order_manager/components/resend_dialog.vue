<template>
  <el-dialog
    title="重发管理"
    v-model="resendDialogVisible"
    width="80%"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    @close="handleClose"
  >

    <el-form :model="rmaForm" ref="rmaFormRef" class="rma-work-order-form">
      <el-card class="form-section-card">
        <template #header>
          <div class="section-header">
            <el-icon><Location /></el-icon>
            <span>重发处理</span>
          </div>
        </template>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="买家" prop="buyer">
              <el-input v-model="rmaForm.buyer" placeholder="请输入买家姓名 " style="width: 100%" />
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="买家联系方式" prop="phone">
              <el-input v-model="rmaForm.phone" placeholder="请输入买家联系方式 " style="width: 100%" />
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="省/州" prop="state">
              <el-input v-model="rmaForm.state" placeholder="请输入省/州 " style="width: 100%" />
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="城市" prop="city">
              <el-input v-model="rmaForm.city" placeholder="请输入城市 " style="width: 100%" />
            </el-form-item>
          </el-col>
          
          <el-col :span="8">
            <el-form-item label="地址1" prop="address">
              <el-input v-model="rmaForm.address" placeholder="请输入地址1" style="width: 100%"/>
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="地址2" prop="address2">
              <el-input v-model="rmaForm.address2" placeholder="请输入地址2" style="width: 100%"/>
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="邮编" prop="zipCode">
              <el-input v-model="rmaForm.zipCode" placeholder="请输入邮编 " style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8" v-if="isBakOrder">
            <el-form-item label="仓库SKU">
              <el-select v-model="rmaForm.materialSku" filterable remote
                         :remote-method="(query) => handleWarehouseSkuSearch(query)"
                         :loading="warehouseSkuLoading" placeholder="请输入仓库SKU"
                         style="width: 100%" clearable :reserve-keyword="false"
                         :multiple="false">
                <el-option v-for="(option, idx) in warehouseSkuOptions"
                           :key="option.warehouseSku" :label="option.label"
                           :value="option.warehouseSku"/>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-card>
    </el-form>
    
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button
            type="primary"
            @click="resend"
            :loading="loading"
        >
          重发
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import {reactive, ref, toRefs, watch} from 'vue';
import {Location,} from '@element-plus/icons-vue'
import {resendOrder, checkResend} from '@/api/amazon/order/workOrder.js';
import {ElMessage, ElMessageBox} from 'element-plus';
import orderListApi from "@/api/amazon/order/orderListApi.js";

const props = defineProps({
  isBakOrder: {
    type: Boolean,
    default: false,
  },
})

const state = reactive({
  resendDialogVisible: false,
  warehouseSkuLoading: false,
  warehouseSkuOptions: [],
  rowData:{},
  loading: false,
  rmaForm:{
    buyer: '',
    phone: '',
    state: '',
    city: '',
    address: '',
    address2: '',
    zipCode: '',
    materialSku: '',
  },
})
const {resendDialogVisible, warehouseSkuLoading, warehouseSkuOptions, rowData, rmaForm, loading} = toRefs(state);
const emit = defineEmits(['close', 'success']);

const rmaFormRef = ref(null);

watch(resendDialogVisible, (newValue) => {
  if (newValue) {
    rmaForm.value.buyer = rowData.value.name;
    rmaForm.value.phone = rowData.value.phone;
    rmaForm.value.state = rowData.value.province;
    rmaForm.value.city = rowData.value.city;
    rmaForm.value.address = rowData.value.street1;
    rmaForm.value.address2 = rowData.value.street2;
    rmaForm.value.zipCode = rowData.value.zipcode;
    rmaForm.value.materialSku = rowData.value.orderItemSkuList[0].materialSku;
  }
})

// 处理仓库SKU搜索
async function handleWarehouseSkuSearch(query) {
  if (query) {
    warehouseSkuLoading.value = true
    try {
      const res = await orderListApi.getWarehouseSkuList({
        keyword: query
      })
      if (res.code === '200' || res.code === '201') {
        warehouseSkuOptions.value = res.data.map(item => ({
          value: item.id,
          label: item.name,
          warehouseSku: item.code
        }))
      }
    } catch (error) {
      console.error('获取仓库SKU列表失败:', error)
      ElMessage.error('获取仓库SKU列表失败')
    } finally {
      warehouseSkuLoading.value = false
    }
  } else {
    warehouseSkuOptions.value = []
  }
}

const handleClose = () => {
  resendDialogVisible.value = false;
  rmaForm.value = {
    buyer: '',
    phone: '',
    state: '',
    city: '',
    address: '',
    address2: '',
    zipCode: '',
    materialSku: '',
  };
  emit('close');
};

async function resend(){
  state.loading = true;
  try {
    const existRes = await checkResend(rowData.value.orderItemId);
    const alreadyResent = existRes?.code == 201 && existRes.data == 1;

    if (alreadyResent) {
      await ElMessageBox.confirm(
          '当前订单已存在重发订单，是否继续重发？',
          '提示',
          { type: 'warning', confirmButtonText: '继续', cancelButtonText: '取消' },
      );
    }

    let params = {
      orderItemId: rowData.value.orderItemId,
      buyer: rmaForm.value.buyer,
      phone: rmaForm.value.phone,
      state: rmaForm.value.state,
      city: rmaForm.value.city,
      address: rmaForm.value.address,
      address2: rmaForm.value.address2,
      zipcode: rmaForm.value.zipCode,
      isBakOrder: props.isBakOrder,
      materialSku: rmaForm.value.materialSku,
    }
    await resendOrder(params);
    ElMessage.success('重发成功');
    emit('success');
    handleClose();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error?.message || '重发失败，请稍后重试');
    }
  } finally {
    state.loading = false;
  }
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