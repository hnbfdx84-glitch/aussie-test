<template>
  <el-col :span="6">
    <el-form-item label="仓库" :prop="warehouseProp">
      <template #label>
        <span>仓库</span>
        <el-tooltip
            content="非必填，问题SKU的发货仓库"
            placement="top"
            effect="dark"
        >
          <el-icon style="margin-left: 4px; cursor: help;">
            <QuestionFilled/>
          </el-icon>
        </el-tooltip>
      </template>
      <el-select v-model="form.warehouse" placeholder="请选择仓库" filterable
                 :allow-create="warehouseAllowCreate"
                 style="width: 100%;">
        <el-option v-for="item in warehouseOptions" :key="item" :label="item" :value="item"/>
      </el-select>
    </el-form-item>
  </el-col>
  <el-col :span="24">
    <el-row :gutter="20">
      <el-col :span="18">
        <el-form-item label="问题描述" prop="problemDesc">
          <el-input
              v-model="form.problemDesc"
              type="textarea"
              :autosize="{ minRows: 4, maxRows: 6 }"
              placeholder="按“问题概述+待提供方案”的结构填写（右边有示例模板）。
  1、 一两句话概括主要问题或主要投诉点 + 要提供的解决方案 + 附件位置（在NAS的视频要注明）；
  2、 在中性邮箱沟通，需要填写客户邮箱地址；
  3、 下单时间超过半年的订单，在问题描述时写上：下单时间：xx年xx月下单。"
              maxlength="500"
              show-word-limit
              @blur="emit('approve')"
          />
        </el-form-item>
      </el-col>
      <el-col :span="6">
        <el-form-item label="示例模板">
          <div v-if="templateUrls && templateUrls.length" class="attachments-scroll">
            <div
                v-for="(url, idx) in templateUrls"
                :key="url"
                class="preview-thumb"
                style="position: relative; display: inline-block; margin-right: 8px; width: 45%;"
            >
              <el-image
                  :src="url"
                  :preview-src-list="templateUrls"
                  :initial-index="idx"
                  fit="cover"
                  style="width:100%;height:50px;border-radius:4px;cursor:pointer;border:1px solid #000;"
              />
            </div>
          </div>
        </el-form-item>
      </el-col>
    </el-row>
  </el-col>
  <el-col :span="6">
    <el-form-item label="问题产品数量" prop="problemQty">
      <template #label>
        <span>问题产品数量</span>
        <el-tooltip
            content="单箱的产品SKU数量，或多箱产品的combo SKU数量"
            placement="top"
            effect="dark"
        >
          <el-icon style="margin-left: 4px; cursor: help;">
            <QuestionFilled/>
          </el-icon>
        </el-tooltip>
      </template>
      <el-input-number
          v-model="form.problemQty"
          :placeholder="qtyPlaceholder || undefined"
          :min="1"
          :step="1"
          controls-position="right"
          style="width: 100%"
      />
    </el-form-item>
  </el-col>
</template>

<script setup>
import {QuestionFilled} from '@element-plus/icons-vue';

/**
 * RMA 明细卡：仓库 + 问题描述/示例模板 + 问题产品数量。
 *
 * 使用位置：add / edit / copy / rma_dialog（详情页是只读展示，未接入）。
 * 三块字段跨了两行栅格（仓库单独一行 + 描述/示例模板/数量一行），所以拆成 6 列分别渲染。
 *
 * 仓库列的可输入与校验 prop 由页面通过 warehouseProp / warehouseAllowCreate 控制：
 * 订单管理页弹窗需要 prop="warehouse" 且不允许手输仓库，其余页面相反
 * （改造前就是两套写法，这里用开关保留差异，不统一）。
 *
 * props：
 * - form：页面 rmaForm 对象
 * - warehouseOptions：仓库下拉选项
 * - warehouseProp：仓库列挂到 el-form-item 的 prop 名，空串表示不挂
 * - warehouseAllowCreate：仓库是否允许手输新值
 * - templateUrls：问题描述右侧的示例模板图片
 * - qtyPlaceholder：问题产品数量占位文案（仅弹窗传）
 */
defineOptions({inheritAttrs: false});

const props = defineProps({
  form: {
    type: Object,
    required: true,
  },
  warehouseOptions: {
    type: Array,
    default: () => [],
  },
  /** 仓库列挂到 el-form-item 上的 prop 名，空串表示不挂（与改造前一致） */
  warehouseProp: {
    type: String,
    default: '',
  },
  warehouseAllowCreate: {
    type: Boolean,
    default: true,
  },
  templateUrls: {
    type: Array,
    default: () => [],
  },
  /** 问题产品数量的占位文案，仅订单管理页弹窗有 */
  qtyPlaceholder: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['approve']);
</script>
