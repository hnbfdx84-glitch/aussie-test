import {computed, inject, nextTick, onBeforeUnmount, ref, watch} from 'vue';
import {ElMessage, ElMessageBox} from 'element-plus';
import {savePurchaseTicket} from '@/api/amazon/order/purchaseTicket.js';

/** 详情接口的 purchaseInfo 可能是对象或单元素数组，也可能是 null */
export function normalizePurchaseInfo(info) {
    return (Array.isArray(info) ? info[0] : info) || {};
}

/**
 * 采购配件工单：条件触发、暂存/直接保存、配件改动提醒。
 *
 * 触发条件：处理方式=补发配件('4') + 已填订单号 + 任一条配件的发货状态=暂时无货('2')。
 *
 * 五处调用点的差异（全部通过参数保留，不做语义归一）：
 * - add/copy/rma_dialog：只能暂存，随工单一起提交（saveMode='stage'）
 * - edit/details：保存即调接口（saveMode='immediate'）
 * - edit：已存在采购单时由「配」按钮打开（manualOpenWhenExists），且配件改动要提醒同步（syncNotice）；
 *   若工单原本没有采购单，弹窗保存先暂存、随工单编辑一起提交（stageNewTicket），避免前端直接调接口
 *   造出没有 workOrderId 的孤儿采购单
 * - add/copy：条件不再满足时连 lineInfo 一起清（resetLineInfo）
 * - details：不自动弹出，用普通 ref 控制显隐（autoPopup=false）
 *
 * 参数：
 * - form：页面 rmaForm（只读 handleType / materialSkus）
 * - accessoriesRef：配件表格子组件 ref，行数据只能从它身上读
 * - orderInfoList：订单行，用于回显采购单默认内容
 * - getOrderId：取当前订单号（用 getter 不用值，避免解构后丢掉响应性）
 * - buildDefaults：没有采购单时，按订单行生成默认内容
 * - fallbackItem：订单行取不到时的兜底行（一般是 getLineInfo 的结果）
 * - autoPopup：是否随条件自动弹出；false 时由页面自己控显隐（详情页）
 * - saveMode：'stage' 只暂存随工单提交 / 'immediate' 保存即调接口
 * - syncNotice：配件被改动时提醒同步采购单（仅编辑页）
 * - resetMode：条件不再满足时的重置范围，'ticket' 清整单 / 其他只清已关闭标记
 * - resetOnOrderChange：订单号或处理方式变化时清空暂存（新增/复制/弹窗）
 * - manualOpenWhenExists：已存在采购单时用「配」按钮手动打开（编辑页）
 * - stageNewTicket：原本没有采购单时，弹窗保存先暂存、随工单一起提交（编辑页）
 * - resetLineInfo：条件失效时一并清空的产品线信息 ref（新增/复制页）
 *
 * 返回值里两个容易用错的：
 * - purchaseInfoForSubmit：随工单提交的采购单。只有本次新暂存的才有值，未暂存时必须是 undefined
 *   （JSON.stringify 会丢弃该键）；不能传 {}，后端会把空对象当成「有采购单」而插入脏数据
 * - purchaseDialogVisible：直接绑 el-dialog 的 v-model，内部已按 autoPopup/manualOpenWhenExists 选好模型
 *
 * 约束（都是既往踩过的坑，别改）：
 * - 配件数据只能通过 accessoriesRef.value.state 读，页面没有另外的副本
 * - 判断 handleType 前必须排除非 '4'：配件卡片 v-if 卸载会让行数据变成空数组，造成误报
 * - 快照要 nextTick + setTimeout(0)，等子组件渲染完再拍
 */
export function useRmaPurchaseTicket({
                                         form,
                                         accessoriesRef,
                                         orderInfoList = null,
                                         getOrderId = () => '',
                                         buildDefaults = () => ({}),
                                         fallbackItem = null,
                                         autoPopup = true,
                                         saveMode = 'stage',
                                         syncNotice = false,
                                         resetMode = 'ticket',
                                         resetOnOrderChange = false,
                                         manualOpenWhenExists = false,
                                         stageNewTicket = false,
                                         resetLineInfo = null,
                                     }) {
    const emitter = inject('emitter', null);

    const purchaseInfo = ref({});
    // 本次新增的采购单还没落库，等工单提交时一起带上去
    const purchaseTicketStaged = ref(false);
    const purchaseTicketDismissed = ref(false);
    const purchaseDialogManualVisible = ref(false);
    const purchaseSyncNotifying = ref(false);
    const accessoriesSnapshot = ref('');
    let purchaseSyncTimer = null;

    // 配件表格数据（父组件直接读子组件暴露的 state，saveOrder 也是这么读的）
    const purchaseAccessoriesRows = computed(() => accessoriesRef.value?.state?.accessoriesList || []);

    // 是否存在采购配件工单：详情接口返回过，或编辑过程中用户填写并暂存
    const purchaseTicketExists = computed(() => Object.keys(purchaseInfo.value || {}).length > 0);

    // 随工单提交的采购单：只有「本次新增且还没落库」的才传，已落库的由弹窗保存自己维护
    const purchaseInfoForSubmit = computed(() => (purchaseTicketStaged.value ? purchaseInfo.value : undefined));

    // 触发条件：处理方式=补发配件、已填订单号、且任一条配件发货状态=暂时无货(2)
    const purchaseTicketMatched = computed(() =>
        form.value.handleType === '4' &&
        !!getOrderId() &&
        purchaseAccessoriesRows.value.some(i => String(i.accessoriesStatus) === '2'));

    // 不存在采购单时的自动弹出条件：已暂存或用户关闭过后不再自动弹
    const purchaseDialogAutoVisible = computed(() =>
        purchaseTicketMatched.value &&
        !purchaseTicketDismissed.value &&
        !purchaseTicketExists.value);

    // 初始化内容：已有采购单时回显，否则由订单号+仓库SKU推出
    const purchaseDialogDefaults = computed(() => {
        const materialSkus = form.value.materialSkus || [];
        const item = (orderInfoList?.value || []).find(i => materialSkus.includes(i.materialSku))
            || (fallbackItem ? fallbackItem() : null)
            || {};
        return buildDefaults(item);
    });

    const purchaseDialogInitialInfo = computed(() => {
        if (purchaseTicketExists.value) {
            return {...purchaseInfo.value};
        }
        return purchaseDialogDefaults.value;
    });

    const purchaseDialogModel = computed({
        get: () => purchaseTicketExists.value
            ? purchaseDialogManualVisible.value
            : purchaseDialogAutoVisible.value,
        set: (visible) => {
            if (visible) {
                return;
            }
            purchaseDialogManualVisible.value = false;
            if (!purchaseTicketExists.value) {
                purchaseTicketDismissed.value = true;
            }
        },
    });

    // 新增/复制/RMA弹窗：条件不再满足或已暂存时只需关闭，不保留手动打开态
    const purchaseDialogVisible = computed({
        get: () => purchaseTicketMatched.value &&
            !purchaseTicketDismissed.value &&
            !purchaseTicketExists.value,
        set: (visible) => {
            if (!visible) {
                purchaseTicketDismissed.value = true;
            }
        },
    });

    // 详情页：没有自动弹出，弹窗显隐由页面自己控制
    const purchaseDialogStandaloneVisible = ref(false);

    const dialogVisibleModel = !autoPopup
        ? purchaseDialogStandaloneVisible
        : (manualOpenWhenExists ? purchaseDialogModel : purchaseDialogVisible);

    function openPurchaseTicket() {
        if (!autoPopup) {
            purchaseDialogStandaloneVisible.value = true;
            return;
        }
        purchaseDialogManualVisible.value = true;
    }

    function resetPurchaseTicket() {
        purchaseInfo.value = {};
        purchaseTicketStaged.value = false;
        purchaseTicketDismissed.value = false;
        purchaseDialogManualVisible.value = false;
        if (resetLineInfo) {
            resetLineInfo.value = null;
        }
    }

    function resetPurchaseDismissed() {
        purchaseTicketDismissed.value = false;
        purchaseDialogManualVisible.value = false;
    }

    async function handlePurchaseInfoSave(info) {
        if (!info) {
            return;
        }
        // 用 id 判断采购单是否已落库：暂存过的内容没有 id，再点「配」编辑保存仍然是暂存
        const hasPersistedTicket = !!purchaseInfo.value?.id;
        purchaseInfo.value = {...info, orderId: getOrderId() || info.orderId};
        purchaseDialogManualVisible.value = false;
        if (!autoPopup) {
            purchaseDialogStandaloneVisible.value = false;
        }
        if (!hasPersistedTicket && stageNewTicket) {
            // 新增采购单：不调接口，随工单提交（后端落库时再补 workOrderId 等关联字段）
            purchaseTicketStaged.value = true;
            ElMessage.success('采购配件工单已暂存，保存工单后生效');
            return;
        }
        if (saveMode !== 'immediate') {
            // 弹窗保存只是暂存，随工单一起提交
            return;
        }
        const res = await savePurchaseTicket({...purchaseInfo.value});
        if (res.code === '201') {
            purchaseTicketStaged.value = false;
            ElMessage.success('保存成功');
            emitter?.emit('refreshPurchaseListPage');
        } else {
            ElMessage.error(res.msg || '保存失败');
        }
    }

    /**
     * 记录当前配件表格快照，用于判断「配件是否被改动」。
     * 必须等子组件渲染完再拍：accessories.vue 在 mounted 里会把每行 accessoriesStatus 置成字典首项，
     * 立即拍会把初始化动到快照里，导致一打开编辑页就提示同步采购单。
     */
    function takeAccessoriesSnapshot() {
        nextTick(() => {
            setTimeout(() => {
                accessoriesSnapshot.value = JSON.stringify(purchaseAccessoriesRows.value);
            }, 0);
        });
    }

    if (autoPopup) {
        // 条件不再满足时重置，避免条件再次满足后弹窗不出现
        watch(purchaseTicketMatched, (matched) => {
            if (matched) {
                return;
            }
            if (resetMode === 'ticket') {
                resetPurchaseTicket();
            } else {
                resetPurchaseDismissed();
            }
        });

        if (resetOnOrderChange) {
            // 订单号/处理方式变化：清空暂存内容，条件仍满足时重新弹出
            watch(() => [getOrderId(), form.value.handleType], resetPurchaseTicket);
        }
    }

    if (syncNotice) {
        // 已存在采购单时，配件信息被改动就提醒同步修改采购单
        watch(purchaseAccessoriesRows, (list) => {
            // 不是补发配件时配件卡片会被卸载（列表变成空数组），这个提醒由 handleTypeChange 接管，避免同时弹两个框
            if (form.value.handleType !== '4') {
                return;
            }
            if (!purchaseTicketExists.value || purchaseDialogManualVisible.value || !accessoriesSnapshot.value) {
                return;
            }
            if (JSON.stringify(list) === accessoriesSnapshot.value) {
                return;
            }
            clearTimeout(purchaseSyncTimer);
            purchaseSyncTimer = setTimeout(() => {
                // 防抖期间可能又切换了处理方式，以最新值为准，避免和“请取消采购单”的提醒叠在一起
                if (form.value.handleType !== '4' || purchaseSyncNotifying.value) {
                    return;
                }
                purchaseSyncNotifying.value = true;
                ElMessageBox.alert('该工单存在配件采购工单，请同步修改配件采购单信息', '提示', {
                    confirmButtonText: '知道了',
                    type: 'warning',
                    callback: () => {
                        purchaseSyncNotifying.value = false;
                    },
                }).catch(() => {
                    purchaseSyncNotifying.value = false;
                });
            }, 300);
        }, {deep: true});

        onBeforeUnmount(() => {
            clearTimeout(purchaseSyncTimer);
        });
    }

    return {
        purchaseInfo,
        purchaseTicketStaged,
        purchaseInfoForSubmit,
        purchaseTicketDismissed,
        purchaseDialogManualVisible,
        purchaseSyncNotifying,
        accessoriesSnapshot,
        purchaseAccessoriesRows,
        purchaseTicketExists,
        purchaseTicketMatched,
        purchaseDialogDefaults,
        purchaseDialogInitialInfo,
        purchaseDialogVisible: dialogVisibleModel,
        openPurchaseTicket,
        resetPurchaseTicket,
        resetPurchaseDismissed,
        handlePurchaseInfoSave,
        takeAccessoriesSnapshot,
    };
}
