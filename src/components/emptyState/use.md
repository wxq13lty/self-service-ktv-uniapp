imageUrl:占位图片地址,在父组件中需要先引入本地图片路径，然后再传递过来
text：占位文字
```
import customEmptyImg from '@/static/image/my/custom-null.png'
<EmptyState imageUrl="customEmptyImg" text="该手机号不存在，是否创建用户" />