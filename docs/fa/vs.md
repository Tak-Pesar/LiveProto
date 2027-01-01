# مقایسه‌ی HTTP Bot API و MTProto

> [!TIP]
> اینجا می‌خواهیم پروتکل MTProto و HTTP API تلگرام را با هم مقایسه کنیم

---

## نمودار کلی :id=overview-diagram

> *با این نگاه کلی می‌توانید تصمیم‌های بهتری بگیرید، پس به نمودارهای زیر توجه کنید*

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

### هدف و کاربران مورد نظر :id=purpose-intended-users

* **MTProto**: به عنوان پروتکل بومی کلاینت‌های تلگرام طراحی شده است. پروتکل اصلی‌ای است که کلاینت‌های رسمی و غیررسمی تلگرام از آن استفاده می‌کنند تا به عنوان *کاربر* واقعی عمل کنند و از همه‌ی قابلیت‌های تلگرام پشتیبانی می‌کند. پیاده‌سازی‌های پیشرفته‌ی ربات هم می‌توانند از آن استفاده کنند، اما کمتر رایج است
* **Bot API**: به طور مشخص برای حساب‌های ربات طراحی شده است. یک API رسمی و سطح بالاتر بر پایه‌ی HTTP / JSON است که قابلیت‌های ربات را به شکلی ساده و RESTful در اختیار می‌گذارد

### مدل اتصال :id=connection-model

* **MTProto**: اتصال‌های TCP / TLS حالت‌مند (stateful) و طولانی‌مدت همراه با نشست، ترتیب‌دهی پیام‌ها و آپدیت‌هایی که به شکل push از سرور به کلاینت می‌رسند. برای جریان‌های بلادرنگ و پرحجم مناسب‌تر است
* **Bot API**: درخواست‌های HTTP بدون حالت (stateless). ربات‌ها معمولا برای دریافت آپدیت‌ها از long polling استفاده می‌کنند یا webhook ثبت می‌کنند (push از سمت سرور فقط از طریق webhook انجام می‌شود)

### داده‌های ارسالی و کارایی :id=payloads-performance

* **MTProto**: سریال‌سازی باینری TL، پیام‌های فشرده، سربار کمتر در هر درخواست و به طور کلی توان عملیاتی بالاتر و مصرف پهنای باند کمتر برای همان عملیات
* **Bot API**: JSON روی HTTP، خواندن و دیباگ آن آسان است اما پرحجم‌تر است و در بعضی الگوها سربار و تاخیر بیشتری در هر درخواست دارد

### قابلیت‌ها و کامل بودن :id=features-completeness

* **MTProto**: دسترسی به کل پروتکل و قابلیت‌های تلگرام (قابلیت‌های سمت کلاینت، بعضی انواع پیام و عملیات سطح پایین‌تری که از طریق Bot API در دسترس نیستند)
* **Bot API**: فقط قابلیت‌های رسمی ربات را در اختیار می‌گذارد. بعضی قابلیت‌های سطح پایین‌تر یا مخصوص کاربر **در دسترس نیستند**

### محدودیت نرخ و محدودیت‌های درخواست :id=rate-limits-request-restrictions

* **MTProto**: محدودیت‌های مصنوعی به سبک HTTP در هر درخواست کمتر است و برای استفاده با نرخ بالا، ارسال انبوه پیام یا انتقال فایل مناسب است (نکته: تلگرام همچنان تدابیر ضد سوء استفاده و استفاده‌ی منصفانه را اعمال می‌کند)
* **Bot API**: محدودیت‌های نرخ مستند و محدودیت‌های عملی دارد (به‌خصوص برای ربات‌های بزرگ‌مقیاس مهم است) باید طراحی خود را با محدودیت‌های polling / webhook هماهنگ کنید

### مدیریت فایل و مدیای حجیم :id=file-handling-and-large-media

* **MTProto**: برای آپلود / دانلود فایل‌های بسیار بزرگ و جریان‌های منعطف‌تر انتقال فایل (تکه‌تکه کردن، بخش‌های قابل ازسرگیری) که کلاینت‌ها استفاده می‌کنند مناسب‌تر است
* **Bot API**: محدودیت‌های بیشتری برای فایل‌های بزرگ دارد، آپلودها از endpoint های مشخصی انجام می‌شوند و محدودیت‌های حجم / توان عملیاتی در عمل سخت‌گیرانه‌تر است

### پایداری و رفتار شبکه :id=reliability-network-behavior

* **MTProto**: در شبکه‌های محدود شده می‌تواند مقاوم‌تر باشد چون کلاینت‌ها می‌توانند به دیتاسنترهای مختلف وصل شوند، از پورت‌های مختلف استفاده کنند و راهبردهای اتصال دوباره در سطح نشست داشته باشند. در بعضی موارد حتی وقتی endpoint های مشخص HTTP مسدود شده‌اند به کار ادامه می‌دهد
* **Bot API**: میزبانی آن در سطح جهانی ساده‌تر است، به endpoint های HTTP وابسته است و تحویل webhook ممکن است تحت تاثیر مشکلات شبکه یا میزبانی قرار بگیرد

### امنیت و رمزنگاری :id=security-encryption

* **MTProto**: رمزنگاری در سطح پروتکل تلگرام و مدیریت نشست بین کلاینت و سرور را پیاده‌سازی می‌کند (گفتگوهای محرمانه end-to-end هستند، اما گفتگوهای ابری معمولی در سمت سرور رمزنگاری می‌شوند)
* **Bot API**: برای امنیت انتقال از HTTPS / TLS استفاده می‌کند. مدل امنیتی ساده‌تری دارد اما برای بیشتر کاربردهای ربات همچنان امن است

### پیچیدگی و زحمت توسعه :id=complexity-developer-effort

* **MTProto**: پیاده‌سازی آن پیچیده‌تر است — پروتکل باینری، مدیریت نشست، مدیریت DC، مدیریت message ID / sequence و سریال‌سازی دوباره‌ی آبجکت‌های TL. کتابخانه‌های مناسب برای مبتدی‌ها کمتر است و منحنی یادگیری تندتری دارد
* **Bot API**: استفاده از آن بسیار آسان است و کتابخانه‌ها، SDK ها و مثال‌های فراوانی در زبان‌های مختلف دارد. تکرار و استقرار سریع، از جمله در محیط‌های serverless

### مصرف منابع و میزبانی :id=resource-usage-hosting

* **MTProto**: به یک اتصال دائمی نیاز دارد و معمولا CPU و حافظه‌ی بیشتری روی هاست مصرف می‌کند (رمزنگاری، وضعیت نشست و احتمالا هم‌زمانی بالاتر)
* **Bot API**: با محیط‌های stateless و پلتفرم‌های serverless به خوبی کار می‌کند (هر درخواست مستقل است) و نیاز به منابع کمتری در هر درخواست دارد

### مشاهده‌پذیری و ابزارها :id=observability-tooling

* **MTProto**: بدون ابزار مخصوص دیباگ آن سخت‌تر است چون ترافیک باینری است و به ابزارها یا کتابخانه‌های دیباگ آشنا با پروتکل نیاز دارد
* **Bot API**: تست آن با curl، Postman یا ابزارهای تحت مرورگر آسان است و لاگ‌ها و درخواست‌ها برای انسان خوانا هستند

### کدام را کی انتخاب کنیم :id=when-to-choose-which

* **MTProto را انتخاب کنید اگر**:

  * به قابلیت‌های کامل سطح کلاینت نیاز دارید که Bot API در اختیار نمی‌گذارد
  * به بیشترین توان عملیاتی، داده‌های کم‌حجم‌تر یا انتقال فایل مطمئن برای مدیای حجیم نیاز دارید
  * در حال ساخت یک کلاینت کامل تلگرام یا یک اتوماسیون پیشرفته‌ی حساب کاربری هستید، یا باید در شرایط شبکه‌ای کار کنید که endpoint های HTTP ناپایدار یا مسدود هستند
  * می‌توانید از پس پیچیدگی پیاده‌سازی و نیاز به منابع بیشتر بربیایید

* **Bot API (HTTP) را انتخاب کنید اگر**:

  * در حال ساخت یک ربات معمولی هستید و ساده‌ترین و سریع‌ترین مسیر تا محیط production را می‌خواهید
  * ترجیح می‌دهید از کتابخانه‌های موجود HTTP / JSON و میزبانی serverless یا کم‌نگهداری استفاده کنید
  * به قابلیت‌های مخصوص کاربر نیاز ندارید و رابط رسمی و پایداری را می‌خواهید که تلگرام پشتیبانی می‌کند

---

## جدول خلاصه :id=quick-summary-table

| جنبه | MTProto | Bot API HTTP |
| :---: | :--- | :--- |
| *مناسب برای* | کلاینت‌های کامل (کاربران)، ربات‌های پیشرفته هم ممکن است | ربات‌ها (رسمی) |
| *اتصال* | TCP / TLS حالت‌مند و طولانی‌مدت | HTTP بدون حالت، polling یا webhook |
| *داده‌ی ارسالی* | باینری فشرده (TL) | JSON (پرحجم) |
| *قابلیت‌ها* | دسترسی به کل پروتکل | فقط قابلیت‌های ربات |
| *محدودیت نرخ* | سربار کمتر در هر درخواست (اما تدابیر ضد سوء استفاده همچنان اعمال می‌شود) | محدودیت‌های مستند، سخت‌گیرانه‌تر برای آپلودهای بزرگ |
| *پیچیدگی* | بالا، پیاده‌سازی سخت‌تر | پایین، آسان، با SDK های فراوان |
| *مصرف منابع* | بیشتر (رمزنگاری، نشست‌ها) | کمتر (stateless) |
| *بهترین کاربرد* | توان عملیاتی بالا، قابلیت‌های کامل، اتصال‌های مقاوم | توسعه‌ی سریع ربات، serverless، جریان‌های کاری ساده |
