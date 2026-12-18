import {ElMessage} from 'element-plus'

/**
 * 解析导出接口：同步为文件流；异步为 JSON（data.async=true）。
 * 自定义响应头可能读不到，故对较小 blob 做 JSON 嗅探。
 */
export function parseMaybeAsyncBlob(res) {
    const headers = (res && res.headers) || {}
    const mode = String(headers['x-download-mode'] || headers['X-Download-Mode'] || headers['flag'] || '').toLowerCase()
    const contentType = String(headers['content-type'] || headers['Content-Type'] || '')
    const blob = res && res.data instanceof Blob ? res.data : (res instanceof Blob ? res : null)

    const tryParseJson = (text) => {
        if (!text || typeof text !== 'string') return null
        const trimmed = text.trim()
        if (!trimmed.startsWith('{')) return null
        try {
            return JSON.parse(trimmed)
        } catch (e) {
            return null
        }
    }

    const readBlobText = (b) => new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = reject
        reader.readAsText(b)
    })

    return (async () => {
        const headerSaysAsync = mode === 'async' || contentType.indexOf('application/json') >= 0
        if (blob) {
            if (headerSaysAsync || blob.size < 4096 || (blob.type && blob.type.indexOf('json') >= 0)) {
                const text = await readBlobText(blob)
                const json = tryParseJson(text)
                if (json && json.data && json.data.async) {
                    return json
                }
                if (headerSaysAsync) {
                    return json
                }
            }
            return null
        }
        if (headerSaysAsync && res && res.data) {
            if (typeof res.data === 'string') {
                return tryParseJson(res.data)
            }
            if (res.data.async || (res.data.data && res.data.data.async)) {
                return res.data.async ? res : res.data
            }
        }
        return null
    })()
}

export function resolveExportBlob(res) {
    return res && res.data instanceof Blob ? res.data : res
}

/** 下载中心抽屉监听此事件：刷新角标并按需开启 30s 轮询 */
export const DOWNLOAD_CENTER_WAKE_EVENT = 'download-center:wake'

/** 提交异步任务后唤醒下载中心（角标 + 有任务时轮询） */
export function wakeDownloadCenter() {
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(DOWNLOAD_CENTER_WAKE_EVENT))
    }
}

export function notifyAsyncSubmitted() {
    ElMessage.success('任务已提交下载中心，可在右上角下载中心查看')
    wakeDownloadCenter()
}

export function isAsyncSubmitResult(json) {
    if (!json) return false
    if (json.data && (json.data.async === true || json.data.taskId)) return true
    if (json.async === true && json.taskId) return true
    return false
}

/** 导出接口可能返回非 2xx，仍尝试从错误 blob 中识别异步成功 */
export async function handleExportError(err) {
    const data = err && err.response && err.response.data
    if (data instanceof Blob) {
        try {
            const text = await data.text()
            const json = JSON.parse(text)
            if (isAsyncSubmitResult(json)) {
                notifyAsyncSubmitted()
                return true
            }
            if (json && json.msg) {
                ElMessage.error(json.msg)
                return true
            }
        } catch (e) {
            // ignore
        }
    } else if (data && isAsyncSubmitResult(data)) {
        notifyAsyncSubmitted()
        return true
    } else if (data && data.msg) {
        ElMessage.error(data.msg)
        return true
    }
    return false
}

/**
 * 统一处理 blob 导出：异步则 toast；同步则回调下载。
 * @returns {Promise<'async'|'sync'|'error'>}
 */
export async function handleMaybeAsyncExport(exportPromise, onSyncDownload) {
    try {
        const res = await exportPromise
        try {
            const json = await parseMaybeAsyncBlob(res)
            if (isAsyncSubmitResult(json)) {
                notifyAsyncSubmitted()
                return 'async'
            }
        } catch (e) {
            // fall through
        }
        onSyncDownload(resolveExportBlob(res))
        return 'sync'
    } catch (err) {
        const handled = await handleExportError(err)
        if (!handled) {
            ElMessage.error('导出失败')
        }
        return 'error'
    }
}
