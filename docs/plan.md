# 开发计划

开发前定下的规划，写于 2026-12-23；12 月 26 日按[结课方案](rubric.md#结课方案)补了第 7、8 阶段。功能和技术方案都已实现，见 [README](../README.md)。

## 范围

**使用者**：油田一线巡检人员，尤其是经验不足的新员工。班组长或安全员通过统计页了解巡检和整改情况。

**做**

- 九个页面、三条完整流程：巡检上报、离线暂存、整改跟踪。
- 四种状态：加载、空态、错误、确认。
- 除 AI 分析外，没有网络也能用。
- 只申请相机权限，拒绝之后仍然能巡检。

**不做**

- 登录和多角色权限。
- 后端服务器、地图和定位、推送。
- 流式输出、示功图识别。

## 界面约定

- 界面以黑白灰为主，红色和橙色只用于风险等级和删除操作。
- 风险等级始终带“高 / 中 / 低”文字，不只靠颜色区分。
- 主要按钮放在屏幕下半部，方便单手操作。
- AI 的结果必须经人工核对才能保存。
- 逐项检查不提供“全部正常”，每一项都要自己选。

## 阶段

| 阶段 | 内容 |
|---|---|
| 0 排雷 | 空项目，调通识图接口 |
| 1 骨架 | 四个页面、两个 Tab 和页面间跳转 |
| 2 数据 | 记录的类型定义、store、本地持久化 |
| 3 拍照 | 拍照和选图、压缩、存进应用目录、权限被拒时的提示 |
| 4 AI | 分析、结果可修改、确认保存；失败时重试或手动填写 |
| 5 闭环 | 标记已整改、删除、确认弹层、空态、统计 |
| 6 收尾 | 文档、问题日志、打包说明 |
| 7 结课 | 今日巡检、扫码、逐项检查、待分析四页；项目文档；视频分镜 |
| 8 定稿 | API Key 改为在设置页填写；重新检查时，还没整改的不用重报；本地记录损坏时先备份；Tab 上显示待分析的张数；加第五处巡检点；修好大字号和导航键的显示 |

代码都已写完。[安卓真机记录](testing.md#安卓真机记录)列出了 1.2.0 已验证的页面。完整流程和 iPhone 仍需按[真机验收步骤](testing.md#真机验收步骤)检查。

## 时间安排

| 时间 | 做什么 |
|---|---|
| 1.2.0 合并之后 | [真机验收](testing.md#真机验收步骤)，发现问题就修 |
| 录视频之前 | 冻结：不改功能、不升级依赖、不更新 Expo Go。视频里演示的和提交的代码必须一致 |
| 2026 年 12 月 29 日（周二） | 第 12 次课“项目答辩与发布部署”。结课方案没有写现场答辩，以老师通知为准 |
| 2027 年 1 月 5 日 23:55 | 超星提交截止，逾期视为旷考。要交什么见[提交和录视频](submission.md) |

| 用途 | 设备 | 说明 |
|---|---|---|
| 日常开发 | iPhone + Expo Go | 改完代码马上能看到效果 |
| 录视频和答辩 | 安卓手机 + 安装包 | 不依赖电脑、Wi-Fi 和 Expo Go 的版本，断网也能打开 |
| 备用 | iPhone + Expo Go | 安卓机出问题时使用 |

## 参考资料

- [Expo SDK 58 发布说明](https://expo.dev/changelog/sdk-58)
- [Expo SDK 59 beta 发布说明（Expo Go 的升级时间）](https://expo.dev/changelog/sdk-59-beta)
- [Expo Go 在 iPhone 真机上需要登录](https://docs.expo.dev/troubleshooting/expo-go-sign-in-required/)
- [Expo Go 连不上开发服务器的排查](https://docs.expo.dev/troubleshooting/development-server-connection/)
- [expo-camera 文档（扫码）](https://docs.expo.dev/versions/v58.0.0/sdk/camera/)
- [用 EAS Build 打安卓安装包](https://docs.expo.dev/build-reference/apk/)
- [智谱 GLM-4.6V-Flash 文档（主模型）](https://docs.bigmodel.cn/cn/guide/models/free/glm-4.6v-flash)
- [智谱 GLM-4.1V-Thinking-Flash 文档（备用模型）](https://docs.bigmodel.cn/cn/guide/models/free/glm-4.1v-thinking-flash)
- [智谱的限流说明，1302 和 1305 的区别](https://docs.bigmodel.cn/cn/api/rate-limit)
