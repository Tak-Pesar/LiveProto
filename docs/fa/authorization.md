# احراز هویت

وقتی یک [آبجکت کلاینت](fa/quickstart.md) می‌سازید، برای فراخوانی API هنوز باید چند کار انجام دهید. این بخش همه‌ی اطلاعاتی را که برای احراز هویت به عنوان کاربر یا ربات لازم دارید در اختیارتان می‌گذارد

---

## احراز هویت کاربر :id=user-authorization

اگر از متود start استفاده کنید و هنوز احراز هویت کاربر را انجام نداده باشید، <mark>LiveProto</mark> شماره تلفن و کد ورود حساب شما را دریافت می‌کند (و اگر حساب شما رمز عبور دارد، رمز عبور را هم)

!> این قابلیت هم از طریق وب (WEB) و هم از طریق خط فرمان (CLI) در دسترس است

```php
$client->start();
```

- در CLI سوال‌ها در ترمینال پرسیده می‌شوند: شماره تلفن، کد و اگر حساب رمز عبور داشته باشد، رمز عبور
- در WEB یک صفحه‌ی ورود در مرورگر نمایش داده می‌شود که همان موارد را می‌پرسد، آدرس اسکریپت خود را باز کنید و مراحل را دنبال کنید
- وقتی نشست از قبل احراز هویت شده باشد، چیزی پرسیده نمی‌شود و کلاینت بلافاصله شروع به کار می‌کند

> به جای `$client->start();` می‌توانید از آن مثل یک rest API هم استفاده کنید و متودهای `$client->connect();` و `$client->disconnect();` را به کار ببرید

?> نکته، نشست شماره تلفن و مرحله‌ی ورود را به خاطر می‌سپارد، پس هر کدام از مراحل زیر را می‌توان در یک اجرای جداگانه‌ی اسکریپت انجام داد

### ارسال کد :id=send-code

```php
$client->connect();

try {
	var_dump($client->send_code('+1234567890'));
} catch(\Throwable $error){
	var_dump($error);
} finally {
	$client->disconnect();
}
```

- `$client->resend_code()` از تلگرام می‌خواهد کد را با روش بعدی (پیامک، تماس ...) دوباره بفرستد
- `$client->cancel_code()` کد را لغو می‌کند و ورود از ابتدا شروع می‌شود

### ورود :id=sign-in

```php
$client->connect();

try {
	var_dump($client->sign_in(code : '12345'));
} catch(\Throwable $error){
	var_dump($error);
	if($error->getMessage() === 'SESSION_PASSWORD_NEEDED'){
		// go to the next step //
	}
} finally {
	$client->disconnect();
}
```

!> اگر هنگام ورود خطایی گرفتید که مربوط به رمز عبور داشتن حساب شما بود، به مرحله‌ی بعد بروید

### رمز عبور :id=password

```php
$client->connect();

try {
	var_dump($client->sign_in(password : 'HelloWorld'));
} catch(\Throwable $error){
	var_dump($error);
} finally {
	$client->disconnect();
}
```

### ثبت‌نام :id=sign-up

اگر شماره تلفن هنوز حسابی نداشته باشد، مرحله‌ی بعد از کد `NEED_SIGNUP` است و می‌توانید حساب را بسازید

```php
$client->connect();

try {
	var_dump($client->sign_up(first_name : 'Live',last_name : 'Proto'));
} catch(\Throwable $error){
	var_dump($error);
} finally {
	$client->disconnect();
}
```

### ایمیل ورود :id=login-email

بعضی حساب‌ها باید قبل از ارسال کد یک ایمیل ورود تنظیم کنند، در این حالت مرحله `NEED_EMAIL` است، ورود CLI در `start` خودش آن را می‌پرسد

```php
$client->connect();

try {
	var_dump($client->send_email_code(email : 'you@example.com'));
	var_dump($client->verify_email(code : '123456'));
} catch(\Throwable $error){
	var_dump($error);
} finally {
	$client->disconnect();
}
```

?> نکته، بعد از تایید ایمیل، کد ورود فرستاده می‌شود و از بخش [ورود](fa/authorization.md#sign-in) ادامه می‌دهید

---

## احراز هویت ربات :id=bot-authorization

ربات‌ها نوع خاصی از کاربران هستند که (به جای شماره تلفن) با توکن خود احراز هویت می‌شوند، این توکن‌ها را [Bot Father](https://t.me/BotFather) می‌سازد

!> این قابلیت هم از طریق وب (WEB) و هم از طریق خط فرمان (CLI) در دسترس است

```php
$client->start();
```

> خیلی ساده، برای ورود با ربات هم می‌توانید دوباره از متود `sign_in` استفاده کنید

### ورود :id=sign-in

```php
$client->connect();

try {
	var_dump($client->sign_in(bot_token : '4839574812:AAFD39kkdpWt3ywyRZergyOLMaJhac60qc'));
} catch(\Throwable $error){
	var_dump($error);
} finally {
	$client->disconnect();
}
```

?> نکته، بعد از اولین احراز هویت دیگر لازم نیست پارامترهای زیر را در [`پیکربندی`](fa/configuration.md#Settings) خود قرار دهید چون ذخیره شده‌اند (~~ApiId~~, ~~ApiHash~~) **این موضوع به شرطی کار می‌کند که [نام نشست](fa/quickstart.md#ResourceName) شما _Null_ نباشد**

---

## احراز هویت با QR Code :id=qr-code-authorization

کاربر می‌تواند با اسکن یک QR code توسط حسابی که از قبل در دستگاه دیگری وارد شده هم وارد حساب شود (Settings > Devices > Link Desktop Device)

```php
$client->connect();

if($client->isAuthorized() === false){
	$link = $client->login_token();
	echo 'Show this link as a QR code and scan it : ',$link,PHP_EOL;
	$client->wait_token(timeout : 60);
}

var_dump($client->isAuthorized());
```

- `login_token` لینکی مثل `tg://login?token=...` برمی‌گرداند، آن را با هر کتابخانه یا ابزاری که دوست دارید به شکل QR code نمایش دهید
- `wait_token` صبر می‌کند تا کد اسکن شود و ورود را کامل می‌کند، وقتی زمان تمام شود خطا پرتاب می‌کند، توکن بعد از حدود `30` ثانیه منقضی می‌شود پس یک توکن تازه بگیرید و دوباره منتظر بمانید
- اگر حساب رمز عبور داشته باشد، `wait_token` خطای `SESSION_PASSWORD_NEEDED` پرتاب می‌کند و شما از بخش [رمز عبور](fa/authorization.md#password) ادامه می‌دهید

در طرف مقابل، کلاینتی که از قبل وارد حساب شده می‌تواند چنین لینکی را بپذیرد

```php
var_dump($client->accept_token(token : 'tg://login?token=AQJ...'));
```

---

## وضعیت احراز هویت :id=authorization-state

> می‌توانید از کلاینت بپرسید ورود در چه مرحله‌ای است، این موضوع وقتی صفحه‌ی ورود خودتان را می‌نویسید به کار می‌آید

```php
use Tak\Liveproto\Enums\Authentication;

$client->connect();

$step = $client->getStep();

if($step === Authentication::NEED_CODE){
	echo 'The code is sent , waiting for it';
}

var_dump($client->isAuthorized());
```

| مرحله | معنی |
|------------|------------|
| `NEED_AUTHENTICATION` | هنوز کاری انجام نشده، کد را بفرستید یا با توکن ربات وارد شوید |
| `NEED_CODE` | کد فرستاده شده، `sign_in` را با کد فراخوانی کنید |
| `NEED_CODE_PAYMENT_REQUIRED` | تلگرام برای فرستادن کد به این شماره پرداخت می‌خواهد |
| `NEED_EMAIL` | باید یک ایمیل ورود تنظیم شود، `send_email_code` را فراخوانی کنید |
| `NEED_EMAIL_VERIFY` | کد به ایمیل فرستاده شده، `verify_email` را فراخوانی کنید |
| `NEED_PASSWORD` | حساب رمز عبور دارد، `sign_in` را با رمز عبور فراخوانی کنید |
| `NEED_SIGNUP` | این شماره حسابی ندارد، `sign_up` را فراخوانی کنید |
| `LOGIN` | کلاینت احراز هویت شده است |

---

## خروج از حساب :id=log-out

```php
$client->connect();

var_dump($client->log_out());

$client->disconnect();
```

!> این کار نشست را در سمت تلگرام پایان می‌دهد، برای استفاده‌ی دوباره از آن نشست باید دوباره وارد حساب شوید
