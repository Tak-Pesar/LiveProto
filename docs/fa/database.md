# دیتابیس

?> نکته، نشست و اطلاعات مربوط به Peer ها باید جایی ذخیره شوند، پس در این صفحه حالت‌های مختلف ذخیره‌سازی داده را معرفی می‌کنیم

> [!TIP]
> همه‌ی دیتابیس‌ها با درایورهای ناهمگام بومی [Asyncio](https://github.com/TakNone/Asyncio) کار می‌کنند، به `PDO` یا هیچ اکستنشن دیتابیس دیگری نیاز ندارید و یک کوئری کند هیچ‌وقت جلوی آپدیت‌های شما را نمی‌گیرد

> [!TIP]
> برای همه‌ی آن‌ها می‌توانید پورت را هم به سرور اضافه کنید (مثل: `127.0.0.1:3307`)

| حالت | کجا ذخیره می‌شود | به چه چیزی نیاز دارد |
|------------|------------|------------|
| [`mysql`](fa/database.md#mysql) | یک جدول در دیتابیس MySQL شما | Server, Username, Password, Database |
| [`postgresql`](fa/database.md#postgresql) | یک جدول در دیتابیس PostgreSQL شما | Server, Username, Password, Database |
| [`mongodb`](fa/database.md#mongodb) | یک کالکشن در دیتابیس MongoDB شما | Server, Database |
| [`redis`](fa/database.md#redis) | یک hash در سرور Redis شما | Server |
| [`sqlite`](fa/database.md#sqlite) | فایل `YourSessionName.db` در کنار اسکریپت شما | هیچ |
| [`string`](fa/database.md#string) | فایل `YourSessionName.session` در کنار اسکریپت شما | هیچ |
| [`text`](fa/database.md#text) | هیچ جا، متن را خودتان نگه می‌دارید | متن نشست |
| [`null`](fa/database.md#memory) | فقط در RAM | هیچ |

- پارامتر دوم کلاینت همان حالت و پارامتر اول نام نشست است، تنظیمات سرور در بخش [تنظیمات دیتابیس](fa/configuration.md#database-settings) توضیح داده شده
- برای دیتابیس‌ها نام نشست به نام یک جدول یا کالکشن تبدیل می‌شود، پس فقط می‌تواند حرف، رقم و `_` داشته باشد و بهتر است با یک حرف شروع شود
- هر نام نشست یک حساب است، برای اجرای چند حساب از نام‌های متفاوت استفاده کنید، صفحه‌ی [هم‌زمانی](fa/concurrency.md#multiple-accounts) را بخوانید
- نشست علاوه بر احراز هویت، Peer هایی را که کلاینت دیده نگه می‌دارد، همین باعث می‌شود بعدا بتوانید از یک شناسه یا نام کاربری استفاده کنید، [`get_input_peer`](fa/methods.md#get_input_peer) را بخوانید

!> یک نشست دسترسی کامل به حساب می‌دهد، فایل نشست و دیتابیس را امن نگه دارید و هرگز آن‌ها را با کسی به اشتراک نگذارید

## MySQL

دیتابیس MySQL در حال حاضر بهینه‌ترین روش است و من آن را به شما پیشنهاد می‌کنم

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

PostgreSQL مثل MySQL کار می‌کند، نشست در جدولی هم‌نام با نشست شما نگه داشته می‌شود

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

نشست به صورت یک سند (document) در کالکشنی هم‌نام با نشست شما نگه داشته می‌شود و هر Peer یک سند جداگانه است

?> نام کاربری و رمز عبور اینجا اختیاری هستند، اگر سرور شما به احراز هویت نیاز ندارد آن‌ها را وارد نکنید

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

نشست در یک hash هم‌نام با نشست شما نگه داشته می‌شود، بسیار سریع است اما اگر نمی‌خواهید بعد از ری‌استارت نشست را از دست بدهید یادتان باشد persistence را در سرور Redis روشن کنید

?> نام کاربری و رمز عبور اینجا اختیاری هستند و database شماره‌ی دیتابیس Redis است (به طور پیش‌فرض `0`)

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

راه‌اندازی دیتابیس SQLite ساده است و برای تست مناسب است

!> فایل توسط یک موتور تماما PHP خوانده و نوشته می‌شود، وقتی کلاینت شما در حال اجراست همان فایل را با برنامه‌ی SQLite دیگری باز نکنید

?> فایل در پوشه‌ی کاری با نام `YourSessionName.db` ساخته می‌شود، با `$settings->setDatabase('./folder/file')` نام آن `./folder/file.db` خواهد بود و چند نشست می‌توانند همان یک فایل را به اشتراک بگذارند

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

در این حالت دیتابیس شما به صورت یک رشته‌ی واحد در فایلی با پسوند `.session` ذخیره می‌شود، برای یک شروع سریع بسیار کارآمد است

> [!TIP]
> اینجا می‌توانید برای نام نشست یک مسیر فایل بدهید (مثل: `./folder/file`)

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

بعد از راه‌اندازی و ورود به حساب، می‌توانید کل نشست را به شکل یک رشته‌ی متنی بگیرید، آن را به جای نام نشست استفاده کنید و هر جا که می‌خواهید ذخیره‌اش کنید

!> کلاینتی که در حالت `text` اجرا می‌شود هیچ چیزی ذخیره نمی‌کند، Peer هایی که می‌بیند و تغییرات نشست با متوقف شدن آن از بین می‌روند، اگر به آن‌ها نیاز دارید متن را دوباره با `strval($client)` بگیرید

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

## حافظه :id=memory

اگر نمی‌خواهید نشست شما جایی غیر از RAM ذخیره شود، این گزینه برای شما مناسب است

!> نام نشست و نوع ذخیره‌سازی هر دو **باید null باشند**

?> به نظر من این حالت فقط برای [سرورهای آزمایشی تلگرام](fa/testservers.md) مفید است

```php
use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();

/* Telegram Settings */
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');

$client = new Client(null,null,$settings);
```

### فهرست کارها :id=task-list
- [x] فراهم کردن زیرساخت برای اضافه کردن دیتابیس‌های سفارشی توسط کاربر
  - [ ] اضافه کردن آن به تنظیمات کلاینت
- [x] پشتیبانی از دیتابیس‌های مختلف
  - [x] Postgresql
  - [x] SQLite3
  - [x] MongoDB
  - [x] MySQL
  - [x] Redis
