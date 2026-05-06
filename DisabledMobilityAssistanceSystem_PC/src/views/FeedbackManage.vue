<template>
  <div>
    <div class="page-header"><span class="page-title">评价与反馈记录</span></div>
    <el-table :data="feedbackList" border v-loading="loading">
      <el-table-column label="提交人" prop="username" min-width="120" />
      <el-table-column label="提交内容" min-width="200">
        <template #default="{ row }">
          <span class="ellipsis-text" @click="viewContent(row)">{{ truncateText(row.content, 30) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" min-width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 'pending' ? 'warning' : 'success'">
            {{ row.status === 'pending' ? '待处理' : '已处理' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" min-width="120">
        <template #default="{ row }">
          <el-button v-if="row.status === 'pending'" size="small" @click="replyFeedback(row)">回复</el-button>
          <el-button v-else size="small" type="danger" @click="deleteFeedback(row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div class="pagination-bar">
      <el-pagination v-model:current-page="page" :page-size="10" :total="total" layout="total, prev, pager, next, jumper" @current-change="loadData" />
    </div>

    <!-- 查看内容弹窗 -->
    <el-dialog v-model="contentDialogVisible" title="反馈内容详情" width="500px">
      <p>{{ currentContent }}</p>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getFeedbackList, replyFeedback, deleteFeedback } from '../api/feedback';
import { ElMessage, ElMessageBox } from 'element-plus';

// ... 实现

function truncateText(text, maxLen) { return text && text.length > maxLen ? text.substring(0, maxLen) + '...' : text; }
</script>