import {dayjs} from "element-plus";

export function formatDay(timestamp) {
    if (!timestamp) return '';
    return format(timestamp, 'YYYY-MM-DD')
}

// 格式化日期
export function formatDate(timestamp) {
    if (!timestamp) return '';
    return format(timestamp)
}

export function format(timestamp, pattern = 'YYYY-MM-DD HH:mm:ss') {
    if (!timestamp) return '';
    return dayjs(timestamp).format(pattern)
}

export function diffDay(t1, t2) {
    return diff(t1, t2)
}

export function diffHours(t1, t2) {
    return diff(t1, t2, 'hour')
}

export function diffMinutes(t1, t2) {
    return diff(t1, t2, 'minute')
}

export function diffSeconds(t1, t2) {
    return diff(t1, t2, 'second')
}

export function diff(t1, t2, unit = 'day') {
    if (!t1 || !t2) return '';
    return dayjs(t2).diff(dayjs(t1), unit)
}
