import AV from '../utils/leancloud';

/**
 * 获取操作日志列表
 * @param {number} page - 页码
 * @param {number} pageSize - 每页数量
 */
export async function getOperationLogList(page = 1, pageSize = 10) {
  try {
    const query = new AV.Query('OperationLog');
    query.descending('operationTime');
    
    const total = await query.count();
    query.skip((page - 1) * pageSize);
    query.limit(pageSize);
    const records = await query.find();
    
    const list = records.map(record => ({
      id: record.id,
      adminName: record.get('adminName') || '',
      content: record.get('content') || '',
      operationTime: record.get('operationTime')
    }));
    
    return { success: true, data: { list, total, page, pageSize } };
  } catch (error) {
    console.error('获取操作日志失败:', error);
    return { success: false, message: '获取失败', data: { list: [], total: 0, page: 1, pageSize: 10 } };
  }
}