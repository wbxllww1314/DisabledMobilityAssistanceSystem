<template>
  <div class="home-container">
    <!-- 三个折线图表 -->
    <div class="charts-row">
      <div class="chart-card">
        <div class="chart-title">用户数量趋势</div>
        <div ref="userChartRef" class="chart-body"></div>
      </div>
      <div class="chart-card">
        <div class="chart-title">求助数量趋势</div>
        <div ref="helpChartRef" class="chart-body"></div>
      </div>
      <div class="chart-card">
        <div class="chart-title">在线志愿者人数趋势</div>
        <div ref="volChartRef" class="chart-body"></div>
      </div>
    </div>

    <!-- 系统公告 -->
    <div class="announcement-card">
      <div class="announcement-title">系统公告</div>
      <div class="announcement-content">
        {{ latestAnnouncement }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue';
import * as echarts from 'echarts';
import { getHomeStatistics } from '../api/helpRequest';

const userChartRef = ref(null);
const helpChartRef = ref(null);
const volChartRef = ref(null);
const latestAnnouncement = ref('');

let userChart = null;
let helpChart = null;
let volChart = null;

onMounted(async () => {
  // 获取统计数据
  const statsResult = await getHomeStatistics();
  if (statsResult.success) {
    latestAnnouncement.value = statsResult.data.latestAnnouncement || '暂无公告';
  }

  await nextTick();
  initCharts();
});

function initCharts() {
  // 模拟折线数据（实际可从后端API获取按日统计的数据）
  const dates = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  const userData = [120, 132, 101, 134, 190, 230, 210];
  const helpData = [10, 15, 8, 20, 25, 30, 18];
  const volData = [50, 60, 55, 70, 80, 90, 85];

  const commonOption = {
    grid: { top: 20, right: 20, bottom: 30, left: 40 },
    xAxis: { type: 'category', data: dates },
    yAxis: { type: 'value' },
    series: [{ data: [], type: 'line', smooth: true, areaStyle: { opacity: 0.3 } }]
  };

  userChart = echarts.init(userChartRef.value);
  userChart.setOption({ ...commonOption, series: [{ data: userData, type: 'line', smooth: true, areaStyle: { opacity: 0.3 } }] });

  helpChart = echarts.init(helpChartRef.value);
  helpChart.setOption({ ...commonOption, series: [{ data: helpData, type: 'line', smooth: true, areaStyle: { opacity: 0.3 } }] });

  volChart = echarts.init(volChartRef.value);
  volChart.setOption({ ...commonOption, series: [{ data: volData, type: 'line', smooth: true, areaStyle: { opacity: 0.3 } }] });
}
</script>

<style scoped>
.home-container {
  padding: 20px;
}
.charts-row {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}
.chart-card {
  flex: 1;
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
}
.chart-title {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 10px;
  color: #333;
  text-align: center;
}
.chart-body {
  width: 100%;
  height: 250px;
}
.announcement-card {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
}
.announcement-title {
  font-size: 16px;
  font-weight: bold;
  text-align: center;
  margin-bottom: 10px;
  color: #333;
}
.announcement-content {
  font-size: 14px;
  color: #666;
  text-align: center;
  white-space: pre-wrap;
}
</style>