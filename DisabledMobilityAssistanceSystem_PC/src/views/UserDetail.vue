<template>
  <div class="detail-container" v-loading="loading">
    <div class="page-header">
      <span class="page-title">用户信息详情</span>
    </div>

    <div class="user-info-card" v-if="userInfo">
      <div class="info-top">
        <el-avatar :size="60" :src="userInfo.avatar" />
        <div class="name-block">
          <span class="username">{{ userInfo.username }}</span>
          <span class="help-count">求助次数：{{ userInfo.helpRequestCount || 0 }}</span>
        </div>
      </div>

      <div class="info-detail">
        <div class="info-left">
          <div class="info-item"><span class="label">手机号：</span><span>{{ maskPhone(userInfo.mobilePhoneNumber) }}</span></div>
          <div class="info-item"><span class="label">密码：</span><span>********</span></div>
        </div>
        <div class="info-right">
          <div class="info-item"><span class="label">注册日期：</span><span>{{ formatDate(userInfo.createdAt) }}</span></div>
          <div class="info-item">
            <span class="label">残障类型：</span>
            <span>{{ getDisabilityLabel(userInfo.disabilityType) }}</span>
            <el-link v-if="userInfo.certificationStatus === 'approved' && userInfo.disabilityType" 
                     type="primary" :underline="false" style="margin-left:10px;"
                     @click="viewCertAttachment">
              [查看附件]
            </el-link>
          </div>
        </div>
      </div>
    </div>

    <!-- 求助记录表格 -->
    <div class="table-section">
      <el-table :data="helpRecords" border style="width: 100%; margin-top: 20px">
        <el-table-column prop="requestTime" label="求助时间" min-width="160">
          <template #default="{ row }">
            {{ formatDateTime(row.requestTime) }}
          </template>
        </el-table-column>
        <el-table-column label="求助地点" min-width="180">
          <template #default="{ row }">
            {{ row.address || '未知' }}
          </template>
        </el-table-column>
        <el-table-column prop="rescuePerson" label="救援人员" min-width="140" />
        <el-table-column label="状态" min-width="100">
          <template #default="{ row }">
            <el-tag :type="row.rescueStatus === 'rescued' ? 'success' : 'warning'">
              {{ row.rescueStatus === 'rescued' ? '已处理' : '待处理' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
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
import { getUserDetail } from '../api/user';

const route = useRoute();
const userId = route.params.id;
const loading = ref(false);
const userInfo = ref(null);
const helpRecords = ref([]);
const helpPage = ref(1);
const helpTotal = ref(0);

onMounted(async () => {
  await loadUserDetail();
});

async function loadUserDetail() {
  loading.value = true;
  const result = await getUserDetail(userId);
  loading.value = false;
  if (result.success) {
    userInfo.value = result.data;
    helpRecords.value = result.data.helpRecords;
    helpTotal.value = result.data.helpRecords.length; // 简单处理
  }
}

function loadHelpRecords() {
  // 可以重新获取记录，这里暂不重复获取（示例）
}

function viewCertAttachment() {
  // 打开附件链接（已在info-right中显示link，可绑定实际附件URL）
  if (userInfo.value && userInfo.value.certificationStatus === 'approved') {
    // 假设附件URL存储在userInfo中，可弹窗查看
    ElMessage.info('查看附件功能');
  }
}

// 复用工具函数
function maskPhone(phone) { return phone ? phone.substr(0,3)+'****'+phone.substr(7) : ''; }
function formatDate(date) { return date ? new Date(date).toLocaleDateString() : ''; }
function formatDateTime(dateStr) { return dateStr ? new Date(dateStr).toLocaleString() : ''; }
function getDisabilityLabel(type) {
  switch (type) {
    case 'visual': return '视力残障';
    case 'hearing': return '听力残障';
    case 'physical': return '肢体残障';
    default: return type || '-';
  }
}
</script>

<style scoped>
.detail-container { padding: 20px; }
.page-header { margin-bottom: 20px; }
.page-title { font-size: 20px; font-weight: bold; }
.user-info-card { background: #fff; padding: 20px; border-radius: 8px; box-shadow: 0 2px 12px rgba(0,0,0,0.1); }
.info-top { display: flex; align-items: center; margin-bottom: 20px; }
.name-block { margin-left: 15px; }
.username { font-size: 18px; font-weight: bold; }
.help-count { font-size: 14px; color: #999; margin-left: 15px; }
.info-detail { display: flex; }
.info-left, .info-right { flex: 1; }
.info-item { margin-bottom: 10px; }
.label { font-weight: bold; color: #666; }
.pagination-bar { margin-top: 10px; display: flex; justify-content: flex-end; }
</style>