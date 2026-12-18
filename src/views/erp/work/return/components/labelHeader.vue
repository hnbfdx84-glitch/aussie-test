<template>
  <div class="search-header">
    <el-form :model="searchParams" class="search-form">
      <el-row :gutter="16">
        <el-col :span="4">
          <el-form-item label="平台订单号">
            <el-input
                v-model="searchParams.orderId"
                clearable
                placeholder="请输入平台订单号"
                @keyup.enter="fetchData"/>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="买家ID">
            <el-select
                v-model="searchParams.buyerId"
                clearable filterable
                placeholder="请选择买家ID"
                @change="fetchData"
                style="width: 100%"
            >
              <el-option
                  v-for="item in state.buyerIds"
                  :key="item"
                  :label="item"
                  :value="item"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="一级面单类型">
            <el-select
                v-model="searchParams.labelTypeCategory"
                clearable
                placeholder="一级面单类型"
                @change="fetchData"
            >
              <el-option
                  v-for="item in labelOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="二级面单类型">
            <el-select
                v-model="searchParams.labelTypeDetail"
                clearable multiple collapse-tags collapse-tags-tooltip :max-collapse-tags="1"
                placeholder="二级面单类型"
                @change="fetchData">
              <el-option
                  v-for="item in (labelOptions.find((option) => option.value === searchParams.labelTypeCategory)?.children ?? labelTypeOptions)"
                  :key="item"
                  :label="item"
                  :value="item"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="预约参考编号">
            <el-input
                v-model="searchParams.bookingRefNo"
                clearable
                placeholder="请输入编号"
                @keyup.enter="fetchData"/>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="退货仓库">
            <el-select
                v-model="searchParams.returnWarehouse"
                multiple
                collapse-tags
                collapse-tags-tooltip
                clearable
                filterable
                style="width: 100%"
                @change="fetchData"
                placeholder="请选择仓库">
              <el-option label="ICUBIC" value="ICUBIC"/>
              <el-option label="二手仓" value="二手仓"/>
              <el-option label="QLW" value="QLW"/>
              <el-option label="万邑通" value="万邑通"/>
              <el-option label="SHAOKE" value="SHAOKE"/>
              <el-option label="谷仓" value="谷仓"/>
              <el-option label="EDA" value="EDA"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="面单状态">
            <el-select
                v-model="searchParams.status"
                clearable
                style="width: 100%"
                @change="fetchData"
                placeholder="请选择状态"
            >
              <el-option
                  v-for="item in statusOptions"
                  :key="item.value"
                  v-bind="item"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="退货物流单号">
            <el-input
                v-model="searchParams.returnTrackingNo"
                clearable
                placeholder="请输入退货物流单号"
                @keyup.enter="fetchData"/>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="取件日期">
            <el-date-picker
                v-model="searchParams.pickupDates"
                type="daterange"
                value-format="YYYY-MM-DD"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                style="width: 100%"
                @change="setRange('pickup', $event)"/>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="二次取件日期">
            <el-date-picker
                v-model="searchParams.secondPickupDates"
                type="daterange"
                value-format="YYYY-MM-DD"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                style="width: 100%"
                @change="setRange('secondPickup', $event)"/>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="是否取消">
            <el-select
                v-model="searchParams.cancelStatus"
                clearable
                style="width: 100%"
                @change="fetchData"
                placeholder="请选择">
              <el-option label="未取消" value="0"/>
              <el-option
                  label="已取消"
                  value="1"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="处理人">
            <el-select
                v-model="searchParams.handlerId" placeholder="请选择处理人"
                style="width: 100%;" filterable clearable @change="fetchData">
              <el-option v-for="item in serviceUserOptions" :key="item.id" :label="item.account" :value="item.id"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="创建人">
            <el-select
                v-model="searchParams.createId" placeholder="请选择创建人"
                style="width: 100%;" filterable clearable @change="fetchData">
              <el-option v-for="item in serviceUserOptions" :key="item.id" :label="item.account" :value="item.id"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="创建时间">
            <el-date-picker
                v-model="searchParams.createDates"
                type="daterange"
                value-format="YYYY-MM-DD"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                style="width: 100%"
                @change="setRange('create', $event)"/>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-button type="primary" :icon="Search" :loading="searchLoading" @click="fetchData">查询</el-button>
          <el-button :icon="Refresh" @click="clearSearch">重置</el-button>
          <el-button type="danger" :icon="Plus" v-hasPerm="'erp:returnLabels:add'" @click="$emit('addRecords')">新增</el-button>
          <el-button :icon="Download" v-hasPerm="'erp:returnLabels:export'" :loading="downloadLoading"
                     @click="exportLabels">导出
          </el-button>
          <el-button type="info" :icon="Upload" v-hasPerm="'erp:returnLabels:import'" :loading="uploadLoading"
                     @click.stop="openUpload">导入其他备注
          </el-button>
        </el-col>
      </el-row>
    </el-form>
  </div>
  <UploadDialog ref="uploadDialogRef" @upload="handleUpload"/>
</template>

<script setup>
import {inject, onMounted, onUnmounted, reactive, ref, toRefs, watch} from "vue";
import {Download, Plus, Refresh, Search, Upload} from "@element-plus/icons-vue";
import {uploadFile, getBuyerIds} from "@/api/amazon/order/returnLabel.js";
import {useRouter} from "vue-router";
import UploadDialog from "@/views/erp/work/order/components/uploadDialog.vue";
import {ElMessage} from "element-plus";
import downloadFile from "@/utils/download-handler.js";
import {getServiceUser} from "@/api/amazon/order/workOrder.js";

const router = useRouter();
const emit = defineEmits(["getData", "addRecords", "export", "import"]);
const props = defineProps({
  routeOrderId: {type: [String, Array], default: ""},
});
const uploadDialogRef = ref();
const emitter = inject("emitter");
const state = reactive({
  searchLoading: false,
  downloadLoading: false,
  uploadLoading: false,
  buyerIds: [],
  statusOptions: [
    {label: "待处理", value: 1},
    {label: "已完成", value: 2},
  ],
  serviceUserOptions: [],
});
const labelOptions = [
  {label: "Pick up label", value: 1, children: ["AU Pick Up", "AU Post Call for return", "UK pick up", "EU pick up"]},
  {label: "Drop off Label", value: 2, children: ["AU label", "UK label", "EU label", "US label"]},
  {label: "Quote/报价", value: 3, children: ["AU quote", "UK quote", "EU quote"]},
];
const labelTypeOptions = labelOptions.flatMap((item) => (
    item.children
));
const searchParams = reactive({
  ids: [],
  orderId: "",
  buyerId: "",
  labelTypeCategory: "",
  labelTypeDetail: [],
  bookingRefNo: "",
  returnWarehouse: [],
  status: "",
  cancelStatus: "",
  handlerId: "",
  createId: "",
  pickupDates: [],
  pickupStartDate: "",
  pickupEndDate: "",
  secondPickupDates: [],
  secondPickupStartDate: "",
  secondPickupEndDate: "",
  createDates: [],
  createStartDate: "",
  createEndDate: "",
  returnTrackingNo: "",
});
const {downloadLoading, uploadLoading, searchLoading, statusOptions, serviceUserOptions} = toRefs(state);

watch(
    () => props.routeOrderId,
    (value) => {
      searchParams.orderId = Array.isArray(value) ? value[0] || "" : value || "";
      if (value) {
        fetchData()
      }
    },
    {immediate: true}
);

onMounted(() => {
  emitter?.on?.("refreshLabelsListPage", fetchData);
  fetchBuyerIds();
  fetchServiceUsers()
});

onUnmounted(() => emitter?.off?.("refreshLabelsListPage", fetchData));

function fetchBuyerIds() {
  getBuyerIds().then(res => {
    state.buyerIds = res.data || [];
  });
}

async function fetchServiceUsers() {
  getServiceUser().then(res => {
    state.serviceUserOptions = res.data
  })
}

function setRange(prefix, value) {
  searchParams[`${prefix}StartDate`] = value?.[0] || "";
  searchParams[`${prefix}EndDate`] = value?.[1] || "";
  fetchData()
}

function fetchData() {
  state.searchLoading = true;
  emit("getData", {...searchParams});
}

function resetSearch() {
  Object.keys(searchParams).forEach((key) => {
    searchParams[key] = Array.isArray(searchParams[key]) ? [] : "";
  });
}

function clearSearch() {
  resetSearch();
  const query = {...router.currentRoute.value.query};
  delete query.wOrderId;
  router.replace({path: router.currentRoute.value.path, query});
  fetchData();
}

function exportLabels() {
  state.downloadLoading = true;
  emit("export", {...searchParams});
  state.downloadLoading = false;
}

function openUpload() {
  uploadDialogRef.value.show({
    action: "/erp/api/v1/work/return/labels/downloadTemp", 'template':
        "import_return_labels", 'title': "退货面单其他备注批量导入"
  });
}

function handleUpload(formData) {
  state.uploadLoading = true
  uploadFile(formData).then(res => {
    // 检查是否有错误标记（返回Excel错误文件）
    if (res && res.headers && res.headers.flag === "error") {
      ElMessage.error("上传有误,详情请看Excel附件 ！")
      downloadFile.downloadError(res.data, "错误列表.xlsx")
      uploadDialogRef.value.hide();
    } else {
      // 成功（可能无数据返回或者返回成功消息）
      ElMessage.success("上传成功！");
      uploadDialogRef.value.hide();
    }
  }).catch(e => {
    const errorMsg = e.response?.data?.message || e.message || '未知错误';
    ElMessage.error("导入失败: " + errorMsg);
    uploadDialogRef.value.hide();
  }).finally(() => {
    state.uploadLoading = false;
    setTimeout(() => {
      uploadDialogRef.value.state.myfile = null
      fetchData();
    }, 500);
  });
}

defineExpose({searchParams, searchLoading, selectRows: []});
</script>

<style scoped>
.search-header,
.search-form {
  width: 100%;
}

.search-form .el-form-item {
  margin-bottom: 16px;
}

.actions {
  display: flex;
  align-items: center;
  gap: 6px;
  padding-top: 1px;
}

.actions .el-button {
  margin-left: 0;
}
</style>
