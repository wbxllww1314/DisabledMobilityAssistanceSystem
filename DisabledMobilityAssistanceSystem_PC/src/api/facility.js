// src/api/facility.js
import AV from '../utils/leancloud';

/**
 * 获取所有无障碍设施
 * @returns {Promise<{success: boolean, data: { list: Array }, message?: string}>}
 */
export async function getFacilityList() {
  try {
    const query = new AV.Query('Facility');
    query.descending('updatedAt');
    const facilities = await query.find();

    const list = facilities.map(f => ({
      id: f.id,
      name: f.get('name') || '',
      type: f.get('type') || '',
      latitude: f.get('latitude') || 0,
      longitude: f.get('longitude') || 0,
      address: f.get('address') || '',
      status: f.get('status') || 'normal',
      description: f.get('description') || '',
      createdAt: f.createdAt,
      updatedAt: f.updatedAt
    }));

    return { success: true, data: { list } };
  } catch (error) {
    console.error('获取设施列表失败:', error);
    return { success: false, message: '获取设施列表失败', data: { list: [] } };
  }
}

/**
 * 新增无障碍设施
 * @param {Object} facilityData - { name, type, latitude, longitude, address, description }
 * @returns {Promise<{success: boolean, message?: string}>}
 */
export async function createFacility(facilityData) {
  try {
    const Facility = AV.Object.extend('Facility');
    const facility = new Facility();
    facility.set('name', facilityData.name);
    facility.set('type', facilityData.type);
    facility.set('latitude', facilityData.latitude);
    facility.set('longitude', facilityData.longitude);
    facility.set('address', facilityData.address || '');
    facility.set('description', facilityData.description || '');
    facility.set('status', 'normal');
    await facility.save();

    await addOperationLog(`新增无障碍设施 (${facilityData.name})`);
    return { success: true };
  } catch (error) {
    console.error('新增设施失败:', error);
    return { success: false, message: '新增设施失败' };
  }
}

/**
 * 更新无障碍设施
 * @param {string} facilityId - 设施ID
 * @param {Object} updateData - 要更新的字段
 * @returns {Promise<{success: boolean, message?: string}>}
 */
export async function updateFacility(facilityId, updateData) {
  try {
    const facility = AV.Object.createWithoutData('Facility', facilityId);
    if (updateData.name !== undefined) facility.set('name', updateData.name);
    if (updateData.type !== undefined) facility.set('type', updateData.type);
    if (updateData.latitude !== undefined) facility.set('latitude', updateData.latitude);
    if (updateData.longitude !== undefined) facility.set('longitude', updateData.longitude);
    if (updateData.address !== undefined) facility.set('address', updateData.address);
    if (updateData.description !== undefined) facility.set('description', updateData.description);
    if (updateData.status !== undefined) facility.set('status', updateData.status);
    await facility.save();

    await addOperationLog(`编辑无障碍设施 (ID: ${facilityId})`);
    return { success: true };
  } catch (error) {
    console.error('更新设施失败:', error);
    return { success: false, message: '更新设施失败' };
  }
}

/**
 * 删除无障碍设施
 * @param {string} facilityId - 设施ID
 * @returns {Promise<{success: boolean, message?: string}>}
 */
export async function deleteFacility(facilityId) {
  try {
    const facility = AV.Object.createWithoutData('Facility', facilityId);
    await facility.destroy();

    await addOperationLog(`删除无障碍设施 (ID: ${facilityId})`);
    return { success: true };
  } catch (error) {
    console.error('删除设施失败:', error);
    return { success: false, message: '删除设施失败' };
  }
}

/**
 * 添加操作日志（内部复用）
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
    console.error('记录日志失败:', error);
  }
}