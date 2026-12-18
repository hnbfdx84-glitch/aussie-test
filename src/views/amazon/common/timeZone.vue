<template>
  <div class="time-display">
    <div class="current-time">
      <span class="time">{{ formattedDate }} {{ formattedTime }}</span>
      <span class="date"></span>
    </div>
    <div class="timezone-selector">
      <select id="timezone" v-model="selectedTimezone" @change="updateTime">
        <option v-for="tz in timezones" :key="tz.value" :value="tz.value">
          {{ tz.label }} ({{ tz.offset }})
        </option>
      </select>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onBeforeUnmount, computed } from 'vue';

export default {
  name: 'WorldClock',

  setup() {
    // 时区数据
    const timezones = [
      { label: '中国 (北京)', value: 'Asia/Shanghai', offset: 'UTC+8' },
      { label: '日本 (东京)', value: 'Asia/Tokyo', offset: 'UTC+9' },
      { label: '美国 (纽约)', value: 'America/New_York', offset: 'UTC-5' },
      { label: '美国 (洛杉矶)', value: 'America/Los_Angeles', offset: 'UTC-8' },
      { label: '英国 (伦敦)', value: 'Europe/London', offset: 'UTC+1' },
      { label: '法国 (巴黎)', value: 'Europe/Paris', offset: 'UTC+2' },
      { label: '德国 (柏林)', value: 'Europe/Berlin', offset: 'UTC+2' },
      { label: '罗马尼亚 (布加勒斯特)', value: 'Europe/Bucharest', offset: 'UTC+2' },
      { label: '澳大利亚 (悉尼)', value: 'Australia/Sydney', offset: 'UTC+10' },
      { label: '俄罗斯 (莫斯科)', value: 'Europe/Moscow', offset: 'UTC+3' },
      { label: 'UTC', value: 'UTC', offset: 'UTC±0' }
    ];

    const selectedTimezone = ref('Asia/Shanghai');
    const currentTime = ref(new Date());
    let timer = null;

    // 获取当前选中的位置信息
    const selectedLocation = computed(() => {
      const tz = timezones.find(t => t.value === selectedTimezone.value);
      return tz ? tz.label : '';
    });

    // 格式化时间
    const formattedTime = computed(() => {
      return currentTime.value.toLocaleTimeString('zh-CN', {
        timeZone: selectedTimezone.value,
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    });

    // 格式化日期
    const formattedDate = computed(() => {
      return currentTime.value.toLocaleDateString('zh-CN', {
        timeZone: selectedTimezone.value,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).replace(/\//g,'-');
    });

    // 更新时间
    const updateTime = () => {
      currentTime.value = new Date();
    };

    // 设置定时器，每秒更新时间
    onMounted(() => {
      timer = setInterval(updateTime, 1000);
    });

    // 清除定时器
    onBeforeUnmount(() => {
      if (timer) clearInterval(timer);
    });

    return {
      timezones,
      selectedTimezone,
      currentTime,
      selectedLocation,
      formattedTime,
      formattedDate,
      updateTime
    };
  }
};
</script>

<style scoped>
.time-display {
  font-family: Arial, sans-serif;
  max-width: 280px;
  margin: 0 auto;
  padding: 1px;
  border-radius: 4px;
  background-color: #f5f5f5;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

h2 {
  text-align: center;
  color: #333;
}

.current-time {
  text-align: center;
  margin: 2px 0;
}

.time {
  font-size: 1rem;
  font-weight: bold;
  color: #2c3e50;
}

.date {
  display: block;
  margin-top: 2px;
  font-size: 1.2rem;
  color: #666;
}

.timezone-selector {
  margin: 2px 0;
  text-align: center;
}

select {
  padding: 5px 5px;
  border-radius: 4px;
  border: 1px solid #ddd;
  background-color: white;
  font-size: 0.8rem;
  cursor: pointer;
}

.location-info {
  text-align: center;
  font-style: italic;
  color: #666;
  margin-top: 1px;
}
</style>