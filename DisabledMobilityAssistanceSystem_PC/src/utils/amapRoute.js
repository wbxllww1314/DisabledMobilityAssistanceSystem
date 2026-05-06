/**
 * 使用高德地图进行步行路线规划
 * @param {AMap.Map} map - 地图实例
 * @param {Array} start - [lng, lat]
 * @param {Array} end - [lng, lat]
 * @returns {Promise} 路线结果
 */
export function planWalkingRoute(map, start, end) {
  return new Promise((resolve, reject) => {
    const walking = new AMap.Walking({
      map: map,
      hideMarkers: true
    });
    walking.search(start, end, (status, result) => {
      if (status === 'complete' && result.info === 'OK') {
        resolve(result);
      } else {
        reject(result);
      }
    });
  });
}

/**
 * 驾车路线规划（用于考察无障碍停车场等）
 */
export function planDrivingRoute(map, start, end) {
  return new Promise((resolve, reject) => {
    const driving = new AMap.Driving({
      map: map,
      hideMarkers: true,
      policy: AMap.DrivingPolicy.LEAST_TIME
    });
    driving.search(start, end, (status, result) => {
      if (status === 'complete' && result.info === 'OK') {
        resolve(result);
      } else {
        reject(result);
      }
    });
  });
}

/**
 * 无障碍路线规划：根据残障类型调整策略
 * - 视力残障：优先选择有盲道的路线（高德暂不支持，可先使用步行路线）
 * - 听力残障：正常步行路线，增加图文放大
 * - 肢体残障：避开天桥/地下通道，优先平地，使用驾车路线替代或步行+避开阶梯（通过自定义避开道路）
 * 本函数使用步行路线作为基础，后续可结合避开路段实现
 */
export async function planAccessibleRoute(map, start, end, disabilityType) {
  try {
    if (disabilityType === 'physical') {
      // 肢体残障：调用驾车路线（因为驾车会避开步道和天桥）
      // 或使用步行路线并排除天桥（需额外处理，此处先使用驾车）
      return await planDrivingRoute(map, start, end);
    } else {
      return await planWalkingRoute(map, start, end);
    }
  } catch (error) {
    console.error('路线规划失败:', error);
    return null;
  }
}
import AMapLoader from '@amap/amap-jsapi-loader';

let map;

async function initMap() {
  const AMap = await AMapLoader.load({...});
  map = new AMap.Map(...);
}

async function handleRouteSearch(startAddr, endAddr) {
  // 调用地理编码获取经纬度
  const geocoder = new AMap.Geocoder();
  // ... 省略地理编码过程，假设得到 startLngLat 和 endLngLat
  const route = await planAccessibleRoute(map, startLngLat, endLngLat, 'visual');
  // 结果会直接绘制在地图上
}