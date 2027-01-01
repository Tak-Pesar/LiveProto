# Перечисления

Здесь описаны перечисления, которые используются в <mark>LiveProto</mark>

?> Примечание: пространство имён у всех них — `Tak\Liveproto\Enums\__X__`

---

## Authentication

- Варианты (Cases)
  - NEED_AUTHENTICATION <kbd>0</kbd>
  - NEED_CODE <kbd>1</kbd>
  - NEED_CODE_PAYMENT_REQUIRED <kbd>2</kbd>
  - NEED_EMAIL <kbd>3</kbd>
  - NEED_EMAIL_VERIFY <kbd>4</kbd>
  - NEED_PASSWORD <kbd>5</kbd>
  - NEED_SIGNUP <kbd>6</kbd>
  - LOGIN <kbd>7</kbd>

Следующим методом можно получить шаг, на котором сейчас находится сессия, и выполнить следующий шаг самостоятельно; значение каждого шага описано в разделе [Авторизация](ru/authorization.md#состояние-авторизации)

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

- Варианты (Cases)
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

Используется в [фильтре Command](ru/handlers.md#атрибуты-фильтров-обновлений), относящемся к [обработчикам обновлений](ru/handlers.md); обратите внимание на пример ниже

```php
use Tak\Liveproto\Enums\CommandType;

#[Filter(new NewMessage(new Command(hi : CommandType::AT,hello : CommandType::DOT)))]
function newUpdate(Incoming & IsPrivate $update) : void {
	$update->reply('Hi ! Are you okay ? 😕');
}
```

> Принимаются только сообщения вида `@hi` и `.hello`

---

## EmailPurpose

- Варианты (Cases)
  - LOGINSETUP <kbd>emailVerifyPurposeLoginSetup</kbd>
  - LOGINCHANGE <kbd>emailVerifyPurposeLoginChange</kbd>
  - PASSPORT <kbd>emailVerifyPurposePassport</kbd>

Используется в методах [`send_email_code`](ru/methods.md#send_email_code) и [`verify_email`](ru/methods.md#verify_email)

```php
use Tak\Liveproto\Enums\EmailPurpose;

$client->send_email_code(email : 'Tak@liveproto.dev',email_purpose : EmailPurpose::LOGINCHANGE);

$client->verify_email(code : 123456,email_purpose : EmailPurpose::LOGINCHANGE);
```

---

## ProtocolType

- Варианты (Cases)
  - FULL <kbd>TcpFull</kbd>
  - ABRIDGED <kbd>TcpAbridged</kbd>
  - INTERMEDIATE <kbd>TcpIntermediate</kbd>
  - PADDEDINTERMEDIATE <kbd>TcpPaddedIntermediate</kbd>
  - OBFUSCATED <kbd>TcpObfuscated</kbd>
  - HTTP <kbd>Http</kbd>

Используется в [`settings`](ru/configuration.md#protocol)

```php
use Tak\Liveproto\Enums\ProtocolType;

$settings->setProtocol(ProtocolType::ABRIDGED);
```

| Вариант | Описание |
|------------|------------|
| `FULL` | Вариант по умолчанию, у каждого пакета есть длина, порядковый номер и контрольная сумма |
| `ABRIDGED` | Самый лёгкий, к каждому пакету добавляется только `1` или `4` байта |
| `INTERMEDIATE` | Фиксированная длина в `4` байта перед каждым пакетом |
| `PADDEDINTERMEDIATE` | То же, что intermediate, с несколькими случайными байтами в конце каждого пакета |
| `OBFUSCATED` | Пакеты шифруются ещё раз, поэтому соединение не похоже на MTProto; с `MTPROXY` всегда используется именно он |
| `HTTP` | Пакеты отправляются как HTTP-запросы, полезно там, где разрешён только HTTP |

---

## FileType

- Варианты (Cases)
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

Вы увидите его, получая сведения о файле из file id формата bot api, и передаёте его в [`get_input_media_uploaded`](ru/methods.md#get_input_media_uploaded), чтобы указать, как должен быть отправлен файл

```php
$info = $client->from_file_id(file_id : 'AgACAgEAAxkBAAL8XWdvz06uHzhKi17HUUnqAAFfFYuaewACN64xG2S5eUfdMz8mKD2olQEAAwIAA3MAAzYE');

var_dump($info->file_type); // enum(Tak\Liveproto\Enums\FileType::PROFILE_PHOTO)
```

---

## PeerType

- Варианты (Cases)
  - SELF <kbd>self</kbd>
  - USER <kbd>user</kbd>
  - BOT <kbd>bot</kbd>
  - CHAT <kbd>chat</kbd>
  - GIGAGROUP <kbd>gigagroup</kbd>
  - MEGAGROUP <kbd>megagroup</kbd>
  - CHANNEL <kbd>channel</kbd>
  - UNKNOWN <kbd>unknown</kbd>

Следующим методом можно получить тип peer и узнать, к чему относится данный @username: к каналу, группе и так далее

```php
$type = $client->get_peer_type('@LiveProto');

var_dump($type); // enum(Tak\Liveproto\Enums\PeerType::CHANNEL)

var_dump($type->getChatType()); // string(7) "channel"
```

> Метод `getChatType` группирует их как `private` (SELF, USER, BOT), `group` (CHAT), `supergroup` (MEGAGROUP, GIGAGROUP), `channel` (CHANNEL) и `unknown`

---

## RekeyState

- Варианты (Cases)
  - IDLE <kbd>0</kbd>
  - REQUESTED <kbd>1</kbd>
  - ACCEPTED <kbd>2</kbd>

Это состояние обновления ключа [секретного чата](ru/methods.md#start_secret_chat), библиотека выполняет его сама

```php
var_dump($client->get_secret(3416815559)['rekey']);
```

---

## TransferKind

- Варианты (Cases)
  - FILE <kbd>file</kbd>
  - STREAM <kbd>stream</kbd>
  - CALLBACK <kbd>callback</kbd>
  - BROWSER <kbd>browser</kbd>

Указывает методу [`download_media`](ru/methods.md#download_media), что делать с файлом

| Вариант | Что происходит |
|------------|------------|
| `FILE` | Файл сохраняется по пути `destination`, и возвращается этот путь; это вариант по умолчанию |
| `STREAM` | Ничего не сохраняется, возвращается генератор, который отдаёт файл по частям |
| `BROWSER` | Файл отправляется в браузер посетителя с поддержкой заголовка `Range`, `destination` — это имя файла |
| `CALLBACK` | Предназначен для отправки файлов, читайте [`upload_callback`](ru/methods.md#upload_callback) |

```php
use Tak\Liveproto\Enums\TransferKind;

$stickerSet = $client->inputStickerSetShortName(short_name : 'LiveProto');
$stickers = $client->messages->getStickerSet(stickerset : $stickerSet,hash : 0);
$document = $stickers->documents[array_rand($stickers->documents)];

$client->download_media(destination : 'filename.tgs',media : $document,transfer_kind : TransferKind::BROWSER);
```