# 授权

创建[客户端对象](zh/quickstart.md)之后，还需要完成一些工作才能调用 API。本节提供以用户或机器人身份完成授权所需的全部信息

---

## 用户授权 :id=user-authorization

如果你使用 start 方法，并且尚未完成用户授权，<mark>LiveProto</mark> 会向你获取手机号和账号的登录验证码（如果账号设置了密码，还会获取密码）

!> 该功能既可以通过 WEB 使用，也可以通过 CLI 使用

```php
$client->start();
```

- 在 CLI 中，这些问题会在终端中提出：手机号、验证码，以及账号设有密码时的密码
- 在 WEB 中，浏览器会显示一个登录页面并询问同样的内容，打开脚本的地址并按提示操作即可
- 如果会话已经授权，则不会询问任何内容，客户端会立即启动

> 除了 `$client->start();`，你也可以把它当作 rest API 来使用，改用 `$client->connect();` 和 `$client->disconnect();` 这两个方法

?> 注意：会话会记住手机号和登录所处的步骤，因此下面的每一步都可以在脚本的不同次运行中完成

### 发送验证码 :id=send-code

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

- `$client->resend_code()` 请求 Telegram 用下一种方式（短信、电话……）重新发送验证码
- `$client->cancel_code()` 取消验证码，登录流程从头开始

### 登录 :id=sign-in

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

!> 如果登录时出现错误，且原因是你的账号设有密码，请继续下一步

### 密码 :id=password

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

### 注册 :id=sign-up

如果该手机号还没有账号，验证码之后的步骤是 `NEED_SIGNUP`，此时可以创建账号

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

### 登录邮箱 :id=login-email

有些账号必须先设置登录邮箱才会发送验证码，此时步骤为 `NEED_EMAIL`，`start` 的 CLI 登录会自动询问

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

?> 注意：邮箱验证通过后会发送登录验证码，然后从[登录](zh/authorization.md#sign-in)继续

---

## 机器人授权 :id=bot-authorization

机器人是一种特殊的用户，它们通过 token（而不是手机号）进行授权，token 由 [Bot Father](https://t.me/BotFather) 创建

!> 该功能既可以通过 WEB 使用，也可以通过 CLI 使用

```php
$client->start();
```

> 非常简单，同样可以使用 `sign_in` 方法以机器人身份登录

### 登录 :id=sign-in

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

?> 注意：首次授权之后，你无需再在[`配置`](zh/configuration.md#Settings)中填写以下参数，因为它们已被保存（ ~~ApiId~~ , ~~ApiHash~~ ） **前提是你的[会话名称](zh/quickstart.md#ResourceName)不是 _Null_**

---

## 二维码授权 :id=qr-code-authorization

用户也可以用另一台设备上已登录的账号扫描二维码来登录（ Settings > Devices > Link Desktop Device ）

```php
$client->connect();

if($client->isAuthorized() === false){
	$link = $client->login_token();
	echo 'Show this link as a QR code and scan it : ',$link,PHP_EOL;
	$client->wait_token(timeout : 60);
}

var_dump($client->isAuthorized());
```

- `login_token` 返回形如 `tg://login?token=...` 的链接，可以用任何你喜欢的库或工具把它显示为二维码
- `wait_token` 会等待二维码被扫描并完成登录，超时则抛出异常；token 大约 `30` 秒后过期，因此需要重新获取并再次等待
- 如果账号设有密码，`wait_token` 会抛出 `SESSION_PASSWORD_NEEDED`，然后从[密码](zh/authorization.md#password)继续

反过来，已登录的客户端也可以接受这样的链接

```php
var_dump($client->accept_token(token : 'tg://login?token=AQJ...'));
```

---

## 授权状态 :id=authorization-state

> 你可以向客户端查询登录进行到了哪一步，在编写自己的登录页面时很有用

```php
use Tak\Liveproto\Enums\Authentication;

$client->connect();

$step = $client->getStep();

if($step === Authentication::NEED_CODE){
	echo 'The code is sent , waiting for it';
}

var_dump($client->isAuthorized());
```

| 步骤 | 含义 |
|------------|------------|
| `NEED_AUTHENTICATION` | 尚未进行任何操作，请发送验证码或使用机器人 token 登录 |
| `NEED_CODE` | 验证码已发送，请带上验证码调用 `sign_in` |
| `NEED_CODE_PAYMENT_REQUIRED` | Telegram 要求付费才会向该号码发送验证码 |
| `NEED_EMAIL` | 必须设置登录邮箱，请调用 `send_email_code` |
| `NEED_EMAIL_VERIFY` | 验证码已发送到邮箱，请调用 `verify_email` |
| `NEED_PASSWORD` | 账号设有密码，请带上密码调用 `sign_in` |
| `NEED_SIGNUP` | 该号码没有账号，请调用 `sign_up` |
| `LOGIN` | 客户端已授权 |

---

## 退出登录 :id=log-out

```php
$client->connect();

var_dump($client->log_out());

$client->disconnect();
```

!> 这会在 Telegram 一侧终止该会话，要再次使用该会话必须重新登录
