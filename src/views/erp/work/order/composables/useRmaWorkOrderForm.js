import {computed, h, nextTick, reactive, ref, toRefs} from 'vue';
import {ElMessage, ElMessageBox} from 'element-plus';
import {
    getApproveRules,
    getBuyerIdList,
    getCM,
    getCountryCode,
    getHandleType,
    getLineInfo,
    getOrderInfo,
    getPlatformList,
    getResendOrders,
    getSafetyIssueLines,
    getServiceUser,
    getWarehouse,
    getWarehouseSkuList,
} from '@/api/amazon/order/workOrder.js';
import {getAZAccounts} from '@/api/amazon/order/azClaimRecord.js';
import {listComplaint} from '@/api/sys/admin/complaint';
import {useUploadCompress} from '@/hooks/useUploadCompress';

/**
 * RMA 工单表单的公共能力（四个可编辑入口 + 只读详情页共用）。
 *
 * 文件内的分区（按顺序）：
 * 1. createRmaForm / RMA_FORM_DEFAULTS：表单默认值
 * 2. createWorkOrderRules：按处理方式/审核状态/购买配件联动的校验规则
 * 3. useRmaWorkOrderOptions：字典与下拉选项加载
 * 4. useRmaFormChangeHandlers：处理方式切换、仓库SKU级联、清空链路
 * 5. useRmaAttachments：附件上传/删除/预览
 * 6. useRmaVideoPreview：视频预览弹窗状态
 *
 * 约定：
 * - 入参统一传 ref / getter，不要传解构后的值，否则丢掉响应性
 * - 状态都是组件实例级，不要提到模块作用域（keep-alive 多标签页会串数据）
 * - 各页差异用显式开关/回调表达，不在内部按页面身份分支
 */

/**
 * RMA 工单表单默认值。
 *
 * 新增/编辑/复制/RMA 弹窗共用同一份字段集，差异通过 overrides 传入：
 * - 编辑页初始 handleType 为 '1'
 * - 复制页多 shippingNum
 * - RMA 弹窗无 refundTime 语义，且 complaintType 初始为 ''
 */
const RMA_FORM_DEFAULTS = {
    orderId: '',
    handleType: '',
    // 投诉相关字段
    complaintType: null,
    problemType: null,
    problemTypes: [],
    problemDesc: '',
    attachments: [],
    // 退款处理字段
    refundAmount: null,
    reShipmentAmount: null,
    sku: '',
    buyer: '',
    phone: '',
    state: '',
    city: '',
    address: '',
    zipCode: '',
    reason: null,
    accessoriesSku: '',
    accessoriesWarehouse: '',
    accessoriesStatus: '',
    accessoriesSource: '',
    priority: '2',
    materialSkus: [],
    refundTime: null,
    status: '0',
    approveUserId: '',
    approveStatus: 0,
    claimStatus: false,
    isSafeProblem: false,
    taskNo: '',
    warehouse: '',
    thirdBuyerId: '',
    country: '',
    handlerId: '',
    takingAmount: null,
    takingSource: '',
    takingDate: '',
    resendMaterialSku: '',
    resendMaterialSkus: [],
    currency: '',
    buyerId: '',
};

/** 新建一份 RMA 表单默认值，数组字段每次都是新引用，避免多页共享 */
export function createRmaForm(overrides = {}) {
    return {
        ...RMA_FORM_DEFAULTS,
        // 直接展开只会复制引用，这四个数组必须显式重建
        problemTypes: [],
        attachments: [],
        materialSkus: [],
        resendMaterialSkus: [],
        ...overrides,
    };
}

const PAGE_BASE_RULES = {
    handleType: [
        {required: true, message: '请选择处理方式', trigger: 'change'}
    ],
    complaintType: [
        {required: true, message: '请选择投诉类型（一级）', trigger: 'change'}
    ],
    problemType: [
        {required: true, message: '请选择投诉类型（二级）', trigger: 'change'}
    ],
    problemDesc: [
        {required: true, message: '请输入问题描述', trigger: 'blur'}
    ],
    materialSkus: [
        {required: true, message: '请选择仓库SKU', trigger: 'change'}
    ],
    buyerId: [
        {required: true, message: '请选择归属', trigger: 'change'}
    ],
    problemQty: [
        {required: true, message: '请输入问题数量', trigger: 'blur'}
    ],
    thirdBuyerId: [
        {required: true, message: '请填写BuyerID', trigger: 'blur'}
    ],
};

/** 新增页的订单号与平台SKU是可搜索下拉，需要额外规则 */
const ADD_ONLY_BASE_RULES = {
    orderId: [
        {required: true, message: '请选择订单号', trigger: 'change'}
    ],
    sku: [
        {required: true, message: '请选择平台SKU', trigger: 'change'}
    ],
};

/** RMA 弹窗的订单号/平台SKU由订单行带出，只需保留与页面版文案不同的规则 */
const DIALOG_BASE_RULES = {
    ...PAGE_BASE_RULES,
    handleType: [
        {required: true, message: '请选择处理类型', trigger: 'change'}
    ],
    problemQty: [
        {required: true, message: '请输入问题件数量', trigger: 'blur'}
    ],
    thirdBuyerId: [
        {required: true, message: '请填写BuyerID', trigger: 'change'}
    ],
};

/**
 * 动态校验规则：按处理方式/审核状态/购买配件联动。
 *
 * variant = 'page'（新增/编辑/复制）| 'dialog'（订单管理页 RMA 弹窗）：
 * - dialog 没有退款时间与配件SKU规则，且在计算时清空已有校验提示
 * - extraBaseRules 为 true 时追加新增页专属的 orderId/sku 规则
 *
 * 注意：handleType / status / approveStatus 在四个可编辑入口都是字符串
 * （'1'~'7'、'0'~'2'），而 details 页的 workOrderData.handleType 是数字，
 * 跨页复用判断时不要直接拿两边的值互比。
 */
export function createWorkOrderRules({
                                         form,
                                         rmaFormRef,
                                         variant = 'page',
                                         extraBaseRules = false,
                                         safetyIssueLines = ref([]),
                                         getLineName = () => form.value.lineName || '',
                                     }) {
    const isDialog = variant === 'dialog';
    const baseRules = isDialog ? DIALOG_BASE_RULES : PAGE_BASE_RULES;

    return computed(() => {
        if (isDialog) {
            // 清除表单验证错误信息
            nextTick(() => {
                if (rmaFormRef?.value) {
                    rmaFormRef.value.clearValidate();
                }
            });
        }
        const type = form.value.handleType;
        const status = form.value.status;
        const approveStatus = form.value.approveStatus;
        const problemType = form.value.problemType;
        const isSafeProblem = form.value.isSafeProblem;
        const lineName = getLineName() || '';
        const configuredLines = safetyIssueLines?.value || [];
        let extra = {};
        let approve = {};
        let problem = {};
        let safeProblem = {};
        if (approveStatus === 1) {
            approve = {
                approveUserId: [
                    {required: true, message: '请选择审核人', trigger: 'change'}
                ],
            };
        }
        if (problemType === '购买配件') {
            problem = {
                takingAmount: [
                    {required: true, message: '请输入收款金额', trigger: 'blur'}
                ],
                takingSource: [
                    {required: true, message: '请输入收款来源', trigger: 'blur'}
                ],
                takingDate: [
                    {required: true, message: '请选择收款日期', trigger: 'change'}
                ],
            };
        }
        if (type === '1' || type === '5' || type === '2' || type === '6') {
            extra = {
                refundAmount: [
                    {required: true, message: '请输入退款金额', trigger: 'blur'}
                ],
                currency: [
                    {required: true, message: '请选择币种', trigger: 'change'}
                ],
            };
            if (!isDialog) {
                extra.refundTime = [
                    {required: false, message: '请输入退款时间', trigger: 'blur'}
                ];
                if (status === '2') {
                    extra.refundTime[0].required = true;
                }
            }
        } else if (type === '3') {
            extra = {
                reShipmentAmount: [
                    {required: false, message: '请输入重发费用', trigger: 'blur'}
                ],
                resendMaterialSkus: [
                    {required: true, message: '请选择重发仓库SKU', trigger: 'blur'}
                ],
            };
        } else if (type === '4') {
            extra = {
                accessoriesStatus: [
                    {required: true, message: '请选择配件SKU发货状态', trigger: 'change'},
                ],
            };
            if (!isDialog) {
                extra.accessoriesSku = [
                    {required: true, message: '请输入配件SKU', trigger: 'blur'},
                ];
                extra.reShipmentAmount = [
                    {required: false, message: '请输入补发费用', trigger: 'blur'}
                ];
            }
        }

        if (isSafeProblem && configuredLines.includes(lineName)) {
            safeProblem = {
                taskNo: [
                    {
                        validator: (_rule, value, callback) => {
                            if (!String(value ?? '').trim()) {
                                callback(new Error('请输入批次号'));
                            } else {
                                callback();
                            }
                        },
                        trigger: 'blur',
                    },
                ],
            }
        }

        return {
            ...baseRules,
            ...(extraBaseRules ? ADD_ONLY_BASE_RULES : {}),
            ...approve,
            ...extra,
            ...problem,
            ...safeProblem,
        };
    });
}

/**
 * RMA 工单的字典与选项加载。
 *
 * 数据源通过 getter 传入（订单号在弹窗里来自 rowData，在页面里来自 rmaForm），
 * resetBeforeFetch 用于弹窗：每次打开先清空再请求，避免上一次的选择残留。
 *
 * 参数：
 * - form：页面 rmaForm（设置默认处理人时写入 handlerId）
 * - resetBeforeFetch：弹窗每次打开先清空选项
 * - dedupeBuyerId：归属下拉去重（仅新增页需要）
 * - shouldSetDefaultHandler：是否自动带出默认处理人（只有从列表直接新增时）
 * - getOrderId / getResource / getPlatformSku / getMaterialSkus / getResendMaterialSkus：
 *   各页取数口径不同，统一用 getter 传
 * - getExistingResendSkuString / mergeExistingResend：编辑页把已保存的重发 SKU 并入选项
 * - alwaysFetchWarehouse：没有订单号也请求仓库（弹窗）
 */
export function useRmaWorkOrderOptions({
                                           form,
                                           resetBeforeFetch = false,
                                           dedupeBuyerId = false,
                                           shouldSetDefaultHandler = () => false,
                                           getOrderId = () => '',
                                           getResource = () => undefined,
                                           getPlatformSku = () => '',
                                           getMaterialSkus = () => [],
                                           getResendMaterialSkus = () => [],
                                           getExistingResendSkuString = () => '',
                                           mergeExistingResend = false,
                                           alwaysFetchWarehouse = false,
                                       } = {}) {
    const state = reactive({
        handleTypes: [],
        statusOptions: [],
        countryCodeOptions: [],
        platformList: [],
        buyerIdList: [],
        approveUserOptions: [],
        serviceUserOptions: [],
        azAccounts: [],
        approveRules: {},
        warehouseOptions: [],
        skuOptions: [],
        resendOrderOptions: [],
        orderInfoList: [],
        complaintLevel1Options: [],
        complaintLevel2Options: {},
        safetyIssueLines: [],
    });

    function fetchHandleType() {
        if (resetBeforeFetch) {
            state.handleTypes = [];
        }
        return getHandleType('rma_handle_type').then(res => {
            Object.assign(state.handleTypes, res.data);
        });
    }

    function fetchStatusType() {
        if (resetBeforeFetch) {
            state.statusOptions = [];
        }
        return getHandleType('rma_work_order_status').then(res => {
            Object.assign(state.statusOptions, res.data);
        });
    }

    function fetchCountryCode() {
        return getCountryCode().then(res => {
            Object.assign(state.countryCodeOptions, res.data);
        });
    }

    function fetchPlatformList() {
        return getPlatformList().then(res => {
            Object.assign(state.platformList, res.data);
        });
    }

    function fetchBuyerIdList() {
        return getBuyerIdList().then(res => {
            Object.assign(state.buyerIdList, dedupeBuyerId ? [...new Set([...res.data])] : res.data);
        });
    }

    function fetchCM() {
        if (resetBeforeFetch) {
            state.approveUserOptions = [];
        }
        return getCM().then(res => {
            state.approveUserOptions = res.data;
        });
    }

    function fetchServiceUsers() {
        if (resetBeforeFetch) {
            state.serviceUserOptions = [];
        }
        return getServiceUser().then(res => {
            state.serviceUserOptions = res.data;
            if (form && shouldSetDefaultHandler()) {
                const defaultUser = state.serviceUserOptions.find(item => item.isDefault === '1');
                if (defaultUser) {
                    form.value.handlerId = defaultUser.id;
                }
            }
        });
    }

    function fetchAzAccounts() {
        if (resetBeforeFetch) {
            state.azAccounts = [];
        }
        return getAZAccounts().then(res => {
            state.azAccounts = res.data;
        });
    }

    function fetchSafetyIssueLines() {
        if (resetBeforeFetch) {
            state.safetyIssueLines = [];
        }
        return getSafetyIssueLines().then(res => {
            state.safetyIssueLines = Array.isArray(res?.data) ? res.data : [];
        }).catch(() => {
            state.safetyIssueLines = [];
        });
    }

    function fetchApproveRules() {
        return getApproveRules().then(res => {
            Object.assign(state.approveRules, res.data);
        });
    }

    /**
     * 仓库下拉：弹窗每次打开都请求；页面仅在已选订单号时请求，
     * 且当接口没有返回时用表单里已有的仓库兜底，避免下拉变空。
     */
    function fetchWarehouseOptions({fallbackWarehouse = ''} = {}) {
        const orderId = getOrderId();
        if (resetBeforeFetch) {
            state.warehouseOptions = [];
        }
        let promise = Promise.resolve();
        if (orderId || alwaysFetchWarehouse) {
            promise = getWarehouse(orderId, getResource()).then(res => {
                Object.assign(state.warehouseOptions, res.data);
            });
        }
        return promise.then(() => {
            if (!resetBeforeFetch && state.warehouseOptions.length === 0 && fallbackWarehouse) {
                state.warehouseOptions.push(fallbackWarehouse);
            }
        });
    }

    /**
     * 编辑/复制页的仓库SKU候选：按订单行匹配平台SKU，匹配不到再走 getWarehouseSkuList。
     * 结果与表单已有值合并（不覆盖用户/后端带过来的 SKU）。
     */
    function fetchWarehouseSkus() {
        const orderId = getOrderId();
        if (!orderId) {
            return Promise.resolve();
        }
        return getOrderInfo(orderId, getResource()).then(res => {
            if (!res.data || res.data.length === 0) {
                return undefined;
            }
            state.orderInfoList = res.data;
            const materialSkus = getMaterialSkus() || [];
            const resendMaterialSkus = getResendMaterialSkus() || [];
            const skuSet = new Set(state.orderInfoList
                .filter(item => item.platformSku === getPlatformSku() && item.materialSku)
                .map(item => item.materialSku));
            if (skuSet.size > 0) {
                Object.assign(state.skuOptions, [...new Set([...skuSet, ...materialSkus])]);
                Object.assign(state.resendOrderOptions, [...new Set([...skuSet, ...resendMaterialSkus])]);
                return undefined;
            }
            if (!getPlatformSku()) {
                return undefined;
            }
            return getWarehouseSkuList(getPlatformSku()).then(skuRes => {
                Object.assign(state.skuOptions, [...new Set([...skuRes.data, ...materialSkus])]);
                Object.assign(state.resendOrderOptions, [...new Set([...skuRes.data, ...resendMaterialSkus])]);
            });
        });
    }

    /** 投诉类型字典：平台SKU 参数沿用各页现状（取第一个仓库SKU） */
    function fetchComplaintType() {
        const materialSkus = getMaterialSkus() || [];
        return listComplaint({'status': 1, 'platformSku': materialSkus[0]}).then(res => {
            const uniqueNames = new Set();
            res.data.forEach(i => {
                uniqueNames.add(i.name);
            });
            state.complaintLevel1Options = Array.from(uniqueNames);

            state.complaintLevel2Options = res.data.reduce((acc, item) => {
                const cSet = new Set(acc[item.name] || []);
                item.children.forEach(child => cSet.add(child.name));
                acc[item.name] = Array.from(cSet);
                return acc;
            }, {});
        });
    }

    /**
     * 重发订单SKU：新增/弹窗直接覆盖候选；编辑/复制与已有 resendMaterialSku 合并。
     */
    function fetchResendOrders() {
        const orderId = getOrderId();
        if (!orderId) {
            return Promise.resolve();
        }
        return getResendOrders(orderId).then(res => {
            if (mergeExistingResend) {
                const apiSkus = res.data.map(item => item.materialSku);
                const existingSkuString = getExistingResendSkuString() || '';
                const existingSkus = existingSkuString ? existingSkuString.split(',') : [];
                state.resendOrderOptions = [...new Set([...apiSkus, ...existingSkus])];
                return;
            }
            state.resendOrderOptions = res.data.map(item => item.materialSku);
            if (state.resendOrderOptions.length === 1) {
                form.value.resendMaterialSkus = [...state.resendOrderOptions];
            }
        });
    }

    return {
        ...toRefs(state),
        fetchHandleType,
        fetchStatusType,
        fetchCountryCode,
        fetchPlatformList,
        fetchBuyerIdList,
        fetchCM,
        fetchServiceUsers,
        fetchAzAccounts,
        fetchSafetyIssueLines,
        fetchApproveRules,
        fetchWarehouseOptions,
        fetchWarehouseSkus,
        fetchComplaintType,
        fetchResendOrders,
    };
}

/**
 * 表单联动：处理方式变化、仓库SKU级联、清空链路。
 *
 * 各页差异通过回调注入，逻辑本身保持与改造前逐行一致：
 * - onApprove：处理方式为 1/3/5/6 时触发审批规则计算
 * - onAfterTypeChange：编辑页在此追加「已存在采购单需取消」的提醒
 * - onLineInfo：编辑/复制页记录 getLineInfo 结果，供采购单兜底
 * - fetchComplaintTypeOnChange：仅新增页在 SKU 变化后重新拉投诉类型
 *
 * 参数：
 * - form / rmaFormRef：表单与 el-form ref（切换时清校验）
 * - orderInfoList：订单行，用于按物料 SKU 回填归属/平台/仓库/产品线/负责人
 * - skuOptions / resendOrderOptions：SKU 下拉数据源
 * - accessoriesRef：配件表 ref（处理方式为 4/7 时同步国家）
 * - azAccounts / azClaimVisible：物料变更后按「归属在 A-Z 账号列表内」置显示标记
 * - currency：切到退款类时回填订单币种
 */
export function useRmaFormChangeHandlers({
                                             form,
                                             rmaFormRef,
                                             orderInfoList,
                                             skuOptions,
                                             resendOrderOptions,
                                             accessoriesRef,
                                             azAccounts,
                                             azClaimVisible,
                                             currency,
                                             onApprove,
                                             onAfterTypeChange,
                                             onLineInfo,
                                             fetchComplaintType,
                                             fetchComplaintTypeOnChange = false,
                                         } = {}) {
    const findOrderRow = () => orderInfoList.value
        .find(item => form.value.materialSkus.includes(item.materialSku));

    function handleTypeChange() {
        form.value.approveStatus = 0;
        // 切换处理方式时清除校验
        rmaFormRef?.value && rmaFormRef.value.clearValidate();

        if (form.value.handleType === '3' || form.value.handleType === '4'
            || form.value.handleType === '7' || form.value.handleType === '99') {
            form.value.refundAmount = null;
            form.value.currency = '';
        } else {
            form.value.currency = currency?.value;
        }

        if (form.value.handleType === '5' || form.value.handleType === '6') {
            if (skuOptions.value.length > 1) {
                ElMessage.warning('该处理方式可能需要选择所有仓库SKU');
            }
            if (orderInfoList.value.length > 0) {
                form.value.refundAmount = orderInfoList.value.reduce((acc, cur) => acc + cur.orderItemAmount, 0);
            }
        }

        if ((form.value.handleType === '4' || form.value.handleType === '7') && orderInfoList.value.length > 0) {
            const row = orderInfoList.value[0];
            const name = row.buyer ? row.buyer + ' ' : '';
            const phone = row.phone ? '(' + row.phone + ') ' : '';
            const province = row.province ? row.province + ' ' : '';
            const city = row.city ? row.city + ' ' : '';
            const street1 = row.street1 ? row.street1 + ' ' : '';
            const street2 = row.street2 ? row.street2 + ' ' : '';
            const zipcode = row.zipcode ? row.zipcode : '';
            form.value.address = `${name}${phone}${street1}${street2}${city}${province}${zipcode}`;
        }

        if (form.value.handleType === '1' || form.value.handleType === '3' || form.value.handleType === '5'
            || form.value.handleType === '6') {
            onApprove?.();
        }

        if (form.value.handleType === '4' || form.value.handleType === '7') {
            if (accessoriesRef?.value) {
                accessoriesRef.value.state.country = form.value.country;
            } else {
                // 如果组件尚未渲染，使用 nextTick 等待渲染完成后再设置
                nextTick(() => {
                    if (accessoriesRef?.value) {
                        accessoriesRef.value.state.country = form.value.country;
                    } else {
                        console.warn('Accessories组件未渲染，无法设置国家信息');
                    }
                });
            }
        }

        if (form.value.handleType === '3') {
            if (resendOrderOptions.value.length === 1) {
                form.value.resendMaterialSkus = [...resendOrderOptions.value];
            }
        }

        onAfterTypeChange?.();
    }

    function handleMaterialSkuChange() {
        form.value.buyerId = findOrderRow()?.buyerId || form.value.buyerId;
        form.value.platform = findOrderRow()?.platform || form.value.platform;
        form.value.warehouse = findOrderRow()?.matchWarehouse || form.value.warehouse;
        form.value.lineName = findOrderRow()?.lineName || form.value.lineName;
        form.value.ownerName = findOrderRow()?.ownerName || form.value.ownerName;
        form.value.deptManagerName = findOrderRow()?.deptManagerName || form.value.deptManagerName;
        form.value.operatorName = findOrderRow()?.operatorName || findOrderRow()?.account || form.value.operatorName;
        form.value.country = findOrderRow()?.importCountry || form.value.country;

        if (orderInfoList.value.length === 0 && form.value.materialSkus.length > 0) {
            getLineInfo(form.value.materialSkus[0]).then(res => {
                if (res.data && res.data.length > 0) {
                    form.value.lineName = res.data[0].lineName;
                    form.value.ownerName = res.data[0].ownerName;
                    form.value.deptManagerName = res.data[0].deptManagerName;
                    form.value.operatorName = res.data[0].operatorName;
                    form.value.country = res.data[0].importCountry;
                    onLineInfo?.(res.data[0]);
                }
            });
        }

        if (azAccounts.value.includes(form.value.buyerId)) {
            azClaimVisible.value = true;
        }

        if (fetchComplaintTypeOnChange && form.value.materialSkus && form.value.materialSkus.length > 0) {
            fetchComplaintType?.();
        }
    }

    /** 清空平台/国家/仓库/产品线/负责人等由 SKU 推导出来的字段 */
    function handleClear3() {
        form.value.platform = '';
        form.value.country = '';
        form.value.warehouse = '';
        form.value.lineName = '';
        form.value.ownerName = '';
        form.value.deptManagerName = '';
        form.value.operatorName = '';
    }

    function handleClear2() {
        form.value.materialSkus = [];
        handleClear3();
    }

    return {
        handleTypeChange,
        handleMaterialSkuChange,
        handleClear2,
        handleClear3,
    };
}

/**
 * 附件上传/删除/预览：三个表单页逐字相同的逻辑。
 * 待上传文件保存在 form.attachments，历史附件 URL 由 attachmentUrls 承载。
 *
 * 参数：
 * - form：必须有 attachments 字段（RmaAttachmentField 传的是组件内临时 form）
 * - attachmentUrls：已保存附件 URL 数组，只有 removeAttachmentUrl 用到；
 *   只传 form 时返回的 removeAttachmentUrl 不可调（attachmentUrls 为 undefined）
 *
 * handleAttachmentChange 内部是异步压缩，调用方必须 await/then 之后再读 attachments；
 * 删除时整表替换为 el-upload 给的 fileList，保持与 el-upload 内部状态一致。
 */
export function useRmaAttachments({form, attachmentUrls} = {}) {
    const {handleUploadChange, handleRemove} = useUploadCompress({imageQuality: 0.75});

    const handleAttachmentChange = async (file) => {
        const result = await handleUploadChange(file);
        if (result) {
            form.value.attachments = [...form.value.attachments, result];
        }
    };

    const handleAttachmentRemove = (file, fileList) => {
        form.value.attachments = fileList;
        handleRemove(file);
    };

    const previewAttachment = (file) => {
        if (file.raw.type.startsWith('image/')) {
            ElMessageBox({
                title: '图片预览',
                message: h('div', {style: 'text-align: center;'}, [
                    h('img', {
                        src: file.url,
                        style: 'max-width: 100%; max-height: 400px; object-fit: contain;'
                    })
                ]),
                showCancelButton: false,
                confirmButtonText: '关闭'
            });
        } else if (file.raw.type.startsWith('video/')) {
            const videoSrc = file.videoUrl || file.url;
            ElMessageBox({
                title: '视频预览',
                message: h('div', {style: 'text-align: center;'}, [
                    h('video', {
                        src: videoSrc,
                        controls: true,
                        style: 'max-width: 100%; max-height: 400px;'
                    })
                ]),
                showCancelButton: false,
                confirmButtonText: '关闭'
            });
        }
    };

    const removeAttachmentUrl = (idx) => {
        attachmentUrls.value.splice(idx, 1);
    };

    return {handleAttachmentChange, handleAttachmentRemove, previewAttachment, removeAttachmentUrl};
}

/**
 * 视频预览弹窗状态；关闭时暂停并清空 src，避免弹窗关闭后继续播放。
 * 主要供 RmaVideoDialog 使用；页面若直接用本 composable，需自己渲染 video 并绑 videoRef。
 */
export function useRmaVideoPreview() {
    const currentVideo = ref(null);
    const videoDialogVisible = ref(false);
    const videoRef = ref();

    const handleVideoClick = (video) => {
        currentVideo.value = video;
        videoDialogVisible.value = true;
    };

    const handleVideoClose = () => {
        if (videoRef.value) {
            videoRef.value.pause();
            videoRef.value.src = '';
        }
        currentVideo.value = null;
    };

    return {currentVideo, videoDialogVisible, videoRef, handleVideoClick, handleVideoClose};
}
