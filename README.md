# 北京中关村学院

Campus Games 地图，接口 v1。编辑 `src/maps/zgca/`，入口为 `map.json`。

## v1.1.0 · C2 学生公寓

本版共 17 个地标。可从[C2 正门](https://campusgames.github.io/campus-games/#zgca/c2)、[一层大厅](https://campusgames.github.io/campus-games/#zgca/c2-hall)、[三层走廊](https://campusgames.github.io/campus-games/#zgca/c2-third)、[三层公共区](https://campusgames.github.io/campus-games/#zgca/c2-lounge)或[三层电梯厅](https://campusgames.github.io/campus-games/#zgca/c2-lift)进入。走近交互位置，按 F 或点击操作提示开门、呼叫电梯。在轿厢内选择楼层。

## 本地开发

使用 Node.js 22.13 或更新版本。在支持作品接口 v1 的平台源码中执行一次 `npm ci`，通过环境变量 `CAMPUS_GAMES_ROOT` 指向该平台目录，也可将平台放在本仓库下的 `engine/`。

- `npm test` 校验作品，运行本仓库的测试并检查网页打包。
- `npm start` 本地预览当前快照，更改源文件后重新启动。
- `npm run build` 输出 `dist-content/`，含网页和可断网运行的 `campus-games.html`。

作品只包含自身源码。构建时平台在临时目录挂载作品，保留对平台公共模块的相对引用。单独试玩玩法时使用银杏书院。请勿把本机覆盖包提交到仓库。

发布流程见 [发布说明](PUBLISH.md)。代码的 MIT 许可不覆盖第三方素材。请阅读 [来源和适用范围](src/maps/zgca/CREDITS.md)。
