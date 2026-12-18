import {computed, reactive, toRef} from "vue";
import {checkWrongShipWorkOrder, getOrderIdItem} from "@/api/amazon/order/workOrder";
import {getMaterialSkuCount, getReturnOrderItems, getWarehouseItems} from "@/api/amazon/order/returnRecord";
import {ElMessage, ElMessageBox} from "element-plus";
import {normalizePictureIdList} from "./useReturnAttachments";

/**
 * 退件记录新增/编辑的行数据与订单联动逻辑：行增删、平台订单号搜索、
 * ERP 订单号/仓库SKU 级联、退达仓库初始化。
 *
 * getIsEdit 为实时读取 isEdit 的 getter（弹窗打开与数据赋值存在 nextTick 时差，
 * 不能在 setup 时捕获为普通布尔值）。
 * 编辑态下订单号/ERP订单号/仓库SKU 为只读展示，后端更新时也会忽略这三个字段。
 *
 * 事件约定：el-select 清空时必定先触发 change('') 再触发 clear，
 * 因此清空场景统一由各 change 处理函数兜底，无需单独的 clear 处理。
 */
export function useReturnRecordRows({getIsEdit, emit, releasePictureFiles}) {
    const state = reactive({
        returnInfoList: [],
        orderList: [],
        loading: false,
        warehouseOptions: [],
    });

    // 组件实例级状态（不能放模块级，否则弹窗销毁重建后会串状态）
    // activeOrderId：当前已选平台订单号；两个请求令牌用于作废在途的旧请求结果
    let activeOrderId = '';
    let activeOrderSearchIndex = 0;
    let orderSearchRequestToken = 0;
    let orderItemRequestToken = 0;

    /** 是否允许再新增一行：编辑态不可加行，自定义订单只支持单行 */
    const canAddRow = computed(() =>
        !getIsEdit() && !state.returnInfoList.some(item => isCustomOrder(item)),
    );

    /** 任意值转 trim 后的字符串，用于比较订单号/SKU 等 */
    function normalizeOptionValue(value) {
        return String(value ?? '').trim();
    }

    /**
     * 自定义订单（新增态）：用户手动输入的平台订单号
     * （搜索无结果或选"无法匹配订单号"），判定来源只有 orderLookupStatus。
     */
    function isCustomOrder(item) {
        return !getIsEdit()
            && (item?.orderLookupStatus === 'custom' || item?.orderLookupStatus === 'empty');
    }

    /**
     * 订单号/ERP订单号是否处于可编辑的自定义状态：
     * - 新增态：用户手动输入的自定义订单（isCustomOrder）；
     * - 编辑态：原值为"无法匹配订单号"（通过 _editCustomOrder 标记，
     *   不依赖当前值，避免清空后变回不可编辑）。
     */
    function isEditableCustomOrderId(item) {
        return isCustomOrder(item)
            || (getIsEdit() && item?._editCustomOrder === true);
    }

    /** ERP 订单号是否展示为自由输入框（仅新增态自定义订单且未加载订单项时） */
    function isOrderItemIdTextInput(item) {
        return isCustomOrder(item) && item?.orderItemLookupStatus !== 'loaded';
    }

    /** 任意值转数字，空/非法值转 null（供下拉框的数字型字段） */
    function normalizeNumber(value) {
        if (value === null || value === undefined || value === '') {
            return null;
        }
        const number = Number(value);
        return Number.isNaN(number) ? null : number;
    }

    /** 任意日期值转 YYYY-MM-DD 字符串，非法值转空串 */
    function normalizeDate(value) {
        if (!value) {
            return '';
        }
        if (value instanceof Date) {
            const year = value.getFullYear();
            const month = String(value.getMonth() + 1).padStart(2, '0');
            const day = String(value.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        }
        const text = String(value);
        const datePart = text.match(/^\d{4}-\d{2}-\d{2}/);
        if (datePart) {
            return datePart[0];
        }
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            return '';
        }
        return normalizeDate(date);
    }

    /** 创建一条空的退件记录行，overrides 中的字段优先 */
    function createReturnInfo(overrides = {}) {
        const orderItemOptions = Array.isArray(overrides.orderItemOptions)
            ? overrides.orderItemOptions
            : [];
        return {
            id: null,
            orderId: '',
            orderItemId: '',
            materialSku: '',
            trackingNum: '',
            warehouse: '',
            fromType: null,
            status: null,
            arrivedTime: '',
            reason: '',
            buyerId: '',
            handleType: null,
            secondSku: '',
            pictureIds: '',
            pictureUrls: [],
            pictureFiles: [],
            remark: '',
            orderLookupStatus: 'idle',
            loadedOrderId: '',
            ...overrides,
            orderItemOptions,
            orderItemLookupStatus: overrides.orderItemLookupStatus
                ?? (orderItemOptions.length > 0 ? 'loaded' : 'idle'),
        };
    }

    /** 深拷贝订单项选项，避免多行之间共享同一份对象 */
    function cloneOptions(options = []) {
        return options.map(option => ({...option}));
    }

    /** 由列表行记录克隆出一条可编辑的表单行（不影响列表页原对象） */
    function cloneReturnInfo(record = {}) {
        return createReturnInfo({
            id: record.id ?? null,
            orderId: record.orderId ?? '',
            orderItemId: record.orderItemId ?? '',
            materialSku: record.materialSku ?? '',
            trackingNum: record.trackingNum ?? '',
            buyerId: record.buyerId ?? '',
            warehouse: record.warehouse ?? '',
            fromType: normalizeNumber(record.fromType),
            status: normalizeNumber(record.status),
            arrivedTime: normalizeDate(record.arrivedTime),
            secondSku: record.secondSku ?? '',
            reason: record.reason ?? '',
            handleType: normalizeNumber(record.handleType),
            pictureIds: normalizePictureIdList(record.pictureIds).join(','),
            pictureUrls: Array.isArray(record.pictureUrls) ? record.pictureUrls.map(url => url ?? '') : [],
            pictureFiles: Array.isArray(record.pictureFiles) ? [...record.pictureFiles] : [],
            remark: record.remark ?? '',
            loadedOrderId: normalizeOptionValue(record.orderId),
            // 记录初始状态：原值为"无法匹配订单号"时整个编辑会话内保持可编辑
            _editCustomOrder: record.orderId === '无法匹配订单号'
                || record.orderItemId === '无法匹配订单号',
        });
    }

    /** 加载某平台订单号下的 ERP 订单项选项，返回 {options, status} */
    async function loadReturnOrderItems(orderId) {
        if (!orderId) {
            return {options: [], status: 'empty'};
        }
        try {
            const res = await getReturnOrderItems(orderId);
            const options = res?.data || [];
            return {options, status: options.length > 0 ? 'loaded' : 'empty'};
        } catch (error) {
            return {options: [], status: 'failed'};
        }
    }

    /** 在行的订单项选项中查找指定 ERP 订单号 */
    function findOrderItemOption(item, orderItemId) {
        if (!item) {
            return undefined;
        }
        const normalizedId = normalizeOptionValue(orderItemId);
        return item.orderItemOptions.find(option =>
            normalizeOptionValue(option.orderItemId) === normalizedId,
        );
    }

    /** 平台订单号是否来自当前已加载的搜索结果 */
    function isKnownOrderId(orderId) {
        const normalizedOrderId = normalizeOptionValue(orderId);
        return !!normalizedOrderId && state.orderList.some(order =>
            normalizeOptionValue(order) === normalizedOrderId,
        );
    }

    /** 加载退达仓库下拉选项（系统配置） */
    function initWarehouseItems() {
        getWarehouseItems().then(res => {
            state.warehouseOptions = res.data || [];
        });
    }

    /**
     * 按关键字远程搜索平台订单号（el-select 的 remote-method）。
     * 结果归属到最近一次获得焦点的行；请求令牌保证只采纳最后一次搜索。
     */
    async function fetchOrderList(query) {
        const orderQuery = query?.trim();
        const requestToken = ++orderSearchRequestToken;
        const searchItem = state.returnInfoList[activeOrderSearchIndex];
        if (!orderQuery || orderQuery === '无法匹配订单号') {
            state.orderList = [];
            state.loading = false;
            if (searchItem && !normalizeOptionValue(searchItem.orderId)) {
                searchItem.orderLookupStatus = 'idle';
            }
            return;
        }
        state.loading = true;
        state.orderList = [];
        if (searchItem) {
            searchItem.orderLookupStatus = 'loading';
        }
        try {
            const res = await getOrderIdItem(orderQuery);
            const ids = Array.isArray(res?.data)
                ? res.data.map(item => item?.orderId).filter(Boolean)
                : [];
            if (requestToken === orderSearchRequestToken) {
                state.orderList = [...new Set(ids)];
                if (searchItem) {
                    searchItem.orderLookupStatus = state.orderList.length > 0 ? 'loaded' : 'empty';
                }
            }
        } catch (error) {
            if (requestToken === orderSearchRequestToken) {
                if (searchItem) {
                    searchItem.orderLookupStatus = 'failed';
                }
                ElMessage.error('平台订单号查询失败');
            }
        } finally {
            if (requestToken === orderSearchRequestToken) {
                state.loading = false;
            }
        }
    }

    /** 记录最近聚焦的行，远程搜索结果归属到该行 */
    function handleOrderSearchFocus(index) {
        activeOrderSearchIndex = index;
    }

    /** 选中的订单项未发货（status != '3'）时弹确认框，取消则关闭弹窗 */
    function confirmNotShippedIfNeeded(selected) {
        if (selected && selected?.status !== '3') {
            ElMessageBox.confirm('此单非已发货状态，请确认是否需要创建退件?', '警告', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning',
            }).then(() => {
            }).catch(() => emit('handleClose'));
        }
    }

    /**
     * 平台订单号变化（含清空时的 change('')）：
     * - 换了订单号：多行记录必须归属同一订单，整表重置为单行并重新加载订单项；
     * - 重选同一订单号（Element Plus 重复点击同一选项也会触发 change）：
     *   仅清空订单项选择并重新加载。
     */
    async function handleOrderNumChange(index) {
        const selected = state.returnInfoList[index];
        if (!selected) {
            return;
        }
        const orderId = normalizeOptionValue(selected.orderId);

        // 编辑态：仅"无法匹配订单号"记录可编辑，变更不影响其他字段，
        // 但输入有效订单号后按新增逻辑加载订单项供选择。
        if (getIsEdit()) {
            if (!selected._editCustomOrder) {
                return;
            }
            if (!orderId) {
                selected.orderItemOptions = [];
                selected.orderItemLookupStatus = 'idle';
                return;
            }
            const requestToken = ++orderItemRequestToken;
            selected.orderItemLookupStatus = 'loading';
            const lookup = await loadReturnOrderItems(orderId);
            if (requestToken !== orderItemRequestToken) {
                return;
            }
            if (lookup.status === 'failed') {
                ElMessage.error('ERP订单号查询失败');
            }
            selected.orderItemOptions = lookup.options;
            selected.orderItemLookupStatus = lookup.status;
            return;
        }

        const customOrder = !!orderId
            && (isCustomOrder(selected) || !isKnownOrderId(orderId));
        const requestToken = ++orderItemRequestToken;
        if (orderId !== activeOrderId) {
            // 作废可能仍在途的订单搜索，避免其结果污染重置后的新行
            orderSearchRequestToken += 1;
            releasePictureFiles(state.returnInfoList);
            state.returnInfoList = [createReturnInfo({
                orderId,
                loadedOrderId: customOrder ? '' : orderId,
                orderLookupStatus: customOrder ? 'custom' : 'loaded',
            })];
            activeOrderId = orderId;
        } else {
            selected.loadedOrderId = customOrder ? '' : orderId;
            selected.orderLookupStatus = customOrder ? 'custom' : 'loaded';
            selected.orderItemId = '';
            selected.materialSku = '';
            selected.secondSku = '';
            selected.buyerId = '';
            selected.orderItemOptions = [];
            selected.orderItemLookupStatus = customOrder ? 'empty' : (orderId ? 'loading' : 'idle');
        }
        const item = state.returnInfoList[0];
        if (!item) {
            return;
        }
        // 自定义订单：ERP 订单号由用户手动输入，无需加载订单项
        if (customOrder) {
            item.orderItemLookupStatus = 'empty';
            if (orderId === '无法匹配订单号') {
                item.orderItemId = '无法匹配订单号';
            }
            return;
        }
        if (orderId) {
            try {
                const wrongShipRes = await checkWrongShipWorkOrder(orderId);
                if (
                    requestToken === orderItemRequestToken
                    && state.returnInfoList[0] === item
                    && normalizeOptionValue(item.orderId) === orderId
                    && wrongShipRes?.data === true
                ) {
                    ElMessage({
                        message: "错发 - 请输入实际发货SKU",
                        type: 'error',
                        customClass: 'el-message-screen-center'
                    })
                }
            } catch {
                // 查重失败不阻断后续订单项加载
            }
        }
        if (
            requestToken !== orderItemRequestToken
            || state.returnInfoList[0] !== item
            || normalizeOptionValue(item.orderId) !== orderId
        ) {
            return;
        }
        item.orderItemLookupStatus = orderId ? 'loading' : 'idle';
        const lookup = await loadReturnOrderItems(orderId);
        // 等待期间订单号/首行已变化，本次结果作废
        if (
            requestToken !== orderItemRequestToken
            || state.returnInfoList[0] !== item
            || normalizeOptionValue(item.orderId) !== orderId
        ) {
            return;
        }
        if (lookup.status === 'failed') {
            ElMessage.error('ERP订单号查询失败');
        }
        item.orderItemOptions = lookup.options;
        item.orderItemLookupStatus = lookup.status;
        // 仅一个订单项时自动选中并带出 SKU
        if (!getIsEdit() && item.orderItemOptions.length === 1) {
            const [option] = item.orderItemOptions;
            item.orderItemId = option.orderItemId;
            item.materialSku = option.materialSku;
            item.buyerId = option.buyerId;
            confirmNotShippedIfNeeded(option);
        }
        if (item.orderItemOptions.length === 0 && orderId) {
            ElMessage.warning('当前订单没有可用的ERP订单号');
        }
    }

    /** ERP 订单号变化（含清空时的 change('')）：带出对应仓库 SKU 并做发货确认 */
    function handleOrderItemIdChange(index) {
        const item = state.returnInfoList[index];
        if (!item) {
            return;
        }

        // 编辑态：仅"无法匹配订单号"可编辑，变更/清空不影响其他字段
        if (getIsEdit()) {
            return;
        }

        if (isCustomOrder(item)) {
            return;
        }
        const selected = findOrderItemOption(item, item.orderItemId);
        item.materialSku = selected?.materialSku || '';
        item.buyerId = selected?.buyerId || '';
        confirmNotShippedIfNeeded(selected);
    }

    /**
     * 清空自定义订单的 ERP 订单号输入框时联动清空仓库 SKU。
     * （el-input 的 clear 只更新 v-model，不触发 change，需单独处理）
     */
    function handleOrderItemIdClear(index) {
        const item = state.returnInfoList[index];
        // 编辑态清空 ERP 订单号不影响仓库 SKU（"清空不影响其他已填内容"）
        if (item && !getIsEdit()) {
            item.materialSku = '';
        }
    }

    /** 退达仓库变化：与订单项发货仓库一致则默认原仓发出(Y)，否则 N */
    function handleWarehouseChange(index) {
        const item = state.returnInfoList[index];
        if (!item) {
            return;
        }
        const selected = findOrderItemOption(item, item.orderItemId);
        if (selected && (item.warehouse === selected.warehouse || item.warehouse.includes(`(${selected.warehouse})`))) {
            item.fromType = 1;
        } else {
            item.fromType = 0;
        }
    }

    /** 二手SKU变化 */
    async function handleSecondSkuChange(index) {
        const item = state.returnInfoList[index];
        if (!item) {
            return;
        }

        if (!item.secondSku || !item.warehouse || item.warehouse === '') {
            return;
        }

        const warehouseCode = item.warehouse.split('(')[1].split(')')[0];

        const res = await getMaterialSkuCount(item.secondSku, warehouseCode)
        if (res?.data === 0) {
            item.handleType = 6;
        }
    }


    /** 当前行可选择的 ERP 订单号：过滤已被其它行选中的，避免重复 */
    function availableOrderItemOptions(index) {
        const item = state.returnInfoList[index];
        if (!item) {
            return [];
        }
        const selectedIds = new Set(
            state.returnInfoList
                .map(row => row.orderItemId)
                .filter(Boolean),
        );
        selectedIds.delete(item.orderItemId);
        return item.orderItemOptions.filter(option => !selectedIds.has(option.orderItemId));
    }

    /** 当前行可选择的仓库 SKU：来自所选 ERP 订单项的合并 SKU */
    function selectedMaterialSkuOptions(index) {
        const item = state.returnInfoList[index];
        if (!item) {
            return [];
        }
        const option = findOrderItemOption(item, item.orderItemId);
        return option?.materialSku ? [option.materialSku] : [];
    }

    /** 在指定行后新增一行（沿用首行的订单号与订单项选项） */
    function addRow(index) {
        const firstRow = state.returnInfoList[0];
        if (isCustomOrder(firstRow)) {
            ElMessage.warning('自定义平台订单号不支持新增多条记录');
            return;
        }
        const options = firstRow?.orderItemOptions || [];
        if (state.returnInfoList.length >= options.length) {
            ElMessage.warning('已达到可新增记录上限');
            return;
        }
        const newRow = createReturnInfo({
            orderId: firstRow?.orderId || '',
            loadedOrderId: firstRow?.orderId || '',
            orderItemOptions: cloneOptions(options),
        });
        state.returnInfoList.splice(index + 1, 0, newRow);
    }

    /** 删除指定行（至少保留一行），并释放该行未提交的附件 */
    function deleteRow(index) {
        if (state.returnInfoList.length > 1) {
            releasePictureFiles([state.returnInfoList[index]]);
            state.returnInfoList.splice(index, 1);
        }
    }

    /**
     * 编辑初始化：克隆传入记录并加载各订单的订单项选项
     * （用于退达仓库→原仓发出的自动推断）。
     */
    async function initWithReturnInfoList(records) {
        const clonedRecords = (Array.isArray(records) ? records : []).map(cloneReturnInfo);
        releasePictureFiles(state.returnInfoList);
        const requestToken = ++orderItemRequestToken;
        orderSearchRequestToken += 1;
        state.loading = false;
        state.returnInfoList = clonedRecords.length > 0 ? clonedRecords : [createReturnInfo()];
        activeOrderId = state.returnInfoList[0]?.orderId || '';
        state.orderList = [...new Set(clonedRecords.map(record => record.orderId).filter(Boolean))];
        state.returnInfoList.forEach(item => {
            item.orderItemLookupStatus = item.orderId ? 'loading' : 'idle';
        });

        const orderIds = [...new Set(clonedRecords.map(record => record.orderId).filter(Boolean))];
        const optionsByOrder = new Map();
        await Promise.all(orderIds.map(async orderId => {
            optionsByOrder.set(orderId, await loadReturnOrderItems(orderId));
        }));
        // 等待期间已被重置/重新初始化，本次结果作废
        if (requestToken !== orderItemRequestToken) {
            return;
        }
        if ([...optionsByOrder.values()].some(lookup => lookup.status === 'failed')) {
            ElMessage.error('ERP订单号查询失败');
        }
        state.returnInfoList.forEach(item => {
            const lookup = optionsByOrder.get(item.orderId) || {options: [], status: 'empty'};
            item.orderItemOptions = cloneOptions(lookup.options);
            item.orderItemLookupStatus = lookup.status;
            const selected = findOrderItemOption(item, item.orderItemId);
            if (!item.materialSku && selected?.materialSku) {
                item.materialSku = selected.materialSku;
            }
        });
    }

    /** 重置为一条空行，并作废所有在途请求 */
    function resetReturnInfoList() {
        releasePictureFiles(state.returnInfoList);
        activeOrderId = '';
        orderSearchRequestToken += 1;
        orderItemRequestToken += 1;
        state.orderList = [];
        state.loading = false;
        state.returnInfoList = [createReturnInfo()];
    }

    return {
        state,
        canAddRow,
        isCustomOrder,
        isEditableCustomOrderId,
        isOrderItemIdTextInput,
        normalizeOptionValue,
        findOrderItemOption,
        initWarehouseItems,
        fetchOrderList,
        handleOrderSearchFocus,
        handleOrderNumChange,
        handleOrderItemIdChange,
        handleOrderItemIdClear,
        handleWarehouseChange,
        handleSecondSkuChange,
        availableOrderItemOptions,
        selectedMaterialSkuOptions,
        addRow,
        deleteRow,
        initWithReturnInfoList,
        resetReturnInfoList,
        returnInfoList: toRef(state, 'returnInfoList'),
        loading: toRef(state, 'loading'),
        orderList: toRef(state, 'orderList'),
        warehouseOptions: toRef(state, 'warehouseOptions'),
    };
}
