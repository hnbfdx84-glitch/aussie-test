<template>
  <el-col :span="3">
    <el-form-item label="是否需要索赔" prop="claim">
      <el-checkbox v-model="form.claimStatus" :disabled="claimDisabled"
                   @change="emit('claim-change', $event)"/>
    </el-form-item>
  </el-col>
  <el-col :span="3" v-if="azClaimVisible">
    <el-form-item label="A-Z索赔" prop="azClaim">
      <el-checkbox v-model="azChecked" @change="onAzClaimChange"/>
    </el-form-item>
  </el-col>
  <el-col :span="3">
    <el-form-item label="Safety Issue" prop="safeProblem">
      <template #label>
        <span>Safety Issue</span>
        <el-tooltip
            content="优先处理跳闸/爆炸/摔倒/割伤等，会引起平台下架产品/客人投诉到消费者协会/或者被索赔大额赔偿的问题单"
            placement="top"
            effect="dark"
        >
          <el-icon style="margin-left: 4px; cursor: help;">
            <QuestionFilled/>
          </el-icon>
        </el-tooltip>
      </template>
      <el-checkbox v-model="form.isSafeProblem" @change="emit('safe-change', $event)"/>
    </el-form-item>
  </el-col>
  <el-col :span="6" v-if="showTaskNo">
    <el-form-item label="Task No." prop="taskNo">
      <template #label>
        <span>Task No.</span>
        <el-tooltip
            content="如客人无提供批次号信息，请填写'暂无'。"
            placement="top"
            effect="dark"
        >
          <el-icon style="margin-left: 4px; cursor: help;">
            <QuestionFilled/>
          </el-icon>
        </el-tooltip>
      </template>
      <el-input
          v-model="form.taskNo"
          placeholder="请输入批次号，无请填写 暂无"
          @blur="form.taskNo = String(form.taskNo ?? '').trim()"
      />
    </el-form-item>
  </el-col>
</template>

<script setup>
import {computed, ref, watch} from 'vue';
import {QuestionFilled} from '@element-plus/icons-vue';

/**
 * RMA 明细卡：是否需要索赔 / A-Z索赔 / Safety Issue 三个勾选项。
 *
 * 使用位置：add / edit / copy / rma_dialog（详情页是只读展示，未接入）。
 *
 * azClaimStatus 不在 form 上，由页面用 v-model:az-claim-status 传入；
 * 先回写状态再 emit change，保证页面 handler 读到的已是新值（与原来 v-model 直写 state 的顺序一致）。
 *
 * A-Z 勾选框必须用本地 v-model：只写 :model-value + @change 时，Element Plus 点 label 区域
 * 走 onClickRoot → 受控值不会被回写，nextTick 之后 emit 的 change 仍是旧值（false），表现为勾不上。
 *
 * Task No.：仅在勾选 Safety Issue 且产品线属于配置列表（safetyIssueLines）时显示；
 * 隐藏时清空 taskNo。产品线优先取 lineName prop（弹窗用 procurementOptions.lineName），
 * 否则取 form.lineName。
 *
 * props：
 * - form：页面 rmaForm 对象（claimStatus / isSafeProblem / taskNo 直接 v-model 其上）
 * - azClaimStatus：A-Z 索赔勾选状态（走 v-model:az-claim-status）
 * - azClaimVisible：是否显示 A-Z 列。页面版跟随自己的 azClaimVisible（归属在 A-Z 账号列表内才显示），
 *   订单管理页弹窗直接按订单平台传入（仅 AMAZON）
 * - claimDisabled：编辑页在工单已挂仓库索赔时禁止取消勾选，其余页面不传
 * - safetyIssueLines：配置中心 work_order_safety_issue_line 解析出的产品线名列表
 * - lineName：可选，覆盖 form.lineName（弹窗场景）
 *
 * emits：
 * - update:azClaimStatus：A-Z 勾选状态变化
 * - claim-change：是否需要索赔变化（页面会去查未关联的仓库索赔记录）
 * - az-claim-change：A-Z 索赔变化（页面会去查未关联的 A-Z 索赔记录并展开明细卡）
 * - safe-change：Safety Issue 变化（页面会重算优先级与审批人）
 */
defineOptions({inheritAttrs: false});

const props = defineProps({
  form: {
    type: Object,
    required: true,
  },
  azClaimStatus: {
    type: Boolean,
    default: false,
  },
  /** 是否显示 A-Z 索赔列：订单管理页弹窗按订单平台（仅 AMAZON）传入，其余页面跟随自己的 azClaimVisible */
  azClaimVisible: {
    type: Boolean,
    default: true,
  },
  /** 编辑页在特定状态下禁止改动「是否需要索赔」 */
  claimDisabled: {
    type: Boolean,
    default: false,
  },
  /** Safety Issue 需填写 Task No. 的产品线配置 */
  safetyIssueLines: {
    type: Array,
    default: () => [],
  },
  /** 可选：覆盖 form.lineName（弹窗用 procurementOptions.lineName） */
  lineName: {
    type: String,
    default: null,
  },
});

const emit = defineEmits(['update:azClaimStatus', 'claim-change', 'az-claim-change', 'safe-change']);

// 本地承接勾选状态，保证 el-checkbox 自身能完成 update:modelValue 回流
const azChecked = ref(!!props.azClaimStatus);
watch(() => props.azClaimStatus, (val) => {
  azChecked.value = !!val;
});

const effectiveLineName = computed(() => {
  if (props.lineName != null && props.lineName !== '') {
    return props.lineName;
  }
  return props.form?.lineName || '';
});

const showTaskNo = computed(() => {
  return !!props.form?.isSafeProblem
      && Array.isArray(props.safetyIssueLines)
      && props.safetyIssueLines.includes(effectiveLineName.value);
});

watch(showTaskNo, (visible) => {
  if (!visible && props.form) {
    props.form.taskNo = '';
  }
});

function onAzClaimChange(val) {
  azChecked.value = val;
  emit('update:azClaimStatus', val);
  emit('az-claim-change', val);
}
</script>
