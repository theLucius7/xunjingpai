# 巡井拍（xunjingpai）

拍一张井场照片，AI 识别安全隐患，人工核对后生成整改记录，并跟踪到整改完成。

<img src="docs/images/oilfield.jpg" width="100%" alt="荒野上成片的抽油机，由近到远有十几台">

<sub>美国加州的一片油田，每台抽油机下面是一口井。照片：<a href="https://www.flickr.com/photos/cgpgrey/4889462844">CGP Grey</a>，<a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>，有裁切</sub>

> 西南石油大学（SWPU）《移动应用开发》课程期末作业。答辩时间是 2026 年 12 月 29 日（周二），答辩之后不一定继续更新和维护。

**当前状态**：代码已写完，在浏览器和安卓模拟器里测过，见[测试情况](#测试情况)。**真机还没有验收**，iPhone 和安卓手机上都没有跑过。

[解决什么问题](#解决什么问题) · [功能与演示](#功能与演示) · [技术架构](#技术架构) · [工程挑战](#工程挑战) · [测试情况](#测试情况) · [局限和改进](#局限和改进) · [AI 参与说明](#ai-参与说明) · [运行和打包](#运行和打包) · [其他文档](#其他文档)

## 解决什么问题

油田的井分散在野外。巡检的人要一口一口走到跟前看：井口漏不漏油，护栏和警示牌全不全，压力表、灭火器、电气线路正不正常。

<img src="docs/images/well-site.jpg" width="560" alt="一台抽油机，四周围着黄色护栏，护栏上挂着警示牌，旁边停着一辆沾满泥的皮卡">

<sub>井场上的一台抽油机，护栏上挂着警示牌。照片：<a href="https://www.flickr.com/photos/nestorgalina/1182539477">Nestor Galina</a>，<a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a></sub>

一线巡检人员（采油工、巡井工、站场值班员）会遇到三个问题：

- 新员工看到可疑情况，拿不准是不是隐患、有多严重。
- 靠手写或聊天群上报，描述不规范，记录零散。
- 隐患报上去之后，整改做没做完没人跟。

巡井拍把这件事收成一条流程：**选井号 → 拍照 → AI 分析 → 人工核对 → 保存 → 标记已整改 → 统计**

## 功能与演示

九张图就是演示的顺序，一遍约 3 分钟，走完主流程和四种状态（空态、加载、确认、错误）。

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

<sub>2026-12-24 由 Claude 在浏览器里运行应用时截的，还不是真机截图。照片是真实照片，AI 的结果由智谱接口返回，没有改动；第 9 张是断网时的画面。截第 2 张之前，先用一张<a href="docs/images/loose-wires.jpg">电线照片</a>存了一条记录，所以第 5 张里有两条。浏览器存不了照片文件，保存照片这一步换成了网页存储。井号是示例。照片：<a href="https://www.flickr.com/photos/rcbodden/5142987254">Ray Bodden</a>，<a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>，牌子已打码</sub>

- **AI 只给初稿**：隐患类别、风险等级、判断依据、整改建议都能改，点了“确认保存”才会存下来。AI 认为没有隐患时不预填内容，由人决定要不要记录。
- **接口不可用也能记录**：断网、超时（30 秒）、两个识图模型都繁忙、返回内容不合格，都算分析失败，页面会写明原因。照片会保留，可以重试，也可以手动填写。
- **不能恢复的操作先确认**：标记已整改和删除，都要在底部的确认框里再点一次。
- **其他提示**：没有相机权限、照片打不开、保存失败，都会弹出说明。

照片怎么准备、怎么回到空列表、接口繁忙怎么办，见[代码导读](docs/code-guide.md#4-演示)。

## 技术架构

| 用途 | 选型 |
|---|---|
| 框架 | React Native + Expo SDK 58（TypeScript） |
| 路由 | Expo Router，按文件组织页面 |
| 状态和本地保存 | Zustand + AsyncStorage |
| 拍照、压缩、存照片 | expo-image-picker、expo-image-manipulator、expo-file-system |
| AI 识别 | 智谱的两个免费识图模型：先用 GLM-4.6V-Flash，繁忙时换 GLM-4.1V-Thinking-Flash |

### 数据怎么流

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

每一步具体做了什么，见[代码导读](docs/code-guide.md#2-点拍照之后发生了什么)。

### 职责怎么分

| 目录 | 负责什么 |
|---|---|
| `src/app/` | 页面和跳转，以及只在一个页面里用的临时状态 |
| `src/components/` | 只管显示，数据和点击后的动作由页面传进来 |
| `src/store/` | 唯一一份记录数据：修改、存盘、统计 |
| `src/services/` | 请求 AI，压缩和存取照片 |
| `src/constants/` | 隐患类别、风险等级、井号、颜色 |

用得最多的组件：`LevelTag`（列表、详情、确认框、统计），`PhotoCard` 和 `PageBody`（分析中、分析失败、核对、详情），`StateView`（列表、统计、找不到记录）。

下面四节对应课件“技术架构说明”的四块，课件里的 uni-app 说法对应本项目的什么，见[评分对照](docs/rubric.md#2-技术架构说明)。

### 页面路由怎么组织

- 一共四页，`src/app/` 里一个文件就是一页：记录列表、统计、新建巡检、记录详情。
- 外层是 Stack，里层是“记录”“统计”两个 Tab。新建和详情压在 Tab 上面打开，所以进去之后看不到底部 Tab，返回就回到列表。
- 打开新建页和详情页用 `navigate`。没有用 `push`，因为连点两下时 `push` 会打开两页。保存或删除之后用 `dismissTo('/')`，直接回到列表。
- 没有分包。分包是为小程序的包大小限制准备的，本项目把所有页面打进一个安装包。

### 状态管理怎么划分

- 放全局的只有巡检记录 `records`。列表、详情、统计都从这里读，自己不留副本，所以改一条，三个页面一起变。
- 只有一个页面用得到的，留在页面里：列表的筛选条件，新建页走到哪一步、照片和表单草稿，详情页正在弹哪个确认框。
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

前两个是 AI 审查代码时发现的，在浏览器里复现和验证；第三个是 AI 在安卓模拟器里检查时发现的；第四个是 AI 用真接口测试时发现的。都不是在手机上遇到的。定位过程和复现步骤见[问题日志](docs/issue-log.md)。

## 测试情况

都是 Claude 在 2026 年 12 月 23 日和 24 日测的。主流程在安卓 11 模拟器和浏览器里都用真接口走通过；各种失败情况，用的是模拟的 AI 回复。模拟器测完之后，又改过提示词和解析 AI 回答的方式，这两处只在浏览器里测过。

| 在哪里测 | 测了什么 | 结果 |
|---|---|---|
| 安卓 11 模拟器，装安装包 | 主流程，用真实照片和真接口；拒绝和允许相机权限；拍照、压缩、照片方向、键盘、关掉重开、删除；换备用模型、两个模型都繁忙、超时、取消、Key 无效、断网、没有隐患 | 通过 |
| 安卓 14 模拟器，装安装包 | 系统相册、拍照、键盘、保存；重启后记录还在；系统字号 1.3 倍和 2 倍 | 通过。字号 2 倍时，底部“记录”“统计”两个字被切掉一点，不影响操作，没有改 |
| 电脑浏览器 | 主流程，用真实照片和真接口；各种失败、连点、本地数据损坏 | 通过 |
| 一份新下载的代码 | 按[本地运行](#本地运行)安装、启动；类型检查；打包 iOS 和安卓的代码 | 通过 |
| iPhone 和安卓手机 | 按[真机验收步骤](docs/plan.md#3-真机验收步骤)逐步做 | **还没有测** |
| Expo 的服务器 | [打安卓安装包](#打安卓安装包)。模拟器里装的那个，是 Claude 在自己的环境里编译的 | **还没有试** |

## 局限和改进

- **API Key 在客户端**：安装包可以被拆开，Key 会被取出来，所以只适合课程演示，不公开分发。正式使用应该由后端保存 Key、转发请求。
- **免费模型不保证能用**：主模型人多时经常请求失败，所以加了备用模型，实测数据见[问题日志](docs/issue-log.md)第 4 条。两个都繁忙时，只能手动填写。正式使用要换成收费的模型。
- **AI 会判断错**：[这张井场照片](docs/images/well-site.jpg)里明明有黄色护栏，主模型却回答过“油井旁无安全护栏”；备用模型对同一张照片的结论会变。所以每条记录都要人工核对，界面上标明“AI 辅助判断”。准确率还没有系统地测过。
- **记录只存在本机**：所有记录存成一整段 JSON。记录很多时要换成手机里的数据库，多人共用还要加后端和登录。
- **本地数据损坏后不能修复**：现在只做到打开应用时不覆盖，并给出提示，没有备份。
- **安卓 11 的导航键看不清**：系统用三个导航键时，按键是白色的，落在浅色页面上不明显，但能正常点。安卓 14 上没有这个问题。
- **井号和站点是固定的示例**：都是虚构的，不对应任何真实油井。

## AI 参与说明

本项目在 AI 辅助下完成。Claude 参与选题、页面设计和代码编写，ChatGPT 用于排查报错和模拟答辩提问，作者本人负责真机验证、问题定位与记录、代码讲解。详细约定见[协作约定](docs/workflow.md)。

## 运行和打包

### 本地运行

需要 Node.js（22 版要 22.13 以上，24 版要 24.3 以上），手机上安装 Expo Go。

```bash
git clone https://github.com/theLucius7/xunjingpai.git
cd xunjingpai
npm ci
npx expo start
```

用手机扫描终端里的二维码打开。

- **iPhone**：先在电脑上运行 `npx expo login`，并在 Expo Go 里登录同一个账号。装好后关掉 App 自动更新，商店版计划在 2027 年 1 月初换成 SDK 59，换了就打不开本项目。
- **手机连不上电脑**（例如校园网不允许设备互访）：改用 `npx expo start --tunnel`，同样需要先登录。
- **`npm ci` 提示有漏洞**：来自 Expo 的打包工具，可以忽略。不要运行 `npm audit fix --force`，它会把 Expo 降到 SDK 52，项目就启动不了。

### 配置 API Key

在项目根目录新建 `.env.local`，写入智谱开放平台的 API Key。这个文件不会进入仓库。

```
EXPO_PUBLIC_ZHIPU_API_KEY=你的Key
```

没有 Key 也能打开应用，只是 AI 分析会失败，要手动填写。

想先在电脑上单独测接口，可以用仓库里的这张照片：

```bash
node --env-file=.env.local tools/test-ai.mjs docs/images/old-pumpjack.jpg
```

主模型返回 429 时，脚本会接着试备用模型，和应用一样。两个都是 429，就过一会儿再试。换成自己的照片时，用 1 MB 以内的 JPG 或 PNG。iPhone 拍的 HEIC 照片先在 Mac 上转一下：

```bash
sips -s format jpeg -Z 1280 原图.HEIC --out 照片.jpg
```

### 打安卓安装包

安装包（APK）在 Expo 的服务器上打，电脑上不用装 Android Studio。第一次打包前先做三步：

1. 登录 Expo 账号：

   ```bash
   npx eas-cli@latest login
   ```

2. 创建项目。这条命令会把项目编号写进 `app.json`，这处改动要提交：

   ```bash
   npx eas-cli@latest init
   ```

3. 把 Key 存一份到 Expo，因为服务器读不到电脑上的 `.env.local`。运行后按提示粘贴 Key。漏掉这一步也能打包成功，但应用里会提示“没有配置 API Key”：

   ```bash
   npx eas-cli@latest env:set preview --name EXPO_PUBLIC_ZHIPU_API_KEY --type string --visibility sensitive
   ```

以后每次打包只要这一条，打完用安卓手机打开终端里的下载链接就能安装：

```bash
npx eas-cli@latest build --platform android --profile preview
```

- 版本号在 `app.json`：`version` 给人看；`android.versionCode` 是安卓判断新旧用的整数，每次发新安装包加 1。
- 拿到安装包的人能从里面取出 Key，所以不要公开分发。答辩结束后，到智谱后台删掉这个 Key。

## 其他文档

| 文档 | 内容 |
|---|---|
| [评分对照](docs/rubric.md) | 课程要求的原文，答辩前的自检清单 |
| [代码导读](docs/code-guide.md) | 按什么顺序读代码，自测问题，怎么演示 |
| [问题日志](docs/issue-log.md) | 真实出现过的问题：现象、定位、方案、验证 |
| [开发计划](docs/plan.md) | 范围，七个阶段的过关标准和进度，真机验收步骤，答辩安排 |
| [协作约定](docs/workflow.md) | 人和各个 AI 工具的分工，Git 约定 |

`LICENSE` 是 Expo 项目模板自带的 MIT 许可证，不包括照片。照片都取自 Google 的 Open Images 数据集，作者和许可证按数据集里的记录标在图下。[电线照片](docs/images/loose-wires.jpg)没有放在上面，拍的是一辆房车里没接好的电线，不是油田，作者是 [Andrew Fresh](https://www.flickr.com/photos/afresh1/4513262282)，[CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)。
