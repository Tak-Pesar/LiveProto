# آبجکت‌های TL

> هر چیزی که به تلگرام می‌فرستید و هر چیزی که برمی‌گردد یک آبجکت از [اسکیمای TL](https://tl.liveproto.dev) است، اینجا توضیح می‌دهیم چطور آن‌ها را بسازید و چطور بخوانید

---

## سه نوع نام :id=three-kinds-of-names

| نوع | مثال | چیست |
|------------|------------|------------|
| [متود](https://tl.liveproto.dev/method) | `messages.sendMessage` | درخواستی که می‌فرستید، صفحه‌ی [فراخوانی](fa/invoking.md) را بخوانید |
| [سازنده (Constructor)](https://tl.liveproto.dev/constructor) | `inputPeerUser` | یک شکل دقیق از یک آبجکت |
| [نوع (Type)](https://tl.liveproto.dev/type) | `InputPeer` | گروهی از سازنده‌ها، پارامتری از نوع `InputPeer` هر کدام از `inputPeerUser`، `inputPeerChat`، `inputPeerChannel` ... را می‌پذیرد |

?> نکته، صفحه‌ی هر متود در [مرجع TL](https://tl.liveproto.dev) پارامترهای آن، نوع هر کدام و نوع نتیجه‌اش را نشان می‌دهد

---

## ساخت یک آبجکت :id=creating-an-object

> نام سازنده را روی کلاینت فراخوانی کنید و پارامترهایش را با نام بدهید

```php
$geo = $client->inputGeoPoint(lat : 35.6892,long : 51.3890);

$media = $client->inputMediaGeoPoint(geo_point : $geo);

$client->messages->sendMedia(peer : $client->get_input_peer('me'),media : $media,message : strval(null),random_id : random_int(PHP_INT_MIN,PHP_INT_MAX));
```

- سازنده‌ای که namespace ندارد مستقیم فراخوانی می‌شود، مثل `$client->inputPeerSelf()`
- سازنده‌های اسکیمای گفتگوی محرمانه در namespace با نام `secret` هستند، مثل `$client->secret->decryptedMessageMediaEmpty()`
- همین کار روی یک آپدیت داخل [هندلر](fa/handlers.md) هم جواب می‌دهد، مثل `$update->inputPeerSelf()`

| نوع در اسکیما | مقدار در PHP |
|------------|------------|
| `int`, `long` | `int` |
| `double` | `float` |
| `string`, `bytes` | `string` |
| `Bool` | `bool` |
| `true` (یک flag) | `true` برای تنظیم کردن، `null` یا ننوشتن آن برای تنظیم نکردن |
| `Vector<X>` | یک `array` از همان نوع |
| پارامتری با `flags.N?` | اختیاری، آن را ننویسید یا `null` بدهید |
| هر نوع دیگر | یک آبجکت از یکی از سازنده‌های آن |

!> نوع اشتباه یا جا افتادن یک پارامتر الزامی قبل از فرستاده شدن درخواست پیدا می‌شود و خطا به شما می‌گوید کدام پارامتر بوده

---

## خواندن یک آبجکت :id=reading-an-object

> فیلدها به شکل property خوانده می‌شوند

```php
$me = $client->get_me();

var_dump($me->id,$me->first_name,$me->username);

var_dump($me->premium);

var_dump($me->getClass()); // user
```

- فیلد اختیاری‌ای که تلگرام نفرستاده `null` است و flag از نوع `true` که تنظیم نشده `false` است، پس می‌توانید بدون `isset` از آن‌ها استفاده کنید
- `getClass()` نام سازنده را برمی‌گرداند، از همین راه می‌فهمید کدام شکل از یک نوع را در دست دارید
- `Instance::is` این بررسی را با یک یا چند نام برای شما انجام می‌دهد

```php
use Tak\Liveproto\Utils\Instance;

$chat = $client->get_peer('@LiveProto');

if(Instance::is($chat,'channel','channelForbidden')){
	echo 'It is a channel or a supergroup';
} elseif($chat->getClass() === 'chat'){
	echo 'It is a basic group';
}
```

| متود | چه برمی‌گرداند |
|------------|------------|
| `getClass()` | نام سازنده، مثل `messages.dialogsSlice` |
| `getType()` | نام نوع آن، مثل `messages.Dialogs` |
| `toArray()` | همه‌ی فیلدها به شکل آرایه، با نام سازنده در کلید `_` |
| `json_encode($object)` | همان آرایه به شکل JSON |
| `strval($object)` یا `echo $object` | یک درخت خوانا از فیلدها، مفید برای دیباگ |
| `getClient()` | کلاینتی که آبجکت از آن آمده |

```php
$config = $client->help->getConfig();

echo json_encode($config->toArray(),JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
```

?> نکته، فیلدی از نوع `bytes` یک رشته‌ی باینری است، پس ممکن است متن معتبری برای JSON نباشد

---

## نتیجه‌هایی که آبجکت نیستند :id=results-that-are-not-objects

- متودی که نتیجه‌اش `Bool` است یک `bool` در PHP برمی‌گرداند
- متودی که نتیجه‌اش `Vector` است یک `array` برمی‌گرداند
- هر متود دیگر یک آبجکت برمی‌گرداند

```php
$exists = $client->account->checkUsername(username : 'LiveProto');

var_dump($exists); // bool

$users = $client->users->getUsers(id : array($client->inputUserSelf()));

var_dump(count($users)); // int(1)
```

---

## آپدیت‌ها :id=updates

> خیلی از متودها، مثل فرستادن پیام، یک آبجکت [Updates](https://tl.liveproto.dev/type/Updates) برمی‌گردانند، این همان چیزی است که [هندلرهای](fa/handlers.md) شما دریافت می‌کنند و پیام جدید داخل `updates` آن است

```php
$result = $client->send_content('me','Hello');

foreach($result->updates ?? array() as $update){
	if(Instance::is($update,'updateNewMessage','updateNewChannelMessage')){
		var_dump($update->message->id);
	}
}
```

?> نکته، برای یک پیام متنی ساده تلگرام می‌تواند با شکل کوتاه `updateShortSentMessage` جواب بدهد، در این حالت شناسه مستقیم در `$result->id` قرار دارد

---

## لایه :id=layer

> کتابخانه روی یک لایه از اسکیما ساخته شده و می‌توانید بپرسید کدام لایه

```php
var_dump($client->layer());

var_dump($client->layer(secret : true));
```

- اسکیما با نسخه‌های جدید کتابخانه به‌روز می‌شود، پس برای داشتن متودهای جدید تلگرام کتابخانه را به‌روز کنید
- اسکیما یک بار هنگام نصب کتابخانه توسط [Bootstrapper](https://github.com/TakNone/Bootstrapper) کامپایل می‌شود و در حین اجرای اسکریپت شما چیزی parse نمی‌شود
