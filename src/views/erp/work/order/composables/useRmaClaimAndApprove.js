import {nextTick} from 'vue';
import {ElMessage, ElMessageBox} from 'element-plus';
import {getNotRelatedList} from '@/api/amazon/order/claimRecord';
import {getAZNotRelatedList} from '@/api/amazon/order/azClaimRecord.js';
import {formatDay} from '@/utils/formatDates.js';
import {storage} from '@/utils/storage';

/**
 * RMA 工单的索赔与审批联动（四个可编辑入口共用）。
 *
 * 三块职责：
 * - normalizeAzClaimList：A-Z 索赔记录字段格式化（原地改）
 * - useRmaClaimLinkage：勾选索赔后查本订单未关联的记录，并回填子组件
 * - useRmaApprove：审批人/审批状态计算、A-Z 与安全问题的优先级联动、归属变更后的 A-Z 列显隐
 *
 * 接入页面：add / edit / copy / rma_dialog（details 只读，不接）。
 * 跨页差异全部用参数表达（variant / claimRequiresOrderId / appendClaim / appendAzClaim），
 * 不要在内部按页面路径分支。
 */

// 英国与欧盟国家列表：审批规则按这两组归一后再查 approveRules
const UK_COUNTRIES = ['UK', 'GB'];
const EU_COUNTRIES = ['AT', 'BE', 'BG', 'CY', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'FR', 'GR', 'HR', 'HU', 'IE', 'IT',
    'LT', 'LU', 'LV', 'MT', 'NL', 'PL', 'PT', 'RO', 'SE', 'SI', 'SK'];

/**
 * A-Z 索赔记录字段格式化（原地修改并返回）。
 * 详情页与四个表单入口用的是同一套字段，改动时请一起确认。
 */
export function normalizeAzClaimList(list = []) {
    list.forEach(a => {
        a.claimStatus = a.claimStatus + '';
        a.materialSkus = a.materialSku.split(',');
        a.orderDate = formatDay(a.orderDate);
        a.claimReceived = formatDay(a.claimReceived);
        a.grantedDate = formatDay(a.grantedDate);
        a.appealDeadline = formatDay(a.appealDeadline);
    });
    return list;
}

/**
 * 勾选索赔后，提示关联该订单号下未关联的索赔记录。
 *
 * 参数：
 * - form：页面 rmaForm（读 claimStatus）
 * - claimInfoRef / azClaimInfoRef：索赔子组件 ref，记录直接写进 ref.state；
 *   azClaimInfoRef 必须传：漏传时勾选 A-Z 并在明细里选到已批准记录，
 *   changeAZClaimStatus 会访问 undefined.state 报 TypeError
 * - getOrderId：当前订单号（弹窗取 rowData.orderId）
 * - getAzClaimStatus：A-Z 勾选状态的 getter（弹窗的 azClaimStatus 不在 form 上）
 * - claimRequiresOrderId：仓库索赔是否必须已填订单号；RMA 弹窗只看勾选状态
 * - appendClaim / appendAzClaim：命中记录是追加还是覆盖（编辑页追加，其余覆盖）
 *
 * 差异：
 * - 页面版（新增/编辑/复制）要求 orderId 非空；RMA 弹窗只看勾选状态、订单号取 rowData
 * - 编辑页追加到已有列表，新增/复制/弹窗是覆盖（复制页 A-Z 也是追加）
 */
export function useRmaClaimLinkage({
                                       form,
                                       claimInfoRef,
                                       azClaimInfoRef,
                                       getOrderId,
                                       getAzClaimStatus = () => false,
                                       claimRequiresOrderId = true,
                                       appendClaim = false,
                                       appendAzClaim = false,
                                   }) {
    function handleClaimStatusChange() {
        const orderId = getOrderId();
        const claimEnabled = claimRequiresOrderId
            ? (form.value.claimStatus && orderId !== null && orderId !== '')
            : form.value.claimStatus;
        if (!claimEnabled) {
            return;
        }
        getNotRelatedList(orderId).then(res => {
            if (!res.data || res.data.length === 0) {
                return;
            }
            ElMessageBox.confirm('当前订单号存在未关联的仓库索赔记录，是否关联', '提示', {
                confirmButtonText: '是',
                cancelButtonText: '否',
                type: 'warning',
            }).then(() => {
                nextTick(() => {
                    if (claimInfoRef.value) {
                        claimInfoRef.value.state.claimInfoList = appendClaim
                            ? [...claimInfoRef.value.state.claimInfoList, ...res.data]
                            : res.data;
                    } else {
                        console.warn('claimInfo组件未渲染，无法设置仓库索赔信息');
                    }
                });
            });
        });
    }

    function handleAZClaimStatusChange() {
        const orderId = getOrderId();
        if (!(getAzClaimStatus() && orderId)) {
            return;
        }
        getAZNotRelatedList(orderId).then(res => {
            if (!res.data || res.data.length === 0) {
                return;
            }
            ElMessageBox.confirm('当前订单号存在未关联的A-Z仓库索赔记录，是否关联', '提示', {
                confirmButtonText: '是',
                cancelButtonText: '否',
                type: 'warning',
            }).then(() => {
                nextTick(() => {
                    if (azClaimInfoRef.value) {
                        const list = normalizeAzClaimList(res.data);
                        azClaimInfoRef.value.initWithClaimInfoList(appendAzClaim
                            ? [...azClaimInfoRef.value.state.azClaimInfoList, ...list]
                            : list);
                    } else {
                        console.warn('azClaimInfo组件未渲染，无法设置A-Z仓库索赔信息');
                    }
                });
            });
        });
    }

    return {handleClaimStatusChange, handleAZClaimStatusChange};
}

/**
 * 审核规则联动。
 *
 * variant 对应三种既有实现（不要合并成一个分支）：
 * - 'add'：新增/复制页，逐条把结果写回 approveStatus，规则不存在时清零
 * - 'edit'：编辑页，只在命中时置 1，且 status==='2' 直接跳过；'3' 分支还与 rule.col 做或运算
 * - 'dialog'：RMA 弹窗，国家/订单金额取订单行（rowData），配件需要额外过滤空 accessoriesSku
 *
 * 参数：
 * - form：页面 rmaForm
 * - rmaFormRef：用于清校验提示
 * - accessoriesRef：配件表 ref（按配件来源统计待审核条数）
 * - orderInfoList：订单行，判断重发类是否达到金额阈值
 * - approveUserOptions / approveRules：审批人候选与按国家分组的规则
 * - azAccounts / azClaimVisible / azClaimStatus：归属(buyerId)变更后重算 A-Z 列是否显示并清掉勾选
 * - azClaimInfoRef：A-Z 索赔表 ref；changeAZClaimStatus 会写它的 state.azClaimInfoList
 * - resendOrderOptions：重发 SKU 选项，变更时并入新值
 * - accessoriesFilter：弹窗过滤掉未填 accessoriesSku 的空行
 * - getCountry / getOrderAmount：弹窗与页面取国家/金额的来源不同
 */
export function useRmaApprove({
                                  form,
                                  rmaFormRef,
                                  accessoriesRef,
                                  orderInfoList = null,
                                  approveUserOptions,
                                  approveRules,
                                  azAccounts = null,
                                  azClaimVisible = null,
                                  azClaimStatus = null,
                                  azClaimInfoRef = null,
                                  resendOrderOptions = null,
                                  accessoriesFilter = null,
                                  getCountry = null,
                                  getOrderAmount = () => 0,
                                  variant = 'add',
                              }) {
    function handleApproveStatusChange() {
        if (form.value.approveStatus === 1) {
            form.value.approveUserId = approveUserOptions.value.find(i => i.isDefault === '1')?.id || '';
        } else {
            form.value.approveUserId = '';
        }
    }

    function handleSafeProblemStatusChange() {
        if (form.value.isSafeProblem) {
            form.value.priority = '1';
            form.value.approveStatus = 1;
            handleApproveStatusChange();
            ElMessage.error('安规问题，需要等待组长审核');
        }
    }

    /** 勾选 A-Z 明细里的「已批准/已撤回」记录时，把工单优先级提到高（依赖页面已传入 azClaimInfoRef） */
    function changeAZClaimStatus(idx, status) {
        const claimStatus = ['1', '7']; //Granted、Withdrawn
        const handleTypes = ['1', '2', '5', '6']; //部分退款、退货退部分款、全额退款、退货退全款
        if (claimStatus.includes(status) && handleTypes.includes(form.value.handleType)) {
            form.value.priority = '1';
            azClaimInfoRef.value.state.azClaimInfoList[idx].priority = '高';
        }
    }

    function handleResendMaterialSkusChange() {
        resendOrderOptions.value = [...new Set([...form.value.resendMaterialSkus, ...resendOrderOptions.value])];
    }

    function handleBuyerIdChange() {
        if (form.value.buyerId) {
            azClaimVisible.value = azAccounts.value.indexOf(form.value.buyerId) !== -1;
            azClaimStatus.value = false;
        }
    }

    function getAccessoriesApproveCount(rule) {
        const rows = accessoriesRef.value.state.accessoriesList || [];
        return rows.filter(i => (accessoriesFilter ? accessoriesFilter(i) : true)
            && i.accessoriesSource === rule.value.toString()).length;
    }

    function handleApprove() {
        const userInfo = storage.getItem("defaultInfo");
        if (userInfo) {
            const approveUser = approveUserOptions.value.filter(i => i.id === userInfo.id);
            if (approveUser && approveUser.length > 0) {
                return;
            }
        }

        if (variant === 'edit') {
            //变成已完成状态无需审核
            if (form.value.status === '2') {
                return;
            }
        }

        let country = getCountry ? getCountry() : form.value.country;
        country = UK_COUNTRIES.includes(country) ? 'UK' : EU_COUNTRIES.includes(country) ? 'EU' : country;
        const rules = approveRules.value[country] || [];

        if (variant === 'edit') {
            if (rules.length === 0) {
                return;
            }
            const rule = rules.find(i => i.type === form.value.handleType);
            if (!rule) {
                return;
            }
            let approveStatus = 0;
            if (form.value.handleType === '4') {
                if (getAccessoriesApproveCount(rule) > 0) {
                    approveStatus = 1;
                }
            } else if ((form.value.handleType === '3' && orderInfoList.value.length > 0
                    && orderInfoList.value[0].orderAmount >= rule.value)
                || form.value[rule.col] >= rule.value) {
                approveStatus = 1;
            }
            if (approveStatus === 1) {
                ElMessage.error(rule.name + ", 需要等待组长审核");
                form.value.approveStatus = 1;
                handleApproveStatusChange();
            }
            rmaFormRef.value && rmaFormRef.value.clearValidate();
            return;
        }

        if (rules.length > 0) {
            const rule = rules.find(i => i.type === form.value.handleType);
            if (rule) {
                if (form.value.handleType === '4') {
                    form.value.approveStatus = getAccessoriesApproveCount(rule) > 0 ? 1 : 0;
                } else if (form.value.handleType === '3' && (!orderInfoList || orderInfoList.value.length > 0)) {
                    form.value.approveStatus = getOrderAmount() >= rule.value ? 1 : 0;
                } else {
                    form.value.approveStatus = form.value[rule.col] >= rule.value ? 1 : 0;
                }
                if (form.value.approveStatus === 1) {
                    ElMessage.error(rule.name + ", 需要等待组长审核");
                }
            } else {
                form.value.approveStatus = 0;
            }
        } else {
            form.value.approveStatus = 0;
        }

        if (form.value.approveStatus === 1) {
            handleApproveStatusChange();
        }
        rmaFormRef.value && rmaFormRef.value.clearValidate();
    }

    function editSaveApprove() {
        const userInfo = storage.getItem("defaultInfo");
        if (userInfo) {
            const approveUser = approveUserOptions.value.filter(i => i.id === userInfo.id);
            if (approveUser && approveUser.length > 0) {
                return 0;
            }
        }

        //变成已完成状态无需审核
        if (form.value.status === '2') {
            return 0;
        }

        let country = getCountry ? getCountry() : form.value.country;
        country = UK_COUNTRIES.includes(country) ? 'UK' : EU_COUNTRIES.includes(country) ? 'EU' : country;
        const rules = approveRules.value[country] || [];

        if (rules.length === 0) {
            return 0;
        }
        const rule = rules.find(i => i.type === form.value.handleType);
        if (!rule) {
            return 0;
        }
        let approveStatus = 0;
        if (form.value.handleType === '4') {
            if (getAccessoriesApproveCount(rule) > 0) {
                approveStatus = 1;
            }
        } else if ((form.value.handleType === '3' && orderInfoList.value.length > 0
                && orderInfoList.value[0].orderAmount >= rule.value)
            || form.value[rule.col] >= rule.value) {
            approveStatus = 1;
        }
        return approveStatus;
    }

    return {
        handleApprove,
        handleApproveStatusChange,
        handleSafeProblemStatusChange,
        changeAZClaimStatus,
        handleResendMaterialSkusChange,
        handleBuyerIdChange,
        editSaveApprove,
    };
}
