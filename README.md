# 北京中关村学院

Campus Games 地图，接口 v1。编辑 `src/maps/zgca/`，入口为 `map.json`。

## 致谢与来源

本地图基于 [liwenyu2002](https://github.com/liwenyu2002) 创作的[《北京中关村学院 · 大牛房校园漫游》](https://github.com/liwenyu2002/zgca-campus-3d)制作。感谢作者授权 Campus Games 使用并公开发布校园实时模型及配图。

Campus Games 团队在原作基础上适配了游戏的渲染和步行系统，并补建了 C2 学生公寓的室内空间、门和交互式电梯。

[体验原作](https://liwenyu2002.github.io/zgca-campus-3d/) · [原作源码](https://github.com/liwenyu2002/zgca-campus-3d) · [引用版本与素材署名](src/maps/zgca/CREDITS.md)

## v1.2.0 · 晴日漫游

现有 32 个地标。入口、连桥、报告厅、下沉庭院等地点会按场景切换步行视角。打开校园后可直接选择地标，也可在启动网址末尾加 `#zgca/gate`、`#zgca/d5hall`、`#zgca/d3hall` 或 `#zgca/tea`。各视点均可继续移动。原作的固定光追全景请前往上方的原作链接查看。

本版使用平台的可选场景接口 `nativeLighting`、`createRenderPass`、`animated` 和 `placeFov`。旧平台仍可读取地图，但会沿用平台默认光照和镜头。更新地图时请同时核对平台版本。测试时建议检查玻璃幕墙、遮阳格栅、楼梯踏步和手机旋转后的视场角。

## C2 学生公寓

可从[C2 正门](https://campusgames.github.io/campus-games/#zgca/c2)、[一层大厅](https://campusgames.github.io/campus-games/#zgca/c2-hall)、[三层走廊](https://campusgames.github.io/campus-games/#zgca/c2-third)、[三层公共区](https://campusgames.github.io/campus-games/#zgca/c2-lounge)或[三层电梯厅](https://campusgames.github.io/campus-games/#zgca/c2-lift)进入。走近交互位置，按 F 或点击操作提示开门、呼叫电梯。在轿厢内选择楼层。

## 本地开发

使用 Node.js 22.13 或更新版本。在支持作品接口 v1 的平台源码中执行一次 `npm ci`，通过环境变量 `CAMPUS_GAMES_ROOT` 指向该平台目录，也可将平台放在本仓库下的 `engine/`。

- `npm test` 校验作品，运行本仓库的测试并检查网页打包。
- `npm start` 本地预览当前快照，更改源文件后重新启动。
- `npm run build` 输出 `dist-content/`，含网页和可断网运行的 `campus-games.html`。

作品只包含自身源码。构建时平台在临时目录挂载作品，保留对平台公共模块的相对引用。单独试玩玩法时使用银杏书院。请勿把本机覆盖包提交到仓库。

发布流程见 [发布说明](PUBLISH.md)。代码的 MIT 许可不覆盖第三方素材。请阅读 [来源和适用范围](src/maps/zgca/CREDITS.md)。
