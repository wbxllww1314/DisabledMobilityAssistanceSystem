<template>
  <div class="breadcrumb-container">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/home' }">返回首页</el-breadcrumb-item>
      <el-breadcrumb-item
        v-for="(item, index) in breadcrumbList"
        :key="index"
        :to="item.to"
      >
        {{ item.name }}
      </el-breadcrumb-item>
    </el-breadcrumb>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();

// 路由中文名映射表
const routeNameMap = {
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

const breadcrumbList = computed(() => {
  const path = route.path;
  const crumbs = [];

  // 处理详情页
  if (path.includes('/users/') && route.params.id) {
    crumbs.push({ name: '用户信息详情', to: path });
  } else if (path.includes('/volunteers/') && route.params.id) {
    crumbs.push({ name: '志愿者信息详情', to: path });
  } else if (routeNameMap[path] && path !== '/home') {
    crumbs.push({ name: routeNameMap[path], to: path });
  }

  return crumbs;
});
</script>

<style scoped>
.breadcrumb-container {
  padding: 10px 20px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
}
</style>