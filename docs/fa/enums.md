# Enum ها

اینجا Enum هایی را معرفی می‌کنیم که در <mark>LiveProto</mark> استفاده می‌شوند

?> نکته، namespace همه‌ی آن‌ها `Tak\Liveproto\Enums\__X__` است

---

## Authentication

- مقدارها (Cases)
  - NEED_AUTHENTICATION <kbd>0</kbd>
  - NEED_CODE <kbd>1</kbd>
  - NEED_CODE_PAYMENT_REQUIRED <kbd>2</kbd>
  - NEED_EMAIL <kbd>3</kbd>
  - NEED_EMAIL_VERIFY <kbd>4</kbd>
  - NEED_PASSWORD <kbd>5</kbd>
  - NEED_SIGNUP <kbd>6</kbd>
  - LOGIN <kbd>7</kbd>

با متود زیر می‌توانید مرحله‌ای را که نشست شما الان در آن قرار دارد بگیرید و مرحله‌ی بعد را خودتان انجام دهید، معنی هر مرحله در صفحه‌ی [احراز هویت](fa/authorization.md#authorization-state) آمده است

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

- مقدارها (Cases)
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

این مورد در [فیلتر Command](fa/handlers.md#update-filter-attributes) مربوط به [هندلرهای آپدیت](fa/handlers.md) استفاده می‌شود، به مثال زیر توجه کنید

```php
use Tak\Liveproto\Enums\CommandType;

#[Filter(new NewMessage(new Command(hi : CommandType::AT,hello : CommandType::DOT)))]
function newUpdate(Incoming & IsPrivate $update) : void {
	$update->reply('Hi ! Are you okay ? 😕');
}
```

> فقط پیام‌هایی به شکل `@hi` و `.hello` را می‌پذیرد

---

## EmailPurpose

- مقدارها (Cases)
  - LOGINSETUP <kbd>emailVerifyPurposeLoginSetup</kbd>
  - LOGINCHANGE <kbd>emailVerifyPurposeLoginChange</kbd>
  - PASSPORT <kbd>emailVerifyPurposePassport</kbd>

برای متودهای [`send_email_code`](fa/methods.md#send_email_code) و [`verify_email`](fa/methods.md#verify_email) استفاده می‌شود

```php
use Tak\Liveproto\Enums\EmailPurpose;

$client->send_email_code(email : 'Tak@liveproto.dev',email_purpose : EmailPurpose::LOGINCHANGE);

$client->verify_email(code : 123456,email_purpose : EmailPurpose::LOGINCHANGE);
```

---

## ProtocolType

- مقدارها (Cases)
  - FULL <kbd>TcpFull</kbd>
  - ABRIDGED <kbd>TcpAbridged</kbd>
  - INTERMEDIATE <kbd>TcpIntermediate</kbd>
  - PADDEDINTERMEDIATE <kbd>TcpPaddedIntermediate</kbd>
  - OBFUSCATED <kbd>TcpObfuscated</kbd>
  - HTTP <kbd>Http</kbd>

در [`settings`](fa/configuration.md#protocol) استفاده می‌شود

```php
use Tak\Liveproto\Enums\ProtocolType;

$settings->setProtocol(ProtocolType::ABRIDGED);
```

| مقدار | توضیح |
|------------|------------|
| `FULL` | حالت پیش‌فرض، هر بسته طول، یک شماره‌ی ترتیب و یک checksum دارد |
| `ABRIDGED` | سبک‌ترین حالت، فقط `1` یا `4` بایت به هر بسته اضافه می‌شود |
| `INTERMEDIATE` | یک طول ثابت `4` بایتی قبل از هر بسته |
| `PADDEDINTERMEDIATE` | همان intermediate به همراه چند بایت تصادفی در انتهای هر بسته |
| `OBFUSCATED` | بسته‌ها یک بار دیگر رمزنگاری می‌شوند تا اتصال شبیه MTProto به نظر نرسد، با `MTPROXY` همیشه از همین حالت استفاده می‌شود |
| `HTTP` | بسته‌ها به شکل درخواست HTTP فرستاده می‌شوند، برای جایی که فقط HTTP مجاز است مفید است |

---

## FileType

- مقدارها (Cases)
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

آن را هنگام گرفتن اطلاعات فایل از file id مربوط به bot api می‌بینید، و آن را به [`get_input_media_uploaded`](fa/methods.md#get_input_media_uploaded) می‌دهید تا مشخص کنید فایل چطور باید فرستاده شود

```php
$info = $client->from_file_id(file_id : 'AgACAgEAAxkBAAL8XWdvz06uHzhKi17HUUnqAAFfFYuaewACN64xG2S5eUfdMz8mKD2olQEAAwIAA3MAAzYE');

var_dump($info->file_type); // enum(Tak\Liveproto\Enums\FileType::PROFILE_PHOTO)
```

---

## PeerType

- مقدارها (Cases)
  - SELF <kbd>self</kbd>
  - USER <kbd>user</kbd>
  - BOT <kbd>bot</kbd>
  - CHAT <kbd>chat</kbd>
  - GIGAGROUP <kbd>gigagroup</kbd>
  - MEGAGROUP <kbd>megagroup</kbd>
  - CHANNEL <kbd>channel</kbd>
  - UNKNOWN <kbd>unknown</kbd>

با متود زیر می‌توانید نوع Peer را بگیرید تا بفهمید این @username به چه چیزی مربوط است، کانال یا گروه یا ...

```php
$type = $client->get_peer_type('@LiveProto');

var_dump($type); // enum(Tak\Liveproto\Enums\PeerType::CHANNEL)

var_dump($type->getChatType()); // string(7) "channel"
```

> متود `getChatType` آن‌ها را به این شکل دسته‌بندی می‌کند: `private` (SELF, USER, BOT), `group` (CHAT), `supergroup` (MEGAGROUP, GIGAGROUP), `channel` (CHANNEL) و `unknown`

---

## RekeyState

- مقدارها (Cases)
  - IDLE <kbd>0</kbd>
  - REQUESTED <kbd>1</kbd>
  - ACCEPTED <kbd>2</kbd>

وضعیت تجدید کلید یک [گفتگوی محرمانه](fa/methods.md#start_secret_chat) است، کتابخانه این کار را خودش انجام می‌دهد

```php
var_dump($client->get_secret(3416815559)['rekey']);
```

---

## TransferKind

- مقدارها (Cases)
  - FILE <kbd>file</kbd>
  - STREAM <kbd>stream</kbd>
  - CALLBACK <kbd>callback</kbd>
  - BROWSER <kbd>browser</kbd>

به [`download_media`](fa/methods.md#download_media) می‌گوید با فایل چه کار کند

| مقدار | چه اتفاقی می‌افتد |
|------------|------------|
| `FILE` | فایل در مسیر `destination` ذخیره می‌شود و مسیر برگردانده می‌شود، حالت پیش‌فرض همین است |
| `STREAM` | چیزی ذخیره نمی‌شود، یک generator برگردانده می‌شود که فایل را تکه تکه به شما می‌دهد |
| `BROWSER` | فایل با پشتیبانی از هدر `Range` به مرورگر بازدیدکننده فرستاده می‌شود، `destination` نام فایل است |
| `CALLBACK` | مخصوص آپلودهاست، [`upload_callback`](fa/methods.md#upload_callback) را بخوانید |

```php
use Tak\Liveproto\Enums\TransferKind;

$stickerSet = $client->inputStickerSetShortName(short_name : 'LiveProto');
$stickers = $client->messages->getStickerSet(stickerset : $stickerSet,hash : 0);
$document = $stickers->documents[array_rand($stickers->documents)];

$client->download_media(destination : 'filename.tgs',media : $document,transfer_kind : TransferKind::BROWSER);
```