<template>
  <div>
    <el-table :data="requestList" border v-loading="loading">
      <el-table-column prop="username" label="用户" min-width="120" />
      <el-table-column label="求助时间" min-width="160">
        <template #default="{ row }">{{ formatDateTime(row.requestTime) }}</template>
      </el-table-column>
      <el-table-column label="救援状态" min-width="100">
        <template #default="{ row }">
          <el-tag type="warning">待救援</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="分配情况" min-width="120">
        <template #default="{ row }">
          <el-button size="small" type="primary" @click="showAssignDialog(row)">待分配</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <div class="pagination-bar">
      <el-pagination v-model:current-page="currentPage" :page-size="10" :total="total" layout="total, prev, pager, next, jumper" @current-change="loadData" />
    </div>

    <!-- 分配对话框（从右侧滑出半个页面） -->
    <el-drawer v-model="drawerVisible" title="分配志愿者" direction="rtl" size="40%">
      <div class="drawer-search">
        <el-input v-model="searchVolName" placeholder="输入志愿者姓名模糊搜索" clearable @input="searchVolunteer" />
      </div>
      <div class="volunteer-list">
        <div v-for="vol in volunteerOptions" :key="vol.id" class="vol-item" @click="assignToVolunteer(vol)">
          <span>{{ vol.realName }}</span>
          <span style="color:#999; font-size:12px;">{{ vol.mobilePhoneNumber }}</span>
        </div>
        <div v-if="volunteerOptions.length === 0" class="empty-tip">未搜索到志愿者</div>
      </div>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getPendingHelpList, searchVolunteers, assignHelpToVolunteer } from '../api/helpRequest';
import { ElMessage } from 'element-plus';

const loading = ref(false);
const requestList = ref([]);
const currentPage = ref(1);
const total = ref(0);
const drawerVisible = ref(false);
const currentRequest = ref(null);
const searchVolName = ref('');
const volunteerOptions = ref([]);

onMounted(() => loadData());

async function loadData() {
  loading.value = true;
  const res = await getPendingHelpList(currentPage.value);
  loading.value = false;
  if (res.success) {
    requestList.value = res.data.list;
    total.value = res.data.total;
  }
}

function showAssignDialog(row) {
  currentRequest.value = row;
  drawerVisible.value = true;
  searchVolName.value = '';
  volunteerOptions.value = [];
}

async function searchVolunteer() {
  if (searchVolName.value.trim() === '') { volunteerOptions.value = []; return; }
  const res = await searchVolunteers(searchVolName.value);
  if (res.success) volunteerOptions.value = res.data;
}

async function assignToVolunteer(volunteer) {
  const res = await assignHelpToVolunteer(currentRequest.value.id, volunteer.id);
  if (res.success) {
    ElMessage.success('分配成功');
    drawerVisible.value = false;
    loadData(); // 刷新列表，已分配的工单会自动消失（因为状态变为assigned）
  }
}

function formatDateTime(date) { return date ? new Date(date).toLocaleString() : ''; }
</script>
<style scoped>
.drawer-search { margin-bottom: 15px; }
.vol-item { padding: 12px; border-bottom: 1px solid #eee; cursor: pointer; display: flex; justify-content: space-between; }
.vol-item:hover { background: #f5f5f5; }
.pagination-bar { margin-top: 15px; display: flex; justify-content: flex-end; }
</style>