<template>
	<el-col :span='28'>
		<!-- 销售趋势图表（产品销量 / 订单量 / 订单金额） -->
		<el-space style='margin-bottom:6px;'>
			<span class='pag-title'>销售与订单趋势</span><span class='pag-small-Extra'>{{ chartTitle }}</span>
		</el-space>
		<div class='pag-radius-bor salechart-wrapper'>
			<div class='ch-da-toggle'>
				<el-space :size="16" spacer="|">
					<div v-for='(h, index) in summarysaleData' :key='index' class="data-group">
						<div>
							<div style='font-size:12px;color:#666'>
 								{{ h.label }}
 								<span class="legend-symbol" :style="{ '--legend-color': getLegendColor(h.label), opacity: h.checked ? 1 : 0.3 }"></span>
							</div>
							<div class='pag-data-num cell-t-8' @mouseenter="chartLineLabelShowHide(h.label)"
								@mouseleave="chartLineLabelShowHide('#')">{{ h.data }}</div>
						</div>
						<el-checkbox v-model="h.checked" @change="lineCheckChange" label="" size="large"></el-checkbox>
					</div>
				</el-space>
			</div>
			<div id='salechart' class='salechart-canvas'>
			</div>
		</div>
	</el-col>
</template>
<script>
import * as echarts from 'echarts'
import { ref, reactive, onMounted, onUnmounted, watch, nextTick } from 'vue'
import summaryDataApi from '@/api/amazon/summary/summaryDataApi.js';
import { useDark, useToggle } from "@vueuse/core";
export default {
	name: 'Salechart',
	props: ["parameter"],
	components: { useDark, },
	setup(prop, context) {
		let summarysaleData = ref([{
			label: '产品销量',
			data: '0',
			checked: true,
		}, {
			label: '订单量(整单)',
			data: '0',
			checked: false,
		}, {
			label: '订单金额(CNY)',
			data: '0',
			checked: true,
		}
		]);
		let chartTitle = ref("");
 		let checkboxGroup = ref(['产品销量']);
		let resizeHandler = null;
		let resizeObserver = null;


		function lineCheckChange() {
			var myChart = echarts.getInstanceByDom(document.getElementById('salechart'));
			if (!myChart) return;
			var option = myChart.getOption();
			summarysaleData.value.forEach((item) => {
				if (item.checked) {
					option.legend[0].selected[item.label] = true;
				} else {
					option.legend[0].selected[item.label] = false;
				}
			})
			myChart.setOption(option);
		}
		
		function chartLineLabelShowHide(label) {
			var myChart = echarts.getInstanceByDom(document.getElementById('salechart'));
			if (myChart && myChart.getOption) {
				var option = myChart.getOption();

				option.series.forEach((series, index) => {
					if (option.legend[0].selected[label] && label == series.name) {
						series.itemStyle = {
							normal: {
								label: {
									show: true,
									textStyle: {
										color: '#333',
									},
									formatter: function (params) { return params.value }
								},
								lineStyle: {
									width: 5
								},

							}
						};
					} else {
						series.itemStyle = {
							normal: {
								label: {
									show: false,
									textStyle: {
										color: '#333',
									},
									formatter: function (params) { return params.value }
								},
								lineStyle: {
									width: 2
								},

							}
						};
					}

				})
				myChart.setOption(option);
			}
		}
		function generalChart(series, label, titles) {
			var chartDom = document.getElementById('salechart');
			if (!chartDom) return;
			var myChart = echarts.getInstanceByDom(chartDom);
			if (!myChart) {
				myChart = echarts.init(chartDom);
			}
 			// 根据当前勾选状态构建图例选中项
 			var selectedMap = {};
 			summarysaleData.value.forEach((it) => {
 				selectedMap[it.label] = !!it.checked;
 			});
			var option = {
				tooltip: {
					trigger: 'axis',
				},
				legend: {
					data: titles,
					right: 0,
					top: 16,
					icon: "circle",
					itemWidth: 6,
					itemHeight: 6,
					show: true,
 					selected: selectedMap
				},
				xAxis: {
					boundaryGap: false,
					data: label,
					axisLine: {
						show: false
					},
					axisTick: {
						show: false
					},
					axisLabel: {
						color: "#acb0b9"
					},

				},
				grid: {
					top: 80,
					right: 40,
					left: 48,
					bottom: 20,
					containLabel: true
				},
				yAxis: [
					{
						type: 'value',
						name: '产品销量 / 订单量(整单)',
						axisLabel: {
							color: "#acb0b9"
						},
						splitLine: {
							lineStyle: {
								color: "rgba(170,170,170,0.2)"
							}
						}
					},
					{
						type: 'value',
						name: '订单金额(CNY)',
						position: 'right',
						axisLabel: {
							color: "#acb0b9"
						},
						splitLine: {
							show: false
						}
					}
				],
				series: series
			}

			myChart.setOption(option);
 			// 再次同步一次选中状态，确保渲染后与勾选一致
 			lineCheckChange();
			// 确保图表适应容器大小
			nextTick(() => {
				setTimeout(() => {
					myChart.resize();
				}, 50);
			});
		}
		function loadChartData() {
			prop.parameter.bytime = "Daily";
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
			summaryDataApi.queryChartSales(prop.parameter).then(async (res) => {
				let label = res.data.labels;
				let quantity = res.data.quantityList;
				let ordernumber = res.data.orderNumberList;
				let orderamount = res.data.orderAmountList;
				
				// 更新数据
				for (let i = 0; i < summarysaleData.value.length; i++) {
					let dataKey = summarysaleData.value[i];
					if (dataKey.label === '产品销量') {
						dataKey.data = res.data.saleSku;
					} else if (dataKey.label === '订单量(整单)') {
						dataKey.data = res.data.saleOrder;
					} else if (dataKey.label === '订单金额(CNY)') {
						dataKey.data = res.data.totalAmount || 0;
					}
				}
				
				// 销售趋势图表（产品销量、订单量、订单金额）
				let saleTitles = ['产品销量', '订单量(整单)', '订单金额(CNY)'];
				let saleSeries = [];
 				var serieQuantity = {
					smooth: 0.5,
 					name: '产品销量',
					type: 'line',
					data: quantity,
					lineStyle: {
						color: '#FF6700',
					},
					itemStyle: {
						color: '#FF6700',
					}
				};
				var serieoOrdernumber = {
					smooth: 0.5,
					name: '订单量(整单)',
					type: 'line',
					data: ordernumber,
					lineStyle: {
						color: '#E6A23C',
					},
					itemStyle: {
						color: '#E6A23C',
					}
				};
				saleSeries.push(serieQuantity);
				saleSeries.push(serieoOrdernumber);
				
				var serieOrderAmount = {
					smooth: 0.5,
					name: '订单金额(CNY)',
					type: 'line',
					yAxisIndex: 1,
					data: orderamount,
					lineStyle: {
						color: '#67C23A',
					},
					itemStyle: {
						color: '#67C23A',
					}
				};
				saleSeries.push(serieOrderAmount);
				
				nextTick(() => {
					generalChart(saleSeries, label, saleTitles);
					// 确保图表在DOM更新后正确渲染
					setTimeout(() => {
						var saleChart = echarts.getInstanceByDom(document.getElementById('salechart'));
						if (saleChart) {
							saleChart.resize();
						}
					}, 150);
				})

			});
		}
 		function getLegendColor(label){
 			if(label === '产品销量'){ return '#FF6700'; }
 			if(label === '订单量(整单)') { return '#E6A23C'; }
 			if(label && label.indexOf('订单金额') === 0){ return '#67C23A'; }
 			return '#8c8c8c';
 		}
		watch(prop.parameter, (val) => { loadChartData(); }, { immediate: true });
		onMounted(() => {
			loadChartData();
			// 使用ResizeObserver监听容器尺寸变化
			nextTick(() => {
				const saleChartDom = document.getElementById('salechart');
				
				if (saleChartDom) {
					// 窗口resize监听
					if (!resizeHandler) {
						resizeHandler = () => {
							var saleChart = echarts.getInstanceByDom(saleChartDom);
							if (saleChart) saleChart.resize();
						};
						window.addEventListener('resize', resizeHandler);
					}
					
					// ResizeObserver监听容器变化
					resizeObserver = new ResizeObserver(() => {
						var saleChart = echarts.getInstanceByDom(saleChartDom);
						if (saleChart) saleChart.resize();
					});
					
					resizeObserver.observe(saleChartDom);
				}
			});
		});
		
		onUnmounted(() => {
			// 清理资源
			if (resizeHandler) {
				window.removeEventListener('resize', resizeHandler);
				resizeHandler = null;
			}
			if (resizeObserver) {
				resizeObserver.disconnect();
				resizeObserver = null;
			}
		});
		//返回数据
		return {
 			summarysaleData, chartTitle, checkboxGroup, lineCheckChange, chartLineLabelShowHide, getLegendColor
		}

	},

}
</script>
<style>
.ch-da-toggle .el-checkbox {
	margin-left: auto;
}

.ch-da-toggle .el-space {
	display: flex
}

.ch-da-toggle .el-space__item {
	width: 100%
}

.ch-da-toggle span {
	color: var(--el-border-color-base)
}

.mcheckbox {
	display: flex;
}

.mcheckbox .data-group {

	justify-content: space-between;
}

.mcheckbox .el-checkbox__label {
	float: left;
}

.orange {
	color: #FF6700;
}

.warning {
	color: #E6A23C;
}

.green {
	color: #67C23A;
}
 
 .legend-dot{
 	display:inline-block;
 	width:8px;
 	height:8px;
 	border-radius:50%;
 	vertical-align:middle;
 }
 .legend-dot--after{ margin-left:6px; }
 
 .legend-symbol{
 	display:inline-block;
 	width:36px;
 	height:4px;
 	background: var(--legend-color);
 	position:relative;
 	vertical-align:middle;
 	margin-left:8px;
 	border-radius:3px;
 }
 .legend-symbol::after{
 	content:'';
 	position:absolute;
 	left:50%;
 	top:50%;
 	transform: translate(-50%,-50%);
 	width:10px;
 	height:10px;
 	border-radius:50%;
 	background: var(--legend-color);
 	border:2px solid #fff;
 	box-shadow: 0 0 0 1px var(--legend-color);
 }
 
.salechart-wrapper{
	display:flex;
	flex-direction:column;
	height:100%;
	min-height:0;
}

.salechart-canvas{
	flex:1;
	min-height:320px;
	width:100%;
}

 .legend-text--disabled{
 	color: var(--el-text-color-placeholder);
 }
</style>
