

<template>
<div>
  <PreviewFile
      v-model:dialog-visible="dialogVisible"
      :download="download"
      :file="file"
      :title="title"
      @preIndex="preIndex"
      @nextIndex="nextIndex"

  />
</div>
</template>

<script setup>

import PreviewFile from './PreviewFile.vue'
import {reactive, ref} from "vue";

const dialogVisible = ref(false)
const title = ref("")

const fileType = ref('')

let file = reactive({
  name:'',
  filePath:'',
})

let download = reactive({
  url:"",
  method: 'get',
  params: {filePath:""}
})

const fileList = ref([])

const currentIndex = ref(0); //当前张

function preIndex(){
  if (fileList.value.length === 0){
    currentIndex.value = -1
  }else {
    if (currentIndex.value <= 0){
      currentIndex.value = 0
    }else {
      currentIndex.value --;
    }
  }
  showFile()

}

function nextIndex(){
  if (fileList.value.length === 0){
    currentIndex.value = -1
  }else {
    if (currentIndex.value >= fileList.value.length - 1){
      currentIndex.value = fileList.value.length - 1
    }else {
      currentIndex.value ++;
    }
  }
  showFile()
}

function showFile(){
  if (currentIndex.value < 0){
    return -1;
  }else {
    file.name = fileList.value[currentIndex.value].name
    file.filePath = fileList.value[currentIndex.value].filePath
    download.url = '/purchase/api/purchase/attachment/filePreview'
    download.params.filePath = fileList.value[currentIndex.value].filePath
    title.value = "( " +file.name.substring(file.name.lastIndexOf('.') + 1)+" ) "+ '文件预览'
  }
}

function show(files){
  dialogVisible.value = true
  fileList.value = files ? files : []
  currentIndex.value = 0
  showFile()
}

function close(){

}
defineExpose({ show });
</script>

<style scoped>

</style>