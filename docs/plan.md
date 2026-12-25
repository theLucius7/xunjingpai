# 开发计划

开发前定下的规划，写于 2026-12-23。功能和技术方案都已实现，见 [README](../README.md)。

## 范围

**使用者**：油田一线巡检人员，尤其是经验不足的新员工。班组长或安全员通过统计页了解整改情况。

**做**

- 四个页面：记录列表、新建巡检、记录详情、统计。
- 四种状态：加载、空态、错误、确认。
- 一条完整的主流程，能在真机上走通。

**不做**

- 登录和多角色权限。
- 后端服务器、地图、推送。
- 流式输出、示功图识别。主流程稳定后再考虑。

## 界面约定

- 界面以黑白灰为主，红色和橙色只用于风险等级和删除操作。
- 风险等级始终带“高 / 中 / 低”文字，不只靠颜色区分。
- 主要按钮放在屏幕下半部，方便单手操作。
- AI 的结果必须经人工核对才能保存。

## 阶段

七个阶段的代码都已合并到 `main`。每个阶段要通过哪几步真机验收才算过关，看[真机验收步骤](testing.md#真机验收步骤)里每一步的括号。

| 阶段 | 内容 |
|---|---|
| 0 排雷 | 空项目上真机，调通识图接口 |
| 1 骨架 | 四个页面、两个 Tab 和页面间跳转 |
| 2 数据 | 记录的类型定义、store、本地持久化 |
| 3 拍照 | 拍照和选图、压缩、存进应用目录、权限被拒时的提示 |
| 4 AI | 分析、结果可修改、确认保存；失败时重试或手动填写 |
| 5 闭环 | 标记已整改、删除、确认弹层、空态、统计 |
| 6 收尾 | 文档、真机截图、问题日志、最终安装包、彩排和模拟答辩 |

## 答辩安排

答辩时间是 2026 年 12 月 29 日（周二）。提前 48 小时冻结，也就是从 12 月 27 日（周日）起：不改功能、不升级依赖、不更新 Expo Go。

| 用途 | 设备 | 说明 |
|---|---|---|
| 日常开发 | iPhone + Expo Go | 改完代码马上能看到效果 |
| 答辩演示 | 安卓手机 + 安装包 | 不依赖电脑、Wi-Fi 和 Expo Go 的版本 |
| 答辩备用 | iPhone + Expo Go | 安卓机出问题时使用 |

## 参考资料

- [Expo SDK 58 发布说明](https://expo.dev/changelog/sdk-58)
- [Expo SDK 59 beta 发布说明（Expo Go 的升级时间）](https://expo.dev/changelog/sdk-59-beta)
- [Expo Go 在 iPhone 真机上需要登录](https://docs.expo.dev/troubleshooting/expo-go-sign-in-required/)
- [Expo Go 连不上开发服务器的排查](https://docs.expo.dev/troubleshooting/development-server-connection/)
- [用 EAS Build 打安卓安装包](https://docs.expo.dev/build-reference/apk/)
- [智谱 GLM-4.6V-Flash 文档（主模型）](https://docs.bigmodel.cn/cn/guide/models/free/glm-4.6v-flash)
- [智谱 GLM-4.1V-Thinking-Flash 文档（备用模型）](https://docs.bigmodel.cn/cn/guide/models/free/glm-4.1v-thinking-flash)
- [智谱的限流说明，1302 和 1305 的区别](https://docs.bigmodel.cn/cn/api/rate-limit)
