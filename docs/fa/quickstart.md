# شروع سریع

?> نکته، بهتر است قبل از شروع با روش‌های [نصب](fa/installation.md) کتابخانه آشنا شوید و بعد کدهای زیر را امتحان کنید !

---

## ساخت یک کلاینت :id=creating-a-client

اینجا توضیح می‌دهیم چطور یک نمونه از <mark>کلاینت LiveProto</mark> بسازید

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

- نوع: `String | Null` <kbd style="color : red">الزامی</kbd>

در این پارامتر نام نشست خود را وارد می‌کنید

!> وقتی مقدار **Null** بدهید، اطلاعات نشست شما هیچ جا ذخیره نمی‌شود و فقط برای استفاده از سرورهای آزمایشی تلگرام مفید است !

#### StorageDriver

- نوع: `String | Null` <kbd style="color : red">الزامی</kbd>

در این پارامتر مشخص می‌کنید اطلاعات نشست شما چطور ذخیره شود

!> فقط وقتی می‌توانید مقدار **Null** بدهید که مقدار [ResourceName](fa/quickstart.md#ResourceName) هم **Null** باشد

#### Settings

- نوع: `Object` <kbd style="color : red">الزامی</kbd>

در این آبجکت دقیقا مشخص می‌کنید چه پیکربندی‌ای برای نشست خود می‌خواهید

?> نکته، توجه کنید که این آبجکت باید نمونه‌ای از [`Tak\Liveproto\Utils\Settings`](fa/configuration.md#Settings) باشد

</details>

> برای آشنایی بیشتر با دیتابیس‌های نشست [اینجا کلیک کنید](fa/database.md)

> برای پیکربندی تنظیمات [اینجا کلیک کنید](fa/configuration.md)

?> نکته، API ID و API HASH متعلق به خود شما هستند، آن‌ها را از https://my.telegram.org در بخش `API development tools` بگیرید

---

## اولین ربات شما :id=your-first-bot

> این کد را با نام `bot.php` ذخیره و با `php bot.php` اجرا کنید، یک بار توکن ربات (یا شماره تلفن) شما را می‌پرسد و بعد به هر پیام خصوصی جواب می‌دهد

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

- `$client->start()` وصل می‌شود، اگر نشست تازه باشد وارد حساب می‌شود، تابع‌هایی را که Attribute از نوع `#[Filter]` دارند ثبت می‌کند و برای دریافت آپدیت‌ها در حال اجرا می‌ماند
- دفعه‌ی بعد که آن را اجرا کنید چیزی پرسیده نمی‌شود چون نشست ذخیره شده
- برای متوقف کردن آن `Ctrl+C` را بزنید

---

## فراخوانی API بدون دریافت آپدیت :id=calling-the-api-without-updates

> وقتی فقط می‌خواهید کاری انجام دهید و خارج شوید، خودتان وصل و قطع شوید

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

?> نکته، مراحل ورود بدون `start` در صفحه‌ی [احراز هویت](fa/authorization.md) آمده است

---

## قدم بعدی :id=what-is-next

- [مدیریت آپدیت‌ها](fa/handlers.md)، دریافت اتفاق‌هایی که در حساب می‌افتد
- [متودها](fa/methods.md)، متودهای کتابخانه برای پیام، کیبورد، فایل و Peer
- [فراخوانی](fa/invoking.md)، فراخوانی هر متود از API تلگرام
- [اجرا](fa/running.md)، زنده نگه داشتن آن روی سرور
