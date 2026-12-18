<template>
  <div class="main-sty el-white-bg">
    <el-form ref="queryFormRef" :model="queryParams" :inline="true">
      <el-form-item prop="name" label="SKU">
        <div class="search-wrapper">
          <!-- 店铺选择 -->
          <el-select v-model="queryParams.shopName" class="search-select" style="min-width: 150px" placeholder="选择店铺" clearable>
            <el-option
              v-for="shop in state.shopList"
              :key="shop"
              :label="shop"
              :value="shop"
            />
          </el-select>

          <!-- 关键字搜索框 -->
          <el-input class="search-input" v-model="queryParams.search" style="min-width: 280px" clearable
                    placeholder="多个以,(逗号)或者回车分割"
                    @keyup.enter="handleQuery">
            <!-- 右侧提醒按钮 -->
            <template #append>
              <el-tooltip content="多个关键字时,仅支持精确查询,并且已选择的查询类型不纳入查询条件" placement="top"
                          effect="dark">
                <el-icon style="width: auto; cursor: help;">
                  <Help/>
                </el-icon>
              </el-tooltip>
            </template>
          </el-input>
        </div>
      </el-form-item>

      <el-form-item>
        <el-button type="primary" @click="handleQuery" :icon="Search">搜索</el-button>
        <el-button type="success" @click="handleSyncPlatformSku" :icon="Refresh" :loading="state.syncLoading">
          同步平台SKU
        </el-button>
        <el-button type="danger" @click="handleBatchDisable" :icon="Delete" :disabled="state.ids.length === 0">
          批量禁用
        </el-button>
        <el-button type="warning" @click="handleBatchEnable" :icon="Refresh" :disabled="state.ids.length === 0">
          批量解禁
        </el-button>
      </el-form-item>
    </el-form>

    <div class="nested-table" style="height: 780px;overflow-y: scroll">
      <el-row :ref="'tableRef' + index">
        <el-table 
          :data="state.tableData" 
          :border="true"
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="30" />
          <el-table-column prop="platformSku" label="平台SKU" width="180">
            <template #default="scope">
              <div style="display: flex; align-items: center; gap: 8px;">
                <span>{{ scope.row.platformSku }}</span>
                <el-icon 
                  style="cursor: pointer; color: #409EFF;" 
                  @click="handleCopy(scope.row.platformSku)"
                  title="复制"
                >
                  <CopyDocument />
                </el-icon>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="productSkuId" label="skuId" width="150">
            <template #default="scope">
              <div style="display: flex; align-items: center; gap: 8px;">
                <span>{{ scope.row.productSkuId }}</span>
                <el-icon 
                  style="cursor: pointer; color: #409EFF;" 
                  @click="handleCopy(scope.row.productSkuId)"
                  title="复制"
                >
                  <CopyDocument />
                </el-icon>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="productId" label="productId" width="100"/>
          <el-table-column prop="price" label="价格" width="100">
            <template #default="scope">
              <el-tag>{{ scope.row.price }} ({{scope.row.currency}})</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="shopName" label="店铺名称" width="100"/>
          <el-table-column prop="disabledFlag" label="是否禁用" width="100">
            <template #default="scope">
              <el-tag v-if="scope.row.disabledFlag === 1" type="danger">禁用</el-tag>
              <el-tag v-else type="success">启用</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="opTime" label="最后更新时间" width="180">
            <template #default="scope">
              {{ dateTimesFormat(scope.row.opTime) }}
            </template>
          </el-table-column>
        </el-table>
      </el-row>
    </div>
    
    <el-row style="margin-top: 5px">
      <el-col :span="24">
        <el-pagination :current-page="state.queryParams.currentpage" :page-size="state.queryParams.pagesize"
                       :total="state.temuTotal" @current-change="handlePageChange" @size-change="handleSizeChange"
                       layout="total, sizes, prev, pager, next, jumper" :page-sizes="[10, 20, 50, 100, 300, 500]"
                       background/>
      </el-col>
    </el-row>

  </div>
</template>

<script>
export default {name: "Temu商品价格"};
</script>

<script setup>
// Vue依赖
import {onMounted, reactive, ref, toRefs} from 'vue';
// API依赖
import {Search, Edit, Delete, Upload, Refresh, CopyDocument} from '@element-plus/icons-vue';
import {Help} from '@icon-park/vue-next';
import {ElMessage, ElMessageBox} from 'element-plus';
import UploadDialog from "@/components/Upload/uploadDialog.vue";
import CopyText from "@/utils/copy_text.js";
import { dateTimesFormat } from "@/utils/index.js";
import {
  temuProductPage,
  addTemuProductList,
  deleteTemuProduct,
  uploadTemuProduct,
  syncTemuProductFromPlatform,
  batchDisableTemuProduct,
  batchEnableTemuProduct
} from '@/api/erp/warehouse/inventoryApi.js';
import { selectList } from '@/api/amazon/shop/shop.js';
import downloadFile from "@/utils/download-handler";

const queryFormRef = ref(null);
const uploadDialogRef = ref(null);

const state = reactive({
  // 选中ID数组
  ids: [],
  // 选中的行数据
  selection: [],
  // 表格数据
  tableData: [],
  temuTotal: 0,
  // 同步加载状态
  syncLoading: false,
  // 店铺列表
  shopList: ["AU_TEM_NEW","AU_TMU_NEW","EU_TMU"],
  // 查询参数
  queryParams: {
    shopId: '', // 店铺ID
    search: "",
    searchList: [], // 存储分割后的关键字数组
    currentpage: 1,
    pagesize: 15
  }
});

const {queryParams} = toRefs(state);

/**
 * 查询
 */
function handleQuery() {
  // 处理批量搜索：将逗号和回车分割的关键字转换为数组
  if (state.queryParams.search) {
    // 替换中文逗号为英文逗号，然后按逗号或换行符分割
    const searchStr = state.queryParams.search.replace(/，/g, ',');
    const keywords = searchStr.split(/[\n,]/)
      .map(k => k.trim())
      .filter(k => k.length > 0);
    
    // 将处理后的关键字数组存储到查询参数中
    state.queryParams.searchList = keywords;
  } else {
    state.queryParams.searchList = [];
  }
  
  loadTableData(state.queryParams);
}

/**
 * 加载表格数据
 */
function loadTableData(params) {
  temuProductPage(params).then(res => {
    state.tableData = res.data.records || [];
    state.temuTotal = res.data.total || 0;
  }).catch(e => {
    ElMessage.error('加载数据失败: ' + (e.response?.data?.message || e.message));
  });
}

/**
 * 加载店铺列表
 */
function loadShopList() {
  selectList({}).then(res => {
    if (res.code === '200' || res.code === '201') {
      state.shopList = res.data || [];
    }
  }).catch(e => {
    console.error('加载店铺列表失败:', e);
  });
}

/**
 * 分页 - 页码变化
 */
function handlePageChange(page) {
  state.queryParams.currentpage = page;
  handleQuery();
}

/**
 * 分页 - 每页条数变化
 */
function handleSizeChange(pageSize) {
  state.queryParams.currentpage = 1;
  state.queryParams.pagesize = pageSize;
  handleQuery();
}

/**
 * 同步平台SKU
 */
function handleSyncPlatformSku() {
  ElMessageBox.confirm(
    '确定要同步平台SKU吗？这将从Temu平台获取最新的商品数据。',
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    state.syncLoading = true;
    syncTemuProductFromPlatform().then(res => {
      if (res.code === '200' || res.code === '201') {
        ElMessage.success('同步成功');
        handleQuery(); // 刷新表格数据
      } else {
        ElMessage.error(res.msg || '同步失败');
      }
    }).catch(e => {
      ElMessage.error('同步失败: ' + (e.response?.data?.message || e.message));
    }).finally(() => {
      state.syncLoading = false;
    });
  }).catch(() => {
    // 用户取消操作
  });
}

/**
 * 表格选择变化
 */
function handleSelectionChange(selection) {
  state.ids = selection.map((item) => item.id);
  state.selection = selection;
}

/**
 * 复制内容
 */
function handleCopy(text) {
  if (!text) {
    ElMessage.warning('没有可复制的内容');
    return;
  }
  CopyText(text);
}

/**
 * 批量禁用
 */
function handleBatchDisable() {
  if (state.ids.length === 0) {
    ElMessage.warning('请先选择要禁用的商品');
    return;
  }

  if (state.selection.some(item => item.disabledFlag === 1)) {
    ElMessage.warning('有商品已禁用，请勿重复操作');
    return;
  }

  ElMessageBox.confirm(
    `确定要禁用选中的 ${state.ids.length} 个商品吗？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    let obj = {
      ids: state.ids,
      opType: 1,
    }
    batchDisableTemuProduct(obj).then(res => {
      if (res.code === '200' || res.code === '201') {
        ElMessage.success('批量禁用成功');
        handleQuery(); // 刷新表格数据
        // 清空选择
        state.ids = [];
        state.selection = [];
      } else {
        ElMessage.error(res.msg || '批量禁用失败');
      }
    }).catch(e => {
      ElMessage.error('批量禁用失败: ' + (e.response?.data?.message || e.message));
    });
  }).catch(() => {
    // 用户取消操作
  });
}

/**
 * 批量解禁
 */
function handleBatchEnable() {
  if (state.ids.length === 0) {
    ElMessage.warning('请先选择要解禁的商品');
    return;
  }
  if (state.selection.some(item => item.disabledFlag === 0)) {
    ElMessage.warning('有商品已解禁，请勿重复操作');
    return;
  }
  ElMessageBox.confirm(
    `确定要解禁选中的 ${state.ids.length} 个商品吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info',
    }
  ).then(() => {
    let obj = {
      ids: state.ids,
      opType: 0,
    }
    batchDisableTemuProduct(obj).then(res => {
      if (res.code === '200' || res.code === '201') {
        ElMessage.success('批量解禁成功');
        handleQuery(); // 刷新表格数据
        // 清空选择
        state.ids = [];
        state.selection = [];
      } else {
        ElMessage.error(res.msg || '批量解禁失败');
      }
    }).catch(e => {
      ElMessage.error('批量解禁失败: ' + (e.response?.data?.message || e.message));
    });
  }).catch(() => {
    // 用户取消操作
  });
}

/**
 * 编辑行数据
 */
function handleEditRow(row) {
  ElMessage.info('编辑功能待实现: ' + row.temuSku);
  // TODO: 实现编辑功能
  // 可以使用 updateTemuProduct API


}

/**
 * 删除行数据
 */
function handleDeleteRow(row) {
  ElMessageBox.confirm(
    `确定要删除 SKU: ${row.temuSku} 吗?`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    deleteTemuProduct(row.id).then(res => {
      if (res.code === '200' || res.code === '201') {
        ElMessage.success('删除成功');
        handleQuery(); // 刷新表格数据
      } else {
        ElMessage.error(res.msg || '删除失败');
      }
    }).catch(e => {
      ElMessage.error('删除失败: ' + (e.response?.data?.message || e.message));
    });
  }).catch(() => {
    // 用户取消操作
  });
}

/**
 * 打开导入弹窗
 */
function openUpload() {
  uploadDialogRef.value.show({
    action: "/erp/api/v1/temu/downloadTemplate",
    template: "temu_product_template",
    title: "上传Temu商品数据"
  });
}

/**
 * 处理导入
 */
function handleUpload(formData) {
  uploadTemuProduct(formData).then(res => {
    if ("error" === res.headers?.flag) {
      ElMessage.error("上传有误,详情请看Excel附件!");
      downloadFile.downloadError(res.data, "异常结果.xlsx");
    } else {
      ElMessage.success("导入成功!");
      handleQuery(); // 刷新表格数据
    }
    uploadDialogRef.value.hide();
  }).catch(e => {
    ElMessage.error("导入失败: " + (e.response?.data?.message || e.message));
    uploadDialogRef.value.hide();
  });
}

onMounted(() => {
  loadShopList(); // 加载店铺列表
  handleQuery();
});
</script>

<style scoped="scoped">
.nested-table {
  padding: 20px;
}

:deep(.el-form-item) {
  min-width: 150px !important;
}

.el-form--inline .el-form-item {
  margin-right: 8px;
}

.search-wrapper {
  display: inline-flex;
  align-items: stretch;
  border-radius: 4px;
  overflow: hidden;
}

.search-select,
.search-input {
  border: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}

.search-select {
  width: 110px;
}

.search-input {
  flex: 1;
}

.search-input:deep(.el-input-group__append) {
  padding: 0 6px;
}

/* 批量新增对话框样式 */
.add-row-container {
  margin-bottom: 12px;
  display: flex;
  align-items: center;
}

.add-row-btn {
  transition: all 0.3s ease;
  border-radius: 6px;
  font-weight: 500;
}

.add-row-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(64, 158, 255, 0.3);
}

.add-row-btn:active {
  transform: translateY(0);
}

/* 编辑按钮样式 */
.edit-btn {
  transition: all 0.3s ease;
  border-radius: 4px;
  font-weight: 500;
  padding: 4px 8px;
}

.edit-btn:hover {
  background-color: rgba(64, 158, 255, 0.1);
  transform: scale(1.05);
}

.edit-btn:active {
  transform: scale(0.95);
}

/* 删除按钮样式 */
.delete-btn {
  transition: all 0.3s ease;
  border-radius: 4px;
  font-weight: 500;
  padding: 4px 8px;
}

.delete-btn:hover {
  background-color: rgba(245, 108, 108, 0.1);
  transform: scale(1.05);
}

.delete-btn:active {
  transform: scale(0.95);
}

.delete-btn .el-icon {
  transition: transform 0.3s ease;
}

.delete-btn:hover .el-icon {
  transform: rotate(15deg);
}
</style>
