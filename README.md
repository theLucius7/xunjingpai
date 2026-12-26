# 巡井拍

[![CI](https://github.com/theLucius7/xunjingpai/actions/workflows/ci.yml/badge.svg)](https://github.com/theLucius7/xunjingpai/actions/workflows/ci.yml)

拍一张井场照片，AI 识别安全隐患，人工核对后生成整改记录，并跟踪到整改完成。

<p align="center"><img src="docs/images/oilfield.jpg" width="100%" alt="荒野上成片的抽油机，由近到远有十几台"></p>

西南石油大学（SWPU）《移动应用开发》课程期末作业，2026 年 12 月 29 日答辩。用 Expo 开发，面向 iOS 和安卓。

> **当前状态**：代码已完成，在安卓模拟器和浏览器里测过。**真机还没有验收**，iPhone 和安卓手机上都没有运行过。测过什么、还要验收什么，见[测试与验收](docs/testing.md)。

[背景](#背景) · [功能](#功能) · [演示](#演示) · [快速开始](#快速开始) · [项目结构](#项目结构) · [技术架构](#技术架构) · [工程挑战](#工程挑战) · [已知局限](#已知局限) · [文档](#文档) · [AI 参与说明](#ai-参与说明) · [许可证](#许可证)

## 背景

油田的井分散在野外，巡检人员要逐口走到跟前检查：井口是否漏油，护栏和警示牌是否齐全，压力表、灭火器和电气线路是否正常。

<p align="center"><img src="docs/images/well-site.jpg" width="560" alt="一台抽油机，四周围着黄色护栏，护栏上挂着警示牌，旁边停着一辆沾满泥的皮卡"></p>

一线巡检人员（采油工、巡井工、站场值班员）会遇到三个问题：

- 新员工看到可疑情况，拿不准是不是隐患、有多严重。
- 靠手写或聊天群上报，描述不规范，记录零散。
- 隐患报上去之后，整改有没有完成，没有人跟踪。

巡井拍把这件事收成一条流程：**选井号 → 拍照 → AI 分析 → 人工核对 → 保存 → 标记已整改 → 统计**。

## 功能

- **AI 识别**：拍照或从相册选图，AI 给出隐患类别、风险等级、判断依据和整改建议。
- **人工核对**：AI 只给初稿，每一项都能改，点“确认保存”才会存下来。AI 认为没有隐患时不预填内容，由人决定要不要记录。
- **失败时也能记录**：断网、超时（30 秒）、两个识图模型都繁忙、返回内容不合格，页面都会写明原因。照片会保留，可以重试，也可以手动填写。
- **整改跟踪**：记录分为“待整改”和“已整改”。标记已整改和删除不能恢复，都要在确认框里再点一次。
- **统计**：整改率，以及按风险等级、按井号的分布。
- **异常提示**：没有相机权限、照片打不开、保存失败，都会弹出说明。

## 演示

九张截图按演示的顺序排列，一遍约 3 分钟，走完主流程和四种状态：加载、空态、错误、确认。

<table>
<tr>
<td width="33%" align="center"><img src="docs/screenshots/01-empty.jpg" width="200" alt="空的记录列表"><br>1 <b>空态</b>：还没有记录</td>
<td width="33%" align="center"><img src="docs/screenshots/02-pick.jpg" width="200" alt="选井号和拍照"><br>2 选井号，拍照或选图</td>
<td width="33%" align="center"><img src="docs/screenshots/03-analyzing.jpg" width="200" alt="等待 AI 分析"><br>3 <b>加载</b>：等 AI 分析</td>
</tr>
<tr>
<td align="center"><img src="docs/screenshots/04-review.jpg" width="200" alt="核对隐患信息"><br>4 核对，每一项都能改</td>
<td align="center"><img src="docs/screenshots/05-list.jpg" width="200" alt="记录列表"><br>5 保存后出现在列表里</td>
<td align="center"><img src="docs/screenshots/06-detail.jpg" width="200" alt="记录详情"><br>6 点进详情</td>
</tr>
<tr>
<td align="center"><img src="docs/screenshots/07-confirm.jpg" width="200" alt="标记已整改的确认框"><br>7 <b>确认</b>：标记已整改</td>
<td align="center"><img src="docs/screenshots/08-stats.jpg" width="200" alt="统计页"><br>8 统计跟着变</td>
<td align="center"><img src="docs/screenshots/09-failed.jpg" width="200" alt="分析失败"><br>9 <b>错误</b>：分析失败</td>
</tr>
</table>

<sub>2026 年 12 月 24 日由 Claude 在浏览器里运行应用时截取，还不是真机截图。照片是真实照片，AI 的结果由智谱接口返回，没有改动；井号是示例。更多说明见[测试与验收](docs/testing.md#截图说明)。</sub>

照片怎么准备、怎么回到空列表、接口繁忙怎么办，见[代码导读](docs/code-guide.md#演示)。

## 快速开始

需要 Node.js（22 版要 22.13 以上，24 版要 24.3 以上），手机上安装 Expo Go。

1. 下载代码，安装依赖：

   ```bash
   git clone https://github.com/theLucius7/xunjingpai.git
   cd xunjingpai
   npm ci
   ```

2. 在项目根目录新建 `.env.local`，写入智谱开放平台的 API Key。这个文件不会进入仓库。没有 Key 也能打开应用，只是 AI 分析会失败，要手动填写。

   ```
   EXPO_PUBLIC_ZHIPU_API_KEY=你的Key
   ```

3. 启动，用手机扫描终端里的二维码。iPhone 要先登录 Expo 账号。

   ```bash
   npx expo start
   ```

登录账号、手机连不上电脑、单独测试识图接口、打安卓安装包，见[运行和打包](docs/setup.md)。

## 项目结构

```
src/
├── app/            页面和跳转，以及只在一个页面里用的临时状态
│   ├── (tabs)/     记录列表、统计
│   ├── new.tsx     新建巡检
│   └── record/     记录详情
├── components/     只管显示，数据和点击后的动作由页面传进来
├── constants/      隐患类别、风险等级、井号、颜色和卡片样式
├── services/       请求 AI，压缩和存取照片
├── store/          唯一一份记录数据：修改、存盘、统计
└── utils/          时间的显示格式
assets/             图标、启动图和空态插图
docs/               文档、照片和截图
tools/              在电脑上单独测试识图接口的脚本
```

## 技术架构

| 用途 | 选型 |
|---|---|
| 框架 | React Native + Expo SDK 58（TypeScript） |
| 路由 | Expo Router，按文件组织页面 |
| 状态和本地保存 | Zustand + AsyncStorage |
| 拍照、压缩、存照片 | expo-image-picker、expo-image-manipulator、expo-file-system |
| AI 识别 | 智谱的两个免费识图模型：先用 GLM-4.6V-Flash，繁忙时换 GLM-4.1V-Thinking-Flash |

```mermaid
flowchart TD
  photo["拍照或选图"] --> compress["压缩照片<br>services/image.ts"]
  compress --> ai["AI 分析<br>services/ai.ts"]
  ai -->|成功| review["人工核对、修改<br>app/new.tsx"]
  ai -->|失败| failed["错误页，说明原因"]
  failed -->|重试| ai
  failed -->|手动填写| review
  review -->|确认保存| store[("唯一的记录数据<br>store/records.ts")]
  store -->|每次修改自动存| disk[("手机本地<br>AsyncStorage")]
  disk -->|启动时读回| store
  store -->|读取| pages["列表、详情、统计"]
  pages -->|标记已整改、删除| store
```

每一步具体做了什么，见[代码导读](docs/code-guide.md#点拍照之后发生了什么)。

复用最多的组件：`LevelTag`（列表、详情、确认框、统计），`PhotoCard` 和 `PageBody`（分析中、分析失败、核对、详情），`StateView`（列表、统计、找不到记录）。

下面四节对应课程要求的四块内容，与 uni-app 说法的对照见[评分对照](docs/rubric.md#技术架构说明)。

### 页面路由

- 一共四页：记录列表、统计、新建巡检、记录详情。`src/app/` 里一个文件就是一页。
- 外层是 Stack，里层是“记录”“统计”两个 Tab。新建和详情在 Tab 上面打开，所以进去之后看不到底部 Tab，返回就回到列表。
- 打开新建页和详情页用 `navigate`，没有用 `push`，因为连点两下时 `push` 会打开两页。保存或删除之后用 `dismissTo('/')`，直接回到列表。
- 没有分包。分包是为小程序的包大小限制准备的，本项目把所有页面打进一个安装包。

### 状态管理

- 放全局的只有巡检记录 `records`。列表、详情、统计都从这里读，自己不留副本，所以改一条，三个页面一起变。
- 只有一个页面用得到的状态留在页面里：列表的筛选条件，新建页走到哪一步、照片和表单草稿，详情页正在弹哪个确认框。
- 只有 store 里的三个动作能改数据：`addRecord`、`markFixed`、`removeRecord`。编号、状态和时间由 store 统一生成。
- 统计数字不保存，由 `getStats` 从记录现算。存两份就可能对不上。
- 没有分模块和命名空间，因为全局数据只有记录这一类。

### 数据与封装

- 网络请求只有一种，就是把照片发给智谱接口。地址、模型和提示词在 `request.mjs`，发送、超时、换备用模型和校验在 `ai.ts`，页面只调用 `analyzePhoto`。
- API Key 只在 `ai.ts` 里放进请求头，页面和组件都接触不到。应用没有登录，所以没有用户 token。
- 各种失败在 `ai.ts` 里都变成一句中文说明，由新建页统一显示。
- 记录以 JSON 存在 AsyncStorage，每次修改自动存盘，打开应用时读回来。照片是应用目录里的文件，记录里只存文件名，因为应用更新后完整路径可能会变。没有服务器，所以没有云端同步。

### 设备与跨端

- 用到相机、系统相册选择器、图片压缩和文件读写。
- 弹窗申请的权限只有相机，第一次点“拍照”时才问；安卓 9 及更早的系统还要存储权限。相册用系统自带的选择器，应用只拿到选中的那一张，不用申请权限。用不到的麦克风、悬浮窗和振动权限，已经在 `app.json` 里去掉。
- iOS 和安卓的差异：图标名不同，在 `AppIcon` 里对应一次；底部横条和导航键高度不同，用安全区留出位置；安卓按返回键能关掉确认框，输入框的文字改成从顶部开始。
- 条件编译只用在一处：安卓系统字号调大后图标会缺边，`AppIcon` 用 `Platform.OS` 判断，只在安卓上改图标的绘制大小。打正式包时，每个平台的包里只留下自己那一边的代码。经过见[问题日志](docs/issue-log.md)第 3 条。

## 工程挑战

| 挑战 | 定位证据 | 解决方案与验证 |
|---|---|---|
| 本地数据读取失败后，旧记录被清空 | 故意写坏存储再打开，原内容变成了空列表 | 读取失败时不再写入，并弹出提示；再试，原内容不变 |
| 连点两下，打开两个相同的页面 | 连点后返回一次，还停在同一页 | `push` 改成 `navigate`；再试，只打开一页 |
| 安卓系统字号调大后，图标缺一边 | 只改系统字号就会出现；图标库的源码里，安卓图标是用字体画的 | 只在安卓上按字号倍数缩小；再试，图标完整，标准字号下没有变化 |
| 免费识图模型太忙，几乎每次都分析失败 | 错误码 1305 表示模型过载；同一时段请求两个模型，只有原来用的那个繁忙 | 繁忙时马上换备用模型；再试，安卓模拟器里用备用模型的真实回答走完了主流程 |

四个都是 AI 审查代码或测试时发现的，不是在手机上遇到的。每一个的来源、定位过程和复现步骤，见[问题日志](docs/issue-log.md)。

## 已知局限

- **API Key 在客户端**：安装包可以被拆开，Key 会被取出来，所以只适合课程演示，不公开分发。正式使用应该由后端保存 Key、转发请求。
- **免费模型不保证能用**：主模型人多时经常请求失败，所以加了备用模型，实测数据见[问题日志](docs/issue-log.md)第 4 条。两个都繁忙时，只能手动填写。正式使用要换成收费的模型。
- **AI 会判断错**：[这张井场照片](docs/images/well-site.jpg)里明明有黄色护栏，主模型却回答过“油井旁无安全护栏”；备用模型对同一张照片的结论会变。所以每条记录都要人工核对，界面上标明“AI 辅助判断”。准确率还没有系统地测过。
- **记录只存在本机**：所有记录存成一整段 JSON。记录很多时要换成手机里的数据库，多人共用还要加后端和登录。
- **本地数据损坏后不能修复**：现在只做到打开应用时不覆盖，并给出提示，没有备份。
- **两处安卓显示问题**：系统字号调到 2 倍时，底部“记录”“统计”两个字会被切掉一点；安卓 11 用三个导航键时，白色的按键落在浅色页面上看不清。都不影响操作。
- **井号和站点是固定的示例**：都是虚构的，不对应任何真实油井。

## 文档

| 文档 | 内容 |
|---|---|
| [运行和打包](docs/setup.md) | 用手机打开、测试识图接口、打安卓安装包 |
| [测试与验收](docs/testing.md) | 已经测过什么，真机验收步骤 |
| [问题日志](docs/issue-log.md) | 真实出现过的问题：现象、定位、方案、验证 |
| [代码导读](docs/code-guide.md) | 按什么顺序读代码，自测问题，怎么演示 |
| [评分对照](docs/rubric.md) | 课程要求的原文，答辩前的自检清单 |
| [开发计划](docs/plan.md) | 范围，界面约定，七个阶段，答辩安排 |
| [协作约定](CONTRIBUTING.md) | 人和各个 AI 工具的分工，Git 约定 |

## AI 参与说明

本项目在 AI 辅助下完成。Claude 参与选题、页面设计和代码编写，ChatGPT 用于协助真机验收、排查报错和模拟答辩提问，作者本人负责在手机上操作和确认、问题定位与记录、代码讲解。详细约定见[协作约定](CONTRIBUTING.md)。

答辩之后不一定继续更新和维护。

## 许可证

代码使用 [MIT 许可证](LICENSE)，署名 theLucius7。项目由 Expo 官方模板创建，模板部分的版权归 650 Industries, Inc.（Expo）。

照片不在 MIT 许可证的范围内。它们都取自 Google 的 Open Images 数据集，许可证都是 [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)。作者和许可证以数据集里的记录为准，CGP Grey 和 Ray Bodden 的 Flickr 原页面现在已经打不开。

| 照片 | 作者 | 说明 |
|---|---|---|
| [油田](docs/images/oilfield.jpg) | [CGP Grey](https://www.flickr.com/photos/cgpgrey/4889462844) | 美国加州的一片油田，每台抽油机下面是一口井。有裁切 |
| [井场](docs/images/well-site.jpg) | [Nestor Galina](https://www.flickr.com/photos/nestorgalina/1182539477) | 井场上的一台抽油机，护栏上挂着警示牌 |
| [旧抽油机](docs/images/old-pumpjack.jpg) | [Ray Bodden](https://www.flickr.com/photos/rcbodden/5142987254) | 用在截图里，牌子已打码 |
| [电线](docs/images/loose-wires.jpg) | [Andrew Fresh](https://www.flickr.com/photos/afresh1/4513262282) | 一辆房车里没接好的电线，不是油田。演示备用 |
