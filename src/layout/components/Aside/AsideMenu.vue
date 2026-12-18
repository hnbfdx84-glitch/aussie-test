<template>
    <div id="menubar" :class="theme">
        <div class="horizontal-menubar">



			 <div class="logo pointer" @click="goHome">
         <el-image class="logo-image" src="/logo.png"></el-image>
<!--                <el-image :src="$require('common/color-logo.png')"></el-image>-->
			 </div>
            
		   <el-menu 
		           :default-active="activeIndex"
                class="el-menu-horizontal"
                mode="horizontal"
		           :default-openeds="[1]">
                <el-sub-menu 
				   v-for="(item,index) in menuData.list" 
                    :key="item.id" 
                    :index='index+""'>
                    <template #title>
		                     <icon-park 
							    v-if="theme=='themeLight'"
							    :type="item.iconName" 
				                 theme="outline" 
							     :size="18" 
							    :strokeWidth="3"/>
								<icon-park
								   v-else
								   :type="item.iconName" 
								    theme="outline" 
								    :size="18" 
								   :strokeWidth="4"/>
		           <span>{{item.name}}</span>
                    </template>
                    
                    <!-- 子菜单内容 -->
                    <template v-if="getSubmenu(item.id)">
<!--                        <el-menu-item-group -->
<!--                            v-for="subgroup in getSubmenu(item.id).menugroup" -->
<!--                            :key="subgroup.id"-->
<!--                            :title="subgroup.name">-->
<!--                            <el-menu-item -->
<!--                                v-for="sub in subgroup.namegroup" -->
<!--                                :key="sub.id"-->
<!--                                @click="handleSubMenu(sub)">-->
<!--                                {{sub.name}}-->
<!--		                        </el-menu-item>-->
<!--                        </el-menu-item-group>-->


                        <div class="warpperBox">
                            <el-menu-item-group
                                v-for="subgroup in getSubmenu(item.id).menugroup" :key="subgroup.id"
                                :title="subgroup.name">
                              <el-menu-item
                                  v-for="sub in subgroup.namegroup"
                                  :key="sub.id"
                                  @click="handleSubMenu(sub)">
                                {{sub.name}}
                              </el-menu-item>
                            </el-menu-item-group>
                        </div>

                    </template>
                </el-sub-menu>
            </el-menu>

            <HeaderPlatform class="platform-menu"/>
          <timeZoneWorld style="position: absolute;right: 1px"></timeZoneWorld>
           </div>

    </div>
</template>

<script>
import {IconPark} from '@icon-park/vue-next/es/all';

import {
  Ad,
  Calculator,
  Commodity,
  Config,
  Cruise,
  Finance,
  HeadsetOne,
  Home,
  HomeTwo,
  SalesReport,
  Ship,
  ShoppingBag,
  Workbench
} from '@icon-park/vue-next';
import {ArrowRightBold} from "@element-plus/icons-vue"
import {defineComponent, inject, onMounted, reactive, ref, watch} from 'vue'
import {useRoute} from 'vue-router'
import {menuApi} from "@/api/sys/admin/menuApi.js";
import {menuDataModel, submenulistModel} from '@/model/sys/admin/menu.js';
import HeaderPlatform from "../Header/HeaderPlatform.vue";
import timeZoneWorld from "@/views/amazon/common/timeZone.vue";
import router from "@/router";
import Dialog from "@/views/amazon/listing/analysis/components/dialog.vue";

export default defineComponent({
        name: "AsideMenu",
        components:{
          Dialog,
			Cruise, HeaderPlatform,
			HomeTwo, timeZoneWorld,
			ArrowRightBold,
            Commodity,
            SalesReport,
			Calculator,
            ShoppingBag,
            Home,
            Ship,Ad,Finance,
            HeadsetOne,Config,Workbench,
            IconPark,menuApi,menuDataModel,submenulistModel
        },
    setup() {
      const emitter = inject("emitter");
		   let timer = ''
           let drawer = ref(false);
      let dialogVisible = ref(true)

      let activeIndex=ref();
		   let theme=ref("themeBlack");
           let menuData=reactive({list:menuDataModel});
           let submenus=reactive({list:submenulistModel});
        	   menuApi.getMenuALL(response=>{
  	      	     menuData.list=response.menuData;
  	      	     submenus.list=response.submenus;
  	          });
           //监听路由
           let route = useRoute();
	       watch(() =>route.path,()=>{
	            drawer.value = false
	        });
			function changeDrawer(menu){
				if(menu.path){
					  router.replace({name:menu.id});
				}else{
				      drawer.value=true;
				}
			}
        //方法
		if( localStorage.getItem("theme")){
			theme.value=localStorage.getItem("theme");
		}
		 function goHome(){
			 if(theme.value=="themeBlack"){
				  theme.value="themeLight";
				  localStorage.setItem("theme","themeLight");
			 }else{
				 theme.value="themeBlack";
			     localStorage.setItem("theme","themeBlack");
			 }
			 // router.push({ 'path':'/home',
				// 			 query: {
				// 				title: "首页",
				// 				path: "/home",
				// 				name: 'Home',
				// 				closable:false,
				// 				replace:false
				// 			 },
				// 			 closable:false,
				// 			 replace:false,
				// 			 meta:{ keepAlive: true }
				// 		   });
       emitter.emit("goHome");

						   drawer.value = false
		 }
         function changeMenu(id,currentIndex){
            timer =setTimeout(()=>{
			 submenus.list.forEach(submenu => {
			            submenu.isShow = false
			       });
			         const index = submenus.list.findIndex((submenu)=>submenu.id === id)
			 				 if(index>=0){
			 					 const nowstaus = submenus.list[index].isShow
			 						  submenus.list[index].isShow = !nowstaus
			 				 }else{
			 					 drawer.value = false
			 				 }
			 				 //hover当前的激活状态
							 if(drawer.value == true){
								   activeIndex.value=currentIndex+'';
							 }
		 },250)   
       }
	   //离开
	  function laveMenu(){
		  clearInterval(timer)
	  }
	  //通过路由记住菜单激活状态
	  function getMenuactive(){
		  let arr = submenus.list.filter((submenu)=>{
		       return submenu.menugroup.filter((subgroup)=>{
		       return subgroup.namegroup.filter((sub)=>{
		  	   return sub.path == route.path 
		   }).length>0
		   }).length>0
		   })
		 if(arr.length>0){
			let menuindex  =  menuData.list.findIndex((item)=>item.id === arr[0].id)
			 activeIndex.value=menuindex+'';	
		 }
	  }
	  
	  function handleExpend(subgroup){
		  subgroup.isShow = !subgroup.isShow;
		  if(subgroup.isShow){
			  subgroup.rotate = "rotate"
		  }else{
			  subgroup.rotate = "rotatezero";
		  }
	  }
	  //刷新页面记住当前菜单激活状态
	  onMounted(()=>{
	    getMenuactive()
	  })

        // 添加 getSubmenu 函数定义
        const getSubmenu = (id) => {
            return submenus.list.find(submenu => submenu.id === id);
        }

        // 添加 handleSubMenu 函数定义
        const handleSubMenu = (sub) => {
            if(sub.isout) {
                window.open(sub.path, '_blank');
            } else {
                router.push({
                    path: sub.path,
                    query: {
                        title: sub.name,
                        path: sub.path,
                    }
                });
            }
        }

       //返回一个对象
       return {
		   getMenuactive,
		   laveMenu,
		   timer,
           changeMenu,
		   changeDrawer,
           menuData,
		   activeIndex,
           submenus,
           drawer,
		   goHome,
         dialogVisible,
		   theme,
		   handleExpend,
           getSubmenu,
           handleSubMenu,
    }
  },

})
 
</script>
<style>
.dark .el-drawer{
	 background-color: #2c2c2c !important;
}
</style>
<style scoped>
	/* 修改菜单样式为横向 */
	.horizontal-menubar {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 999;
		display: flex;
		align-items: center;
		width: 100%;
		height: 56px;
		padding: 0 24px;
		backdrop-filter: blur(8px);
		transition: all 0.3s ease;
	}

	/* Logo样式 */
	.logo {
		height: 56px;
		display: flex;
		align-items: center;
		margin-right: 24px;
	}

	.logo .el-image {
		height: 32px;
		width: 32px;
		transition: transform 0.3s;
	}

	.logo:hover .el-image {
		transform: scale(1.05);
	}

	/* 菜单样式 */
	.el-menu-horizontal {
		flex: 1;
		border: none !important;
		height: 56px;
		background: transparent !important;
	}

	.el-menu-item, .el-sub-menu__title {
		height: 56px !important;
		line-height: 56px !important;
		font-size: 14px !important;
		padding: 0 20px !important;
		font-weight: 500;
		border-radius: 4px;
		margin: 0 2px;
		transition: all 0.3s ease !important;
		display: flex !important;
		align-items: center !important;
	}

	/* 图标样式 */
	.el-menu-item .icon-park, 
	.el-sub-menu__title .icon-park {
		margin-right: 8px;
		font-size: 18px;
		display: inline-flex !important;
		align-items: center !important;
		justify-content: center !important;
		transition: all 0.3s ease;
	}

	/* 文字样式调整 */
	.el-menu-item span, 
	.el-sub-menu__title span {
		line-height: normal !important;
		display: inline-block;
	}

	/* 子菜单箭头对齐 */
	.el-sub-menu__title .el-sub-menu__icon-arrow {
		margin-top: 0 !important;
		position: relative;
		top: 0;
	}

	/* 子菜单项样式调整 */
	.el-menu--popup .el-menu-item {
		display: flex !important;
		align-items: center !important;
		height: 40px !important;
		line-height: 40px !important;
	}

	/* 子菜单分组标题对齐 */
	.el-menu-item-group__title {
		line-height: normal !important;
		height: auto !important;
	}

	/* 平台菜单样式 */
	.platform-menu {
		margin-left: auto;
		padding-left: 24px;
		position: relative;
		height: 56px;
		display: flex;
		align-items: center;
		z-index: 1000;
	}

	/* 主题相关样式 */
	.themeBlack .platform-menu::before {
		background: rgba(255, 255, 255, 0.1);
	}

	.dark .platform-menu::before {
		background: rgba(255, 255, 255, 0.1);
	}

	/* 主题样式 */
	/* 黑色主题 */
	.themeBlack {
		background: #131921;
	}

	.themeBlack .horizontal-menubar {
		background: rgba(19, 25, 33, 0.95);
		border-bottom: 1px solid rgba(55, 71, 90, 0.4);
	}

	.themeBlack .el-menu {
		--el-menu-bg-color: transparent !important;
		--el-menu-text-color: rgba(255, 255, 255, 0.85) !important;
		--el-menu-hover-text-color: #ff6700 !important;
		--el-menu-active-color: #ff6700 !important;
	}

	.themeBlack .el-menu-item:hover,
	.themeBlack .el-sub-menu__title:hover {
		background: rgba(55, 71, 90, 0.5) !important;
	}

	.themeBlack .el-menu--popup {
		background: #1f2936;
		border: 1px solid rgba(55, 71, 90, 0.3);
	}

	.themeBlack .el-menu--popup .el-menu-item {
		color: rgba(255, 255, 255, 0.85) !important;
	}

	.themeBlack .el-menu--popup .el-menu-item:hover {
		background-color: rgba(55, 71, 90, 0.5) !important;
		color: #ff6700 !important;
	}

	.themeBlack .el-menu-item-group__title {
		color: rgba(255, 255, 255, 0.45);
	}

	/* 白色主题 */
	.themeLight {
		background: #fff;
	}

	.themeLight .horizontal-menubar {
		background: rgba(255, 255, 255, 0.95);
		border-bottom: 1px solid rgba(228, 231, 237, 0.6);
	}

	.themeLight .el-menu {
		--el-menu-bg-color: transparent !important;
		--el-menu-text-color: #606266 !important;
		--el-menu-hover-text-color: var(--el-color-primary) !important;
		--el-menu-active-color: var(--el-color-primary) !important;
	}

	.themeLight .el-menu-item:hover,
	.themeLight .el-sub-menu__title:hover {
		background: rgba(245, 247, 250, 0.8) !important;
	}

	.themeLight .el-menu--popup {
		background: #fff;
		border: 1px solid rgba(228, 231, 237, 0.6);
	}

	.themeLight .el-menu--popup .el-menu-item {
		color: #606266 !important;
	}

	.themeLight .el-menu--popup .el-menu-item:hover {
		background-color: rgba(245, 247, 250, 0.8) !important;
		color: var(--el-color-primary) !important;
	}

	.themeLight .el-menu-item-group__title {
		color: rgba(255, 255, 255, 0.45);
	}

	/* 暗色主题 */
	.dark .horizontal-menubar {
		background: rgba(26, 26, 26, 0.95);
		border-bottom: 1px solid rgba(44, 44, 44, 0.6);
	}

	.dark .el-menu {
		--el-menu-bg-color: transparent !important;
		--el-menu-text-color: rgba(255, 255, 255, 0.85) !important;
		--el-menu-hover-text-color: #ff7315 !important;
		--el-menu-active-color: #ff7315 !important;
	}

	.dark .el-menu-item:hover,
	.dark .el-sub-menu__title:hover {
		background: rgba(44, 44, 44, 0.6) !important;
	}

	.dark .el-menu--popup {
		background: #1a1a1a;
		border: 1px solid rgba(44, 44, 44, 0.6);
	}

	.dark .el-menu--popup .el-menu-item {
		color: rgba(255, 255, 255, 0.85) !important;
	}

	.dark .el-menu--popup .el-menu-item:hover {
		background-color: rgba(44, 44, 44, 0.6) !important;
		color: #ff7315 !important;
	}

	.dark .el-menu-item-group__title {
		color: rgba(255, 255, 255, 0.45);
	}

	/* 激活状态 */
	.el-menu-item.is-active,
	.el-sub-menu.is-active .el-sub-menu__title {
		font-weight: 600;
		background: rgba(var(--el-color-primary-rgb), 0.1);
	}

	/* 悬停动画效果 */
	.el-menu-item:hover .icon-park,
	.el-sub-menu__title:hover .icon-park {
		transform: translateY(-1px);
	}

	/* 子菜单项悬停效果 */
	.el-menu--popup .el-menu-item:hover {
		transform: translateX(4px);
	}

	/* 子菜单弹出层样式统一 */
	.el-menu--popup {
		min-width: 200px;
		padding: 8px;
		border-radius: 8px;
		box-shadow: 0 6px 16px 0 rgba(0, 0, 0, 0.08);
	}

	/* 子菜单分组样式 */
	.el-menu-item-group__title {
		padding: 8px 16px;
		font-size: 13px;
		color: var(--el-text-color-secondary);
		font-weight: 600;
		margin-top: 4px;
	}

	/* 子菜单项样式 */
	.el-menu--popup .el-menu-item {
		display: flex !important;
		align-items: center !important;
		height: 40px !important;
		line-height: 40px !important;
		margin: 2px 8px;
		padding: 0 16px !important;
		border-radius: 4px;
		font-size: 14px !important;
	}

	/* 子菜单箭头样式 */
	.el-sub-menu__icon-arrow {
		font-size: 12px;
		margin-left: 6px;
	}
</style>
<style>
	.themeBlack .el-button--primary.is-plain{
		--el-button-border-color:#37475a;
		--el-button-bg-color: #1f2936;
		color: #fff;
	}
</style>
<style>
/* 全局样式调整 */
.el-popper.platform-popper {
    z-index: 2000 !important;
}

/* 调整弹出位置 */
.el-select-dropdown.platform-popper {
    margin-right: 8px !important;
	}

.warpperBox {
  display: flex;
  align-items: flex-start;
}
</style>