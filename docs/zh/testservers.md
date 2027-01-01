# 测试服务器

你可以让 LiveProto 连接 Telegram 的测试服务器运行

!> **警告**：测试服务器是公开的，仅用于开发和实验。请勿在用于测试服务器的会话中保存机密信息、生产环境的 API 密钥或敏感数据

---

## 它的作用 :id=what-this-does

连接 Telegram 的测试服务器后，你可以在不使用真实手机号和生产数据的情况下，演练认证流程和基本的 API 流程。测试服务器对手机号和登录验证码有特殊的约定，因此可以在测试中自动完成登录

---

## 测试服务器地址 :id=test-server-addresses

使用 `$settings->setTestMode(true)` 时，库会使用它自带的测试数据中心列表（`1` 到 `3`），端口为 `80`，你无需填写任何地址

| DC | IPv4 | IPv6 |
|------------|------------|------------|
| `1` | `149.154.175.40` | `2001:b28:f23d:f001::e` |
| `2` | `149.154.167.40` | `2001:67c:4e8:f002::e` |
| `3` | `149.154.175.117` | `2001:b28:f23d:f003::e` |

!> 会话属于创建它时所用的服务器，切勿把正式服务器的会话用于测试模式，反之亦然

---

## 测试手机号和登录验证码 :id=test-phone-numbers-and-login-codes

有效的测试手机号遵循 `99966XYYYY` 的格式，其中 `X` 是 `dc_id`，`YYYY` 是你任选的数字。例如，对于 `dc_id = 2` 可以使用 `9996621234`

在测试环境中，Telegram 发送给这些测试号码的登录验证码是可预测的：即把 `dc_id` 这个数字重复多次（历史上是五次，如果五次不行，请尝试重复六次）。对于 `dc_id = 2`，验证码为 `22222`（也可能是 `222222`）

---

## 示例 :id=example

> 下面的示例连接到测试服务器，向测试手机号发送验证码并登录，数据中心可以在设置中选择，也可以直接在客户端上选择

```php
<?php

if(file_exists('liveproto.php') === false):
	copy('https://installer.liveproto.dev/liveproto.php','liveproto.php');
endif;

require_once 'liveproto.php';

use Tak\Liveproto\Network\Client;

use Tak\Liveproto\Utils\Settings;

$settings = new Settings();

/* Telegram Settings */
$settings->setApiId(5368212);
$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');
$settings->setTestMode(true);
$settings->setDC(2);

$client = new Client(null,null,$settings);

/*
 * OR you can do it directly :
 * $client->setDC(ip : '149.154.167.40',port : 80,id : 2);
 */

$client->connect();

var_dump($client->send_code('+9996621235'));

var_dump($client->sign_in(22222));

$client->disconnect();

?>
```

---

## 安全与清理 :id=safety-cleanup

由于测试服务器是公开的，并且是为开发而设计的：

* 避免在测试会话中保存敏感数据
* 使用专用的会话名称（例如 `test_session`），以免意外复用生产环境的会话
* 如果想要干净的状态，请在测试结束后删除或重置测试会话文件
* 你甚至可以把会话保存在[短期的内存（RAM）存储](zh/database.md#Memory)中

---

## 故障排查 :id=troubleshooting

* 如果可预测的登录验证码（例如 `22222`）无效，请尝试把 `dc_id` 重复六次（例如 `222222`）
* 如果客户端无法连接到测试 IP，请检查本地网络规则或防火墙设置。有些主机会屏蔽非 443 端口的出站流量
* 如果收到 `PHONE_NUMBER_UNOCCUPIED`，或登录时要求注册，说明该测试号码还没有账号，请用 `$client->sign_up(first_name : 'Test',last_name : 'User')` 创建
