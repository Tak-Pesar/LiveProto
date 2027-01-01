# 配置

> 这里说明 <mark>LiveProto 客户端</mark> 的各项设置如何配置

---

## 设置 :id=settings

首先，你需要按自己的需要调整它的设置

?> 注意：启动只需要 `API ID` 和 `API HASH`，其余设置都有默认值，下面的代码只是把它们集中展示在一起

```php
use Tak\Liveproto\Tl\Schema;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();


/* Telegram Settings */
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');
$settings->setDeviceModel('PC 64bit');
$settings->setSystemVersion('4.14.186');
$settings->setAppVersion('1.28.5');
$settings->setSystemLangCode('en-US');
$settings->setLangPack('android');
$settings->setLangCode('en-US');


/* LiveProto Settings ( optional ) */
$settings->setHotReload(false);
$settings->setFloodSleepThreshold(120);
$settings->setReceiveUpdates(false);
$settings->setMaxConnections(10);
$settings->setMinConnections(5);
$settings->setMediaWorkers(3);
$settings->setParallelDownloads(8);
$settings->setParallelUploads(10);
$settings->setAutoCachePeers(false);
$settings->setAutoReconnect(true);
$settings->setIPv6(false);
$settings->setTestMode(false);
$settings->setDC(1);
$settings->setProtocol(Tak\Liveproto\Enums\ProtocolType::FULL);
$settings->setProxy(type : 'socks5',address : '127.0.0.1:443',username : 'ProxyUser',password : 'ProxyPassword');
$settings->setTakeout(message_users : true,message_chats : true,message_megagroups : true,message_channels : true);
$params = Schema::create('jsonObject',[
	'value'=>array(
		Schema::create('jsonObjectValue',[
			'key'=>'tz_offset',
			'value'=>Schema::create('jsonNumber',[
				'value'=>(float) (new DateTime('now',new DateTimeZone(date_default_timezone_get())))->getOffset()
			])
		])
	)
]);
$settings->setParams($params);
$settings->setSaveTime(3);
$settings->setHideLog(false);
$settings->setMaxSizeLog(10 * 1024 * 1024);
$settings->setPathLog('Liveproto.log');


/* If you want to use MySQL / PostgreSQL / MongoDB / Redis */
$settings->setServer('localhost');
$settings->setUsername('Username');
$settings->setPassword('Password');
$settings->setDatabase('DatabaseName');
```

- 每个 `set` 方法都返回设置对象本身，因此可以链式调用，例如 `$settings->setApiId(5368212)->setApiHash('...')`
- 名称不区分大小写，每项设置也都有对应的 `get` 方法，例如 `$settings->getApiId()`
- 设置也可以作为属性来读写，例如 `$settings->hideLog = true`

---

## API ID

- 类型：`Integer` <kbd style="color : red">必填</kbd>
- 默认值：`21724`

如果未设置该参数，默认使用某个官方客户端的 api id；应填入你从 https://my.telegram.org 获取的 API ID

?> 注意：首次运行后，该值会保存在[会话](zh/database.md)中，此后一直使用已保存的值

!> 如果你的客户端不是[官方](zh/configuration.md#Params)客户端，使用[官方](zh/configuration.md#Params)客户端的 **API ID** 是有风险的

## API HASH

- 类型：`String` <kbd style="color : red">必填</kbd>
- 默认值：`3e0cb5efcd52300aec5994fdfc5bdc16`

如果未设置该参数，默认使用某个官方客户端的 api hash；应填入你从 https://my.telegram.org 获取的 API HASH，它始终是 `32` 个字符

!> 如果你的客户端不是[官方](zh/configuration.md#Params)客户端，使用[官方](zh/configuration.md#Params)客户端的 **API HASH** 是有风险的

## Device Model

- 类型：`String` <kbd>可选</kbd>
- 默认值：`$OperatingSystemName`

默认为 php_uname('s')

## System Version

- 类型：`String` <kbd>可选</kbd>
- 默认值：`$ReleaseName`

默认为 php_uname('r')

## App Version

- 类型：`String` <kbd>可选</kbd>
- 默认值：`0.26.8.1721-universal`

默认值是某个[官方](zh/configuration.md#Params)应用的版本号

## System Lang Code

- 类型：`String` <kbd>可选</kbd>
- 默认值：`$Locale`

如果启用了 intl 扩展，则使用系统的区域设置（locale），否则默认值为 'en-US'

## Lang Pack

- 类型：`String` <kbd>可选</kbd>
- 默认值：`android`

!> **如果想使用这项功能，你必须拥有[官方](zh/configuration.md#Params)客户端！**

## Lang Code

- 类型：`String` <kbd>可选</kbd>
- 默认值：`$Locale`

如果启用了 intl 扩展，则使用系统的语言，否则默认值为 'en'

## Hot Reload

- 类型：`Boolean` <kbd>可选</kbd>
- 默认值：`True`

如果该参数设为 false，之前的进程会对会话加锁，阻止它被再次运行

?> 注意：更明确地说，为 false 时，它执行一个进程，让一个进程排队，并取消之后的运行；为 true 时，每次运行脚本，之前的进程都会被断开并杀掉，然后用新的脚本和更新后的代码运行一个新进程

- 停止之前的进程需要 `posix` 扩展，处理信号（ `Ctrl+C` , `SIGTERM` , `SIGHUP` ）需要 `pcntl` 扩展
- `text` [会话](zh/database.md)和内存会话完全不加锁
- 更多内容见[运行](zh/running.md#hot-reload)

## Flood Sleep Threshold

- 类型：`Integer` <kbd>可选</kbd>
- 默认值：`120`

遇到 FLOOD 错误时，如果等待时间小于设定值，请求会在 X 秒后重新发送；如果 flood wait 的时间大于设定值，你会收到错误

## Receive Updates

- 类型：`Boolean` <kbd>可选</kbd>
- 默认值：`True`

如果该参数设为 false，连接在[重连](zh/connection.md)恢复后，客户端不会向 Telegram 请求错过的更新（ `updates.getDifference` ）

?> 注意：如果只想发送某一个请求而不让其连接订阅更新，请给该请求传入 `receiveUpdates : false`，更多内容见[调用](zh/invoking.md#disabling-updates)

## Max Connections

- 类型：`Integer` <kbd>可选</kbd>
- 默认值：`10`

指定媒体连接的最大数量，取值在 `1` 到 `100` 之间

!> 只有在客户端同时上传或下载多个文件的情况下，增加连接数才有帮助

## Min Connections

- 类型：`Integer` <kbd>可选</kbd>
- 默认值：`5`

!> 尽量不要调得太低，否则上传速度和媒体上传可能会出现问题

媒体连接所需的最小连接数，取值在 `1` 到 [Max Connections](zh/configuration.md#max-connections) 的值之间

## Media Workers

- 类型：`Integer` <kbd>可选</kbd>
- 默认值：`3`

!> 较高的值可能提高下载速度，但也会增加 CPU、内存的占用以及同时存在的网络连接数

下载文件时同时等待响应的请求组的最大数量，每组包含的请求数等于 [Parallel Downloads](zh/configuration.md#parallel-downloads)

## Parallel Downloads

- 类型：`Integer` <kbd>可选</kbd>
- 默认值：`8`

下载文件时同时发送的请求数，取值在 `1` 到 `100` 之间

!> 增大它并不总是意味着下载速度更快，还可能引发问题

## Parallel Uploads

- 类型：`Integer` <kbd>可选</kbd>
- 默认值：`10`

上传文件时同时发送的请求数，取值在 `1` 到 `100` 之间

!> 增大它可能显著增加资源消耗，但也可能提高上传速度

## Auto Cache Peers

- 类型：`Boolean` <kbd>可选</kbd>
- 默认值：`False`

为 true 时，客户端每次启动都会先缓存所有 Peer，这样在查找 Peer 时就不会有缺口

?> 我个人建议 userbot 启用它

!> 对于机器人，由于更新数量很大，这个过程可能耗时很长。请先确认再尝试启用

## Auto Reconnect

- 类型：`Boolean` <kbd>可选</kbd>
- 默认值：`True`

为 true 时，连接一旦断开，客户端就会自行重连，并一直尝试到网络恢复；为 false 时，只有在你发送下一个请求时才会重连

?> 两种情况下会话都保持不变，等待响应的请求会在重连后重新发送，更多内容见[连接](zh/connection.md)

## IPv6

- 类型：`Boolean` <kbd>可选</kbd>
- 默认值：`False`

值为 false 时使用 Telegram 的 IPv4 地址（ipv4），为 true 时使用 Telegram 的 IPv6 地址（ipv6）

!> 注意：之后无法更改！第一次设置的值此后不可再变

## Takeout

- 类型：`...Mixed` <kbd>可选</kbd>
- 默认值：`False`

可以传入 [initTakeoutSession](https://tl.liveproto.dev/method/account.initTakeoutSession) 方法接受的任何参数

!> 注意：也可以传入空数组来启用它，例如 `$settings->setTakeout(array())`

## Test Mode

- 类型：`Boolean` <kbd>可选</kbd>
- 默认值：`False`

如果该参数设为 true，你将连接到 [Telegram 的测试服务器](zh/testservers.md)

## DC

- 类型：`Integer` <kbd>可选</kbd>
- 默认值：`0 | Random`

填写要连接的数据中心编号，从 `1` 到 `5`（在[测试服务器](zh/testservers.md)上为 `1` 到 `3`），为 `0` 时随机选择其中一个

?> 注意：它只在创建会话时使用，登录之后 Telegram 会自行把客户端迁移到账号所在的数据中心

## Protocol

- 类型：`ProtocolType` <kbd>可选</kbd>
- 默认值：`ProtocolType::FULL`

设置 tcp 连接的 [`protocol`](zh/enums.md#ProtocolType)

?> 注意：使用 `MTPROXY` 时，无论这里如何设置，协议始终为 `ProtocolType::OBFUSCATED`

## Proxy

- 类型：`String | ...String` <kbd>可选</kbd>

`SOCKS5` , `SOCKS5H` , `HTTP` 和 `HTTPS`：必须传入 `type` 和 `address` 参数，`username` 和 `password` 参数可选

`SOCKS4` 和 `SOCKS4A`：必须传入 `type` 和 `address` 参数，`user` 参数可选

`MTPROXY`：必须传入 `type`、`address` 和 `secret` 参数

!> type 参数可能的取值：`SOCKS5` , `SOCKS5H` , `SOCKS4` , `SOCKS4A` , `HTTP` , `HTTPS` , `MTPROXY`

?> 在每种代理类型的末尾加上字母 `s` 即可启用 **TLS**，例如（不区分大小写）：`SOCKS5s` , `SOCKS4s` , `HTTPs`

| 类型 | 作用 |
|------------|------------|
| `socks5` | SOCKS5，`username` 和 `password` 可选 |
| `socks5h` | 由代理负责解析域名的 SOCKS5 |
| `socks4` , `socks4a` | SOCKS4 和 SOCKS4a，`user` 可选 |
| `http` | HTTP `CONNECT`，`username` 和 `password` 可选 |
| `https` | 通过 TLS 连接到代理的 HTTP `CONNECT`，也就是浏览器所说的 HTTPS 代理 |
| `socks5s` , `socks4s` | 通过 TLS 连接到代理的 SOCKS |
| `mtproxy` | MTProxy，支持普通 secret、`dd` secret 或 `ee`（fake TLS）secret，格式为 hex 或 base64 |

```php
$settings->setProxy(type : 'socks4',address : '127.0.0.1:443',user : 'ProxyUser');

$settings->setProxy(url : 'socks5://<username>:<password>@127.0.0.1:443');

$settings->setProxy('socks5h://<username>:<password>@proxy.example.com:1080');

$settings->setProxy(type : 'mtproxy',url : 'https://t.me/proxy?server=127.0.0.1&port=443&secret=<secret>');

$settings->setProxy('tg://proxy?server=127.0.0.1&port=443&secret=<secret>');

$settings->setProxy(type : 'https',address : '127.0.0.1:443');

$settings->setProxy(type : 'https',address : 'proxy.example.com:8443',cafile : '/path/to/ca.pem');

$settings->setProxy(type : 'http',address : '127.0.0.1:80',username : 'ProxyUser',password : 'ProxyPassword');
```

- 单独的一个字符串会被当作 `url` 读取，带有 `secret` 的链接即为 `MTPROXY`
- address 只能是 `ip:port`，不带 scheme，也不带用户名和密码；ip 可以是 IPv4、`[2001:db8::1]:1080` 这样的 IPv6，或者主机名
- TLS 代理的证书会被校验，私有证书颁发机构请传入 `cafile`，若要跳过校验请传入 `verify : false`，这两项只有 TLS 类型才会使用
- 错误的地址会在读取设置时抛出异常；错误的类型会在 `connect()` 中以永久性的 `NetworkError` 失败，此时尚未打开任何连接

!> 代理拒绝用户名或密码属于永久性错误，客户端不会一直重试，更多内容见[连接](zh/connection.md)

## Params

- 类型：`Object | JSONValue` <kbd>可选</kbd>
- 默认值：`Null`

该参数仅用于官方客户端，它作为 [initConnection](https://tl.liveproto.dev/method/initConnection) 的 `params` 发送，必须是一个 [JSONValue](https://tl.liveproto.dev/type/JSONValue) 对象，如上面代码中所示

## Save Time

- 类型：`Integer | Float` <kbd>可选</kbd>
- 默认值：`3`

单位为秒，经过这段时间后你的信息会保存到数据库，取值在 `1` 到 `60` 之间

?> 注意：客户端断开连接时，会话也会立即保存

## Hide Log

- 类型：`Boolean` <kbd>可选</kbd>
- 默认值：`False`

值为 true 时不再打印任何日志，日志文件仍会写入

## Max Size Log

- 类型：`Integer` <kbd>可选</kbd>
- 默认值：`10 * 1024 * 1024 | 10MB`

该参数以字节为单位，日志文件达到该大小时会被自动删除，为 `0` 时完全不写日志文件

## Path Log

- 类型：`String` <kbd>可选</kbd>
- 默认值：`Liveproto.log`

可以设置保存日志的文件路径

?> 注意：日志遵循 PHP 的 `error_reporting`，设置 `error_reporting(0)` 后既不打印也不写入任何内容

## 数据库设置 :id=database-settings

这些设置只用于运行在服务器上的[会话数据库](zh/database.md)

### Server

- 类型：`String` <kbd>可选</kbd>
- 默认值：`localhost`

数据库所在服务器的 IP，也可以加上端口（例如：`127.0.0.1:3307`）

### Username

- 类型：`String` <kbd style="color : red">必填</kbd>

数据库用户名，对 MongoDB 和 Redis 是可选的

### Password

- 类型：`String` <kbd style="color : red">必填</kbd>

数据库密码，对 MongoDB 和 Redis 是可选的

### Database

- 类型：`String` <kbd>可选</kbd>
- 默认值：`$Username`

数据库名称，默认使用数据库用户名的值（对 Redis 来说是数据库编号，对 SQLite 来说是不带 `.db` 的文件路径）

---

## 环境变量 :id=environment-variables

代码中没有设置的项会到环境变量中查找，变量名就是设置名去掉所有分隔符后的形式，全小写或全大写均可

```bash
APIID=5368212 APIHASH=87fb8a7a6dc103f87e2e27a30868ce86 HIDELOG=true php bot.php
```

| 变量的值 | 设置得到的类型 |
|------------|------------|
| `5368212` 这样的数字 | Integer |
| `true` 或 `false` | Boolean |
| `{"type":"socks5","address":"127.0.0.1:1080"}` 这样的 JSON | Array |
| 其他任何内容 | String |

?> 注意：客户端的网络和内存有各自的调优变量，请阅读[调优](zh/connection.md#tuning)和[内存](zh/running.md#memory)
