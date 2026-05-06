<template>
  <div class="page-container">
    <div class="page-header">
      <span class="page-title">志愿者信息</span>
    </div>

    <!-- 筛选区域 -->
    <div class="filter-bar">
      <el-input
        v-model="searchName"
        placeholder="姓名（模糊查询）"
        clearable
        style="width: 200px"
      />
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

    <!-- 志愿者列表表格 -->
    <el-table
      :data="volunteerList"
      border
      style="width: 100%; margin-top: 15px"
      v-loading="loading"
    >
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
      <el-table-column label="注册日期" min-width="120">
        <template #default="{ row }">
          {{ formatDate(row.createdAt) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" min-width="180" fixed="right">
        <template #default="{ row }">
          <el-button size="small" @click="viewDetail(row)">查看详情</el-button>
          <el-button size="small" type="warning" @click="resetPassword(row)">重置密码</el-button>
          <el-button size="small" type="danger" @click="deleteVolunteer(row)">删除</el-button>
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
// 志愿者管理 API（假定已在 src/api/volunteer.js 中实现，接口与用户管理 API 类似）
import { getVolunteerList, resetUserPassword, deleteUser } from '../api/volunteer';

const router = useRouter();
const loading = ref(false);
const volunteerList = ref([]);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);
const searchName = ref('');
const registerDate = ref('');

onMounted(() => {
  loadData();
});

/**
 * 加载志愿者列表数据
 */
async function loadData() {
  loading.value = true;
  const result = await getVolunteerList({
    page: currentPage.value,
    pageSize: pageSize.value,
    searchName: searchName.value,
    startDate: registerDate.value
  });
  loading.value = false;
  if (result.success) {
    volunteerList.value = result.data.list;
    total.value = result.data.total;
  } else {
    ElMessage.error(result.message || '加载失败');
  }
}

/**
 * 搜索按钮
 */
function handleSearch() {
  currentPage.value = 1;
  loadData();
}

/**
 * 重置筛选条件
 */
function handleReset() {
  searchName.value = '';
  registerDate.value = '';
  currentPage.value = 1;
  loadData();
}

/**
 * 查看志愿者详情（跳转到详情页）
 */
function viewDetail(row) {
  router.push(`/volunteers/${row.id}`);
}

/**
 * 重置密码为默认 888888
 */
async function resetPassword(row) {
  try {
    await ElMessageBox.confirm(
      `确认重置志愿者「${row.username}」的密码为 888888？`,
      '提示',
      { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
    );
    const result = await resetUserPassword(row.id);
    if (result.success) {
      ElMessage.success('密码已重置');
    } else {
      ElMessage.error(result.message || '重置失败');
    }
  } catch {
    // 用户取消操作
  }
}

/**
 * 删除志愿者
 */
async function deleteVolunteer(row) {
  try {
    await ElMessageBox.confirm(
      `确认删除志愿者「${row.username}」？此操作不可恢复。`,
      '警告',
      { confirmButtonText: '确定', cancelButtonText: '取消', type: 'error' }
    );
    const result = await deleteUser(row.id);
    if (result.success) {
      ElMessage.success('删除成功');
      loadData();
    } else {
      ElMessage.error(result.message || '删除失败');
    }
  } catch {
    // 取消
  }
}

// ================= 工具函数 =================
import { maskPhone, formatDate } from '@/utils/helpers';
</script>

<style scoped>
.page-container {
  padding: 0 20px;
}
.page-header {
  margin-bottom: 15px;
}
.page-title {
  font-size: 20px;
  font-weight: bold;
  color: #303133;
}
.filter-bar {
  display: flex;
  align-items: center;
}
.pagination-bar {
  margin-top: 15px;
  display: flex;
  justify-content: flex-end;
}
</style>
