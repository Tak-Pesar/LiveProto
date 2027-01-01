# 枚举

这里介绍 <mark>LiveProto</mark> 中使用的枚举

?> 注意：它们的命名空间都是 `Tak\Liveproto\Enums\__X__`

---

## Authentication

- 枚举值（Cases）
  - NEED_AUTHENTICATION <kbd>0</kbd>
  - NEED_CODE <kbd>1</kbd>
  - NEED_CODE_PAYMENT_REQUIRED <kbd>2</kbd>
  - NEED_EMAIL <kbd>3</kbd>
  - NEED_EMAIL_VERIFY <kbd>4</kbd>
  - NEED_PASSWORD <kbd>5</kbd>
  - NEED_SIGNUP <kbd>6</kbd>
  - LOGIN <kbd>7</kbd>

你可以用下面的方法获取会话当前所处的步骤，并自行完成下一步，各步骤的含义见[授权](zh/authorization.md#authorization-state)

```php
use Tak\Liveproto\Enums\Authentication;

$step = $client->getStep(); // enum(Tak\Liveproto\Enums\Authentication::NEED_CODE)

// A simple example //

if($step === Authentication::NEED_CODE){
	$client->sign_in(code : '12345');
} elseif($step === Authentication::LOGIN){
	$client->account->updateProfile(about : 'I am now using LiveProto 🌱');
}
```

---

## CommandType

- 枚举值（Cases）
  - DOT <kbd>.</kbd>
  - SLASH <kbd>/</kbd>
  - BACKSLASH <kbd>\\</kbd>
  - EXCLAMATION <kbd>!</kbd>
  - COLON <kbd>:</kbd>
  - SEMICOLON <kbd>;</kbd>
  - HASH <kbd>#</kbd>
  - DOLLAR <kbd>$</kbd>
  - AMPERSAND <kbd>&</kbd>
  - ASTERISK <kbd>*</kbd>
  - CARET <kbd>^</kbd>
  - TILDE <kbd>~</kbd>
  - PIPE <kbd>|</kbd>
  - AT <kbd>@</kbd>

它用于[更新处理器](zh/handlers.md)相关的 [Command 过滤器](zh/handlers.md#update-filter-attributes)，请注意下面的示例

```php
use Tak\Liveproto\Enums\CommandType;

#[Filter(new NewMessage(new Command(hi : CommandType::AT,hello : CommandType::DOT)))]
function newUpdate(Incoming & IsPrivate $update) : void {
	$update->reply('Hi ! Are you okay ? 😕');
}
```

> 它只接受 `@hi` 和 `.hello` 形式的消息

---

## EmailPurpose

- 枚举值（Cases）
  - LOGINSETUP <kbd>emailVerifyPurposeLoginSetup</kbd>
  - LOGINCHANGE <kbd>emailVerifyPurposeLoginChange</kbd>
  - PASSPORT <kbd>emailVerifyPurposePassport</kbd>

它用于 [`send_email_code`](zh/methods.md#send_email_code) 和 [`verify_email`](zh/methods.md#verify_email) 方法

```php
use Tak\Liveproto\Enums\EmailPurpose;

$client->send_email_code(email : 'Tak@liveproto.dev',email_purpose : EmailPurpose::LOGINCHANGE);

$client->verify_email(code : 123456,email_purpose : EmailPurpose::LOGINCHANGE);
```

---

## ProtocolType

- 枚举值（Cases）
  - FULL <kbd>TcpFull</kbd>
  - ABRIDGED <kbd>TcpAbridged</kbd>
  - INTERMEDIATE <kbd>TcpIntermediate</kbd>
  - PADDEDINTERMEDIATE <kbd>TcpPaddedIntermediate</kbd>
  - OBFUSCATED <kbd>TcpObfuscated</kbd>
  - HTTP <kbd>Http</kbd>

它用于 [`settings`](zh/configuration.md#protocol)

```php
use Tak\Liveproto\Enums\ProtocolType;

$settings->setProtocol(ProtocolType::ABRIDGED);
```

| 枚举值 | 说明 |
|------------|------------|
| `FULL` | 默认协议，每个数据包都带有长度、序列号和校验和 |
| `ABRIDGED` | 最轻量的协议，每个数据包只增加 `1` 或 `4` 个字节 |
| `INTERMEDIATE` | 每个数据包前有固定 `4` 字节的长度 |
| `PADDEDINTERMEDIATE` | 与 intermediate 相同，但在每个数据包末尾附加若干随机字节 |
| `OBFUSCATED` | 数据包会再加密一次，使连接看起来不像 MTProto，使用 `MTPROXY` 时始终采用该协议 |
| `HTTP` | 数据包以 HTTP 请求的形式发送，适用于只允许 HTTP 的环境 |

---

## FileType

- 枚举值（Cases）
  - THUMBNAIL <kbd>thumbnail</kbd>
  - PROFILE_PHOTO <kbd>profile_photo</kbd>
  - PHOTO <kbd>photo</kbd>
  - VOICE <kbd>voice</kbd>
  - VIDEO <kbd>video</kbd>
  - DOCUMENT <kbd>document</kbd>
  - ENCRYPTED <kbd>encrypted</kbd>
  - TEMP <kbd>temp</kbd>
  - STICKER <kbd>sticker</kbd>
  - AUDIO <kbd>audio</kbd>
  - ANIMATION <kbd>animation</kbd>
  - ENCRYPTED_THUMBNAIL <kbd>encrypted_thumbnail</kbd>
  - WALLPAPER <kbd>wallpaper</kbd>
  - VIDEO_NOTE <kbd>video_note</kbd>
  - SECURE_DECRYPTED <kbd>secure_decrypted</kbd>
  - SECURE_ENCRYPTED <kbd>secure_encrypted</kbd>
  - BACKGROUND <kbd>background</kbd>
  - DOCUMENT_AS_FILE <kbd>document_as_file</kbd>
  - RINGTONE <kbd>ringtone</kbd>
  - CALL_LOG <kbd>call_log</kbd>
  - PHOTO_STORY <kbd>photo_story</kbd>
  - VIDEO_STORY <kbd>video_story</kbd>
  - SELF_DESTRUCTING_PHOTO <kbd>self_destructing_photo</kbd>
  - SELF_DESTRUCTING_VIDEO <kbd>self_destructing_video</kbd>
  - SELF_DESTRUCTING_VIDEONOTE <kbd>self_destructing_videonote</kbd>
  - SELF_DESTRUCTING_VOICENOTE <kbd>self_destructing_voicenote</kbd>
  - SIZE <kbd>size</kbd>

从 bot api 的 file id 获取文件信息时会看到它，你也可以把它传给 [`get_input_media_uploaded`](zh/methods.md#get_input_media_uploaded)，以指定文件的发送方式

```php
$info = $client->from_file_id(file_id : 'AgACAgEAAxkBAAL8XWdvz06uHzhKi17HUUnqAAFfFYuaewACN64xG2S5eUfdMz8mKD2olQEAAwIAA3MAAzYE');

var_dump($info->file_type); // enum(Tak\Liveproto\Enums\FileType::PROFILE_PHOTO)
```

---

## PeerType

- 枚举值（Cases）
  - SELF <kbd>self</kbd>
  - USER <kbd>user</kbd>
  - BOT <kbd>bot</kbd>
  - CHAT <kbd>chat</kbd>
  - GIGAGROUP <kbd>gigagroup</kbd>
  - MEGAGROUP <kbd>megagroup</kbd>
  - CHANNEL <kbd>channel</kbd>
  - UNKNOWN <kbd>unknown</kbd>

你可以用下面的方法获取 Peer 的类型，从而判断某个 @username 对应的是频道、群组还是其他

```php
$type = $client->get_peer_type('@LiveProto');

var_dump($type); // enum(Tak\Liveproto\Enums\PeerType::CHANNEL)

var_dump($type->getChatType()); // string(7) "channel"
```

> `getChatType` 方法把它们归类为 `private` ( SELF , USER , BOT ) , `group` ( CHAT ) , `supergroup` ( MEGAGROUP , GIGAGROUP ) , `channel` ( CHANNEL ) 和 `unknown`

---

## RekeyState

- 枚举值（Cases）
  - IDLE <kbd>0</kbd>
  - REQUESTED <kbd>1</kbd>
  - ACCEPTED <kbd>2</kbd>

它表示[私密聊天](zh/methods.md#start_secret_chat)密钥更新的状态，库会自行完成这一过程

```php
var_dump($client->get_secret(3416815559)['rekey']);
```

---

## TransferKind

- 枚举值（Cases）
  - FILE <kbd>file</kbd>
  - STREAM <kbd>stream</kbd>
  - CALLBACK <kbd>callback</kbd>
  - BROWSER <kbd>browser</kbd>

它告诉 [`download_media`](zh/methods.md#download_media) 如何处理文件

| 枚举值 | 结果 |
|------------|------------|
| `FILE` | 文件保存到 `destination` 路径并返回该路径，这是默认值 |
| `STREAM` | 不保存任何内容，返回一个逐段产出文件内容的生成器 |
| `BROWSER` | 文件发送到访问者的浏览器，并支持 `Range` 请求头，`destination` 为文件名 |
| `CALLBACK` | 用于上传，请阅读 [`upload_callback`](zh/methods.md#upload_callback) |

```php
use Tak\Liveproto\Enums\TransferKind;

$stickerSet = $client->inputStickerSetShortName(short_name : 'LiveProto');
$stickers = $client->messages->getStickerSet(stickerset : $stickerSet,hash : 0);
$document = $stickers->documents[array_rand($stickers->documents)];

$client->download_media(destination : 'filename.tgs',media : $document,transfer_kind : TransferKind::BROWSER);
```