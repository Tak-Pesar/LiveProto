# 数据库

?> 注意：会话以及 Peer 的相关信息必须保存在某个地方，因此本页介绍各种数据存储模式

> [!TIP]
> 所有数据库都由 [Asyncio](https://github.com/TakNone/Asyncio) 的原生异步驱动提供支持，你不需要 `PDO` 或任何其他数据库扩展，慢查询也绝不会阻塞你的更新

> [!TIP]
> 所有模式都可以在服务器地址后加上端口（例如：`127.0.0.1:3307`）

| 模式 | 保存位置 | 需要的设置 |
|------------|------------|------------|
| [`mysql`](zh/database.md#mysql) | 你的 MySQL 数据库中的一张表 | Server , Username , Password , Database |
| [`postgresql`](zh/database.md#postgresql) | 你的 PostgreSQL 数据库中的一张表 | Server , Username , Password , Database |
| [`mongodb`](zh/database.md#mongodb) | 你的 MongoDB 数据库中的一个集合 | Server , Database |
| [`redis`](zh/database.md#redis) | 你的 Redis 服务器中的一个 hash | Server |
| [`sqlite`](zh/database.md#sqlite) | 脚本旁边的 `YourSessionName.db` 文件 | 无 |
| [`string`](zh/database.md#string) | 脚本旁边的 `YourSessionName.session` 文件 | 无 |
| [`text`](zh/database.md#text) | 不保存，由你自己保管这段文本 | 会话文本 |
| [`null`](zh/database.md#memory) | 仅在内存（RAM）中 | 无 |

- 客户端的第二个参数是模式，第一个参数是会话名称，服务器相关的设置见 [数据库设置](zh/configuration.md#database-settings)
- 对于数据库模式，会话名称会成为表或集合的名称，因此只能包含字母、数字和 `_`，并且应以字母开头
- 每个会话名称对应一个账号，要运行多个账号请使用不同的名称，详见 [并发](zh/concurrency.md#multiple-accounts)
- 除了授权信息，会话还会保存客户端见过的 Peer，这样之后才能直接使用 id 或用户名，详见 [`get_input_peer`](zh/methods.md#get_input_peer)

!> 会话拥有对账号的完全访问权限，请妥善保管会话文件和数据库，切勿与他人分享

## MySQL

MySQL 数据库是目前最优的方式，推荐使用

```php
use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();

/* Telegram Settings */
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');

/* If you want to use MySQL */
$settings->setServer('localhost');
$settings->setUsername('Username');
$settings->setPassword('Password');
$settings->setDatabase('DatabaseName');

$client = new Client('YourSessionName','mysql',$settings);
```

## PostgreSQL

PostgreSQL 的工作方式与 MySQL 相同，会话保存在一张以会话名称命名的表中

```php
use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();

/* Telegram Settings */
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');

/* If you want to use PostgreSQL */
$settings->setServer('localhost');
$settings->setUsername('Username');
$settings->setPassword('Password');
$settings->setDatabase('DatabaseName');

$client = new Client('YourSessionName','postgresql',$settings);
```

## MongoDB

会话作为单个文档保存在以会话名称命名的集合中，每个 Peer 则是一个独立的文档

?> 这里的用户名和密码是可选的，如果你的服务器不需要认证，可以省略

```php
use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();

/* Telegram Settings */
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');

/* If you want to use MongoDB */
$settings->setServer('localhost');
$settings->setUsername('Username');
$settings->setPassword('Password');
$settings->setDatabase('DatabaseName');

$client = new Client('YourSessionName','mongodb',$settings);
```

## Redis

会话保存在一个以会话名称命名的 hash 中，速度非常快，但如果不想在重启后丢失会话，请记得在 Redis 服务器上开启持久化

?> 这里的用户名和密码是可选的，database 是 Redis 数据库的编号（默认为 `0`）

```php
use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();

/* Telegram Settings */
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');

/* If you want to use Redis */
$settings->setServer('localhost');
$settings->setPassword('Password');
$settings->setDatabase('0');

$client = new Client('YourSessionName','redis',$settings);
```

## SQLite

SQLite 数据库易于配置，适合用于测试

!> 该文件由纯 PHP 引擎读写，客户端运行期间请不要用其他 SQLite 程序打开同一个文件

?> 文件为工作目录中的 `YourSessionName.db`；使用 `$settings->setDatabase('./folder/file')` 时文件为 `./folder/file.db`，多个会话可以共用这一个文件

```php
use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();

/* Telegram Settings */
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');

$client = new Client('YourSessionName','sqlite',$settings);
```

## String

在这种模式下，你的数据库以单个字符串的形式保存在扩展名为 `.session` 的文件中，非常适合快速上手

> [!TIP]
> 这里的会话名称可以是一个文件路径（例如：`./folder/file`）

```php
use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();

/* Telegram Settings */
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');

$client = new Client('YourSessionName','string',$settings);
```

## Text

启动并登录之后，你可以把整个会话导出为一个文本字符串，用它代替会话名称，并保存到任何你想保存的地方

!> 以 `text` 模式运行的客户端不会保存任何内容，它见过的 Peer 和会话的变更都会在停止时丢失，如果需要它们，请用 `strval($client)` 重新获取文本

```php
use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();

/* Telegram Settings */
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');

$client = new Client('YourSessionName','string',$settings);

/*
 * Your client must be authenticated here
 */
 
if($client->isAuthorized()){

	/* For example, save this string anywhere you want */
	$textString = strval($client);

	/* Then grab the same textString from wherever you saved it and use it */
	$client = new Client($textString,'text',$settings);
}
```

## 内存 :id=memory

如果你不希望会话保存在内存（RAM）以外的任何地方，这个选项适合你

!> 会话名称和存储类型 **都必须设为 null**

?> 我认为这只对 [Telegram 测试服务器](zh/testservers.md) 有用

```php
use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();

/* Telegram Settings */
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');

$client = new Client(null,null,$settings);
```

### 任务列表 :id=task-list
- [x] 为用户添加自定义数据库提供基础设施
  - [ ] 将其加入客户端设置
- [x] 支持多种数据库
  - [x] Postgresql
  - [x] SQLite3
  - [x] MongoDB
  - [x] MySQL
  - [x] Redis
