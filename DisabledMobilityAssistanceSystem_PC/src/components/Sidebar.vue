<template>
  <div class="sidebar">
    <el-menu
      :default-active="activeMenu"
      background-color="#304156"
      text-color="#bfcbd9"
      active-text-color="#409EFF"
      :collapse="false"
      router
    >
      <!-- 首页 -->
      <el-menu-item index="/home">
        <el-icon><HomeFilled /></el-icon>
        <span>首页</span>
      </el-menu-item>

      <!-- 用户信息管理 -->
      <el-menu-item index="/users">
        <el-icon><User /></el-icon>
        <span>用户信息管理</span>
      </el-menu-item>

      <!-- 志愿者信息管理 -->
      <el-menu-item index="/volunteers">
        <el-icon><UserFilled /></el-icon>
        <span>志愿者信息管理</span>
      </el-menu-item>

      <!-- 无障碍设施管理 -->
      <el-menu-item index="/facilities">
        <el-icon><Location /></el-icon>
        <span>无障碍设施管理</span>
      </el-menu-item>

      <!-- 路线规划管理 -->
      <el-menu-item index="/route-plan">
        <el-icon><MapLocation /></el-icon>
        <span>路线规划管理</span>
      </el-menu-item>

      <!-- 实时求助管理（含子菜单） -->
      <el-sub-menu index="help-sub">
        <template #title>
          <el-icon><Bell /></el-icon>
          <span>实时求助管理</span>
        </template>
        <el-menu-item index="/help-request">求助处理</el-menu-item>
        <el-menu-item index="/work-order">工单调度</el-menu-item>
      </el-sub-menu>

      <!-- 评价与反馈处理（含子菜单） -->
      <el-sub-menu index="feedback-sub">
        <template #title>
          <el-icon><ChatLineSquare /></el-icon>
          <span>评价与反馈处理</span>
        </template>
        <el-menu-item index="/feedback">反馈处理</el-menu-item>
      </el-sub-menu>

      <!-- 系统公告 -->
      <el-menu-item index="/announcement">
        <el-icon><Notification /></el-icon>
        <span>系统公告</span>
      </el-menu-item>

      <!-- 操作日志 -->
      <el-menu-item index="/operation-log">
        <el-icon><Document /></el-icon>
        <span>操作日志</span>
      </el-menu-item>
    </el-menu>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const activeMenu = computed(() => route.path);
</script>

<style scoped>
.sidebar {
  width: 220px;
  height: 100%;
  background: #304156;
  overflow-y: auto;
}
</style>