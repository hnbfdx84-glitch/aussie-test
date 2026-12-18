import {defineStore} from "pinia";
import {ref,shallowRef} from "vue";
import moment from 'moment';

// 消息回调函数集合，各模块可以注册自己的回调
const messageCallbacks = new Set();


export const useWebSocketStore = defineStore("websocket",()=>{

    const ws = shallowRef(null); // websocket 实例
    const isConnected = ref(false);  // 是否连接
    const heartbeatTimer = ref(null); // 心跳定时器
    const heartbeatTimeoutTimer = ref(null); // 心跳超时定时器
    const reconnectCount = ref(0); // 重连次数
    const isHeartbeatStopped = ref(false); // 心跳是否停止标记
    const reconnectTimer = ref(null); // 重连定时器

    // 配置参数
    const HEARTBEAT_INTERVAL = 60000; // 心跳间隔 60 秒
    const MAX_RECONNECT_COUNT = 10; // 最大重连次数
    const RECONNECT_DELAY = 5000; // 重连延迟 5 秒
    const HEARTBEAT_TIMEOUT = 30000; // 心跳超时时间 30 秒


    const connect = () => {
        // 检查是否已连接 ws.value?.readyState === WebSocket.OPEN ||
        if (ws.value?.readyState === WebSocket.OPEN){
            console.log('✅ WebSocket 已连接，无需重复连接');
            return;
        }

        // 获取 token
        let token = localStorage.getItem("x-id") ? localStorage.getItem("x-id") : null;
        if (!token) {
            console.error('❌ 无法获取 token，WebSocket 连接失败');
            return;
        }
        let uid =crypto.randomUUID().replace(/-/g, '')
        const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
        const url = `${protocol}://localhost:8099/ws/chat/${token}`; // 拼接路径
        // const url = `https://erp.aussieunion.com/ws/chat/${token}`; // 拼接路径


        ws.value = new WebSocket(url);

        // 添加连接中状态
        ws.value.onconnecting = () => {
            console.log('⏳ WebSocket 正在连接...');
        };

        ws.value.onopen = (e)=>{
            console.log(`✅ WebSocket 连接成功`);
            isConnected.value = true;
            // 连接成功后重置重连次数和心跳状态
            reconnectCount.value = 0;
            isHeartbeatStopped.value = false;
            
            // ⭐ 关键修复：清除所有重连定时器，避免重复连接
            if (reconnectTimer.value) {
                clearTimeout(reconnectTimer.value);
                reconnectTimer.value = null;
                console.log('[连接] 清除重连定时器');
            }
            
            //链接成功，加入全局缓存
            // 延迟 1 秒再启动心跳，给服务器准备时间
            setTimeout(() => {
                console.log('🚀 启动心跳机制');
                startHeartbeat();
            }, 1000);
        }

        ws.value.onmessage = (e)=>{
            try {
                const data = JSON.parse(e.data);
                // 如果是心跳响应，不通知业务层
                if (data.msgType === 'pong') {
                    console.log(`[心跳] 响应 pong 时间 ：${data.opTime}`);
                    // ⭐ 收到 pong，清除超时定时器并重置状态
                    stopHeartbeatTimeout();
                    isHeartbeatStopped.value = false;
                    return;
                }
                // 通知所有注册的回调函数
                messageCallbacks.forEach(callback => callback(data));
            } catch (error) {
                console.error('WebSocket 消息解析失败:', error)
            }
        }

        ws.value.onclose = (e)=>{
            console.log('关闭代码:', e.code, '原因:', e.reason, '是否清洁:', e.wasClean);
            isConnected.value = false;
            
            // ⭐ 清除可能存在的重连定时器，避免堆积
            if (reconnectTimer.value) {
                clearTimeout(reconnectTimer.value);
                reconnectTimer.value = null;
            }
            
            // 停止心跳（但不清除重连定时器）
            stopHeartbeatForClose();
            // 连接关闭后立即尝试重连
            attemptReconnect();
        }

        ws.value.onerror = (e)=>{
            console.error('❌ WebSocket 发生错误:', e);
            isConnected.value = false;
            
            // ⭐ 清除可能存在的重连定时器，避免堆积
            if (reconnectTimer.value) {
                clearTimeout(reconnectTimer.value);
                reconnectTimer.value = null;
            }
            
            // 错误时停止心跳并尝试重连
            stopHeartbeatForError();
            attemptReconnect();
        }

    }

    /**
     * 启动心跳机制
     */
    const startHeartbeat = () => {
        console.log('[心跳] 开始启动心跳机制');

        // 先清除之前的所有定时器
        if (heartbeatTimer.value) {
            clearInterval(heartbeatTimer.value);
            heartbeatTimer.value = null;
            console.log('[心跳] 清除旧的心跳定时器');
        }
        stopHeartbeatTimeout(); // 清除超时定时器
        console.log('[心跳] 清除超时定时器');
        // 重置心跳状态
        isHeartbeatStopped.value = false;
        console.log('[心跳] 重置心跳状态');
        // 立即发送一次心跳
        console.log('[心跳] 立即发送第一次心跳');
        sendPing();
        // 设置定时发送心跳
        heartbeatTimer.value = setInterval(() => {
            if (ws.value && ws.value.readyState === WebSocket.OPEN) {
                sendPing();
            } else {
                console.warn('[心跳] WebSocket 未连接，停止心跳');
                stopHeartbeat();
            }
        }, HEARTBEAT_INTERVAL);

        console.log('[心跳] 心跳机制启动完成，间隔:', HEARTBEAT_INTERVAL, 'ms');
    };
    /**
     * 停止心跳超时定时器
     */
    const stopHeartbeatTimeout = () => {
        if (heartbeatTimeoutTimer.value) {
            clearTimeout(heartbeatTimeoutTimer.value);
            heartbeatTimeoutTimer.value = null;
        }
    };

    /**
     * 发送心跳消息
     */
    const sendPing = () => {
        if (ws.value && ws.value.readyState === WebSocket.OPEN) {
            const pingData = {
                msgType: 'ping',
                opTime: moment().format('YYYY-MM-DD HH:mm:ss')
            };
            ws.value.send(JSON.stringify(pingData));
            console.log(`[心跳] 发送 ping 时间 : ${pingData.opTime}`);
            // 清除之前的超时定时器，避免堆积
            stopHeartbeatTimeout();
            // 设置超时检测，如果超过指定时间未收到 pong，则认为连接失效
            // console.log('[心跳] 启动超时检测，超时时间:', HEARTBEAT_TIMEOUT, 'ms');
            heartbeatTimeoutTimer.value = setTimeout(() => {
                console.log('[心跳] 超时检测触发');
                if (!isHeartbeatStopped.value && ws.value?.readyState === WebSocket.OPEN) {
                    // 如果还在连接状态但没有收到响应，标记为心跳停止
                    console.warn('[心跳] ⚠️ 心跳超时，准备重连...');
                    isHeartbeatStopped.value = true;
                    
                    // ⭐ 关键修复：触发重连前先停止心跳，避免继续发送ping导致重复重连
                    stopHeartbeat();
                    
                    attemptReconnect();
                } else {
                    console.log('[心跳] 连接已断开或已标记停止，跳过重连');
                }
            }, HEARTBEAT_TIMEOUT);
        } else {
            console.warn('[心跳] WebSocket 未连接，无法发送心跳');
        }
    };

    /**
     * 停止心跳机制（通用版本，清除所有定时器）
     */
    const stopHeartbeat = () => {
        if (heartbeatTimer.value) {
            clearInterval(heartbeatTimer.value);
            heartbeatTimer.value = null;
        }
        // 同时清除超时定时器和重连定时器
        stopHeartbeatTimeout();
        // 清除重连定时器，避免在停止心跳后仍然触发重连
        if (reconnectTimer.value) {
            clearTimeout(reconnectTimer.value);
            reconnectTimer.value = null;
        }
    };

    /**
     * 停止心跳（用于连接关闭场景，保留重连定时器）
     */
    const stopHeartbeatForClose = () => {
        if (heartbeatTimer.value) {
            clearInterval(heartbeatTimer.value);
            heartbeatTimer.value = null;
        }
        stopHeartbeatTimeout();
        // 不清除重连定时器，因为需要它来执行重连
    };

    /**
     * 停止心跳（用于错误场景，保留重连定时器）
     */
    const stopHeartbeatForError = () => {
        if (heartbeatTimer.value) {
            clearInterval(heartbeatTimer.value);
            heartbeatTimer.value = null;
        }
        stopHeartbeatTimeout();
        // 不清除重连定时器，因为需要它来执行重连
    };

    /**
     * 尝试重连（仅在心跳检测失败时调用）
     */
    const attemptReconnect = () => {
        //重连先删除全局链接标识缓存
        // 检查是否超过最大重连次数
        if (reconnectCount.value >= MAX_RECONNECT_COUNT) {
            console.error(`重连次数已达上限 (${MAX_RECONNECT_COUNT}次)，请检查网络连接`);
            reconnectCount.value = 0;
            isHeartbeatStopped.value = false;
            // 清除重连定时器
            if (reconnectTimer.value) {
                clearTimeout(reconnectTimer.value);
                reconnectTimer.value = null;
            }
            return;
        }

        reconnectCount.value++;
        console.log(`第${reconnectCount.value}次重连...`);

        // 清除之前的重连定时器，避免重复
        if (reconnectTimer.value) {
            clearTimeout(reconnectTimer.value);
        }

        // 延迟后发起重连
        reconnectTimer.value = setTimeout(() => {
            connect();
        }, RECONNECT_DELAY);
    };

    /**
     * 注册消息回调函数
     * @param {Function} callback - 接收消息的回调函数
     * @returns {Function} - 取消订阅的函数
     */
    const onMessage = (callback) => {
        messageCallbacks.add(callback);
        // 返回取消订阅函数
        return () => {
            messageCallbacks.delete(callback);
        };
    };

    const disconnect = ()=>{
        // 清除心跳定时器
        if (heartbeatTimer.value) {
            clearInterval(heartbeatTimer.value);
            heartbeatTimer.value = null;
        }
        // 清除心跳超时定时器
        stopHeartbeatTimeout();
        // 清除重连定时器
        if (reconnectTimer.value) {
            clearTimeout(reconnectTimer.value);
            reconnectTimer.value = null;
        }


        if (ws.value){
            ws.value.close();
            ws.value = null;
            isConnected.value = false;
            //关闭，清除全局链接标识缓存
            localStorage.removeItem("CONNECTED_GLOBAL")
        }

    }

    // 清理函数，用于组件卸载时调用
    const cleanup = ()=>{
        disconnect();
        messageCallbacks.clear();
    }



    const sendMsg = (data)=>{
        if (ws.value?.readyState === WebSocket.OPEN){
            ws.value.send(JSON.stringify(data))
        }
    }

    return {
        isConnected,
        connect,
        disconnect,
        cleanup,
        onMessage,
        sendMsg,
        reconnectCount // 暴露重连次数供外部监控
    }

})


