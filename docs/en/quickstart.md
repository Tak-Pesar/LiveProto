# Quick start

?> Note, Before starting, it is better to familiarize yourself with the methods of [installing](en/installation.md) the library, then try the following codes !

---

## Creating a Client

Here we will explain how to create a <mark>LiveProto Client</mark> instance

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

- Type : `String | Null` <kbd style="color : red">required</kbd>

In this parameter, you enter the name of your session

!> When you give **Null** value, your session information is not saved anywhere and it is only useful for using Telegram's test servers !

#### StorageDriver

- Type : `String | Null` <kbd style="color : red">required</kbd>

In this parameter, you specify how your session information will be stored

!> You can give **Null** value only when [ResourceName](en/quickstart.md#ResourceName) value is also **Null**

#### Settings

- Type : `Object` <kbd style="color : red">required</kbd>

In this object you specify exactly what configuration you want to do for your session

?> Note, Be aware that this object of yours must be an instance of [`Tak\Liveproto\Utils\Settings`](en/configuration.md#Settings)

</details>

> [Click here](en/database.md) to learn more about session databases

> [Click here](en/configuration.md) to configure settings

?> Note, The API ID and the API HASH are yours , get them from https://my.telegram.org in the `API development tools` section

---

## Your first bot

> Save this as `bot.php` and run it with `php bot.php` , it asks for your bot token ( or your phone number ) once and then answers every private message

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

- `$client->start()` connects , logs in if the session is new , registers the functions that have a `#[Filter]` attribute and keeps running to receive the updates
- The next time you run it , nothing is asked because the session is saved
- To stop it press `Ctrl+C`

---

## Calling the API without updates

> When you only want to do some work and exit , connect and disconnect yourself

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

?> Note, The steps of the login without `start` are in [Authorization](en/authorization.md)

---

## What is next

- [Handling Updates](en/handlers.md) , receive what happens in the account
- [Messages](en/messages.md) , [Keyboards](en/keyboards.md) and [Files](en/files.md) , the things you send
- [Invoking](en/invoking.md) , call every method of the Telegram API
- [Peers](en/peers.md) , how to point to a user , a group or a channel
- [Running](en/running.md) , keep it alive on a server