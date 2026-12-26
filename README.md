# 巡井拍

[![CI](https://github.com/theLucius7/xunjingpai/actions/workflows/ci.yml/badge.svg)](https://github.com/theLucius7/xunjingpai/actions/workflows/ci.yml)

井场安全巡检应用：扫码进入，逐项检查，发现异常就拍照。AI 给出初稿，人工核对后上报，一直跟踪到整改完成。没有网络时先存在手机里，联网后继续。

<p align="center"><img src="docs/images/oilfield.jpg" width="100%" alt="荒野上成片的抽油机，由近到远有十几台"></p>

西南石油大学（SWPU）《移动应用开发》2026 年秋季课程的结课项目，方向是安全生产和井场巡检。用 Expo 开发，面向 iOS 和安卓。

> **[下载安卓安装包 1.2.0](https://github.com/theLucius7/xunjingpai/releases/download/v1.2.0/xunjingpai-1.2.0.apk)**（85.2 MiB） · [发布说明与 SHA-256 校验文件](https://github.com/theLucius7/xunjingpai/releases/tag/v1.2.0) · [安装方法](docs/setup.md#安装安卓演示包)
>
> 此包使用调试签名，供课程演示。作者确认 REDMI Turbo 4 Pro（Android 16）的 21 项功能验收和 7 项对比均通过，详见[安卓真机记录](docs/testing.md#安卓真机记录)。没有在 iPhone 上测试，iOS 只做过打包检查。
>
> 结课报告：[PDF，可以直接在网页上看](docs/report.pdf) · [Word](docs/report.docx)。这是公开版，个人信息已打码。

[背景](#背景) · [功能](#功能) · [演示](#演示) · [快速开始](#快速开始) · [项目结构](#项目结构) · [技术架构](#技术架构) · [工程挑战](#工程挑战) · [已知局限](#已知局限) · [文档](#文档) · [AI 参与说明](#ai-参与说明) · [许可证](#许可证)

## 背景

油田的井分散在野外，巡检人员要逐口走到跟前检查：井口是否漏油，护栏和警示牌是否齐全，压力表、灭火器和电气线路是否正常。

<p align="center"><img src="docs/images/well-site.jpg" width="560" alt="一台抽油机，四周围着黄色护栏，护栏上挂着警示牌，旁边停着一辆沾满泥的皮卡"></p>

一线巡检人员（采油工、巡井工、站场值班员）会遇到四个问题：

| 问题 | 巡井拍怎么做 |
|---|---|
| 凭经验看，容易漏项 | 固定七项，每一项都要选“正常”或“异常”，没查完不能提交 |
| 新员工拿不准是不是隐患、有多严重 | 拍一张照片，AI 给出类别、等级、依据和建议，再由人核对 |
| 野外没有信号，当时报不上去 | 照片先存在手机里，联网后接着分析 |
| 报上去之后没有人跟踪 | 每一项异常都看得到去向：还没有上报、照片待分析、待整改、已整改 |

前两个问题有报道可查：大庆油田的一个作业区推行巡检卡之前，老员工“凭感觉”巡检，容易漏掉关键隐患点，新员工难以快速上手（[科技日报，2026 年 5 月 6 日](https://www.stdaily.com/web/gdxw/2026-05/06/content_512254.html)）。

## 功能

### 三条流程

1. **巡检上报**：扫井口的二维码，扫不了就手动选 → 逐项检查 → 给异常的一项拍照 → AI 分析 → 人工核对、保存 → 检查结果和今天的进度跟着更新。
2. **离线暂存**：没有网络，分析失败 → 照片先存进手机，排进“待分析” → 联网后继续分析 → 核对、保存，同时移出队列。
3. **整改跟踪**：打开隐患详情 → 标记已整改，要再确认一次 → 列表、统计和检查结果一起变。

### 九个页面

| 页面 | 地址 | 内容 |
|---|---|---|
| 今日巡检 | `/` | 五处巡检点，今天查了几处，哪里还有异常没有上报 |
| 隐患记录 | `/hazards` | 全部隐患，按状态筛选，提示有几张照片待分析 |
| 统计 | `/stats` | 近 7 天巡检、整改率，按风险等级和井号的分布 |
| 扫码巡检 | `/scan` | 认出巡检点的二维码，直接进入检查 |
| 逐项检查 | `/check/编号` | 填写七项检查；提交后显示结果，以及每一项异常的去向。以前报过、还没整改的，不用再报一遍 |
| 上报隐患 | `/new` | 选井号拍照、等 AI 分析、人工核对，分析失败时可以重试、先存着或手动填写 |
| 待分析 | `/queue` | 没有网络时存下的照片，联网后继续分析，也可以删除 |
| 隐患详情 | `/record/编号` | 照片、判断依据、整改建议，标记已整改，删除 |
| 设置 | `/settings` | 填写识图接口的 API Key，说明照片会发给谁、相机用来做什么 |

### 没有网络也能用

只有 AI 分析要联网。看任务、扫码、逐项检查、手动填写、标记已整改和统计都在手机本地完成，关掉应用再打开，数据还在。

### 人说了算

- AI 只给初稿，每一项都能改，点“确认保存”才会存下来。AI 认为没有隐患时不预填内容，由人决定要不要记录。
- 断网、超时（30 秒）、两个识图模型都繁忙、返回内容不合格，页面都会写明原因，照片会保留。API Key 没填或者不对，会多给一个去设置的按钮，填好回来接着重试。
- 标记已整改和删除不能恢复，都要在确认框里再点一次。
- 不给相机权限也能用：扫码改成手动选井号，拍照改成从相册选。

## 演示

前 16 张来自安卓模拟器，按三条流程排列，覆盖九个页面和加载、空态、错误、确认四种状态。最后 5 张来自安卓真机。

**流程一：巡检上报**

<table>
<tr>
<td width="33%" align="center"><img src="docs/screenshots/01-tasks.jpg" width="200" alt="今日巡检"><br>1 今日巡检，还有几处没查</td>
<td width="33%" align="center"><img src="docs/screenshots/02-scan.jpg" width="200" alt="扫码巡检"><br>2 扫井口的二维码</td>
<td width="33%" align="center"><img src="docs/screenshots/03-check.jpg" width="200" alt="逐项检查"><br>3 逐项检查，七项都要选</td>
</tr>
<tr>
<td align="center"><img src="docs/screenshots/04-check-result.jpg" width="200" alt="检查结果"><br>4 异常的几项，拍照上报</td>
<td align="center"><img src="docs/screenshots/06-analyzing.jpg" width="200" alt="等待 AI 分析"><br>5 <b>加载</b>：等 AI 分析</td>
<td align="center"><img src="docs/screenshots/07-review.jpg" width="200" alt="核对隐患信息"><br>6 核对，每一项都能改</td>
</tr>
</table>

**流程二：离线暂存**

<table>
<tr>
<td width="33%" align="center"><img src="docs/screenshots/05-new.jpg" width="200" alt="选井号和拍照"><br>7 直接拍照上报</td>
<td width="33%" align="center"><img src="docs/screenshots/08-failed.jpg" width="200" alt="断网时分析失败"><br>8 <b>错误</b>：没有网络，先存着</td>
<td width="33%" align="center"><img src="docs/screenshots/09-queue.jpg" width="200" alt="待分析的照片"><br>9 联网后继续分析</td>
</tr>
</table>

**流程三：整改跟踪**

<table>
<tr>
<td width="33%" align="center"><img src="docs/screenshots/10-hazards.jpg" width="200" alt="隐患记录"><br>10 隐患列表，提示还有照片待分析</td>
<td width="33%" align="center"><img src="docs/screenshots/11-detail.jpg" width="200" alt="隐患详情"><br>11 详情，写明来源</td>
<td width="33%" align="center"><img src="docs/screenshots/12-confirm.jpg" width="200" alt="标记已整改的确认框"><br>12 <b>确认</b>：标记已整改</td>
</tr>
<tr>
<td align="center"><img src="docs/screenshots/13-stats.jpg" width="200" alt="统计"><br>13 统计跟着变</td>
<td align="center"><img src="docs/screenshots/14-empty.jpg" width="200" alt="空的隐患列表"><br>14 <b>空态</b>：还没有隐患</td>
<td align="center"><img src="docs/screenshots/15-no-permission.jpg" width="200" alt="没有相机权限的说明"><br>15 不给相机权限，也能手动选</td>
</tr>
</table>

**第一次使用**

<table>
<tr>
<td width="33%" align="center"><img src="docs/screenshots/16-settings.jpg" width="200" alt="设置"><br>16 设置，填写 API Key</td>
<td width="67%">从首页右上角进入。识图接口要用自己的 API Key，在智谱网站新建后粘贴进来，加密存在这台手机里，之后不再显示。<br><br>这一页也写明：照片会发给智谱，井号、检查结果和隐患记录都不会发出去；相机只用来扫码和拍照。</td>
</tr>
</table>

**安卓真机**

<table>
<tr>
<td width="33%" align="center"><img src="docs/screenshots/phone-01-tasks.jpg" width="200" alt="真机上的今日巡检"><br>17 今日巡检，五处都没查</td>
<td width="33%" align="center"><img src="docs/screenshots/phone-02-check.jpg" width="200" alt="真机上的逐项检查"><br>18 A12-3 井的检查表</td>
<td width="33%" align="center"><img src="docs/screenshots/phone-03-empty.jpg" width="200" alt="真机上空的隐患列表"><br>19 还没有隐患记录</td>
</tr>
<tr>
<td align="center"><img src="docs/screenshots/phone-04-stats.jpg" width="200" alt="真机上空的统计页"><br>20 还没有可以统计的数据</td>
<td align="center"><img src="docs/screenshots/phone-05-review.jpg" width="200" alt="真机上核对识图结果"><br>21 从相册选图，识图结果等人核对</td>
<td>REDMI Turbo 4 Pro，Android 16，运行发布的 1.2.0。<br><br>顶部状态栏已打码，其余画面没有改过。</td>
</tr>
</table>

<sub>前 16 张来自安卓 11 模拟器，后 5 张来自真机，AI 的结果都由真接口返回。照片取自公开数据集，不是真实隐患；扫码页里的房间是模拟器自带的虚拟场景。更多说明见[测试与验收](docs/testing.md#截图说明)。</sub>

## 快速开始

**安卓手机演示**　在手机上[下载 APK](https://github.com/theLucius7/xunjingpai/releases/download/v1.2.0/xunjingpai-1.2.0.apk)，打开下载的文件，核对应用名为“巡井拍”后安装。安装完成后直接从第 3 步开始。也可以[用 USB 安装](docs/setup.md#安装安卓演示包)或[自行构建](docs/setup.md#打安卓安装包)。

**从源码运行**　iPhone 只能用这种办法，但没有在 iPhone 上测试过。需要 Node.js（22 版要 22.13 以上，24 版要 24.3 以上），手机上安装 Expo Go。

1. 下载代码，安装依赖：

   ```bash
   git clone https://github.com/theLucius7/xunjingpai.git
   cd xunjingpai
   npm ci
   ```

2. 启动，用手机扫描终端里的二维码。iPhone 要先登录 Expo 账号。

   ```bash
   npx expo start
   ```

3. 在应用里填 API Key：点首页右上角的齿轮进入“设置”，点“打开智谱网站”，登录后新建一个 Key，复制回来粘贴、保存。不填也能用，只是 AI 分析会失败，隐患要自己手动填写。

4. 扫码巡检要用的二维码在仓库里，打开后显示在电脑屏幕上就能扫：[A12-3 井](docs/images/qr-A12-3.png)、[A12-7 井](docs/images/qr-A12-7.png)、[B07-2 井](docs/images/qr-B07-2.png)、[2 号计量间](docs/images/qr-JL-2.png)、[1 号转油站](docs/images/qr-ZY-1.png)。

登录账号、手机连不上电脑、单独测试识图接口、打安卓安装包，见[运行和打包](docs/setup.md)。

## 项目结构

```
src/
├── app/            页面和跳转，以及只在一个页面里用的临时状态
│   ├── (tabs)/     三个 Tab：今日巡检、隐患记录、统计
│   ├── scan.tsx    扫码巡检
│   ├── check/      逐项检查
│   ├── new.tsx     上报隐患
│   ├── queue.tsx   待分析
│   ├── record/     隐患详情
│   └── settings.tsx 设置
├── components/     只管显示，数据和点击后的动作由页面传进来
├── constants/      巡检点、检查项、隐患类别、风险等级、颜色和卡片样式
├── services/       请求 AI，存取 API Key，压缩和存取照片
├── store/          唯一一份数据：修改、存盘、统计
└── utils/          时间的显示格式，今天是哪一天
assets/             图标、启动图和空态插图
docs/               文档、照片、二维码和截图
tools/              在电脑上单独测试识图接口的脚本
```

## 技术架构

| 用途 | 选型 |
|---|---|
| 框架 | React Native + Expo SDK 58（TypeScript） |
| 路由 | Expo Router，按文件组织页面 |
| 状态和本地保存 | Zustand + AsyncStorage |
| 保存 API Key | expo-secure-store，由系统加密 |
| 扫码 | expo-camera |
| 拍照、压缩、存照片 | expo-image-picker、expo-image-manipulator、expo-file-system |
| AI 识别 | 智谱的两个免费识图模型：先用 GLM-4.6V-Flash，繁忙时换 GLM-4.1V-Thinking-Flash |

<p align="center"><img src="docs/images/dataflow.png" width="860" alt="状态与数据流图：逐项检查、隐患详情、上报隐患、待分析四个页面用六个动作修改三张表，四个函数从表里现算，交给今日巡检、检查结果、隐患记录和统计显示。三张表每改一次就存进 AsyncStorage，启动时读回，内容坏了就先把原文另存一份。API Key 由 api-key.ts 单独加密保存，发请求时才读出来"></p>

每一步具体做了什么，见[代码导读](docs/code-guide.md#三条流程经过哪些代码)。

复用最多的组件：`AppButton` 和 `AppIcon`（几乎每一页），`PageBody`（有标题栏、按钮固定在底部的页面），`StateView`（空态、没有权限、找不到记录），`ConfirmSheet`（标记已整改、删除记录、删除照片），`Bar`（巡检进度和统计）。

下面四节对应课程要求的四块内容，与 uni-app 说法的对照见[评分对照](docs/rubric.md#和-uni-app-的对照)。

### 页面路由

- 一共九页，`src/app/` 里一个文件就是一页。外层是 Stack，里层是“任务”“隐患”“统计”三个 Tab。其余六页在 Tab 上面打开，所以进去之后看不到底部 Tab。
- 用哪种跳转，看返回时应该到哪里：

  | 方法 | 用在哪里 | 为什么 |
  |---|---|---|
  | `navigate` | 打开一个新页面 | 连点两下也只打开一页，`push` 会打开两页 |
  | `replace` | 扫码页认出二维码后，换成检查页 | 相机随之关闭，返回时直接到今日巡检 |
  | `back` | 从逐项检查上报，保存后回到检查结果 | 接着上报下一项异常 |
  | `dismissTo` | 直接上报的，保存后到隐患列表；先存着的，到待分析 | 填过的表单一起关掉，返回时不会再看到 |

- `/check/编号` 里的编号就是二维码的内容，所以扫码和手动选进的是同一页，只多带一个 `scanned=1`。
- 没有分包。分包是为小程序的包大小限制准备的，本项目把所有页面打进一个安装包。

<p align="center"><img src="docs/images/routes.png" width="860" alt="页面路由图：今日巡检、隐患记录、统计是底部三个 Tab，扫码巡检、逐项检查、待分析、上报隐患、隐患详情、设置在 Tab 上面打开，连线写明用的是 navigate、replace、back 还是 dismissTo"></p>

### 状态管理

- 全局只有一份数据，在 `store/records.ts` 里分三张表：隐患记录 `records`、检查记录 `checks`、待分析的照片 `queue`。所有页面都从这里读，自己不留副本，所以改一处，用到它的页面一起变。
- 只有 store 里的六个动作能改数据：`addRecord`、`markFixed`、`removeRecord`、`addCheck`、`enqueue`、`dequeue`。编号、状态和时间由 store 统一生成。
- 能算出来的都不存。今天的进度、异常项的去向、近 7 天和整改率，都由 `getTodayTasks`、`getFollowUps`、`getWeek`、`getStats` 从三张表现算。所以过了零点，任务自动变回未巡检；删掉一条隐患，检查结果里那一项自动变回“还没有上报”。
- 隐患记录和检查之间只存一个引用：记录里的 `from` 写明它来自哪一次检查的哪一项。`getFollowUps` 靠它认出同一处的同一项以前报过没有，所以重新检查时，还没整改的不用再报一遍。
- 只有一个页面用得到的状态留在页面里：列表的筛选条件，上报走到哪一步、照片和表单草稿，正在弹哪个确认框。
- 没有分模块和命名空间，因为三张表互相关联，放在一起才能在一次修改里同时改两张。

### 数据与封装

- 网络请求只有一种，就是把照片发给智谱接口。地址、模型和提示词在 `request.mjs`，发送、超时、换备用模型和校验在 `ai.ts`，页面只调用 `analyzePhoto`。
- API Key 由使用者在设置页粘贴，`api-key.ts` 交给系统加密保存，不和三张表放在一起。发请求时，`ai.ts` 读出来放进请求头，其他页面和组件都接触不到。应用没有登录，所以没有用户 token。
- 各种失败在 `ai.ts` 里都变成一句中文说明，由上报页统一显示。
- 三张表以 JSON 存在 AsyncStorage，每次修改自动存盘，打开应用时读回来。读出来的内容如果坏了，先把原文另存一份，再从空的开始。照片是应用目录里的文件，记录里只存文件名，因为应用更新后完整路径可能会变。没有服务器，所以没有云端同步。
- 待分析的照片保存成隐患时，“加一条记录”和“移出队列”在同一次修改里完成，中途退出也不会存成两份或者两边都没有。

### 设备与跨端

- 用到相机（拍照和扫码）、系统相册选择器、图片压缩和文件读写。
- 弹窗申请的权限只有相机，第一次点“拍照”或打开扫码页时才问。iPhone 的弹窗里写明用途；安卓的弹窗不能加说明，所以写在设置页里。安卓 9 及更早的系统还要存储权限。相册用系统自带的选择器，应用只拿到选中的那一张，不用申请权限。没有用定位：扫到井口的二维码就能说明到过哪里，少要一个权限。模板和依赖的库默认带着麦克风、悬浮窗、振动和指纹权限，用不到，已经在 `app.json` 里去掉。
- iOS 和安卓的差异：图标名不同，在 `AppIcon` 里对应一次；底部横条和导航键高度不同，用安全区留出位置；安卓 10 和 11 的三个导航键默认是白色，在 `app.json` 里指定成深色；安卓按返回键能关掉确认框，输入框的文字改成从顶部开始。
- 条件编译只用在一处：安卓系统字号调大后图标会缺边，`AppIcon` 用 `Platform.OS` 判断，只在安卓上改图标的绘制大小。打正式包时，每个平台的包里只留下自己那一边的代码。经过见[问题日志](docs/issue-log.md)第 3 条。

## 工程挑战

| 挑战 | 定位证据 | 解决方案与验证 |
|---|---|---|
| 本地数据读取失败后，旧记录被清空 | 故意写坏存储再打开，原内容变成了空列表 | 启动时不再写入，后来又加上备份；再试，原文一字不差地留着，新建记录也盖不掉它 |
| 连点两下，打开两个相同的页面 | 连点后返回一次，还停在同一页 | `push` 改成 `navigate`；再试，只打开一页 |
| 安卓系统字号调大后，图标缺一边 | 只改系统字号就会出现；图标库的源码里，安卓图标是用字体画的 | 只在安卓上按字号倍数缩小；再试，图标完整，标准字号下没有变化 |
| 免费识图模型太忙，几乎每次都分析失败 | 错误码 1305 表示模型过载；同一时段请求两个模型，只有原来用的那个繁忙 | 繁忙时马上换备用模型；再试，安卓模拟器里用备用模型的真实回答走完了主流程 |

四个都是 AI 审查代码或测试时发现的，不是在手机上遇到的。每一个的来源、定位过程和复现步骤，以及后来又发现的五个小问题，见[问题日志](docs/issue-log.md)。

## 已知局限

- **API Key 要自己填**：没有后端，所以 Key 由使用者自己申请、填在手机里，每台手机填一次。它加密保存，也不在安装包里，但终究在使用者的手机上。正式使用应该由后端保存 Key、转发请求。
- **免费模型不保证能用**：主模型人多时经常请求失败，所以加了备用模型，实测数据见[问题日志](docs/issue-log.md)第 4 条。两个都繁忙时，只能先存着或手动填写。正式使用要换成收费的模型。
- **AI 会判断错**：[这张井场照片](docs/images/well-site.jpg)里明明有黄色护栏，主模型却回答过“油井旁无安全护栏”；备用模型对同一张照片的结论会变。所以每条记录都要人工核对，界面上标明“AI 辅助判断”。准确率还没有系统地测过。
- **待分析要手动继续**：联网后不会自动分析，只在“隐患”Tab 上标出还有几张，要自己点“继续分析”。每条结果都得有人核对，自动跑完也不能直接保存。
- **扫码只说明扫过码**：二维码可以拍下来带走，不能证明人一定在现场。要更可靠，得用定位或者现场的近场标签，那就要多申请权限或者添置设备。
- **记录只存在本机**：所有数据存成一整段 JSON。记录很多时要换成手机里的数据库，多人共用还要加后端和登录。
- **本地数据损坏后不能自动恢复**：打开应用时会把坏掉的原文另存一份，再从空的开始。应用里没有恢复的入口。
- **手动填的隐患对不上检查项**：重新检查时，只认从逐项检查里报上来的隐患。在“隐患”页直接拍照上报的，不算到检查项里。
- **底部 Tab 的文字不跟着系统字号放大**：Tab 栏的高度是固定的，跟着放大会被切掉。页面里的文字都会跟着变大。
- **巡检点和检查项是示例**：五处巡检点都是虚构的，不对应任何真实油井；七项检查按常见的安全要求写成，不是哪个油田的正式规程。
- **没有在 iPhone 上测试**：真机只测了一台安卓手机。iOS 只做过打包检查，确认代码能打成包，在 iPhone 上用起来怎么样没有验证。

## 文档

| 文档 | 内容 |
|---|---|
| 项目文档：[PDF](docs/report.pdf)、[Word](docs/report.docx) | 结课报告的公开版，共七部分，个人信息已打码。表 5 对照课程技术与 Expo 实现，表 26 按课程 12 章列出项目实例和验证依据 |
| [运行和打包](docs/setup.md) | 用手机打开、填 API Key、测试识图接口、打安卓安装包、加巡检点 |
| [测试与验收](docs/testing.md) | 已经测过什么，真机验收步骤 |
| [问题日志](docs/issue-log.md) | 真实出现过的问题：现象、定位、方案、验证 |
| [代码导读](docs/code-guide.md) | 按什么顺序读代码，三条流程经过哪些代码，自测问题 |
| [提交和录视频](docs/submission.md) | 要交的三个附件，视频分镜，提交前的检查 |
| [演示素材](docs/demo.html) | 录视频时放在电脑屏幕上的一页：二维码、示例照片、架构图、关键代码和问题记录。下载仓库后用浏览器打开 |
| [评分对照](docs/rubric.md) | 课程要求的原文，本项目怎么对应，自检清单 |
| [开发计划](docs/plan.md) | 范围，界面约定，阶段，时间安排 |
| [协作约定](CONTRIBUTING.md) | 人和各个 AI 工具的分工，Git 约定 |

## AI 参与说明

结课方案要求写明哪些代码由智能体生成、作者做了哪些修改与验证。如实列在这里：

| 内容 | 谁做的 |
|---|---|
| 方向和场景、目标用户、用什么手机和技术路线、仓库公开和许可证 | 作者决定 |
| `src/`、`tools/` 和配置文件里的全部代码，图标和插图，文档初稿 | Claude 生成，提交信息里带 `Co-Authored-By` |
| 浏览器和安卓模拟器里的测试 | Claude 做，结果见[测试情况](docs/testing.md#测试情况) |
| 安卓真机上的检查 | 作者手动安装并确认验收结果。Codex 通过 USB 核对版本、页面切换、检查表、返回键与相册识图 |
| 项目文档修订和演示素材 | Codex 参照超星章节目录推算课次，根据代码、测试记录和作者确认的结果补充报告，起草第 7.2 节个人收获，制作[演示素材](docs/demo.html) |
| 最后的整理 | 作者决定不在 iPhone 上测试。Claude 把这一点写进文档，调整报告版面，给公开版打码 |
| 作者自己改的代码 | 没有。作者定方向、提要求，代码都由 Claude 写 |

用过的工具、每个阶段的提示词要点和验证记录，见[项目文档](docs/report.docx)第六部分。应用运行时用的是智谱的两个识图模型。

## 许可证

代码使用 [MIT 许可证](LICENSE)，署名 theLucius7。项目由 Expo 官方模板创建，模板部分的版权归 650 Industries, Inc.（Expo）。应用图标和空态插图是为本项目画的，随代码一起使用 MIT。

**开源组件**：Expo、React Native、React、Expo Router、Zustand、AsyncStorage 等运行时用到的库都是 MIT 许可证，版本见 [package.json](package.json)。界面图标在安卓上是 Google 的 Material Symbols（Apache 2.0），在 iOS 上是系统自带的 SF Symbols。安卓上的扫码用的是 Google ML Kit，由 expo-camera 引入，按 Google 的条款使用。

**照片**不在 MIT 许可证的范围内。它们都取自 Google 的 Open Images 数据集，许可证都是 [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)。作者和许可证以数据集里的记录为准，CGP Grey 和 Ray Bodden 的 Flickr 原页面现在已经打不开。

| 照片 | 作者 | 说明 |
|---|---|---|
| [油田](docs/images/oilfield.jpg) | [CGP Grey](https://www.flickr.com/photos/cgpgrey/4889462844) | 美国加州的一片油田，每台抽油机下面是一口井。有裁切 |
| [井场](docs/images/well-site.jpg) | [Nestor Galina](https://www.flickr.com/photos/nestorgalina/1182539477) | 井场上的一台抽油机，护栏上挂着警示牌 |
| [旧抽油机](docs/images/old-pumpjack.jpg) | [Ray Bodden](https://www.flickr.com/photos/rcbodden/5142987254) | 用在截图里，牌子已打码 |
| [电线](docs/images/loose-wires.jpg) | [Andrew Fresh](https://www.flickr.com/photos/afresh1/4513262282) | 一辆房车里没接好的电线，不是油田。用在截图里 |
