/** When your routing erp is too long, you can split it into small modules **/
export default [
    {
        path: 'shipment_handing/shipstep',
        name: 'shipstep',
        meta: {keepAlive: true},
        component: () => import("@/views/erp/ship/shipment_handing/shipstep/index.vue"),
    },
    {
        path: 'e/s/s/one',
        name: 'shipstep_new_one',
        component: () => import("@/views/erp/shipv2/shipment_add/shipstep/one_pick.vue"),
    },
    {
        path: 'e/s/s/two',
        name: 'shipstep_new_two',
        component: () => import("@/views/erp/shipv2/shipment_add/shipstep/two_box.vue"),
    },
    {
        path: 'e/s/s/placement',
        name: 'shipstep_new_placement',
        component: () => import("@/views/erp/shipv2/shipment_add/shipstep/placement_confirm.vue"),
    },
    {
        path: 'e/s/s/three',
        name: 'shipstep_new_three',
        component: () => import("@/views/erp/shipv2/shipment_add/shipstep/three_ship.vue"),
    },
    {
        path: 'e/s/s/end',
        name: 'shipstep_new_end',
        component: () => import("@/views/erp/shipv2/shipment_add/shipstep/four_end.vue"),
    },
    {
        path: 'shipment_handing/shipv2step',
        name: 'shipv2step',
        meta: {keepAlive: true},
        component: () => import("@/views/erp/shipv2/shipment_handing/shipstep/index_tab.vue"),
    },
    {
        path: 'shipment_handing/pehuo',
        name: 'pehuo',
        component: () => import("@/views/erp/ship/orderblank/index.vue"),
    },
    {
        path: "e/s/p",
        name: 'plan_submit',
        component: () => import("@/views/erp/ship/ship_plan/plan_submit/index.vue")
    },
    {
        path: "e/p/p/s",
        name: 'purchase_plan_submit',
        component: () => import("@/views/erp/purchase/plan_amz/plan_submit/index.vue")
    },
    {
        path: "purchase/plan/detail",
        name: 'purchase_plan_detail',
        component: () => import("@/views/erp/purchase/plan_amz/detail/index.vue")
    },
    {
        path: "purchase/plan/pi",
        name: 'purchase_plan_pi',
        component: () => import("@/views/erp/purchase/plan_amz/detail/pi.vue")
    },
    {
        path: "e/s/p/e",
        name: 'eu_split',
        component: () => import("@/views/erp/ship/ship_plan/plan_submit/eu_split.vue")
    },
    {
        path: 'e/s/a',
        name: 'shiptongbu',
        component: () => import("@/views/erp/ship/shipment_handing/list/components/async.vue"),
    },

    {
        path: "transportation/edit",
        name: 'transportation_edit',
        component: () => import("@/views/erp/ship/transportation/edit_transportation.vue"),
    },
    {
        path: "transportation/details",
        name: 'transportation_details',
        component: () => import("@/views/erp/ship/transportation/details_transportation.vue"),
    },
    {
        path: "erp/ship/quota",
        name: 'quota_details',
        component: () => import("@/views/erp/ship/quota/index.vue"),
    },
    {
        path: 'material/photoupload',
        name: 'photoupload',
        component: () => import("@/views/erp/baseinfo/material/photoupload/index.vue"),
    },
    {
        path: "localproduct/editinfo",
        name: 'edit',
        meta: {keepAlive: true},
        component: () => import("@/views/erp/baseinfo/material/editinfo/index.vue")
    },
    {
        path: "localproduct/addinfo",
        name: 'localproductadd',
        meta: {keepAlive: true},
        component: () => import("@/views/erp/baseinfo/material/editinfo/index.vue")
    },
    {
        path: "localproduct/copyinfo",
        name: 'copyproduct',
        meta: {keepAlive: true},
        component: () => import("@/views/erp/baseinfo/material/editinfo/index.vue")

    },
    {
        path: "logi/feecalc",
        name: 'logifeecalc',
        meta: {keepAlive: true},
        component: () => import("@/views/erp/warehouse/logis/fee_calc.vue")
    },
    {
        path: "material/details",
        name: 'details',
        component: () => import("@/views/erp/baseinfo/material/details/index.vue")
    },
    {
        path: "e/w/o",
        name: 'outbound_add',
        component: () => import("@/views/erp/warehouse/outbound/components/create.vue")
    },
    {
        path: "e/w/o/d",
        name: 'outbound_add_info',
        component: () => import("@/views/erp/warehouse/outbound/components/details.vue")
    },
    {
        path: "e/w/i",
        name: 'inbound_add',
        component: () => import("@/views/erp/warehouse/inbound/components/create.vue")
    },
    {
        path: "e/w/i/d",
        name: 'inbound_add_info',
        component: () => import("@/views/erp/warehouse/inbound/components/details.vue")
    },
    {
        path: "e/w/s",
        name: 'stocktake_add',
        component: () => import("@/views/erp/warehouse/stocktake/components/create.vue")
    },
    {
        path: "e/w/s/d",
        name: 'stocktake_details',
        component: () => import("@/views/erp/warehouse/stocktake/components/details.vue")
    },
    {
        path: "e/p/o",
        name: 'purchase_order_add',
        meta: {keepAlive: true},
        component: () => import("@/views/erp/purchase/orders/components/create.vue")
    },
    {
        path: "e/w/os/s",
        name: 'overseas_stock_add',
        component: () => import("@/views/erp/warehouse/overseas/stock/components/create.vue")
    },
    {
        path: "e/w/os/d",
        name: 'overseas_stock_details',
        component: () => import("@/views/erp/warehouse/overseas/stock/components/details.vue")
    },
    {
        path: "e/w/t",
        name: 'transfer_order',
        component: () => import("@/views/erp/warehouse/transfer/components/create.vue")
    },
    {
        path: "e/w/t/d",
        name: 'transfer_order_details',
        component: () => import("@/views/erp/warehouse/transfer/components/details.vue")
    },
    {
        path: "e/w/e/c",
        name: 'exchange_create',
        component: () => import("@/views/erp/warehouse/exchange/components/create.vue")
    },
    {
        path: "e/w/e/d",
        name: 'exchange_details',
        component: () => import("@/views/erp/warehouse/exchange/components/details.vue")
    },
    {
        path: "e/p/p/c",
        name: 'process_create',
        component: () => import("@/views/erp/purchase/process/components/create.vue")
    },
    {
        path: "e/p/p/d",
        name: 'process_details',
        component: () => import("@/views/erp/purchase/process/components/details.vue")
    },
    {
        path: "f/p/d",
        name: 'paymentRequest_details',
        component: () => import("@/views/erp/finance/paymentRequest/components/details.vue")
    },
    {
        path: "f/c/p/d",
        name: 'finance_contract_payment_detail',
        meta: {keepAlive: true},
        component: () => import("@/views/erp/finance/contractPayment/detail.vue")
    },
    {
        path: "finance/contractPayment",
        name: 'finance_contract_payment',
        meta: {keepAlive: true},
        component: () => import("@/views/erp/finance/contractPayment/index.vue")
    },
    {
        path: "finance/contractPayment/detail",
        name: 'finance_contract_payment_detail_alias',
        meta: {keepAlive: true},
        component: () => import("@/views/erp/finance/contractPayment/detail.vue")
    },

    {
        path: "e/f/s",
        name: 'alibaba_settlement',
        component: () => import("@/views/erp/finance/alibabaSettlement/index.vue")
    },
    {
        path: "e/p/c/c",
        name: 'purchase_change',
        component: () => import("@/views/erp/purchase/change/components/create.vue")
    },
    {
        path: "e/p/c/d",
        name: 'purchase_change_details',
        component: () => import("@/views/erp/purchase/change/components/details.vue")
    },
    {
        path: "s/p/d",
        name: 'system_package_details',
        component: () => import("@/views/sys/userCenter/components/buypackage.vue")
    },

    {
        path: "order/rule/splitWarehouse/edit",
        name: 'edit_split_warehouse_rule',
        // meta: {keepAlive: true},
        component: () => import("@/views/amazon/order/order_rule/components/edit_splitWarehouse.vue")
    },

    {
        path: "order/rule/auditOrder/edit",
        name: 'edit_audit_order_rule',
        // meta: {keepAlive: true},
        component: () => import("@/views/amazon/order/order_rule/components/edit_auditOrder.vue")
    },

    {
        path: "work/order/details",
        name: 'WorkOrderDetails',
        meta: {keepAlive: true},
        component: () => import("@/views/erp/work/order/details/index.vue")
    },
    {
        path: "work/order/editInfo",
        name: 'WorkOrderEdit',
        component: () => import("@/views/erp/work/order/edit/index.vue"),
        meta: {keepAlive: true},
    },
    {
        path: "work/order/add",
        name: 'WorkOrderAdd',
        component: () => import("@/views/erp/work/order/add/index.vue"),
        meta: {
            keepAlive: true, // 添加这个标记表示需要缓存
        }
    },
    {
        path: "work/order/copy",
        name: 'WorkOrderCopy',
        component: () => import("@/views/erp/work/order/copy/index.vue"),
        meta: {keepAlive: true},
    },
    {
        path: "work/order",
        name: 'WorkOrderList',
        component: () => import("@/views/erp/work/order/index.vue")
    },
    {
        path: 'report/excel/list',
        name: 'ReportExcelList',
        meta: { keepAlive: true },
        component: () => import('@/views/report/excel/list/index.vue'),
    },
    {
        path: 'report/excel/edit/:id?',
        name: 'ReportExcelEdit',
        component: () => import('@/views/report/excel/edit/index.vue'),
    },
    {
        path: 'report/excel/upload',
        name: 'ReportExcelUpload',
        component: () => import('@/views/report/excel/upload/index.vue'),
    },
    {
        path: 'report/excel/view/:id',
        name: 'ReportExcelView',
        component: () => import('@/views/report/excel/view/index.vue'),
    },
    {
        path: 'report/excel/design/:id',
        name: 'ReportExcelDesign',
        component: () => import('@/views/report/excel/design/index.vue'),
    },
    {
        path: 'report/excel/config/:id',
        name: 'ReportExcelConfig',
        component: () => import('@/views/report/excel/config/index.vue'),
    },
    {
        path: 'report/excel/history/:id',
        name: 'ReportExcelHistory',
        component: () => import('@/views/report/excel/history/index.vue'),
    },
    {
        path: 'report/excel/journal',
        name: 'ReportExcelJournal',
        component: () => import('@/views/report/excel/journal/index.vue'),
    },
    {
        path: 'report/excel/permission/:id',
        name: 'ReportExcelPermission',
        component: () => import('@/views/report/excel/permission/index.vue'),
    },
    {
        path: 'report/excel/template',
        name: 'ReportExcelTemplate',
        component: () => import('@/views/report/excel/template/index.vue'),
    },
    {
        path: "supply_price",
        name: 'PlatformSkuSupplyPrice',
        component: () => import("@/views/erp/supply_price/index.vue"),
        meta: {keepAlive: true},
    },
    {
        path: "amz_supply_source",
        name: 'AmzSupplySource',
        component: () => import("@/views/erp/amz_supply_source/index.vue"),
        meta: {keepAlive: true},
    },
]
