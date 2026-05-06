import AV from '../utils/leancloud';

/**
 * 获取实时求助列表（待分配）
 * @param {number} page - 页码
 * @param {number} pageSize - 每页数量
 */
export async function getPendingHelpList(page = 1, pageSize = 10) {
  try {
    const query = new AV.Query('HelpRequest');
    query.equalTo('assignStatus', 'unassigned');
    query.equalTo('helpType', 'system');  // 只要系统分配的求助
    query.descending('requestTime');
    query.include('userId');
    
    const total = await query.count();
    query.skip((page - 1) * pageSize);
    query.limit(pageSize);
    const records = await query.find();
    
    const list = records.map(record => {
      const user = record.get('userId');
      return {
        id: record.id,
        userId: user ? user.id : '',
        username: user ? (user.get('username') || '') : '',
        requestTime: record.get('requestTime'),
        rescueStatus: record.get('rescueStatus') || 'pending',
        assignStatus: record.get('assignStatus') || 'unassigned'
      };
    });
    
    return { success: true, data: { list, total, page, pageSize } };
  } catch (error) {
    console.error('获取求助列表失败:', error);
    return { success: false, message: '获取失败', data: { list: [], total: 0, page: 1, pageSize: 10 } };
  }
}

/**
 * 搜索志愿者（模糊查询）
 * @param {string} name - 志愿者名字关键词
 */
export async function searchVolunteers(name) {
  try {
    const query = new AV.Query('_User');
    query.equalTo('userType', 'volunteer');
    query.contains('realName', name);
    query.limit(50);
    const volunteers = await query.find();
    
    const list = volunteers.map(v => ({
      id: v.id,
      username: v.get('username') || '',
      realName: v.get('realName') || '',
      mobilePhoneNumber: v.get('mobilePhoneNumber') || ''
    }));
    
    return { success: true, data: list };
  } catch (error) {
    console.error('搜索志愿者失败:', error);
    return { success: false, message: '搜索失败', data: [] };
  }
}

/**
 * 分配求助给志愿者
 * @param {string} requestId - 求助记录ID
 * @param {string} volunteerId - 志愿者ID
 */
export async function assignHelpToVolunteer(requestId, volunteerId) {
  try {
    const request = AV.Object.createWithoutData('HelpRequest', requestId);
    const volunteer = AV.Object.createWithoutData('_User', volunteerId);
    
    request.set('volunteerId', volunteer);
    request.set('assignStatus', 'assigned');
    request.set('assignTime', new Date());
    await request.save();
    
    // 记录操作日志
    const adminInfo = JSON.parse(localStorage.getItem('adminInfo') || '{}');
    const OperationLog = AV.Object.extend('OperationLog');
    const log = new OperationLog();
    log.set('adminName', adminInfo.name || '管理员');
    log.set('content', `分配求助工单给志愿者(${volunteerId})`);
    log.set('operationTime', new Date());
    await log.save();
    
    return { success: true };
  } catch (error) {
    console.error('分配失败:', error);
    return { success: false, message: '分配失败' };
  }
}

/**
 * 获取工单调度列表
 * @param {number} page - 页码
 * @param {number} pageSize - 每页数量
 */
export async function getWorkOrderList(page = 1, pageSize = 10) {
  try {
    const query = new AV.Query('HelpRequest');
    query.equalTo('assignStatus', 'assigned');
    query.descending('assignTime');
    query.include('userId');
    query.include('volunteerId');
    
    const total = await query.count();
    query.skip((page - 1) * pageSize);
    query.limit(pageSize);
    const records = await query.find();
    
    const list = records.map(record => {
      const user = record.get('userId');
      const volunteer = record.get('volunteerId');
      return {
        id: record.id,
        username: user ? (user.get('username') || '') : '',
        requestTime: record.get('requestTime'),
        rescueStatus: record.get('rescueStatus') || 'pending',
        volunteerName: volunteer ? (volunteer.get('realName') || volunteer.get('username') || '') : '',
        assignTime: record.get('assignTime') || '',
        rescueTime: record.get('rescueTime') || ''
      };
    });
    
    return { success: true, data: { list, total, page, pageSize } };
  } catch (error) {
    console.error('获取工单列表失败:', error);
    return { success: false, message: '获取失败', data: { list: [], total: 0, page: 1, pageSize: 10 } };
  }
}

/**
 * 获取首页统计数据
 */
export async function getHomeStatistics() {
  try {
    // 总用户数
    const userQuery = new AV.Query('_User');
    userQuery.equalTo('userType', 'disabled');
    const userCount = await userQuery.count();
    
    // 求助总数
    const helpQuery = new AV.Query('HelpRequest');
    const helpCount = await helpQuery.count();
    
    // 在线志愿者数
    const volQuery = new AV.Query('_User');
    volQuery.equalTo('userType', 'volunteer');
    const volCount = await volQuery.count();
    
    // 最新公告
    const annQuery = new AV.Query('Announcement');
    annQuery.equalTo('status', 'published');
    annQuery.descending('updatedAt');
    annQuery.limit(1);
    const latestAnn = await annQuery.first();
    
    return {
      success: true,
      data: {
        userCount,
        helpCount,
        volCount,
        latestAnnouncement: latestAnn ? latestAnn.get('content') : '暂无公告'
      }
    };
  } catch (error) {
    console.error('获取统计数据失败:', error);
    return { success: false, data: { userCount: 0, helpCount: 0, volCount: 0, latestAnnouncement: '' } };
  }
}