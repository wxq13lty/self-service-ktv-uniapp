<script setup lang="ts">
import { onLaunch,onShow,onHide } from '@dcloudio/uni-app'

onLaunch(() => {
  console.log("App Launch");
  
  // #ifdef H5
  // H5平台跳转到管理端首页（iframe嵌入模式除外）
  const isEmbed = window.location.search.includes('embed=true') || 
                  window.location.hash.includes('embed=true');
  if (!isEmbed) {
    // 管理端临时token（扫码登录实现前使用）
    uni.setStorageSync('token', '387aaa1c8a924bc19d6302c316d2414c');
    uni.reLaunch({
      url: '/pages/admin/index'
    });
    return;
  }
  // iframe嵌入模式下隐藏底部导航栏
  uni.hideTabBar({
    fail: () => {}
  });
  // CSS强制隐藏tabBar（兼容非tabBar页面）
  document.body.classList.add('embed-mode');
  // #endif
  
  // #ifdef MP-WEIXIN
  // 小程序平台隐藏TabBar
  uni.hideTabBar({
    fail: () => {}
  });
  // #endif
});
onShow(() => {
  console.log('App Show')
})
onHide(() => {
  console.log('App Hide')
})
</script>
<style>
/* iframe嵌入模式：隐藏底部导航栏 */
body.embed-mode .uni-tabbar,
body.embed-mode uni-tabbar,
body.embed-mode .tabbar-bottom,
body.embed-mode .uni-tabbar-bottom {
  display: none !important;
}
</style>
