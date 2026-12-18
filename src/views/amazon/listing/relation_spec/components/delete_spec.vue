<!-- 删除箱规弹窗 -->
<template>
    <el-dialog v-model="dialog.visiable" top="8vh" width="700px" @close="closeDialog" v-loading="dialog.loading"
        draggable="true">
        <template #header="{ titleId, titleClass }">
            <div class="dialog-header">
                <span :id="titleId" :class="titleClass">
                    {{ '删除箱规信息' }}
                </span>
            </div>
            <div class="dialog-header__tip">
                <el-icon class="dialog-header__tip-icon">
                    <WarningFilled />
                </el-icon>
                <span>请选择要删除的箱规信息，删除后将无法恢复</span>
            </div>
        </template>

        <el-form ref="dataFormRef" :model="formData" :rules="dynamicRules" label-width="120px">
            <el-row :gutter="20">
                <el-col :span="12">
                    <el-form-item label="所属平台" prop="platformCode">
                        <el-select v-model="formData.platformCode" placeholder="请选择平台" style="width: 100%" clearable
                            @change="handlePlatformChange">
                            <!-- <el-option v-for="item in state.platformList" :key="item.platformCode"
                                :label="item.platformName" :value="item.platformCode" /> -->
                            <!-- 目前只开放了TNW平台 -->
                            <el-option key="AU_TNW" label="TNW" value="AU_TNW" />
                        </el-select>
                    </el-form-item>
                </el-col>
                <el-col :span="12">
                    <el-form-item label="细分平台" prop="hrnType">
                        <!-- 平台类型下拉框 - 只有当选择AU_HRN时才显示 -->
                        <el-select v-if="formData.platformCode === 'AU_HRN'" v-model="formData.hrnType"
                            placeholder="选择细分平台" style="width: 100%" clearable @change="handleSubPlatformChange">
                            <el-option label="AU_HRN" value="AU_HRN" />
                            <el-option label="IE_HRN" value="IE_HRN" />
                            <el-option label="UK_HRN" value="UK_HRN" />
                        </el-select>
                        <el-select v-else-if="formData.platformCode === 'SHEIN'" v-model="formData.hrnType"
                            placeholder="选择细分平台" style="width: 100%" clearable @change="handleSubPlatformChange">
                            <el-option label="UK_SHEIN" value="UK_SHEIN" />
                            <el-option label="EU_SHEIN" value="EU_SHEIN" />
                          <el-option label="AU_SHEIN" value="AU_SHEIN"/>
                          <el-option label="US_SHEIN" value="US_SHEIN"/>
                          <el-option label="UK_SHEIN_HK" value="UK_SHEIN_HK"/>
                          <el-option label="EU_SHEIN_HK" value="EU_SHEIN_HK"/>
                          <el-option label="UK_SHEIN_HK_SELF" value="UK_SHEIN_HK_SELF"/>
                          <el-option label="EU_SHEIN_HK_SELF" value="EU_SHEIN_HK_SELF"/>
                        </el-select>
                        <el-select v-else clearable disabled style="width: 100%">
                        </el-select>
                    </el-form-item>
                </el-col>
            </el-row>
            <el-row :gutter="20">
                <el-col :span="24">
                    <el-form-item label="仓库SKU" prop="materialSkuList">
                        <el-select v-model="formData.materialSkuList" placeholder="请选择仓库SKU（可多选）"
                            :disabled="!formData.platformCode" multiple filterable remote reserve-keyword
                            :remote-method="queryMaterialSkuList" :loading="searchLoading" style="width: 100%;">
                            <el-option v-for="item in materialSkuOptions" :key="item.materialSku"
                                :label="item.materialSku" :value="item.materialSku" />
                        </el-select>
                    </el-form-item>
                </el-col>
            </el-row>
        </el-form>
        <template #footer>
            <el-button @click="closeDialog">取消</el-button>
            <el-button type="danger" @click="submitForm">确认删除</el-button>
        </template>
    </el-dialog>
</template>

<script setup>
import { computed, nextTick, onMounted, reactive, ref, toRefs, watch } from 'vue';
import { selectPlatformList } from '@/api/amazon/platform/platform.js'
import { ElMessage, ElMessageBox } from 'element-plus'
import { WarningFilled } from '@element-plus/icons-vue'
import listingApi from '@/api/amazon/listing/listingApi';

const emit = defineEmits(['confirm']);

const dataFormRef = ref();

const state = reactive({
    platformList: [],
    materialSkuOptions: [], // 仓库SKU选项列表
    searchLoading: false, // 搜索loading状态
    formData: {
        platformCode: '',
        hrnType: '',
        materialSkuList: [], // 多选仓库SKU列表
    },
    dialog: {
        visiable: false,
        loading: false,
    },
})

const {
    formData,
    dialog,
    searchLoading,
    materialSkuOptions,
} = toRefs(state);

// 表单验证规则
const rules = reactive({
    platformCode: [
        { required: true, message: '请选择所属平台', trigger: 'change' }
    ],
    materialSkuList: [
        { required: true, message: '请选择仓库SKU', trigger: 'change' }
    ]
});

const dynamicRules = computed(() => {
    const type = formData.value.platformCode;
    let extra = {};
    if (type === 'SHEIN' || type === 'AU_HRN') {
        extra = {
            hrnType: [
                { required: true, message: '请选择细分平台', trigger: 'change' }
            ],
        };
    }
    return { ...rules, ...extra };
});

watch(() => state.formData.platformCode, (newVal, oldVal) => {
    if (newVal !== oldVal && (oldVal === 'AU_HRN' || oldVal === 'SHEIN')) {
        state.formData.hrnType = ''
    }
})

function closeDialog() {
    state.dialog.visiable = false
    // 重置表单数据
    state.formData = {
        platformCode: '',
        hrnType: '',
        materialSkuList: [],
    }
    state.materialSkuOptions = [];
    // 清除表单验证
    if (dataFormRef.value) {
        dataFormRef.value.resetFields();
    }
}

function submitForm() {
    // 表单验证
    dataFormRef.value.validate((valid) => {
        if (!valid) {
            return false;
        }

        if (!state.formData.materialSkuList || state.formData.materialSkuList.length === 0) {
            ElMessage.error('请选择要删除的仓库SKU');
            return;
        }

        const resolvedPlatformCode =
            state.formData.platformCode === 'AU_HRN' ||
                state.formData.platformCode === 'IE_HRN' ||
                state.formData.platformCode === 'UK_HRN' ||
            state.formData.platformCode.includes('SHEIN')
                ? state.formData.hrnType
                : state.formData.platformCode;

        // 二次确认
        ElMessageBox.confirm(
            `确定要删除选中的 ${state.formData.materialSkuList.length} 个仓库SKU的箱规信息吗？删除后将无法恢复！`,
            '删除确认',
            {
                confirmButtonText: '确定删除',
                cancelButtonText: '取消',
                type: 'warning',
            }
        ).then(() => {
            const payload = {
                platformCode: resolvedPlatformCode,
                materialSkuList: state.formData.materialSkuList
            };

            state.dialog.loading = true;
            listingApi.deleteSpec(payload).then(() => {
                ElMessage.success("删除成功！");
                closeDialog();
                emit("confirm");
            }).catch(error => {
                ElMessage.error("删除失败：" + (error.message || '未知错误'));
            }).finally(() => {
                state.dialog.loading = false;
            });
        }).catch(() => {
            ElMessage.info('已取消删除');
        });
    });
}

function selectPlatform() {
    selectPlatformList({}).then(res => {
        state.platformList = res.data || []
    })
}

// 处理平台变更
function handlePlatformChange() {
    // 清空仓库SKU
    state.formData.materialSkuList = [];
    state.materialSkuOptions = [];

    // 清除表单验证错误信息
    nextTick(() => {
        if (dataFormRef.value) {
            dataFormRef.value.clearValidate();
        }
    });
}

// 处理细分平台变更
function handleSubPlatformChange() {
    // 清空仓库SKU
    state.formData.materialSkuList = [];
    state.materialSkuOptions = [];

    // 清除表单验证错误信息
    nextTick(() => {
        if (dataFormRef.value) {
            dataFormRef.value.clearValidate(['materialSkuList']);
        }
    });
}

onMounted(() => {
    selectPlatform()
})

// 查询仓库SKU列表
function queryMaterialSkuList(query) {
    if (!state.formData.platformCode) {
        state.materialSkuOptions = [];
        return;
    }

    const keyword = (query || '').trim();
    if (!keyword) {
        state.materialSkuOptions = [];
        return;
    }

    state.searchLoading = true;
    listingApi.getDistinctMaterialSkuList({
        platformCode: state.formData.platformCode === 'AU_HRN' || state.formData.platformCode === 'IE_HRN' || state.formData.platformCode === 'UK_HRN'
        || state.formData.platformCode.includes('SHEIN')
            ? state.formData.hrnType
            : state.formData.platformCode,
        materialSku: keyword
    }).then(res => {
        state.materialSkuOptions = res.data || [];
        state.searchLoading = false;
    }).catch(() => {
        state.searchLoading = false;
        state.materialSkuOptions = [];
    });
}

function show() {
    state.dialog.visiable = true;
    state.dialog.loading = false;

    // 确保平台列表已加载
    if (!state.platformList || state.platformList.length === 0) {
        selectPlatform();
    }

    // 重置表单
    state.formData = {
        platformCode: '',
        hrnType: '',
        materialSkuList: [],
    }
    state.materialSkuOptions = [];
}

defineExpose({
    show,
})
</script>

<style scoped>
.el-form-item {
    margin-bottom: 18px;
}

.dialog-header {
    display: flex;
    align-items: center;
    min-height: 32px;
}

.dialog-header__tip {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    margin-top: 6px;
    padding: 8px 12px;
    border-radius: 4px;
    background: #fff7e6;
    border: 1px solid #ffe7ba;
    font-size: 13px;
    color: #ad4e00;
    line-height: 1.5;
}

.dialog-header__tip-icon {
    color: #fa8c16;
    line-height: 1;
}
</style>
