<template>
  <el-dialog
    v-model="dialogVisible"
    title="配件订单设置仓库SKU"
    width="800px"
    :before-close="handleClose"
    destroy-on-close
  >
    <!-- 选中订单信息 -->
    <div class="selected-orders-info" v-if="props.selectedRows && props.selectedRows.length > 0">
      <div class="info-header">
        <el-icon><InfoFilled /></el-icon>
        <span>将为以下 {{ props.selectedRows.length }} 个配件订单设置仓库SKU：</span>
      </div>
      <div class="orders-list">
        <el-tag 
          v-for="(row, index) in props.selectedRows" 
          :key="row.id" 
          type="info" 
          size="small"
          style="margin: 2px;"
        >
          {{ row.orderId || `订单${index + 1}` }}
        </el-tag>
      </div>
    </div>

    <div class="add-sku-container">
        <el-button type="primary" plain @click="addSkuGroup">
          <el-icon><Plus /></el-icon>
          添加仓库SKU
        </el-button>
      </div>

    <el-form ref="formRef" :model="form">
      <div v-for="(item, index) in form.orderSkuList" :key="index" class="sku-group">
        <div class="sku-group-header">
          <span>仓库SKU {{ index + 1 }}</span>
          <el-button
            v-if="form.orderSkuList.length > 1"
            type="danger"
            size="small"
            plain
            @click="removeSkuGroup(index)"
          >
            删除
          </el-button>
        </div>
        
        <el-row :gutter="16" class="sku-row">
          <el-col :span="14">
            <el-form-item
              label="仓库SKU"
              :prop="`orderSkuList.${index}.materialSku`"
              :rules="[{ required: true, message: '请选择仓库SKU', trigger: 'change' }]"
            >
              <el-select
                v-model="item.materialSku"
                placeholder="请选择仓库SKU"
                style="width: 100%"
                filterable
                remote
                :remote-method="(query) => searchWarehouseSku(query)"
                :loading="warehouseSkuLoading"
              >
                <el-option
                  v-for="sku in getAvailableSkuOptions(index)"
                  :key="sku.value"
                  :label="sku.label"
                  :value="sku.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item
              label="数量"
              :prop="`orderSkuList.${index}.qty`"
              :rules="[
                { required: true, message: '请输入数量', trigger: 'blur' },
                { type: 'number', min: 1, message: '数量必须大于0', trigger: 'blur' }
              ]"
            >
              <el-input-number
                v-model="item.qty"
                :min="1"
                :max="99999"
                style="width: 50%"
                controls-position="right"
              />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="拆单" :prop="`orderSkuList.${index}.splitFlag`">
              <el-switch 
                v-model="item.splitFlag" 
                :active-value="1" 
                :inactive-value="0"
                active-text="是"
                inactive-text="否"
                inline-prompt
              />
            </el-form-item>
          </el-col>
        </el-row>
      </div>
    </el-form>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleConfirm" :loading="confirmLoading">
          确认
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, watch, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, InfoFilled } from '@element-plus/icons-vue'
import request from '@/utils/request'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  selectedRows: {
    type: Array,
    default: () => []
  },
  isSingleOrder: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:visible', 'success'])

const dialogVisible = ref(false)
const formRef = ref(null)
const confirmLoading = ref(false)
const warehouseSkuLoading = ref(false)
const warehouseSkuOptions = ref([])

// 表单数据
const form = reactive({
  orderSkuList: [
    {
      materialSku: '',
      splitFlag: 0,
      qty: 1
    }
  ]
})

// 监听visible变化
watch(() => props.visible, (newVal) => {
  dialogVisible.value = newVal
  if (newVal) {
    resetForm()
    // 初始化时获取仓库SKU列表
    getWarehouseSkuList()
    // 只有在单个订单操作时才回显现有的SKU映射数据
    if (props.isSingleOrder) {
      loadExistingSkuMapping()
    }
  }
})

// 监听dialogVisible变化
watch(dialogVisible, (newVal) => {
  emit('update:visible', newVal)
})

// 重置表单
const resetForm = () => {
  confirmLoading.value = false
  form.orderSkuList = [
    {
      materialSku: '',
      splitFlag: 0,
      qty: 1
    }
  ]
  nextTick(() => {
    formRef.value?.clearValidate()
  })
}

// 获取仓库SKU列表
const getWarehouseSkuList = async (keyword = '') => {
  try {
    warehouseSkuLoading.value = true
    const response = await request({
      url: '/erp/api/v1/order/getWarehouseSkuList',
      method: 'get',
      params: {
        keyword: keyword
      }
    })
    
    if ((response.code === 201 || response.code === "201") && response.data) {
      warehouseSkuOptions.value = response.data.map(item => ({
        label: item.name,
        value: item.code
      }))
    } else {
      warehouseSkuOptions.value = []
    }
  } catch (error) {
    console.error('获取仓库SKU列表失败:', error)
    ElMessage.error('获取仓库SKU列表失败')
    warehouseSkuOptions.value = []
  } finally {
    warehouseSkuLoading.value = false
  }
}

// 获取现有的SKU映射数据
const loadExistingSkuMapping = () => {
  if (!props.selectedRows || props.selectedRows.length === 0) return
  
  // 只有单个订单操作时才回显数据
  if (props.selectedRows.length === 1) {
    const order = props.selectedRows[0]
    // console.log('单个订单数据:', order)
    
    if (order.orderSkuList && order.orderSkuList.length > 0) {
      // 回显该订单现有的SKU映射数据
      form.orderSkuList = order.orderSkuList.map(item => ({
        materialSku: item.materialSku,
        splitFlag: item.splitFlag && item.splitFlag === true ? 1 : 0,
        qty: item.qty || 1
      }))
      // console.log('回显的SKU映射数据:', form.orderSkuList)
    } else {
      // 该订单没有SKU映射数据，使用默认空表单
      form.orderSkuList = [{
        materialSku: '',
        splitFlag: 0,
        qty: 1
      }]
    }
  } else {
    // 批量操作时不应该调用这个方法，但为了安全起见保留默认处理
    // console.log('批量操作不应该回显数据')
    form.orderSkuList = [{
      materialSku: '',
      splitFlag: 0,
      qty: 1
    }]
  }
}

// 获取可用的仓库SKU选项（排除已选择的）
const getAvailableSkuOptions = (currentIndex) => {
  const selectedSkus = form.orderSkuList
    .map((item, index) => index !== currentIndex ? item.materialSku : null)
    .filter(sku => sku && sku.trim() !== '')
  
  return warehouseSkuOptions.value.filter(option => 
    !selectedSkus.includes(option.value)
  )
}

// 搜索仓库SKU
const searchWarehouseSku = (query) => {
  if (query) {
    getWarehouseSkuList(query)
  } else {
    getWarehouseSkuList()
  }
}

// 添加SKU映射组
const addSkuGroup = () => {
  form.orderSkuList.push({
    materialSku: '',
    splitFlag: 0,
    qty: 1
  })
}

// 删除SKU映射组
const removeSkuGroup = (index) => {
  form.orderSkuList.splice(index, 1)
}

// 关闭弹窗
const handleClose = () => {
  confirmLoading.value = false
  dialogVisible.value = false
}

// 确认保存
const handleConfirm = async () => {
  try {
    confirmLoading.value = true

    // 表单验证
    const valid = await formRef.value?.validate()
    if (!valid) {
      confirmLoading.value = false
      return
    }

    // 检查是否有选中的订单
    if (!props.selectedRows || props.selectedRows.length === 0) {
      ElMessage.warning('请先选择要设置仓库SKU的订单')
      confirmLoading.value = false
      return
    }

    // 准备请求数据
    const filteredSkuList = form.orderSkuList.filter(item => item.materialSku && item.qty > 0)
    // console.log('表单数据:', form.orderSkuList)
    // console.log('过滤后的SKU列表:', filteredSkuList)
    
    const requestData = {
      idList: props.selectedRows.map(row => row.id),
      orderSkuList: filteredSkuList.map(item => ({
        materialSku: item.materialSku,
        splitFlag: item.splitFlag,
        qty: item.qty
      }))
    }
    
    // console.log('请求数据:', requestData)

    // 调用保存接口
    const response = await request({
      url: '/erp/api/v1/order/accessoryWarehouseSku',
      method: 'post',
      data: requestData
    })

    if (response.code === 201 || response.code === "201") {
      ElMessage.success('设置成功')
      emit('success')
      handleClose()
    } else {
      ElMessage.error(response.msg || '设置失败')
    }
  } catch (error) {
    console.error('设置失败:', error)
    ElMessage.error('设置失败')
  } finally {
    confirmLoading.value = false
  }
}
</script>

<style scoped>
.selected-orders-info {
  background-color: #f0f9ff;
  border: 1px solid #bfdbfe;
  border-radius: 6px;
  padding: 12px;
  margin-bottom: 16px;
}

.info-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 3px;
  font-weight: 600;
  color: #1e40af;
}

.orders-list {
  max-height: 120px;
  overflow-y: auto;
}

.sku-group {
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  padding: 12px;
  margin-bottom: 12px;
  background-color: #fafafa;
}

.sku-group-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  font-weight: 600;
  color: #303133;
}

.add-sku-container {
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 16px 0;
}

.sku-row {
  align-items: flex-end;
}

.split-flag-item {
  text-align: center;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

:deep(.el-form-item) {
  margin-bottom: 12px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}

:deep(.el-dialog__body) {
  padding: 16px 20px;
}

:deep(.el-dialog__footer) {
  padding: 12px 20px 20px;
}
</style>
