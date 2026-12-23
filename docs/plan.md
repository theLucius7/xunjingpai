# 开发计划

> 开发前定下的规划，写于 2026-12-23。功能和技术方案都已实现，写在 [README](../README.md) 里；这里只留范围、过关标准和答辩安排。

## 1. 范围

**使用者**：油田一线巡检人员，尤其是经验不足的新员工。班组长或安全员通过统计页了解整改情况。

**做**

- 四个页面：记录列表、新建巡检、记录详情、统计。
- 四种状态：加载、空态、错误、确认。
- 一条完整的主流程，能在真机上走通。

**不做**

- 登录和多角色权限。
- 后端服务器、地图、推送。
- 流式输出、示功图识别。主流程稳定后再考虑。

**界面约定**

- 界面以黑白灰为主，红色和橙色只用于风险等级和删除操作。
- 风险等级始终带“高 / 中 / 低”文字，不只靠颜色区分。
- 主要按钮放在屏幕下半部，方便单手操作。
- AI 的结果必须经人工核对才能保存。

## 2. 阶段和过关标准

代码都已合并到 `main`。在手机上按过关标准验收通过一个阶段，才勾选一个。

- [ ] **阶段 0 排雷**：空项目上真机，调通识图接口
  - 过关标准：iPhone 上能用 Expo Go 打开应用；电脑的终端打印出模型返回并解析成功的 JSON
- [ ] **阶段 1 骨架**：四个页面、两个 Tab 和页面间跳转
  - 过关标准：四个页面能来回跳；APK 能装到安卓机上打开
- [ ] **阶段 2 数据**：记录的类型定义、store、本地持久化
  - 过关标准：关掉应用重开，数据还在；改一条记录的状态，三个页面同步变化
- [ ] **阶段 3 拍照**：拍照和选图、压缩、存进应用目录、权限被拒时的提示
  - 过关标准：拍一张能看到预览；拒绝权限时有明确提示
- [ ] **阶段 4 AI**：分析、结果可修改、确认保存；失败时重试或手动填写
  - 过关标准：真实拍照一路走到保存；开飞行模式能看到错误态，手动填写也能保存
- [ ] **阶段 5 闭环**：标记已整改、删除、确认弹层、空态、统计
  - 过关标准：按[演示顺序](code-guide.md#4-演示)完整走一遍
- [ ] **阶段 6 收尾**：文档、真机截图、问题日志、最终 APK、彩排
  - 过关标准：用安卓 APK 连续两次在 3 分钟内走完演示；答得上模拟答辩的追问

## 3. 答辩安排

答辩时间是 2026 年 12 月 29 日（周二）。提前 48 小时冻结，也就是从 12 月 27 日（周日）起：不改功能、不升级依赖、不更新 Expo Go。

| 用途 | 设备 | 说明 |
|---|---|---|
| 日常开发 | iPhone + Expo Go | 改完代码马上能看到效果 |
| 答辩演示 | 安卓手机 + APK | 不依赖电脑、Wi-Fi 和 Expo Go 的版本 |
| 答辩备用 | iPhone + Expo Go | 安卓机出问题时使用 |

## 参考资料

- Expo SDK 58 发布说明：https://expo.dev/changelog/sdk-58
- Expo SDK 59 beta 发布说明（Expo Go 的升级时间）：https://expo.dev/changelog/sdk-59-beta
- Expo Go 在 iPhone 真机上需要登录：https://docs.expo.dev/troubleshooting/expo-go-sign-in-required/
- Expo Go 连不上开发服务器的排查：https://docs.expo.dev/troubleshooting/development-server-connection/
- 用 EAS Build 打安卓 APK：https://docs.expo.dev/build-reference/apk/
- 智谱 GLM-4.6V-Flash 文档（主模型）：https://docs.bigmodel.cn/cn/guide/models/free/glm-4.6v-flash
- 智谱 GLM-4.1V-Thinking-Flash 文档（备用模型）：https://docs.bigmodel.cn/cn/guide/models/free/glm-4.1v-thinking-flash
- 智谱的限流说明，1302 和 1305 的区别：https://docs.bigmodel.cn/cn/api/rate-limit
