<template>
  <div class="page-container">
    <div class="page-header">
      <span class="page-title">用户信息</span>
    </div>

    <!-- 筛选区 -->
    <div class="filter-bar">
      <el-select v-model="disabilityType" placeholder="残障类型" clearable style="width: 160px">
        <el-option label="全部" value="全部" />
        <el-option label="视力残障" value="视力残障" />
        <el-option label="听力残障" value="听力残障" />
        <el-option label="肢体残障" value="肢体残障" />
      </el-select>
      <el-date-picker
        v-model="registerDate"
        type="date"
        placeholder="注册日期"
        value-format="YYYY-MM-DD"
        style="width: 160px; margin-left: 10px"
      />
      <el-button type="primary" @click="handleSearch" style="margin-left: 10px">搜索</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>

    <!-- 用户列表 -->
    <el-table :data="userList" border style="width: 100%; margin-top: 15px" v-loading="loading">
      <el-table-column prop="username" label="用户名" min-width="120" />
      <el-table-column label="手机号" min-width="140">
        <template #default="{ row }">
          {{ maskPhone(row.mobilePhoneNumber) }}
        </template>
      </el-table-column>
      <el-table-column label="密码" min-width="100">
        <template #default>
          <span>********</span>
        </template>
      </el-table-column>
      <el-table-column prop="createdAt" label="注册日期" min-width="120">
        <template #default="{ row }">
          {{ formatDate(row.createdAt) }}
        </template>
      </el-table-column>
      <el-table-column label="残障类型" min-width="100">
        <template #default="{ row }">
          {{ getDisabilityLabel(row.disabilityType) }}
        </template>
      </el-table-column>
      <el-table-column label="最新状态" min-width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 'needHelp' ? 'danger' : 'success'">
            {{ row.status === 'needHelp' ? '待救助' : '正常' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" min-width="180" fixed="right">
        <template #default="{ row }">
          <el-button size="small" @click="viewDetail(row)">查看详情</el-button>
          <el-button size="small" type="warning" @click="resetPassword(row)">重置密码</el-button>
          <el-button size="small" type="danger" @click="deleteUser(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div class="pagination-bar">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadData"
        @current-change="loadData"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getUserList, resetUserPassword, deleteUser } from '../api/user';

const router = useRouter();
const loading = ref(false);
const userList = ref([]);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);
const disabilityType = ref('');
const registerDate = ref('');

onMounted(() => {
  loadData();
});

async function loadData() {
  loading.value = true;
  const result = await getUserList({
    page: currentPage.value,
    pageSize: pageSize.value,
    disabilityType: disabilityType.value,
    startDate: registerDate.value,
  });
  loading.value = false;
  if (result.success) {
    userList.value = result.data.list;
    total.value = result.data.total;
  }
}

function handleSearch() {
  currentPage.value = 1;
  loadData();
}

function handleReset() {
  disabilityType.value = '';
  registerDate.value = '';
  currentPage.value = 1;
  loadData();
}

function viewDetail(row) {
  router.push(`/users/${row.id}`);
}

async function resetPassword(row) {
  try {
    await ElMessageBox.confirm(`确认重置用户 ${row.username} 的密码为 888888？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });
    const result = await resetUserPassword(row.id);
    if (result.success) {
      ElMessage.success('密码已重置');
    }
  } catch (err) {
    // 取消操作
  }
}

async function deleteUser(row) {
  try {
    await ElMessageBox.confirm(`确认删除用户 ${row.username}？此操作不可恢复`, '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error'
    });
    const result = await deleteUser(row.id);
    if (result.success) {
      ElMessage.success('删除成功');
      loadData();
    } else {
      ElMessage.error(result.message || '删除失败');
    }
  } catch (err) {
    // 取消
  }
}

// 工具函数
import { maskPhone, formatDate, getDisabilityLabel } from '../utils/helpers';

</script>

<style scoped>
.page-container { padding: 0 20px; }
.page-header { margin-bottom: 15px; }
.page-title { font-size: 20px; font-weight: bold; }
.filter-bar { display: flex; align-items: center; }
.pagination-bar { margin-top: 15px; display: flex; justify-content: flex-end; }
</style>