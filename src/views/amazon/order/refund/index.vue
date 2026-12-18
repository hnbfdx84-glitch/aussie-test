<template>
  <p style="text-align: center; margin: 0 0 20px">
     自定义订单模版
  </p>
  <div style="text-align: center;">
    <el-transfer
        v-model="rightValue"
        style="text-align: left; display: inline-block"
        filterable
        target-order="original"
        :render-content="renderFunc"
        :titles="['全部属性', '自定义属性']"
        :button-texts="['To left', 'To right']"
        :format="{
        noChecked: '${total}',
        hasChecked: '${checked}/${total}',
      }"
        :data="data"
        @change="handleChange"
    >
    </el-transfer>

  </div >
  <div style="text-align: center">
    <el-button @click="downloadCustomTemp"> 下载自定义模版 </el-button>
  </div>


</template>

<script setup>
import {onMounted, ref, watch} from "vue";
import orderApi from "@/api/erp/order/orderApi"


const data = ref([])
const rightValue = ref([])


const renderFunc = (h, option) => h('span', null, option.label)

const handleChange = (
    value,
    direction,
    movedKeys
) => {
  console.log(value, direction, movedKeys)
}

function downloadCustomTemp(){
  orderApi.downloadCustomTemp(rightValue.value).then(res=>{
    console.log(res)
  })
}

onMounted(()=>{
  orderApi.getOrderTempAttr().then(res=>{
    data.value = []
    let len =  res.data.length;
    for (let i = 0; i < len; i++) {
        data.value.push({
          key: res.data[i],
          label: res.data[i]['tempName'],
        })
    }
  })
})

</script>

<style scoped>
:deep(.el-transfer-panel__body){
  height: 600px !important;
}
</style>
