# هم‌زمانی

> <mark>LiveProto</mark> ناهمگام است، یک درخواست تا وقتی منتظر تلگرام است اسکریپت را مسدود نمی‌کند، اما شما آن را مثل یک خط کد معمولی می‌نویسید، اینجا توضیح می‌دهیم این موضوع برای کد خود شما چه معنایی دارد

---

## چطور کار می‌کند :id=how-it-works

- کتابخانه روی حلقه رویداد [Asyncio](https://github.com/TakNone/Asyncio) اجرا می‌شود، روی Fiber ها (Revolt) یا روی Coroutine ها (Swoole)
- وقتی خطی مثل `$client->get_me()` منتظر جواب است، حلقه رویداد کارهای دیگر را اجرا می‌کند: آپدیت‌ها، ping ها و هندلرهای دیگر
- هر [هندلر](fa/handlers.md) در task خودش اجرا می‌شود، پس تعداد زیادی آپدیت هم‌زمان مدیریت می‌شوند و یک هندلر کند بقیه را متوقف نمی‌کند
- همه چیز همچنان یک thread است، پس در هر لحظه فقط یک تکه از کد شما اجرا می‌شود و برای متغیرهای خود به قفل نیاز ندارید

---

## صبر کردن بدون مسدود کردن :id=waiting-without-blocking

!> هرگز از `sleep`، `usleep` یا هر تابع مسدودکننده‌ی دیگری در کد خود استفاده نکنید، این کار کل کلاینت را متوقف می‌کند، از جمله آپدیت‌ها و ping ها

```php
use function Tak\Asyncio\delay;

#[Filter(new NewMessage())]
function reminder(Incoming & IsPrivate $update) : void {
	$update->reply('I will remind you in a minute');
	delay(60);
	$update->reply('One minute is over');
}
```

- `delay` مقدار را به ثانیه می‌گیرد و می‌تواند کسری مثل `0.5` باشد
- همین موضوع برای کارهای کند خود شما هم صادق است، وقتی ممکن است طول بکشند به جای `file_get_contents`، `curl` و `PDO` از کلاینت‌های ناهمگام Asyncio برای HTTP، فایل و دیتابیس استفاده کنید

---

## اجرای هم‌زمان چند کار :id=running-things-at-the-same-time

> `async` یک تابع را در پس‌زمینه شروع می‌کند و یک future برمی‌گرداند، `await` منتظر نتیجه‌ها می‌ماند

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

- هر سه درخواست با هم فرستاده می‌شوند و زمان کل برابر زمان کندترین آن‌هاست
- کلیدهای آرایه در نتیجه‌ها حفظ می‌شوند
- خطای هر کدام از تابع‌ها توسط `await` پرتاب می‌شود
- برای یک متود یکسان با پارامترهای متفاوت راه کوتاه‌تری هم هست، پسوند `Multiple` در صفحه‌ی [فراخوانی](fa/invoking.md#multiple-requests)

```php
$future = async(fn() : object => $client->help->getConfig());

$config = $future->await();
```

---

## کارهای پس‌زمینه :id=background-tasks

> کلاینت را بدون مسدود شدن شروع کنید، task های خودتان را اضافه کنید و بعد حلقه رویداد را خودتان اجرا کنید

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

- `start(run_until_disconnected : false)` ورود را انجام می‌دهد، هندلرها را ثبت می‌کند و بعد برمی‌گردد
- `Loop::run()` اسکریپت را زنده نگه می‌دارد و آپدیت‌ها در حین اجرای آن می‌رسند

---

## چند حساب :id=multiple-accounts

> هر حساب یک کلاینت با نام نشست خودش است، همه را بدون مسدود شدن شروع کنید و حلقه رویداد را یک بار اجرا کنید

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

- بار اول، ورود هر حساب یکی پس از دیگری پرسیده می‌شود
- تابعی که Attribute از نوع `#[Filter]` دارد روی **هر** کلاینتی که شروع می‌شود ثبت می‌شود، داخل آن `$update->getClient()` به شما می‌گوید آپدیت متعلق به کدام حساب است
- برای این که هر حساب هندلرهای خودش را داشته باشد، آن‌ها را مثل مثال با `addHandler` اضافه کنید، با یک نام `unique` متفاوت برای هر closure
- آبجکت تنظیمات می‌تواند مشترک باشد، API ID و API HASH هر حساب در نشست خودش نگه داشته می‌شود

---

## درایور حلقه رویداد :id=the-driver-of-the-event-loop

| درایور | چه زمانی استفاده می‌شود |
|------------|------------|
| Swoole | وقتی اکستنشن `swoole` بارگذاری شده باشد و اسکریپت در CLI اجرا شود (نه روی ویندوز) |
| Revolt | در هر حالت دیگر |

```php
use Tak\Asyncio\Loop;

Loop::set('revolt');

echo Loop::name();
```

- `Loop::set` باید قبل از هر چیز دیگری که از حلقه استفاده می‌کند فراخوانی شود، یا متغیر محیطی `ASYNCIO_DRIVER` را روی `revolt` یا `swoole` تنظیم کنید

!> با درایور Swoole کدی که منتظر چیزی می‌ماند باید داخل یک coroutine اجرا شود، پس کد اصلی خود را در `Loop::queue` قرار دهید و بعد از آن `Loop::run()` را فراخوانی کنید، این شکل روی هر دو درایور کار می‌کند

```php
use Tak\Asyncio\Loop;

Loop::queue(static function() use($settings) : void {
	$client = new Client('YourSessionName','sqlite',$settings);
	$client->start();
});

Loop::run();
```
