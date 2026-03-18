<script lang="ts" setup>
import { onLoad } from '@dcloudio/uni-app'
import { ref } from 'vue'

const text = ref('')
function fetchArticle() { }

const title = ref('')
onLoad((option) => {
  title.value = option?.title || ' '
  fetchArticle()
})
</script>

<template>
  <navbar :title="title" />
  <view class="page-wrapper">
    <rich-text preview :nodes="text" class="ql-editor" />
  </view>
</template>

<style lang="scss">
/* 导入quill富文本样式 */
@import '@/static/style/quill.core.css';
@import '@/static/style/quill.snow.css';
@import '@/static/style/quill.bubble.css';
</style>

<style lang="scss" scoped>
.page-wrapper {
  min-height: calc(100vh - $navbar-height);
  padding: 0 15px;
  padding-bottom: max(env(safe-area-inset-bottom), 15px);
  box-sizing: border-box;
  background-color: white;

  color: #333333;
  font-size: 14px;
}
</style>
