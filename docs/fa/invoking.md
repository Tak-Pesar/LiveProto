# فراخوانی

?> نکته، اینجا توضیح می‌دهیم دقیقا چطور می‌توانید از [تابع‌های](https://tl.liveproto.dev/method) خام استفاده کنید و درخواست‌های خود را مستقیم بین کلاینت و سرورهای تلگرام رد و بدل کنید

- همه‌ی متودهای API تلگرام در دسترس هستند، فهرست آن‌ها همراه با پارامترهای هر کدام در [مرجع TL](https://tl.liveproto.dev/method) آمده است
- متودی مثل `messages.sendMessage` به شکل `$client->messages->sendMessage(...)` فراخوانی می‌شود و متودی بدون namespace مثل `invokeWithLayer` مستقیم به شکل `$client->invokeWithLayer(...)` فراخوانی می‌شود
- پارامترها با نام داده می‌شوند، دقیقا همان‌طور که در اسکیما هستند، پارامترهای اختیاری را می‌توان ننوشت و یک flag از نوع `true` به شکل `true` داده می‌شود
- نتیجه یک [آبجکت TL](fa/objects.md) است و خطای تلگرام به شکل [RpcError](fa/errors.md) پرتاب می‌شود

---

## زنجیره‌ی متودها به سبک شی‌گرا :id=object-oriented-method-chaining

```php
$peer = $client->get_input_peer('@LiveProtoChat');

$text = 'Hello <tg-emoji emoji-id = "5233599134019100925">👋</tg-emoji> | <a href = "https://t.me/LiveProto">LiveProto</a>';

list($message,$entities) = $client->html($text);

var_dump($client->messages->sendMessage(peer : $peer,message : $message,random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),entities : $entities));
```

---

```php
$peer = $client->get_input_peer('@LiveProtoChat');

$text = 'Hello [👋](tg://emoji?id=5233599134019100925) | [LiveProto](https://t.me/LiveProto)';

list($message,$entities) = $client->markdown($text);

$namespace = ($client->messages);

var_dump($namespace->sendMessage(peer : $peer,message : $message,random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),entities : $entities));
```

---

## فراخوانی پویای متود :id=dynamic-method-invocation

```php
$peer = $client->get_input_peer('@LiveProtoChat');

$text = '<u>Hello 👋</u> | <b>LiveProto</b>';

list($message,$entities) = $client->html($text);

var_dump($client('messages.sendMessage',['peer'=>$peer,'message'=>$message,'random_id'=>random_int(PHP_INT_MIN,PHP_INT_MAX),'entities'=>$entities]));
```

---

```php
$peer = $client->get_input_peer('@LiveProtoChat');

$text = '__Hello 👋__ | **LiveProto**';

list($message,$entities) = $client->markdown($text);

var_dump($client('messages/sendMessage',array('peer'=>$peer,'message'=>$message,'random_id'=>random_int(PHP_INT_MIN,PHP_INT_MAX),'entities'=>$entities)));
```

---

## چند درخواست هم‌زمان :id=multiple-requests

```php
$peers = ['@LiveProtoChat','@LiveProtoBot'];

$text = 'I am running the <a href = "https://t.me/LiveProto">LiveProto 🌱</a> library';

list($message,$entities) = $client->html($text);

$requests = array();

foreach($peers as $peer){
	$requests []= ['peer'=>$client->get_input_peer($peer),'message'=>$message,'random_id'=>random_int(PHP_INT_MIN,PHP_INT_MAX),'entities'=>$entities];
}

var_dump($client->messages->sendMessageMultiple(...$requests,responses : true,cooldown : 0.05));

$namespace = ($client->messages);

var_dump($namespace->sendMessageMultiple(['peer'=>$client->get_input_peer($peers[false]),'message'=>$message,'random_id'=>random_int(PHP_INT_MIN,PHP_INT_MAX),'entities'=>$entities],['peer'=>$client->get_input_peer($peers[true]),'message'=>$message,'random_id'=>random_int(PHP_INT_MIN,PHP_INT_MAX),'entities'=>$entities],responses : true));
```

---

```php
$peers = ['@LiveProtoChat','@LiveProtoBot'];

$text = 'I am running the [LiveProto 🌱](https://t.me/LiveProto) library';

list($message,$entities) = $client->markdown($text);

$requests = array();

foreach($peers as $peer){
	$requests []= ['peer'=>$client->get_input_peer($peer),'message'=>$message,'random_id'=>random_int(PHP_INT_MIN,PHP_INT_MAX),'entities'=>$entities];
}

var_dump($client('messages.sendMessageMultiple',[...$requests,'responses'=>true]));

var_dump($client('messages/sendMessageMultiple',[array('peer'=>$client->get_input_peer($peers[false]),'message'=>$message,'random_id'=>random_int(PHP_INT_MIN,PHP_INT_MAX),'entities'=>$entities),array('peer'=>$client->get_input_peer($peers[true]),'message'=>$message,'random_id'=>random_int(PHP_INT_MIN,PHP_INT_MAX),'entities'=>$entities),'responses'=>true]));
```

### پارامترهای اضافه :id=additional-parameters

> می‌توانید در درخواست‌های خود از پارامترهای دیگری هم استفاده کنید که توسط کتابخانه مدیریت می‌شوند و چند امکان در اختیار شما می‌گذارند

| پارامتر | نوع | پیش‌فرض | توضیح |
| --- | --- | --- | --- |
| `raw` | `Boolean` | `false` | متود را بدون اجرا کردن برمی‌گرداند، به عنوان پارامتر بعضی متودها (مثل [`query:!X`](https://core.telegram.org/api/invoking)) استفاده می‌شود |
| `response` | `Boolean` | `true` | اگر false باشد یعنی به دنبال نتیجه‌ی درخواست خود نیستید و منتظر نمی‌مانید تلگرام جواب را به شما اطلاع دهد |
| `timeout` | `Integer` | `0` | اگر صفر باشد غیرفعال است، در غیر این صورت حداکثر زمانی (به ثانیه) را مشخص می‌کند که می‌خواهید منتظر نتیجه‌ی درخواست بمانید |
| `floodwaitlimit` | `Integer` | `0` | اگر صفر باشد غیرفعال است، در غیر این صورت حداکثر زمانی را مشخص می‌کنید که در صورت برخورد با خطای flood wait می‌خواهید قبل از ارسال دوباره‌ی درخواست صبر کنید |
| `messageid` | `Integer` | `Null` | اگر null باشد کتابخانه خودش message id درخواست را می‌سازد، در غیر این صورت درخواست با همین message id فرستاده می‌شود |
| `extra` | `mixed` | `Null` | اگر null باشد غیرفعال است، در غیر این صورت می‌توانید اطلاعات اضافه‌ای به جواب یک درخواست مشخص اضافه کنید که در property با نام `extra` از نتیجه برگردانده می‌شود |

```php
$config = $client->help->getConfig(timeout : 10,extra : 'my config');

var_dump($config->extra);
```

!> این پارامترها باید دقیقا از همان نوع جدول باشند، `timeout` با مقدار `2.5` یا `'10'` نادیده گرفته می‌شود و مقدار پیش‌فرض استفاده می‌شود

?> نکته، اگر زمان flood wait از حداکثر زمان تنظیم شده بیشتر باشد، درخواست را دوباره نمی‌فرستیم، شما با خطای flood wait روبه‌رو می‌شوید و باید خودتان آن را مدیریت کنید، همچنین بین پارامتر `floodwaitlimit` و پارامتر [`floodSleepThreshold`](fa/configuration.md#flood-sleep-threshold) مقدار بیشتر را در نظر می‌گیریم

- درخواستی که با خطای داخلی تلگرام (کد `500`) شکست بخورد خودکار دوباره فرستاده می‌شود
- وقتی `timeout` یک درخواست تمام شود، یک `Tak\Asyncio\Errors\CancelledError` پرتاب می‌شود و درخواست دوباره فرستاده نمی‌شود
- هر خطای دیگری به شکل [RpcError](fa/errors.md#handling-errors) پرتاب می‌شود

### پارامترهای چند درخواست هم‌زمان :id=parameters-of-multiple-requests

> نام متودی که به `Multiple` ختم شود چند درخواست را یک‌جا می‌فرستد، هر آرگومان آرایه‌ی پارامترهای یک درخواست است و نتیجه آرایه‌ای از نتیجه‌ها به همان ترتیب است

| پارامتر | نوع | پیش‌فرض | توضیح |
| --- | --- | --- | --- |
| `responses` | `Boolean` | `false` | اگر false باشد، درخواست‌ها بدون انتظار برای نتیجه‌هایشان فرستاده می‌شوند |
| `queued` | `Boolean` | `false` | اگر true باشد، تلگرام درخواست‌ها را یکی پس از دیگری و به ترتیبی که داده‌اید اجرا می‌کند، بخش [درخواست‌های ترتیبی](fa/invoking.md#sequential-requests) را بخوانید |
| `cooldown` | `Float` | `0` | ثانیه‌هایی که بین فرستادن دو درخواست صبر می‌شود |

---

#### Telegram Business

[invokeWithBusinessConnection](https://tl.liveproto.dev/method/invokeWithBusinessConnection) یک متود را با استفاده از اتصال ربات Telegram Business فراخوانی می‌کند

```php
var_dump($client->messages->sendMessage(peer : $peer,message : 'A message is sent via Telegram Business Bot',random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),businessConnectionId : 'Abcd...'));
```

#### غیرفعال کردن آپدیت‌ها :id=disabling-updates

از [invokeWithoutUpdates](https://tl.liveproto.dev/method/invokeWithoutUpdates) می‌توان برای فراخوانی یک درخواست بدون subscribe کردن اتصال مورد استفاده برای آپدیت‌ها استفاده کرد (این حالت برای درخواست‌های فایل به طور پیش‌فرض فعال است)

```php
$temp = $client->getTemp(dc_id : 2,expires_in : 24 * 60 * 60);

var_dump($temp->messages->sendMessage(peer : $peer,message : 'We will not track updates in this hypothetical connection',random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),receiveUpdates : false));
```

?> نکته، این با تنظیم [Receive Updates](fa/configuration.md#receive-updates) فرق دارد و فقط همین یک درخواست را در بر می‌گیرد

#### درخواست‌های ترتیبی :id=sequential-requests

به طور پیش‌فرض سرور درخواست‌های موازی را با ترتیب دلخواه پردازش می‌کند. دو متود کمکی برای مواردی وجود دارد که کلاینت نیاز دارد درخواست‌های مشخصی با ترتیب مشخصی پردازش شوند و می‌خواهد قبل از کامل شدن درخواست قبلی، درخواست جدیدی بفرستد
این متودها تاخیر فراخوانی‌هایی را که به ترتیب دقیق نیاز دارند کم می‌کنند، چون کلاینت مجبور نیست قبل از فرستادن درخواست بعدی صف منتظر نتیجه‌ی فراخوانی قبلی بماند و می‌تواند همه را با هم بفرستد

```php
$texts = ['1) First message','2) Second message','3) Third message'];

$inputPeer = $client->get_input_peer('@LiveProtoChat');

$requests = array(['peer'=>$inputPeer,'message'=>'🏁 Start sending messages','random_id'=>random_int(PHP_INT_MIN,PHP_INT_MAX)]);

foreach($texts as $message){
	$requests []= ['peer'=>$inputPeer,'message'=>$message,'random_id'=>random_int(PHP_INT_MIN,PHP_INT_MAX)];
}

var_dump($client->messages->sendMessageMultiple(...$requests,responses : true,queued : true));
```

#### Takeout API

flag های مناسب را بدهید تا استفاده از متودهای مربوط فعال شود، همان‌طور که [» توضیح داده شده](fa/configuration.md#Takeout)، وقتی تنظیم takeout یک آرایه باشد نشست takeout توسط `$client->start()` ساخته می‌شود، سپس به درخواست‌هایی که باید از آن استفاده کنند `takeout : true` بدهید

```php
$telegram = $client->get_input_peer('+42777');

$messages = $client->messages->getHistory(
	peer : $telegram,
	offset_id : 0,
	offset_date : 0,
	add_offset : 0,
	limit : 200,
	max_id : 0, // This parameter works if the value is positive //
	min_id : 0, // This parameter works if the value is positive //
	hash : 0,
	takeout : true
);

var_dump($messages);
```

---

## سازنده‌ها :id=constructors

> آبجکت‌هایی که یک متود به عنوان پارامتر لازم دارد به همان روش ساخته می‌شوند، با نام [سازنده](https://tl.liveproto.dev/constructor)

```php
$user = $client->inputPeerUser(user_id : 777000,access_hash : 0);

$media = $client->inputMediaDice(emoticon : '🎲');

var_dump($client->messages->sendMedia(peer : $client->get_input_peer('me'),media : $media,message : strval(null),random_id : random_int(PHP_INT_MIN,PHP_INT_MAX)));
```

?> نکته، درباره‌ی کارهایی که می‌توانید با این آبجکت‌ها انجام دهید در صفحه‌ی [آبجکت‌های TL](fa/objects.md) بیشتر بخوانید
