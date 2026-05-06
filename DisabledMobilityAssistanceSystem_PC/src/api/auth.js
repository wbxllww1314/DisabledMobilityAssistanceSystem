javascript
import AV from '../utils/leancloud';

/**
 * 管理员登录
 * @param {string} username - 管理员账号
 * @param {string} password - 管理员密码
 * @returns {Promise} 返回管理员信息
 */
export async function adminLogin(username, password) {
  try {
    // 查询Admin表验证管理员账号密码
    const query = new AV.Query('Admin');
    query.equalTo('username', username);
    query.equalTo('password', password);
    const admin = await query.first();
    
    if (admin) {
      // 记录操作日志
      await addOperationLog(admin.get('name') || '管理员', '登录系统');
      // 存储登录信息到本地
      localStorage.setItem('adminInfo', JSON.stringify({
        id: admin.id,
        username: admin.get('username'),
        name: admin.get('name') || '管理员',
        avatar: admin.get('avatar') ? admin.get('avatar').url() : '',
        role: admin.get('role')
      }));
      return {
        success: true,
        data: {
          id: admin.id,
          username: admin.get('username'),
          name: admin.get('name') || '管理员',
          avatar: admin.get('avatar') ? admin.get('avatar').url() : '',
          role: admin.get('role')
        }
      };
    } else {
      return { success: false, message: '账号或密码错误' };
    }
  } catch (error) {
    console.error('登录失败:', error);
    return { success: false, message: '登录失败，请重试' };
  }
}

/**
 * 修改管理员名称
 * @param {string} adminId - 管理员ID
 * @param {string} newName - 新名称
 */
export async function updateAdminName(adminId, newName) {
  try {
    const admin = AV.Object.createWithoutData('Admin', adminId);
    admin.set('name', newName);
    await admin.save();
    
    // 更新本地存储
    const adminInfo = JSON.parse(localStorage.getItem('adminInfo') || '{}');
    adminInfo.name = newName;
    localStorage.setItem('adminInfo', JSON.stringify(adminInfo));
    
    await addOperationLog(newName, '修改管理员名称');
    return { success: true };
  } catch (error) {
    console.error('修改名称失败:', error);
    return { success: false, message: '修改失败' };
  }
}

/**
 * 修改管理员密码
 * @param {string} adminId - 管理员ID
 * @param {string} oldPassword - 旧密码
 * @param {string} newPassword - 新密码
 */
export async function updateAdminPassword(adminId, oldPassword, newPassword) {
  try {
    const admin = AV.Object.createWithoutData('Admin', adminId);
    await admin.fetch();
    
    if (admin.get('password') !== oldPassword) {
      return { success: false, message: '旧密码不正确' };
    }
    
    admin.set('password', newPassword);
    await admin.save();
    
    const adminInfo = JSON.parse(localStorage.getItem('adminInfo') || '{}');
    await addOperationLog(adminInfo.name || '管理员', '修改密码');
    return { success: true };
  } catch (error) {
    console.error('修改密码失败:', error);
    return { success: false, message: '修改失败' };
  }
}

/**
 * 上传管理员头像
 * @param {string} adminId - 管理员ID
 * @param {File} file - 头像文件
 */
export async function uploadAdminAvatar(adminId, file) {
  try {
    const admin = AV.Object.createWithoutData('Admin', adminId);
    const avFile = new AV.File(file.name, file);
    await avFile.save();
    
    admin.set('avatar', avFile);
    await admin.save();
    
    // 更新本地存储
    const adminInfo = JSON.parse(localStorage.getItem('adminInfo') || '{}');
    adminInfo.avatar = avFile.url();
    localStorage.setItem('adminInfo', JSON.stringify(adminInfo));
    
    await addOperationLog(adminInfo.name || '管理员', '上传头像');
    return { success: true, data: { avatarUrl: avFile.url() } };
  } catch (error) {
    console.error('上传头像失败:', error);
    return { success: false, message: '上传失败' };
  }
}

/**
 * 添加操作日志
 * @param {string} adminName - 管理员名称
 * @param {string} content - 操作内容
 */
export async function addOperationLog(adminName, content) {
  try {
    const OperationLog = AV.Object.extend('OperationLog');
    const log = new OperationLog();
    log.set('adminName', adminName);
    log.set('content', content);
    log.set('operationTime', new Date());
    await log.save();
  } catch (error) {
    console.error('记录操作日志失败:', error);
  }
}

/**
 * 退出登录
 */
export function logout() {
  const adminInfo = JSON.parse(localStorage.getItem('adminInfo') || '{}');
  if (adminInfo.name) {
    addOperationLog(adminInfo.name, '退出登录');
  }
  localStorage.removeItem('adminInfo');
}