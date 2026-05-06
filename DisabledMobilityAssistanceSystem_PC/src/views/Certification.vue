<template>
  <div>
    <el-tabs v-model="activeTab" @tab-click="handleTabClick">
      <el-tab-pane label="残障认证审核" name="disabled"></el-tab-pane>
      <el-tab-pane label="志愿者认证审核" name="volunteer"></el-tab-pane>
    </el-tabs>

    <!-- 列表 -->
    <el-table :data="certList" border v-loading="loading" @row-click="viewDetail">
      <el-table-column prop="username" label="用户名" />
      <el-table-column prop="realName" label="真实姓名" />
      <el-table-column prop="idCard" label="身份证号" />
      <el-table-column v-if="activeTab==='disabled'" label="残障类型" min-width="100">
        <template #default="{ row }">{{ getDisabilityLabel(row.disabilityType) }}</template>
      </el-table-column>
    </el-table>

    <!-- 详情抽屉 -->
    <el-drawer v-model="detailDrawer" title="认证详情" size="500px">
      <div class="detail-form">
        <div class="field"><span>用户名：</span>{{ selectedRecord?.username }}</div>
        <div class="field"><span>真实姓名：</span>{{ selectedRecord?.realName }}</div>
        <div class="field"><span>身份证号：</span>{{ selectedRecord?.idCard }}</div>
        <div v-if="activeTab==='disabled'" class="field"><span>残障类型：</span>{{ getDisabilityLabel(selectedRecord?.disabilityType) }}</div>
        <div class="image-row">
          <div class="image-item"><span>身份证正面</span><el-image :src="selectedRecord?.idCardFront" fit="contain" /></div>
          <div class="image-item"><span>身份证反面</span><el-image :src="selectedRecord?.idCardBack" /></div>
          <div class="image-item"><span>{{ activeTab==='disabled' ? '残疾证' : '志愿者证' }}</span><el-image :src="selectedRecord?.certImage" /></div>
        </div>
        <div class="action-buttons">
          <el-button type="success" @click="approveCert">申请通过</el-button>
          <el-button type="danger" @click="rejectCert">驳回</el-button>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getCertificationList, approveCertification, rejectCertification } from '../api/certification';

const activeTab = ref('disabled');
const certList = ref([]);
const loading = ref(false);
const detailDrawer = ref(false);
const selectedRecord = ref(null);
const currentPage = ref(1);
const total = ref(0);

onMounted(() => loadData());

async function loadData() {
  loading.value = true;
  const res = await getCertificationList(activeTab.value, currentPage.value);
  loading.value = false;
  if (res.success) {
    certList.value = res.data.list;
    total.value = res.data.total;
  }
}

function handleTabClick() { currentPage.value = 1; loadData(); }

function viewDetail(row) {
  selectedRecord.value = row;
  detailDrawer.value = true;
}

async function approveCert() {
  const res = await approveCertification(selectedRecord.value.id, selectedRecord.value.userId, activeTab.value, selectedRecord.value.disabilityType);
  if (res.success) { ElMessage.success('审核通过'); detailDrawer.value = false; loadData(); }
}

async function rejectCert() {
  const res = await rejectCertification(selectedRecord.value.id, selectedRecord.value.userId);
  if (res.success) { ElMessage.success('已驳回'); detailDrawer.value = false; loadData(); }
}

function getDisabilityLabel(type) {
  switch(type) { case 'visual': return '视力残障'; case 'hearing': return '听力残障'; case 'physical': return '肢体残障'; default: return type; }
}
</script>
<style scoped>
.image-item { margin-bottom: 15px; }
.image-item span { display: block; font-weight: bold; margin-bottom: 5px; }
.action-buttons { margin-top: 30px; display: flex; justify-content: center; gap: 20px; }
.field { margin-bottom: 10px; }
</style>