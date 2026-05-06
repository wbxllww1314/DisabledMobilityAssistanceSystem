// src/api/feedback.js
import AV from '../utils/leancloud';

/**
 * 获取反馈列表
 * @param {Object} params - { page, pageSize, status? }
 * @returns {Promise<{success: boolean, data: { list: Array, total: number }, message?: string}>}
 */
export async function getFeedbackList({ page = 1, pageSize = 10 } = {}) {
  try {
    const query = new AV.Query('Feedback');
    query.descending('createdAt');
    query.include('userId'); // 包含提交用户信息

    const countQuery = new AV.Query('Feedback');
    const total = await countQuery.count();

    query.skip((page - 1) * pageSize);
    query.limit(pageSize);
    const feedbacks = await query.find();

    const list = feedbacks.map(fb => {
      const user = fb.get('userId');
      return {
        id: fb.id,
        username: user ? (user.get('username') || '未知') : '未知',
        content: fb.get('content') || '',
        status: fb.get('status') || 'pending',
        reply: fb.get('reply') || '',
        type: fb.get('type') || 'feedback',
        createdAt: fb.createdAt
      };
    });

    return { success: true, data: { list, total, page, pageSize } };
  } catch (error) {
    console.error('获取反馈列表失败:', error);
    return { success: false, message: '获取反馈列表失败', data: { list: [], total: 0, page, pageSize } };
  }
}

/**
 * 回复反馈
 * @param {string} feedbackId - 反馈ID
 * @param {string} replyContent - 回复内容
 * @returns {Promise<{success: boolean, message?: string}>}
 */
export async function replyFeedback(feedbackId, replyContent) {
  try {
    const fb = AV.Object.createWithoutData('Feedback', feedbackId);
    fb.set('reply', replyContent);
    fb.set('status', 'processed');
    await fb.save();

    await addOperationLog(`回复反馈 (ID: ${feedbackId})`);
    return { success: true };
  } catch (error) {
    console.error('回复反馈失败:', error);
    return { success: false, message: '回复反馈失败' };
  }
}

/**
 * 删除反馈
 * @param {string} feedbackId - 反馈ID
 * @returns {Promise<{success: boolean, message?: string}>}
 */
export async function deleteFeedback(feedbackId) {
  try {
    const fb = AV.Object.createWithoutData('Feedback', feedbackId);
    await fb.destroy();

    await addOperationLog(`删除反馈 (ID: ${feedbackId})`);
    return { success: true };
  } catch (error) {
    console.error('删除反馈失败:', error);
    return { success: false, message: '删除反馈失败' };
  }
}

async function addOperationLog(content) {
  try {
    const adminInfo = JSON.parse(localStorage.getItem('adminInfo') || '{}');
    const OperationLog = AV.Object.extend('OperationLog');
    const log = new OperationLog();
    log.set('adminName', adminInfo.name || '管理员');
    log.set('content', content);
    log.set('operationTime', new Date());
    await log.save();
  } catch (error) {
    console.error('记录日志失败:', error);
  }
}