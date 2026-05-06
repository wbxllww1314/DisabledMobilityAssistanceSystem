<template>
  <div class="layout-container">
    <!-- 顶部导航 -->
    <div class="header">
      <div class="header-left">
        <span class="logo-text">鸿蒙暖途陪伴您</span>
      </div>
      <div class="header-right">
        <el-avatar :size="32" :src="adminAvatar" @click="showAvatarDialog = true" style="cursor: pointer;" />
        <span class="admin-name" @click="showNameDialog = true" style="cursor: pointer;">{{ adminName }}</span>
      </div>
    </div>

    <!-- 主体区域 -->
    <div class="main-container">
      <!-- 侧边栏菜单 -->
      <div class="sidebar">
        <el-menu
          :default-active="activeMenu"
          background-color="#304156"
          text-color="#bfcbd9"
          active-text-color="#409EFF"
          router
          @select="handleMenuSelect"
        >
          <el-menu-item index="/home">
            <el-icon><HomeFilled /></el-icon>
            <span>首页</span>
          </el-menu-item>
          <el-menu-item index="/users">
            <el-icon><User /></el-icon>
            <span>用户信息管理</span>
          </el-menu-item>
          <el-menu-item index="/volunteers">
            <el-icon><UserFilled /></el-icon>
            <span>志愿者信息管理</span>
          </el-menu-item>
          <el-menu-item index="/facilities">
            <el-icon><Location /></el-icon>
            <span>无障碍设施管理</span>
          </el-menu-item>
          <el-menu-item index="/route-plan">
            <el-icon><MapLocation /></el-icon>
            <span>路线规划管理</span>
          </el-menu-item>
          <el-sub-menu index="help-sub">
            <template #title>
              <el-icon><Bell /></el-icon>
              <span>实时求助管理</span>
            </template>
            <el-menu-item index="/help-request">
              <el-icon><List /></el-icon>
              <span>求助处理</span>
            </el-menu-item>
            <el-menu-item index="/work-order">
              <el-icon><Tickets /></el-icon>
              <span>工单调度</span>
            </el-menu-item>
          </el-sub-menu>
          <el-sub-menu index="feedback-sub">
            <template #title>
              <el-icon><ChatLineSquare /></el-icon>
              <span>评价与反馈处理</span>
            </template>
            <el-menu-item index="/feedback">
              <el-icon><Comment /></el-icon>
              <span>反馈处理</span>
            </el-menu-item>
          </el-sub-menu>
          <el-menu-item index="/announcement">
            <el-icon><Notification /></el-icon>
            <span>系统公告</span>
          </el-menu-item>
          <el-menu-item index="/operation-log">
            <el-icon><Document /></el-icon>
            <span>操作日志</span>
          </el-menu-item>
        </el-menu>
      </div>

      <!-- 内容区域 -->
      <div class="content-area">
        <!-- 面包屑 -->
        <div class="breadcrumb">
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/home' }">返回首页</el-breadcrumb-item>
            <el-breadcrumb-item v-for="(item, index) in breadcrumbList" :key="index" :to="item.path">
              {{ item.name }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <!-- 页面内容 -->
        <div class="page-content">
          <router-view />
        </div>
      </div>
    </div>

    <!-- 修改名称弹窗 -->
    <el-dialog v-model="showNameDialog" title="修改名称" width="400px">
      <el-input v-model="newAdminName" placeholder="请输入新名称" />
      <template #footer>
        <el-button @click="showNameDialog = false">取消</el-button>
        <el-button type="primary" @click="handleUpdateName">确认修改</el-button>
      </template>
    </el-dialog>

    <!-- 头像上传弹窗 -->
    <el-dialog v-model="showAvatarDialog" title="上传头像" width="400px">
      <el-upload
        :show-file-list="false"
        :before-upload="beforeAvatarUpload"
        :http-request="handleAvatarUpload"
      >
        <el-button type="primary">选择文件</el-button>
      </el-upload>
      <template #footer>
        <el-button @click="showAvatarDialog = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 修改密码弹窗 -->
    <el-dialog v-model="showPasswordDialog" title="修改密码" width="400px">
      <el-form :model="passwordForm">
        <el-form-item label="旧密码">
          <el-input v-model="passwordForm.oldPassword" type="password" show-password />
        </el-form-item>
        <el-form-item label="新密码">
          <el-input v-model="passwordForm.newPassword1" type="password" show-password />
        </el-form-item>
        <el-form-item label="确认新密码">
          <el-input v-model="passwordForm.newPassword2" type="password" show-password />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showPasswordDialog = false">取消</el-button>
        <el-button type="primary" @click="handleUpdatePassword">确认修改</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import {
  updateAdminName, updateAdminPassword, uploadAdminAvatar, logout
} from '../api/auth';

const route = useRoute();
const router = useRouter();

// 管理员信息
const adminName = ref('管理员');
const adminAvatar = ref('');
const adminId = ref('');

// 弹窗控制
const showNameDialog = ref(false);
const showAvatarDialog = ref(false);
const showPasswordDialog = ref(false);
const newAdminName = ref('');
const passwordForm = ref({
  oldPassword: '',
  newPassword1: '',
  newPassword2: ''
});

// 当前激活菜单
const activeMenu = computed(() => route.path);

// 面包屑列表
const breadcrumbList = computed(() => {
  const pathMap = {
    '/home': '首页',
    '/users': '用户信息管理',
    '/volunteers': '志愿者信息管理',
    '/facilities': '无障碍设施管理',
    '/route-plan': '路线规划管理',
    '/help-request': '实时求助管理',
    '/work-order': '工单调度',
    '/feedback': '评价与反馈',
    '/announcement': '系统公告',
    '/operation-log': '操作日志',
    '/certification': '认证审核'
  };
  const breadcrumbs = [];
  if (pathMap[route.path] && route.path !== '/home') {
    breadcrumbs.push({ name: pathMap[route.path], path: route.path });
  }
  // 处理子路由
  if (route.path.includes('/users/') && route.params.id) {
    breadcrumbs.push({ name: '用户信息详情', path: route.path });
  }
  if (route.path.includes('/volunteers/') && route.params.id) {
    breadcrumbs.push({ name: '志愿者信息详情', path: route.path });
  }
  return breadcrumbs;
});

onMounted(() => {
  // 加载管理员信息
  const adminInfo = JSON.parse(localStorage.getItem('adminInfo') || '{}');
  adminName.value = adminInfo.name || '管理员';
  adminAvatar.value = adminInfo.avatar || '';
  adminId.value = adminInfo.id || '';
});

// 菜单选择
function handleMenuSelect(index) {
  router.push(index);
}

// 修改名称
async function handleUpdateName() {
  if (!newAdminName.value.trim()) {
    ElMessage.warning('请输入新名称');
    return;
  }
  const result = await updateAdminName(adminId.value, newAdminName.value);
  if (result.success) {
    adminName.value = newAdminName.value;
    showNameDialog.value = false;
    ElMessage.success('名称修改成功');
  } else {
    ElMessage.error(result.message);
  }
}

// 修改密码
async function handleUpdatePassword() {
  const { oldPassword, newPassword1, newPassword2 } = passwordForm.value;
  if (!oldPassword || !newPassword1 || !newPassword2) {
    ElMessage.warning('请填写完整信息');
    return;
  }
  if (newPassword1 !== newPassword2) {
    ElMessage.warning('两次输入的新密码不一致');
    return;
  }
  const result = await updateAdminPassword(adminId.value, oldPassword, newPassword1);
  if (result.success) {
    showPasswordDialog.value = false;
    ElMessage.success('密码修改成功');
    passwordForm.value = { oldPassword: '', newPassword1: '', newPassword2: '' };
  } else {
    ElMessage.error(result.message);
  }
}

// 头像上传
function beforeAvatarUpload(file) {
  const isImage = file.type.startsWith('image/');
  if (!isImage) {
    ElMessage.error('请选择图片文件');
    return false;
  }
  const isLt2M = file.size / 1024 / 1024 < 2;
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过2MB');
    return false;
  }
  return true;
}

async function handleAvatarUpload(options) {
  const result = await uploadAdminAvatar(adminId.value, options.file);
  if (result.success) {
    adminAvatar.value = result.data.avatarUrl;
    showAvatarDialog.value = false;
    ElMessage.success('头像上传成功');
  } else {
    ElMessage.error(result.message);
  }
}
</script>

<style scoped lang="scss">
.layout-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f0f2f5;
}

.header {
  height: 60px;
  background: #242f42;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  color: #fff;
}

.header-left .logo-text {
  font-size: 18px;
  font-weight: bold;
  color: #fff;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.admin-name {
  color: #fff;
  cursor: pointer;
  &:hover {
    color: #409EFF;
  }
}

.main-container {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.sidebar {
  width: 220px;
  background: #304156;
  overflow-y: auto;
}

.content-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.breadcrumb {
  padding: 10px 20px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
}

.page-content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}
</style>