/**
 * 店铺表现 - 自定义列配置
 */
// 所有可用列定义（按分组）
export const columnGroups = [
    // {
    //     title: '基础信息',
    //     columns: [
    //         {prop: 'sellerName', label: '站点-账号', alwaysVisible: true},
    //         {prop: 'currencyCode', label: '币种', alwaysVisible: true}
    //     ]
    // },
    {
        title: '销售数据',
        columns: [
            {prop: 'salesCount', label: '销量'},
            {prop: 'salesAmount', label: '销售额'},
            {prop: 'claimsAmount', label: '索赔金额'},
            {prop: 'unitsRefunded', label: '退款量'},
            {prop: 'refundRate', label: '退款率'},
            {prop: 'returnsCount', label: '退货量'},
            {prop: 'returnRate', label: '退货率'}
        ]
    },
    {
        title: '流量数据',
        columns: [
            {prop: 'sessions', label: '买家访问次数'},
            {prop: 'pageViews', label: '页面浏览量'},
            {prop: 'conversionRate', label: '转化率'}
        ]
    },
    {
        title: '广告数据',
        columns: [
            {prop: 'adCvr', label: '广告CVR'},
            {prop: 'impressions', label: '曝光量'},
            {prop: 'clicks', label: '点击量'},
            {prop: 'ctr', label: 'CTR'},
            {prop: 'cpc', label: 'CPC'},
            {prop: 'adCost', label: '花费'},
            {prop: 'acos', label: 'ACOS'},
            {prop: 'acots', label: 'ACoTS'},
            {prop: 'asots', label: 'ASoTS'},
            {prop: 'adUnits', label: '广告销量'},
            {prop: 'adSales', label: '广告销售额'}
        ]
    }
]

// 默认显示的列（根据图片所示）
export const defaultColumns = [
    'sellerName',
    // 'currencyCode',
    'salesAmount',
    'salesCount',
    'adCost',
    'acos',
    'acots',
    'asots',
    'adUnits',
    'adSales'
]

/**
 * 获取所有可选列的prop列表（排除固定列）
 */
export function getAllOptionalColumnProps() {
    const props = []
    columnGroups.forEach(group => {
        group.columns.forEach(col => {
            if (!col.alwaysVisible) {
                props.push(col.prop)
            }
        })
    })
    return props
}

/**
 * 查找列定义
 * @param {string} prop - 列属性名
 * @returns {object|null} 列定义对象
 */
export function findColumnDefinition(prop) {
    for (const group of columnGroups) {
        const col = group.columns.find(c => c.prop === prop)
        if (col) return col
    }
    return null
}

/**
 * 检查列是否应该显示
 * @param {string} prop - 列属性名
 * @param {Array} selectedColumns - 已选中的列数组
 * @returns {boolean}
 */
export function isColumnVisible(prop, selectedColumns) {
    const columnDef = findColumnDefinition(prop)
    if (!columnDef) return false
    return columnDef.alwaysVisible || selectedColumns.includes(prop)
}
