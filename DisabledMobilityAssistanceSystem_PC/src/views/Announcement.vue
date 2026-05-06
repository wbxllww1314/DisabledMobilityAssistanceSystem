<template>
  <div>
    <div class="page-header"><span class="page-title">系统公告</span></div>
    <el-table :data="list" border v-loading="loading">
      <el-table-column label="内容详情" min-width="250">
        <template #default="{ row }">
          <span class="ellipsis-text" @click="viewContent(row)">{{ truncateText(row.content, 50) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" min-width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 'published' ? 'success' : 'info'">
            {{ row.status === 'published' ? '已发布' : '待发布' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" min-width="150">
        <template #default="{ row }">
          <el-button v-if="row.status === 'draft'" size="small" type="primary" @click="editAnnouncement(row)">编辑</el-button>
          <el-button v-if="row.status === 'draft'" size="small" type="success" @click="publishAnnouncement(row.id)">发布</el-button>
          <el-button size="small" type="danger" @click="deleteAnn(row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 编辑弹窗 -->
    <el-dialog v-model="editVisible" title="编辑公告" width="600px">
      <el-input v-model="editForm.content" type="textarea" :rows="6" placeholder="请输入公告内容" />
      <template #footer>
        <el-button @click="editVisible = false">取消</el-button>
        <el-button type="primary" @click="saveAnnouncement">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getAnnouncementList, createAnnouncement, updateAnnouncement, publishAnnouncement, deleteAnnouncement } from '../api/announcement';
// 实现增删改查逻辑
</script>