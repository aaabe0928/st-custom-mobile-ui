# st-custom-mobile-ui
# SillyTavern 手机端翻页手册美化扩展

一套适用于 **SillyTavern（酒馆）1.19.0 手机端** 的轻量美化配套扩展，需配合主题 CSS 一起使用。

## 效果特点

- **扁平化消息头部**：左侧为可点击翻页的多图手册（高度自动跟随底图）+ 右侧为原比例无圆角底图；隐藏原生头像，将名字、时间、生成耗时/Token/楼层右对齐整合在底图右下角。
- **极简浅灰顶栏与底栏**：顶栏重画纯 SVG 图标；底栏重组为「左侧菜单与魔法棒 + 中间白色圆角搜索框（放大镜发送键内置于左侧）+ 右侧扩展按钮」。
- **全站灰白色调统一**：正文块整体对称居中且文字左对齐；背景通透无遮罩；设置抽屉与弹窗统一为柔和灰白色调。
- **随美化自动切换**：切换到其他美化主题时，本扩展会自动检测并还原酒馆原本的布局，无需手动卸载或关闭扩展。

---

## 安装教程

### 1. 安装配套扩展
1. 打开酒馆顶栏 **扩展（方块图标）→ 安装扩展（Install extension）**。
2. 在链接输入框中粘贴本仓库地址：
   https://github.com/aaabe0928/st-custom-mobile-ui
3. 点击 **安装（Install）**，安装成功后彻底刷新酒馆页面。

### 2. 导入配套主题与 CSS
1. 下载本仓库（或发布帖）提供的主题 `.json` 文件。
2. 打开酒馆 **用户设置 → 主题（UI Themes）→ 导入（Import）**，选择该 `.json` 文件导入并切换启用。

### 3. 开启消息信息显示（必做）
为了在底图右下角完整显示生成耗时、Token 和楼层，请在酒馆 **用户设置（User Settings）** 中勾选以下三项：
- 消息计时器（Message Timer）
- 消息 Token 计数（Token Counter）
- 消息编号（Message ID）

---

## 自定义修改（换图 / 改输入栏文案）

如需更换底图、翻页手册图片或输入框提示文案，只需修改扩展目录中的 `index.js`，无需改动 CSS。

文件路径：`SillyTavern/data/default-user/extensions/st-custom-mobile-ui/index.js`

打开 `index.js`，修改最顶部的链接与文字后保存，刷新酒馆即可生效：

    // 右侧底图链接
    const BANNER_IMAGE = 'https://img.baibai.cv/f/37wzCe/IMG_20261127_203500.jpg';

    // 左侧可翻页手册图片（支持增减张数，点击循环翻页）
    const FLIPBOOK_IMAGES = [
        'https://img.baibai.cv/f/XQ2yHd/IMG_20261127_203813.jpg',
        'https://img.baibai.cv/f/B2mYhX/IMG_20261127_203823.jpg',
        'https://img.baibai.cv/f/AnDLuX/IMG_20261127_203846.jpg'
    ];

    // 输入框提示文案
    const INPUT_PLACEHOLDER = '搜索或输入你想说的话...';

---

## 隐私与安全说明

- 本扩展为纯前端界面排版脚本，不包含任何数据上传、统计或收集行为，不接触任何 API Key 或敏感数据。
- 如遇更新后样式未生效，请清理手机浏览器网页缓存或彻底重启酒馆。
