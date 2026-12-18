<template>
  <el-col :span="6" v-if="form.problemType === '购买配件'">
    <el-form-item label="收款金额" prop="takingAmount">
      <el-input-number
          v-model="form.takingAmount"
          placeholder="请输入收款金额"
          :min="0"
          :precision="2"
          :controls="false"
          controls-position="right"
          style="width: 100%"
          @blur="emit('approve')"
      />
    </el-form-item>
  </el-col>
  <el-col :span="6" v-if="form.problemType === '购买配件'">
    <el-form-item label="收款来源" prop="takingSource">
      <template #label>
        <span>收款来源</span>
        <el-tooltip
            content="可填写Paypal转账、银行卡转账或平台订单号等信息"
            placement="top"
            effect="dark"
        >
          <el-icon style="margin-left: 4px; cursor: help;">
            <QuestionFilled/>
          </el-icon>
        </el-tooltip>
      </template>
      <el-input
          v-model="form.takingSource" placeholder="请输入收款来源"
          style="width: 100%"
      />
    </el-form-item>
  </el-col>
  <el-col :span="6" v-if="form.problemType === '购买配件'">
    <el-form-item label="收款日期" prop="takingDate">
      <el-date-picker
          v-model="form.takingDate"
          type="datetime"
          placeholder="请选择收款日期" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss"
          style="width: 100%"
      />
    </el-form-item>
  </el-col>
</template>

<script setup>
import {QuestionFilled} from '@element-plus/icons-vue';

/**
 * RMA 明细卡：收款金额 / 收款来源 / 收款日期（购买配件场景）。
 *
 * 使用位置：add / edit / copy / rma_dialog（详情页是只读展示，未接入）。
 *
 * 三列是否显示由「投诉类型（二级）= 购买配件」决定（不是 handleType），
 * 判断条件留在组件内以保持列顺序；金额 blur 后触发审批重算，由页面接管。
 *
 * props：
 * - form：页面 rmaForm 对象（takingAmount / takingSource / takingDate）
 * emits：
 * - approve：金额失焦后请求页面重新计算审批人与审批状态
 */
defineOptions({inheritAttrs: false});

const props = defineProps({
  form: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['approve']);
</script>
