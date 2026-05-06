// src/api/volunteer.js
// 志愿者管理 API —— 基于 LeanCloud 数据存储
import AV from '../utils/leancloud'; // 已初始化的 AV 实例

/**
 * 获取志愿者列表（分页、搜索、日期筛选）
 * @param {Object} params
 * @param {number} params.page - 页码，从 1 开始
 * @param {number} params.pageSize - 每页记录数
 * @param {string} params.searchName - 真实姓名模糊查询（可选）
 * @param {string} params.startDate - 注册日期（可选），格式 YYYY-MM-DD
 * @returns {Promise<{success: boolean, data: { list: Array, total: number }, message?: string}>}
 */
export async function getVolunteerList({ page = 1, pageSize = 10, searchName = '', startDate = '' } = {}) {
  try {
    // 基础查询：志愿者用户
    const query = new AV.Query('_User');
    query.equalTo('userType', 'volunteer');
    query.descending('createdAt');

    // 模糊搜索姓名
    if (searchName.trim()) {
      query.contains('realName', searchName.trim());
    }

    // 注册日期筛选（仅开始日期，即大于等于当天 00:00:00）
    if (startDate) {
      const startDateTime = new Date(startDate + 'T00:00:00');
      const endDateTime = new Date(startDate + 'T23:59:59');
      query.greaterThanOrEqualTo('createdAt', startDateTime);
      query.lessThanOrEqualTo('createdAt', endDateTime);
    }

    // 计算总记录数（在加限制前）
    const countQuery = new AV.Query('_User');
    countQuery.equalTo('userType', 'volunteer');
    if (searchName.trim()) {
      countQuery.contains('realName', searchName.trim());
    }
    if (startDate) {
      const startDateTime = new Date(startDate + 'T00:00:00');
      const endDateTime = new Date(startDate + 'T23:59:59');
      countQuery.greaterThanOrEqualTo('createdAt', startDateTime);
      countQuery.lessThanOrEqualTo('createdAt', endDateTime);
    }
    const total = await countQuery.count();

    // 分页查询
    query.skip((page - 1) * pageSize);
    query.limit(pageSize);
    const volunteers = await query.find();

    // 格式化列表数据
    const list = volunteers.map(user => ({
      id: user.id,
      username: user.get('username') || '',
      mobilePhoneNumber: user.get('mobilePhoneNumber') || '',
      realName: user.get('realName') || '',
      createdAt: user.createdAt,
      avatar: user.get('avatar') ? user.get('avatar').url() : '',
      certificationStatus: user.get('certificationStatus') || 'pending',
      helpCount: user.get('helpCount') || 0
    }));

    return {
      success: true,
      data: { list, total, page, pageSize }
    };
  } catch (error) {
    console.error('获取志愿者列表失败:', error);
    return {
      success: false,
      message: '获取志愿者列表失败，请稍后重试',
      data: { list: [], total: 0, page, pageSize }
    };
  }
}

/**
 * 获取志愿者详情（包含个人基本信息和救助记录）
 * @param {string} userId - 志愿者用户 ID
 * @returns {Promise<{success: boolean, data?: Object, message?: string}>}
 */
export async function getVolunteerDetail(userId) {
  try {
    // 1. 获取志愿者基本信息
    const user = AV.Object.createWithoutData('_User', userId);
    await user.fetch();

    // 如果该用户不是志愿者，返回错误
    if (user.get('userType') !== 'volunteer') {
      return { success: false, message: '该用户不是志愿者' };
    }

    // 2. 查询该志愿者的所有救助记录（按时间降序）
    const helpQuery = new AV.Query('HelpRequest');
    helpQuery.equalTo('volunteerId', user);          // 关联志愿者
    helpQuery.descending('requestTime');
    helpQuery.include('userId');                     // 包含求助用户信息
    const helpRecordsRaw = await helpQuery.find();

    const helpRecords = helpRecordsRaw.map(record => {
      const requester = record.get('userId');
      return {
        id: record.id,
        rescueTime: record.get('rescueTime') || record.get('assignTime'), // 救助完成时间，若未完成显示分配时间
        address: record.get('address') || '未知地点',
        targetUsername: requester ? (requester.get('username') || '未知用户') : '未知用户',
        rescueStatus: record.get('rescueStatus') || 'pending'
      };
    });

    // 3. 构建返回数据
    const detail = {
      id: user.id,
      username: user.get('username') || '',
      mobilePhoneNumber: user.get('mobilePhoneNumber') || '',
      realName: user.get('realName') || '',
      avatar: user.get('avatar') ? user.get('avatar').url() : '',
      helpCount: user.get('helpCount') || 0,
      certificationStatus: user.get('certificationStatus') || 'pending',
      createdAt: user.createdAt,
      // 认证附件（若审核通过且上传了文件）
      certImageUrl: user.get('certImage') ? user.get('certImage').url() : '',
      helpRecords,
      helpRecordsTotal: helpRecords.length
    };

    return { success: true, data: detail };
  } catch (error) {
    console.error('获取志愿者详情失败:', error);
    return { success: false, message: '获取志愿者详情失败' };
  }
}

/**
 * 重置志愿者密码为 888888
 * @param {string} userId - 用户 ID
 * @returns {Promise<{success: boolean, message?: string}>}
 */
export async function resetUserPassword(userId) {
  try {
    const user = AV.Object.createWithoutData('_User', userId);
    await user.fetch();
    // 修改密码（LeanCloud 内置 _User 表的 password 字段可写）
    user.set('password', '888888');
    await user.save();

    // 记录操作日志
    await addOperationLog(`重置志愿者密码 (${user.get('username')})`);

    return { success: true, message: '密码已重置为：888888' };
  } catch (error) {
    console.error('重置密码失败:', error);
    return { success: false, message: '重置密码失败' };
  }
}

/**
 * 删除志愿者
 * @param {string} userId - 用户 ID
 * @returns {Promise<{success: boolean, message?: string}>}
 */
export async function deleteUser(userId) {
  try {
    const user = AV.Object.createWithoutData('_User', userId);
    await user.fetch();
    const username = user.get('username') || '';
    await user.destroy();

    // 记录日志
    await addOperationLog(`删除志愿者 (${username})`);

    return { success: true };
  } catch (error) {
    console.error('删除志愿者失败:', error);
    return { success: false, message: '删除失败' };
  }
}

/**
 * 添加操作日志（内部辅助函数）
 * @param {string} content - 日志内容
 */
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
    console.error('记录操作日志失败:', error);
  }
}