# 用 CSS Grid 写一个会自己换行的布局
2026-10-09 | CSS,前端
用 auto-fit 和 minmax 让卡片随容器宽度自动排列。

一个相册组件要同时放在正文和侧栏里。两个位置的屏幕宽度相同，可用空间却差很多。这时候可以直接让容器决定列数。

```css
.gallery {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
}
```

每一列至少需要 240 像素，剩余空间由各列均分。容器只有 200 像素时，内层的 min 会把下限降到容器宽度，避免页面出现横向滚动。

试着只留一张图片。如果希望它保持原来的列宽，可以把 auto-fit 换成 auto-fill，让空轨道也占据空间。
