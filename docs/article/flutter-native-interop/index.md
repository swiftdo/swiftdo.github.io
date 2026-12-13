---
title: Flutter Native Interop 实战：八步把 Pigeon 从通道换成 FFI / JNI
description: 从一个已有 Pigeon 定义的插件出发，八步切到 native interop：写定义、开开关、跑生成、改原生签名、注册、修构建、验证。每步给出产物与检查点，后附八条常见报错的修法。
createTime: 2026/12/13 22:10:00
date: 2026-12-13
tags:
    - Flutter
    - Pigeon
    - 原生互操作
    - 插件
---

# Flutter Native Interop 实战：八步把 Pigeon 从通道换成 FFI / JNI

这篇是可执行的迁移教程。拿一个已经在用 Pigeon 的插件，把它从平台通道切到 native interop。做完之后，Dart 侧能同步拿到原生返回值，也能从后台 isolate 直接调用。

前提四样。Flutter 3.50 以上。JDK 17 到 21。macOS 上装好 Xcode 命令行工具。手上有一个带 Pigeon 定义的插件。

[![八步流程与各自的产物、检查点：建骨架、写定义、开开关、跑生成、改签名、注册调用、修构建、验证](/imgs/native-interop-steps.svg)](/imgs/native-interop-steps.svg)

*按编号走，别按兴趣跳。第 4 步之前不要碰构建系统，第 7 步之前不要出 release 包，这两处顺序颠倒会让排查量翻倍。*

## 先花两分钟确认方向

三种走法，选错了写完才发现就白干。

Pigeon 加平台通道，五平台通用，稳，但每次调用要过编解码，只能异步。

Pigeon 加 native interop，直达 FFI 与 JNI，能同步，但官方标注预览，只覆盖 Android、iOS、macOS。

FFIgen 与 JNIgen，同样是直达，已经 stable，代价是内存和线程你自己管，绑定出来的是原生形状的 API。

[![三条路的取舍：通道稳但不快，Pigeon native interop 快且省事但为预览，FFIgen 与 JNIgen 稳且快但要自己管内存与线程](/imgs/native-interop-choices.svg)](/imgs/native-interop-choices.svg)

*三张卡按你的约束挑。这篇走中间那张，迁移成本最低。*

三个判断，对上了就继续：

- 插件只跑 Android、iOS、macOS，或者你只关心其中一个平台。
- 有同步返回值的需求，或者高频小调用多到编解码开销开始显眼。
- 不要求覆盖 Windows 与 Linux。

任意一条不满足，先停在通道。迁移不是免费的，第 6 步和第 7 步各能吃掉半天。

## 第 1 步 建骨架

没有现成工程，建一个：

```bash
flutter create \
  --template=plugin \
  --platforms=android,ios,macos \
  device_info
```

想先看官方成品，示例仓库里有现成的：

```bash
git clone https://github.com/flutter/demos
cd demos/native_interop_demos/android_toast_demo
```

检查点：`flutter run` 能把 example 跑起来。跑不起来先修工具链，别往下走。

## 第 2 步 写定义

定义文件放 `pigeons/`，不参与编译。最小心智模型两条：同步方法给立刻要值的场景，加 `@async` 的走原生并发。

```dart
import 'package:pigeon/pigeon.dart';

class DeviceInfo {
  String? model;
  String? version;
}

@HostApi()
abstract class DeviceInfoApi {
  DeviceInfo current();

  @async
  String readBatteryLevel();
}
```

两个限制先写清楚。`@EventChannelApi` 与 `@ProxyApi` 走不了这条路，出现在文件里，生成阶段就会失败。要保留事件流，把它们拆到另一份不启用互操作的定义里。

检查点：文件里只剩 `@HostApi`、`@FlutterApi` 和数据类。

## 第 3 步 打开开关

开关在 `@ConfigurePigeon` 里，一处改完两平台都生效。

```dart
@ConfigurePigeon(
  PigeonOptions(
    appDirectory: './',        // 插件里写 'example/'
    kotlinOptions: KotlinOptions(useJni: true),
    swiftOptions: SwiftOptions(
      useFfi: true,
      ffiModuleName: 'Runner',
    ),
  ),
)
class PigeonConfig {}
```

依赖要显式装。生成脚本会 import 它们，`dart pub publish --dry-run` 也会一项项核对：

```bash
flutter pub add dev:pigeon
flutter pub add ffi objective_c meta
flutter pub add dev:ffigen
flutter pub add 'jni:^1.1.1' meta
flutter pub add 'dev:jnigen:^1.0.0'
```

`appDirectory` 指向编译后的应用根目录，插件写 `example/`，独立应用写 `./`。`ffiModuleName` 填应用的 Swift 模块名，默认 `Runner`，iOS 与 macOS 两处必须同名。

检查点：两个开关都是 `true`。少一个，对应平台还会走通道，而且不报错。

## 第 4 步 跑生成

```bash
dart run pigeon --input pigeons/messages.dart
```

生成物三样。Dart 侧一份 `messages.g.dart`。`tool/pigeon/` 下两份配置脚本，pigeon 会顺带调用 ffigen 与 jnigen。iOS 与 macOS 目录里的 `_objc_gen/`，通常是 `.h`，定义里有异步回调、闭包或 `@FlutterApi` 时还会生成 `.m`。

**同步方法还返回 `Future`，说明开关没生效。** 打开 `messages.g.dart` 看方法签名，再回第 3 步。

检查点：Dart 侧是 `DeviceInfo current()`，不是 `Future<DeviceInfo>`。

## 第 5 步 改原生签名

通道时代用 completion 回调，现在换成原生并发。

```kotlin
class DeviceInfoApiImpl : DeviceInfoApi {
  override fun current(): DeviceInfo = DeviceInfo(
    model = Build.MODEL,
    version = Build.VERSION.RELEASE,
  )

  override suspend fun readBatteryLevel(): String {
    return withContext(Dispatchers.IO) {
      // 读电量
    }
  }
}
```

```swift
final class DeviceInfoApiImpl: DeviceInfoApi {
  func current() throws -> DeviceInfo {
    DeviceInfo(
      model: UIDevice.current.model,
      version: UIDevice.current.systemVersion
    )
  }

  func readBatteryLevel() async throws -> String {
    // 读电量
  }
}
```

`@TaskQueue` 不再支持，后台执行搬进 `withContext(Dispatchers.IO)` 或 Swift 的 `Task`。不想改原生签名也行，保持同步，在 Dart 侧用 `Isolate.run` 卸负荷。

检查点：原生模块编译通过，方法签名里没有 callback 参数。

## 第 6 步 注册与调用

Android 侧在插件生命周期里注册，注销要成对：

```kotlin
override fun onAttachedToEngine(
  binding: FlutterPlugin.FlutterPluginBinding
) {
  DeviceInfoApiRegistrar().register(this, binding)
}

override fun onDetachedFromEngine(
  binding: FlutterPlugin.FlutterPluginBinding
) {
  DeviceInfoApiRegistrar().unregister(this, binding)
}
```

iOS 与 macOS 用 registrar 注册：

```swift
DeviceInfoApiSetup.register(
  api: DeviceInfoApiImpl(),
  registrar: registrar
)
```

Dart 侧把构造换成 `createWithNativeInteropApi()`，并且必须延迟：

```dart
class DeviceInfoPluginAndroid extends DeviceInfoPluginPlatform {
  DeviceInfoPluginAndroid({DeviceInfoApi? api})
      : _apiOverride = api;

  final DeviceInfoApi? _apiOverride;

  late final DeviceInfoApi api = _apiOverride ??
      DeviceInfoApi.createWithNativeInteropApi();

  @override
  DeviceInfo current() => api.current();
}
```

**这一条漏了，release 包会一启动就闪退。** 插件声明了 `dartPluginClass` 时，Flutter 在 `main()` 之前调 `registerWith()`。那一刻 Android 侧的 JNI 还没初始化。构造函数初始化列表里急着创建，日志只有一行 `JNI is not initialized`。

多引擎还有一层要注意。Flutter 3.50 起，插件 binding 与 registrar 能拿到引擎标识，注册与查找按 `engineId` 精确匹配。更早的版本只能按名字找，同时挂两个引擎会串到错误的实例上。要做后台预热那种双引擎，先把 Flutter 升到 3.50。

检查点：`flutter run` 正常，`flutter build apk --release` 装到机器上启动不崩。

## 第 7 步 修构建

四件事，按顺序做。

pubspec 里每个生成器依赖都写出来。第 3 步已经装过，插件发布前再核一次。

CocoaPods 的 podspec 要把 Swift 与 `_objc_gen` 收进源码：

```ruby
s.source_files = 'Sources/**/*.{swift,m,h}'
```

SwiftPM 只在生成了 `.m` 时才给 `_objc_gen` 加 Objective-C target。只有 `.h` 时加上去，Xcode 报 `Build input file cannot be found: .../_objc_gen.o`。同时插件依赖 `FlutterFramework`：

```swift
dependencies: [
  .package(
    name: "FlutterFramework",
    path: "../FlutterFramework"
  )
]
```

`ffiModuleName` 要与应用的 `PRODUCT_MODULE_NAME` 一致。macOS 模板默认拿应用名当模块名。在 `macos/Runner/Configs/AppInfo.xcconfig` 里改一行最省事：

```
PRODUCT_MODULE_NAME = Runner
```

`_objc_gen/*.o` 是中间产物，别提交，也别放进 podspec 的源码通配里。

检查点：`flutter build ios --release`、`flutter build macos --release`、`flutter build apk --release` 三条都过。

## 第 8 步 验证它真的没走通道

[![上排是平台通道的调用路径，下排是 FFIgen 与 JNIgen 的直接调用；右侧标出直接调用之后由插件负责的内存生命周期与线程亲和性](/imgs/native-interop-boundary.svg)](/imgs/native-interop-boundary.svg)

*对照上排检查。Dart 调用还返回 `Future`、还要 `await`，就说明仍站在通道那一侧。*

三个检查，全过才算真的切完。

同步返回。写 `final info = api.current();`，不加 `await` 能编译。

后台 isolate。写 `await Isolate.run(() => api.current());`，不抛 `BackgroundIsolateBinaryMessenger` 相关错误。通道时代这一步要先传 `RootIsolateToken`，现在不用。

线程。在原生方法里打一行 `Thread.currentThread().name`，Swift 侧打 `Thread.isMainThread`。从主 isolate 调，应落在平台主线程。从后台 isolate 调，应落在该 isolate 的线程，不在主线程。

任意一条不过，先别改别的。多数情况是第 3 步的开关，或者第 6 步的注册没生效。

## 卡住了看这里

| 现象 | 原因 | 处理 |
|---|---|---|
| 日志只有 `JNI is not initialized`，release 一启动就闪退 | `dartPluginClass` 在 `main()` 之前注册，构造函数里急切创建了 API | 改 `late final`，延迟到首次使用 |
| Xcode 报 `Build input file cannot be found: .../_objc_gen.o` | `_objc_gen` 只有头文件，却加了 ObjC target | 生成过 `.m` 才加 target |
| 删掉次级引擎后，主引擎的插件失效 | 没按引擎注销 | `unregister(api, engine)` 与注册成对 |
| 回调触发时崩溃，没有 Dart 栈 | 发起调用的 isolate 已经退出 | 挂起期间保证 isolate 存活 |
| 偶发卡死，两边都在等对方 | Java 回调落在创建它的 isolate，与 Java 线程互等 | 回调里不要同步等原生锁 |
| 内存持续上涨，出现 `DoubleReleaseError` | JNI 全局引用没释放，上限 50,000 个 | 用 `.release()` 或 `.using()` 包住 |
| 生成阶段直接失败，报事件通道相关 | `@EventChannelApi` 或 `@ProxyApi` 出现在同一文件 | 拆到不启用互操作的定义里 |
| 方法签名还是 `Future`，调用处要 `await` | `useFfi` / `useJni` 没开，或没重跑生成 | 回第 3 步、第 4 步 |

排查 JNI 的释放问题，先开这个开关：`Jni.captureStackTraceOnRelease = true`。它会在释放时记下堆栈。重复释放和释放后使用，堆栈几乎是唯一能看的线索。

## 可选：测一次你自己的调用

官方公告里没有基准数字，只有机制描述。快多少要自己量。

拿同一个方法调 1000 次，用 DevTools 的 Timeline 各记一次。通道版本一次，native interop 版本一次，比较帧时间和主线程占用。

值得量的只有三种场景。图像帧、音频缓冲这类大块原始数据。每帧几十次的属性读取。必须同步拿到结果的 getter。一次点击弹个 toast，量了也看不出差别。

## 收尾

迁完之后回头看那两条公告，就不别扭了。3.50 给了直接调用，代价从引擎挪到插件里，写插件的人要接住内存和线程。

**边界现在在你的代码里。** 下一版 Pigeon 若把预览转正，接住它的还是同一份 schema，改动量不大。

插件要覆盖 Windows 或 Linux 的，留着通道，别迁。

## 参考

- [官方 native interop 示例（flutter/demos）](https://github.com/flutter/demos/tree/main/native_interop_demos)
- [Pigeon 迁移指南：从平台通道到 native interop](https://github.com/flutter/packages/blob/main/packages/pigeon/native_interop_migration_guide.md)
- [Pigeon 文档](https://docs.flutter.dev/interop/pigeon)
- [Native interop 总览（docs.flutter.dev）](https://docs.flutter.dev/interop)
- [FFIgen 文档](https://docs.flutter.dev/interop/ffigen)
- [JNIgen 文档](https://docs.flutter.dev/interop/jnigen)
- [Announcing stable direct native interoperability（Flutter 官方博客）](https://flutter.dev/blog/stable-native-interop)
