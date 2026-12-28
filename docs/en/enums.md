# Enumerations

Here we want to introduce the Enumerations that are used in <mark>LiveProto</mark>

?> Note, The namespace of all of them is `Tak\Liveproto\Enums\__X__`

---

## Authentication

- Cases
  - NEED_AUTHENTICATION <kbd>0</kbd>
  - NEED_CODE <kbd>1</kbd>
  - NEED_CODE_PAYMENT_REQUIRED <kbd>2</kbd>
  - NEED_EMAIL <kbd>3</kbd>
  - NEED_EMAIL_VERIFY <kbd>4</kbd>
  - NEED_PASSWORD <kbd>5</kbd>
  - NEED_SIGNUP <kbd>6</kbd>
  - LOGIN <kbd>7</kbd>

You can take the step in which your session is now using the following method and do the next step yourself , the meaning of each step is in [Authorization](en/authorization.md#authorization-state)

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

- Cases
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

This is used in the [Command Filter](en/handlers.md#update-filter-attributes) related to [update handlers](en/handlers.md), and pay attention to the example below

```php
use Tak\Liveproto\Enums\CommandType;

#[Filter(new NewMessage(new Command(hi : CommandType::AT,hello : CommandType::DOT)))]
function newUpdate(Incoming & IsPrivate $update) : void {
	$update->reply('Hi ! Are you okay ? 😕');
}
```

> It accepts messages in the form of `@hi` and `.hello` only

---

## EmailPurpose

- Cases
  - LOGINSETUP <kbd>emailVerifyPurposeLoginSetup</kbd>
  - LOGINCHANGE <kbd>emailVerifyPurposeLoginChange</kbd>
  - PASSPORT <kbd>emailVerifyPurposePassport</kbd>

It is used for [`send_email_code`](en/methods.md#send_email_code) and [`verify_email`](en/methods.md#verify_email) methods

```php
use Tak\Liveproto\Enums\EmailPurpose;

$client->send_email_code(email : 'Tak@liveproto.dev',email_purpose : EmailPurpose::LOGINCHANGE);

$client->verify_email(code : 123456,email_purpose : EmailPurpose::LOGINCHANGE);
```

---

## ProtocolType

- Cases
  - FULL <kbd>TcpFull</kbd>
  - ABRIDGED <kbd>TcpAbridged</kbd>
  - INTERMEDIATE <kbd>TcpIntermediate</kbd>
  - PADDEDINTERMEDIATE <kbd>TcpPaddedIntermediate</kbd>
  - OBFUSCATED <kbd>TcpObfuscated</kbd>
  - HTTP <kbd>Http</kbd>

It is used in [`settings`](en/configuration.md#protocol)

```php
use Tak\Liveproto\Enums\ProtocolType;

$settings->setProtocol(ProtocolType::ABRIDGED);
```

| Case | Description |
|------------|------------|
| `FULL` | The default one , every packet has its length , a sequence number and a checksum |
| `ABRIDGED` | The lightest one , only `1` or `4` bytes are added to every packet |
| `INTERMEDIATE` | A fixed `4` bytes length before every packet |
| `PADDEDINTERMEDIATE` | The same as intermediate with some random bytes at the end of every packet |
| `OBFUSCATED` | The packets are encrypted once more , so the connection does not look like MTProto , it is always used with an `MTPROXY` |
| `HTTP` | The packets are sent as HTTP requests , useful where only HTTP is allowed |

---

## FileType

- Cases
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

You will see it when getting the file info from file id bot api , and you give it to [`get_input_media_uploaded`](en/methods.md#get_input_media_uploaded) to say how a file must be sent

```php
$info = $client->from_file_id(file_id : 'AgACAgEAAxkBAAL8XWdvz06uHzhKi17HUUnqAAFfFYuaewACN64xG2S5eUfdMz8mKD2olQEAAwIAA3MAAzYE');

var_dump($info->file_type); // enum(Tak\Liveproto\Enums\FileType::PROFILE_PHOTO)
```

---

## PeerType

- Cases
  - SELF <kbd>self</kbd>
  - USER <kbd>user</kbd>
  - BOT <kbd>bot</kbd>
  - CHAT <kbd>chat</kbd>
  - GIGAGROUP <kbd>gigagroup</kbd>
  - MEGAGROUP <kbd>megagroup</kbd>
  - CHANNEL <kbd>channel</kbd>
  - UNKNOWN <kbd>unknown</kbd>

You can use the following method to get the peer type to find out what this @username is related to, channel or group , ...

```php
$type = $client->get_peer_type('@LiveProto');

var_dump($type); // enum(Tak\Liveproto\Enums\PeerType::CHANNEL)

var_dump($type->getChatType()); // string(7) "channel"
```

> The `getChatType` method groups them as `private` ( SELF , USER , BOT ) , `group` ( CHAT ) , `supergroup` ( MEGAGROUP , GIGAGROUP ) , `channel` ( CHANNEL ) and `unknown`

---

## RekeyState

- Cases
  - IDLE <kbd>0</kbd>
  - REQUESTED <kbd>1</kbd>
  - ACCEPTED <kbd>2</kbd>

It is the state of renewing the key of a [secret chat](en/methods.md#start_secret_chat) , the library does it by itself

```php
var_dump($client->get_secret(3416815559)['rekey']);
```

---

## TransferKind

- Cases
  - FILE <kbd>file</kbd>
  - STREAM <kbd>stream</kbd>
  - CALLBACK <kbd>callback</kbd>
  - BROWSER <kbd>browser</kbd>

It tells [`download_media`](en/methods.md#download_media) what to do with the file

| Case | What happens |
|------------|------------|
| `FILE` | The file is saved in the `destination` path and the path is returned , it is the default one |
| `STREAM` | Nothing is saved , a generator is returned that gives you the file part by part |
| `BROWSER` | The file is sent to the browser of the visitor with the support of the `Range` header , the `destination` is the name of the file |
| `CALLBACK` | It is for the uploads , read [`upload_callback`](en/methods.md#upload_callback) |

```php
use Tak\Liveproto\Enums\TransferKind;

$stickerSet = $client->inputStickerSetShortName(short_name : 'LiveProto');
$stickers = $client->messages->getStickerSet(stickerset : $stickerSet,hash : 0);
$document = $stickers->documents[array_rand($stickers->documents)];

$client->download_media(destination : 'filename.tgs',media : $document,transfer_kind : TransferKind::BROWSER);
```