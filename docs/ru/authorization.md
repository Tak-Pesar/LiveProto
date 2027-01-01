# Авторизация

После создания [объекта клиента](ru/quickstart.md) нужно сделать ещё кое-что, прежде чем вызывать API. В этом разделе собрано всё необходимое, чтобы авторизоваться как пользователь или как бот

---

## Авторизация пользователя :id=user-authorization

Если вы используете метод start и авторизация пользователя ещё не выполнена, <mark>LiveProto</mark> запросит у вас номер телефона и код входа в аккаунт (а также пароль, если он установлен на аккаунте)

!> Эта возможность доступна и через WEB, и через CLI

```php
$client->start();
```

- В CLI вопросы задаются в терминале: номер телефона, код и пароль, если он есть у аккаунта
- В WEB в браузере показывается страница входа с теми же вопросами, откройте адрес своего скрипта и следуйте ей
- Если сессия уже авторизована, ничего не спрашивается, и клиент запускается сразу

> Вместо `$client->start();` можно работать в стиле rest API и использовать методы `$client->connect();` и `$client->disconnect();`

?> Примечание: сессия запоминает номер телефона и шаг входа, поэтому каждый из шагов ниже можно выполнить в отдельном запуске скрипта

### Отправка кода :id=send-code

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

- `$client->resend_code()` просит Telegram отправить код ещё раз следующим способом (SMS, звонок ...)
- `$client->cancel_code()` отменяет код, и вход начинается с начала

### Вход :id=sign-in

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

!> Если при входе возникла ошибка, связанная с тем, что на аккаунте установлен пароль, переходите к следующему шагу

### Пароль :id=password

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

### Регистрация :id=sign-up

Если у номера телефона ещё нет аккаунта, шаг после кода — `NEED_SIGNUP`, и вы можете создать аккаунт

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

### Почта для входа :id=login-email

Некоторым аккаунтам нужно настроить почту для входа до отправки кода, тогда шаг будет `NEED_EMAIL`; CLI-вход в `start` спрашивает её сам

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

?> Примечание: после подтверждения почты отправляется код входа, и вы продолжаете с раздела [Вход](ru/authorization.md#sign-in)

---

## Авторизация бота :id=bot-authorization

Боты — это особый вид пользователей, которые авторизуются по токену (а не по номеру телефона), токены создаёт [Bot Father](https://t.me/BotFather)

!> Эта возможность доступна и через WEB, и через CLI

```php
$client->start();
```

> Всё очень просто: для входа от имени бота снова используется метод `sign_in`

### Вход :id=sign-in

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

?> Примечание: после первой авторизации больше не нужно указывать следующие параметры в [`конфигурации`](ru/configuration.md#Settings), потому что они сохранены (~~ApiId~~, ~~ApiHash~~) **Это работает, если ваше [имя сессии](ru/quickstart.md#ResourceName) не равно _Null_**

---

## Авторизация по QR-коду :id=qr-code-authorization

Пользователь может войти и по QR-коду, отсканировав его аккаунтом, который уже авторизован на другом устройстве (Settings > Devices > Link Desktop Device)

```php
$client->connect();

if($client->isAuthorized() === false){
	$link = $client->login_token();
	echo 'Show this link as a QR code and scan it : ',$link,PHP_EOL;
	$client->wait_token(timeout : 60);
}

var_dump($client->isAuthorized());
```

- `login_token` возвращает ссылку вида `tg://login?token=...`, покажите её в виде QR-кода с помощью любой библиотеки или инструмента
- `wait_token` ждёт, пока код отсканируют, и завершает вход; по истечении времени выбрасывает исключение; токен истекает примерно через `30` секунд, поэтому запросите новый и ждите снова
- Если на аккаунте установлен пароль, `wait_token` выбрасывает `SESSION_PASSWORD_NEEDED`, и вы продолжаете с раздела [Пароль](ru/authorization.md#password)

С другой стороны, уже авторизованный клиент может принять такую ссылку

```php
var_dump($client->accept_token(token : 'tg://login?token=AQJ...'));
```

---

## Состояние авторизации :id=authorization-state

> У клиента можно узнать, на каком шаге находится вход; это полезно, когда вы пишете собственную страницу входа

```php
use Tak\Liveproto\Enums\Authentication;

$client->connect();

$step = $client->getStep();

if($step === Authentication::NEED_CODE){
	echo 'The code is sent , waiting for it';
}

var_dump($client->isAuthorized());
```

| Шаг | Значение |
|------------|------------|
| `NEED_AUTHENTICATION` | Ещё ничего не сделано, отправьте код или войдите по токену бота |
| `NEED_CODE` | Код отправлен, вызовите `sign_in` с кодом |
| `NEED_CODE_PAYMENT_REQUIRED` | Telegram требует оплату за отправку кода на этот номер |
| `NEED_EMAIL` | Нужно настроить почту для входа, вызовите `send_email_code` |
| `NEED_EMAIL_VERIFY` | Код отправлен на почту, вызовите `verify_email` |
| `NEED_PASSWORD` | На аккаунте установлен пароль, вызовите `sign_in` с паролем |
| `NEED_SIGNUP` | У номера нет аккаунта, вызовите `sign_up` |
| `LOGIN` | Клиент авторизован |

---

## Выход из аккаунта :id=log-out

```php
$client->connect();

var_dump($client->log_out());

$client->disconnect();
```

!> Это завершает сессию на стороне Telegram; чтобы снова пользоваться этой сессией, придётся войти заново
