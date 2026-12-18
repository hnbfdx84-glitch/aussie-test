<template>
  <div>
    <el-popover placement="bottom" trigger="click" width="200">
      <template #reference>
        <el-button>
          <el-icon>
            <Setting/>
          </el-icon>
        </el-button>
      </template>
      <div class="c-head">
        <div>数据列</div>
        <el-checkbox
            v-model="checkAll"
            :indeterminate="isIndeterminate"
            @change="handleCheckAllChange"
        >{{ columnSelectTitle }}
        </el-checkbox>
      </div>
      <div class="c-content">
        <draggable
            v-model="cols"
            animation="300"
            @end="onEnd"
            item-key="id"
        >
          <template #item="{ element, index }" :key="index">
            <div class="item">
              <el-checkbox
                  :label="element.label"
                  v-model="element.visible"
                  @change="onChangeChecked"
              >{{ element.label }}
              </el-checkbox
              >
            </div>
          </template>
        </draggable>
      </div>
    </el-popover>
  </div>
</template>

<script setup lang="ts">
import {computed, onMounted, ref} from "vue";
import draggable from "vuedraggable";

// 接收父组件传来的值
const props = defineProps({
  columnList: Array,
  storageKey:String,
});

// 向父组件传去的值
const emits = defineEmits(["getListValue"])

// 定义变量
const checkAll = ref(true);
const isIndeterminate = ref(false);
const cols = ref(props.columnList);

onMounted(() => {
  const columns = localStorage.getItem(props.storageKey);
  if (columns) {
    const colList = JSON.parse(columns);
    cols.value = props.columnList.map(col => {
      col.visible = colList.findIndex(item => item.prop === col.prop) !== -1;
      return col;
    });
  } else {
    cols.value = props.columnList.map(col => {
      col.visible = col.visible === undefined ? true : col.visible;
      return col;
    });
  }
  checkAll.value = cols.value.every(item => item.visible);
})

// 计算属性动态显示值
const columnSelectTitle = computed(() => {
  return checkAll.value ? '取消全选' : '全选';
});

// 全选按钮
const handleCheckAllChange = (val) => {
  cols.value.forEach((e) => e.visible = val);

  val ? isIndeterminate.value = false : isIndeterminate.value = true;
  const showCols = cols.value.filter(item => item.visible)
  localStorage.setItem(props.storageKey, JSON.stringify(showCols))
  emits("getListValue")
};

// 判断是否全选
const onChangeChecked = () => {
  const flag = cols.value.every(item => item.visible);

  flag ? checkAll.value = true : checkAll.value = false;
  isIndeterminate.value = !checkAll.value;
  const showCols = cols.value.filter(item => item.visible)
  localStorage.setItem(props.storageKey, JSON.stringify(showCols))
  emits("getListValue")
};

// 结束拖拽
const onEnd = () => {
  const showCols = cols.value.filter(item => item.visible)
  localStorage.setItem(props.storageKey, JSON.stringify(showCols))
  emits("getListValue")
};

</script>

<style scoped lang="scss">
.c-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #FAFAFA;
}

.c-content {
  width: 150px;

  .item {
    display: flex;
    align-items: center;
  }
}

</style>