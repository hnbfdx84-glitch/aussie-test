<template>
  <el-col :span="6" v-if="form.handleType === '1' || form.handleType === '5'
            || form.handleType === '2' || form.handleType === '6'">
    <div style="display: flex; gap: 20px;">
      <el-form-item label="退款金额" prop="refundAmount">
        <el-input-number
            v-model="form.refundAmount"
            placeholder="请输入退款金额"
            :min="0"
            :precision="2"
            :controls="false"
            controls-position="right"
            @blur="emit('approve')"
            style="width: 100%"
        />
      </el-form-item>
      <el-form-item prop="currency">
        <el-select v-model="form.currency" filterable placeholder="币种" style="width: 40%">
          <el-option label="AUD" value="AUD"/>
          <el-option label="CNY" value="CNY"/>
          <el-option label="EUR" value="EUR"/>
          <el-option label="GBP" value="GBP"/>
          <el-option label="PLN" value="PLN"/>
          <el-option label="SEK" value="SEK"/>
          <el-option label="USD" value="USD"/>
        </el-select>
      </el-form-item>
    </div>
  </el-col>
  <el-col :span="6" v-if="form.handleType === '3'">
    <el-form-item label="重发仓库SKU" prop="resendMaterialSkus">
      <el-select v-model="form.resendMaterialSkus"
                 multiple collapse-tags collapse-tags-tooltip
                 :max-collapse-tags="1" placeholder="请选择或输入重发仓库SKU" filterable allow-create
                 style="width: 100%" @change="emit('resend-change', $event)">
        <el-option
            v-for="item in resendOrderOptions"
            :key="item"
            :label="item"
            :value="item"
        />
      </el-select>
    </el-form-item>
  </el-col>
</template>

<script setup>
/**
 * RMA 明细卡：退款金额+币种 / 重发仓库SKU。
 *
 * 使用位置：add / edit / copy / rma_dialog（详情页是只读展示，未接入）。
 *
 * 两列的显示条件留在组件内，保证列顺序与改造前一致：
 * - 退款金额+币种：handleType 为 '1'/'2'/'5'/'6'（退款类）
 * - 重发仓库SKU：handleType 为 '3'（重发）
 * handleType 是字符串，勿改成数字比较。
 *
 * props：
 * - form：页面 rmaForm 对象（refundAmount / currency / resendMaterialSkus）
 * - resendOrderOptions：重发 SKU 下拉选项
 * emits：
 * - approve：金额失焦后请求页面重新计算审批人与审批状态
 * - resend-change：重发 SKU 变更（页面会同步重发数量与配件信息）
 */
defineOptions({inheritAttrs: false});

const props = defineProps({
  form: {
    type: Object,
    required: true,
  },
  resendOrderOptions: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(['approve', 'resend-change']);
</script>
