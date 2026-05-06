<template>
  <div>
    <div class="page-header"><span class="page-title">操作日志</span></div>
    <el-table :data="logList" border v-loading="loading">
      <el-table-column prop="adminName" label="管理员姓名" />
      <el-table-column prop="content" label="内容" />
      <el-table-column label="时间" min-width="160">
        <template #default="{ row }">{{ formatDateTime(row.operationTime) }}</template>
      </el-table-column>
    </el-table>
    <el-pagination ... />
  </div>
</template>