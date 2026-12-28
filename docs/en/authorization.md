# Authorization

When you create a [client object](en/quickstart.md), you still need to do some work to make API calls. This section provides all the information you need in order to authorize yourself as user or bot

---

## User Authorization

If you use the start method and if you have not done user authorization, the <mark>LiveProto</mark> will receive your phone number and account login code ( and password if you have a password on your account )

!> This feature is possible both via the WEB and via the CLI

```php
$client->start();
```

- In the CLI the questions are asked in the terminal , the phone number , the code and the password if the account has one
- In the WEB a login page is shown in the browser and it asks for the same things , open the address of your script and follow it
- When the session is already authorized , nothing is asked and the client starts at once

> Instead of `$client->start();` You can also use it as rest API and use the following methods `$client->connect();` and `$client->disconnect();`

?> Note, The session remembers the phone number and the step of the login , so every step below can be done in a separate run of the script

### Send Code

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

- `$client->resend_code()` asks Telegram to send the code again with the next way ( SMS , call ... )
- `$client->cancel_code()` cancels the code and the login starts from the beginning

### Sign In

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

!> If you had an error when signing in and it was related to the fact that your account has a password, then go to the next step

### Password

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

### Sign Up

If the phone number has no account yet , the step after the code is `NEED_SIGNUP` and you can create the account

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

### Login Email

Some accounts have to set up a login email before the code is sent , the step is `NEED_EMAIL` then , the CLI login of `start` asks for it by itself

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

?> Note, After the email is verified , the login code is sent and you continue from [Sign In](en/authorization.md#sign-in)

---

## Bot Authorization

Bots are a special kind of users that are authorized via their tokens ( instead of phone numbers ), which are created by the [Bot Father](https://t.me/BotFather)

!> This feature is possible both via the WEB and via the CLI

```php
$client->start();
```

> Very simple, you can use the `sign_in` method again to login via bot

### Sign In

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

?> Note, After the first authorization, you no longer need to put the following parameters in your [`configuration`](en/configuration.md#Settings) because they are saved ( ~~ApiId~~ , ~~ApiHash~~ ) **This will work if your [Session Name](en/quickstart.md#ResourceName) is not _Null_**

---

## QR Code Authorization

A user can also log in by scanning a QR code with an account that is already logged in on another device ( Settings > Devices > Link Desktop Device )

```php
$client->connect();

if($client->isAuthorized() === false){
	$link = $client->login_token();
	echo 'Show this link as a QR code and scan it : ',$link,PHP_EOL;
	$client->wait_token(timeout : 60);
}

var_dump($client->isAuthorized());
```

- `login_token` returns a link like `tg://login?token=...` , show it as a QR code with any library or tool you like
- `wait_token` waits until the code is scanned and finishes the login , it throws when the time is over , the token expires after about `30` seconds so ask for a new one and wait again
- If the account has a password , `wait_token` throws `SESSION_PASSWORD_NEEDED` and you continue with [Password](en/authorization.md#password)

On the other side , a client that is already logged in can accept such a link

```php
var_dump($client->accept_token(token : 'tg://login?token=AQJ...'));
```

---

## Authorization State

> You can ask the client where the login is , it is useful when you write your own login page

```php
use Tak\Liveproto\Enums\Authentication;

$client->connect();

$step = $client->getStep();

if($step === Authentication::NEED_CODE){
	echo 'The code is sent , waiting for it';
}

var_dump($client->isAuthorized());
```

| Step | Meaning |
|------------|------------|
| `NEED_AUTHENTICATION` | Nothing is done yet , send the code or sign in with a bot token |
| `NEED_CODE` | The code is sent , call `sign_in` with the code |
| `NEED_CODE_PAYMENT_REQUIRED` | Telegram wants a payment for sending the code to this number |
| `NEED_EMAIL` | A login email must be set , call `send_email_code` |
| `NEED_EMAIL_VERIFY` | The code is sent to the email , call `verify_email` |
| `NEED_PASSWORD` | The account has a password , call `sign_in` with the password |
| `NEED_SIGNUP` | The number has no account , call `sign_up` |
| `LOGIN` | The client is authorized |

---

## Log Out

```php
$client->connect();

var_dump($client->log_out());

$client->disconnect();
```

!> It terminates the session on the side of Telegram , to use that session again you have to log in again
