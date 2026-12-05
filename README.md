# 耶稣生平 · The Life of Jesus

沉浸式长滚动网站（静态页面，无需构建）。依四福音书叙述耶稣的一生，十八个电影般的场景，Lenis 平滑滚动 + GSAP ScrollTrigger 驱动动画。

- 线上：https://angeltsien.github.io/jesus-life/
- 经文：《和合本》（Chinese Union Version，公有领域）
- 画面：全部由代码绘制（SVG / CSS / Canvas），无任何外部或受版权图片
- 依赖（已内置于 `vendor/`）：GSAP 3.12.5 · ScrollTrigger · Lenis 1.1.13
- 本地预览：`python3 -m http.server 8765`，打开 http://localhost:8765/
- 测试：`python3 tests/test.py all`（Playwright，WebKit iPad/iPhone 视口 + Chromium，截图存入 `shots/`）

结构：`index.html` · `css/style.css` · `js/data.js`（章节与经文）· `js/scenes.js`（场景绘制）· `js/app.js`（动画、导航、粒子）
