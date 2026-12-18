<template>
  <el-col :span="6">
    <el-form-item label="处理方式" prop="handleType">
      <template #label>
        <span>处理方式</span>
        <el-tooltip
            content="审核Return未确定处理方式请选“其他”"
            placement="top"
            effect="dark"
        >
          <el-icon style="margin-left: 4px; cursor: help;">
            <QuestionFilled/>
          </el-icon>
        </el-tooltip>
      </template>
      <el-select v-model="form.handleType" placeholder="请选择处理方式" style="width: 100%"
                 @change="emit('handle-type-change', $event)">
        <el-option v-for="item in handleTypes" :key="item.value" :label="item.label" :value="item.value"/>
      </el-select>
    </el-form-item>
  </el-col>
  <el-col :span="6">
    <el-form-item label="投诉类型（一级）" prop="complaintType">
      <el-select v-model="form.complaintType" placeholder="请选择投诉类型（一级）" style="width: 100%"
                 clearable @change="emit('complaint-change', $event)" filterable allow-create>
        <el-option
            v-for="(item, index) in complaintLevel1Options"
            :key="item + index"
            :label="item"
            :value="item"
        />
      </el-select>
    </el-form-item>
  </el-col>
  <el-col :span="6">
    <el-form-item label="投诉类型（二级）" prop="problemType">
      <template #label>
        <span>投诉类型（二级）</span>
        <el-tooltip
            content="多个部件有问题时，只勾选问题最严重的"
            placement="top"
            effect="dark"
        >
          <el-icon style="margin-left: 4px; cursor: help;">
            <QuestionFilled/>
          </el-icon>
        </el-tooltip>
      </template>
      <el-select v-model="form.problemType" placeholder="请选择投诉类型（二级）"
                 style="width: 100%"
                 clearable filterable allow-create>
        <el-option
            v-for="(item, index) in complaintLevel2Options[form.complaintType]"
            :key="item + index"
            :label="item"
            :value="item"
        />
      </el-select>
    </el-form-item>
  </el-col>
</template>

<script setup>
import {QuestionFilled} from '@element-plus/icons-vue';

/**
 * RMA 明细卡：处理方式 + 投诉类型一级/二级。
 *
 * 使用位置：add / edit / copy / rma_dialog（详情页是只读展示，未接入）。
 * 只负责渲染与双向绑定，change 一律向上 emit；处理方式切换引发的清字段、拼地址、
 * 触发审批、配件与重发 SKU 联动留在页面（各页差异较大）。
 *
 * 字段值约定：handleType 是字符串（'1'~'7'），不是数字；
 * 二级投诉类型选项通过 complaintLevel2Options[form.complaintType] 按一级联动。
 *
 * props：
 * - form：页面 rmaForm 对象（直接 v-model 其字段，组件内不拷贝）
 * - handleTypes：处理方式字典（{value,label}）
 * - complaintLevel1Options：一级投诉类型选项
 * - complaintLevel2Options：二级选项的映射（key 为一级类型）
 *
 * emits：由页面接管联动
 * - handle-type-change：处理方式变更
 * - complaint-change：一级投诉类型变更（页面会清空二级）
 */
defineOptions({inheritAttrs: false});

const props = defineProps({
  form: {
    type: Object,
    required: true,
  },
  handleTypes: {
    type: Array,
    default: () => [],
  },
  complaintLevel1Options: {
    type: Array,
    default: () => [],
  },
  complaintLevel2Options: {
    type: Object,
    default: () => ({}),
  },
});

const emit = defineEmits(['handle-type-change', 'complaint-change']);
</script>
