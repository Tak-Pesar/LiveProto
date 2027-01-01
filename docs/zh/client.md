# Client 类

> `Tak\Liveproto\Network\Client` 类就是你要操作的对象，它持有会话、连接和处理器，所有[原始方法](zh/invoking.md)和[库方法](zh/methods.md)都在它上面调用

```php
use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();

$client = new Client('session','sqlite',$settings);
```

?> 注意：`Tak\Liveproto\API` 是同一个类的简短名称，所以 `new \Tak\Liveproto\API('session','sqlite',$settings)` 同样可用

---

## 方法 :id=methods

- `__construct` => <kbd>void</kbd> : 初始化 Telegram 客户端

  - <kbd>string | null $resourceName</kbd> , 已保存会话的标识（传 `null` 表示不会被保存的新会话）
  - <kbd>string | null $storageDriver</kbd> , 存储方式 (e.g. `"mysql"`, `"postgresql"`, `"mongodb"`, `"redis"`, `"sqlite"`, `"string"`, `"text"`) 或 `null`
  - <kbd>Settings $settings</kbd> , 配置设置的实例

- `connect` => <kbd>void</kbd> : 与当前数据中心建立 TCP 连接，如果会话还没有 auth key 就创建它，并初始化连接

  - <kbd>bool $reconnect = false</kbd> , 已连接时是否强制重连
  - <kbd>bool $reset = false</kbd> , 重连时是否创建新的 auth key
  - <kbd>bool $origin = true</kbd> , 是否为主连接，主连接会被初始化并通过 ping 保持存活

- `init` => <kbd>void</kbd> : 使用你的设置发送 `initConnection`，并把 Telegram 的配置保存在 `$client->config` 中，`connect` 会自动调用它

- `setDC` => <kbd>void</kbd> : 设置某个数据中心的 IP、端口和标识，请在 `connect` 之前调用

  - <kbd>string $ip</kbd> , 数据中心的 IPv4 或 IPv6 地址
  - <kbd>int $port</kbd> , TCP 端口号
  - <kbd>int $id</kbd> , 数据中心的数字标识

- `changeDC` => <kbd>void</kbd> : 立即把主连接迁移到另一个数据中心

  - <kbd>int $dc_id</kbd> , 目标数据中心的 ID

- `switchDC` => <kbd>self</kbd> : 返回另一个使用同一账号连接到某个数据中心的客户端，主连接不变

  - <kbd>? int $dc_id = null</kbd> , 目标数据中心 ID（省略则依次轮换）
  - <kbd>bool $cdn = false</kbd> , 是否优先使用 CDN 端点
  - <kbd>bool $media = false</kbd> , 是否用于 media 连接
  - <kbd>bool $tcpo = false</kbd> , 是否用于支持[传输混淆](zh/enums.md#ProtocolType)的连接
  - <kbd>bool $next = false</kbd> , 是否切换到列表中的“下一个”数据中心
  - <kbd>bool $renew = false</kbd> , 是否创建新的 socket 连接
  - <kbd>int $expires_in = 0</kbd> , 临时授权的有效时间（秒）

- `getTemp` => <kbd>self</kbd> : 获取一个使用临时 auth key 的客户端，该密钥已绑定到永久密钥

  - <kbd>int $dc_id</kbd> , 目标数据中心 ID
  - <kbd>int $expires_in</kbd> , 临时授权设置的 TTL（秒）

- `cleanAuthorizations` => <kbd>void</kbd> : 删除已过期的连接

- `getAuthorizations` => <kbd>array</kbd> : 返回客户端已经打开的到各数据中心的连接

  - <kbd>mixed ...$filters</kbd> , 用于限定结果的可选过滤条件，例如 `id : 2` 或 `ip_address : '149.154.167.51'`

- `isAuthorized` => <kbd>bool</kbd> : 返回客户端当前是否已授权（`Authentication::LOGIN`）

- `getStep` => <kbd>Authentication</kbd> : 返回当前[授权步骤](zh/enums.md#Authentication)的枚举值

- `layer` => <kbd>int</kbd> : 返回 API schema 的 layer 编号

  - <kbd>bool $secret = false</kbd> , 是否返回“私密聊天”的 layer

- `registerFilteredFunctions` => <kbd>void</kbd> : 把你脚本中所有带有 `#[Filter]` attribute 的函数添加为[处理器](zh/handlers.md)，`start` 会自动调用它

- `registerFilteredClasses` => <kbd>void</kbd> : 为你脚本中所有带有 `#[Filter]` attribute 的类创建对象，并把它添加为[处理器](zh/handlers.md)，`start` 会自动调用它

- `addHandler` => <kbd>object</kbd> : 添加一个更新处理器回调，通过返回的对象可以添加[中间件](zh/handlers.md#inline-fluent-builder-functional-style)

  - <kbd>object | callable $callback</kbd> , 收到更新时要调用的处理器
  - <kbd>? string $unique = null</kbd> , 用于标识这个处理器的可选键
  - <kbd>Filter ...$filters</kbd> , 要应用的更新过滤器

- `removeHandler` => <kbd>void</kbd> : 移除之前添加的处理器

  - <kbd>object | callable $callback</kbd> , 要移除的处理器
  - <kbd>? string $unique = null</kbd> , 唯一键（如果当时提供过）

- `fetchUpdate` => <kbd>object</kbd> : 等待一条原始更新，返回的对象有 `await()` 方法用于返回该更新，以及 `cancel()` 方法用于停止等待

  - <kbd>array $updates</kbd> , 你要等待的更新名称，例如 `['updateNewMessage','updateNewChannelMessage']`
  - <kbd>? callable $callback = null</kbd> , 用于接受或拒绝更新的回调，返回 `true` 时该更新被接受
  - <kbd>float $timeout = 0</kbd> , 等待更新的秒数（0 = 一直等到收到更新为止），超时后 `await()` 会抛出异常

- `start` => <kbd>void</kbd> : 建立连接，在需要时完成[授权](zh/authorization.md)，注册处理器并开始接收更新

  - <kbd>bool $run_until_disconnected = true</kbd> , 是否在这里运行事件循环直到客户端停止，传 `false` 时方法会返回，你的代码继续执行

- `stop` => <kbd>void</kbd> : 如果存在 takeout 会话则结束它，断开连接并释放会话的锁

- `disconnect` => <kbd>void</kbd> : 正常关闭 TCP 连接并保存会话

---

## 属性 :id=properties

| 属性 | 类型 | 说明 |
|------------|------------|------------|
| `$client->settings` | `Settings` | 你传给客户端的[设置](zh/configuration.md) |
| `$client->connected` | `bool` | 客户端当前是否已连接 |
| `$client->config` | `object` | Telegram 的 [config](https://tl.liveproto.dev/constructor/config)，在 `connect` 之后可用 |
| `$client->dcOptions` | `array` | 客户端已经打开的连接 |
| `$client->takeoutid` | `int` | [takeout](zh/configuration.md#takeout) 会话的 id，或 `0` |
