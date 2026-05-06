import AV from '../utils/leancloud';

/**
 * 获取公告列表
 * @param {number} page - 页码
 * @param {number} pageSize - 每页数量
 */
export async function getAnnouncementList(page = 1, pageSize = 10) {
  try {
    const query = new AV.Query('Announcement');
    query.descending('updatedAt');
    
    const total = await query.count();
    query.skip((page - 1) * pageSize);
    query.limit(pageSize);
    const records = await query.find();
    
    const list = records.map(record => ({
      id: record.id,
      content: record.get('content') || '',
      status: record.get('status') || 'draft',
      createdAt: record.createdAt,
      updatedAt: record.updatedAt
    }));
    
    return { success: true, data: { list, total, page, pageSize } };
  } catch (error) {
    console.error('获取公告列表失败:', error);
    return { success: false, message: '获取失败', data: { list: [], total: 0, page: 1, pageSize: 10 } };
  }
}

/**
 * 创建公告
 * @param {string} content - 公告内容
 */
export async function createAnnouncement(content) {
  try {
    const Announcement = AV.Object.extend('Announcement');
    const ann = new Announcement();
    ann.set('content', content);
    ann.set('status', 'draft');
    await ann.save();
    
    // 记录日志
    const adminInfo = JSON.parse(localStorage.getItem('adminInfo') || '{}');
    const OperationLog = AV.Object.extend('OperationLog');
    const log = new OperationLog();
    log.set('adminName', adminInfo.name || '管理员');
    log.set('content', '创建新公告');
    log.set('operationTime', new Date());
    await log.save();
    
    return { success: true, data: { id: ann.id } };
  } catch (error) {
    console.error('创建公告失败:', error);
    return { success: false, message: '创建失败' };
  }
}

/**
 * 更新公告
 * @param {string} annId - 公告ID
 * @param {string} content - 公告内容
 */
export async function updateAnnouncement(annId, content) {
  try {
    const ann = AV.Object.createWithoutData('Announcement', annId);
    ann.set('content', content);
    await ann.save();
    
    return { success: true };
  } catch (error) {
    console.error('更新公告失败:', error);
    return { success: false, message: '更新失败' };
  }
}

/**
 * 发布公告
 * @param {string} annId - 公告ID
 */
export async function publishAnnouncement(annId) {
  try {
    const ann = AV.Object.createWithoutData('Announcement', annId);
    ann.set('status', 'published');
    await ann.save();
    
    const adminInfo = JSON.parse(localStorage.getItem('adminInfo') || '{}');
    const OperationLog = AV.Object.extend('OperationLog');
    const log = new OperationLog();
    log.set('adminName', adminInfo.name || '管理员');
    log.set('content', '发布公告');
    log.set('operationTime', new Date());
    await log.save();
    
    return { success: true };
  } catch (error) {
    console.error('发布公告失败:', error);
    return { success: false, message: '发布失败' };
  }
}

/**
 * 删除公告
 * @param {string} annId - 公告ID
 */
export async function deleteAnnouncement(annId) {
  try {
    const ann = AV.Object.createWithoutData('Announcement', annId);
    await ann.destroy();
    
    return { success: true };
  } catch (error) {
    console.error('删除公告失败:', error);
    return { success: false, message: '删除失败' };
  }
}