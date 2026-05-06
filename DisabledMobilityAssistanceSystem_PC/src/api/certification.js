import AV from '../utils/leancloud';

/**
 * 获取认证申请列表
 * @param {string} certType - 认证类型: disabled / volunteer
 * @param {number} page - 页码
 * @param {number} pageSize - 每页数量
 */
// src/api/certification.js 中审批通过后关联文件
export async function createCertification(data) {
  const Certification = AV.Object.extend('Certification');
  const cert = new Certification();
  if (data.idCardFront) {
    const file = new AV.File('idcard_front.jpg', { blob: data.idCardFront });
    await file.save();
    cert.set('idCardFront', file);
  }
  // ... 其他字段
  return cert.save();
}

export async function getCertificationList(certType = 'disabled', page = 1, pageSize = 10) {
  try {
    const query = new AV.Query('Certification');
    query.equalTo('certType', certType);
    query.equalTo('status', 'pending');  // 默认查询待审核的
    query.descending('createdAt');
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
        realName: record.get('realName') || '',
        idCard: record.get('idCard') || '',
        disabilityType: record.get('disabilityType') || '',
        certType: record.get('certType') || '',
        idCardFront: record.get('idCardFront') ? record.get('idCardFront').url() : '',
        idCardBack: record.get('idCardBack') ? record.get('idCardBack').url() : '',
        certImage: record.get('certImage') ? record.get('certImage').url() : '',
        status: record.get('status') || 'pending',
        createdAt: record.createdAt
      };
    });
    
    return { success: true, data: { list, total, page, pageSize } };
  } catch (error) {
    console.error('获取认证列表失败:', error);
    return { success: false, message: '获取失败', data: { list: [], total: 0, page: 1, pageSize: 10 } };
  }
}

/**
 * 审核通过认证申请
 * @param {string} recordId - 认证记录ID
 * @param {string} userId - 用户ID
 * @param {string} certType - 认证类型
 * @param {string} disabilityType - 残障类型（残障认证时）
 */
export async function approveCertification(recordId, userId, certType, disabilityType) {
  try {
    // 更新认证记录状态
    const record = AV.Object.createWithoutData('Certification', recordId);
    record.set('status', 'approved');
    await record.save();
    
    // 更新用户认证状态
    const user = AV.Object.createWithoutData('_User', userId);
    user.set('certificationStatus', 'approved');
    if (certType === 'disabled' && disabilityType) {
      user.set('disabilityType', disabilityType);
    } else if (certType === 'volunteer') {
      user.set('userType', 'volunteer');
    }
    await user.save();
    
    // 记录操作日志
    const adminInfo = JSON.parse(localStorage.getItem('adminInfo') || '{}');
    const OperationLog = AV.Object.extend('OperationLog');
    const log = new OperationLog();
    log.set('adminName', adminInfo.name || '管理员');
    log.set('content', `审核通过${certType === 'disabled' ? '残障' : '志愿者'}认证(${user.get('username')})`);
    log.set('operationTime', new Date());
    await log.save();
    
    return { success: true };
  } catch (error) {
    console.error('审核通过失败:', error);
    return { success: false, message: '操作失败' };
  }
}

/**
 * 驳回认证申请
 * @param {string} recordId - 认证记录ID
 * @param {string} userId - 用户ID
 */
export async function rejectCertification(recordId, userId) {
  try {
    // 更新认证记录状态
    const record = AV.Object.createWithoutData('Certification', recordId);
    record.set('status', 'rejected');
    await record.save();
    
    // 更新用户认证状态
    const user = AV.Object.createWithoutData('_User', userId);
    user.set('certificationStatus', 'rejected');
    await user.save();
    
    // 记录操作日志
    const adminInfo = JSON.parse(localStorage.getItem('adminInfo') || '{}');
    const OperationLog = AV.Object.extend('OperationLog');
    const log = new OperationLog();
    log.set('adminName', adminInfo.name || '管理员');
    log.set('content', `驳回认证申请(${user.get('username')})`);
    log.set('operationTime', new Date());
    await log.save();
    
    return { success: true };
  } catch (error) {
    console.error('驳回失败:', error);
    return { success: false, message: '操作失败' };
  }
}