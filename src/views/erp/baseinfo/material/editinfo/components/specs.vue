<template>
	<h3 id="specs" class="tab-scroll">规格信息</h3>
	<el-form-item  label="带包装规格"  >
		<el-space :size="56">
		<div class="el-input-group-thir" v-if="baseForms.auditStatus === 2 && (dataForms.pkgdim.id && cp !== '1' && dataForms.deptManagerId != dataForms.currentUserId)">
        <el-input v-model="dataForms.pkgdim.length"  disabled @input="dataForms.pkgdim.length=CheckInputFloat(dataForms.pkgdim.length)" placeholder="长"></el-input>
        <el-input v-model="dataForms.pkgdim.width" disabled @input="dataForms.pkgdim.width=CheckInputFloat(dataForms.pkgdim.width)" placeholder="宽"></el-input>
        <el-input v-model="dataForms.pkgdim.height" disabled @input="dataForms.pkgdim.height=CheckInputFloat(dataForms.pkgdim.height)" placeholder="高">	<template #append>cm</template>
        </el-input>
		</div>
      <div v-else class="el-input-group-thir">
        <el-input v-model="dataForms.pkgdim.length" @input="dataForms.pkgdim.length=CheckInputFloat(dataForms.pkgdim.length)" placeholder="长"></el-input>
        <el-input v-model="dataForms.pkgdim.width" @input="dataForms.pkgdim.width=CheckInputFloat(dataForms.pkgdim.width)" placeholder="宽"></el-input>
        <el-input v-model="dataForms.pkgdim.height" @input="dataForms.pkgdim.height=CheckInputFloat(dataForms.pkgdim.height)" placeholder="高">	<template #append>cm</template>
        </el-input>
      </div>
		<el-input v-if="baseForms.auditStatus === 2 && (dataForms.pkgdim.id && cp !== '1' && dataForms.deptManagerId != dataForms.currentUserId) " disabled v-model="dataForms.pkgdim.weight" @input="dataForms.pkgdim.weight=CheckInputFloat(dataForms.pkgdim.weight)" placeholder="重">
			<template #append >kg</template>
		</el-input>
    <el-input v-else v-model="dataForms.pkgdim.weight" @input="dataForms.pkgdim.weight=CheckInputFloat(dataForms.pkgdim.weight)" placeholder="重">
      <template #append >kg</template>
    </el-input>

		</el-space>
	</el-form-item>
<!--	<el-form-item label="净品规格" v-if="type=='product'">-->
<!--		<el-space :size="56">-->
<!--		<div class="el-input-group-thir" v-if="dataForms.pkgdim.id && dataForms.deptManagerId != dataForms.currentUserId">-->
<!--			<el-input v-model="dataForms.itemdim.length" disabled @input="dataForms.itemdim.length=CheckInputFloat(dataForms.itemdim.length)" placeholder="长"></el-input>-->
<!--			<el-input v-model="dataForms.itemdim.width" disabled @input="dataForms.itemdim.width=CheckInputFloat(dataForms.itemdim.width)" placeholder="宽"></el-input>-->
<!--			<el-input v-model="dataForms.itemdim.height" disabled @input="dataForms.itemdim.height=CheckInputFloat(dataForms.itemdim.height)" placeholder="高">-->
<!--        <template #append >cm</template>-->
<!--      </el-input>-->
<!--		</div>-->

<!--      <div v-else class="el-input-group-thir">-->
<!--        <el-input v-model="dataForms.itemdim.length" @input="dataForms.itemdim.length=CheckInputFloat(dataForms.itemdim.length)" placeholder="长"></el-input>-->
<!--        <el-input v-model="dataForms.itemdim.width" @input="dataForms.itemdim.width=CheckInputFloat(dataForms.itemdim.width)" placeholder="宽"></el-input>-->
<!--        <el-input v-model="dataForms.itemdim.height" @input="dataForms.itemdim.height=CheckInputFloat(dataForms.itemdim.height)" placeholder="高">-->
<!--          <template #append >cm</template>-->
<!--        </el-input>-->
<!--      </div>-->

<!--		<el-input v-if="dataForms.pkgdim.id && dataForms.deptManagerId != dataForms.currentUserId" disabled v-model="dataForms.itemdim.weight" @input="dataForms.itemdim.weight=CheckInputFloat(dataForms.itemdim.weight)" placeholder="重">-->
<!--			<template #append >kg</template>-->
<!--		</el-input>-->
<!--      <el-input v-else v-model="dataForms.itemdim.weight" @input="dataForms.itemdim.weight=CheckInputFloat(dataForms.itemdim.weight)" placeholder="重">-->
<!--        <template #append >kg</template>-->
<!--      </el-input>-->
<!--		</el-space>-->
<!--	</el-form-item>-->
<!--	<el-form-item label="单箱规格"  v-if="type=='product'">-->
<!--		<el-space :size="56">-->

<!--		<div class="el-input-group-thir" v-if="dataForms.pkgdim.id && dataForms.deptManagerId != dataForms.currentUserId">-->
<!--			<el-input v-model="dataForms.boxdim.length" disabled @input="dataForms.boxdim.length=CheckInputFloat(dataForms.boxdim.length)" placeholder="长"></el-input>-->
<!--			<el-input v-model="dataForms.boxdim.width" disabled @input="dataForms.boxdim.width=CheckInputFloat(dataForms.boxdim.width)" placeholder="宽"></el-input>-->
<!--			<el-input v-model="dataForms.boxdim.height" disabled @input="dataForms.boxdim.height=CheckInputFloat(dataForms.boxdim.height)" placeholder="高">-->
<!--				<template #append>cm</template>-->
<!--			</el-input>-->
<!--		</div>-->
<!--      <div v-else class="el-input-group-thir">-->
<!--        <el-input v-model="dataForms.boxdim.length" @input="dataForms.boxdim.length=CheckInputFloat(dataForms.boxdim.length)" placeholder="长"></el-input>-->
<!--        <el-input v-model="dataForms.boxdim.width" @input="dataForms.boxdim.width=CheckInputFloat(dataForms.boxdim.width)" placeholder="宽"></el-input>-->
<!--        <el-input v-model="dataForms.boxdim.height" @input="dataForms.boxdim.height=CheckInputFloat(dataForms.boxdim.height)" placeholder="高">-->
<!--          <template #append>cm</template>-->
<!--        </el-input>-->
<!--      </div>-->

<!--		<el-input v-if="dataForms.pkgdim.id && dataForms.deptManagerId != dataForms.currentUserId" disabled v-model="dataForms.boxdim.weight" @input="dataForms.boxdim.weight=CheckInputFloat(dataForms.boxdim.weight)" placeholder="重">-->
<!--			<template #append >kg</template>-->
<!--		</el-input>-->
<!--      <el-input v-else v-model="dataForms.boxdim.weight" @input="dataForms.boxdim.weight=CheckInputFloat(dataForms.boxdim.weight)" placeholder="重">-->
<!--        <template #append >kg</template>-->
<!--      </el-input>-->
<!--		</el-space>-->
<!--	</el-form-item>-->
<!--	<el-form-item label=" 单箱数量"  v-if="type=='product'">-->
<!--		<el-input class="in-wi-24" v-model="dataForms.boxnum" @input="dataForms.boxnum=CheckInputInt(dataForms.boxnum)" placeholder="单箱数量"> </el-input>-->
<!--	</el-form-item>-->
</template>

<script setup>
	import {ArrowDown,Edit} from '@element-plus/icons-vue'
	import {Plus,} from '@icon-park/vue-next';
	import { ref,reactive,onMounted,watch,toRefs } from 'vue';
	import {CheckInputFloat,CheckInputInt} from '@/utils/index.js';
	import {useRouter } from 'vue-router';
	let router = useRouter()
	const type=router.currentRoute.value.query.type;
	const cp=router.currentRoute.value.query.cp;
	let props = defineProps({
	  dataForms:Object,
    baseForms: Object
	})
	let {dataForms,baseForms} =toRefs(props);
	onMounted(()=>{
		 
	})
		 
</script>

<style>
</style>
