<template>
  <div v-if="homeAuthority == 1" class="dashboard-wrapper">
    <!-- 报告标题 -->
    <div class="report-header">
      <span class="report-title">销售报告</span>
      <span class="update-time">更新时间：{{ refreshtime }}</span>
    </div>

    <!-- 数据卡片区域 -->
    <el-row :gutter="12" class="stats-row">
      <el-col :span="8" v-for='(s, index) in saleData' :key="index">
        <div class="stat-card" :class="`stat-card-${index + 1}`">
          <div class="stat-card-inner">
            <div class="stat-label">{{ s.label }}</div>
            <div class="stat-value">
              <span class="value-text">{{ s.data }}</span>
              <el-select 
                class="currency-select" 
                v-model="currency" 
                @change="currencyChange" 
                v-if="index === 2 || index === 5"
                size="small"
              >
                <el-option v-for="item in exchangeRateOptions" :key="item.money" :label="item.symbol" :value="item.money" />
              </el-select>
            </div>
          </div>
          <div class="stat-card-bg"></div>
        </div>
      </el-col>
    </el-row>

    <!-- 筛选器区域 -->
    <div class="filter-bar">
      <el-space wrap :size="12">
        <el-select 
          v-model="platformCode" 
          placeholder="全部平台"
          filterable
          clearable 
          multiple
          collapse-tags
          collapse-tags-tooltip
          @change="platformChange" 
          @clear="platformClear"
          class="filter-select"
        >
          <el-option v-for="item in platformData" :key="item.value" :label="item.label" :value="item.value"></el-option>
        </el-select>
        <el-select 
          v-model="shopName" 
          placeholder="全部店铺" 
          filterable
          clearable 
          multiple
          collapse-tags
          collapse-tags-tooltip
          @change="shopChange" 
          @clear="shopClear"
          class="filter-select"
        >
          <el-option v-for="item in storeData" :key="item.value" :label="item.label" :value="item.value"></el-option>
        </el-select>
        <Datepicker @changedate="changedate" :short-index="'0'" clearable/>
      </el-space>
    </div>

    <!-- 图表区域 -->
    <el-row :gutter="12" class="charts-section">
      <!-- 销售趋势：加宽显示 -->
      <el-col :span="12" class="chart-col">
        <Salechart ref="salechart.value" :parameter="param" />
      </el-col>
      <!-- 商品排名：略微缩短宽度 -->
      <el-col :span="7" class="chart-col">
        <Goodsrank :parameter="param" />
      </el-col>
      <!-- 汇率和待办事项 -->
      <el-col :span="5" class="exchange-col">
        <!-- 待办事项 -->
        <div style='margin-bottom:8px;'>
          <Stockchart :parameter="param" />
        </div>
        <!-- 汇率 -->
        <el-space style='margin-bottom:6px;'>
            <span class='pag-title'>汇率</span>
          </el-space>
        <div class='pag-radius-bor'>
          <div class="exchange-card">
            <div class="exchange-content">
              <div 
                v-for="(rate, idx) in exchangeRate" 
                :key="idx" 
                class="exchange-item"
              >
                <div class="exchange-formula">
                  <span class="exchange-base">1</span>
                  <span class="exchange-symbol">{{ rate.symbol }}</span>
                  <span class="exchange-equal">=</span>
                  <span class="exchange-value">{{ rate.money }}</span>
                  <span class="exchange-target">CNY</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- <el-row :gutter="16" style='margin-bottom:16px;'>-->
    <!--	   &lt;!&ndash; 广告表现 &ndash;&gt;-->
    <!--	    <Adchart  :parameter="param"/>-->
    <!--	   &lt;!&ndash;店铺绩效&ndash;&gt;-->
    <!--	   <Storeshow :parameter="param"/>-->
    <!--	   &lt;!&ndash;销售业绩排名&ndash;&gt;-->
    <!--	   <Personrank/>-->
    <!-- </el-row>-->
    <el-row :gutter="16">
      <!--商品销售排名 -->
      <!--     <Goodsrank :parameter="param"/>-->
      <!--公告 -->
      <!--	  <Notice  :span="6"/>-->
      <!--	   &lt;!&ndash;开发服务&ndash;&gt;-->
      <!--	   <Service :span="6"/>-->
    </el-row>
  </div>
  <div v-else-if="homeAuthority == 2" class='main-sty' style='flex: 1 1 0%;'>
    <el-row :gutter="16" style="height: calc(100vh - 70px);">
      <!--公告 -->
      <Notice :span="12" />
      <!--开发服务-->
      <Service :span="12" />
    </el-row>
  </div>
  <div v-else class='main-sty' style='flex: 1 1 0%;'>
    <el-row :gutter="16"
      style="height: calc(100vh - 70px);text-align: center;justify-content: center;align-items: center;">
      <!--公告 -->
      正在加载中...
    </el-row>
  </div>
</template>

<script>
import Service from "./components/service.vue";
import Notice from "./components/notice.vue";
import Goodsrank from "./components/goodsrank.vue";
import Personrank from "./components/personrank.vue";
import Storeshow from "./components/storeshow.vue";
import Adchart from "./components/adchart.vue";
import Stockchart from "./components/stockchart.vue";
import Comparechart from "./components/comparechart.vue";
import Piechart from "./components/piechart.vue";
import Salechart from "./components/salechart.vue";
import { DownSmall, Help, UpSmall } from '@icon-park/vue-next';
import summaryDataApi from '@/api/amazon/summary/summaryDataApi.js'
import { userPlatformList, userSelectList } from '@/api/amazon/shop/shop.js';
import userApi from '@/api/sys/admin/userApi.js';
import { onMounted, reactive, ref } from 'vue'
import Datepicker from '@/components/header/datepicker.vue';

export default {
  name: '主页',
  components: {
    Help, UpSmall, DownSmall, Salechart, Piechart, Comparechart,
    Stockchart, Adchart, Storeshow, Personrank, Goodsrank, Notice, Service, Datepicker
  },
  setup() {
    let salechart = ref(Salechart);
    let storeData = ref([]);
    let platformData = ref([]);
    let shopName = ref([]);
    let platformCode = ref([]);
    let currency = ref(1);
    let homeAuthority = ref(0);
    let lastqty = reactive({});
    let loading = ref(true);
    let refreshtime = ref('');
    let saleData = ref([
      {
        label: '本月产品销量',
        data: '0',
        lastdata: '0'
      },
      {
        label: '本月订单量',
        data: '0',
        lastdata: '0'
      },
      {
        label: '本月销售额',
        data: '0',
        lastdata: '0'
      },
      {
        label: '今日产品销量',
        data: '0',
        lastdata: '0'
      },
      {
        label: '今日订单量(整单)',
        data: '0',
        lastdata: '0'
      },
      {
        label: '今日销售额',
        data: '0',
        lastdata: '0'
      },
    ])
    let salesVolumeCNY = ref(null)
    let dailySalesVolumeCNY = ref(null)
    let exchangeRate = ref([])
    let exchangeRateOptions = ref([])
    //获取平台列表
    function getPlatformData() {
      userPlatformList().then((res) => {
        platformData.value = [];
        // platformData.value.push({"value":"","label":""});
        res.data.forEach((item) => {
          platformData.value.push({ "value": item.platformCode, "label": item.platformName });
        });
      })
    }

    //获取店铺列表
    function getShopData() {
      const params = {};
      if (platformCode.value && platformCode.value.length > 0) {
        params.platformCode = platformCode.value.join(',');
      }
      userSelectList(params).then((res) => {
        storeData.value = [];
        res.data.forEach((item) => {
          storeData.value.push({ "value": item.shopName, "label": item.shopAlias ? item.shopAlias : item.shopName });
        });
        // 清空店铺选择
        shopName.value = [];
      })
    }
    async function getSummaryData() {
      fetchExchangeRate();
      summaryDataApi.getSummaryData().then((res) => {
        const d = res.data || {};
        // 基础数量
        saleData.value[0] = { "label": "本月产品销量", "data": d.monthMerchandiseCount ?? 0 };
        saleData.value[1] = { "label": "本月订单量", "data": d.monthOrderCount ?? 0 };
        saleData.value[3] = { "label": "今日产品销量", "data": d.dayMerchandiseCount ?? 0 };
        saleData.value[4] = { "label": "今日订单量(整单)", "data": d.todayOrderCount ?? 0 };
        // 金额（默认以 CNY 展示）
        salesVolumeCNY.value = typeof d.monthTotal === 'number' ? d.monthTotal : 0;
        dailySalesVolumeCNY.value = typeof d.dayTotal === 'number' ? d.dayTotal : 0;
        saleData.value[2] = { "label": "本月销售额", "data": (salesVolumeCNY.value / currency.value).toFixed(2), "lastdata": saleData.value[2].lastdata };
        saleData.value[5] = { "label": "今日销售额", "data": (dailySalesVolumeCNY.value / currency.value).toFixed(2), "lastdata": saleData.value[5].lastdata };
        refreshtime.value = new Date().format("yyyy-MM-dd hh:mm:ss");
      })
    }

    function fetchExchangeRate() {
      summaryDataApi.getExchangeRate().then((res) => {
        exchangeRate.value = res.data
        exchangeRateOptions.value = [{
          symbol: 'CNY',
          money: 1
        },
        ...res.data]
      })
    }

    function currencyChange() {
      // 更新月销售额 (index 2)
      if (salesVolumeCNY.value !== null) {
        let monthlyTotal = salesVolumeCNY.value / currency.value
        saleData.value[2] = { "label": "本月销售额", "data": monthlyTotal.toFixed(2), "lastdata": saleData.value[2].lastdata };
      }
      // 更新日销售额 (index 5)
      if (dailySalesVolumeCNY.value !== null) {
        let dailyTotal = dailySalesVolumeCNY.value / currency.value
        saleData.value[5] = { "label": "今日销售额", "data": dailyTotal.toFixed(2), "lastdata": saleData.value[5].lastdata };
      }
    }


    onMounted(async () => {
      await userApi.limitData("home").then(res => {
        if (res.data == "true") {
          homeAuthority.value = 2;
        } else {
          homeAuthority.value = 1;
          getPlatformData(); // 获取平台列表
          getShopData();
          getSummaryData();
        }
        loading.value = false;
      })
    });
    let param = ref({});

    function changedate(dates) {
      param.value.begin = dates.start + " 00:00:00";
      param.value.beginDate = dates.start + " 00:00:00";
      // 确保结束日期也包含时分秒
      if (dates.end && dates.end.length <= 10) {
        param.value.end = dates.end + " 23:59:59";
        param.value.endDate = dates.end + " 23:59:59";
      } else {
        param.value.end = dates.end;
        param.value.endDate = dates.end;
      }
    }

    function platformChange() {
      param.value.platformCode = platformCode.value.length > 0 ? platformCode.value.join(',') : '';
      getShopData(); // 重新获取店铺列表
    }

    function platformClear() {
      platformCode.value = [];
      param.value.platformCode = '';
      getShopData(); // 重新获取全部店铺列表
    }

    function shopChange() {
      param.value.shopName = shopName.value.length > 0 ? shopName.value.join(',') : '';

    }

    function shopClear() {
      shopName.value = [];
      param.value.shopName = '';
    }

    //返回数据
    return {
      salechart,
      saleData,
      shopName,
      platformCode,
      storeData,
      platformData,
      currency,
      changedate,
      shopChange,
      platformChange,
      platformClear,
      shopClear,
      param,
      lastqty,
      refreshtime,
      homeAuthority,
      exchangeRate,
      exchangeRateOptions,
      currencyChange,
    }
  },



}
</script>

<style scoped>
/* 主容器 */
.dashboard-wrapper {
  padding: 8px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  min-height: calc(100vh - 70px);
  overflow-y: auto;
}

/* 筛选器区域 */
.filter-bar {
  background: #ffffff;
  border-radius: 6px;
  padding: 8px 12px;
  margin-bottom: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

/* 选中标签样式：浅蓝色背景，字体加深，垂直居中 */
:deep(.el-select__tags .el-tag) {
    background-color: #e6f3ff;
    border-color: #b3d9ff;
    color: #333;
    font-weight: 500;
    display: inline-flex;
    align-items: center;
    line-height: 1;
}

.filter-select {
  min-width: 160px;
}

/* 报告标题 */
.report-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  padding: 0 2px;
}

.report-title {
  font-size: 16px;
  color: #1f2937;
}

.update-time {
  font-size: 14px;
  color: #6b7280;
}

/* 数据卡片 */
.stats-row {
  margin-bottom: 8px;
}

.stat-card {
  position: relative;
  background: #ffffff;
  border-radius: 6px;
  padding: 10px;
  height: 70px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.2s ease;
  margin-bottom: 6px;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-card-bg {
  position: absolute;
  top: 0;
  right: 0;
  width: 80px;
  height: 80px;
  border-radius: 50%;
  opacity: 0.08;
  transform: translate(20px, -20px);
}

.stat-card-1 .stat-card-bg {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-card-2 .stat-card-bg {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-card-3 .stat-card-bg {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-card-4 .stat-card-bg {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-card-5 .stat-card-bg {
  background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
}

.stat-card-6 .stat-card-bg {
  background: linear-gradient(135deg, #30cfd0 0%, #330867 100%);
}

.stat-card-inner {
  position: relative;
  z-index: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.stat-label {
  font-size: 12px;
  color: #6b7280;
  font-weight: 500;
  margin-bottom: 4px;
}

.stat-value {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}

.value-text {
  font-size: 18px;
  font-weight: 700;
  color: #1f2937;
  line-height: 1.2;
}

.currency-select {
  width: 75px;
}

/* 图表区域 */
.charts-section {
  margin-bottom: 5px;
  min-height: 420px;
  max-height: calc(100vh - 340px);
}

.charts-section .el-row {
  display: flex;
  align-items: stretch;
}

.chart-col {
  margin-bottom: 0;
  display: flex;
  flex-direction: column;
  /* height: 100%; */
  overflow-y: auto;
  overflow-x: hidden;
}

.chart-col > * {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 100%;
  overflow: visible;
}

.chart-col .pag-radius-bor {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overflow-x: hidden;
}

.chart-col :deep(.el-col) {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.chart-col :deep(.pag-radius-bor) {
  max-height: 100%;
}

/* 底部区域 */
.bottom-section {
  margin-bottom: 10px;
}

/* 汇率卡片 */
.exchange-col {
  margin-bottom: 0;
  display: flex;
  flex-direction: column;
  /* height: 100%; */
  overflow: hidden;
}

.exchange-col .pag-radius-bor {
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
}

.exchange-card {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.exchange-content {
  display: flex;
  flex-direction: column;
  gap: 6px;
  overflow-y: auto;
  flex: 1;
}

.exchange-item {
  padding: 6px;
  background: #f8fafc;
  border-radius: 4px;
  border: 1px solid #e2e8f0;
}

.exchange-formula {
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 14px;
  font-weight: 500;
  flex-wrap: wrap;
}

.exchange-base {
  color: #1f2937;
  font-weight: 600;
}

.exchange-symbol {
  color: #3b82f6;
  font-weight: 700;
  font-size: 14px;
}

.exchange-equal {
  color: #6b7280;
  margin: 0 1px;
}

.exchange-value {
  color: #10b981;
  font-weight: 700;
  font-size: 14px;
}

.exchange-target {
  color: #6b7280;
  font-weight: 500;
  margin-left: 2px;
  font-size: 14px;
}

/* 其他样式 */
.main-sty {
  background-color: var(--el-color-info-lighter);
  flex: 1 1 0%;
}

.dark .main-sty {
  background-color: #000;
}

/* 暗色模式支持 */
.dark .dashboard-wrapper {
  background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
}

.dark .filter-bar,
.dark .stat-card,
.dark .report-title {
  color: #f3f4f6;
}

.dark .update-time {
  color: #9ca3af;
}

.dark .stat-label {
  color: #9ca3af;
}

.dark .value-text {
  color: #f3f4f6;
}

.dark .exchange-item {
  background: #1f1f1f;
  border-color: #404040;
}

.dark .exchange-base {
  color: #f3f4f6;
}

.dark .exchange-target {
  color: #9ca3af;
}
</style>