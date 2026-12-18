<template>
  <div class="el-white-bg" v-loading="loading">
    <div class="con-header" style="padding:16px 16px 0 16px;">
      <el-row>
        <el-space wrap>
          <el-input
              v-model="queryParams.lineNameSearch"
              clearable
              placeholder="产品线名称"
              style="width: 200px"
              @keyup.enter="handleQuery"
          />
          <el-select
              v-model="queryParams.financeUserId"
              clearable
              filterable
              placeholder="财务人员"
              style="width: 180px"
          >
            <el-option
                v-for="item in userOptions"
                :key="item.id"
                :label="item.account"
                :value="String(item.id)"
            />
          </el-select>
          <el-select
              v-model="queryParams.financeUserTypeSearch"
              clearable
              placeholder="财务类型"
              style="width: 140px"
          >
            <el-option label="盖章财务" value="STAMP"/>
            <el-option label="付款财务" value="PAYMENT"/>
          </el-select>
          <el-button @click="handleQuery">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-space>
      </el-row>
    </div>

    <div class="m-b-p-16">
      <el-table :data="tableData.records" :border="true" empty-text="暂无财务与产品线关系">
        <el-table-column label="产品线" prop="lineName" min-width="180" align="center" show-overflow-tooltip/>
        <el-table-column label="采购负责人" prop="purchaserName" min-width="120" align="center" show-overflow-tooltip/>
        <el-table-column label="盖章财务" prop="stampUserNames" min-width="200" align="center" show-overflow-tooltip>
          <template #default="{ row }">{{ row.stampUserNames || '-' }}</template>
        </el-table-column>
        <el-table-column label="付款财务" prop="paymentUserNames" min-width="200" align="center" show-overflow-tooltip>
          <template #default="{ row }">{{ row.paymentUserNames || '-' }}</template>
        </el-table-column>
      </el-table>
      <div style="margin: 5px auto;">
        <el-pagination
            v-model:current-page="queryParams.currentpage"
            v-model:page-size="queryParams.pagesize"
            :page-sizes="[10, 20, 50, 100]"
            :background="true"
            layout="total, sizes, prev, pager, next, jumper"
            :total="tableData.total"
            @size-change="handleQuery"
            @current-change="loadTable"
        />
      </div>
    </div>
  </div>
</template>

<script>
export default {name: '财务与产品线'}
</script>

<script setup>
import {onMounted, reactive, ref} from 'vue'
import {selectList} from '@/api/sys/admin/user'
import lineFinanceApi from '@/api/erp/purchase/contract/lineFinanceApi.js'

const loading = ref(false)
const userOptions = ref([])
const queryParams = reactive({
  currentpage: 1,
  pagesize: 10,
  lineNameSearch: '',
  financeUserId: undefined,
  financeUserTypeSearch: '',
})
const tableData = reactive({records: [], total: 0})

function loadTable(){
  loading.value = true
  const payload = {
    ...queryParams,
    financeUserId: queryParams.financeUserId || undefined,
    financeUserTypeSearch: queryParams.financeUserTypeSearch || undefined,
    lineNameSearch: queryParams.lineNameSearch || undefined,
  }
  lineFinanceApi.list(payload).then(res => {
    const page = (res && res.data) || {}
    tableData.records = page.records || []
    tableData.total = Number(page.total) || 0
  }).finally(() => {
    loading.value = false
  })
}

function handleQuery(){
  queryParams.currentpage = 1
  loadTable()
}

function resetQuery(){
  queryParams.lineNameSearch = ''
  queryParams.financeUserId = undefined
  queryParams.financeUserTypeSearch = ''
  handleQuery()
}

onMounted(() => {
  selectList({}).then(res => {
    userOptions.value = (res && res.data) || []
  })
  loadTable()
})
</script>
