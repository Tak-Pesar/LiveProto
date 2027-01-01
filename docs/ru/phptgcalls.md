# PhpTgCalls

> <mark>PhpTgCalls</mark> это плагин, который добавляет в <mark>LiveProto</mark> голосовые чаты, прямые трансляции и личные звонки Telegram, это PHP-библиотека поверх нативного расширения, написанного на Rust и оборачивающего [NTgCalls](https://github.com/pytgcalls/ntgcalls)

---

## Как это работает :id=how-it-works

У звонка Telegram две стороны: сигналинг, который идёт через MTProto, и медиа, которое идёт через WebRTC, каждая библиотека отвечает за одну из них

| LiveProto | PhpTgCalls |
|------------|------------|
| MTProto-соединение и авторизация | WebRTC-соединение и медиа |
| `phone.joinGroupCall` , `phone.requestCall` , `phone.acceptCall` ... | `create` , `connect` , `connect_peer` |
| `messages.getDhConfig` | `init_exchange` , `exchange_keys` |
| `phone.sendSignalingData` и `updatePhoneCallSignalingData` | `send_signaling_data` и событие `Signaling` |
| `upload.getFile` для частей прямой трансляции | `send_broadcast_part` |

Сам плагин состоит из трёх слоёв

- `Tak\Tgcalls\Driver`, PHP-класс, с которым вы работаете, он знает ваш клиент LiveProto
- Расширение `phptgcalls`, мост на Rust, который добавляет в PHP `TgcallsClient`, `TgcallsEvents` и классы `TgCalls\...`
- `NTgCalls`, ядро на C++, которое кодирует и отправляет аудио и видео

```mermaid
sequenceDiagram
    participant T as Telegram
    participant L as LiveProto
    participant D as Driver
    participant N as NTgCalls

    L->>D: new Driver(client , chat_id)
    D->>N: create()
    N-->>D: params
    L->>T: phone.joinGroupCall(params)
    T-->>L: updateGroupCallConnection
    L->>D: connect(params)
    D->>N: WebRTC connection
    N-->>D: Events on a file descriptor
    D-->>L: Listeners run on the event loop
```

?> События нативной стороны приходят через файловый дескриптор, за которым следит цикл событий [Asyncio](https://github.com/TakNone/Asyncio), поэтому звонок никогда не блокирует ваш клиент и в одном процессе может идти много звонков одновременно

---

## Требования :id=requirements

- `Linux` (`x86_64` или `arm64`) или `macOS` (`arm64` или `x86_64`)
- PHP `8.4` или новее вместе с файлами разработки, команда `php-config` должна работать
- `Composer` v2
- `Rust` `1.96.0` или новее и `Clang`, установщик ставит их, если их нет
- Доступ к `github.com` во время сборки, готовая библиотека `NTgCalls` скачивается из её релизов
- `ffmpeg`, только если вы хотите транслировать что-то, что не является raw-аудио или raw-видео

!> Мост отправляет события через пару Unix-сокетов, поэтому на нативной Windows он не собирается, используйте там `WSL` или `Docker`

---

## Установка :id=installation

### Composer

> Установите библиотеку в свой проект

```bash
composer require taknone/phptgcalls
```

> Затем соберите и включите нативное расширение

```bash
cd vendor/taknone/phptgcalls/ext

sudo bash install.sh
```

!> Composer запускает install-скрипты пакета только тогда, когда он является корневым пакетом (root package), поэтому после `composer require` расширение само не собирается и второй шаг обязателен

Установщик сам выполняет эти шаги

- Устанавливает `Clang` и `LLVM` через `apt-get`, `pacman`, `dnf` или `Homebrew`, если `clang` не найден
- Устанавливает `Rust` через `rustup`, если `cargo` не найден, иначе обновляет тулчейн
- Собирает расширение в режиме release, во время сборки `NTgCalls` `v3.0.7` скачивается в `ext/ntgcalls`
- Копирует `phptgcalls.so` и `libntgcalls.so` в директорию расширений PHP (`.dylib` в macOS)
- Добавляет `extension=phptgcalls.so` в загруженный `php.ini`, если у PHP нет `php.ini`, создаёт его
- Выводит версию расширения, чтобы показать, что оно загружено

?> Примечание: `libntgcalls.so` ищется рядом с `phptgcalls.so`, если перемещаете один из них, переместите и другой

!> PHP-библиотека и нативное расширение выпускаются вместе, запускайте установщик заново при каждом обновлении пакета, иначе `Driver` выбросит `The phptgcalls extension is outdated , rebuild it with the installer`

### Другая версия NTgCalls :id=another-version-of-ntgcalls

> Задайте `NTGCALLS_VERSION`, чтобы собрать с другим релизом

```bash
rm -rf ntgcalls

sudo NTGCALLS_VERSION=v3.0.7 bash install.sh
```

?> Примечание: библиотека скачивается только тогда, когда её нет в папке `ext/ntgcalls`, поэтому папка сначала удаляется

### Из исходников :id=from-source

> Клонируйте репозиторий и установите зависимости, здесь пакет является корневым, поэтому Composer запускает установщик после установки

```bash
git clone https://github.com/TakNone/phptgcalls.git
cd phptgcalls

composer install
```

### Только расширение :id=extension-only

> Когда вам нужно только нативное расширение

```bash
git clone https://github.com/TakNone/phptgcalls.git
cd phptgcalls/ext

sudo bash install.sh
```

### Проверка :id=checking

```bash
php -m | grep phptgcalls

php --ri phptgcalls

php -r "print('Version : '.PHP_TGCALLS_VERSION.PHP_EOL);"
```

> Или изнутри вашего скрипта

```php
var_dump(extension_loaded('phptgcalls'));

var_dump(tgcalls_get_version());

var_dump(tgcalls_ping());
```

```text
bool(true)
string(5) "3.0.7"
string(4) "pong"
```

---

## Быстрый старт :id=quick-start

```php
<?php

require_once 'vendor/autoload.php';

use Tak\Liveproto\Utils\Settings;

use Tak\Liveproto\Network\Client;

use Tak\Tgcalls\Driver;

use Tak\Asyncio\Loop;

Loop::queue(static function() : void {
	try {
		$settings = new Settings();
		$settings->setApiId(5368212);
		$settings->setApiHash('87fb8a7a6dc103f87e2e27a30868ce86');
		$client = new Client('phptgcalls','sqlite',$settings);
		$client->start(false);

		$tgcalls = new Driver(client : $client,chat_id : -100123456789);
		$params_json = $tgcalls->create();

		/* Both MTProto and TgCalls clients are ready to use */
	} finally {
		$client->stop();
	}
});

Loop::run();
```

<details open>
<summary style="color : lightskyblue">new Driver(Client $client,int $chat_id,? array $enabledEvents = null)</summary>

#### Client

- Тип: `Tak\Liveproto\Network\Client` <kbd style="color : red">обязательный</kbd>

Ваш клиент LiveProto, он должен быть подключён до создания `Driver`, иначе выбрасывается `Client is not connected`

#### ChatId

- Тип: `Int` <kbd style="color : red">обязательный</kbd>

Идентификатор группы или канала для группового звонка, идентификатор пользователя для личного звонка, у каждого чата свой `Driver`

#### EnabledEvents

- Тип: `Array | Null` <kbd>необязательный</kbd>
- По умолчанию: `Null`

Список [событий](ru/phptgcalls.md#Events), о которых должна сообщать нативная сторона, при `Null` включены все

?> Примечание: включайте только те события, которые вы слушаете, событие `Frame` в загруженном звонке обходится дорого

</details>

!> `Driver` удерживает цикл событий активным, пока слушает свои события, всегда вызывайте `close()`, когда звонок окончен

---

## Групповые звонки :id=group-calls

Вход в голосовой чат всегда состоит из этих шагов

- `create()` формирует WebRTC-параметры вашей стороны в виде JSON-строки
- `set_stream()` сообщает, что вы собираетесь отправлять
- `phone.joinGroupCall` отправляет ваши параметры в Telegram и возвращает параметры сервера в `updateGroupCallConnection`
- `connect()` передаёт их нативной стороне, и трансляция начинается

```php
use Tak\Liveproto\Filters\Filter;
use Tak\Liveproto\Filters\Filter\Command;

use Tak\Liveproto\Filters\Events\NewMessage;

use Tak\Liveproto\Filters\Interfaces\Incoming;
use Tak\Liveproto\Filters\Interfaces\IsSuperGroup;

use Tak\Tgcalls\Driver;

$calls = array();

#[Filter(new NewMessage(new Command('join')))]
function joinCall(Incoming & IsSuperGroup $update) : void {
	global $calls;
	$client = $update->getClient();
	$call = $client->get_full_peer($update->message->peer_id)->call;
	if(is_null($call) === false){
		$chat_id = $update->getPeerId();
		$tgcalls = new Driver(client : $client,chat_id : $chat_id);
		$params_json = $tgcalls->create();
		$audio = new TgCalls\AudioDescription(
			media_source : TgCalls\MediaSource::FILE,
			input : realpath('./audio.wav'),
			sample_rate : 96000,
			channel_count : 2,
			keep_open : true
		);
		$tgcalls->set_stream(microphone : $audio);
		$result = $client->phone->joinGroupCall(call : $call,join_as : $client->get_input_peer('me'),params : $client->dataJSON(data : $params_json));
		foreach($result->updates as $connection){
			if($connection->getClass() === 'updateGroupCallConnection'){
				$tgcalls->connect(params_json : $connection->params->data);
				$calls[$chat_id] = $tgcalls;
				$update->reply(message : '✅ We are successfully broadcasting audio in the group call');
				return;
			}
		}
		$tgcalls->stop();
		$tgcalls->close();
		$update->reply(message : '❌ The process failed !');
	} else {
		$update->reply(message : '⚠️ No calls have been made in this group...');
	}
}
```

!> `create()` нужно вызывать до `set_stream()` и только один раз для каждого `Driver`, другой порядок завершается ошибкой `Connection with chat id "..." not found`

### Смена потока :id=changing-the-stream

Пока вы в звонке, `set_stream()` можно вызвать снова в любой момент, новые источники заменяют старые

```php
$video = new TgCalls\VideoDescription(
	media_source : TgCalls\MediaSource::SHELL,
	input : 'ffmpeg -i http://docs.evostream.com/sample_content/assets/sintel1m720p.mp4 -f rawvideo -r 30 -pix_fmt yuv420p -vf scale=1280:720 pipe:1',
	width : 1280,
	height : 720,
	fps : 30,
	keep_open : true
);
$audio = new TgCalls\AudioDescription(
	media_source : TgCalls\MediaSource::SHELL,
	input : 'ffmpeg -i http://docs.evostream.com/sample_content/assets/sintel1m720p.mp4 -f s16le -ac 2 -ar 96k pipe:1',
	sample_rate : 96000,
	channel_count : 2,
	keep_open : true
);
$tgcalls->set_stream(microphone : $audio,camera : $video);
```

### Управление потоком :id=controlling-the-stream

```php
$tgcalls->pause();
$tgcalls->resume();

$tgcalls->mute();
$tgcalls->unmute();

$state = $tgcalls->state();

var_dump($state->muted,$state->video_paused,$state->video_stopped,$state->presentation_paused,$state->presentation_stopped);

var_dump($tgcalls->time(TgCalls\StreamMode::CAPTURE));

var_dump($tgcalls->cpu());
```

- `pause`, `resume`, `mute` и `unmute` возвращают `true`, когда состояние действительно изменилось
- `time` это количество секунд потока, которые уже воспроизведены
- О каждом изменении вашего состояния сообщает также событие `Upgrade`, именно здесь нужно сообщать о нём остальным участникам

```php
use Tak\Tgcalls\Event;

$tgcalls->on(Event::Upgrade,function(object $event) use($client,$call) : void {
	$client->phone->editGroupCallParticipant(
		call : $call,
		participant : $client->get_input_peer('me'),
		muted : $event->muted,
		video_stopped : $event->video_stopped,
		video_paused : $event->video_paused,
		presentation_paused : $event->presentation_paused
	);
});
```

### Выход :id=leaving

```php
unset($calls[$chat_id]);

$tgcalls->stop();
$tgcalls->close();

$call = $client->get_full_peer($update->message->peer_id)->call;

if(is_null($call) === false){
	$client->phone->leaveGroupCall(call : $call,source : 0);
}
```

- `stop()` завершает WebRTC-соединение звонка
- `close()` прекращает прослушивание событий и удаляет ваши слушатели, после него `Driver` больше нельзя использовать
- `phone.leaveGroupCall` убирает вас из списка участников

### Демонстрация экрана :id=screen-sharing

Presentation (демонстрация) это второе соединение рядом с основным, поэтому она запускается после `connect()`

```php
$screen = new TgCalls\VideoDescription(
	media_source : TgCalls\MediaSource::SHELL,
	input : 'ffmpeg -i slides.mp4 -f rawvideo -r 30 -pix_fmt yuv420p -vf scale=1280:720 pipe:1',
	width : 1280,
	height : 720,
	fps : 30
);
$tgcalls->set_stream(microphone : $audio,screen : $screen);
$params_json = $tgcalls->init_presentation();
$result = $client->phone->joinGroupCallPresentation(call : $call,params : $client->dataJSON(data : $params_json));
foreach($result->updates as $connection){
	if($connection->getClass() === 'updateGroupCallConnection' and $connection->presentation){
		$tgcalls->connect(params_json : $connection->params->data,presentation : true);
	}
}
```

> А чтобы остановить её

```php
$tgcalls->stop(presentation : true);

$client->phone->leaveGroupCallPresentation(call : $call);
```

!> `init_presentation()` до основного соединения завершается ошибкой `Presentation connection requires RTC connection`

### Прямые трансляции :id=live-streams

К прямой трансляции (RTMP) подключаются теми же шагами, разница начинается после `connect()`: WebRTC-соединения нет, и NTgCalls запрашивает поток часть за частью, части скачиваются через MTProto

Всё это делает обработчик обновлений `Driver`, ему нужно только знать звонок, поэтому создайте его до входа

```php
$tgcalls = new Driver(client : $client,chat_id : $chat_id);
$handler = $tgcalls->createUpdateHandler();
$handler->calls[$chat_id] = $call;
$params_json = $tgcalls->create();
```

- На событие `BroadcastTimestamp` отвечают с помощью `phone.getGroupCallStreamChannels` и `send_broadcast_timestamp`
- На событие `BroadcastPart` отвечают с помощью `upload.getFile` и `send_broadcast_part`
- `connection_mode()` сообщает, в каком виде звонка вы находитесь: `RTC`, `STREAM` или `RTMP`

---

## Источники медиа :id=media-sources

То, что вы отправляете, описывается через `TgCalls\AudioDescription` и `TgCalls\VideoDescription` и передаётся в `set_stream()`

- `set_stream` => <kbd>bool</kbd> : Задаёт источники звонка

  - <kbd>StreamMode $stream_mode = StreamMode::CAPTURE</kbd> , `CAPTURE` для того, что вы отправляете, и `PLAYBACK` для того, что вы получаете
  - <kbd>? AudioDescription $microphone = null</kbd> , аудио звонка
  - <kbd>? AudioDescription $speaker = null</kbd> , аудио presentation
  - <kbd>? VideoDescription $camera = null</kbd> , видео звонка
  - <kbd>? VideoDescription $screen = null</kbd> , видео presentation

- `TgCalls\AudioDescription`: Описывает источник аудио

  - <kbd>MediaSource $media_source</kbd> , откуда берётся аудио
  - <kbd>string $input</kbd> , путь, команда или устройство, в зависимости от источника
  - <kbd>int $sample_rate</kbd> , частота дискретизации входа, например `48000` или `96000`
  - <kbd>int $channel_count</kbd> , `1` для моно и `2` для стерео
  - <kbd>bool $keep_open = false</kbd> , оставлять ли источник открытым, когда он дошёл до конца

- `TgCalls\VideoDescription`: Описывает источник видео

  - <kbd>MediaSource $media_source</kbd> , откуда берётся видео
  - <kbd>string $input</kbd> , путь, команда или устройство, в зависимости от источника
  - <kbd>int $width</kbd> , ширина кадров
  - <kbd>int $height</kbd> , высота кадров
  - <kbd>int $fps</kbd> , количество кадров в секунду
  - <kbd>bool $keep_open = false</kbd> , оставлять ли источник открытым, когда он дошёл до конца

| `TgCalls\MediaSource` | `input` | Примечания |
|------------|------------|------------|
| `FILE` | Путь к файлу | Raw-данные, `PCM 16 bit little endian` для аудио и кадры `yuv420p` для видео |
| `SHELL` | Команда | Команда должна писать такие же raw-данные в свой вывод, это способ использовать `ffmpeg` |
| `DEVICE` | `metadata` устройства | Микрофон, динамик или камера из `tgcalls_get_media_devices()` |
| `DESKTOP` | `metadata` экрана | Экран из `tgcalls_get_media_devices()` |
| `EXTERNAL` | Пустая строка | Вы сами передаёте кадры через `send_external_frame()` или получаете их через событие `Frame` |
| `FFMPEG` | - | Пока не поддерживается NTgCalls, завершается ошибкой `FFmpeg encoder is not yet supported`, используйте `SHELL` |

?> `sample_rate`, `channel_count`, `width`, `height` и `fps` описывают raw-данные, которые даёт вход, это должны быть те же числа, что вы передаёте в `ffmpeg`

> Преобразование любого файла в raw-форматы

```bash
ffmpeg -i input.mp3 -f s16le -ac 2 -ar 48000 audio.raw

ffmpeg -i input.mp4 -f rawvideo -r 30 -pix_fmt yuv420p -vf scale=1280:720 video.raw
```

!> На сервере без звуковой системы `tgcalls_get_media_devices()` выбрасывает `Cannot connect to pulseaudio`, источникам `FILE`, `SHELL` и `EXTERNAL` устройства не нужны

### Отправка кадров вручную :id=sending-frames-yourself

```php
$audio = new TgCalls\AudioDescription(
	media_source : TgCalls\MediaSource::EXTERNAL,
	input : strval(null),
	sample_rate : 48000,
	channel_count : 2
);
$tgcalls->set_stream(microphone : $audio);

$frame = str_repeat(chr(0),1920);

$tgcalls->send_external_frame(TgCalls\StreamDevice::MICROPHONE,$frame,new TgCalls\FrameData(absolute_capture_timestamp_ms : 0,width : 0,height : 0,rotation : 0));
```

> Один кадр аудио это `10` миллисекунд, при `48000` Гц, `2` каналах и `2` байтах на сэмпл это `1920` байт

### Получение кадров :id=receiving-frames

```php
use Tak\Tgcalls\Event;

$tgcalls = new Driver(client : $client,chat_id : $chat_id,enabledEvents : array(Event::Frame,Event::Connection));

$tgcalls->on(Event::Frame,function(object $event) : void {
	file_put_contents('received.raw',$event->frame_data,FILE_APPEND);
});

$audio = new TgCalls\AudioDescription(
	media_source : TgCalls\MediaSource::EXTERNAL,
	input : strval(null),
	sample_rate : 48000,
	channel_count : 2
);
$tgcalls->set_stream(stream_mode : TgCalls\StreamMode::PLAYBACK,microphone : $audio);
```

---

## Личные звонки :id=private-calls

Личному звонку нужен обмен ключами и передача сигнальных данных между двумя сторонами, `createUpdateHandler()` добавляет вашему клиенту обработчик обновлений, который делает и то и другое

!> Для личного звонка `chat_id` у `Driver` это идентификатор пользователя, а `create()` вызывается с `p2p : true`

### Звонок пользователю :id=calling-a-user

```php
use Tak\Liveproto\Filters\Filter;
use Tak\Liveproto\Filters\Filter\Command;

use Tak\Liveproto\Filters\Events\NewMessage;

use Tak\Liveproto\Filters\Interfaces\Incoming;
use Tak\Liveproto\Filters\Interfaces\IsPrivate;

use Tak\Tgcalls\Driver;

$calls = array();

#[Filter(new NewMessage(new Command('call')))]
function requestCall(Incoming & IsPrivate $update) : void {
	global $calls;
	$client = $update->getClient();
	$chat_id = $update->getPeerId();
	if(isset($calls[$chat_id]) === false){
		$tgcalls = new Driver(client : $client,chat_id : $chat_id);
		$tgcalls->create(p2p : true);
		$audio = new TgCalls\AudioDescription(
			media_source : TgCalls\MediaSource::FILE,
			input : realpath('./audio.wav'),
			sample_rate : 96000,
			channel_count : 2,
			keep_open : true
		);
		$tgcalls->set_stream(microphone : $audio);
		$handler = $tgcalls->createUpdateHandler();
		$g_a_hash = $tgcalls->init_exchange();
		$protocol = $tgcalls->get_protocol();
		try {
			$client->account->updateStatus(offline : false);
			$request = $client->phone->requestCall(user_id : $client->get_input_user($chat_id),random_id : random_int(0,0x7fffffff),g_a_hash : $g_a_hash,protocol : $protocol);
			$calls[$chat_id] = $request->phone_call->id;
			$update->reply(message : '✅ Calling you...');
		} catch(Throwable){
			$handler->stop();
			$update->reply(message : '❌ The process failed !');
		}
	} else {
		$update->reply(message : '⚠️ A call has already been made to you');
	}
}
```

### Ответ на звонок :id=answering-a-call

```php
use Tak\Liveproto\Filters\Filter;
use Tak\Liveproto\Filters\Filter\Update;

use Tak\Tgcalls\Driver;

#[Filter(new Update('updatePhoneCall'))]
function phoneCalls(object $update) : void {
	global $calls;
	$client = $update->getClient();
	$client->account->updateStatus(offline : false);
	switch($update->phone_call->getClass()){
		case 'phoneCallRequested':
			$chat_id = $update->phone_call->admin_id;
			if(isset($calls[$chat_id]) === false){
				$tgcalls = new Driver(client : $client,chat_id : $chat_id);
				$tgcalls->create(p2p : true);
				$audio = new TgCalls\AudioDescription(
					media_source : TgCalls\MediaSource::FILE,
					input : realpath('./audio.wav'),
					sample_rate : 96000,
					channel_count : 2,
					keep_open : true
				);
				$tgcalls->set_stream(microphone : $audio);
				$handler = $tgcalls->createUpdateHandler();
				$handler->handlePhoneCall($update);
				$calls[$chat_id] = $update->phone_call->id;
			}
			break;
		case 'phoneCallDiscarded':
			foreach($calls as $chat_id => $call_id){
				if($call_id === $update->phone_call->id){
					unset($calls[$chat_id]);
				}
			}
			break;
	}
}
```

?> Примечание: обработчик создаётся после того, как пришло обновление `phoneCallRequested`, поэтому это первое обновление передаётся ему вручную через `handlePhoneCall()`, следующие доходят до него сами

### Что делает обработчик :id=what-the-handler-does

| Обновление или событие | Что выполняется |
|------------|------------|
| `phoneCallRequested` | `init_exchange()` с `g_a_hash` звонящего, затем `phone.acceptCall` |
| `phoneCallAccepted` | `exchange_keys()`, затем `phone.confirmCall` и `connect_peer()` с серверами звонка |
| `phoneCall` | `exchange_keys()` с fingerprint, затем `connect_peer()` с серверами звонка |
| `updatePhoneCallSignalingData` | `send_signaling_data()` |
| Событие `Signaling` | `phone.sendSignalingData` |
| `phoneCallDiscarded` | `stop()` и `close()` у `Driver`, обработчики удаляются |
| Событие `Connection` с `FAILED` или `CLOSED` | То же, что и при сброшенном звонке |

- `$handler->calls` это массив `inputPhoneCall` для каждого идентификатора пользователя
- `$handler->stop()` завершает звонок на вашей стороне и освобождает `Driver`
- Обработчик смотрит только на обновления того пользователя, для которого был создан его `Driver`

> Чтобы положить трубку самому

```php
$client->phone->discardCall(peer : $handler->calls[$chat_id],duration : 0,reason : $client->phoneCallDiscardReasonHangup(),connection_id : 0);

$handler->stop();
```

### Эмодзи ключа :id=emojis-of-the-key

```php
use Tak\Tgcalls\Event;

$tgcalls->on(Event::Emojis,function(object $event) : void {
	var_dump($event->emojis);
});

var_dump($tgcalls->emojis_fingerprint());
```

> Обе стороны личного звонка видят одинаковые эмодзи, когда обмен ключами завершён, в звонке другого вида `emojis_fingerprint()` завершается ошибкой `Invalid call type`

---

## События :id=events

```php
use Tak\Tgcalls\Driver;

use Tak\Tgcalls\Event;

$tgcalls = new Driver(client : $client,chat_id : $chat_id,enabledEvents : array(Event::Connection,Event::Stream));

$tgcalls->on(Event::Connection,function(object $event) : void {
	var_dump($event->state);
});

$tgcalls->on(Event::Stream,function(object $event) use($tgcalls) : void {
	$tgcalls->stop();
	$tgcalls->close();
});
```

- У события может быть много слушателей, каждый выполняется в собственной корутине, поэтому медленный слушатель не задерживает остальных
- Исключение внутри слушателя записывается в лог ошибок и не останавливает звонок
- О событии, которого нет в `enabledEvents`, никогда не сообщается, его слушатели никогда не вызываются
- У каждого объекта события есть `chat_id` его звонка

| `Tak\Tgcalls\Event` | Когда | Свойства |
|------------|------------|------------|
| `Stream` | Источник дошёл до конца | `type` (`StreamType`), `device` (`StreamDevice`) |
| `Upgrade` | Изменилось состояние вашего медиа | `muted`, `video_paused`, `video_stopped`, `presentation_paused`, `presentation_stopped` |
| `Connection` | Изменилось состояние соединения | `kind` (`ConnectionKind`), `state` (`ConnectionState`) |
| `Signaling` | У личного звонка есть данные для другой стороны | `data` |
| `Frame` | В режиме playback получен кадр | `mode`, `device`, `ssrc`, `frame_data`, `timestamp`, `width`, `height`, `rotation`, `count` |
| `RemoteSource` | Изменился источник другого участника | `ssrc`, `state` (`StreamStatus`), `device` |
| `BroadcastTimestamp` | Прямая трансляция запрашивает свою временную метку | - |
| `BroadcastPart` | Прямая трансляция запрашивает одну из своих частей | `segment_id`, `part_id`, `limit`, `timestamp`, `quality_update`, `channel_id`, `quality` |
| `Emojis` | Ключ личного звонка готов | `emojis` |
| `Participants` | Нужны участники некоторых источников | `ssrcs` |
| `OutboundBlock` | У conference-звонка есть блок для рассылки | `block` |
| `SubchainRequest` | Conference-звонок запрашивает блоки subchain | `subchain`, `height`, `limit` |

?> Примечание: `createUpdateHandler()` уже слушает `Connection`, `Signaling`, `BroadcastTimestamp` и `BroadcastPart`, вы можете добавить рядом свои слушатели

---

## Методы :id=methods

`Driver` перенаправляет каждый метод, которого у него нет, нативному `TgcallsClient`, поэтому все они вызываются на одном и том же объекте

### Driver

- `create` => <kbd>string</kbd> : Создаёт звонок и возвращает параметры вашей стороны в виде JSON

  - <kbd>bool $p2p = false</kbd> , `true` для личного звонка

- `connect` => <kbd>bool</kbd> : Подключается с параметрами, которые вернул Telegram

  - <kbd>string $params_json</kbd> , `data` из `params` обновления `updateGroupCallConnection`
  - <kbd>bool $presentation = false</kbd> , является ли это соединением presentation

- `set_stream` => <kbd>bool</kbd> : Задаёт [источники](ru/phptgcalls.md#Media-sources) звонка

- `get_dh_config` => <kbd>TgCalls\DhConfig</kbd> : Запрашивает `messages.getDhConfig` и оборачивает результат

- `init_exchange` => <kbd>string</kbd> : Начинает обмен ключами, возвращает `g_a_hash` для звонящего и `g_b` для принимающего

  - <kbd>? string $g_a_hash = null</kbd> , `g_a_hash` звонящего, когда принимающая сторона это вы

- `get_protocol` => <kbd>object</kbd> : Возвращает `phoneCallProtocol`, который поддерживает нативная сторона

- `createUpdateHandler` => <kbd>HandleUpdates</kbd> : Добавляет обработчик обновлений для личных звонков и прямых трансляций

- `on` => <kbd>void</kbd> : Добавляет слушатель события

  - <kbd>Event $event</kbd> , событие
  - <kbd>callable $callback</kbd> , функция, которая получает объект события

- `stop` => <kbd>bool</kbd> : Завершает звонок

  - <kbd>bool $presentation = false</kbd> , завершить только presentation

- `close` => <kbd>void</kbd> : Прекращает прослушивание событий и удаляет слушатели

- `pause`, `resume`, `mute`, `unmute` => <kbd>bool</kbd> : Управляют потоком

- `state` => <kbd>TgCalls\MediaState</kbd> : Текущее состояние медиа

- `time` => <kbd>int</kbd> : Позиция потока в секундах

  - <kbd>StreamMode $stream_mode</kbd> , `CAPTURE` или `PLAYBACK`

- `cpu` => <kbd>float</kbd> : Загрузка CPU нативной стороной

- `calls` => <kbd>array</kbd> : Список `TgCalls\CallInfo` с `chat_id`, `capture` и `playback`

- `call_type` => <kbd>TgCalls\CallType</kbd> : `GROUP`, `OUTGOING`, `INCOMING`, `P2P` или `CONFERENCE`

- `connection_mode` => <kbd>TgCalls\ConnectionMode</kbd> : `NONE`, `RTC`, `STREAM` или `RTMP`

- `emojis_fingerprint` => <kbd>string</kbd> : Эмодзи ключа личного звонка

### Более низкий уровень :id=lower-level

> Ими пользуется обработчик обновлений, вам они нужны только тогда, когда вы пишете весь процесс сами

| Метод | Возвращает | Описание |
|------------|------------|------------|
| `exchange_keys(string $g_a_or_b,? int $fingerprint = null)` | `TgCalls\AuthParams` | Завершает обмен ключами |
| `skip_exchange(string $encryption_key,bool $is_outgoing)` | `bool` | Использует уже известный ключ |
| `connect_peer(array $servers,array $protocol_versions,bool $p2p_allowed,? string $custom_parameters = null)` | `bool` | Подключает личный звонок к его серверам |
| `send_signaling_data(string $data)` | `bool` | Передаёт сигнальные данные другой стороны |
| `init_presentation()` | `string` | Возвращает параметры presentation |
| `send_external_frame(StreamDevice $device,string $frame,FrameData $frame_data)` | `bool` | Отправляет raw-кадр |
| `add_incoming_video(string $endpoint,array $ssrc_groups,int $user_id = 0)` | `int` | Начинает приём видео участника |
| `remove_incoming_video(string $endpoint)` | `bool` | Прекращает приём видео участника |
| `update_audio_ssrc_mappings(array $mappings)` | `bool` | Указывает, какой источник аудио какому пользователю принадлежит |
| `send_broadcast_timestamp(int $timestamp)` | `bool` | Отвечает на событие `BroadcastTimestamp` |
| `send_broadcast_part(int $segment_id,int $part_id,MediaSegmentStatus $status,bool $quality_update,string $frame)` | `bool` | Отвечает на событие `BroadcastPart` |
| `init_conference(int $user_id,? string $last_block = null)` | `TgCalls\ConferenceJoinParams` | Подготавливает вход в зашифрованный conference-звонок |
| `apply_blocks(int $subchain,int $next_offset,array $blocks,bool $from_short_poll = false)` | `bool` | Применяет блоки conference-звонка |
| `finish_subchain_request(int $subchain)` | `bool` | Завершает событие `SubchainRequest` |

?> Примечание: `Tak\Tgcalls\parse_connections()` превращает `connections` из `phoneCall` в массив `TgCalls\RtcServer`, который нужен `connect_peer()`

### Функции :id=functions

| Функция | Возвращает | Описание |
|------------|------------|------------|
| `tgcalls_get_version()` | `string` | Версия NTgCalls |
| `tgcalls_ping()` | `string` | Проверяет, что NTgCalls отвечает |
| `tgcalls_get_protocol()` | `array` | `min_layer`, `max_layer`, `udp_p2p`, `udp_reflector` и `library_versions` |
| `tgcalls_get_media_devices()` | `array` | Устройства `microphone`, `speaker`, `camera` и `screen`, у каждого есть `name` и `metadata` |
| `tgcalls_set_log_level(int $mask)` | `void` | Выбирает, какие логи нативной стороны выводятся |
| `tgcalls_enable_glib_loop(bool $enable)` | `bool` | Включает или выключает главный цикл GLib в NTgCalls |

> Заглушки (stubs) всех нативных классов и функций находятся в [`stubs/tgcalls.php`](https://github.com/TakNone/phptgcalls/blob/main/stubs/tgcalls.php), подключите этот файл в редакторе, чтобы получить автодополнение

---

## Перечисления :id=enumerations

Все они находятся в пространстве имён `TgCalls`

| Enum | Значения |
|------------|------------|
| `MediaSource` | `FILE` , `SHELL` , `FFMPEG` , `DEVICE` , `DESKTOP` , `EXTERNAL` |
| `StreamMode` | `CAPTURE` , `PLAYBACK` |
| `StreamDevice` | `MICROPHONE` , `SPEAKER` , `CAMERA` , `SCREEN` |
| `StreamType` | `AUDIO` , `VIDEO` |
| `StreamStatus` | `ACTIVE` , `PAUSED` , `IDLING` |
| `ConnectionState` | `CONNECTING` , `CONNECTED` , `FAILED` , `TIMEOUT` , `CLOSED` |
| `ConnectionKind` | `NORMAL` , `PRESENTATION` |
| `ConnectionMode` | `NONE` , `RTC` , `STREAM` , `RTMP` |
| `CallType` | `GROUP` , `OUTGOING` , `INCOMING` , `P2P` , `CONFERENCE` |
| `MediaSegmentQuality` | `NONE` , `THUMBNAIL` , `MEDIUM` , `FULL` |
| `MediaSegmentStatus` | `NOT_READY` , `RESYNC_NEEDED` , `DOWNLOADING` , `SUCCESS` |
| `LogLevel` | `DEBUG` = `1` , `INFO` = `2` , `WARNING` = `4` , `ERROR` = `8` |
| `LogSource` | `WEBRTC_LOG` = `1` , `SELF_LOG` = `2` |

---

## Логи :id=logs

По умолчанию нативная сторона молчит, передайте маску из `TgCalls\LogLevel`, чтобы видеть её логи в `stderr`

```php
use TgCalls\LogLevel;

tgcalls_set_log_level(LogLevel::ERROR->value | LogLevel::WARNING->value);

tgcalls_set_log_level(0);
```

```text
[TgCalls ERROR] response_payload.cpp:32 | Transport not found
[TgCalls WARN] ntgcalls.cpp:381 | Call -1001234567890 not found, already removed
```

---

## Ошибки :id=errors

Каждый сбой нативной стороны выбрасывается как `Exception`, его сообщение это причина, а код это одно из значений `TgCalls\ErrorCode`

```php
use TgCalls\ErrorCode;

try {
	$tgcalls->set_stream(microphone : $audio);
} catch(Exception $error){
	if(ErrorCode::tryFrom($error->getCode()) === ErrorCode::FILE_ERROR):
		/* The file of the source can not be opened */
	endif;
}
```

| Код | `TgCalls\ErrorCode` | Значение |
|------------|------------|------------|
| `-1` | `UNKNOWN` | Ошибка, которую NTgCalls не классифицирует |
| `-2` | `NULL_POINTER` | Нативный экземпляр больше не существует |
| `-100` | `RTC` | Ошибка WebRTC |
| `-101` | `SDP_PARSE` | Параметры не удаётся разобрать |
| `-102` | `TRANSPORT_PARSE` | В параметрах Telegram нет transport |
| `-103` | `RTMP_STREAMING_UNSUPPORTED` | Это нельзя сделать в прямой трансляции |
| `-200` | `CONNECTION` | Ошибка соединения |
| `-201` | `CONNECTION_NOT_FOUND` | `create()` не был вызван или звонок уже остановлен |
| `-202` | `CONNECTION_ERROR` | Например, `create()` вызван дважды или запрошено то, что не подходит для этого вида звонка |
| `-203` | `CRYPTO_ERROR` | Обмен ключами не удался |
| `-204` | `TELEGRAM_SERVER_ERROR` | Проблема на серверах звонка |
| `-205` | `RTC_CONNECTION_NEEDED` | Сначала нужно основное соединение |
| `-206` | `INVALID_PARAMS` | Неверные аргументы |
| `-300` | `SIGNALING` | Ошибка сигналинга |
| `-301` | `SIGNALING_ERROR` | Сигнальные данные некорректны |
| `-302` | `SIGNALING_UNSUPPORTED` | Версия протокола сигналинга не поддерживается |
| `-400` | `MEDIA` | Ошибка медиа |
| `-401` | `FILE_ERROR` | Не удаётся открыть файл источника `FILE` |
| `-402` | `FFMPEG_ERROR` | Используется источник `FFMPEG` |
| `-403` | `SHELL_ERROR` | Не удаётся запустить команду источника `SHELL` |
| `-404` | `MEDIA_DEVICE_ERROR` | Устройство нельзя использовать |

> Сам `Driver` выбрасывает эти исключения при создании

| Исключение | Сообщение | Что делать |
|------------|------------|------------|
| `InvalidArgumentException` | `Client is not connected` | Создавайте `Driver` после `$client->start()` или `$client->connect()`, внутри ваших обработчиков клиент всегда подключён |
| `RuntimeException` | `The phptgcalls extension is not loaded` | Запустите установщик и проверьте `php -m` |
| `RuntimeException` | `The phptgcalls extension is outdated , rebuild it with the installer` | Запустите установщик ещё раз после обновления пакета |

---

## Проблемы :id=problems

| Сообщение | Причина | Что делать |
|------------|------------|------------|
| `Could not determine PHP extension directory via php-config` | Отсутствуют файлы разработки PHP | Установите `php-dev` или `php-devel` |
| `Download failed ! HTTP Status : 404` | У NTgCalls нет релиза этой версии для вашей платформы | Проверьте `NTGCALLS_VERSION` |
| `Unsupported target architecture` | У NTgCalls нет готовой библиотеки для вашей платформы | Используйте одну из платформ из [требований](ru/phptgcalls.md#Requirements) |
| `libntgcalls.so: cannot open shared object file` | Библиотека лежит не рядом с `phptgcalls.so` | Скопируйте её в директорию, которую показывает `php-config --extension-dir` |
| `extension is not loaded. Check your configuration` | Строка попала в `php.ini` другого PHP | Сравните `php --ini` с тем PHP, который запускает ваши скрипты |
| `Cannot connect to pulseaudio` | На сервере нет звуковой системы | Не используйте устройства, используйте `FILE`, `SHELL` или `EXTERNAL` |
| Вы вошли в звонок, но никто ничего не слышит | Числа в описании не совпадают с числами raw-данных | Передавайте одинаковые `sample_rate` и `channel_count` в `ffmpeg` и в `AudioDescription` |
| Скрипт не завершается после звонка | Какой-то `Driver` всё ещё слушает события | Вызовите `close()` у каждого `Driver` |

---

## Примеры :id=examples

- [groupCalls.php](https://github.com/TakNone/phptgcalls/blob/main/example/groupCalls.php), бот с командами `/join`, `/play`, `/state`, `/pause`, `/resume`, `/mute`, `/unmute` и `/leave`
- [peerCall.php](https://github.com/TakNone/phptgcalls/blob/main/example/peerCall.php), бот, который звонит вам по команде `/call` и отвечает, когда вы звоните ему

> Свои вопросы можно задать в [чате PhpTgCalls](https://t.me/phptgcalls)
