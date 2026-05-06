<template>
  <div class="facility-container">
    <div ref="mapContainer" class="map-container"></div>
    <div class="map-controls">
      <el-button type="danger" @click="deleteSelectedFacility" :disabled="!selectedFacility">删除</el-button>
      <el-button type="primary" @click="startAddMode">新增</el-button>
      <el-button type="warning" @click="startEditMode" :disabled="!selectedFacility">编辑</el-button>
    </div>
    <el-dialog v-model="addDialogVisible" title="添加/编辑无障碍设施" width="400px">
      <el-form :model="facilityForm">
        <el-form-item label="名称">
          <el-input v-model="facilityForm.name" />
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="facilityForm.type">
            <el-option label="电梯" value="elevator" />
            <el-option label="坡道" value="ramp" />
            <el-option label="盲道" value="blindRoad" />
            <el-option label="无障碍厕所" value="accessibleToilet" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="facilityForm.description" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveFacility">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import AMapLoader from '@amap/amap-jsapi-loader';
import { getFacilityList, createFacility, updateFacility, deleteFacility } from '../api/facility';
import { getWarningPoints, addWarningPoint, updateWarningPoint, deleteWarningPoint } from '../api/warning';

let map = null;
let AMap = null;
let markers = []; // 设施标记
let warningCircles = []; // 预警圆
const mapContainer = ref(null);
const selectedFacility = ref(null);
const addDialogVisible = ref(false);
const facilityForm = ref({
  name: '',
  type: 'ramp',
  description: '',
  lat: 0,
  lng: 0
});
let isAddMode = false;

onMounted(async () => {
  await initMap();
  await loadFacilities();
  await loadWarningPoints();
});

onBeforeUnmount(() => {
  if (map) map.destroy();
});

async function initMap() {
  AMap = await AMapLoader.load({
    key: 'YOUR_AMAP_KEY',
    version: '2.0',
    plugins: ['AMap.Marker', 'AMap.Circle', 'AMap.CircleEditor', 'AMap.Polygon']
  });
  map = new AMap.Map(mapContainer.value, {
    zoom: 14,
    center: [104.07, 30.67]
  });

  // 地图点击事件（新增模式）
  map.on('click', (e) => {
    if (isAddMode) {
      facilityForm.value.lng = e.lnglat.getLng();
      facilityForm.value.lat = e.lnglat.getLat();
      addDialogVisible.value = true;
      isAddMode = false; // 自动取消新增模式
    }
  });
}

async function loadFacilities() {
  const result = await getFacilityList();
  if (!result.success) return;
  clearMarkers();
  result.data.list.forEach(f => {
    const marker = new AMap.Marker({
      position: [f.longitude, f.latitude],
      title: f.name,
      icon: '//a.amap.com/jsapi_demos/static/demo-center/icons/poi-marker-default.png',
      offset: new AMap.Pixel(-13, -30)
    });
    marker.setExtData(f);
    marker.on('click', () => selectFacility(f, marker));
    map.add(marker);
    markers.push(marker);
  });
}

async function loadWarningPoints() {
  const result = await getWarningPoints();
  if (!result.success) return;
  clearWarningCircles();
  result.data.list.forEach(point => {
    const circle = new AMap.Circle({
      center: [point.longitude, point.latitude],
      radius: point.radius,
      strokeColor: '#FF6600',
      strokeWeight: 2,
      fillColor: '#FF6600',
      fillOpacity: 0.2
    });
    circle.setExtData(point);
    circle.on('click', () => {
      // 编辑预警点
      const editor = new AMap.CircleEditor(map, circle);
      editor.open();
    });
    map.add(circle);
    warningCircles.push(circle);
  });
}

function selectFacility(facility, marker) {
  selectedFacility.value = { facility, marker };
  // 高亮标记
  markers.forEach(m => m.setIcon('//a.amap.com/jsapi_demos/static/demo-center/icons/poi-marker-default.png'));
  marker.setIcon('//a.amap.com/jsapi_demos/static/demo-center/icons/poi-marker-red.png');
}

function startAddMode() {
  isAddMode = true;
  selectedFacility.value = null;
  ElMessage.info('请在地图上点击位置添加设施');
}

function startEditMode() {
  if (selectedFacility.value) {
    const f = selectedFacility.value.facility;
    facilityForm.value = {
      name: f.name,
      type: f.type,
      description: f.description,
      lat: f.latitude,
      lng: f.longitude
    };
    addDialogVisible.value = true;
  }
}

async function saveFacility() {
  const { name, type, description, lat, lng } = facilityForm.value;
  if (!name || !lat || !lng) {
    ElMessage.warning('请填写完整信息');
    return;
  }
  const data = {
    name,
    type,
    description,
    latitude: lat,
    longitude: lng
  };
  try {
    if (selectedFacility.value && selectedFacility.value.facility.id) {
      // 更新
      await updateFacility(selectedFacility.value.facility.id, data);
      ElMessage.success('更新成功');
    } else {
      // 新增
      await createFacility(data);
      ElMessage.success('添加成功');
    }
    addDialogVisible.value = false;
    clearMarkers();
    await loadFacilities();
    selectedFacility.value = null;
  } catch (error) {
    ElMessage.error('保存失败');
  }
}

async function deleteSelectedFacility() {
  if (!selectedFacility.value) return;
  await ElMessageBox.confirm('确定删除该设施？', '警告', { type: 'warning' });
  await deleteFacility(selectedFacility.value.facility.id);
  ElMessage.success('已删除');
  selectedFacility.value = null;
  await loadFacilities();
}

function clearMarkers() {
  markers.forEach(m => map.remove(m));
  markers = [];
}
function clearWarningCircles() {
  warningCircles.forEach(c => map.remove(c));
  warningCircles = [];
}
</script>

<style scoped>
.facility-container { position: relative; height: calc(100vh - 160px); }
.map-container { width: 100%; height: 100%; }
.map-controls { position: absolute; bottom: 30px; right: 30px; z-index: 1000; background: rgba(255,255,255,0.9); padding: 10px; border-radius: 8px; display: flex; gap: 10px; }
</style>