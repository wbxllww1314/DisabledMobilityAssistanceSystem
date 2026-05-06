javascript
// LeanCloud SDK 初始化配置
import AV from 'leancloud-storage';

// 初始化LeanCloud应用
// 请替换为您在LeanCloud控制台创建应用后获取的AppID和AppKey
AV.init({
  appId: 'YOUR_LEANCLOUD_APP_ID',      // 替换为您的AppID
  appKey: 'YOUR_LEANCLOUD_APP_KEY',    // 替换为您的AppKey
  serverURL: 'https://YOUR_API_DOMAIN.lncldglobal.com'  // 替换为您的API域名
});

// 设置为生产环境
AV.setProduction(false);

export default AV;