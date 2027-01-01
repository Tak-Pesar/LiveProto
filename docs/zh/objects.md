# TL 对象

> 你发送给 Telegram 的一切以及返回的一切，都是 [TL schema](https://tl.liveproto.dev) 中的对象，这里说明如何创建和读取它们

---

## 三种名称 :id=three-kinds-of-names

| 种类 | 示例 | 说明 |
|------------|------------|------------|
| [方法](https://tl.liveproto.dev/method) | `messages.sendMessage` | 你发送的请求，详见[调用](zh/invoking.md) |
| [构造器](https://tl.liveproto.dev/constructor) | `inputPeerUser` | 对象的一种确切形态 |
| [类型](https://tl.liveproto.dev/type) | `InputPeer` | 一组构造器，类型为 `InputPeer` 的参数可以接受 `inputPeerUser`、`inputPeerChat`、`inputPeerChannel`…… 中的任意一个 |

?> 注意：[TL 参考](https://tl.liveproto.dev)中每个方法的页面都列出了它的参数、各参数的类型以及返回结果的类型

---

## 创建对象 :id=creating-an-object

> 在客户端上调用构造器的名称，并按名称传入参数

```php
$geo = $client->inputGeoPoint(lat : 35.6892,long : 51.3890);

$media = $client->inputMediaGeoPoint(geo_point : $geo);

$client->messages->sendMedia(peer : $client->get_input_peer('me'),media : $media,message : strval(null),random_id : random_int(PHP_INT_MIN,PHP_INT_MAX));
```

- 没有命名空间的构造器可以直接调用，例如 `$client->inputPeerSelf()`
- 私密聊天 schema 的构造器位于 `secret` 命名空间，例如 `$client->secret->decryptedMessageMediaEmpty()`
- 在[处理器](zh/handlers.md)内部的更新对象上也可以这样做，例如 `$update->inputPeerSelf()`

| schema 中的类型 | PHP 中的值 |
|------------|------------|
| `int` , `long` | `int` |
| `double` | `float` |
| `string` , `bytes` | `string` |
| `Bool` | `bool` |
| `true`（标志位） | 传 `true` 表示设置，传 `null` 或省略表示不设置 |
| `Vector<X>` | 该类型的 `array` |
| 带有 `flags.N?` 的参数 | 可选，可以省略或传 `null` |
| 其他任何类型 | 其某个构造器的对象 |

!> 类型错误或缺少必填参数会在请求发送之前被发现，错误信息会告诉你是哪个参数

---

## 读取对象 :id=reading-an-object

> 字段以属性的方式读取

```php
$me = $client->get_me();

var_dump($me->id,$me->first_name,$me->username);

var_dump($me->premium);

var_dump($me->getClass()); // user
```

- Telegram 没有发送的可选字段为 `null`，未设置的 `true` 标志位为 `false`，因此无需 `isset` 即可使用
- `getClass()` 返回构造器的名称，你可以据此判断手中是某个类型的哪种形态
- `Instance::is` 可以替你做这个判断，支持一个或多个名称

```php
use Tak\Liveproto\Utils\Instance;

$chat = $client->get_peer('@LiveProto');

if(Instance::is($chat,'channel','channelForbidden')){
	echo 'It is a channel or a supergroup';
} elseif($chat->getClass() === 'chat'){
	echo 'It is a basic group';
}
```

| 方法 | 返回值 |
|------------|------------|
| `getClass()` | 构造器的名称，例如 `messages.dialogsSlice` |
| `getType()` | 其类型的名称，例如 `messages.Dialogs` |
| `toArray()` | 以数组形式返回所有字段，构造器的名称放在 `_` 键中 |
| `json_encode($object)` | 同一个数组的 JSON 形式 |
| `strval($object)` 或 `echo $object` | 一棵可读的字段树，便于调试 |
| `getClient()` | 该对象所来自的客户端 |

```php
$config = $client->help->getConfig();

echo json_encode($config->toArray(),JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
```

?> 注意：`bytes` 类型的字段是二进制字符串，因此它可能不是合法的 JSON 文本

---

## 不是对象的结果 :id=results-that-are-not-objects

- 结果为 `Bool` 的方法返回 PHP 的 `bool`
- 结果为 `Vector` 的方法返回 `array`
- 其他所有方法都返回对象

```php
$exists = $client->account->checkUsername(username : 'LiveProto');

var_dump($exists); // bool

$users = $client->users->getUsers(id : array($client->inputUserSelf()));

var_dump(count($users)); // int(1)
```

---

## 更新 :id=updates

> 许多方法（例如发送消息）会返回一个 [Updates](https://tl.liveproto.dev/type/Updates) 对象，它与你的[处理器](zh/handlers.md)收到的内容相同，新消息就在它的 `updates` 中

```php
$result = $client->send_content('me','Hello');

foreach($result->updates ?? array() as $update){
	if(Instance::is($update,'updateNewMessage','updateNewChannelMessage')){
		var_dump($update->message->id);
	}
}
```

?> 注意：对于简单的文本消息，Telegram 可能以简短形式 `updateShortSentMessage` 作答，此时 id 直接位于 `$result->id`

---

## Layer

> 库是基于 schema 的某一个 Layer 构建的，你可以查询是哪一个

```php
var_dump($client->layer());

var_dump($client->layer(secret : true));
```

- schema 随库的新版本一起更新，因此要使用 Telegram 的新方法，请更新库
- schema 在安装库时由 [Bootstrapper](https://github.com/TakNone/Bootstrapper) 编译一次，脚本运行期间不会进行任何解析
