<template>
  <div class="header">
    <div class="header-left">
      <span class="logo-text">鸿蒙暖途陪伴您</span>
    </div>
    <div class="header-right">
      <!-- 头像 -->
      <el-avatar
        :size="36"
        :src="adminAvatar"
        @click="showAvatarDialog = true"
        style="cursor: pointer;"
      />
      <!-- 用户名 -->
      <span class="admin-name" @click="showNameDialog = true" style="cursor: pointer;">
        {{ adminName }}
      </span>
      <!-- 修改密码（小图标） -->
      <el-tooltip content="修改密码" placement="bottom">
        <el-icon
          class="action-icon"
          @click="showPasswordDialog = true"
          style="cursor: pointer; margin-left: 12px;"
        >
          <Setting />
        </el-icon>
      </el-tooltip>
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
        <el-button type="primary">选择本地文件</el-button>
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
import { ElMessage } from 'element-plus';
import {
  updateAdminName,
  updateAdminPassword,
  uploadAdminAvatar,
  logout
} from '../api/auth';

// 管理员状态
const adminName = ref('管理员');
const adminAvatar = ref('');
const adminId = ref('');

const showNameDialog = ref(false);
const showAvatarDialog = ref(false);
const showPasswordDialog = ref(false);
const newAdminName = ref('');
const passwordForm = ref({
  oldPassword: '',
  newPassword1: '',
  newPassword2: ''
});

onMounted(() => {
  const info = JSON.parse(localStorage.getItem('adminInfo') || '{}');
  adminName.value = info.name || '管理员';
  adminAvatar.value = info.avatar || '';
  adminId.value = info.id || '';
});

async function handleUpdateName() {
  if (!newAdminName.value.trim()) {
    ElMessage.warning('请输入名称');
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

function beforeAvatarUpload(file) {
  const isImage = file.type.startsWith('image/');
  if (!isImage) ElMessage.error('请选择图片文件');
  return isImage;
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

async function handleUpdatePassword() {
  const { oldPassword, newPassword1, newPassword2 } = passwordForm.value;
  if (!oldPassword || !newPassword1 || !newPassword2) {
    ElMessage.warning('请填写完整信息');
    return;
  }
  if (newPassword1 !== newPassword2) {
    ElMessage.warning('两次新密码不一致');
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
</script>

<style scoped>
.header {
  height: 60px;
  background: #242f42;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  color: #ffffff;
}
.header-left .logo-text {
  font-size: 18px;
  font-weight: bold;
  color: #ffffff;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}
.admin-name {
  color: #ffffff;
  cursor: pointer;
}
.admin-name:hover {
  color: #409EFF;
}
.action-icon {
  color: #bfcbd9;
  font-size: 18px;
}
.action-icon:hover {
  color: #409EFF;
}
</style>