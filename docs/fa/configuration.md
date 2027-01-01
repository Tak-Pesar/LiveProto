# پیکربندی

> اینجا پیکربندی تنظیمات یک <mark>کلاینت LiveProto</mark> را برای شما توضیح می‌دهیم

---

## تنظیمات :id=settings

قبل از هر چیز باید تنظیمات آن را مطابق میل خود تغییر دهید

?> نکته، برای شروع فقط `API ID` و `API HASH` لازم است، بقیه مقدار پیش‌فرض دارند و کد زیر فقط همه‌ی آن‌ها را یک‌جا نشان می‌دهد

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

- هر متود `set` خود آبجکت تنظیمات را برمی‌گرداند، پس فراخوانی‌ها را می‌توان زنجیره‌ای نوشت، مثل `$settings->setApiId(5368212)->setApiHash('...')`
- نام‌ها به بزرگی و کوچکی حروف حساس نیستند و هر تنظیم یک متود `get` هم دارد، مثل `$settings->getApiId()`
- یک تنظیم را می‌توان به شکل property هم نوشت و خواند، مثل `$settings->hideLog = true`

---

## API ID

- نوع: `Integer` <kbd style="color : red">الزامی</kbd>
- پیش‌فرض: `21724`

اگر این پارامتر تنظیم نشود، به طور پیش‌فرض api id یک کلاینت رسمی استفاده می‌شود، مقدار آن همان API ID است که از https://my.telegram.org گرفته‌اید

?> نکته، بعد از اولین اجرا مقدار آن در [نشست](fa/database.md) نگه داشته می‌شود و از آن به بعد همان مقدار ذخیره شده استفاده می‌شود

!> اگر کلاینت شما [رسمی](fa/configuration.md#Params) نیست، استفاده از **API ID** یک کلاینت [رسمی](fa/configuration.md#Params) خطرناک است

## API HASH

- نوع: `String` <kbd style="color : red">الزامی</kbd>
- پیش‌فرض: `3e0cb5efcd52300aec5994fdfc5bdc16`

اگر این پارامتر تنظیم نشود، به طور پیش‌فرض api hash یک کلاینت رسمی استفاده می‌شود، مقدار آن همان API HASH است که از https://my.telegram.org گرفته‌اید و همیشه `32` کاراکتر است

!> اگر کلاینت شما [رسمی](fa/configuration.md#Params) نیست، استفاده از **API HASH** یک کلاینت [رسمی](fa/configuration.md#Params) خطرناک است

## Device Model

- نوع: `String` <kbd>اختیاری</kbd>
- پیش‌فرض: `$OperatingSystemName`

مقدار پیش‌فرض php_uname('s') است

## System Version

- نوع: `String` <kbd>اختیاری</kbd>
- پیش‌فرض: `$ReleaseName`

مقدار پیش‌فرض php_uname('r') است

## App Version

- نوع: `String` <kbd>اختیاری</kbd>
- پیش‌فرض: `0.26.8.1721-universal`

مقدار پیش‌فرض نسخه‌ی یک اپلیکیشن [رسمی](fa/configuration.md#Params) است

## System Lang Code

- نوع: `String` <kbd>اختیاری</kbd>
- پیش‌فرض: `$Locale`

اگر اکستنشن intl فعال باشد از locale سیستم استفاده می‌شود، در غیر این صورت مقدار پیش‌فرض 'en-US' است

## Lang Pack

- نوع: `String` <kbd>اختیاری</kbd>
- پیش‌فرض: `android`

!> **اگر می‌خواهید از این قابلیت استفاده کنید، باید یک کلاینت [رسمی](fa/configuration.md#Params) داشته باشید !**

## Lang Code

- نوع: `String` <kbd>اختیاری</kbd>
- پیش‌فرض: `$Locale`

اگر اکستنشن intl فعال باشد از زبان سیستم استفاده می‌شود، در غیر این صورت مقدار پیش‌فرض 'en' است

## Hot Reload

- نوع: `Boolean` <kbd>اختیاری</kbd>
- پیش‌فرض: `True`

اگر این پارامتر false باشد، پروسه‌ی قبلی روی نشست قفل می‌گذارد و جلوی اجرای دوباره‌ی آن را می‌گیرد

?> نکته، به بیان روشن‌تر، اگر false باشد یک پروسه را اجرا می‌کند، یکی را در صف نگه می‌دارد و اجراهای بعدی را لغو می‌کند، و اگر true باشد هر بار که اسکریپت را اجرا کنید پروسه‌ی قبلی قطع و kill می‌شود و یک پروسه‌ی جدید با اسکریپت جدید و کد به‌روز شده اجرا می‌شود

- متوقف کردن پروسه‌ی قبلی به اکستنشن `posix` و مدیریت سیگنال‌ها (`Ctrl+C`, `SIGTERM`, `SIGHUP`) به اکستنشن `pcntl` نیاز دارد
- [نشست‌های](fa/database.md) `text` و حافظه اصلا قفل نمی‌شوند
- در صفحه‌ی [اجرا](fa/running.md#hot-reload) بیشتر بخوانید

## Flood Sleep Threshold

- نوع: `Integer` <kbd>اختیاری</kbd>
- پیش‌فرض: `120`

اگر با خطای FLOOD روبه‌رو شوید و زمان آن کمتر از مقدار تنظیم شده باشد، درخواست بعد از X ثانیه دوباره فرستاده می‌شود، و اگر زمان flood wait بیشتر از مقدار تنظیم شده باشد خطا دریافت می‌کنید

## Receive Updates

- نوع: `Boolean` <kbd>اختیاری</kbd>
- پیش‌فرض: `True`

اگر این پارامتر false باشد، وقتی اتصال بعد از یک [اتصال دوباره](fa/connection.md) برمی‌گردد کلاینت آپدیت‌های از دست رفته را از تلگرام درخواست نمی‌کند (`updates.getDifference`)

?> نکته، برای فرستادن یک درخواست بدون subscribe کردن اتصال آن برای آپدیت‌ها، `receiveUpdates : false` را به همان درخواست بدهید، در صفحه‌ی [فراخوانی](fa/invoking.md#disabling-updates) بیشتر بخوانید

## Max Connections

- نوع: `Integer` <kbd>اختیاری</kbd>
- پیش‌فرض: `10`

حداکثر تعداد اتصال‌های مدیا را مشخص می‌کند، بین `1` و `100`

!> زیاد کردن تعداد اتصال‌ها فقط وقتی کمک می‌کند که کلاینت در حال آپلود یا دانلود هم‌زمان چند فایل باشد

## Min Connections

- نوع: `Integer` <kbd>اختیاری</kbd>
- پیش‌فرض: `5`

!> سعی کنید آن را خیلی کم نکنید چون ممکن است در سرعت آپلود و آپلود مدیا به مشکل بخورید

حداقل تعداد اتصال‌های لازم برای اتصال‌های مدیا، بین `1` و مقدار [Max Connections](fa/configuration.md#max-connections)

## Media Workers

- نوع: `Integer` <kbd>اختیاری</kbd>
- پیش‌فرض: `3`

!> مقدارهای بالاتر ممکن است سرعت دانلود را بیشتر کنند اما مصرف CPU و حافظه و تعداد اتصال‌های هم‌زمان شبکه را هم بالا می‌برند

حداکثر تعداد گروه‌های درخواستی که هنگام دانلود یک فایل هم‌زمان منتظر جواب می‌مانند، هر گروه به تعداد [Parallel Downloads](fa/configuration.md#parallel-downloads) درخواست دارد

## Parallel Downloads

- نوع: `Integer` <kbd>اختیاری</kbd>
- پیش‌فرض: `8`

تعداد درخواست‌هایی که برای دانلود فایل هم‌زمان فرستاده می‌شوند، بین `1` و `100`

!> زیاد کردن آن همیشه به معنی بیشتر شدن سرعت دانلود نیست و ممکن است مشکل ایجاد کند

## Parallel Uploads

- نوع: `Integer` <kbd>اختیاری</kbd>
- پیش‌فرض: `10`

تعداد درخواست‌هایی که برای آپلود فایل هم‌زمان فرستاده می‌شوند، بین `1` و `100`

!> زیاد کردن آن ممکن است مصرف منابع را به شکل محسوسی بالا ببرد، اما ممکن است سرعت آپلود را هم بیشتر کند

## Auto Cache Peers

- نوع: `Boolean` <kbd>اختیاری</kbd>
- پیش‌فرض: `False`

اگر true باشد، کلاینت هر بار در ابتدا همه‌ی Peer ها را کش می‌کند تا در پیدا کردن Peer ها خلائی وجود نداشته باشد

?> من شخصا فعال کردن آن را برای یوزربات‌ها پیشنهاد می‌کنم

!> برای ربات‌ها این فرایند به دلیل تعداد زیاد آپدیت‌ها ممکن است طولانی شود. اول مطمئن شوید و بعد آن را فعال کنید

## Auto Reconnect

- نوع: `Boolean` <kbd>اختیاری</kbd>
- پیش‌فرض: `True`

اگر true باشد، کلاینت به محض قطع شدن اتصال خودش دوباره وصل می‌شود و تا برگشتن شبکه به تلاش ادامه می‌دهد، اگر false باشد فقط وقتی دوباره وصل می‌شود که درخواست بعدی را بفرستید

?> در هر دو حالت نشست همان می‌ماند و درخواست‌هایی که منتظر جواب بودند بعد از اتصال دوباره فرستاده می‌شوند، در صفحه‌ی [اتصال](fa/connection.md) بیشتر بخوانید

## IPv6

- نوع: `Boolean` <kbd>اختیاری</kbd>
- پیش‌فرض: `False`

اگر مقدار آن false باشد از IP نسخه‌ی 4 تلگرام (ipv4) و اگر true باشد از IP نسخه‌ی 6 تلگرام (ipv6) استفاده می‌کند

!> نکته، بعدا نمی‌توانید آن را تغییر دهید ! هر چه بار اول تنظیم کنید دیگر قابل تغییر نیست

## Takeout

- نوع: `...Mixed` <kbd>اختیاری</kbd>
- پیش‌فرض: `False`

هر چیزی را که متود [initTakeoutSession](https://tl.liveproto.dev/method/account.initTakeoutSession) به عنوان پارامتر می‌پذیرد می‌توانید بدهید

!> نکته، برای فعال کردن آن می‌توانید یک آرایه‌ی خالی هم بدهید، مثل `$settings->setTakeout(array())`

## Test Mode

- نوع: `Boolean` <kbd>اختیاری</kbd>
- پیش‌فرض: `False`

اگر این پارامتر true باشد، به [سرورهای آزمایشی تلگرام](fa/testservers.md) وصل می‌شوید

## DC

- نوع: `Integer` <kbd>اختیاری</kbd>
- پیش‌فرض: `0 | Random`

شماره‌ی دیتاسنتری را که می‌خواهید به آن وصل شوید وارد کنید، از `1` تا `5` (در [سرورهای آزمایشی](fa/testservers.md) از `1` تا `3`)، با `0` یکی از آن‌ها تصادفی انتخاب می‌شود

?> نکته، فقط هنگام ساخته شدن نشست استفاده می‌شود، بعد از ورود تلگرام خودش کلاینت را به دیتاسنتر حساب منتقل می‌کند

## Protocol

- نوع: `ProtocolType` <kbd>اختیاری</kbd>
- پیش‌فرض: `ProtocolType::FULL`

[`protocol`](fa/enums.md#ProtocolType) اتصال tcp را تنظیم کنید

?> نکته، با `MTPROXY` پروتکل همیشه `ProtocolType::OBFUSCATED` است، هر چه اینجا تنظیم کرده باشید

## Proxy

- نوع: `String | ...String` <kbd>اختیاری</kbd>

`SOCKS5`, `SOCKS5H`, `HTTP` و `HTTPS`: باید آرگومان‌های `type` و `address` را بدهید و پارامترهای `username` و `password` اختیاری هستند

`SOCKS4` و `SOCKS4A`: باید آرگومان‌های `type` و `address` را بدهید و پارامتر `user` اختیاری است

`MTPROXY`: باید آرگومان‌های `type` و `address` و `secret` را بدهید

!> مقدارهای ممکن برای پارامتر type: `SOCKS5`, `SOCKS5H`, `SOCKS4`, `SOCKS4A`, `HTTP`, `HTTPS`, `MTPROXY`

?> **TLS** با اضافه کردن حرف `s` به انتهای نوع هر پروکسی فعال می‌شود، مثل (حساس نبودن به بزرگی و کوچکی حروف): `SOCKS5s`, `SOCKS4s`, `HTTPs`

| نوع | چه می‌کند |
|------------|------------|
| `socks5` | SOCKS5، با `username` و `password` اختیاری |
| `socks5h` | SOCKS5 که در آن خود پروکسی نام‌ها را resolve می‌کند |
| `socks4`, `socks4a` | SOCKS4 و SOCKS4a، با `user` اختیاری |
| `http` | HTTP `CONNECT`، با `username` و `password` اختیاری |
| `https` | HTTP `CONNECT` روی TLS تا پروکسی، همان چیزی که مرورگرها پروکسی HTTPS می‌نامند |
| `socks5s`, `socks4s` | SOCKS روی TLS تا پروکسی |
| `mtproxy` | MTProxy با سکرت ساده، `dd` یا `ee` (fake TLS)، به شکل hex یا base64 |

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

- یک رشته‌ی تنها به عنوان `url` خوانده می‌شود، لینکی که `secret` داشته باشد یک `MTPROXY` است
- آدرس فقط `ip:port` است، بدون scheme و بدون نام کاربری و رمز عبور، ip می‌تواند IPv4، IPv6 مثل `[2001:db8::1]:1080` یا نام هاست باشد
- گواهی یک پروکسی TLS بررسی می‌شود، برای مرجع صدور گواهی خصوصی `cafile` بدهید یا برای رد کردن بررسی `verify : false` بدهید، هر دو فقط توسط نوع‌های TLS استفاده می‌شوند
- آدرس اشتباه هنگام خوانده شدن تنظیمات خطا پرتاب می‌کند، نوع اشتباه در `connect()` با یک `NetworkError` دائمی شکست می‌خورد، قبل از این که هیچ اتصالی باز شود

!> پروکسی‌ای که نام کاربری یا رمز عبور را رد کند یک خطای دائمی است و کلاینت به تلاش دوباره برای آن ادامه نمی‌دهد، در صفحه‌ی [اتصال](fa/connection.md) بیشتر بخوانید

## Params

- نوع: `Object | JSONValue` <kbd>اختیاری</kbd>
- پیش‌فرض: `Null`

این پارامتر فقط برای کلاینت‌های رسمی استفاده می‌شود، به عنوان `params` در [initConnection](https://tl.liveproto.dev/method/initConnection) فرستاده می‌شود و باید یک آبجکت [JSONValue](https://tl.liveproto.dev/type/JSONValue) مثل نمونه‌ی کد بالا باشد

## Save Time

- نوع: `Integer | Float` <kbd>اختیاری</kbd>
- پیش‌فرض: `3`

مقدار به ثانیه است و بعد از این زمان اطلاعات شما در دیتابیس ذخیره می‌شود، بین `1` و `60`

?> نکته، هنگام قطع شدن کلاینت هم نشست بلافاصله ذخیره می‌شود

## Hide Log

- نوع: `Boolean` <kbd>اختیاری</kbd>
- پیش‌فرض: `False`

اگر مقدار آن true باشد دیگر لاگی چاپ نمی‌شود، فایل لاگ همچنان نوشته می‌شود

## Max Size Log

- نوع: `Integer` <kbd>اختیاری</kbd>
- پیش‌فرض: `10 * 1024 * 1024 | 10MB`

این پارامتر باید به بایت داده شود، اگر حجم فایل لاگ شما به این مقدار برسد خودکار حذف می‌شود، با `0` اصلا فایل لاگی نوشته نمی‌شود

## Path Log

- نوع: `String` <kbd>اختیاری</kbd>
- پیش‌فرض: `Liveproto.log`

می‌توانید مسیر فایلی را که لاگ‌ها در آن ذخیره می‌شوند تنظیم کنید

?> نکته، لاگ از `error_reporting` در PHP پیروی می‌کند، با `error_reporting(0)` نه چیزی چاپ می‌شود و نه چیزی نوشته می‌شود

## تنظیمات دیتابیس :id=database-settings

این موارد فقط توسط [دیتابیس‌های نشست](fa/database.md) که روی سرور اجرا می‌شوند استفاده می‌شوند

### Server

- نوع: `String` <kbd>اختیاری</kbd>
- پیش‌فرض: `localhost`

IP سروری که دیتابیس روی آن قرار دارد، می‌توانید پورت را هم به آن اضافه کنید (مثل: `127.0.0.1:3307`)

### Username

- نوع: `String` <kbd style="color : red">الزامی</kbd>

نام کاربری دیتابیس شما، برای MongoDB و Redis اختیاری است

### Password

- نوع: `String` <kbd style="color : red">الزامی</kbd>

رمز عبور دیتابیس شما، برای MongoDB و Redis اختیاری است

### Database

- نوع: `String` <kbd>اختیاری</kbd>
- پیش‌فرض: `$Username`

نام دیتابیس شما، به طور پیش‌فرض مقدار نام کاربری دیتابیس برای آن تنظیم می‌شود (برای Redis شماره‌ی دیتابیس و برای SQLite مسیر فایل بدون `.db` است)

---

## متغیرهای محیطی :id=environment-variables

تنظیمی که در کد خود مقدار نداده‌اید در متغیرهای محیطی جستجو می‌شود، نام متغیر همان نام تنظیم بدون هیچ جداکننده‌ای است، با حروف کوچک یا حروف بزرگ

```bash
APIID=5368212 APIHASH=87fb8a7a6dc103f87e2e27a30868ce86 HIDELOG=true php bot.php
```

| مقدار متغیر | تنظیم چه مقداری می‌گیرد |
|------------|------------|
| عددی مثل `5368212` | Integer |
| `true` یا `false` | Boolean |
| یک JSON مثل `{"type":"socks5","address":"127.0.0.1:1080"}` | Array |
| هر چیز دیگر | String |

?> نکته، شبکه و حافظه‌ی کلاینت با متغیرهای مخصوص خودشان تنظیم می‌شوند، بخش‌های [تنظیم دقیق](fa/connection.md#tuning) و [حافظه](fa/running.md#memory) را بخوانید
