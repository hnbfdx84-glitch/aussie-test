<template>
  <span class="common-use-search-panel">
    <el-button type="success" @click="openSave">保存查询</el-button>
    <el-select
        v-model="searchOption"
        clearable
        filterable
        placeholder="常用搜索"
        style="width: 120px; margin-left: 10px; margin-right: 10px;"
        @change="onSelect"
    >
      <el-option
          v-for="item in searchOptions"
          :key="item.id"
          :label="item.searchName"
          :value="item.searchCol"
      >
        {{ item.searchName }}
        <el-button
            :icon="Delete"
            circle
            style="position: absolute; top: 8px; right: 8px; height: 10px; width: 5px; color: red"
            @click.stop="deleteSearchData(item.id)"
        />
      </el-option>
    </el-select>

    <el-dialog v-model="dialogVisible" title="常用查询" append-to-body width="40%">
      <el-form-item label="名称">
        <el-input v-model="searchName" placeholder="请输入名称" clearable/>
      </el-form-item>
      <template #footer>
        <el-button type="danger" @click="closeDialog">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>
  </span>
</template>

<script setup>
import {onMounted, ref} from 'vue';
import {Delete} from '@element-plus/icons-vue';
import {ElMessage} from 'element-plus';
import {addSearch, deleteSearch, getSearch} from '@/api/amazon/order/commonUseSearch.js';

const props = defineProps({
  /** 业务类型：1 工单，2 采购配件工单 */
  type: {
    type: [Number, String],
    required: true,
  },
  /**
   * 保存时序列化进 searchCol 的内容。
   * 可为对象，或返回对象的函数（保存瞬间取值，避免引用过期）。
   */
  payload: {
    type: [Object, Function],
    required: true,
  },
});

const emit = defineEmits(['apply']);

const searchOptions = ref([]);
const searchOption = ref('');
const dialogVisible = ref(false);
const searchName = ref('');

function resolvePayload() {
  return typeof props.payload === 'function' ? props.payload() : props.payload;
}

function matchType(item) {
  const target = Number(props.type);
  const itemType = item?.type;
  if (itemType === null || itemType === undefined || itemType === '') {
    // 兼容历史未写 type 的数据，视为工单(type=1)
    return target === 1;
  }
  return Number(itemType) === target;
}

async function fetchSearchOptions() {
  const res = await getSearch();
  searchOptions.value = (res.data || []).filter(matchType);
}

function openSave() {
  dialogVisible.value = true;
}

function closeDialog() {
  dialogVisible.value = false;
  searchName.value = '';
}

function submitForm() {
  if (searchName.value.trim() === '') {
    ElMessage.warning('请输入名称');
    return;
  }
  const params = {
    searchName: searchName.value,
    searchCol: JSON.stringify(resolvePayload() || {}),
    type: Number(props.type),
  };
  addSearch(params).then(res => {
    if (res.code === '200' || res.code === '201') {
      ElMessage.success('添加成功');
      fetchSearchOptions();
    }
  });
  closeDialog();
}

function onSelect() {
  if (!searchOption.value) {
    return;
  }
  try {
    emit('apply', JSON.parse(searchOption.value));
  } catch (e) {
    ElMessage.error('常用查询数据解析失败');
  }
}

function deleteSearchData(id) {
  deleteSearch(id).then(res => {
    if (res.code === '200' || res.code === '201') {
      ElMessage.success('删除成功');
      searchOptions.value = searchOptions.value.filter(item => item.id !== id);
      searchOption.value = '';
    }
  });
}

function clearSelection() {
  searchOption.value = '';
}

onMounted(() => {
  fetchSearchOptions();
});

defineExpose({
  clearSelection,
  fetchSearchOptions,
});
</script>

<style scoped>
.common-use-search-panel {
  display: inline-flex;
  align-items: center;
  vertical-align: middle;
  margin-left: 12px;
}
</style>
