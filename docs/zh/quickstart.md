# 快速开始

?> 注意：开始之前，最好先了解库的[安装](zh/installation.md)方式，然后再尝试下面的代码！

---

## 创建客户端 :id=creating-a-client

这里说明如何创建一个 <mark>LiveProto 客户端</mark> 实例

```php
<?php

if(file_exists('liveproto.php') === false):
	copy('https://installer.liveproto.dev/liveproto.php','liveproto.php');
endif;

require_once 'liveproto.php';

use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');

$client = new Client('YourSessionName','string',$settings);
```

<details open>
<summary style="color : lightskyblue">new Client(string | null $resourceName,string | null $storageDriver,object $settings)</summary>

#### ResourceName

- 类型：`String | Null` <kbd style="color : red">必填</kbd>

在这个参数中填写会话的名称

!> 传入 **Null** 时，会话信息不会保存到任何地方，这只在使用 Telegram 的测试服务器时有用！

#### StorageDriver

- 类型：`String | Null` <kbd style="color : red">必填</kbd>

在这个参数中指定会话信息的存储方式

!> 只有当 [ResourceName](zh/quickstart.md#ResourceName) 也为 **Null** 时，才可以传入 **Null**

#### Settings

- 类型：`Object` <kbd style="color : red">必填</kbd>

在这个对象中准确指定你想为会话使用的配置

?> 注意：该对象必须是 [`Tak\Liveproto\Utils\Settings`](zh/configuration.md#Settings) 的实例

</details>

> [点击这里](zh/database.md)进一步了解会话数据库

> [点击这里](zh/configuration.md)进行设置

?> 注意：API ID 和 API HASH 是属于你自己的，请在 https://my.telegram.org 的 `API development tools` 部分获取

---

## 你的第一个机器人 :id=your-first-bot

> 将其保存为 `bot.php` 并用 `php bot.php` 运行，它只会询问一次机器人 token（或手机号），之后会回复每一条私聊消息

```php
<?php

if(file_exists('liveproto.php') === false):
	copy('https://installer.liveproto.dev/liveproto.php','liveproto.php');
endif;

require_once 'liveproto.php';

use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

use Tak\Liveproto\Filters\Filter;

use Tak\Liveproto\Filters\Events\NewMessage;

use Tak\Liveproto\Filters\Interfaces\Incoming;

use Tak\Liveproto\Filters\Interfaces\IsPrivate;

$settings = new Settings();
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');

$client = new Client('YourSessionName','sqlite',$settings);

#[Filter(new NewMessage())]
function newMessage(Incoming & IsPrivate $update) : void {
	$text = $update->message->message;
	if($text === '/start'){
		$update->reply('Hello , I am running on <b>LiveProto</b>',parse_mode : 'html');
	} elseif(empty($text) === false){
		$update->respond($text);
	}
}

$client->start();
```

- `$client->start()` 会建立连接，在会话是新建的情况下登录，注册带有 `#[Filter]` 属性的函数，并持续运行以接收更新
- 下次运行时不会再询问任何内容，因为会话已经保存
- 按 `Ctrl+C` 可以停止它

---

## 不接收更新，只调用 API :id=calling-the-api-without-updates

> 如果只想完成一些操作然后退出，请自行连接和断开

```php
$client->connect();

if($client->isAuthorized()){
	$peer = $client->get_input_peer('@LiveProtoChat');
	$client->messages->sendMessage(peer : $peer,message : 'Hello',random_id : random_int(PHP_INT_MIN,PHP_INT_MAX));
} else {
	echo 'Log in first';
}

$client->disconnect();
```

?> 注意：不使用 `start` 的登录步骤见[授权](zh/authorization.md)

---

## 接下来 :id=what-is-next

- [处理更新](zh/handlers.md)，接收账号中发生的事件
- [方法](zh/methods.md)，库中用于消息、键盘、文件和 Peer 的方法
- [调用](zh/invoking.md)，调用 Telegram API 的每一个方法
- [运行](zh/running.md)，让它在服务器上保持运行
