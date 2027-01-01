# PhpTgCalls

> <mark>PhpTgCalls</mark> پلاگینی است که ویس‌چت‌ها، پخش‌های زنده و تماس‌های خصوصی تلگرام را به <mark>LiveProto</mark> می‌آورد، یک کتابخانه‌ی PHP است روی یک اکستنشن native که با Rust نوشته شده و [NTgCalls](https://github.com/pytgcalls/ntgcalls) را در خود می‌پیچد

---

## چطور کار می‌کند :id=how-it-works

هر تماس تلگرام دو بخش دارد، signaling که از طریق MTProto انجام می‌شود و مدیا که از طریق WebRTC می‌رود، هر کتابخانه یکی از آن‌ها را انجام می‌دهد

| LiveProto | PhpTgCalls |
|------------|------------|
| اتصال MTProto و احراز هویت | اتصال WebRTC و مدیا |
| `phone.joinGroupCall` , `phone.requestCall` , `phone.acceptCall` ... | `create` , `connect` , `connect_peer` |
| `messages.getDhConfig` | `init_exchange` , `exchange_keys` |
| `phone.sendSignalingData` و `updatePhoneCallSignalingData` | `send_signaling_data` و رویداد `Signaling` |
| `upload.getFile` برای بخش‌های یک پخش زنده | `send_broadcast_part` |

خود پلاگین از سه لایه ساخته شده است

- `Tak\Tgcalls\Driver`، کلاس PHP که با آن کار می‌کنید، کلاینت LiveProto شما را می‌شناسد
- اکستنشن `phptgcalls`، پل Rust که `TgcallsClient`, `TgcallsEvents` و کلاس‌های `TgCalls\...` را به PHP اضافه می‌کند
- `NTgCalls`، هسته‌ی C++ که صدا و ویدیو را encode و ارسال می‌کند

```mermaid
sequenceDiagram
    participant T as Telegram
    participant L as LiveProto
    participant D as Driver
    participant N as NTgCalls

    L->>D: new Driver(client , chat_id)
    D->>N: create()
    N-->>D: params
    L->>T: phone.joinGroupCall(params)
    T-->>L: updateGroupCallConnection
    L->>D: connect(params)
    D->>N: WebRTC connection
    N-->>D: Events on a file descriptor
    D-->>L: Listeners run on the event loop
```

?> رویدادهای سمت native روی یک file descriptor می‌رسند که حلقه رویداد [Asyncio](https://github.com/TakNone/Asyncio) آن را زیر نظر دارد، پس یک تماس هیچ‌وقت کلاینت شما را بلاک نمی‌کند و تماس‌های زیادی می‌توانند در یک پردازه کنار هم اجرا شوند

---

## پیش‌نیازها :id=requirements

- `Linux` (`x86_64` یا `arm64`) یا `macOS` (`arm64` یا `x86_64`)
- PHP نسخه‌ی `8.4` یا جدیدتر همراه با فایل‌های توسعه‌ی آن، دستور `php-config` باید کار کند
- `Composer` v2
- `Rust` نسخه‌ی `1.96.0` یا جدیدتر و `Clang`، اگر نباشند نصب‌کننده آن‌ها را نصب می‌کند
- دسترسی به `github.com` هنگام ساخت، کتابخانه‌ی از پیش ساخته‌شده‌ی `NTgCalls` از release های آن دانلود می‌شود
- `ffmpeg`، فقط وقتی می‌خواهید چیزی را استریم کنید که صدای خام یا ویدیوی خام نیست

!> این پل رویدادهایش را از طریق یک جفت سوکت Unix می‌فرستد، پس روی Windows به شکل native ساخته نمی‌شود، آنجا از `WSL` یا `Docker` استفاده کنید

---

## نصب :id=installation

### Composer

> کتابخانه را در پروژه‌ی خود نصب کنید

```bash
composer require taknone/phptgcalls
```

> سپس اکستنشن native را بسازید و فعال کنید

```bash
cd vendor/taknone/phptgcalls/ext

sudo bash install.sh
```

!> Composer اسکریپت‌های نصب یک پکیج را فقط وقتی اجرا می‌کند که آن پکیج root package باشد، پس بعد از `composer require` اکستنشن خودبه‌خود ساخته نمی‌شود و مرحله‌ی دوم لازم است

نصب‌کننده این مراحل را خودش انجام می‌دهد

- وقتی `clang` پیدا نشود `Clang` و `LLVM` را با `apt-get`, `pacman`, `dnf` یا `Homebrew` نصب می‌کند
- وقتی `cargo` پیدا نشود `Rust` را با `rustup` نصب می‌کند، در غیر این صورت toolchain را به‌روز می‌کند
- اکستنشن را در حالت release می‌سازد، هنگام ساخت `NTgCalls` نسخه‌ی `v3.0.7` در `ext/ntgcalls` دانلود می‌شود
- `phptgcalls.so` و `libntgcalls.so` را در پوشه‌ی اکستنشن‌های PHP کپی می‌کند (در macOS با پسوند `.dylib`)
- `extension=phptgcalls.so` را به `php.ini` بارگذاری‌شده اضافه می‌کند، وقتی PHP هیچ `php.ini` نداشته باشد یکی می‌سازد
- نسخه‌ی اکستنشن را چاپ می‌کند تا نشان دهد بارگذاری شده است

?> نکته، `libntgcalls.so` کنار `phptgcalls.so` جستجو می‌شود، وقتی یکی از آن‌ها را جابه‌جا می‌کنید دیگری را هم جابه‌جا کنید

!> کتابخانه‌ی PHP و اکستنشن native با هم منتشر می‌شوند، هر بار که پکیج را به‌روز می‌کنید نصب‌کننده را دوباره اجرا کنید، در غیر این صورت `Driver` خطای `The phptgcalls extension is outdated , rebuild it with the installer` را پرتاب می‌کند

### نسخه‌ی دیگری از NTgCalls :id=another-version-of-ntgcalls

> برای ساخت با یک release دیگر `NTGCALLS_VERSION` را تنظیم کنید

```bash
rm -rf ntgcalls

sudo NTGCALLS_VERSION=v3.0.7 bash install.sh
```

?> نکته، کتابخانه فقط وقتی دانلود می‌شود که پوشه‌ی `ext/ntgcalls` آن را نداشته باشد، برای همین ابتدا پوشه حذف می‌شود

### از روی سورس :id=from-source

> مخزن را clone کنید و وابستگی‌ها را نصب کنید، اینجا پکیج همان root package است پس Composer بعد از نصب، نصب‌کننده را اجرا می‌کند

```bash
git clone https://github.com/TakNone/phptgcalls.git
cd phptgcalls

composer install
```

### فقط اکستنشن :id=extension-only

> وقتی فقط به اکستنشن native نیاز دارید

```bash
git clone https://github.com/TakNone/phptgcalls.git
cd phptgcalls/ext

sudo bash install.sh
```

### بررسی :id=checking

```bash
php -m | grep phptgcalls

php --ri phptgcalls

php -r "print('Version : '.PHP_TGCALLS_VERSION.PHP_EOL);"
```

> یا از داخل اسکریپت خودتان

```php
var_dump(extension_loaded('phptgcalls'));

var_dump(tgcalls_get_version());

var_dump(tgcalls_ping());
```

```text
bool(true)
string(5) "3.0.7"
string(4) "pong"
```

---

## شروع سریع :id=quick-start

```php
<?php

require_once 'vendor/autoload.php';

use Tak\Liveproto\Utils\Settings;

use Tak\Liveproto\Network\Client;

use Tak\Tgcalls\Driver;

use Tak\Asyncio\Loop;

Loop::queue(static function() : void {
	try {
		$settings = new Settings();
		$settings->setApiId(5368212);
		$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');
		$client = new Client('phptgcalls','sqlite',$settings);
		$client->start(false);

		$tgcalls = new Driver(client : $client,chat_id : -100123456789);
		$params_json = $tgcalls->create();

		/* Both MTProto and TgCalls clients are ready to use */
	} finally {
		$client->stop();
	}
});

Loop::run();
```

<details open>
<summary style="color : lightskyblue">new Driver(Client $client,int $chat_id,? array $enabledEvents = null)</summary>

#### Client

- نوع: `Tak\Liveproto\Network\Client` <kbd style="color : red">الزامی</kbd>

کلاینت LiveProto شما، قبل از ساخت `Driver` باید متصل باشد، در غیر این صورت `Client is not connected` پرتاب می‌شود

#### ChatId

- نوع: `Int` <kbd style="color : red">الزامی</kbd>

شناسه‌ی گروه یا کانال برای تماس گروهی، شناسه‌ی کاربر برای تماس خصوصی، هر چت `Driver` خودش را دارد

#### EnabledEvents

- نوع: `Array | Null` <kbd>اختیاری</kbd>
- پیش‌فرض: `Null`

لیست [رویدادهایی](fa/phptgcalls.md#Events) که سمت native باید گزارش کند، با `Null` همه‌ی آن‌ها فعال هستند

?> نکته، فقط رویدادهایی را فعال کنید که به آن‌ها گوش می‌دهید، رویداد `Frame` در یک تماس شلوغ سنگین است

</details>

!> یک `Driver` تا وقتی به رویدادهایش گوش می‌دهد حلقه رویداد را زنده نگه می‌دارد، همیشه وقتی تماس تمام شد `close()` را فراخوانی کنید

---

## تماس‌های گروهی :id=group-calls

پیوستن به یک ویس‌چت همیشه همین مراحل است

- `create()` پارامترهای WebRTC سمت شما را به شکل یک رشته‌ی JSON می‌سازد
- `set_stream()` می‌گوید قرار است چه چیزی بفرستید
- `phone.joinGroupCall` پارامترهای شما را به تلگرام می‌فرستد و پارامترهای سرور را در یک `updateGroupCallConnection` برمی‌گرداند
- `connect()` آن‌ها را به سمت native می‌دهد و استریم شروع می‌شود

```php
use Tak\Liveproto\Filters\Filter;
use Tak\Liveproto\Filters\Filter\Command;

use Tak\Liveproto\Filters\Events\NewMessage;

use Tak\Liveproto\Filters\Interfaces\Incoming;
use Tak\Liveproto\Filters\Interfaces\IsSuperGroup;

use Tak\Tgcalls\Driver;

$calls = array();

#[Filter(new NewMessage(new Command('join')))]
function joinCall(Incoming & IsSuperGroup $update) : void {
	global $calls;
	$client = $update->getClient();
	$call = $client->get_full_peer($update->message->peer_id)->call;
	if(is_null($call) === false){
		$chat_id = $update->getPeerId();
		$tgcalls = new Driver(client : $client,chat_id : $chat_id);
		$params_json = $tgcalls->create();
		$audio = new TgCalls\AudioDescription(
			media_source : TgCalls\MediaSource::FILE,
			input : realpath('./audio.wav'),
			sample_rate : 96000,
			channel_count : 2,
			keep_open : true
		);
		$tgcalls->set_stream(microphone : $audio);
		$result = $client->phone->joinGroupCall(call : $call,join_as : $client->get_input_peer('me'),params : $client->dataJSON(data : $params_json));
		foreach($result->updates as $connection){
			if($connection->getClass() === 'updateGroupCallConnection'){
				$tgcalls->connect(params_json : $connection->params->data);
				$calls[$chat_id] = $tgcalls;
				$update->reply(message : '✅ We are successfully broadcasting audio in the group call');
				return;
			}
		}
		$tgcalls->stop();
		$tgcalls->close();
		$update->reply(message : '❌ The process failed !');
	} else {
		$update->reply(message : '⚠️ No calls have been made in this group...');
	}
}
```

!> `create()` باید قبل از `set_stream()` و فقط یک بار برای هر `Driver` فراخوانی شود، ترتیب دیگر با `Connection with chat id "..." not found` شکست می‌خورد

### تغییر استریم :id=changing-the-stream

تا وقتی در تماس هستید هر زمان می‌توانید دوباره `set_stream()` را فراخوانی کنید، منبع‌های جدید جای قبلی‌ها را می‌گیرند

```php
$video = new TgCalls\VideoDescription(
	media_source : TgCalls\MediaSource::SHELL,
	input : 'ffmpeg -i http://docs.evostream.com/sample_content/assets/sintel1m720p.mp4 -f rawvideo -r 30 -pix_fmt yuv420p -vf scale=1280:720 pipe:1',
	width : 1280,
	height : 720,
	fps : 30,
	keep_open : true
);
$audio = new TgCalls\AudioDescription(
	media_source : TgCalls\MediaSource::SHELL,
	input : 'ffmpeg -i http://docs.evostream.com/sample_content/assets/sintel1m720p.mp4 -f s16le -ac 2 -ar 96k pipe:1',
	sample_rate : 96000,
	channel_count : 2,
	keep_open : true
);
$tgcalls->set_stream(microphone : $audio,camera : $video);
```

### کنترل استریم :id=controlling-the-stream

```php
$tgcalls->pause();
$tgcalls->resume();

$tgcalls->mute();
$tgcalls->unmute();

$state = $tgcalls->state();

var_dump($state->muted,$state->video_paused,$state->video_stopped,$state->presentation_paused,$state->presentation_stopped);

var_dump($tgcalls->time(TgCalls\StreamMode::CAPTURE));

var_dump($tgcalls->cpu());
```

- `pause`, `resume`, `mute` و `unmute` وقتی وضعیت واقعا تغییر کرده باشد `true` برمی‌گردانند
- `time` تعداد ثانیه‌هایی است که از استریم پخش شده است
- هر تغییر وضعیت شما با رویداد `Upgrade` هم گزارش می‌شود، اینجا جایی است که باید آن را به بقیه‌ی اعضا اطلاع دهید

```php
use Tak\Tgcalls\Event;

$tgcalls->on(Event::Upgrade,function(object $event) use($client,$call) : void {
	$client->phone->editGroupCallParticipant(
		call : $call,
		participant : $client->get_input_peer('me'),
		muted : $event->muted,
		video_stopped : $event->video_stopped,
		video_paused : $event->video_paused,
		presentation_paused : $event->presentation_paused
	);
});
```

### خروج :id=leaving

```php
unset($calls[$chat_id]);

$tgcalls->stop();
$tgcalls->close();

$call = $client->get_full_peer($update->message->peer_id)->call;

if(is_null($call) === false){
	$client->phone->leaveGroupCall(call : $call,source : 0);
}
```

- `stop()` اتصال WebRTC تماس را تمام می‌کند
- `close()` گوش دادن به رویدادها را متوقف می‌کند و listener های شما را حذف می‌کند، بعد از آن دیگر نمی‌توان از `Driver` استفاده کرد
- `phone.leaveGroupCall` شما را از لیست اعضا حذف می‌کند

### اشتراک‌گذاری صفحه :id=screen-sharing

presentation یک اتصال دوم در کنار اتصال اصلی است، پس بعد از `connect()` شروع می‌شود

```php
$screen = new TgCalls\VideoDescription(
	media_source : TgCalls\MediaSource::SHELL,
	input : 'ffmpeg -i slides.mp4 -f rawvideo -r 30 -pix_fmt yuv420p -vf scale=1280:720 pipe:1',
	width : 1280,
	height : 720,
	fps : 30
);
$tgcalls->set_stream(microphone : $audio,screen : $screen);
$params_json = $tgcalls->init_presentation();
$result = $client->phone->joinGroupCallPresentation(call : $call,params : $client->dataJSON(data : $params_json));
foreach($result->updates as $connection){
	if($connection->getClass() === 'updateGroupCallConnection' and $connection->presentation){
		$tgcalls->connect(params_json : $connection->params->data,presentation : true);
	}
}
```

> و برای متوقف کردن آن

```php
$tgcalls->stop(presentation : true);

$client->phone->leaveGroupCallPresentation(call : $call);
```

!> فراخوانی `init_presentation()` قبل از اتصال اصلی با `Presentation connection requires RTC connection` شکست می‌خورد

### پخش‌های زنده :id=live-streams

پیوستن به یک پخش زنده (RTMP) با همان مراحل انجام می‌شود، تفاوت بعد از `connect()` است، اتصال WebRTC وجود ندارد و NTgCalls استریم را بخش به بخش درخواست می‌کند، بخش‌ها با MTProto دانلود می‌شوند

هندلر آپدیت `Driver` همه‌ی این کارها را انجام می‌دهد، فقط باید تماس را بشناسد، پس قبل از پیوستن آن را بسازید

```php
$tgcalls = new Driver(client : $client,chat_id : $chat_id);
$handler = $tgcalls->createUpdateHandler();
$handler->calls[$chat_id] = $call;
$params_json = $tgcalls->create();
```

- رویداد `BroadcastTimestamp` با `phone.getGroupCallStreamChannels` و `send_broadcast_timestamp` پاسخ داده می‌شود
- رویداد `BroadcastPart` با `upload.getFile` و `send_broadcast_part` پاسخ داده می‌شود
- `connection_mode()` به شما می‌گوید در کدام نوع تماس هستید، `RTC`, `STREAM` یا `RTMP`

---

## منبع‌های مدیا :id=media-sources

چیزی که می‌فرستید با `TgCalls\AudioDescription` و `TgCalls\VideoDescription` توصیف می‌شود و به `set_stream()` داده می‌شود

- `set_stream` => <kbd>bool</kbd> : منبع‌های تماس را تنظیم می‌کند

  - <kbd>StreamMode $stream_mode = StreamMode::CAPTURE</kbd> , `CAPTURE` برای چیزی که می‌فرستید و `PLAYBACK` برای چیزی که دریافت می‌کنید
  - <kbd>? AudioDescription $microphone = null</kbd> , صدای تماس
  - <kbd>? AudioDescription $speaker = null</kbd> , صدای presentation
  - <kbd>? VideoDescription $camera = null</kbd> , ویدیوی تماس
  - <kbd>? VideoDescription $screen = null</kbd> , ویدیوی presentation

- `TgCalls\AudioDescription`: یک منبع صدا را توصیف می‌کند

  - <kbd>MediaSource $media_source</kbd> , اینکه صدا از کجا می‌آید
  - <kbd>string $input</kbd> , مسیر، دستور یا دستگاه، بسته به نوع منبع
  - <kbd>int $sample_rate</kbd> , sample rate ورودی مثل `48000` یا `96000`
  - <kbd>int $channel_count</kbd> , `1` برای mono و `2` برای stereo
  - <kbd>bool $keep_open = false</kbd> , اینکه منبع وقتی به انتها رسید باز بماند یا نه

- `TgCalls\VideoDescription`: یک منبع ویدیو را توصیف می‌کند

  - <kbd>MediaSource $media_source</kbd> , اینکه ویدیو از کجا می‌آید
  - <kbd>string $input</kbd> , مسیر، دستور یا دستگاه، بسته به نوع منبع
  - <kbd>int $width</kbd> , عرض فریم‌ها
  - <kbd>int $height</kbd> , ارتفاع فریم‌ها
  - <kbd>int $fps</kbd> , تعداد فریم‌ها در یک ثانیه
  - <kbd>bool $keep_open = false</kbd> , اینکه منبع وقتی به انتها رسید باز بماند یا نه

| `TgCalls\MediaSource` | `input` | توضیحات |
|------------|------------|------------|
| `FILE` | مسیر یک فایل | داده‌ی خام، `PCM 16 bit little endian` برای صدا و فریم‌های `yuv420p` برای ویدیو |
| `SHELL` | یک دستور | دستور باید همان داده‌ی خام را در خروجی خود بنویسد، این راه استفاده از `ffmpeg` است |
| `DEVICE` | مقدار `metadata` یک دستگاه | یک میکروفون، اسپیکر یا دوربین از `tgcalls_get_media_devices()` |
| `DESKTOP` | مقدار `metadata` یک صفحه‌نمایش | یک صفحه‌نمایش از `tgcalls_get_media_devices()` |
| `EXTERNAL` | یک رشته‌ی خالی | فریم‌ها را خودتان با `send_external_frame()` می‌دهید یا با رویداد `Frame` دریافت می‌کنید |
| `FFMPEG` | - | هنوز توسط NTgCalls پشتیبانی نمی‌شود، با `FFmpeg encoder is not yet supported` شکست می‌خورد، از `SHELL` استفاده کنید |

?> مقادیر `sample_rate`, `channel_count`, `width`, `height` و `fps` داده‌ی خامی را توصیف می‌کنند که ورودی می‌دهد، باید همان عددهایی باشند که به `ffmpeg` می‌دهید

> تبدیل هر فایلی به فرمت‌های خام

```bash
ffmpeg -i input.mp3 -f s16le -ac 2 -ar 48000 audio.raw

ffmpeg -i input.mp4 -f rawvideo -r 30 -pix_fmt yuv420p -vf scale=1280:720 video.raw
```

!> روی سروری که سیستم صدا ندارد `tgcalls_get_media_devices()` خطای `Cannot connect to pulseaudio` را پرتاب می‌کند، منبع‌های `FILE`, `SHELL` و `EXTERNAL` به هیچ دستگاهی نیاز ندارند

### ارسال فریم‌ها توسط خودتان :id=sending-frames-yourself

```php
$audio = new TgCalls\AudioDescription(
	media_source : TgCalls\MediaSource::EXTERNAL,
	input : strval(null),
	sample_rate : 48000,
	channel_count : 2
);
$tgcalls->set_stream(microphone : $audio);

$frame = str_repeat(chr(0),1920);

$tgcalls->send_external_frame(TgCalls\StreamDevice::MICROPHONE,$frame,new TgCalls\FrameData(absolute_capture_timestamp_ms : 0,width : 0,height : 0,rotation : 0));
```

> یک فریم صدا `10` میلی‌ثانیه است، با `48000` هرتز، `2` کانال و `2` بایت برای هر sample برابر `1920` بایت می‌شود

### دریافت فریم‌ها :id=receiving-frames

```php
use Tak\Tgcalls\Event;

$tgcalls = new Driver(client : $client,chat_id : $chat_id,enabledEvents : array(Event::Frame,Event::Connection));

$tgcalls->on(Event::Frame,function(object $event) : void {
	file_put_contents('received.raw',$event->frame_data,FILE_APPEND);
});

$audio = new TgCalls\AudioDescription(
	media_source : TgCalls\MediaSource::EXTERNAL,
	input : strval(null),
	sample_rate : 48000,
	channel_count : 2
);
$tgcalls->set_stream(stream_mode : TgCalls\StreamMode::PLAYBACK,microphone : $audio);
```

---

## تماس‌های خصوصی :id=private-calls

تماس خصوصی به تبادل کلید و رد و بدل کردن داده‌ی signaling بین دو طرف نیاز دارد، `createUpdateHandler()` یک هندلر آپدیت به کلاینت شما اضافه می‌کند که هر دو را انجام می‌دهد

!> برای تماس خصوصی `chat_id` مربوط به `Driver` همان شناسه‌ی کاربر است و `create()` با `p2p : true` فراخوانی می‌شود

### تماس گرفتن با یک کاربر :id=calling-a-user

```php
use Tak\Liveproto\Filters\Filter;
use Tak\Liveproto\Filters\Filter\Command;

use Tak\Liveproto\Filters\Events\NewMessage;

use Tak\Liveproto\Filters\Interfaces\Incoming;
use Tak\Liveproto\Filters\Interfaces\IsPrivate;

use Tak\Tgcalls\Driver;

$calls = array();

#[Filter(new NewMessage(new Command('call')))]
function requestCall(Incoming & IsPrivate $update) : void {
	global $calls;
	$client = $update->getClient();
	$chat_id = $update->getPeerId();
	if(isset($calls[$chat_id]) === false){
		$tgcalls = new Driver(client : $client,chat_id : $chat_id);
		$tgcalls->create(p2p : true);
		$audio = new TgCalls\AudioDescription(
			media_source : TgCalls\MediaSource::FILE,
			input : realpath('./audio.wav'),
			sample_rate : 96000,
			channel_count : 2,
			keep_open : true
		);
		$tgcalls->set_stream(microphone : $audio);
		$handler = $tgcalls->createUpdateHandler();
		$g_a_hash = $tgcalls->init_exchange();
		$protocol = $tgcalls->get_protocol();
		try {
			$client->account->updateStatus(offline : false);
			$request = $client->phone->requestCall(user_id : $client->get_input_user($chat_id),random_id : random_int(0,0x7fffffff),g_a_hash : $g_a_hash,protocol : $protocol);
			$calls[$chat_id] = $request->phone_call->id;
			$update->reply(message : '✅ Calling you...');
		} catch(Throwable){
			$handler->stop();
			$update->reply(message : '❌ The process failed !');
		}
	} else {
		$update->reply(message : '⚠️ A call has already been made to you');
	}
}
```

### پاسخ دادن به یک تماس :id=answering-a-call

```php
use Tak\Liveproto\Filters\Filter;
use Tak\Liveproto\Filters\Filter\Update;

use Tak\Tgcalls\Driver;

#[Filter(new Update('updatePhoneCall'))]
function phoneCalls(object $update) : void {
	global $calls;
	$client = $update->getClient();
	$client->account->updateStatus(offline : false);
	switch($update->phone_call->getClass()){
		case 'phoneCallRequested':
			$chat_id = $update->phone_call->admin_id;
			if(isset($calls[$chat_id]) === false){
				$tgcalls = new Driver(client : $client,chat_id : $chat_id);
				$tgcalls->create(p2p : true);
				$audio = new TgCalls\AudioDescription(
					media_source : TgCalls\MediaSource::FILE,
					input : realpath('./audio.wav'),
					sample_rate : 96000,
					channel_count : 2,
					keep_open : true
				);
				$tgcalls->set_stream(microphone : $audio);
				$handler = $tgcalls->createUpdateHandler();
				$handler->handlePhoneCall($update);
				$calls[$chat_id] = $update->phone_call->id;
			}
			break;
		case 'phoneCallDiscarded':
			foreach($calls as $chat_id => $call_id){
				if($call_id === $update->phone_call->id){
					unset($calls[$chat_id]);
				}
			}
			break;
	}
}
```

?> نکته، هندلر بعد از رسیدن آپدیت `phoneCallRequested` ساخته می‌شود، پس این اولین آپدیت به شکل دستی با `handlePhoneCall()` به آن داده می‌شود، بعدی‌ها خودشان به آن می‌رسند

### هندلر چه کاری انجام می‌دهد :id=what-the-handler-does

| آپدیت یا رویداد | کاری که انجام می‌شود |
|------------|------------|
| `phoneCallRequested` | `init_exchange()` با `g_a_hash` تماس‌گیرنده، سپس `phone.acceptCall` |
| `phoneCallAccepted` | `exchange_keys()`، سپس `phone.confirmCall` و `connect_peer()` با سرورهای تماس |
| `phoneCall` | `exchange_keys()` با fingerprint، سپس `connect_peer()` با سرورهای تماس |
| `updatePhoneCallSignalingData` | `send_signaling_data()` |
| رویداد `Signaling` | `phone.sendSignalingData` |
| `phoneCallDiscarded` | `stop()` و `close()` مربوط به `Driver`، هندلرها حذف می‌شوند |
| رویداد `Connection` با `FAILED` یا `CLOSED` | مثل یک تماس discard شده |

- `$handler->calls` آرایه‌ای از `inputPhoneCall` هر شناسه‌ی کاربر است
- `$handler->stop()` تماس را در سمت شما تمام می‌کند و `Driver` را آزاد می‌کند
- هندلر فقط به آپدیت‌های کاربری نگاه می‌کند که `Driver` آن برای او ساخته شده است

> برای اینکه خودتان تماس را قطع کنید

```php
$client->phone->discardCall(peer : $handler->calls[$chat_id],duration : 0,reason : $client->phoneCallDiscardReasonHangup(),connection_id : 0);

$handler->stop();
```

### ایموجی‌های کلید :id=emojis-of-the-key

```php
use Tak\Tgcalls\Event;

$tgcalls->on(Event::Emojis,function(object $event) : void {
	var_dump($event->emojis);
});

var_dump($tgcalls->emojis_fingerprint());
```

> وقتی تبادل کلید انجام شد هر دو طرف یک تماس خصوصی ایموجی‌های یکسانی می‌بینند، در نوع دیگری از تماس `emojis_fingerprint()` با `Invalid call type` شکست می‌خورد

---

## رویدادها :id=events

```php
use Tak\Tgcalls\Driver;

use Tak\Tgcalls\Event;

$tgcalls = new Driver(client : $client,chat_id : $chat_id,enabledEvents : array(Event::Connection,Event::Stream));

$tgcalls->on(Event::Connection,function(object $event) : void {
	var_dump($event->state);
});

$tgcalls->on(Event::Stream,function(object $event) use($tgcalls) : void {
	$tgcalls->stop();
	$tgcalls->close();
});
```

- یک رویداد می‌تواند listener های زیادی داشته باشد، هر کدام در coroutine خودش اجرا می‌شود پس یک listener کند بقیه را معطل نمی‌کند
- یک exception داخل listener در error log نوشته می‌شود و تماس را متوقف نمی‌کند
- رویدادی که در `enabledEvents` نباشد هیچ‌وقت گزارش نمی‌شود و listener های آن هیچ‌وقت فراخوانی نمی‌شوند
- هر آبجکت رویداد `chat_id` تماس خودش را دارد

| `Tak\Tgcalls\Event` | چه زمانی | Property ها |
|------------|------------|------------|
| `Stream` | یک منبع به انتها رسید | `type` (`StreamType`), `device` (`StreamDevice`) |
| `Upgrade` | وضعیت مدیای شما تغییر کرد | `muted`, `video_paused`, `video_stopped`, `presentation_paused`, `presentation_stopped` |
| `Connection` | وضعیت اتصال تغییر کرد | `kind` (`ConnectionKind`), `state` (`ConnectionState`) |
| `Signaling` | یک تماس خصوصی برای طرف مقابل داده دارد | `data` |
| `Frame` | یک فریم در حالت playback دریافت شد | `mode`, `device`, `ssrc`, `frame_data`, `timestamp`, `width`, `height`, `rotation`, `count` |
| `RemoteSource` | منبع یکی از اعضای دیگر تغییر کرد | `ssrc`, `state` (`StreamStatus`), `device` |
| `BroadcastTimestamp` | یک پخش زنده timestamp خود را درخواست می‌کند | - |
| `BroadcastPart` | یک پخش زنده یکی از بخش‌هایش را درخواست می‌کند | `segment_id`, `part_id`, `limit`, `timestamp`, `quality_update`, `channel_id`, `quality` |
| `Emojis` | کلید یک تماس خصوصی آماده است | `emojis` |
| `Participants` | اعضای مربوط به چند منبع مورد نیاز هستند | `ssrcs` |
| `OutboundBlock` | یک تماس conference یک block برای broadcast دارد | `block` |
| `SubchainRequest` | یک تماس conference، block های یک subchain را درخواست می‌کند | `subchain`, `height`, `limit` |

?> نکته، `createUpdateHandler()` از قبل به `Connection`, `Signaling`, `BroadcastTimestamp` و `BroadcastPart` گوش می‌دهد، می‌توانید listener های خودتان را در کنار آن اضافه کنید

---

## متودها :id=methods

`Driver` هر متودی را که خودش ندارد به `TgcallsClient` سمت native می‌فرستد، پس همه‌ی این‌ها روی همان آبجکت فراخوانی می‌شوند

### Driver

- `create` => <kbd>string</kbd> : تماس را می‌سازد و پارامترهای سمت شما را به شکل JSON برمی‌گرداند

  - <kbd>bool $p2p = false</kbd> , `true` برای تماس خصوصی

- `connect` => <kbd>bool</kbd> : با پارامترهایی که تلگرام برگردانده است متصل می‌شود

  - <kbd>string $params_json</kbd> , مقدار `data` از `params` مربوط به `updateGroupCallConnection`
  - <kbd>bool $presentation = false</kbd> , اینکه اتصال مربوط به presentation است یا نه

- `set_stream` => <kbd>bool</kbd> : [منبع‌های](fa/phptgcalls.md#Media-sources) تماس را تنظیم می‌کند

- `get_dh_config` => <kbd>TgCalls\DhConfig</kbd> : `messages.getDhConfig` را می‌گیرد و آن را wrap می‌کند

- `init_exchange` => <kbd>string</kbd> : تبادل کلید را شروع می‌کند، برای تماس‌گیرنده `g_a_hash` و برای دریافت‌کننده `g_b` را برمی‌گرداند

  - <kbd>? string $g_a_hash = null</kbd> , مقدار `g_a_hash` تماس‌گیرنده وقتی شما دریافت‌کننده هستید

- `get_protocol` => <kbd>object</kbd> : `phoneCallProtocol` ای را که سمت native پشتیبانی می‌کند برمی‌گرداند

- `createUpdateHandler` => <kbd>HandleUpdates</kbd> : هندلر آپدیت تماس‌های خصوصی و پخش‌های زنده را اضافه می‌کند

- `on` => <kbd>void</kbd> : یک listener برای یک رویداد اضافه می‌کند

  - <kbd>Event $event</kbd> , رویداد
  - <kbd>callable $callback</kbd> , تابعی که آبجکت رویداد را دریافت می‌کند

- `stop` => <kbd>bool</kbd> : تماس را تمام می‌کند

  - <kbd>bool $presentation = false</kbd> , فقط presentation را تمام می‌کند

- `close` => <kbd>void</kbd> : گوش دادن به رویدادها را متوقف می‌کند و listener ها را حذف می‌کند

- `pause`, `resume`, `mute`, `unmute` => <kbd>bool</kbd> : استریم را کنترل می‌کنند

- `state` => <kbd>TgCalls\MediaState</kbd> : وضعیت فعلی مدیا

- `time` => <kbd>int</kbd> : موقعیت استریم به ثانیه

  - <kbd>StreamMode $stream_mode</kbd> , `CAPTURE` یا `PLAYBACK`

- `cpu` => <kbd>float</kbd> : میزان مصرف CPU سمت native

- `calls` => <kbd>array</kbd> : لیست `TgCalls\CallInfo` همراه با `chat_id`, `capture` و `playback`

- `call_type` => <kbd>TgCalls\CallType</kbd> : `GROUP`, `OUTGOING`, `INCOMING`, `P2P` یا `CONFERENCE`

- `connection_mode` => <kbd>TgCalls\ConnectionMode</kbd> : `NONE`, `RTC`, `STREAM` یا `RTMP`

- `emojis_fingerprint` => <kbd>string</kbd> : ایموجی‌های کلید یک تماس خصوصی

### سطح پایین‌تر :id=lower-level

> هندلر آپدیت از این‌ها استفاده می‌کند، فقط وقتی به آن‌ها نیاز دارید که روند کار را خودتان بنویسید

| متود | مقدار برگشتی | توضیح |
|------------|------------|------------|
| `exchange_keys(string $g_a_or_b,? int $fingerprint = null)` | `TgCalls\AuthParams` | تبادل کلید را کامل می‌کند |
| `skip_exchange(string $encryption_key,bool $is_outgoing)` | `bool` | از کلیدی استفاده می‌کند که از قبل مشخص است |
| `connect_peer(array $servers,array $protocol_versions,bool $p2p_allowed,? string $custom_parameters = null)` | `bool` | یک تماس خصوصی را به سرورهایش متصل می‌کند |
| `send_signaling_data(string $data)` | `bool` | داده‌ی signaling طرف مقابل را می‌دهد |
| `init_presentation()` | `string` | پارامترهای presentation را برمی‌گرداند |
| `send_external_frame(StreamDevice $device,string $frame,FrameData $frame_data)` | `bool` | یک فریم خام ارسال می‌کند |
| `add_incoming_video(string $endpoint,array $ssrc_groups,int $user_id = 0)` | `int` | دریافت ویدیوی یک عضو را شروع می‌کند |
| `remove_incoming_video(string $endpoint)` | `bool` | دریافت ویدیوی یک عضو را متوقف می‌کند |
| `update_audio_ssrc_mappings(array $mappings)` | `bool` | مشخص می‌کند کدام منبع صدا متعلق به کدام کاربر است |
| `send_broadcast_timestamp(int $timestamp)` | `bool` | به رویداد `BroadcastTimestamp` پاسخ می‌دهد |
| `send_broadcast_part(int $segment_id,int $part_id,MediaSegmentStatus $status,bool $quality_update,string $frame)` | `bool` | به رویداد `BroadcastPart` پاسخ می‌دهد |
| `init_conference(int $user_id,? string $last_block = null)` | `TgCalls\ConferenceJoinParams` | پیوستن به یک تماس conference رمزنگاری‌شده را آماده می‌کند |
| `apply_blocks(int $subchain,int $next_offset,array $blocks,bool $from_short_poll = false)` | `bool` | block های یک تماس conference را اعمال می‌کند |
| `finish_subchain_request(int $subchain)` | `bool` | یک رویداد `SubchainRequest` را تمام می‌کند |

?> نکته، `Tak\Tgcalls\parse_connections()` مقدار `connections` یک `phoneCall` را به آرایه‌ای از `TgCalls\RtcServer` تبدیل می‌کند که `connect_peer()` به آن نیاز دارد

### توابع :id=functions

| تابع | مقدار برگشتی | توضیح |
|------------|------------|------------|
| `tgcalls_get_version()` | `string` | نسخه‌ی NTgCalls |
| `tgcalls_ping()` | `string` | بررسی می‌کند که NTgCalls پاسخ می‌دهد |
| `tgcalls_get_protocol()` | `array` | `min_layer`, `max_layer`, `udp_p2p`, `udp_reflector` و `library_versions` |
| `tgcalls_get_media_devices()` | `array` | دستگاه‌های `microphone`, `speaker`, `camera` و `screen`، هر کدام با `name` و `metadata` |
| `tgcalls_set_log_level(int $mask)` | `void` | انتخاب می‌کند کدام لاگ‌های سمت native چاپ شوند |
| `tgcalls_enable_glib_loop(bool $enable)` | `bool` | حلقه‌ی اصلی GLib مربوط به NTgCalls را روشن یا خاموش می‌کند |

> stub های همه‌ی کلاس‌ها و توابع native در [`stubs/tgcalls.php`](https://github.com/TakNone/phptgcalls/blob/main/stubs/tgcalls.php) هستند، این فایل را به ادیتور خود بدهید تا autocomplete داشته باشید

---

## Enum ها :id=enumerations

همه‌ی آن‌ها در namespace با نام `TgCalls` هستند

| Enum | Case ها |
|------------|------------|
| `MediaSource` | `FILE` , `SHELL` , `FFMPEG` , `DEVICE` , `DESKTOP` , `EXTERNAL` |
| `StreamMode` | `CAPTURE` , `PLAYBACK` |
| `StreamDevice` | `MICROPHONE` , `SPEAKER` , `CAMERA` , `SCREEN` |
| `StreamType` | `AUDIO` , `VIDEO` |
| `StreamStatus` | `ACTIVE` , `PAUSED` , `IDLING` |
| `ConnectionState` | `CONNECTING` , `CONNECTED` , `FAILED` , `TIMEOUT` , `CLOSED` |
| `ConnectionKind` | `NORMAL` , `PRESENTATION` |
| `ConnectionMode` | `NONE` , `RTC` , `STREAM` , `RTMP` |
| `CallType` | `GROUP` , `OUTGOING` , `INCOMING` , `P2P` , `CONFERENCE` |
| `MediaSegmentQuality` | `NONE` , `THUMBNAIL` , `MEDIUM` , `FULL` |
| `MediaSegmentStatus` | `NOT_READY` , `RESYNC_NEEDED` , `DOWNLOADING` , `SUCCESS` |
| `LogLevel` | `DEBUG` = `1` , `INFO` = `2` , `WARNING` = `4` , `ERROR` = `8` |
| `LogSource` | `WEBRTC_LOG` = `1` , `SELF_LOG` = `2` |

---

## لاگ‌ها :id=logs

سمت native به شکل پیش‌فرض ساکت است، برای دیدن لاگ‌های آن روی `stderr` یک mask از `TgCalls\LogLevel` بدهید

```php
use TgCalls\LogLevel;

tgcalls_set_log_level(LogLevel::ERROR->value | LogLevel::WARNING->value);

tgcalls_set_log_level(0);
```

```text
[TgCalls ERROR] response_payload.cpp:32 | Transport not found
[TgCalls WARN] ntgcalls.cpp:381 | Call -1001234567890 not found, already removed
```

---

## خطاها :id=errors

هر شکست سمت native به شکل یک `Exception` پرتاب می‌شود، پیام آن دلیل خطاست و کد آن یکی از مقادیر `TgCalls\ErrorCode` است

```php
use TgCalls\ErrorCode;

try {
	$tgcalls->set_stream(microphone : $audio);
} catch(Exception $error){
	if(ErrorCode::tryFrom($error->getCode()) === ErrorCode::FILE_ERROR):
		/* The file of the source can not be opened */
	endif;
}
```

| کد | `TgCalls\ErrorCode` | معنی |
|------------|------------|------------|
| `-1` | `UNKNOWN` | خطایی که NTgCalls آن را دسته‌بندی نمی‌کند |
| `-2` | `NULL_POINTER` | نمونه‌ی native از بین رفته است |
| `-100` | `RTC` | یک خطای WebRTC |
| `-101` | `SDP_PARSE` | پارامترها قابل parse نیستند |
| `-102` | `TRANSPORT_PARSE` | پارامترهای تلگرام transport ندارند |
| `-103` | `RTMP_STREAMING_UNSUPPORTED` | این کار در پخش زنده قابل انجام نیست |
| `-200` | `CONNECTION` | یک خطای اتصال |
| `-201` | `CONNECTION_NOT_FOUND` | `create()` فراخوانی نشده یا تماس از قبل متوقف شده است |
| `-202` | `CONNECTION_ERROR` | مثل دو بار فراخوانی `create()` یا درخواست چیزی که با نوع تماس سازگار نیست |
| `-203` | `CRYPTO_ERROR` | تبادل کلید شکست خورد |
| `-204` | `TELEGRAM_SERVER_ERROR` | سرورهای تماس مشکل دارند |
| `-205` | `RTC_CONNECTION_NEEDED` | ابتدا اتصال اصلی لازم است |
| `-206` | `INVALID_PARAMS` | آرگومان‌های اشتباه |
| `-300` | `SIGNALING` | یک خطای signaling |
| `-301` | `SIGNALING_ERROR` | داده‌ی signaling معتبر نیست |
| `-302` | `SIGNALING_UNSUPPORTED` | نسخه‌ی پروتکل signaling پشتیبانی نمی‌شود |
| `-400` | `MEDIA` | یک خطای مدیا |
| `-401` | `FILE_ERROR` | فایل یک منبع `FILE` باز نمی‌شود |
| `-402` | `FFMPEG_ERROR` | از منبع `FFMPEG` استفاده شده است |
| `-403` | `SHELL_ERROR` | دستور یک منبع `SHELL` اجرا نمی‌شود |
| `-404` | `MEDIA_DEVICE_ERROR` | دستگاه قابل استفاده نیست |

> خود `Driver` هنگام ساخته شدن این‌ها را پرتاب می‌کند

| Exception | پیام | چه باید کرد |
|------------|------------|------------|
| `InvalidArgumentException` | `Client is not connected` | `Driver` را بعد از `$client->start()` یا `$client->connect()` بسازید، داخل هندلرهای شما کلاینت همیشه متصل است |
| `RuntimeException` | `The phptgcalls extension is not loaded` | نصب‌کننده را اجرا کنید و `php -m` را بررسی کنید |
| `RuntimeException` | `The phptgcalls extension is outdated , rebuild it with the installer` | بعد از به‌روزرسانی پکیج نصب‌کننده را دوباره اجرا کنید |

---

## مشکلات :id=problems

| پیام | دلیل | چه باید کرد |
|------------|------------|------------|
| `Could not determine PHP extension directory via php-config` | فایل‌های توسعه‌ی PHP وجود ندارند | `php-dev` یا `php-devel` را نصب کنید |
| `Download failed ! HTTP Status : 404` | NTgCalls برای پلتفرم شما release ای با این نسخه ندارد | `NTGCALLS_VERSION` را بررسی کنید |
| `Unsupported target architecture` | NTgCalls برای پلتفرم شما کتابخانه‌ی از پیش ساخته‌شده ندارد | از یکی از پلتفرم‌های بخش [پیش‌نیازها](fa/phptgcalls.md#Requirements) استفاده کنید |
| `libntgcalls.so: cannot open shared object file` | کتابخانه کنار `phptgcalls.so` نیست | آن را در پوشه‌ای که `php-config --extension-dir` نشان می‌دهد کپی کنید |
| `extension is not loaded. Check your configuration` | خط به `php.ini` یک PHP دیگر اضافه شده است | `php --ini` را با PHP ای که اسکریپت‌های شما را اجرا می‌کند مقایسه کنید |
| `Cannot connect to pulseaudio` | سرور سیستم صدا ندارد | از دستگاه‌ها استفاده نکنید، از `FILE`, `SHELL` یا `EXTERNAL` استفاده کنید |
| وارد تماس شده‌اید اما کسی چیزی نمی‌شنود | عددهای description با عددهای داده‌ی خام یکی نیستند | همان `sample_rate` و `channel_count` را به `ffmpeg` و به `AudioDescription` بدهید |
| اسکریپت بعد از تماس خارج نمی‌شود | یک `Driver` هنوز در حال گوش دادن است | روی هر `Driver` متود `close()` را فراخوانی کنید |

---

## مثال‌ها :id=examples

- [groupCalls.php](https://github.com/TakNone/phptgcalls/blob/main/example/groupCalls.php)، یک ربات با `/join`, `/play`, `/state`, `/pause`, `/resume`, `/mute`, `/unmute` و `/leave`
- [peerCall.php](https://github.com/TakNone/phptgcalls/blob/main/example/peerCall.php)، رباتی که با `/call` با شما تماس می‌گیرد و وقتی با آن تماس بگیرید پاسخ می‌دهد

> می‌توانید سوال‌های خود را در [گروه PhpTgCalls](https://t.me/phptgcalls) بپرسید
