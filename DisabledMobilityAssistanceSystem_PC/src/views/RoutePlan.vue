<template>
  <div class="route-plan">
    <div class="filter-row">
      <el-select v-model="selectedDisability" placeholder="残障类型" style="width: 200px">
        <el-option label="视力残障" value="visual" />
        <el-option label="听力残障" value="hearing" />
        <el-option label="肢体残障" value="physical" />
      </el-select>
      <el-button type="primary" @click="addWarningPoint" style="margin-left: 20px">添加预警点</el-button>
    </div>

    <div ref="mapContainer" class="map-container"></div>
    
    <!-- 添加预警点对话框 -->
    <el-dialog v-model="showWarningDialog" title="添加预警点" width="450px">
      <el-form :model="warningForm">
        <el-form-item label="提示语">
          <el-input v-model="warningForm.message" type="textarea" placeholder="如：前方施工，需向左绕道" />
        </el-form-item>
        <el-form-item label="预警半径（米）">
          <el-input-number v-model="warningForm.radius" :min="10" :max="200" />
        </el-form-item>
        <el-form-item label="适用类型">
          <el-select v-model="warningForm.disabilityType" placeholder="选择适用类型">
            <el-option label="所有类型" value="all" />
            <el-option label="视力残障" value="visual" />
            <el-option label="听力残障" value="hearing" />
            <el-option label="肢体残障" value="physical" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showWarningDialog = false">取消</el-button>
        <el-button type="primary" @click="saveWarningPoint">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import AMapLoader from '@amap/amap-jsapi-loader';
import { getWarningPoints, addWarningPoint } from '../api/warning'; // 预警点API

let map = null;
const selectedDisability = ref('visual');
const showWarningDialog = ref(false);
const warningForm = ref({
  latitude: 0,
  longitude: 0,
  radius: 50,
  message: '',
  disabilityType: 'all'
});
let circleEditor = null;

async function initMap() {
  const AMap = await AMapLoader.load({ key: 'YOUR_KEY', version: '2.0', plugins: ['AMap.CircleEditor'] });
  map = new AMap.Map(mapContainer.value, { zoom: 15, center: [104.07, 30.67] });
  // 加载已有预警点绘制圆形
}

function addWarningPoint() {
  showWarningDialog.value = true;
  // 启动绘图工具：监听地图点击获取经纬度，绘制圆圈
  map.on('click', (e) => {
    warningForm.value.longitude = e.lnglat.getLng();
    warningForm.value.latitude = e.lnglat.getLat();
    if (circleEditor) circleEditor.close();
    const circle = new AMap.Circle({
      center: e.lnglat,
      radius: warningForm.value.radius,
      strokeColor: '#F33',
      fillColor: '#F331',
    });
    map.add(circle);
    circleEditor = new AMap.CircleEditor(map, circle);
    circleEditor.open();
  });
}

async function saveWarningPoint() {
  // 保存到LeanCloud
  const result = await addWarningPoint(warningForm.value);
  if (result.success) {
    ElMessage.success('预警点已添加');
    showWarningDialog.value = false;
  }
}
</script>
<style scoped>
.route-plan { height: calc(100vh - 160px); display: flex; flex-direction: column; }
.filter-row { margin-bottom: 10px; display: flex; align-items: center; }
.map-container { flex: 1; }
</style>