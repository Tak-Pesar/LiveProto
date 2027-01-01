# 调用

?> 注意：这里说明如何使用原始[函数](https://tl.liveproto.dev/method)，在你的客户端与 Telegram 服务器之间直接收发请求

- Telegram API 的每个方法都可以使用，方法列表及各自的参数见 [TL 参考](https://tl.liveproto.dev/method)
- `messages.sendMessage` 这样的方法写作 `$client->messages->sendMessage(...)`，`invokeWithLayer` 这样没有命名空间的方法则直接写作 `$client->invokeWithLayer(...)`
- 参数按名称传入，与 schema 中完全一致，可选参数可以省略，`true` 标志位传 `true`
- 结果是一个 [TL 对象](zh/objects.md)，Telegram 返回的错误会以 [RpcError](zh/errors.md) 的形式抛出

---

## 面向对象的链式调用 :id=object-oriented-method-chaining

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

## 动态方法调用 :id=dynamic-method-invocation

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

## 多个请求 :id=multiple-requests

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

### 附加参数 :id=additional-parameters

> 你可以在请求中使用其他一些参数，它们由库来处理，并为你提供若干选项

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `raw` | `Boolean` | `false` | 只获取方法而不执行，用作某些方法的参数（例如 [`query:!X`](https://core.telegram.org/api/invoking)） |
| `response` | `Boolean` | `true` | 为 false 时表示你不需要请求的结果，也不等待 Telegram 返回响应 |
| `timeout` | `Integer` | `0` | 为零时禁用，否则表示等待请求结果的最长时间（秒） |
| `floodwaitlimit` | `Integer` | `0` | 为零时禁用，否则表示遇到 flood wait 错误时，在重新发送请求之前愿意等待的最长时间 |
| `messageid` | `Integer` | `Null` | 为 null 时由库自行生成请求的 message id，否则使用这个 message id 发送请求 |
| `extra` | `mixed` | `Null` | 为 null 时禁用，否则可以为某个请求的响应附加额外信息，它会在结果的 `extra` 属性中返回 |

```php
$config = $client->help->getConfig(timeout : 10,extra : 'my config');

var_dump($config->extra);
```

!> 这些参数的类型必须与表格完全一致，`2.5` 或 `'10'` 这样的 `timeout` 会被忽略并使用默认值

?> 注意：如果 flood wait 的时间超过了设定的最长时间，我们不会重新发送请求，你会收到 flood wait 错误并需要自行处理；另外，我们会取 `floodwaitlimit` 参数和 [`floodSleepThreshold`](zh/configuration.md#flood-sleep-threshold) 参数中较大的那个值

- 因 Telegram 内部错误（错误码 `500`）而失败的请求会自动重新发送
- 请求的 `timeout` 到期时，会抛出 `Tak\Asyncio\Errors\CancelledError`，该请求不会重新发送
- 其他所有错误都以 [RpcError](zh/errors.md#handling-errors) 的形式抛出

### 多个请求的参数 :id=parameters-of-multiple-requests

> 以 `Multiple` 结尾的方法名会一次发送多个请求，每个实参是一个请求的参数数组，结果是按相同顺序排列的结果数组

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `responses` | `Boolean` | `false` | 为 false 时，发送请求后不等待它们的结果 |
| `queued` | `Boolean` | `false` | 为 true 时，Telegram 会按你给出的顺序依次执行这些请求，详见[顺序请求](zh/invoking.md#sequential-requests) |
| `cooldown` | `Float` | `0` | 发送两个请求之间等待的秒数 |

---

#### Telegram Business

[invokeWithBusinessConnection](https://tl.liveproto.dev/method/invokeWithBusinessConnection) 通过 Telegram Business 机器人连接来调用方法

```php
var_dump($client->messages->sendMessage(peer : $peer,message : 'A message is sent via Telegram Business Bot',random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),businessConnectionId : 'Abcd...'));
```

#### 禁用更新 :id=disabling-updates

[invokeWithoutUpdates](https://tl.liveproto.dev/method/invokeWithoutUpdates) 可用于调用请求，同时不让所用的连接订阅更新（文件相关的请求默认启用该行为）

```php
$temp = $client->getTemp(dc_id : 2,expires_in : 24 * 60 * 60);

var_dump($temp->messages->sendMessage(peer : $peer,message : 'We will not track updates in this hypothetical connection',random_id : random_int(PHP_INT_MIN,PHP_INT_MAX),receiveUpdates : false));
```

?> 注意：这与 [Receive Updates](zh/configuration.md#receive-updates) 设置不同，它只包装这一个请求

#### 顺序请求 :id=sequential-requests

默认情况下，服务器以任意顺序处理并行请求。当客户端需要某些请求按特定顺序处理，并且打算在前一个请求完成之前就发送新请求时，可以使用两个辅助方法
这些方法可以降低对顺序有严格要求的调用的延迟，因为客户端不必等到上一个方法调用的结果返回后再发送队列中的下一个请求，而是可以把它们一起发送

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

传入相应的标志位以启用对应方法的使用，如[» 此处所述](zh/configuration.md#Takeout)；当 takeout 设置为数组时，takeout 会话由 `$client->start()` 创建，然后为需要使用它的请求传入 `takeout : true`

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

## 构造器 :id=constructors

> 方法所需的对象参数以同样的方式创建，即通过[构造器](https://tl.liveproto.dev/constructor)的名称

```php
$user = $client->inputPeerUser(user_id : 777000,access_hash : 0);

$media = $client->inputMediaDice(emoticon : '🎲');

var_dump($client->messages->sendMedia(peer : $client->get_input_peer('me'),media : $media,message : strval(null),random_id : random_int(PHP_INT_MIN,PHP_INT_MAX)));
```

?> 注意：关于这些对象的更多用法，请阅读 [TL 对象](zh/objects.md)
