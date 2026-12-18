<template>
 <el-col :span='24'>
		  <el-space style='margin-bottom:6px;'>
		    <span class='pag-title'>商品销量Top10</span><span class='pag-small-Extra'>{{chartTitle}}</span>
		  </el-space>
		  <div class='pag-radius-bor'>
        <el-button-group>
          <el-button
              @click="showSkuData"
              :type="activeButton === 'sku' ? 'primary' : 'default'"
          >仓库SKU排名</el-button>
          <el-button
              @click="showPlatformSkuData"
              :type="activeButton === 'platformSku' ? 'primary' : 'default'"
          >平台SKU排名</el-button>
        </el-button-group>

        <div class="table-container">
          <el-table :data="tableData.records" style="width: 100%; margin-top: 10px" class="custom-table">
            <el-table-column  type="index" label="排名" width="80"  />
            <el-table-column prop="platformSku" label="sku信息"  show-overflow-tooltip>
<!--				  <template #default="scope" >-->
<!--					  <div class='name'>{{scope.row.name}}</div>-->
<!--					  <span class="sku">{{scope.row.sku}} </span>-->
<!--				  </template>-->
            </el-table-column>
            <el-table-column prop="merchandiseCount"   label="销量" width="100" />
          </el-table>
        </div>
		  </div>
	 </el-col>
</template>
<script>
import {onMounted, reactive, ref, watch} from 'vue'
import summaryDataApi from '@/api/amazon/summary/summaryDataApi.js'

export default {
  name: "Goodsrank",
  components: {},
  props:["parameter"],
  setup(prop,context){
    //返回数据
    let chartTitle =ref();
    let tableData =reactive({records:[]}) ;
    let activeButton = ref('sku');

    // 仓库SKU排名点击事件
    const showSkuData = () => {
      activeButton.value = 'sku';
      // 这里添加获取仓库SKU排名数据的逻辑
      let params= {
        ... prop.parameter,
        type: 1
      }
      summaryDataApi.top10(params).then((res) => {
        tableData.records = res.data;
      });
    };

    // 平台SKU排名点击事件
    const showPlatformSkuData = () => {
      activeButton.value = 'platformSku';
      // 这里添加获取平台SKU排名数据的逻辑
      let params= {
        ... prop.parameter,
        type: 2
      }
      summaryDataApi.top10(params).then((res) => {
        tableData.records = res.data;
      });
    };

    watch(prop.parameter,(val)=>{
      // 格式化时间显示，包含时分秒
      const formatDateTime = (dateStr) => {
        if (!dateStr) return '';
        // 如果已经有完整的日期时间格式，直接使用；否则补充时分秒
        if (dateStr.length > 10) {
          return dateStr;
        } else {
          return dateStr + ' 00:00:00';
        }
      };
      const beginTime = formatDateTime(prop.parameter.beginDate);
      const endTime = formatDateTime(prop.parameter.endDate);
      chartTitle.value = beginTime + " ~ " + endTime;
      showSkuData();
    });

    onMounted(() => {
      showSkuData();
    });
  
    //返回数据
    return {
      tableData,
      chartTitle,
      activeButton,
      showSkuData,
      showPlatformSkuData
    };
  }
};
</script>
<style scoped>
	.groupname{
		padding-left:4px;
		color:#c1c1c1;
	}
	
	:deep(.el-col) {
		height: 100%;
		display: flex;
		flex-direction: column;
	}
	
	.pag-radius-bor {
		display: flex;
		flex-direction: column;
		overflow: hidden;
		flex: 1;
		min-height: 0;
	}
	
	.table-container {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-height: 0;
		overflow: hidden;
	}
	
	/* 自定义表格边框 - 完整的边框但不超出容器 */
	.table-container :deep(.custom-table) {
		border: 1px solid var(--el-table-border-color) !important;
		flex: 1;
		display: flex;
		flex-direction: column;
		height: 100%;
		width: 100% !important;
		max-width: 100%;
	}
	
	.table-container :deep(.custom-table .el-table__header-wrapper) {
		overflow: hidden;
	}
	
	.table-container :deep(.custom-table .el-table__body-wrapper) {
		flex: 1;
		overflow-x: auto;
		overflow-y: auto;
	}
	
	.table-container :deep(.custom-table .el-table__body) {
		overflow: visible !important;
	}
	
	:deep(.custom-table td),
	:deep(.custom-table th) {
		border-right: 1px solid var(--el-table-border-color) !important;
		border-left: 1px solid var(--el-table-border-color) !important;
		border-top: 1px solid var(--el-table-border-color) !important;
		border-bottom: 1px solid var(--el-table-border-color) !important;
	}
	
	:deep(.custom-table th:first-child),
	:deep(.custom-table td:first-child) {
		border-left: 1px solid var(--el-table-border-color) !important;
	}
	
	:deep(.custom-table th:last-child),
	:deep(.custom-table td:last-child) {
		border-right: 1px solid var(--el-table-border-color) !important;
	}
	
	:deep(.custom-table .el-table__inner-wrapper::before) {
		display: none !important;
	}
	
	:deep(.custom-table .el-table__inner-wrapper::after) {
		display: none !important;
	}
	
	:deep(.custom-table .el-table__border-left-patch) {
		display: none !important;
	}
	
	:deep(.custom-table .el-table__border-bottom-patch) {
		display: none !important;
	}
</style>