// src/utils/helpers.js

/**
 * 手机号脱敏：显示前3位 + **** + 后4位
 * @param {string} phone - 手机号
 * @returns {string} 脱敏后的手机号
 */
export function maskPhone(phone) {
  if (!phone || phone.length < 11) return phone;
  return phone.substring(0, 3) + '****' + phone.substring(7);
}

/**
 * 格式化日期为 YYYY-MM-DD
 * @param {string|Date} dateStr - 日期字符串或 Date 对象
 * @returns {string}
 */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/**
 * 格式化日期时间为 YYYY-MM-DD HH:mm:ss
 * @param {string|Date} dateStr - 日期字符串或 Date 对象
 * @returns {string}
 */
export function formatDateTime(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return `${formatDate(date)} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`;
}

/**
 * 截断文本并添加省略号
 * @param {string} text - 原始文本
 * @param {number} maxLen - 最大长度
 * @returns {string}
 */
export function truncateText(text, maxLen = 30) {
  if (!text) return '';
  return text.length > maxLen ? text.substring(0, maxLen) + '...' : text;
}

/**
 * 残障类型映射（后端存储值 → 中文展示）
 * @param {string} type - 原始类型值
 * @returns {string} 中文名称
 */
export function getDisabilityLabel(type) {
  switch (type) {
    case 'visual': return '视力残障';
    case 'hearing': return '听力残障';
    case 'physical': return '肢体残障';
    default: return type || '-';
  }
}

/**
 * 认证状态映射
 */
export function getCertStatusLabel(status) {
  switch (status) {
    case 'pending': return '待审核';
    case 'approved': return '已通过';
    case 'rejected': return '已驳回';
    default: return status || '-';
  }
}

/**
 * 生成唯一 ID（简单实现）
 */
export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

/**
 * 深拷贝对象
 */
export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}