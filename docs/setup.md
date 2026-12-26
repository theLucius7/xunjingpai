# 运行和打包

安装依赖、配置 API Key 和启动，见 [README 的快速开始](../README.md#快速开始)。这里是其余的步骤和常见问题。给课程交的源码包怎么打，见[提交和录视频](submission.md#打源码包)。

## 用手机打开

- **iPhone 要先登录**：在电脑上运行 `npx expo login`，并在 Expo Go 里登录同一个账号。
- **关掉 Expo Go 的自动更新**：商店版计划在 2027 年 1 月初换成 SDK 59，换了就打不开本项目。
- **手机连不上电脑**（例如校园网不允许设备互访）：改用 `npx expo start --tunnel`，同样需要先登录。
- **`npm ci` 提示有漏洞**：来自 Expo 的打包工具，可以忽略。不要运行 `npm audit fix --force`，它会把 Expo 降到 SDK 52，项目就启动不了。

## 测试识图接口

在电脑上单独请求一次接口，确认 API Key 可用：

```bash
node --env-file=.env.local tools/test-ai.mjs docs/images/old-pumpjack.jpg
```

主模型返回 429 时，脚本会接着试备用模型，和应用一样。两个都是 429，就过一会儿再试。

换成自己的照片时，用 1 MB 以内的 JPG 或 PNG。iPhone 拍的 HEIC 照片先在 Mac 上转换：

```bash
sips -s format jpeg -Z 1280 原图.HEIC --out 照片.jpg
```

## 打安卓安装包

安装包（APK）在 Expo 的服务器上打，电脑上不用装 Android Studio。第一次打包前先做三步：

1. 登录 Expo 账号：

   ```bash
   npx eas-cli@latest login
   ```

2. 创建项目。这条命令会把项目编号写进 `app.json`，不提交也能打包，验收完再一起提交：

   ```bash
   npx eas-cli@latest init
   ```

3. 把 Key 存一份到 Expo，因为服务器读不到电脑上的 `.env.local`。运行后按提示粘贴 Key。漏掉这一步也能打包成功，但应用里会提示“没有配置 API Key”：

   ```bash
   npx eas-cli@latest env:set preview --name EXPO_PUBLIC_ZHIPU_API_KEY --type string --visibility sensitive
   ```

以后每次打包只要这一条，打完用安卓手机打开终端里的下载链接就能安装。第一次会问要不要生成签名密钥（Keystore），选是，由 Expo 保管：

```bash
npx eas-cli@latest build --platform android --profile preview
```

- **装不上**：先看手机是不是拦截了未知来源的应用，允许这一次。还不行，就卸载手机上旧的巡井拍再装：不同地方打的安装包签名不同，不能互相覆盖。卸载会删掉手机里的记录。
- **打开就闪退**：手机打开“USB 调试”，用数据线连上电脑，运行 `adb logcat -d -b crash` 取报错原文。没有 `adb`，先运行 `brew install --cask android-platform-tools`。
- **版本号**在 `app.json`：`version` 给人看；`android.versionCode` 是安卓判断新旧用的整数，每次发新安装包加 1。
- **不要公开分发**：拿到安装包的人能从里面取出 Key。课程结束后，到智谱后台删掉这个 Key。

## 加一个巡检点

1. 在 `src/constants/wells.ts` 的 `SITES` 里加一行。`code` 是二维码的内容，也是页面地址，只用字母、数字和短横线；`name` 是显示的名称。不要用真实的井号。

   ```ts
   { code: 'B07-2', name: 'B07-2 井' },
   ```

2. 生成二维码，内容和 `code` 完全一样：

   ```bash
   npx qrcode -o docs/images/qr-B07-2.png -w 432 "B07-2"
   ```

3. 运行 `npx tsc --noEmit`，打开应用看今日巡检是不是多了一处，再扫一次新的二维码。

今日巡检、手动选井号、统计都从这个列表里取，所以只改这一处。改完提交，写清楚改了什么、怎么验证的。
