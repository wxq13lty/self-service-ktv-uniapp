
import { request } from '@/utils/request'

// 歌手列表查询
interface SingerListParams {
    pageNo?: number
    pageSize?: number,
    roomId?: string,
    typeId?: string,
    name?: string,
}
export function getSingerList(params: SingerListParams) {
    return request('POST', '/app-api/user/dianGe/getSingerList', params)
}
//获取歌曲列表  
interface SongListParams {
    pageNo?: number
    pageSize?: number,    
    name?: string,
    singerName?: string,
    roomId?: string,
}
export function getSongList(params: SongListParams) {
    return request('POST', '/app-api/user/dianGe/getSongList', params)
}
//歌曲控制
interface SongControlParams {    
    type:string,
    songId?: string,
    songFilename?: string,
    uid?: string,
    roomId?: string,
}
export function songControl(params: SongControlParams) {
    return request('POST', '/app-api/user/dianGe/songCommand', params)
}
//获取以点歌的歌曲列表
interface RequestedSongListParams {
    roomId?: string,
}
export function getRequestedSongList(params: RequestedSongListParams) {
    return request('POST', '/app-api/user/dianGe/getCurrentSongList', params)
}
//获取歌手分类
interface SingerTypeListParams {
    roomId?: string,
}
export function getSingerTypeList(params: SingerTypeListParams) {
    return request('GET', '/app-api/user/dianGe/getSingerTypeList', params)
}
//播放控制
interface PlayControlParams {
    /**
     * 控制类型
     * 1 重唱 2 原伴唱 3 切歌 4 暂停/播放 5 音量加 6 音量减 7 麦克风加 8 麦克风减
     * 9 静音 42 静音关 10 演唱模式-专业 11 演唱模式-标准 12 演唱模式-K歌
     * 13 演唱模式-剧院 14 打乱已点 15 原调 16 升调 17 降调 18 评分开 41 评分关
     * 19 转播开 20 转播关 21 混响加 22 混响减
     * 灯光：31 柔和 32 明亮 33 动感 34 抒情 35 浪漫 36 全开
     */
    type: string;
    roomId?: string,
}
export function playControl(params: PlayControlParams) {
    return request('POST', '/app-api/user/dianGe/sendCommand', params)
}
//获取歌单列表
interface PlaylistListParams {
    roomId?: string,
}
export function getPlaylistList(params: PlaylistListParams) {
    return request('GET', '/app-api/user/dianGe/getSongClassList', params)
}
