import { uploadFile as uploadFileRequest } from '@/utils/request'
/**
 * 上传文件
 */
export function uploadFile(filePath: string, directory: string = 'image') {
  return uploadFileRequest(`/app-api/infra/file/upload?directory=${directory}`, filePath)
}
