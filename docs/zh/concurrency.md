# 并发

> <mark>LiveProto</mark> 是异步的，请求在等待 Telegram 响应时不会阻塞脚本，但写法与普通代码行无异，这里说明这对你自己的代码意味着什么

---

## 工作原理 :id=how-it-works

- 库运行在 [Asyncio](https://github.com/TakNone/Asyncio) 的事件循环之上，基于 Fiber（Revolt）或协程（Swoole）
- 当 `$client->get_me()` 这样的代码行在等待响应时，事件循环会去运行其他任务：更新、ping 以及其他处理器
- 每个[处理器](zh/handlers.md)都在自己的任务中运行，因此多个更新会被同时处理，一个慢的处理器不会拖住其他处理器
- 一切仍然只有一个线程，所以同一时刻只有一段你的代码在运行，变量不需要加锁

---

## 非阻塞地等待 :id=waiting-without-blocking

!> 绝不要在代码中使用 `sleep`、`usleep` 或任何阻塞函数，它会让整个客户端停下来，包括更新和 ping

```php
use function Tak\Asyncio\delay;

#[Filter(new NewMessage())]
function reminder(Incoming & IsPrivate $update) : void {
	$update->reply('I will remind you in a minute');
	delay(60);
	$update->reply('One minute is over');
}
```

- `delay` 的单位是秒，可以是 `0.5` 这样的小数
- 你自己代码中的耗时操作也是如此，当它们可能耗时较长时，请使用 Asyncio 的异步客户端来处理 HTTP、文件和数据库，而不是 `file_get_contents`、`curl` 和 `PDO`

---

## 同时运行多个任务 :id=running-things-at-the-same-time

> `async` 在后台启动一个函数并返回一个 future，`await` 等待结果

```php
use function Tak\Asyncio\async;

use function Tak\Asyncio\await;

$futures = array();

foreach(['@LiveProto','@LiveProtoChat','@TakNone'] as $username){
	$futures[$username] = async($client->get_full_peer(...),$username);
}

$results = await($futures);

var_dump($results['@LiveProto']->about);
```

- 三个请求会一起发出，总耗时等于最慢的那个请求的耗时
- 数组的键会保留在结果中
- 其中某个函数的错误会由 `await` 抛出
- 对于参数不同的同一个方法，还有更简短的写法，即[调用](zh/invoking.md#multiple-requests)中的 `Multiple` 后缀

```php
$future = async(fn() : object => $client->help->getConfig());

$config = $future->await();
```

---

## 后台任务 :id=background-tasks

> 以非阻塞方式启动客户端，添加你自己的任务，然后自行运行事件循环

```php
use Tak\Asyncio\Loop;

use function Tak\Asyncio\async;

use function Tak\Asyncio\delay;

$client->start(run_until_disconnected : false);

async(function() use($client) : void {
	while($client->connected){
		$client->send_content('me','I am alive , '.date('H:i:s'));
		delay(3600);
	}
});

Loop::run();
```

- `start(run_until_disconnected : false)` 完成登录并注册处理器，然后返回
- `Loop::run()` 让脚本保持运行，更新会在它运行期间到达

---

## 多个账号 :id=multiple-accounts

> 每个账号是一个拥有自己会话名称的客户端，以非阻塞方式启动所有客户端，然后只运行一次事件循环

```php
use Tak\Asyncio\Loop;

use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Filters\Events\NewMessage;

$clients = array();

foreach(['first','second','third'] as $name){
	$client = new Client($name,'sqlite',$settings);
	$client->addHandler(function(object $update) use($name) : void {
		echo $name,' got a message',PHP_EOL;
	},$name,new NewMessage());
	$client->start(run_until_disconnected : false);
	$clients[$name] = $client;
}

Loop::run();
```

- 第一次运行时，各账号的登录会依次询问
- 带有 `#[Filter]` 属性的函数会注册到**每一个**启动的客户端上，在函数内部 `$update->getClient()` 可以告诉你这个更新属于哪个账号
- 如果想让每个账号拥有自己的处理器，请像示例那样用 `addHandler` 添加，并为每个闭包使用不同的 `unique` 名称
- 设置对象可以共用，每个账号的 API ID 和 API HASH 保存在各自的会话中

---

## 事件循环的驱动 :id=the-driver-of-the-event-loop

| 驱动 | 何时使用 |
|------------|------------|
| Swoole | 已加载 `swoole` 扩展且脚本在 CLI 中运行时（Windows 除外） |
| Revolt | 其他所有情况 |

```php
use Tak\Asyncio\Loop;

Loop::set('revolt');

echo Loop::name();
```

- `Loop::set` 必须在任何其他代码使用事件循环之前调用，或者把环境变量 `ASYNCIO_DRIVER` 设为 `revolt` 或 `swoole`

!> 使用 Swoole 驱动时，需要等待的代码必须在协程内运行，因此请把主代码放进 `Loop::queue`，并在其后调用 `Loop::run()`，这种写法在两种驱动下都可用

```php
use Tak\Asyncio\Loop;

Loop::queue(static function() use($settings) : void {
	$client = new Client('YourSessionName','sqlite',$settings);
	$client->start();
});

Loop::run();
```
