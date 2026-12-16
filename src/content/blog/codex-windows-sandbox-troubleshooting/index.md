---
title: "Codex Windows「设置未完成」与权限切换失败排查笔记"
pubDate: 2026-12-17
description: "记录 Codex Windows 桌面端卡在「设置未完成」、权限菜单切换失败的排查过程，以及切换沙箱模式后的验证和回退方法。"
category: "技术"
tags: ["Codex", "Windows", "故障排查"]
isDraft: false
image: "https://img.paistar.site/blog/379427bd-203d-48a1-a99a-7aac73bc37cb.webp"
---

记录日期为 2026 年 12 月 17 日。适用环境为 Windows 11 企业版（26100），桌面应用包 OpenAI.Codex 26.1209.2770.0。

## 结论

本机有效的处理方法是把 `%USERPROFILE%\.codex\config.toml` 中的 `[windows]` → `sandbox` 从 `"elevated"` 改为 `"unelevated"`，然后从系统托盘彻底退出应用并重新启动。重启后，Windows 设置提示消失，权限菜单恢复可用。

这项修改绕开了原有的应用包注册故障。尚未验证切回 `elevated` 后能否正常注册。**恢复使用不需要删除账户、重装开发工具或开启完全访问权限。**

## 现象和原因

- 应用提示「Windows 设置未完成 / 设置已停止」，点击「重新设置」后仍未恢复。
- 权限菜单停留在「请求批准」，选择「帮我批准」或「完全访问权限」看起来没有生效。
- 普通命令启动失败，经过额外授权在沙箱外执行的命令却能运行。

本机日志显示 `MXC availability: false`，当时使用的是 `elevated`。这种方式会让命令在专门的低权限 Windows 本地账户下运行。Codex 创建了两个账户，分别是离线用的 `CodexSandboxOffline` 和联网用的 `CodexSandboxOnline`。

桌面端准备沙箱运行环境时，Windows 尝试为 `CodexSandboxOffline` 注册带服务的 OpenAI.Codex 应用包。部署日志中的目标账户 SID 与该账户一致。关键错误如下。

```text
sandbox setup required: protected Core registration is missing or out of date
0x80073D28: 需要管理员权限才能安装打包服务
```

这解释了为什么 Windows 设置无法完成。权限菜单也在切换模式并重启后恢复，推测受初始化失败影响。没有独立的界面日志能证明每次点击失败的具体原因。

## 排查中排除了什么

| 检查 | 本机结果 |
| --- | --- |
| 标记文件 `.codex\.sandbox\setup_marker.json` | 当前用户已有完全控制权限，能读取和解析 |
| 配置文件和项目路径 | TOML 解析正常，两个项目路径均存在 |
| Windows 沙箱服务 | 服务正在运行，重启后注册仍失败 |
| 命令行和桌面端对比 | 两种模式在命令行都能运行，桌面端仍报注册错误。单独测试 CLI 不足以判断桌面端是否恢复 |

## 如何复现这次修复

1. 保存工作，从系统托盘完全退出桌面应用。
2. 在 PowerShell 中执行以下命令，备份配置并用记事本打开原文件。

```powershell
$config = Join-Path $HOME '.codex\config.toml'
$backup = "$config.bak-$(Get-Date -Format yyyyMMddHHmmss)"
Copy-Item -LiteralPath $config -Destination $backup -ErrorAction Stop
notepad.exe $config
```

3. 找到已有的 `[windows]` 段，只把 `sandbox = "elevated"` 改为下方写法。保留其他配置，不要重复添加同名段。

```toml
[windows]
sandbox = "unelevated"
```

4. 保存并重新打开应用。选择「自定义（config.toml）」验证工作区沙箱。只选「完全访问权限」无法验证沙箱是否恢复，因为该选项会绕过 Codex 沙箱。

## 如何验证

让 Codex 在桌面端对话里执行下面的命令。直接在自己打开的 PowerShell 里运行 `whoami` 只能验证当前终端的身份。

```powershell
whoami.exe
Get-Location
```

本机切换后命令显示当前 Windows 用户。仅凭用户名无法区分受限身份和完全访问，还要核对权限菜单和启动日志。可在 PowerShell 中读取最近的沙箱日志。

```powershell
$log = Get-ChildItem "$HOME\.codex\.sandbox" -Filter 'sandbox*.log' |
    Sort-Object LastWriteTime -Descending |
    Select-Object -First 1
if ($log) {
    Select-String -LiteralPath $log.FullName -Pattern 'Windows sandbox selection|setup required|80073D28' |
        Select-Object -Last 12
}
```

本机 00:05:23 仍报注册错误，00:05:28 仍选用 `elevated`。应用重启后的 00:05:52 起多次记录 `Windows sandbox selection: unelevated`，随后检查的日志中未再出现原注册错误。权限菜单也恢复可用。

## 自定义、沙箱账户和完全访问的区别

| 设置 | 作用 |
| --- | --- |
| `elevated` | 使用独立低权限账户和防火墙规则。初始化需要管理员授权，日常命令不会自动获得管理员权限 |
| `unelevated` | 从当前用户生成受限 Windows 令牌。网络隔离较弱，不支持指定禁止读取的路径 |
| 自定义（config.toml） | 使用配置文件中定义的权限。本机另设了工作区可写、允许联网、按需审批，这些是独立设置 |
| 完全访问权限 | 绕过 Codex 文件系统和网络沙箱，仍受 Windows 自身权限约束 |

官方优先推荐兼容设备使用 MXC，其次是 `elevated`。本机因 MXC 不可用且注册失败，采用 `unelevated` 兼容方案。

## 后续清理与回退

恢复后才按需删除两个 Codex 沙箱账户，并按 SID 核对后删除对应的 Windows 用户配置文件和目录。没有清理旧沙箱的全部网络规则。以后重新初始化 `elevated` 可能再次创建账户。Windows 的 `WsiAccount` 用于 Web 登录，与此次故障无关，已保留。

若要回退，先退出应用，将同一行改回 `sandbox = "elevated"`，保留其他后续修改。本机切换前的备份为 `%USERPROFILE%\.codex\config.toml.bak-20261217000520`。回退可能再次触发注册错误。

## 官方参考

- [OpenAI Windows 沙箱模式与排障](https://developers.openai.com/codex/windows/)
- [OpenAI 权限、审批和联网设置](https://developers.openai.com/codex/agent-approvals-security/)
- [Microsoft Learn 的 Windows Web 登录说明](https://learn.microsoft.com/en-us/windows/security/identity-protection/web-sign-in/)
