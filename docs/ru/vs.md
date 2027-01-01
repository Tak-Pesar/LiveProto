# HTTP Bot API и MTProto: сравнение

> [!TIP]
> Здесь мы сравниваем протокол MTProto и HTTP API Telegram

---

## Обзорная схема :id=overview-diagram

> *Этот обзор поможет принять более взвешенное решение, поэтому обратите внимание на схемы ниже*

---

### MTProto

```mermaid
sequenceDiagram
	participant Client as Client App
	participant TS as Telegram Core Servers

	rect rgb(240, 255, 240)
	note over Client,TS: MTProto Clients ( Direct Protocol )
	Client->>Client : Create Authorization Key
	Client->>+TS : Transport Wrapper (TCP/UDP/HTTP/WS)<br>Encrypted Payload<br>( AUTH_KEY_ID , MSG_KEY , AES-256 ENCRYPTED MESSAGE )
	Note over Client,TS: Message Structure Binary<br>MSG_ID ( 64-bit , monotonic , time-based ) , SEQNO ( 32-bit ), length , body<br>( RPC call , e.g. , messages.sendMessage )
	TS-->>Client : Transport Response<br>Encrypted Response ( RPC result , e.g. , Message Sent )
	TS->>Client : Real-time PUSH<br>Encrypted Update ( via any open connection )
	Client->>+TS : Ack<br>Message Received Acknowledgment
	TS-->>-Client : Status Query Response ( e.g. , updates.state )
	Note over Client,TS : Features<br>Multiple sessions / connections , multipart containers , gzip compression
	Note over Client,TS : Encryption<br>SHA256 for MSG_KEY , Perfect Forward Secrecy ( PFS )
	Note over Client,TS : Time Sync<br>Server sends time correction with salt if divergence detected
	Note over Client,TS : Format<br>Little-endian numbers , 4-byte alignment , external / internal headers
	end
```

---

### HTTP Bot API

```mermaid
sequenceDiagram
	participant Bot as Bot Application
	participant API as Bot API Endpoint ( api.telegram.org )
	participant TS as Telegram Core Servers

	rect rgb(189, 233, 240)
	note over Bot,TS : Telegram Bot API ( HTTP Connection ) - Polling Mode
	Bot->>+API : HTTPS GET / POST : getUpdates ( offset , limit , timeout , allowed_updates )
	API->>TS : Internal Proxy : Forward request ( JSON over HTTP )
	TS-->>API : Internal Response : Array of Update objects ( JSON )
	API-->>-Bot : HTTPS Response : JSON {ok: true, result: [UPDATE OBJECTS]}
	Bot->>+API : HTTPS POST : sendMessage ( chat_id , text , etc )
	API->>TS : Internal Proxy : Forward method call
	TS-->>API : Internal Response : Message object
	API-->>-Bot : HTTPS Response: JSON {ok: true, result: [MESSAGE OBJECT]}
	note over Bot,API : Authentication : bot<token> in URL ( https://api.telegram.org/bot<token>/<method> )
	note over Bot,API : Formats : GET / POST , UTF-8 , case-insensitive methods
	note over Bot,API : Error Handling : {ok: false, <error_code>, <description>}
	end

	rect rgb(255, 240, 240)
	note over Bot,TS : Telegram Bot API ( HTTP Connection ) - Webhook Mode
	Bot->>+API : HTTPS POST : setWebhook ( url , certificate , max_connections , allowed_updates )
	API-->>-Bot : HTTPS Response : JSON {ok: true, result: [WEBHOOK OBJECT]}
	TS->>API : Internal : Generate Update
	API->>+Bot : HTTPS POST : JSON Update object ( with X-Telegram-Bot-Api-Secret-Token header )
	Bot-->>-API : HTTPS Response : 2XX Status ( acknowledge )
	Bot->>+API : HTTPS POST : sendMessage ( as above )
	API->>TS : Internal Proxy
	TS-->>API : Internal Response
	API-->>-Bot : HTTPS Response : JSON {ok: true, <result>}
	note over Bot,API : Webhook retries on failure , supports ports 443 / 80 / 88 / 8443
	note over Bot,API : Options : Drop pending updates , ip_address restriction , secret_token
	end
```

---

### Назначение и целевые пользователи :id=purpose-intended-users

* **MTProto**: создан как нативный клиентский протокол Telegram. Это основной протокол, по которому официальные и сторонние клиенты Telegram работают как настоящие *пользователи*, он поддерживает весь набор возможностей Telegram. Продвинутые реализации ботов тоже могут его использовать, но это встречается реже
* **Bot API**: создан специально для аккаунтов ботов. Это официальный, более высокоуровневый HTTP / JSON API, который предоставляет функциональность ботов в простом стиле REST

### Модель соединения :id=connection-model

* **MTProto**: долгоживущие TCP / TLS-соединения с сохранением состояния, с сессиями, нумерацией сообщений и обновлениями, которые сервер сам отправляет клиенту. Лучше подходит для сценариев реального времени и высокой пропускной способности
* **Bot API**: HTTP-запросы без сохранения состояния. Для получения обновлений боты обычно используют long polling или регистрируют вебхуки (сервер сам отправляет данные только через вебхуки)

### Полезная нагрузка и производительность :id=payloads-performance

* **MTProto**: бинарная TL-сериализация, компактные сообщения, меньше накладных расходов на запрос, в целом более высокая пропускная способность и меньший расход трафика на те же операции
* **Bot API**: JSON поверх HTTP, легко читать и отлаживать, но он многословнее, а накладные расходы и задержка на запрос в некоторых сценариях выше

### Возможности и полнота :id=features-completeness

* **MTProto**: доступ ко всему протоколу и всем возможностям Telegram (клиентские функции, некоторые типы сообщений и низкоуровневые операции, недоступные через Bot API)
* **Bot API**: предоставляет только официальную функциональность ботов. Некоторые низкоуровневые функции и функции, доступные только пользователям, **недоступны**

### Лимиты и ограничения запросов :id=rate-limits-request-restrictions

* **MTProto**: меньше искусственных ограничений в духе HTTP на каждый запрос, подходит для высокой частоты запросов, массовой отправки сообщений и передачи файлов (примечание: Telegram всё равно применяет меры против злоупотреблений и правила добросовестного использования)
* **Bot API**: имеет документированные лимиты и практические ограничения (особенно существенные для крупных ботов), архитектуру приходится строить с учётом ограничений polling / вебхуков

### Работа с файлами и большими медиа :id=file-handling-and-large-media

* **MTProto**: лучше подходит для отправки / скачивания очень больших файлов и для более гибких сценариев передачи файлов (разбиение на части, докачка), которыми пользуются клиенты
* **Bot API**: больше ограничений для больших файлов, отправка идёт через отдельные эндпоинты, а ограничения размера / пропускной способности на практике строже

### Надёжность и поведение в сети :id=reliability-network-behavior

* **MTProto**: может быть устойчивее в сетях с ограничениями, поскольку клиенты могут подключаться к разным дата-центрам, использовать разные порты и стратегии переподключения на уровне сессии. В некоторых случаях он продолжает работать, когда отдельные HTTP-эндпоинты заблокированы
* **Bot API**: проще размещать по всему миру, но он зависит от HTTP-эндпоинтов, а на доставку вебхуков могут влиять проблемы сети или хостинга

### Безопасность и шифрование :id=security-encryption

* **MTProto**: реализует шифрование на уровне протокола Telegram и управление сессиями между клиентом и сервером (секретные чаты используют сквозное шифрование, а обычные облачные чаты шифруются на стороне сервера)
* **Bot API**: использует HTTPS / TLS для защиты транспорта. Модель безопасности проще, но для большинства сценариев с ботами она достаточно надёжна

### Сложность и трудозатраты разработчика :id=complexity-developer-effort

* **MTProto**: сложнее в реализации — бинарный протокол, работа с сессиями, управление DC, обработка message ID / sequence, повторная сериализация TL-объектов. Меньше библиотек, дружелюбных к новичкам, более крутая кривая обучения
* **Bot API**: очень прост в использовании, множество библиотек, SDK и примеров на разных языках. Быстрые итерации и развёртывание, в том числе в serverless-окружениях

### Потребление ресурсов и хостинг :id=resource-usage-hosting

* **MTProto**: требует постоянного соединения и обычно расходует больше CPU и памяти на хосте (криптография, состояние сессии и, возможно, более высокая конкурентность)
* **Bot API**: хорошо работает в окружениях без сохранения состояния и на serverless-платформах (каждый запрос независим), требует меньше ресурсов на запрос

### Наблюдаемость и инструменты :id=observability-tooling

* **MTProto**: сложнее отлаживать без специальных инструментов, потому что трафик бинарный; нужны инструменты отладки или библиотеки, понимающие протокол
* **Bot API**: легко тестировать с помощью curl, Postman или браузерных инструментов, логи и запросы читаемы для человека

### Что и когда выбирать :id=when-to-choose-which

* **Выбирайте MTProto, если**:

  * Вам нужны полные возможности уровня клиента, недоступные через Bot API
  * Вам нужна максимальная пропускная способность, меньший объём данных или надёжная передача больших медиафайлов
  * Вы создаёте полноценный клиент Telegram, сложную автоматизацию пользовательского аккаунта или должны работать в сетевых условиях, где HTTP-эндпоинты ненадёжны или заблокированы
  * Вы готовы к большей сложности реализации и большему потреблению ресурсов

* **Выбирайте Bot API (HTTP), если**:

  * Вы создаёте обычного бота и хотите самый простой и быстрый путь до продакшена
  * Вы предпочитаете использовать готовые HTTP / JSON-библиотеки и serverless-хостинг или хостинг, не требующий обслуживания
  * Вам не нужны функции, доступные только пользователям, и нужен официальный стабильный интерфейс, поддерживаемый Telegram

---

## Краткая сводная таблица :id=quick-summary-table

| Аспект | MTProto | Bot API HTTP |
| :---: | :--- | :--- |
| *Для кого* | Полноценные клиенты (пользователи), возможны продвинутые боты | Боты (официально) |
| *Соединение* | Долгоживущее TCP / TLS с сохранением состояния | HTTP без сохранения состояния, polling или вебхуки |
| *Полезная нагрузка* | Компактный бинарный формат (TL) | JSON (многословный) |
| *Возможности* | Полный доступ к протоколу | Только функции ботов |
| *Лимиты* | Меньше накладных расходов на запрос (но меры против злоупотреблений действуют) | Документированные лимиты, строже для больших файлов |
| *Сложность* | Высокая, труднее реализовать | Низкая, просто, много SDK |
| *Потребление ресурсов* | Выше (криптография, сессии) | Ниже (без состояния) |
| *Лучше всего для* | Высокая пропускная способность, полная функциональность, устойчивые соединения | Быстрая разработка ботов, serverless, простые сценарии |
