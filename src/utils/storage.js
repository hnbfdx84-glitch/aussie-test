/**
 * 安全访问localStorage的工具函数
 */
export const storage = {
    /**
     * 安全地设置localStorage项
     * @param {string} key - 存储键名
     * @param {any} value - 存储值
     * @returns {boolean} - 操作是否成功
     */
    setItem(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.warn('localStorage设置失败:', error);
            return false;
        }
    },

    /**
     * 安全地获取localStorage项
     * @param {string} key - 存储键名
     * @param {any} defaultValue - 默认值（如果获取失败）
     * @returns {any} - 获取的值或默认值
     */
    getItem(key, defaultValue = null) {
        try {
            const value = localStorage.getItem(key);
            return value ? JSON.parse(value) : defaultValue;
        } catch (error) {
            console.warn('localStorage获取失败:', error);
            return defaultValue;
        }
    },

    /**
     * 安全地删除localStorage项
     * @param {string} key - 存储键名
     * @returns {boolean} - 操作是否成功
     */
    removeItem(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.warn('localStorage删除失败:', error);
            return false;
        }
    },

    /**
     * 检查localStorage是否可用
     * @returns {boolean} - localStorage是否可用
     */
    isAvailable() {
        try {
            const testKey = '__storage_test__';
            localStorage.setItem(testKey, testKey);
            localStorage.removeItem(testKey);
            return true;
        } catch (error) {
            return false;
        }
    }
};