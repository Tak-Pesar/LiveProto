# LiveProto

<p align = 'center'>
<img src = 'https://raw.githubusercontent.com/TakNone/LiveProto/master/docs/_images/logo.png' alt = 'logo' width = '180'/>
<br>
<a href = 'https://github.com/taknone/liveproto/releases'>
    <img alt = 'GitHub Release' src = 'https://img.shields.io/github/v/release/taknone/liveproto?include_prereleases&label=version&logo=github' style = 'margin : 4px'>
</a>
<a href = 'https://packagist.org/packages/taknone/liveproto'>
    <img alt = 'Downloads' src = 'https://img.shields.io/packagist/dt/taknone/liveproto?color=yellow&logo=composer' style = 'margin : 4px'>
</a>
<a href = 'https://packagist.org/packages/taknone/liveproto'>
    <img alt = 'Packagist Pre-release' src = 'https://img.shields.io/packagist/v/taknone/liveproto?color=maroon&include_prereleases&logo=composer' style = 'margin : 4px'>
</a>
<a href = 'https://packagist.org/packages/taknone/liveproto'>
    <img alt = 'License' src = 'https://img.shields.io/packagist/l/taknone/liveproto?logo=composer' style = 'margin : 4px'>
</a>
<a href = 'https://github.com/taknone/liveproto/issues'>
    <img alt = 'issues' src = 'https://img.shields.io/github/issues/taknone/liveproto?color=red&logo=github' style = 'margin : 4px'>
</a>
<a href = 'https://github.com/taknone/liveproto/commits/main'>
    <img alt = 'github last commit' src = 'https://img.shields.io/github/last-commit/taknone/liveproto?color=purple&logo=github' style = 'margin : 4px'>
</a>
<a href = 'https://github.com/taknone/liveproto/commits/main'>
    <img alt = 'github commits' src = 'https://img.shields.io/github/commit-activity/m/taknone/liveproto?color=teal&logo=github' style = 'margin : 4px'>
</a>
</p>

> *PHP 的 MTProto Telegram 客户端*

## 这是什么 :id=what-it-is

这个库让你可以通过 MTProto 协议连接到 Telegram 服务器。它让数据传输更加简单，可以用来创建你自己的机器人和应用。本质上，它就是一个 Telegram 的 MTProto 客户端

借助它，你可以用手机号以**用户**身份登录，或用机器人 token 以**机器人**身份登录，调用 Telegram API 的每一个方法，并接收账号的更新

更多细节请参阅[快速开始](zh/quickstart.md)

## 特性 :id=features

- 极快 — 胜过任何同类库！
- 配置快速简单
- 占用极少的内存和 CPU — 非常轻量
- 可在任何操作系统上运行，包括 Windows、Linux 等
- 完全异步，运行流畅
- 始终跟进 Telegram API 较新的 Layer，包含其全部方法和类型
- 会话可保存在文件、SQLite、MySQL、PostgreSQL、MongoDB 或 Redis 中
- 支持代理：`socks5`、`socks4`、`http`、`https` 和 `mtproxy`
- 私密聊天、使用并行连接的文件传输，以及[语音和视频通话](zh/phptgcalls.md)

## 从哪里开始 :id=where-to-start

| 我想要 | 阅读 |
|------------|------------|
| 安装这个库 | [安装](zh/installation.md) 或 [Docker](zh/docker.md) |
| 创建客户端并登录 | [快速开始](zh/quickstart.md) 和 [授权](zh/authorization.md) |
| 接收消息并回复 | [处理更新](zh/handlers.md) 和 [绑定方法](zh/bound.md) |
| 发送消息、键盘和文件 | [方法](zh/methods.md) |
| 调用 Telegram API 的某个方法 | [调用](zh/invoking.md) |
| 在服务器上运行 | [运行](zh/running.md) |

## 示例 :id=examples

请查看[示例](zh/examples.md)页面

## 社区 :id=community

用户和开发团队通常都在 [Telegram](https://t.me/LiveProtoChat) 上
