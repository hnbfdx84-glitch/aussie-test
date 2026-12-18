<template>
  <div class="tab-head" ref="tabHeadRef">
    <div class="tab-nav" role="tablist">
      <div
          v-for="item in editableTabs"
          :key="item.name"
          class="el-tabs__item"
          :class="{ 'is-active': item.name === editableTabsValue, 'is-fixed': item.name === '/home' || item.path === '/home' }"
          :id="'tab-' + item.name"
          :data-tab-name="item.name"
          @click="onTabActivate(item.name)"
      >
        <span class="tab-title">{{ item.title }}</span>
        <el-dropdown trigger="click" size="small" class="closeTab">
          <span>
            <el-icon><arrow-down /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="handleRefresh()">刷新页面</el-dropdown-item>
              <el-dropdown-item divided @click="closeOther(item.name)">关闭其他页签</el-dropdown-item>
              <el-dropdown-item @click="closeRight(item.name)">关闭右边</el-dropdown-item>
              <el-dropdown-item @click="closeLeft(item.name)">关闭左边</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <el-icon v-if="item.closable" class="tab-close" @click.stop="removeTab(item.name)">
          <Close />
        </el-icon>
      </div>
    </div>
  </div>
</template>
<script>
import {useRoute, useRouter} from 'vue-router'
import {defineComponent, inject, nextTick, onMounted, onUnmounted, ref, watch} from 'vue'
import {ArrowDown, Close, Refresh} from '@element-plus/icons-vue'

export default defineComponent({
  components:{ArrowDown,Close,Refresh},
  setup(prop,context){
    const emitter = inject("emitter"); // Inject `emitter`
    let editableTabsValue =ref('/home')
    let editableTabs =ref([
      {
        title: '首页',
        name: '/home',
        path: '/home',
        closable:false,
        meta:{ keepAlive: true }
      },
    ]);
    const tabHeadRef = ref(null)
    let dragSession = null
    let suppressTabClick = false
    let tabDragBound = false
    let route = useRoute()
    let router = useRouter()
    router.beforeEach((to,from)=>{
      const fromTitle = from.query.title;
      editableTabs.value.forEach((item,index)=>{
        if (item.name === fromTitle) {
          item.scrolltop=window.pageYOffset;
        }
      })
    });
    router.afterEach((to,from)=>{
      //如果to.path该页签存在于当前数组中---就执行激活当前页签---否则就新增加页签
      let oldname = from.query.title || editableTabsValue.value;
      let indexm=-1;
      if (to.path === "/blank") {
        return;
      }
      editableTabs.value.forEach((item,index)=>{
        if (item.name === to.query.title) {
          indexm=index;
        }
      })
      let replace=false;
      if (to.query.replace) {
        replace = to.query.replace === true || to.query.replace === "true";
      }
      if(indexm>-1){
        if (to.query.path === "/home") {
          editableTabsValue.value='/home';
          emitter.emit("openTab", to.path);
          nextTick(() => {document.documentElement.scrollTop=0;});
        }else{
          let tab = JSON.parse(JSON.stringify(to.query));
          editableTabsValue.value = to.query.title;
          emitter.emit("openTab", to.path);
          tab.title = to.query.title;
          tab.name = to.query.title;
          tab.meta = to.meta;
          tab.closable = true;
          var tabquery=editableTabs.value[indexm] ;
          deleteTabInfo(tab);
          var scrolltop=tabquery.scrolltop;
          if(scrolltop>0){
            nextTick(() => {document.documentElement.scrollTop=scrolltop;});
          }else{
            nextTick(() => {document.documentElement.scrollTop=0;});
          }
          // 用当前路由 query 覆盖 tab，避免 Object.assign 残留已清除的参数（如 details）
          editableTabs.value[indexm] = {...tab, scrolltop};
        }
      }else{
        addTab();
        emitter.emit("openTab", to.path);
        nextTick(() => {document.documentElement.scrollTop=0;});
      }
      if (replace && oldname !== "/home" && to.path !== from.path) {
        removeTab(oldname);
        emitter.emit("openTab", to.path);
      }
    })
    onMounted(() => {
      restoreTabs();
      if(route.query.title){
        addTab()
      }
      document.addEventListener('keydown', handleGlobalEsc);
      nextTick(() => bindTabDrag());
    })
    onUnmounted(() => {
      document.removeEventListener('keydown', handleGlobalEsc);
      unbindTabDrag();
    });

    function isHomeTab(tab) {
      return tab && (tab.path === '/home' || tab.name === '/home');
    }

    function normalizeTabs(tabs) {
      const list = (Array.isArray(tabs) ? tabs : []).filter((tab) => tab && tab.path).map((tab) => ({
        ...tab,
        name: tab.name || tab.title || tab.path,
        title: tab.title || tab.name || tab.path,
      }));
      const homeIndex = list.findIndex((tab) => isHomeTab(tab));
      if (homeIndex < 0) {
        list.unshift({
          title: '首页',
          name: '/home',
          path: '/home',
          closable: false,
          meta: { keepAlive: true },
        });
      } else if (homeIndex > 0) {
        const [home] = list.splice(homeIndex, 1);
        list.unshift(home);
      }
      return list;
    }

    function restoreTabs() {
      try {
        const savedTabs = localStorage.getItem('editableTabs');
        if (savedTabs) {
          editableTabs.value = normalizeTabs(JSON.parse(savedTabs));
        }
      } catch (e) {
        editableTabs.value = normalizeTabs([]);
      }
      const savedValue = localStorage.getItem('editableTabsValue');
      if (savedValue && editableTabs.value.some((tab) => tab.name === savedValue)) {
        editableTabsValue.value = savedValue;
      }
    }

    function tabItemNodes() {
      const root = tabHeadRef.value;
      if (!root) return [];
      return [...root.querySelectorAll('.tab-nav > .el-tabs__item')];
    }

    function tabNameOf(el) {
      if (!el || !el.getAttribute) return '';
      return el.getAttribute('data-tab-name') || '';
    }

    function scrollableOf(el) {
      let node = el;
      while (node && node !== document.body) {
        const style = window.getComputedStyle(node);
        const overflowX = style.overflowX;
        if ((overflowX === 'auto' || overflowX === 'scroll') && node.scrollWidth > node.clientWidth + 1) {
          return node;
        }
        node = node.parentElement;
      }
      return el;
    }

    function clearTabDragVisual() {
      const root = tabHeadRef.value;
      if (root) root.classList.remove('is-tab-sorting');
      tabItemNodes().forEach((el) => {
        el.classList.remove('is-tab-chosen', 'is-drop-before', 'is-drop-after');
      });
      const ghost = document.querySelector('.tab-drag-ghost');
      if (ghost) ghost.remove();
    }

    function markDraggingTab() {
      const nodes = tabItemNodes();
      nodes.forEach((el) => el.classList.remove('is-tab-chosen', 'is-drop-before', 'is-drop-after'));
      if (!dragSession) return;
      const current = nodes.find((el) => tabNameOf(el) === dragSession.name);
      if (current) current.classList.add('is-tab-chosen');
      const insertAt = dragSession.insertAt;
      if (insertAt == null || insertAt === dragSession.from || insertAt === dragSession.from + 1) return;
      if (insertAt >= nodes.length) {
        nodes[nodes.length - 1].classList.add('is-drop-after');
      } else if (nodes[insertAt]) {
        nodes[insertAt].classList.add('is-drop-before');
      }
    }

    function resolveInsertAt(clientX) {
      const nodes = tabItemNodes();
      let index = nodes.length;
      for (let i = 0; i < nodes.length; i++) {
        const rect = nodes[i].getBoundingClientRect();
        if (clientX < rect.left + rect.width / 2) {
          index = i;
          break;
        }
      }
      // 首页固定在第一位，其它页签只能插到它后面
      if (index < 1) return 1;
      return index;
    }

    function commitTabOrder(draggedName, insertAt) {
      const tabs = editableTabs.value.slice();
      const from = tabs.findIndex((tab) => tab.name === draggedName);
      if (from < 0 || isHomeTab(tabs[from])) return;
      let to = insertAt > from ? insertAt - 1 : insertAt;
      if (to < 1) to = 1;
      if (to > tabs.length - 1) to = tabs.length - 1;
      if (to === from) return;
      const [moved] = tabs.splice(from, 1);
      tabs.splice(to, 0, moved);
      const homeAt = tabs.findIndex((tab) => isHomeTab(tab));
      if (homeAt > 0) {
        const [home] = tabs.splice(homeAt, 1);
        tabs.unshift(home);
      }
      editableTabs.value = tabs;
    }

    function maybeScrollTabs(clientX) {
      const root = tabHeadRef.value;
      if (!root || !dragSession) return;
      const scroller = scrollableOf(root);
      const rect = scroller.getBoundingClientRect();
      if (clientX > rect.right - 28) scroller.scrollLeft += 16;
      else if (clientX < rect.left + 28) scroller.scrollLeft -= 16;
    }

    function updateDragGhost(event) {
      let ghost = document.querySelector('.tab-drag-ghost');
      if (!ghost) {
        ghost = document.createElement('div');
        ghost.className = 'tab-drag-ghost';
        document.body.appendChild(ghost);
      }
      const tab = editableTabs.value.find((item) => item.name === dragSession.name);
      ghost.textContent = tab ? tab.title : '';
      ghost.style.left = event.clientX + 'px';
      ghost.style.top = event.clientY + 'px';
    }

    function onTabPointerDown(event) {
      if (event.button !== 0) return;
      suppressTabClick = false;
      const root = tabHeadRef.value;
      if (!root || !event.target.closest) return;
      const item = event.target.closest('.el-tabs__item');
      if (!item || !root.contains(item)) return;
      if (event.target.closest('.tab-close, .closeTab, .el-dropdown')) return;
      const name = tabNameOf(item);
      const tab = editableTabs.value.find((entry) => entry.name === name);
      if (!tab || isHomeTab(tab)) return;
      const from = tabItemNodes().findIndex((el) => tabNameOf(el) === name);
      dragSession = {
        name,
        from,
        insertAt: from,
        startX: event.clientX,
        startY: event.clientY,
        moved: false,
        pointerId: event.pointerId,
      };
    }

    function onTabPointerMove(event) {
      if (!dragSession || event.pointerId !== dragSession.pointerId) return;
      const dx = event.clientX - dragSession.startX;
      const dy = event.clientY - dragSession.startY;
      if (!dragSession.moved) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (Math.abs(dy) > Math.abs(dx) + 4) {
          dragSession = null;
          return;
        }
        dragSession.moved = true;
        if (tabHeadRef.value) tabHeadRef.value.classList.add('is-tab-sorting');
        markDraggingTab();
      }
      event.preventDefault();
      updateDragGhost(event);
      maybeScrollTabs(event.clientX);
      dragSession.insertAt = resolveInsertAt(event.clientX);
      markDraggingTab();
    }

    function onTabPointerUp(event) {
      if (!dragSession) return;
      if (event && event.pointerId !== dragSession.pointerId) return;
      const session = dragSession;
      const insertAt = event ? resolveInsertAt(event.clientX) : session.insertAt;
      dragSession = null;
      clearTabDragVisual();
      if (!session.moved) return;
      suppressTabClick = true;
      setTimeout(() => { suppressTabClick = false; }, 200);
      commitTabOrder(session.name, insertAt);
    }

    function onTabClickCapture(event) {
      if (!suppressTabClick) return;
      event.preventDefault();
      event.stopPropagation();
      suppressTabClick = false;
    }

    function bindTabDrag() {
      const root = tabHeadRef.value;
      if (!root || tabDragBound) return;
      tabDragBound = true;
      root.addEventListener('pointerdown', onTabPointerDown);
      root.addEventListener('click', onTabClickCapture, true);
      document.addEventListener('pointermove', onTabPointerMove, {capture: true, passive: false});
      document.addEventListener('pointerup', onTabPointerUp, true);
      document.addEventListener('pointercancel', onTabPointerUp, true);
    }

    function unbindTabDrag() {
      const root = tabHeadRef.value;
      if (root) {
        root.removeEventListener('pointerdown', onTabPointerDown);
        root.removeEventListener('click', onTabClickCapture, true);
      }
      document.removeEventListener('pointermove', onTabPointerMove, true);
      document.removeEventListener('pointerup', onTabPointerUp, true);
      document.removeEventListener('pointercancel', onTabPointerUp, true);
      clearTabDragVisual();
      dragSession = null;
      tabDragBound = false;
    }
    function closeOther(anchorName){
      const anchor = anchorName || editableTabsValue.value
      if (anchor === '/home' || isHomeTab(editableTabs.value.find((tab) => tab.name === anchor))) {
        const removed = editableTabs.value.filter((tab) => !isHomeTab(tab))
        if (!removed.length) return
        const activeRemoved = removed.some((tab) => tab.name === editableTabsValue.value)
        removed.forEach((tab) => {
          notifyTabClosing(tab.name)
          clearTabCache(tab.name)
        })
        const home = editableTabs.value.find((tab) => isHomeTab(tab))
        editableTabs.value = home ? [home] : normalizeTabs([])
        if (activeRemoved && home) {
          editableTabsValue.value = home.name
          showTab(home.name, true)
        }
        return
      }
      closeRight(anchor)
      closeLeft(anchor)
    }
    function handleRefresh(){
      let activeName = editableTabsValue.value;
      context.emit("clear",activeName);
    }

    function notifyTabClosing(tabName) {
      if (tabName && tabName !== '/home') {
        emitter.emit("beforeRemoveTab", tabName);
      }
    }

    function clearTabCache(tabName) {
      if (tabName && tabName !== '/home') {
        emitter.emit("removeCache", tabName);
      }
    }
    function closeToward(anchorName, direction) {
      const tabs = editableTabs.value
      const anchor = anchorName || editableTabsValue.value
      const anchorIndex = tabs.findIndex((tab) => tab.name === anchor)
      if (anchorIndex < 0) return
      const removed = []
      const kept = []
      tabs.forEach((tab, index) => {
        const onSide = direction === 'right' ? index > anchorIndex : index < anchorIndex
        if (onSide && !isHomeTab(tab)) {
          removed.push(tab)
        } else {
          kept.push(tab)
        }
      })
      if (!removed.length) return
      const activeRemoved = removed.some((tab) => tab.name === editableTabsValue.value)
      removed.forEach((tab) => {
        notifyTabClosing(tab.name)
        clearTabCache(tab.name)
      })
      editableTabs.value = kept
      if (activeRemoved) {
        const fallback = kept.find((tab) => tab.name === anchor) || kept[0]
        if (fallback) {
          editableTabsValue.value = fallback.name
          showTab(fallback.name, true)
        }
      }
    }
    function closeRight(anchorName){
      closeToward(anchorName, 'right')
    }
    function closeLeft(anchorName){
      closeToward(anchorName, 'left')
    }
    function pushShow(target) {
      showTab(target.props.name)
    }

    function onTabActivate(name) {
      if (suppressTabClick || !name || name === editableTabsValue.value) return;
      showTab(name);
    }

    function handleGlobalEsc(event) {
      let oldname=editableTabsValue.value;
      if (event.key === 'Escape' && oldname !== "/home") {
        // 处理Esc键被按下的逻辑
        removeTab(editableTabsValue.value);
      }
    }

    emitter.on("goHome", () => {
      editableTabsValue.value='/home';
      showTab('/home')
    })

    emitter.on("removeTab", (value) => { // 监听事件
      removeTab(editableTabsValue.value);
    });

    function showTab(activeName, replace = false) {
      let tabs = editableTabs.value;
      let query=null;
      if(tabs){
        query=tabs[0];
      }
      tabs.forEach((tab, index)=>{
        if (tab.name === activeName) {
          query=tab;
        }
      });
      query=JSON.parse(JSON.stringify(query));
      delete query.refresh;
      delete query.replace;
      delete query.meta;
      delete query.name;
      const navigate = replace ? router.replace : router.push;
      return navigate({
        'path':query.path,
        'query':query,
      })
    }

    function addTab(){
      let tab = JSON.parse(JSON.stringify(route.query));
      if (route.query.path === "/home" || !tab.path) {
        return;
      }
      tab.title = route.query.title;
      tab.name = route.query.title;
      tab.closable = true;
      tab.meta = route.meta;
      deleteTabInfo(tab);
      // 判断是否已存在同名 Tab
      const exists = editableTabs.value.some(t => t.name === tab.name);
      if (!exists) {
        editableTabs.value.push(tab);
      }
      editableTabsValue.value = route.query.title;
    }

    function deleteTabInfo(tab) {
      if (tab.refresh) {
        delete tab.refresh;
      }
      if (tab.wRefresh) {
        delete tab.wRefresh;
      }
      if (tab.wOrderId) {
        delete tab.wOrderId;
      }
      if (tab.pendingOrderItemId) {
        delete tab.pendingOrderItemId;
      }
      if (tab.wOId) {
        delete tab.wOId;
      }
      if (tab.rOId) {
        delete tab.rOId;
      }
      if (tab.replace) {
        delete tab.replace;
      }
    }

    async function removeTab(targetName) {
      const tabs = editableTabs.value
      let activeName = editableTabsValue.value
      const targetIndex = tabs.findIndex((tab) => tab.name === targetName)
      if (targetIndex === -1) {
        return;
      }
      const closingActive = activeName === targetName
      const nextTabs = tabs.filter((tab) => tab.name !== targetName)
      const nextTab = closingActive ? nextTabs[targetIndex] || nextTabs[targetIndex - 1] : null
      notifyTabClosing(targetName);
      editableTabs.value = nextTabs
      if (closingActive) {
        if (nextTab) {
          activeName = nextTab.name
          editableTabsValue.value = activeName
          await showTab(activeName, true)
        }
        clearTabCache(targetName);
      }else{
        editableTabsValue.value = activeName;
        clearTabCache(targetName);
      }
    }
    watch(editableTabs, (newTabs) => {
      localStorage.setItem('editableTabs', JSON.stringify(newTabs.filter(tab => tab.path)));
    }, { deep: true });

    watch(editableTabsValue, (newValue) => {
      localStorage.setItem('editableTabsValue', newValue);
    });
    return{
      pushShow,
      removeTab,
      editableTabsValue,showTab,
      editableTabs,handleRefresh,
      closeOther,closeLeft,closeRight,
      tabHeadRef,onTabActivate
    }
  },
})
</script>
<style >
.tab-head{
  flex-grow: 1;
  min-width: 0;
  overflow-x: auto;
  overflow-y: hidden;
}
.tab-head::-webkit-scrollbar{
  display: none;
}
.tab-head .tab-nav{
  display: flex;
  align-items: center;
  width: max-content;
  min-width: 100%;
  height: 100%;
}
.tab-head .tab-title{
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tab-head .el-tabs{
  --el-tabs-header-height: inherit;
}
.tab-head .el-tabs__nav-wrap{
  margin-bottom:-3px !important;
}
.tab-head .el-tabs__item.is-active{
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
  border-radius: 4px;
  border-bottom-color: transparent !important;
}
.tab-head .el-tabs--bottom .el-tabs__header.is-bottom{
  margin-top:4px!important;
}
.tab-head .el-tabs__item{
  border-bottom: 1px solid #fff!important;
  height:28px !important;
  line-height:28px !important;
  font-size: 12px;
}
.dark .tab-head .el-tabs__item{
  border-bottom: 1px solid transparent !important;
}
.tab-head .el-tabs--card>.el-tabs__header{
  border-bottom: 0px  !important;
}
.tab-head .el-tabs__item{
  display: flex;
  align-items: center;
  cursor: grab;
  user-select: none;
}
.tab-head .el-tabs__item:hover{
  cursor: grab;
}
.tab-head .el-tabs__item.is-fixed,
.tab-head .el-tabs__item.is-fixed:hover{
  cursor: pointer;
}
.tab-head.is-tab-sorting .el-tabs__item{
  transition: none !important;
}
.tab-head.is-tab-sorting .el-tabs__item:not(.is-fixed){
  cursor: grabbing;
}
.tab-head .el-tabs__item.is-tab-chosen{
  opacity: 0.35;
}
.tab-head .el-tabs__item.is-drop-before{
  box-shadow: inset 2px 0 0 var(--el-color-primary);
}
.tab-head .el-tabs__item.is-drop-after{
  box-shadow: inset -2px 0 0 var(--el-color-primary);
}
.tab-head .el-tabs__item .closeTab,
.tab-head .el-tabs__item .tab-close{
  cursor: pointer;
}
.tab-head .tab-close{
  margin-left: 6px;
  border-radius: 50%;
  font-size: 12px;
  opacity: 0;
  pointer-events: none;
}
.tab-head .el-tabs__item:hover .tab-close{
  opacity: 1;
  pointer-events: auto;
}
.tab-head .tab-close:hover{
  background: var(--el-color-danger-light-5);
  color: var(--el-color-danger);
}
.tab-drag-ghost{
  position: fixed;
  z-index: 4000;
  pointer-events: none;
  height: 28px;
  padding: 0 12px;
  border-radius: 4px;
  background: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
  font-size: 12px;
  line-height: 28px;
  white-space: nowrap;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.16);
  transform: translate(-50%, -140%);
}
.tab-head  .el-tabs__nav{
  display: flex;
}
.closeTab{
  width:14px;
  opacity:0;
  margin-left:8px;
}
.el-tabs__item:hover .closeTab{
  opacity:1;
  color: var(--el-color-primary);
}
.el-tabs--card>.el-tabs__header .el-tabs__item.is-closable:hover{
  padding-left: 13px;
  padding-right: 13px;
}
.el-tabs--card>.el-tabs__header .el-tabs__item.is-active:hover{
  padding-left: 20px;
  padding-right:20px;
}
</style>
