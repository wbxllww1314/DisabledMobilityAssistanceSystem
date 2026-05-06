<template>
  <div class="detail-container" v-loading="loading">
    <div class="page-header">
      <span class="page-title">志愿者信息详情</span>
    </div>

    <!-- 基本信息卡片 -->
    <div class="info-card" v-if="volunteer">
      <div class="info-top">
        <el-avatar :size="60" :src="volunteer.avatar" />
        <div class="name-block">
          <span class="username">{{ volunteer.username }}</span>
          <span class="help-count">帮助次数：{{ volunteer.helpCount || 0 }}</span>
        </div>
      </div>

      <div class="info-detail">
        <div class="info-left">
          <div class="info-item">
            <span class="label">手机号：</span>
            <span>{{ maskPhone(volunteer.mobilePhoneNumber) }}</span>
          </div>
          <div class="info-item">
            <span class="label">密码：</span>
            <span>********</span>
          </div>
        </div>
        <div class="info-right">
          <div class="info-item">
            <span class="label">注册日期：</span>
            <span>{{ formatDate(volunteer.createdAt) }}</span>
          </div>
          <div class="info-item">
            <span class="label">志愿者</span>
            <!-- 认证通过后显示附件链接 -->
            <el-link
              v-if="volunteer.certificationStatus === 'approved'"
              type="primary"
              :underline="false"
              style="margin-left: 10px"
              @click="viewCertAttachment"
            >
              [查看附件]
            </el-link>
          </div>
        </div>
      </div>
    </div>

    <!-- 救助记录表格 -->
    <div class="table-section">
      <el-table
        :data="helpRecords"
        border
        style="width: 100%; margin-top: 20px"
      >
        <el-table-column label="救助时间" min-width="160">
          <template #default="{ row }">
            {{ formatDateTime(row.rescueTime) }}
          </template>
        </el-table-column>
        <el-table-column label="救助地点" min-width="180">
          <template #default="{ row }">
            {{ row.address || '未知' }}
          </template>
        </el-table-column>
        <el-table-column label="救助对象" min-width="120">
          <template #default="{ row }">
            {{ row.targetUsername || '-' }}
          </template>
        </el-table-column>
      </el-table>
      <!-- 分页（救助记录有可能较多） -->
      <div class="pagination-bar">
        <el-pagination
          v-model:current-page="helpPage"
          :page-size="10"
          :total="helpTotal"
          layout="total, prev, pager, next, jumper"
          @current-change="loadHelpRecords"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getVolunteerDetail } from '../api/volunteer';

const route = useRoute();
const volunteerId = route.params.id;
const loading = ref(false);
const volunteer = ref(null);
const helpRecords = ref([]);
const helpPage = ref(1);
const helpTotal = ref(0);

onMounted(async () => {
  await loadVolunteerDetail();
});

/**
 * 加载志愿者详情
 */
async function loadVolunteerDetail() {
  loading.value = true;
  const result = await getVolunteerDetail(volunteerId);
  loading.value = false;
  if (result.success) {
    volunteer.value = result.data;
    // 救助记录由 API 一并返回
    if (result.data.helpRecords) {
      helpRecords.value = result.data.helpRecords;
      helpTotal.value = result.data.helpRecordsTotal || result.data.helpRecords.length;
    }
  } else {
    ElMessage.error(result.message || '获取详情失败');
  }
}

/**
 * 加载救助记录（分页时调用，可根据需要重新请求）
 */
async function loadHelpRecords() {
  // 目前 API 一次性返回所有记录，分页仅在前端处理
  // 若需后端分页，可调用带分页参数的接口
  if (volunteer.value) {
    // 简单前端分页
    const list = volunteer.value.helpRecords || [];
    helpRecords.value = list.slice((helpPage.value - 1) * 10, helpPage.value * 10);
  }
}

/**
 * 查看认证附件（目前为示例，实际可打开文件链接）
 */
function viewCertAttachment() {
  // 假设 volunteer 对象中包含 certImageUrl 字段
  if (volunteer.value && volunteer.value.certImageUrl) {
    window.open(volunteer.value.certImageUrl);
  } else {
    ElMessage.info('暂无附件');
  }
}

// ================= 工具函数 =================
function maskPhone(phone) {
  if (!phone || phone.length < 11) return phone;
  return phone.substring(0, 3) + '****' + phone.substring(7);
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function formatDateTime(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleString();
}
</script>

<style scoped>
.detail-container {
  padding: 20px;
}
.page-header {
  margin-bottom: 20px;
}
.page-title {
  font-size: 20px;
  font-weight: bold;
  color: #303133;
}
.info-card {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}
.info-top {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}
.name-block {
  margin-left: 15px;
}
.username {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
}
.help-count {
  font-size: 14px;
  color: #909399;
  margin-left: 15px;
}
.info-detail {
  display: flex;
}
.info-left,
.info-right {
  flex: 1;
}
.info-item {
  margin-bottom: 10px;
  font-size: 14px;
}
.label {
  font-weight: bold;
  color: #606266;
}
.table-section {
  margin-top: 20px;
}
.pagination-bar {
  margin-top: 15px;
  display: flex;
  justify-content: flex-end;
}
</style>