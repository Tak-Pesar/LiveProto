# 连接

> 本页说明当网络状况不佳时，<mark>LiveProto</mark> 会做些什么

---

## 重连 :id=reconnection

当连接断开（被重置、意外 EOF、超时、代理失效……）时，客户端不会停止，而是自动执行以下步骤

- 关闭损坏的 socket，并使用相同的设置和相同的代理打开一个新的 socket
- 第一次重试立即进行，之后依次等待 `0.5`、`1`、`2`…… 秒，最长不超过 `RECONNECT_MAX_DELAY`，并带有少量随机抖动，避免大量客户端在同一时刻同时恢复
- MTProto 会话、授权密钥（auth key）和授权状态保持不变，无需重新登录
- 会重新发送 `initConnection`；如果你接收更新，还会通过 `getDifference` 拉取错过的更新

?> 主连接会立即重连；媒体连接以及到其他数据中心的额外连接会在下一个请求需要它们时再重连；设置 `$settings->setAutoReconnect(false)` 后，主连接也采用同样的行为

## 等待中的请求 :id=pending-requests

连接断开时正在等待响应的请求既不会丢失，也不会被执行两次

- 请求会在同一会话中使用相同的 message id 重新发送；对于已经见过的 message id，Telegram 会返回已保存的响应，而不会再次执行
- 客户端离线期间发送的请求会在队列中等待，重连后再发送
- 等待超过约 `4.5` 分钟的请求已无法安全地重复，它会以 `NetworkError` 失败，是否重新发送由你决定
- 关闭客户端时，所有仍在等待的请求都会以 `NetworkError` 失败

```php
use Tak\Liveproto\Errors\NetworkError;

try {
	$client->messages->sendMessage(peer : $peer,message : 'Hello',random_id : $random_id);
} catch(NetworkError $error){
	if($error->recoverable):
		/* The network is the problem , it is fine to try again later */
	else:
		/* The settings are the problem , like a wrong proxy password */
	endif;
}
```

!> 如果想限制单个请求的等待时间，请为它传入 `timeout`，例如 `$client->help->getConfig(timeout : 10)`

## 停滞的连接 :id=stalled-connections

连接可能看起来是打开的，但实际上没有任何数据通过，因此客户端会对它进行检查

- 如果 `PING_INTERVAL` 秒内没有收到任何数据，就会发送一次 ping
- 如果 `15` 秒内没有收到应答，连接会被替换，等待中的请求会重新发送
- 数据包在传输中途停滞 `READ_TIMEOUT` 秒时，处理方式相同
- 未通过 MTProto 校验（auth key 错误、message key 错误、校验和错误）的数据包不会被处理，连接会被替换

## 错误 :id=errors

| 错误 | 何时出现 | 客户端的处理 |
|------------|------------|------------|
| `recoverable` = `true` 的 `NetworkError` | 连接重置、EOF、超时、服务器或代理不可达 | 重连并重新发送，只有在它放弃时你才会看到这个错误 |
| `recoverable` = `false` 的 `NetworkError` | 代理凭据错误、代理类型错误、客户端已关闭 | 立即让等待中的请求失败，并以较慢的节奏重试 |
| `TransportError` | Telegram 返回了 `404` 或 `429` 之类的传输层错误码 | 以更长的延迟重连，连续 `3` 次后让等待中的请求失败 |
| `RpcError` | Telegram 对你的请求返回了错误 | 不做任何处理，连接本身是正常的 |

- 如果尝试 `CONNECT_ATTEMPTS` 次后仍无法建立首个连接，`$client->connect()` 会抛出异常，因此错误的代理不会让你的脚本一直挂起
- 以上任何情况都不会让事件循环停止，传输层的错误会被交给正在等待它的那个请求

## 被过滤的网络 :id=filtered-networks

`http`、`socks4` 或 `socks5` 代理收到的 Telegram 地址是未加密的，位于你和代理之间的过滤设备可以读取它，并冒充代理作出应答

- 使用 `http` 代理时，过滤设备会返回 `302` 并附带其拦截页面的地址，例如 `http://10.10.34.35:80`，它是根据请求的 `Host` 头进行匹配的
- 客户端会去掉该请求头再向代理请求一次，并记住可用的形式，无需任何设置
- 如果第二次请求仍被重定向，错误为 `The proxy refused the tunnel with the status 302 Found , it redirects to the private address http://10.10.34.35:80 which is not followed`，这是一个永久性的 `NetworkError`
- 会隐藏地址的代理完全不受此影响：`https`、`socks5s` 或使用 `ee` secret 的 `mtproxy`

?> 代理重定向到另一个公网代理时会被自动跟随，最多 `5` 次

## 调优 :id=tuning

以下变量从环境变量中读取，默认值适用于大多数场景

| 名称 | 默认值 | 含义 |
|------------|------------|------------|
| `CONNECT_TIMEOUT` | `10` | 建立一个连接的秒数，包含与代理的协商 |
| `CONNECT_ATTEMPTS` | `4` | `connect()` 或媒体连接放弃之前的尝试次数 |
| `HANDSHAKE_TIMEOUT` | `15` | 创建 auth key 期间等待每个应答的秒数 |
| `PING_INTERVAL` | `60` | 静默多少秒后发送一次 ping |
| `READ_TIMEOUT` | `60` | 已开始接收的数据包允许保持不完整的秒数 |
| `RECONNECT_MAX_DELAY` | `30` | 两次重连之间的最长间隔 |

```php
putenv('PING_INTERVAL=30');
putenv('RECONNECT_MAX_DELAY=10');
```
