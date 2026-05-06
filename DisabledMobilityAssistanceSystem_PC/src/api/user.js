import AV from '../utils/leancloud';

/**
 * 获取用户列表（分页）
 * @param {Object} params - 查询参数
 * @param {number} params.page - 页码
 * @param {number} params.pageSize - 每页数量
 * @param {string} params.disabilityType - 残障类型筛选
 * @param {string} params.startDate - 注册开始日期
 * @param {string} params.endDate - 注册结束日期
 */
export async function getUserList({ page = 1, pageSize = 10, disabilityType = '', startDate = '', endDate = '' } = {}) {
  try {
    const query = new AV.Query('_User');
    query.equalTo('userType', 'disabled');  // 只查询残障用户
    query.descending('createdAt');
    
    // 筛选残障类型
    if (disabilityType && disabilityType !== '全部') {
      const typeMap = {
        '视力残障': 'visual',
        '听力残障': 'hearing',
        '肢体残障': 'physical'
      };
      query.equalTo('disabilityType', typeMap[disabilityType] || disabilityType);
    }
    
    // 筛选注册日期范围
    if (startDate) {
      query.greaterThanOrEqualTo('createdAt', new Date(startDate));
    }
    if (endDate) {
      const endDateTime = new Date(endDate + 'T23:59:59');
      query.lessThanOrEqualTo('createdAt', endDateTime);
    }
    
    // 计算总数
    const countQuery = new AV.Query('_User');
    countQuery.equalTo('userType', 'disabled');
    if (disabilityType && disabilityType !== '全部') {
      const typeMap = {
        '视力残障': 'visual',
        '听力残障': 'hearing',
        '肢体残障': 'physical'
      };
      countQuery.equalTo('disabilityType', typeMap[disabilityType] || disabilityType);
    }
    const total = await countQuery.count();
    
    // 分页查询
    query.skip((page - 1) * pageSize);
    query.limit(pageSize);
    const users = await query.find();
    
    const userList = users.map(user => ({
      id: user.id,
      username: user.get('username') || '',
      mobilePhoneNumber: user.get('mobilePhoneNumber') || '',
      realName: user.get('realName') || '',
      disabilityType: user.get('disabilityType') || '',
      certificationStatus: user.get('certificationStatus') || 'pending',
      status: user.get('status') || 'normal',
      helpRequestCount: user.get('helpRequestCount') || 0,
      createdAt: user.createdAt
    }));
    
    return {
      success: true,
      data: {
        list: userList,
        total: total,
        page: page,
        pageSize: pageSize
      }
    };
  } catch (error) {
    console.error('获取用户列表失败:', error);
    return { success: false, message: '获取失败', data: { list: [], total: 0, page: 1, pageSize: 10 } };
  }
}

/**
 * 获取用户详情
 * @param {string} userId - 用户ID
 */
export async function getUserDetail(userId) {
  try {
    const user = AV.Object.createWithoutData('_User', userId);
    await user.fetch();
    
    // 获取用户求助记录
    const helpQuery = new AV.Query('HelpRequest');
    helpQuery.equalTo('userId', user);
    helpQuery.descending('requestTime');
    helpQuery.include('volunteerId');
    const helpRecords = await helpQuery.find();
    
    const recordList = helpRecords.map(record => {
      const volunteer = record.get('volunteerId');
      let rescuePerson = '';
      const helpType = record.get('helpType');
      if (helpType === '110') {
        rescuePerson = '110';
      } else if (helpType === '120') {
        rescuePerson = '120';
      } else if (volunteer) {
        rescuePerson = '志愿者（' + (volunteer.get('realName') || volunteer.get('username') || '未知') + '）';
      } else {
        rescuePerson = '待分配';
      }
      
      return {
        id: record.id,
        requestTime: record.get('requestTime'),
        location: record.get('location'),
        address: record.get('address') || '',
        rescuePerson: rescuePerson,
        rescueStatus: record.get('rescueStatus') || 'pending'
      };
    });
    
    return {
      success: true,
      data: {
        id: user.id,
        username: user.get('username') || '',
        mobilePhoneNumber: user.get('mobilePhoneNumber') || '',
        realName: user.get('realName') || '',
        disabilityType: user.get('disabilityType') || '',
        certificationStatus: user.get('certificationStatus') || 'pending',
        status: user.get('status') || 'normal',
        helpRequestCount: user.get('helpRequestCount') || 0,
        avatar: user.get('avatar') ? user.get('avatar').url() : '',
        createdAt: user.createdAt,
        helpRecords: recordList
      }
    };
  } catch (error) {
    console.error('获取用户详情失败:', error);
    return { success: false, message: '获取失败' };
  }
}

/**
 * 重置用户密码（默认为6个8）
 * @param {string} userId - 用户ID
 */
export async function resetUserPassword(userId) {
  try {
    const user = AV.Object.createWithoutData('_User', userId);
    await user.fetch();
    
    // 修改密码为默认密码：6个8
    user.set('password', '888888');
    await user.save();
    
    const adminInfo = JSON.parse(localStorage.getItem('adminInfo') || '{}');
    // 使用静态方法添加操作日志
    const OperationLog = AV.Object.extend('OperationLog');
    const log = new OperationLog();
    log.set('adminName', adminInfo.name || '管理员');
    log.set('content', `重置用户(${user.get('username')})密码`);
    log.set('operationTime', new Date());
    await log.save();
    
    return { success: true, message: '密码已重置为：888888' };
  } catch (error) {
    console.error('重置密码失败:', error);
    return { success: false, message: '重置密码失败' };
  }
}

/**
 * 删除用户
 * @param {string} userId - 用户ID
 */
export async function deleteUser(userId) {
  try {
    const user = AV.Object.createWithoutData('_User', userId);
    await user.destroy();
    
    const adminInfo = JSON.parse(localStorage.getItem('adminInfo') || '{}');
    const OperationLog = AV.Object.extend('OperationLog');
    const log = new OperationLog();
    log.set('adminName', adminInfo.name || '管理员');
    log.set('content', `删除用户(ID:${userId})`);
    log.set('operationTime', new Date());
    await log.save();
    
    return { success: true };
  } catch (error) {
    console.error('删除用户失败:', error);
    return { success: false, message: '删除失败' };
  }
}