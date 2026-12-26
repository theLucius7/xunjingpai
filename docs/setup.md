# 运行和打包

安装依赖和启动，见 [README 的快速开始](../README.md#快速开始)。这里是其余的步骤和常见问题。给课程交的源码包怎么打，见[提交和录视频](submission.md#打源码包)。

## 用手机打开

这一节讲怎么用 Expo Go 打开源码，没有在 iPhone 上测试过。安卓手机更省事的办法是[直接装安装包](#安装安卓演示包)。

- **iPhone 要先登录**：在电脑上运行 `npx expo login`，并在 Expo Go 里登录同一个账号。
- **关掉 Expo Go 的自动更新**：商店版计划在 2027 年 1 月初换成 SDK 59，换了就打不开本项目。
- **手机连不上电脑**（例如校园网不允许设备互访）：改用 `npx expo start --tunnel`，同样需要先登录。
- **`npm ci` 提示有漏洞**：来自 Expo 的打包工具，可以忽略。不要运行 `npm audit fix --force`，它会把 Expo 降到 SDK 52，项目就启动不了。

## 填 API Key

识图接口要用自己的 Key，在应用的“设置”里填，每台手机填一次。应用和安装包里都不带 Key。

1. 点首页右上角的齿轮，再点“打开智谱网站”，登录后新建一个 Key，复制下来。
2. 回到应用，粘贴，点“保存”。显示“已经填好了”就行，之后 Key 不会再显示出来。

- **在电脑上复制的 Key**：iPhone 和 Mac 登录同一个 Apple 账号时，在 Mac 上复制，可以直接在 iPhone 上粘贴。安卓手机就在手机上打开智谱网站复制，不要用聊天软件传。
- **弹出“安全键盘”**：有的安卓手机会这样，上面没有粘贴按钮。长按输入框，再点“粘贴”就行。
- **保存是灰色的**：复制时多带了中文、空格或看不见的字符，输入框下面会写明，重新复制一次。
- **换 Key**：粘贴新的再保存。分析失败时提示“API Key 不能用”，多半是没有复制完整，或者 Key 已经在智谱后台删掉了。
- **不用了**：在设置里点“清除已保存的 Key”。课程结束后，到智谱后台把它也删掉。

## 测试识图接口

在电脑上单独请求一次接口，确认 Key 可用。这个脚本读不到手机里的 Key，要在项目根目录新建 `.env.local`，写上下面这一行。这个文件不会进入仓库，应用也不用它。

```
ZHIPU_API_KEY=你的Key
```

```bash
node --env-file=.env.local tools/test-ai.mjs docs/images/old-pumpjack.jpg
```

主模型返回 429 时，脚本会接着试备用模型，和应用一样。两个都是 429，就过一会儿再试。

换成自己的照片时，用 1 MB 以内的 JPG 或 PNG。iPhone 拍的 HEIC 照片先在 Mac 上转换：

```bash
sips -s format jpeg -Z 1280 原图.HEIC --out 照片.jpg
```

## 安装安卓演示包

安卓手机可以[直接下载 xunjingpai-1.2.0.apk](https://github.com/theLucius7/xunjingpai/releases/download/v1.2.0/xunjingpai-1.2.0.apk)，也可以在 [GitHub Releases](https://github.com/theLucius7/xunjingpai/releases/tag/v1.2.0) 的 Assets 中选择 APK。安装包使用调试签名，仅供课程演示。装好后无需 Expo Go 或电脑上的开发服务器。GitHub 自动生成的源码压缩包不含 APK。

**在手机上安装**　打开浏览器的下载记录或文件管理器的“下载”目录，点开 APK，核对应用名“巡井拍”，按系统提示确认安装。

**用 USB 安装**　电脑需要 Android SDK Platform-Tools。手机开启 USB 调试，连上数据线并解锁，在手机上确认这台电脑的调试请求。进入 APK 所在的目录，运行以下命令。

```bash
adb devices -l
adb -d install ./xunjingpai-1.2.0.apk
```

- 设备状态应为 `device`。看到 `unauthorized` 时，先解锁并确认调试请求。`-d` 要求只连一台 USB 设备。
- 安装时留意手机上的确认框。遇到 `INSTALL_FAILED_USER_RESTRICTED`，可把包复制到“下载”目录，再在手机上点开安装。

  ```bash
  adb -d push ./xunjingpai-1.2.0.apk /sdcard/Download/
  ```

**核对版本**　打开“巡井拍”，点首页右上角的齿轮进入设置，底部应显示“巡井拍 1.2.0”。要演示 AI 识图，先在手机上[填 API Key](#填-api-key)。不填也能巡检，分析失败后可点“手动填写”。

发布页提供 [SHA-256 校验文件](https://github.com/theLucius7/xunjingpai/releases/download/v1.2.0/xunjingpai-1.2.0.apk.sha256)，和 APK 放在同一目录后，可运行 `shasum -a 256 -c xunjingpai-1.2.0.apk.sha256`。发布包与原交付包的 APK 一致，SHA-256 为 `71c76ecf76b830656216df48cb09f41486f8ffccdd02d22755dc00774565a363`。在 Mac 上用 `shasum -a 256 xunjingpai-1.2.0.apk` 核对。自行编译的包不适用这个值。

## 打安卓安装包

改了代码想自己打一个，就在 Expo 的服务器上打，电脑上不用装 Android Studio。第一次打包前先做两步：

1. 登录 Expo 账号：

   ```bash
   npx eas-cli@latest login
   ```

2. 创建项目。这条命令会把项目编号写进 `app.json`：

   ```bash
   npx eas-cli@latest init
   ```

以后每次打包只要这一条，打完用安卓手机打开终端里的下载链接就能安装。第一次会问要不要生成签名密钥（Keystore），选是，由 Expo 保管：

```bash
npx eas-cli@latest build --platform android --profile preview
```

- **装好之后**：安装包里没有 Key，先在设置里[填一次](#填-api-key)。
- **装不上**　先看[安装安卓演示包](#安装安卓演示包)。如果报 `INSTALL_FAILED_UPDATE_INCOMPATIBLE`，检查新旧包的签名，优先找原签名的包覆盖安装。卸载会删掉记录、照片和 Key。
- **打开就闪退**：手机打开“USB 调试”，用数据线连上电脑，运行 `adb logcat -d -b crash` 取报错原文。没有 `adb`，先运行 `brew install --cask android-platform-tools`。
- **版本号**在 `app.json`：`version` 给人看；`android.versionCode` 是安卓判断新旧用的整数，每次发新安装包加 1。

## 加一个巡检点

1. 在 `src/constants/wells.ts` 的 `SITES` 里加一行。`code` 是二维码的内容，也是页面地址，只用字母、数字和短横线；`name` 是显示的名称。不要用真实的井号。

   ```ts
   { code: 'C03-1', name: 'C03-1 井' },
   ```

2. 生成二维码，内容和 `code` 完全一样：

   ```bash
   npx qrcode -o docs/images/qr-C03-1.png -w 432 "C03-1"
   ```

3. 运行 `npx tsc --noEmit`，打开应用看今日巡检是不是多了一处，再扫一次新的二维码。

今日巡检、手动选井号、统计都从这个列表里取，所以只改这一处。
