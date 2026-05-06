<template>
  <div>
    <el-table :data="workOrderList" border v-loading="loading">
      <el-table-column prop="username" label="用户" min-width="120" />
      <el-table-column label="求助时间" min-width="160">
        <template #default="{ row }">{{ formatDateTime(row.requestTime) }}</template>
      </el-table-column>
      <el-table-column label="救援状态" min-width="100">
        <template #default="{ row }">
          <el-tag :type="row.rescueStatus === 'rescued' ? 'success' : 'warning'">
            {{ row.rescueStatus === 'rescued' ? '已救援' : '待救援' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="volunteerName" label="分配人员" min-width="120" />
      <el-table-column label="分配时间" min-width="160">
        <template #default="{ row }">{{ formatDateTime(row.assignTime) }}</template>
      </el-table-column>
      <el-table-column label="救助时间" min-width="160">
        <template #default="{ row }">
          {{ row.rescueStatus === 'rescued' ? formatDateTime(row.rescueTime) : '-' }}
        </template>
      </el-table-column>
    </el-table>
    <div class="pagination-bar">
      <el-pagination v-model:current-page="currentPage" :page-size="10" :total="total" layout="total, prev, pager, next, jumper" @current-change="loadData" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getWorkOrderList } from '../api/helpRequest';

const workOrderList = ref([]);
const loading = ref(false);
const currentPage = ref(1);
const total = ref(0);

onMounted(() => loadData());

async function loadData() {
  loading.value = true;
  const res = await getWorkOrderList(currentPage.value);
  loading.value = false;
  if (res.success) {
    workOrderList.value = res.data.list;
    total.value = res.data.total;
  }
}
function formatDateTime(date) { return date ? new Date(date).toLocaleString() : ''; }
</script>
<style scoped>
.pagination-bar { margin-top: 15px; display: flex; justify-content: flex-end; }
</style>