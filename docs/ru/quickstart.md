# Быстрый старт

?> Примечание: перед началом лучше познакомиться со способами [установки](ru/installation.md) библиотеки, а затем пробовать приведённый ниже код !

---

## Создание клиента :id=creating-a-client

Здесь объясняется, как создать экземпляр <mark>клиента LiveProto</mark>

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

- Тип: `String | Null` <kbd style="color : red">обязательный</kbd>

В этом параметре указывается имя вашей сессии

!> Если передать **Null**, данные сессии нигде не сохраняются; это полезно только при работе с тестовыми серверами Telegram !

#### StorageDriver

- Тип: `String | Null` <kbd style="color : red">обязательный</kbd>

В этом параметре указывается, как будут храниться данные сессии

!> Значение **Null** можно передать только тогда, когда [ResourceName](ru/quickstart.md#ResourceName) тоже равен **Null**

#### Settings

- Тип: `Object` <kbd style="color : red">обязательный</kbd>

В этом объекте вы точно задаёте, какую конфигурацию хотите использовать для сессии

?> Примечание: этот объект должен быть экземпляром [`Tak\Liveproto\Utils\Settings`](ru/configuration.md#Settings)

</details>

> [Нажмите здесь](ru/database.md), чтобы узнать больше о базах данных для сессий

> [Нажмите здесь](ru/configuration.md), чтобы настроить параметры

?> Примечание: API ID и API HASH — ваши собственные, получите их на https://my.telegram.org в разделе `API development tools`

---

## Ваш первый бот :id=your-first-bot

> Сохраните этот код как `bot.php` и запустите командой `php bot.php`, он один раз спросит токен бота (или номер телефона), а затем будет отвечать на каждое личное сообщение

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

- `$client->start()` подключается, выполняет вход, если сессия новая, регистрирует функции с атрибутом `#[Filter]` и продолжает работать, получая обновления
- При следующем запуске ничего не спрашивается, потому что сессия сохранена
- Чтобы остановить скрипт, нажмите `Ctrl+C`

---

## Вызов API без обновлений :id=calling-the-api-without-updates

> Если нужно только выполнить какую-то работу и выйти, подключайтесь и отключайтесь сами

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

?> Примечание: шаги входа без `start` описаны в разделе [Авторизация](ru/authorization.md)

---

## Что дальше :id=what-is-next

- [Обработка обновлений](ru/handlers.md) — получайте то, что происходит в аккаунте
- [Методы](ru/methods.md) — методы библиотеки для сообщений, клавиатур, файлов и peer
- [Вызов методов](ru/invoking.md) — вызывайте любой метод Telegram API
- [Запуск](ru/running.md) — поддерживайте работу на сервере
