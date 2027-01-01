# 架构

> 这里说明这个库是如何构建的、每个部分负责什么，以及一个请求和一个更新在代码中经过的路径，修改库的源码之前请先阅读本页

---

## 包 :id=packages

> LiveProto 不是孤立的，你运行的代码由四个包组成，每个包都有自己的仓库

| 包 | 提供什么 |
|------------|------------|
| [taknone/liveproto](https://github.com/TakNone/LiveProto) | 客户端、网络、加密、会话、更新、过滤器和库方法，也就是你正在阅读的这个仓库 |
| [taknone/bootstrapper](https://github.com/TakNone/Bootstrapper) | TL schema 文件（`api.tl`、`mtproto.tl`、`secret.tl`）、把它们编译为 `schema.bin` 的编译器，以及读取它的类，例如 `Tak\Liveproto\Tl\Schema` 和 `Tak\Liveproto\Tl\TLObject` |
| [taknone/asyncio](https://github.com/TakNone/Asyncio) | 事件循环（Revolt 或 Swoole）、套接字、文件、数据库连接，以及 `async`、`delay`、`retry` 等辅助函数 |
| `taknone/attributes` | `Tak\Attributes\AttributesEngine` 和 `Tak\Attributes\ValidatorInterface`，它们在方法的参数上运行 `#[Type('Message')]` 这类验证器 |

- Bootstrapper 使用同一个 `Tak\Liveproto\` 命名空间，所以 `Tak\Liveproto\Tl\Schema` 这样的类并不在本仓库的 `src` 目录中
- schema 和 [Layer](zh/objects.md#layer) 在 Bootstrapper 中修改，而不是在这里
- [phpseclib](https://github.com/phpseclib/phpseclib) 是另外唯一的 Composer 依赖，由 `composer.json` 要求

---

## 目录 :id=folders

> 库的全部内容都在 `src` 目录中，每个目录的命名空间是 `Tak\Liveproto\<Folder>`

| 目录 | 里面有什么 |
|------------|------------|
| `src/Network` | `Client`、连接（`TcpClient`、`TcpTransport`）、密钥交换（`Handshake`、`PlainSender`）、加密消息（`Sender`）以及基于 TLS 的代理（`TlsHandshake`、`TlsSocket`） |
| `src/Network/Protocols` | 每种传输层一个类：`TcpFull`、`TcpAbridged`、`TcpIntermediate`、`TcpPaddedIntermediate`、`TcpObfuscated` 和 `Http` |
| `src/Tl` | 把你的调用变成请求的 `Caller`、表示线路上一个请求的 `MTRequest`，以及 `Pagination` |
| `src/Tl/Methods` | 客户端的[库方法](zh/methods.md)，每一组对应一个 trait |
| `src/Handlers` | 负责排序更新并调用你的处理器的 `Updates`，以及你的处理器收到的对象 `Events` |
| `src/Filters` | `Filter` 注解、事件、注解过滤器、接口过滤器和 `Middleware` |
| `src/Database` | `Session`、`Content`、`CachedPeers` 以及各个驱动（`MySQL`、`PostgreSQL`、`MongoDB`、`Redis`、`SQLite`） |
| `src/Crypto` | `Aes`、`AuthKey`、`Rsa`、`Factorizator`、`Obfuscation`、`Password` 和 `Rle` |
| `src/Ipc` | `SessionLocker` 和 `SignalHandler`，即会话锁和信号 |
| `src/Errors` | `RpcError`、`NetworkError`、`TransportError`、`Security` 和 `errors.json` |
| `src/Enums` | [枚举](zh/enums.md) |
| `src/Utils` | `Settings`、`Logging`、`Binary`、`Instance`、`Helper`、`Tools`、`StringTools`、`Memory` 和 `TlsHello` |
| `src/Attributes` | `Type` 验证器 |

- `src/loader.php` 由 Composer 加载，它检查 PHP 版本和扩展，并定义别名 `Tak\Liveproto\API`（`Network\Client`）、`Tak\Liveproto\Handler`（`Filters\Filter`）和 `Tak\Liveproto\Errors`（`Errors\RpcError`）
- `src/login.php` 是[浏览器](zh/running.md#in-the-browser)中的登录页面，只有被 `$client->start()` include 时才能工作

---

## 客户端 :id=client

> `Tak\Liveproto\Network\Client` 是你唯一需要创建的类，它继承自 `Tak\Liveproto\Tl\Caller`，下面是它在构造函数中创建的对象

| 对象 | 类 | 职责 |
|------------|------------|------------|
| 日志 | `Utils\Logging` | 读取日志设置 |
| 锁 | `Ipc\SignalHandler` 或 `Ipc\SessionLocker` | 保证一个会话只有一个进程在用，由 [Hot Reload](zh/configuration.md#hot-reload) 设置决定使用哪一个，`text` 会话和内存会话不会创建它 |
| 会话 | `Database\Session` | 用所选的[驱动](zh/database.md)加载和保存会话数据 |
| 处理器 | `Handlers\Updates` | 保存你的处理器和更新的状态 |

> 下面是 `$client->start()` 所做的事情，按此顺序执行

1. 获取会话锁
2. 连接，`connect()` 打开传输层，会话没有授权密钥（auth key）时用 `Handshake` 生成一个新的，创建 `Sender`，并在 `invokeWithLayer` 中连同 `help.getConfig` 一起发送 `initConnection`
3. 会话未授权时进行登录，在 CLI 中通过终端提问，在浏览器中通过登录页面
4. 注册带有 `#[Filter]` 注解的函数和类
5. 设置了 [Takeout](zh/configuration.md#takeout) 时打开 takeout 会话
6. 加载更新的状态
7. 开启了 [Auto Cache Peers](zh/configuration.md#auto-cache-peers) 时填充 Peer 缓存
8. 运行事件循环直到客户端停止，除非你调用的是 `start(false)`

?> 注意：单独调用 `connect()` 只会执行第 `2` 步，所以只使用 `connect` 和 `disconnect` 的脚本没有锁，没有登录提问，也没有已注册的处理器

---

## 请求 :id=request

> 这是 `$client->messages->sendMessage(...)` 这样的调用从你的代码到 Telegram 再返回的路径

```mermaid
flowchart LR
	A[Caller] --> B[MTRequest]
	B --> C[Sender]
	C --> D[TcpTransport]
	D --> E((Telegram))
```

| 步骤 | 位置 | 发生了什么 |
|------------|------------|------------|
| 1 | `Tl\Caller` | `messages` 不是真实的属性，`__get` 返回一个记住了命名空间的 `Properties` 对象 |
| 2 | `Properties::__call` | 用 `Schema::method` 在 schema 中查找这个名称，并从参数中取出库的[附加参数](zh/invoking.md#additional-parameters) |
| 3 | `Properties::__call` | 如果你要求了，请求会被包装进 `invokeWithTakeout`、`invokeWithoutUpdates`、`invokeAfterMsg` 或 `invokeWithBusinessConnection` |
| 4 | `Tl\MTRequest` | 请求得到它的二进制形式，以及一个用于接收应答的 future |
| 5 | `Network\Sender` | 请求得到 message id 和 sequence number，用授权密钥加密后进入队列，然后写入传输层 |
| 6 | `Network\TcpTransport` | [协议](zh/configuration.md#protocol)的类用 `encode` 给数据包加帧，`TcpClient` 把它写入套接字 |
| 7 | `Network\Sender` | 接收循环读取一个数据包，协议的 `decode` 去掉帧，数据包被解密，`rpc_result` 完成该请求的 future |
| 8 | `Properties::__call` | 应答返回给你，或者抛出 `RpcError` |

- 名称不是 schema 中的方法时，会用 `Schema::constructor` 创建同名的构造器，`$client->inputPeerSelf()` 就是这样工作的
- 如果也不是构造器，就调用客户端上同名的方法，再之后你会得到 `Call to undefined function name()`
- 不超过 [Flood Sleep Threshold](zh/configuration.md#flood-sleep-threshold) 的 `FLOOD_WAIT`、代码为 `500` 的错误以及 `Timeout` 会在第 `8` 步内部重试，你不会看到它们
- `$client->send_content(...)` 这样的库方法是 `src/Tl/Methods` 中 trait 里的普通 PHP 方法，它们以同样的方式调用原始方法
- 连接断开时 `Sender` 会做什么，在[连接](zh/connection.md)中有说明

---

## 更新 :id=update

> Telegram 在同一个连接上发送更新，下面是其中一个更新到达你的处理器的过程

```mermaid
flowchart LR
	A((Telegram)) --> B[Sender]
	B --> C[Updates]
	C --> D[Filters]
	D --> E[Handler]
```

| 步骤 | 位置 | 发生了什么 |
|------------|------------|------------|
| 1 | `Network\Sender` | 不是某个请求应答的消息会交给 `Updates::processUpdate` |
| 2 | `Handlers\Updates` | 打开更新容器（`updates`、`updatesCombined`、`updateShort` ...），并保存用户和聊天的 access hash |
| 3 | `Updates::applyUpdate` | 把 `seq`、`qts` 和 `pts` 与已保存的状态比较，重复的更新被跳过，缺失的更新会触发用 `updates.getDifference` 或 `updates.getChannelDifference` 进行的恢复 |
| 4 | `Updates::broadcastUpdate` | 对每个处理器，先检查其参数的[接口](zh/handlers.md#update-filter-interfaces)，再检查它的[注解](zh/handlers.md#update-filter-attributes) |
| 5 | `Filters\Events` | `NewMessage` 这样的事件把更新复制到一个 `Handlers\Events` 对象中，并为它添加[绑定方法](zh/bound.md) |
| 6 | `Filters\Middleware` | 处理器的[中间件](zh/handlers.md#middlewares)可以修改参数或阻止调用 |
| 7 | 你的处理器 | 通过 `async` 调用，所以慢的处理器不会阻塞下一个更新 |

- 每个处理器都会得到自己的一份更新副本
- 处理器内部的异常会被捕获并用 `error_log` 写出，客户端继续运行
- [日志](zh/running.md#logs)中的 `Update Accepted`、`Update Skipped` 和 `Update Missed` 这几行来自第 `3` 步

---

## 会话 :id=session

> `Database\Session` 拥有所有必须在重启后保留的内容：授权密钥、数据中心、更新的状态和缓存的 Peer

| 类 | 职责 |
|------------|------------|
| `Database\Session` | 根据客户端的 `storageDriver` 参数选择驱动，加载数据并保存发生变化的部分 |
| `Database\Content` | 内存中的会话数据，库的其余部分像读写数组或对象一样读写它 |
| `Database\CachedPeers` | 用户、聊天和频道的缓存 |
| `Database\AbstractDB` 和 `Database\AbstractPeers` | 每个数据库驱动都要实现的两个接口 |

- Telegram 数据中心的地址，包括主服务器和[测试服务器](zh/testservers.md)的，都写在 `Database\Session` 中
- 驱动使用 Asyncio 的连接，所以不需要任何 PHP 数据库扩展

?> 注意：要在这些部分中添加或修改内容，请继续阅读[开发](zh/development.md)
