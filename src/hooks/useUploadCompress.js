// useUploadCompress.js
import Compressor from 'compressorjs';
import {ElMessage} from 'element-plus';

/**
 * 上传压缩 Hook（图片压缩 + 视频缩略图）
 */
export function useUploadCompress(options = {}) {
    const {
        maxImageSizeMB = 10,
        imageQuality = 0.7,
        maxVideoSizeMB = 30
    } = options;

    const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/gif',
        'video/mp4',
        'video/avi',
        'video/mov',
        'video/quicktime'
    ];

    /** 图片压缩 */
    const compressImage = (file) => {
        return new Promise((resolve, reject) => {
            new Compressor(file, {
                quality: imageQuality,
                maxWidth: 1920,
                maxHeight: 1920,
                convertSize: 1024 * 1024,
                success(result) {
                    // ⚠️ Blob → File，保留原文件名
                    const compressedFile = new File(
                        [result],
                        file.name,
                        {type: result.type}
                    );
                    resolve(compressedFile);
                },
                error(err) {
                    reject(err);
                }
            });
        });
    };

    const revokeObjectUrl = (url) => {
        if (typeof url === 'string' && url.startsWith('blob:')) {
            URL.revokeObjectURL(url);
        }
    };

    const replaceFileUrl = (file, url) => {
        if (file.url && file.url !== url) {
            revokeObjectUrl(file.url);
        }
        file.url = url;
    };

    /** 生成视频缩略图 */
    const generateVideoThumbnail = (file) => {
        return new Promise((resolve, reject) => {
            const video = document.createElement('video');
            const sourceUrl = URL.createObjectURL(file);
            let released = false;
            const releaseSourceUrl = () => {
                if (released) {
                    return;
                }
                released = true;
                URL.revokeObjectURL(sourceUrl);
                video.removeAttribute('src');
                video.load();
            };

            video.onloadeddata = () => {
                try {
                    const canvas = document.createElement('canvas');
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;

                    const ctx = canvas.getContext('2d');
                    if (!ctx) {
                        releaseSourceUrl();
                        reject(new Error('无法生成视频缩略图'));
                        return;
                    }

                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                    const thumbnail = canvas.toDataURL('image/png');
                    releaseSourceUrl();
                    resolve(thumbnail);
                } catch (error) {
                    releaseSourceUrl();
                    reject(error);
                }
            };

            video.onerror = () => {
                releaseSourceUrl();
                reject(new Error('无法读取视频'));
            };

            try {
                video.src = sourceUrl;
                video.crossOrigin = 'anonymous';
                video.muted = true;
                video.currentTime = 1;
            } catch (error) {
                releaseSourceUrl();
                reject(error);
            }
        });
    };

    /** el-upload on-change 统一处理 */
    const handleUploadChange = async (file) => {
        const raw = file.raw;

        if (!allowedTypes.includes(raw.type)) {
            ElMessage.error('只支持图片和视频文件');
            return false;
        }

        /** 图片处理 */
        if (raw.type.startsWith('image/')) {
            if (raw.size > maxImageSizeMB * 1024 * 1024) {
                ElMessage.error(`图片大小不能超过 ${maxImageSizeMB}MB`);
                return false;
            }

            try {
                const compressed = await compressImage(raw);
                file.raw = compressed;                 // 关键：替换 raw
                replaceFileUrl(file, URL.createObjectURL(compressed));
            } catch (e) {
                console.warn('图片压缩失败，使用原图');
                replaceFileUrl(file, URL.createObjectURL(raw));
            }
        }

        /** 视频处理 */
        if (raw.type.startsWith('video/')) {
            if (raw.size > maxVideoSizeMB * 1024 * 1024) {
                ElMessage.error(`视频大小不能超过 ${maxVideoSizeMB}MB，请压缩后上传`);
                return false;
            }

            try {
                const thumbnailUrl = await generateVideoThumbnail(raw);
                replaceFileUrl(file, thumbnailUrl);
                if (file.videoUrl) {
                    revokeObjectUrl(file.videoUrl);
                }
                file.videoUrl = URL.createObjectURL(raw);
            } catch (e) {
                replaceFileUrl(file, URL.createObjectURL(raw));
                if (file.videoUrl) {
                    revokeObjectUrl(file.videoUrl);
                    file.videoUrl = undefined;
                }
            }
        }

        return file;
    };

    /** 移除时释放 URL */
    const handleRemove = (file) => {
        if (file.url) revokeObjectUrl(file.url);
        if (file.videoUrl) revokeObjectUrl(file.videoUrl);
    };

    return {
        handleUploadChange,
        handleRemove
    };
}
