import {inject, onBeforeUnmount, onMounted, ref} from 'vue';
import {ElLoading, ElMessage} from 'element-plus';
import {storage} from '@/utils/storage';

/**
 * RMA 工单的提交与表单暂存。
 *
 * 三个导出：
 * - buildWorkOrderParams：把 rmaForm + 各子组件 state 拼成提交参数
 * - useRmaWorkOrderSubmit：表单校验链 + loading 处理
 * - useRmaFormStorage：新增页离开页面时存 localStorage 的旧实现（目前 add 页仍在页面内自己写，未接入，
 *   保留是为了后续收敛，接入前请先确认 add 页的 shouldPersistFormData 语义）
 */

/**
 * 组装工单提交参数（新增/编辑/复制/RMA 弹窗共用）。
 *
 * 提交走 FormData + JSON.stringify，因此：
 * - 值为 undefined 的字段会被 JSON 丢弃（refundDate 等“页面没有该字段”的情况天然一致）
 * - '' 与 null 会被保留，所以像 taking*、resendMaterialSku 这类按条件置空的差异
 *   必须通过 ctx 显式覆盖，不能依赖默认值
 *
 * ctx 在最后展开，用于覆盖各页差异（id / resource / purchaseInfo / 弹窗的订单行字段等）。
 *
 * 参数：
 * - form：页面 rmaForm
 * - shippingInfoRef：物流信息子组件 ref（shippingNum 由明细拼成逗号串）
 * - attachmentUrls：已保存的附件 URL（新增页恒为空数组）
 * - accessoriesRef：配件表 ref，只有 handleType 为 '4'/'7' 时才取行数据
 * - accessoriesFilter：弹窗用来过滤未填 accessoriesSku 的空行
 * - claimInfoRef / azClaimInfoRef：索赔表 ref，未勾选索赔时不提交对应列表
 * - azClaimStatus：A-Z 勾选状态（不在 form 上，所以单独传）
 * - approveUserOptions：用于把 approveUserId 换成 approveAccount 一并提交
 * - ctx：页面差异的覆盖项，最后展开
 */
export function buildWorkOrderParams({
                                         form,
                                         shippingInfoRef,
                                         attachmentUrls,
                                         accessoriesRef,
                                         accessoriesFilter,
                                         claimInfoRef,
                                         azClaimInfoRef,
                                         azClaimStatus = false,
                                         approveUserOptions = [],
                                         ctx = {},
                                     }) {
    const rmaForm = form.value;
    const isAccessoriesType = rmaForm.handleType === '4' || rmaForm.handleType === '7';

    let accessoriesList = [];
    if (isAccessoriesType && accessoriesRef?.value) {
        const rows = accessoriesRef.value.state.accessoriesList || [];
        accessoriesList = accessoriesFilter ? rows.filter(accessoriesFilter) : rows;
    }

    const params = {
        orderId: rmaForm.orderId,
        materialSku: rmaForm.materialSkus.join(','),
        handleType: rmaForm.handleType,
        complaintType: rmaForm.complaintType,
        problemType: rmaForm.problemType ? rmaForm.problemType : rmaForm.problemTypes.join(','),
        problemDesc: rmaForm.problemDesc,
        refundAmount: rmaForm.refundAmount,
        reShipmentAmount: rmaForm.reShipmentAmount,
        refundDate: rmaForm.refundDate,
        sku: rmaForm.sku,
        buyer: rmaForm.buyer,
        country: rmaForm.country,
        state: rmaForm.state,
        city: rmaForm.city,
        address: rmaForm.address,
        zipCode: rmaForm.zipCode,
        reason: rmaForm.reason,
        shippingNum: shippingInfoRef.value.state.shippingInfoList.map(item => item.shippingNum).join(','),
        shippingNums: shippingInfoRef.value.state.shippingInfoList,
        attachmentUrls: attachmentUrls?.value,
        status: rmaForm.status,
        refundTime: rmaForm.refundTime,
        buyerId: rmaForm.buyerId,
        thirdBuyerId: rmaForm.thirdBuyerId,
        ownerName: rmaForm.ownerName,
        deptManagerName: rmaForm.deptManagerName,
        operatorName: rmaForm.operatorName,
        lineName: rmaForm.lineName,
        priority: rmaForm.priority,
        platform: rmaForm.platform,
        problemQty: rmaForm.problemQty,
        warehouse: rmaForm.warehouse,
        handlerId: rmaForm.handlerId,
        takingSource: rmaForm.takingSource,
        takingAmount: rmaForm.takingAmount,
        takingDate: rmaForm.takingDate,
        approveUserId: rmaForm.approveUserId,
        approveStatus: rmaForm.approveStatus,
        approveAccount: approveUserOptions.value.filter(item => item.id === rmaForm.approveUserId)[0]?.account
            || '',
        accessoriesList,
        claimInfoList: rmaForm.claimStatus ? claimInfoRef.value.state.claimInfoList : [],
        azClaimInfoList: azClaimStatus ? azClaimInfoRef.value.state.azClaimInfoList : [],
        isSafeProblem: rmaForm.isSafeProblem,
        taskNo: rmaForm.taskNo,
        resendMaterialSku: rmaForm.resendMaterialSkus.join(','),
        currency: rmaForm.currency,
    };
    return {...params, ...ctx};
}

/**
 * 提交前的统一校验流程 + loading 处理。
 *
 * loadingMode：
 * - 'service'（三个表单页）：整屏 ElLoading，请求结束（无论成败）关闭
 * - 'page'（RMA 弹窗）：由页面自己的 state.loading 控制按钮，成功后交给 handleClose 关闭
 *
 * resetOnFormInvalid：弹窗在表单校验失败时只提示、不复位 loading（保持既有表现）。
 *
 * 参数：
 * - form / rmaFormRef：表单数据与 el-form ref
 * - accessoriesRef / claimInfoRef / azClaimInfoRef：子表 ref，提交前先校验各自的明细
 * - getAzClaimStatus：A-Z 是否勾选（弹窗的勾选状态不在 form 上）
 * - saveLoading / pageLoading：按钮 loading 与弹窗 loading，二者由页面按需传入
 * - closeLoadingAfterRequest：请求结束后是否自动关 loading；弹窗需传 false，
 *   等缓存刷新完再由 handleClose 关，避免弹窗先消失后表格才刷新
 *
 * 校验顺序固定：el-form → 配件表（仅 '4'/'7'）→ 仓库索赔表 → A-Z 索赔表，
 * 每步失败都只提示并中断，不会发出请求。
 */
export function useRmaWorkOrderSubmit({
                                          form,
                                          rmaFormRef,
                                          accessoriesRef,
                                          claimInfoRef,
                                          azClaimInfoRef,
                                          getAzClaimStatus = () => false,
                                          saveLoading,
                                          pageLoading = null,
                                          loadingMode = 'service',
                                          resetOnFormInvalid = true,
                                          closeLoadingAfterRequest = true,
                                      }) {
    function closeLoading(loading) {
        if (loading) {
            loading.close();
        }
        if (saveLoading) {
            saveLoading.value = false;
        }
        if (pageLoading) {
            pageLoading.value = false;
        }
    }

    /**
     * @param {Object} options
     * @param {Function} options.buildParams 参数组装函数
     * @param {Function} options.request     提交接口，形如 (params, files) => Promise
     * @param {Function} [options.onSuccess] 成功回调
     */
    function submit({buildParams, request, onSuccess}) {
        const loading = loadingMode === 'service'
            ? ElLoading.service({
                lock: true,
                text: '正在保存...',
                background: 'rgba(0, 0, 0, 0.7)',
            })
            : null;
        if (saveLoading) {
            saveLoading.value = true;
        }
        if (pageLoading) {
            pageLoading.value = true;
        }

        return rmaFormRef.value.validate(async (valid) => {
            if (!valid) {
                ElMessage.error('请检查表单填写是否正确');
                if (resetOnFormInvalid) {
                    closeLoading(loading);
                }
                return;
            }
            if (form.value.handleType === '4' || form.value.handleType === '7') {
                const accessoriesValid = accessoriesRef.value.validateAccessoriesList();
                if (!accessoriesValid) {
                    closeLoading(loading);
                    return;
                }
            }
            if (form.value.claimStatus && claimInfoRef.value) {
                try {
                    await claimInfoRef.value.validate();
                } catch (e) {
                    ElMessage.error('请检查仓库索赔信息填写是否正确');
                    closeLoading(loading);
                    return;
                }
            }
            if (getAzClaimStatus() && azClaimInfoRef.value) {
                try {
                    await azClaimInfoRef.value.validate();
                } catch (e) {
                    ElMessage.error('请检查A-Z仓库索赔信息填写是否正确');
                    closeLoading(loading);
                    return;
                }
            }
            const params = buildParams();
            request(params, form.value.attachments).then(res => {
                ElMessage.success('提交成功');
                onSuccess?.(res, params);
            }).finally(() => {
                if (closeLoadingAfterRequest) {
                    closeLoading(loading);
                }
            });
        });
    }

    return {submit};
}

/**
 * 新增页的表单暂存：离开页面时存 localStorage，被「关闭标签」时清空。
 * 其他页面没有这个行为，所以由新增页单独启用。
 *
 * 注意：add/index.vue 目前仍保留一份等价本地实现（saveFormData / restoreFormData /
 * removeFormData + shouldPersistFormData），未改用本函数；改动 add 页的暂存行为时
 * 两处要一起看，避免出现两套 storage key 语义。
 */
export function useRmaFormStorage({key, form, tabName}) {
    const emitter = inject('emitter', null);
    const shouldPersist = ref(true);

    const saveFormData = () => {
        storage.setItem(key, form.value);
    };

    const restoreFormData = () => {
        try {
            const savedData = storage.getItem(key);
            if (savedData) {
                Object.assign(form.value, savedData);
                // 恢复后立即清除，避免下次进入重复带出
                storage.removeItem(key);
            }
        } catch (error) {
            console.error('恢复表单数据失败:', error);
        }
    };

    const removeFormData = () => {
        storage.removeItem(key);
    };

    const handleBeforeRemoveTab = (name) => {
        if (name === tabName) {
            shouldPersist.value = false;
            removeFormData();
        }
    };

    onMounted(() => {
        emitter?.on('beforeRemoveTab', handleBeforeRemoveTab);
    });

    onBeforeUnmount(() => {
        emitter?.off('beforeRemoveTab', handleBeforeRemoveTab);
        if (shouldPersist.value) {
            saveFormData();
        }
    });

    return {removeFormData, saveFormData, restoreFormData};
}
