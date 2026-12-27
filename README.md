# LiveProto

<p>
  <img src = "docs/_images/logo.svg" alt = "logo" style = "vertical-align : middle; width : 24px; height : 24px;"/>
  An <strong>async</strong> , <strong>Pure-PHP</strong> MTProto Telegram client library for both <em>bot</em> & <em>user account</em> handling
</p>

---

## 🚀 Features

* **Full MTProto Protocol** : Complete implementation of Telegram's low-level protocol
* **Asynchronous I/O** : Built with PHP 8's async primitives ( Fibers / Swoole / Asyncio ), enabling non-blocking requests
* **Session Management** : Automatic key exchange, session storage, and reconnection logic
* **Comprehensive API Coverage** : Send and receive messages, manage chats and channels, handle updates, upload/download media, and more

---

## 🧩 Requirements

* **PHP 8.4** or higher , 64-bit
* Extensions : `openssl` , `gmp` , `json` , `xml` , `dom` , `filter` , `hash` , `zlib` , `fileinfo` and `sockets`
* Optional : `pcntl` and `posix` for signals and hot reload , `swoole` for the coroutine driver , [`tgcrypto`](https://docs.LiveProto.dev/en/tgcrypto/) for faster encryption

---

## 📦 Installation

Install via Composer :

```bash
composer require taknone/liveproto
```

Then use it like this :

```php
<?php

require 'vendor/autoload.php';
```

Install via Phar :

```php
<?php

if(file_exists('liveproto.php') === false):
    copy('https://installer.liveproto.dev/liveproto.php','liveproto.php');
endif;

require_once 'liveproto.php';
```

Run via Docker :

```bash
docker run --rm -it --init -v "$PWD":/app taknone/liveproto:latest php bot.php
```

PHP , Composer and the library are already inside the image , see the [Docker](https://docs.LiveProto.dev/en/docker/) page for Docker Compose and the database services

---

## 🏁 Getting Started

Example Usage :

```php
<?php

if(file_exists('vendor/autoload.php')):
    require 'vendor/autoload.php';
elseif(file_exists('liveproto.phar')):
    require_once 'liveproto.phar';
elseif(file_exists('liveproto.php') === false):
    copy('https://installer.liveproto.dev/liveproto.php','liveproto.php');
    require_once 'liveproto.php';
endif;

use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');
$settings->setHideLog(true);

$client = new Client('testSession','sqlite',$settings);

$client->start(false);
/* OR
 * $client->connect();
 * 
 * if($client->isAuthorized() === false){
 *     $client->sign_in(bot_token : '123456:AAEK.....');
 * }
 */

try {
	/* 😁 If you would like to avoid errors, enter your username in the line below 😎 */
	$peer = $client->get_input_peer('@TakNone');
	print_r($client->messages->sendMessage($peer,'👋',random_int(PHP_INT_MIN,PHP_INT_MAX)));
} catch(Throwable $error){
	var_dump($error);
} finally {
	$client->stop(); // OR $client->disconnect(); //
}

?>
```

---

## 💬 Community & Chat
Join the project community :
- Chat ( Telegram ) : https://t.me/LiveProtoChat
- News ( Telegram channel ) : https://t.me/LiveProto
- Snippets ( Telegram ) : https://t.me/LiveProtoSnippets

## 🎓 Documentation

Visit [Docs LiveProto](https://docs.LiveProto.dev) and [TL LiveProto](https://tl.LiveProto.dev)

| Topic | Page |
|------------|------------|
| First steps | [Quick start](https://docs.LiveProto.dev/en/quickstart/) , [Installation](https://docs.LiveProto.dev/en/installation/) , [Configuration](https://docs.LiveProto.dev/en/configuration/) , [Authorization](https://docs.LiveProto.dev/en/authorization/) |
| Updates | [Update Handlers](https://docs.LiveProto.dev/en/handlers/) , [Bound Methods](https://docs.LiveProto.dev/en/bound/) |
| Sending | [Messages](https://docs.LiveProto.dev/en/messages/) , [Formatting](https://docs.LiveProto.dev/en/formatting/) , [Keyboards](https://docs.LiveProto.dev/en/keyboards/) , [Files](https://docs.LiveProto.dev/en/files/) |
| Telegram API | [Invoking Methods](https://docs.LiveProto.dev/en/invoking/) , [Peers](https://docs.LiveProto.dev/en/peers/) , [TL Objects](https://docs.LiveProto.dev/en/objects/) , [RPC Errors](https://docs.LiveProto.dev/en/errors/) |
| Running | [Running](https://docs.LiveProto.dev/en/running/) , [Concurrency](https://docs.LiveProto.dev/en/concurrency/) , [Connection](https://docs.LiveProto.dev/en/connection/) , [Docker](https://docs.LiveProto.dev/en/docker/) |

## 📜 License

This project is licensed under the [MIT License](LICENSE)
