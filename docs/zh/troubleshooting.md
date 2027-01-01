# 故障排查

> 这里列出出现问题时你可能看到的消息、每条消息出现的原因以及应对方法，本页中的每条消息都与库输出的文字完全一致，所以你可以直接搜索

---

## 先看这里 :id=first-look

1. 阅读[日志](zh/running.md#logs)文件的最后几行，默认是 `./Liveproto.log`
2. 确认日志没有被关闭，它遵循 PHP 的 `error_reporting`

```php
error_reporting(E_ALL);
```

3. 也看一下 PHP 的错误日志，[处理器](zh/handlers.md)中的错误是用 `error_log` 写到那里的，而不是写进库的日志文件

> 日志文件中的一行是这样的：部分的名称、级别、时间和文本

```text
Client ( Info )                 [ 2026/01/01 12:00:00 ] : Connect to IP : 149.154.167.51 on line 92
```

| 级别 | 用途 |
|------------|------------|
| `Info` | 库的正常工作 |
| `Notice` | 你应该知道的事情，例如一次重连 |
| `Warning` | 某件事失败了，但库继续运行 |
| `Error` | 某件事失败了，并且丢失了一个请求或一个连接 |

---

## 加载库 :id=loading-the-library

> 这些由 `src/loader.php` 以 `LogicException` 抛出，发生在你的任何代码运行之前

- `Minimum PHP version required : 8.4.0`
  - 原因：运行脚本的 PHP 版本太旧
  - 解决：安装 PHP `8.4` 或更高版本，用 `php -v` 检查，Web 服务器使用的 PHP 可能与终端不同
- `PHP must be 64-bit`
  - 原因：使用的是 32-bit 的 PHP
  - 解决：安装 64-bit 的版本
- `Extension gmp is not loaded`
  - 原因：缺少某个必需的扩展，名称会变化
  - 解决：安装并启用它，用 `php -m` 检查，列表见[环境要求](zh/installation.md#requirements)

---

## 创建客户端 :id=creating-the-client

- `ResourceName cannot be an empty string value`
  - 原因：会话名称是 `''`
  - 解决：提供一个名称，或者两个参数都传 `null`
- ``The `resourceName` and `storageDriver` parameters must both be null or both have string values``
  - 原因：两者中只有一个是 `null`
  - 解决：两个都提供，或者都传 `null` 把会话保存在内存中
- `The database mode is invalid ! It must be one of the modes of string , sqlite , mysql , postgresql , mongodb , redis , text !`
  - 原因：第二个参数不是驱动的名称
  - 解决：使用[数据库](zh/database.md)中的某个名称
- `resourceName : must ...`
  - 原因：会话名称不能作为该数据库中的表名
  - 解决：按消息中说明的规则命名，只有字母、数字和 `_` 在所有驱动中都可用
- `Server parameter for mysql database is empty !`
  - 原因：该驱动的某项[数据库设置](zh/configuration.md#database-settings)没有设置，`Username`、`Password`、`Database` 以及其他驱动也是同样的情况
  - 解决：在设置中填写它
- `In the Settings , a valid value for the API ID has not been set`
  - 原因：API ID 是零或负数
  - 解决：填写你从 [my.telegram.org](https://my.telegram.org) 获得的数字
- `In the Settings , a valid value for the API HASH has not been set`
  - 原因：API HASH 不是 `32` 个字符
  - 解决：重新复制一次
- ``The `type` parameter value must be set in the proxy``
  - 原因：[代理](zh/configuration.md#proxy)设置没有类型，`address` 也有类似的消息
  - 解决：修正代理设置

---

## 连接 :id=connecting

- `Connection closed by remote host ( EOF ) !`
  - 原因：服务器或代理关闭了连接
  - 解决：客户端会自动[重连](zh/connection.md#reconnection)，如果发生在第一次连接时，请检查网络和代理，并阅读[被过滤的网络](zh/connection.md#filtered-networks)
- `The server did not answer the handshake in time !`
  - 原因：生成授权密钥时没有收到应答
  - 解决：同上，也可以调大 `HANDSHAKE_TIMEOUT`
- `The connection stalled in the middle of a packet !`
  - 原因：一个数据包没有及时完整到达
  - 解决：阅读[停滞的连接](zh/connection.md#stalled-connections)
- `The TLS handshake with the proxy failed !`
  - 原因：代理没有接受 TLS hello
  - 解决：检查代理的地址和 secret
- `Proxy type ... is out of supported range : socks4 , socks4a , socks5 , socks5h , http , https , mtproxy`
  - 原因：代理类型不在这些之中
  - 解决：使用其中之一
- `The connection was completely closed !`
  - 原因：客户端关闭之后又发送了请求
  - 解决：在 `stop()` 或 `disconnect()` 之后不要再使用客户端
- `Fingerprint not found !`
  - 原因：服务器提供的公钥中没有库认识的
  - 解决：更新库，如果反复出现请发送日志
- `Authentication failed !`
  - 原因：授权密钥的生成没有完成
  - 解决：重新运行，如果反复出现请发送日志
- `The ID of the test data center must be less than 3`
  - 原因：[DC](zh/configuration.md#dc) 设置为 `4` 或 `5`，同时开启了 [Test Mode](zh/configuration.md#test-mode)，而测试服务器只有 `3` 个数据中心
  - 解决：修正设置

- `Security` 类的错误，例如 `Nonce from server is not equal to nonce !` 或 `Received msg key does not match with expected one !`，表示某个应答没有通过 MTProto 的检查，在生成授权密钥期间该错误会被抛出，之后则写入日志并重新建立连接
- `$client->connect()` 在尝试 `CONNECT_ATTEMPTS` 次之后抛出错误，各错误类的表格见[连接](zh/connection.md#errors)

---

## 登录 :id=login

- 脚本一直等待，什么也不显示
  - 原因：它在一个没人看得到的终端里询问手机号
  - 解决：先在终端里登录一次，然后再放到后台运行
- `Your account has a password !`
  - 原因：开启了两步验证
  - 解决：在下一个问题中输入密码
- `The phone code is invalid !`
  - 原因：验证码错误
  - 解决：重新运行并输入新的验证码
- `Cli login does not support the stage your account is logged into ( ... ) !`
  - 原因：登录处于终端无法提问的步骤
  - 解决：在你的代码中完成登录，阅读[授权](zh/authorization.md)
- `login.php must be included from Client::start()`
  - 原因：直接打开了 `src/login.php`
  - 解决：打开你自己脚本的地址，阅读[在浏览器中](zh/running.md#in-the-browser)
- `One of the code / password / bot_token / web_token / email parameters must be entered in the sign_in method !`
  - 原因：调用 `sign_in` 时没有传参数
  - 解决：传入其中之一

---

## 运行 :id=running

- `The process was stopped`
  - 原因：收到了停止信号，或者在开启 [Hot Reload](zh/running.md#hot-reload) 的情况下再次启动了同一个脚本
  - 解决：如果是你自己操作的就不用管，否则找出是什么启动了第二个副本，例如 cron job 或浏览器的第二次请求
- `⚠️ Previous process + one more process are in the execution queue...`
  - 原因：Hot Reload 已关闭，一个副本正在运行，另一个已经在等待
  - 解决：等待，或者停止正在运行的那个
- `The start request has been queued for execution !`
  - 原因：Hot Reload 已关闭，这个副本在等待正在运行的那个结束
  - 解决：不用处理，之后它会自动开始
- `Signal handling requires pcntl extension !`
  - 原因：没有加载 `pcntl` 扩展，所以 `Ctrl+C` 无法干净地停止客户端
  - 解决：安装 `pcntl`，Windows 上没有这个扩展
- `The session is not set up , I can not save new information !`
  - 原因：会话数据在绑定到会话之前就被保存了
  - 解决：请发送日志，这不是你代码的错误

!> 两个进程绝不能同时使用同一个会话，不要从正在运行的会话中复制任何东西，并为每个脚本使用各自的会话名称

---

## 请求 :id=requests

- `You are not yet connected to send a request !`
  - 原因：在 `connect()` 或 `start()` 之前，或者客户端停止之后调用了方法
  - 解决：先连接
- `Call to undefined function name()`
  - 原因：这个名称既不是 schema 中的方法，也不是构造器，也不是客户端的方法
  - 解决：在 [TL 文档](https://tl.liveproto.dev)中检查拼写和命名空间，较新 Layer 的方法需要较新版本的库
- `Namespace (...) not found !`
  - 原因：传给 `$client(...)` 的字符串中有多于一个 `.` 或 `/`
  - 解决：写成 `messages.sendMessage` 这样
- `$name must be ... type , given ...`
  - 原因：某个参数是另一种类型的 TL 对象
  - 解决：传入消息中指出的类型，阅读 [TL 对象](zh/objects.md)
- `A valid peer id was not found in your object`
  - 原因：你作为 Peer 传入的对象中没有库能识别的 id
  - 解决：传入 id、用户名或 input peer
- `PEER_ID_INVALID` 这样的 `RpcError`
  - 原因：Telegram 拒绝了请求
  - 解决：在 [RPC 错误](zh/errors.md)中查找该名称，`getDescription()` 给出的是同样的文本
- `FLOOD_WAIT_X`
  - 原因：请求过多，`X` 是秒数
  - 解决：等待，客户端会自动等待，上限为 [Flood Sleep Threshold](zh/configuration.md#flood-sleep-threshold)
- `File ... not found !`
  - 原因：传给上传的路径不存在
  - 解决：传入正确的路径，相对路径从工作目录算起

?> 注意：会话从未见过的 Peer 不能通过数字 id 使用，Telegram 需要它的 access hash，请开启 [Auto Cache Peers](zh/configuration.md#auto-cache-peers) 或者先用一次用户名

---

## 更新 :id=updates

- 处理器从未被调用
  - 原因：它的过滤器不匹配，或者类或函数是在 `start()` 之后声明的
  - 解决：阅读日志中 `Updates` 的那些行，它们会说明哪个处理器的哪项检查没有通过
- 处理器被调用了，但什么也没发生
  - 原因：它抛出了异常
  - 解决：查看 PHP 的错误日志，或者在处理器中加上 `try` 和 `catch`
- 连接断开期间的更新始终收不到
  - 原因：[Receive Updates](zh/configuration.md#receive-updates) 已关闭
  - 解决：开启它
- 带 `#[Filter]` 的函数和类没有被调用
  - 原因：它们由 `start()` 注册，而脚本只使用了 `connect()`
  - 解决：使用 `start()`，或者用 `addHandler` 添加它们
- 启动之后收到旧的更新
  - 原因：客户端之前离线，正在恢复错过的内容
  - 解决：这是库的正常工作

---

## 寻求帮助 :id=asking-for-help

> 在[聊天群](https://t.me/LiveProtoChat)里提问时，请提供这些信息

- PHP 的版本、库的版本以及你的操作系统
- 能重现问题的最短脚本
- 完整的错误消息和日志文件的最后几行

!> 请从你发送的所有内容中删除手机号、API HASH、机器人 token 和 `text` 会话，并且绝不要把会话文件发给任何人，它意味着对账号的完全访问

?> 注意：安全问题不要发到聊天群，请按照仓库中 `SECURITY.md` 文件说明的方式报告
