/**
 * 上传文件到LeanCloud
 * @param {File} file - 文件对象
 * @returns {Promise<Object>} 返回包含url, id的对象
 */
export async function uploadToLeanCloud(file) {
  try {
    const avFile = new AV.File(file.name, file);
    const savedFile = await avFile.save();
    return {
      success: true,
      data: {
        url: savedFile.url(),
        id: savedFile.id,
        name: savedFile.get('name')
      }
    };
  } catch (error) {
    return { success: false, message: '上传失败' };
  }
}