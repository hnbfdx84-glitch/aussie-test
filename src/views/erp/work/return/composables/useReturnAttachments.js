import {h} from "vue";
import {ElMessageBox} from "element-plus";
import {useUploadCompress} from "@/hooks/useUploadCompress";

/**
 * 将 pictureIds（字符串或数组）规整为去空白的 ID 数组。
 */
export function normalizePictureIdList(value) {
    const values = Array.isArray(value) ? value : String(value ?? '').split(',');
    return values
        .flatMap(item => String(item ?? '').split(','))
        .map(item => item.trim())
        .filter(Boolean);
}

/** 支持的视频附件扩展名（用于区分历史附件的展示方式） */
const historicalVideoExtensions = new Set(['mp4', 'avi', 'mov', 'quicktime']);

/**
 * 退件记录附件上传与历史附件展示逻辑。
 *
 * 待上传附件保存在行数据的 pictureFiles 中，与 el-upload 内部列表共享
 * 同一批文件对象；useUploadCompress 校验/压缩成功时也是原地更新同一个
 * file 对象（替换 raw 与预览地址），因此全部用对象引用即可判断某个文件
 * 是否仍处于待上传状态，无需额外的 uid / 令牌簿记。
 */
export function useReturnAttachments({getRows}) {
    const {handleUploadChange, handleRemove} = useUploadCompress({imageQuality: 0.75});

    /** 判断历史附件 URL 是否为视频（按扩展名判断） */
    function isHistoricalVideoUrl(url) {
        const path = String(url ?? '').split(/[?#]/, 1)[0].toLowerCase();
        const extension = path.slice(path.lastIndexOf('.') + 1);
        return historicalVideoExtensions.has(extension);
    }

    /** 历史附件中的图片 URL 列表（供 el-image 组合预览，视频单独弹窗播放） */
    function historicalImageUrls(item) {
        return (Array.isArray(item?.pictureUrls) ? item.pictureUrls : [])
            .filter(url => url && !isHistoricalVideoUrl(url));
    }

    /** 计算第 pictureIndex 个历史附件在图片预览列表中的起始下标 */
    function getHistoricalImageIndex(item, pictureIndex) {
        return (Array.isArray(item?.pictureUrls) ? item.pictureUrls : [])
            .slice(0, pictureIndex)
            .filter(url => url && !isHistoricalVideoUrl(url))
            .length;
    }

    /** 弹窗预览历史视频附件 */
    function previewHistoricalPicture(url) {
        if (!url) {
            return;
        }
        ElMessageBox({
            title: '视频预览',
            message: h('div', {style: 'text-align:center;'}, [
                h('video', {src: url, controls: true, style: 'max-width:100%;max-height:400px;'}),
            ]),
            showCancelButton: false,
            confirmButtonText: '关闭',
        });
    }

    /**
     * 还允许上传的附件数：单条记录附件上限 10，减去已保留的历史附件数。
     * pictureIds 与 pictureUrls 正常情况一一对应，取较大者更保守。
     */
    function getPictureUploadLimit(item) {
        const idsCount = normalizePictureIdList(item?.pictureIds).length;
        const urlsCount = Array.isArray(item?.pictureUrls) ? item.pictureUrls.length : 0;
        return Math.max(0, 10 - Math.max(idsCount, urlsCount));
    }

    /**
     * 新增待上传附件：先入列表再异步校验/压缩。
     * 压缩期间文件可能被删除、或所在行被重置/删除，await 返回后按引用
     * 检查文件是否仍在待上传列表中，不在则只释放预览资源、不写回。
     *
     * 注意：el-upload 的 :file-list 是双向绑定，on-change 触发时 el-upload
     * 内部列表已包含新文件。此处只能原地 push（不可重新赋值），否则
     * el-upload 的 watcher 检测到新数组引用后会再次同步内部列表，导致重复。
     */
    async function handlePictureChange(item, file, _fileList) {
        if (!item || !file?.raw) {
            return;
        }
        // 仅原地追加，不重新赋值（避免 el-upload 双向绑定导致列表重复）
        if (!item.pictureFiles.includes(file)) {
            item.pictureFiles.push(file);
        }

        let result = null;
        try {
            // 成功时返回同一个 file 对象（raw 已替换为压缩结果），校验失败返回 false
            result = await handleUploadChange(file);
        } catch (error) {
            console.warn('附件处理失败', error);
        }

        // 异步期间文件已被删除或所在行已被重置：仅释放预览资源
        if (!getRows().includes(item) || !item.pictureFiles.includes(file)) {
            handleRemove(file);
            return;
        }
        // 类型/大小校验未通过：原地移出待上传列表并释放资源
        if (!result) {
            handleRemove(file);
            const removeIndex = item.pictureFiles.indexOf(file);
            if (removeIndex !== -1) {
                item.pictureFiles.splice(removeIndex, 1);
            }
        }
        // 校验通过时 handleUploadChange 已原地更新 file，行内列表自动生效
    }

    /** 删除一个待上传附件并释放其预览地址 */
    function handlePictureRemove(item, file) {
        if (!item) {
            return;
        }
        handleRemove(file);
        // 原地删除，不重新赋值（避免 el-upload 双向绑定问题）
        const idx = item.pictureFiles.indexOf(file);
        if (idx !== -1) {
            item.pictureFiles.splice(idx, 1);
        }
    }

    /** 释放一组行的待上传附件资源（删除行、重置表单或切换订单时调用） */
    function releasePictureFiles(items) {
        for (const item of Array.isArray(items) ? items : []) {
            const files = Array.isArray(item.pictureFiles) ? item.pictureFiles : [];
            for (const file of files) {
                handleRemove(file);
            }
            // 原地清空，不重新赋值（保持与 el-upload 的引用一致性）
            files.splice(0, files.length);
        }
    }

    /** 删除一条历史附件：同步移除 pictureIds 与 pictureUrls 中的对应项 */
    function removeHistoricalPicture(item, index) {
        if (!item || !Array.isArray(item.pictureUrls)) {
            return;
        }
        const pictureIds = normalizePictureIdList(item.pictureIds);
        if (index < pictureIds.length) {
            pictureIds.splice(index, 1);
            item.pictureIds = pictureIds.join(',');
        }
        if (index < item.pictureUrls.length) {
            item.pictureUrls.splice(index, 1);
        }
    }

    /** 弹窗预览待上传附件（图片或视频） */
    function previewPicture(file) {
        const raw = file?.raw;
        const type = raw?.type || file?.type || '';
        const url = file?.url;
        if (!url) {
            return;
        }
        if (type.startsWith('video/')) {
            ElMessageBox({
                title: '视频预览',
                message: h('div', {style: 'text-align:center;'}, [
                    h('video', {src: file.videoUrl || url, controls: true, style: 'max-width:100%;max-height:400px;'}),
                ]),
                showCancelButton: false,
                confirmButtonText: '关闭',
            });
            return;
        }
        ElMessageBox({
            title: '图片预览',
            message: h('div', {style: 'text-align:center;'}, [
                h('img', {src: url, style: 'max-width:100%;max-height:400px;object-fit:contain;'}),
            ]),
            showCancelButton: false,
            confirmButtonText: '关闭',
        });
    }

    return {
        handlePictureChange,
        handlePictureRemove,
        releasePictureFiles,
        removeHistoricalPicture,
        previewPicture,
        previewHistoricalPicture,
        historicalImageUrls,
        getHistoricalImageIndex,
        isHistoricalVideoUrl,
        getPictureUploadLimit,
    };
}
