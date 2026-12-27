# ClassicCraft 启动器

[ClassicCraft 启动器官网](https://classiccraft.onrender.com/) · [下载 Windows 版](https://classiccraft.onrender.com/#download) · [使用指南](https://classiccraft.onrender.com/guide.html) · [联机手册](https://classiccraft.onrender.com/multiplayer.html) · [GitHub 备用下载](https://github.com/Tissi33348/classiccraft/releases/download/v0.3.15/ClassicCraft-0.3.15-Setup.exe)

ClassicCraft 是一款面向 Windows 10 / 11 x64 的独立 Minecraft Java 版启动器。你可以分开管理不同世界的模组和存档，查看 Java 推荐，检查模组冲突，或通过 P2P 邀请好友加入。

这里提供发布网站和安装包。启动器程序源代码不在这个仓库中。网站截图与短片使用演示数据。

## 0.3.15

模组详情新增「全部模组版本」。可以按游戏版本、加载器和本机实例筛选文件，安装前重新检查所需前置。

安装包为 `ClassicCraft-0.3.15-Setup.exe`，共 125,562,045 字节。首次安装需联网下载并检查 Azul Zulu JDK 27。安装包未签名，Windows 可能显示「未知发布者」。

在安装包所在的目录打开 PowerShell 并运行下方命令，核对文件是否完整。

```powershell
Get-FileHash -Algorithm SHA256 -LiteralPath '.\ClassicCraft-0.3.15-Setup.exe'
```

预期的 SHA-256 值为 `9a3027706604866f719c718c5b8e667ce7c63a53010577994091e5a5574830d7`。

ClassicCraft 不含游戏本体，与 Mojang 或 Microsoft 没有隶属关系，也未获得其官方认可。请使用你合法取得的游戏及第三方内容。
