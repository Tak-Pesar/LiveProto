# HTTP Bot API 与 MTProto 对比

> [!TIP]
> 这里对 Telegram 的 MTProto 协议和 HTTP API 进行比较

---

## 概览图 :id=overview-diagram

> *有了这份概览，你可以做出更好的决定，请留意下面的图表*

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

### 用途与目标用户 :id=purpose-intended-users

* **MTProto**：作为 Telegram 原生的客户端协议而设计。它是官方和第三方 Telegram 客户端以真实*用户*身份工作时使用的主要协议，支持 Telegram 的全部功能。高级的机器人实现也可以使用它，但不太常见
* **Bot API**：专为机器人账号设计。它是官方提供的、更高层的 HTTP / JSON API，以简单的 RESTful 方式提供机器人功能

### 连接模型 :id=connection-model

* **MTProto**：有状态的 TCP / TLS 长连接，带有会话、消息序列以及由服务器推送到客户端的更新。更适合实时、高吞吐的场景
* **Bot API**：无状态的 HTTP 请求。机器人通常使用长轮询或注册 webhook 来接收更新（服务器推送只能通过 webhook）

### 数据载荷与性能 :id=payloads-performance

* **MTProto**：二进制 TL 序列化，消息紧凑，单次请求开销更小，完成相同操作时通常吞吐量更高、带宽占用更低
* **Bot API**：基于 HTTP 的 JSON，易于阅读和调试，但更冗长，在某些使用模式下单次请求的开销和延迟更高

### 功能与完整性 :id=features-completeness

* **MTProto**：可以访问完整的 Telegram 协议和功能（客户端侧功能、某些消息类型以及 Bot API 未开放的底层操作）
* **Bot API**：只开放官方的机器人功能。某些底层功能或仅限用户的功能**不可用**

### 速率限制与请求限制 :id=rate-limits-request-restrictions

* **MTProto**：单次请求受到的 HTTP 式人为限制更少，适合高频使用、批量发送消息或文件传输（注意：Telegram 仍然会执行反滥用措施和合理使用原则）
* **Bot API**：有文档记载的速率限制和实际使用中的限制（对大规模机器人尤其重要），你必须围绕轮询 / webhook 的约束进行设计

### 文件处理与大型媒体 :id=file-handling-and-large-media

* **MTProto**：更适合上传 / 下载超大文件，以及客户端所使用的更灵活的文件传输流程（分块、可续传的分片）
* **Bot API**：对大文件的限制更多，上传要经过特定的接口，大小 / 吞吐量限制在实践中更为严格

### 可靠性与网络行为 :id=reliability-network-behavior

* **MTProto**：在受限网络中可能更有韧性，因为客户端可以连接不同的数据中心、使用不同的端口，并采用会话级的重连策略。在某些情况下，即使特定的 HTTP 接口被屏蔽，它仍能继续工作
* **Bot API**：更容易在全球范围内部署，但依赖 HTTP 接口，webhook 的投递可能受到网络或托管问题的影响

### 安全与加密 :id=security-encryption

* **MTProto**：实现了 Telegram 协议层的加密以及客户端与服务器之间的会话管理（私密聊天是端到端加密的，而普通的云端聊天在服务器端加密）
* **Bot API**：使用 HTTPS / TLS 保障传输安全。安全模型更简单，但对大多数机器人场景来说依然安全

### 复杂度与开发成本 :id=complexity-developer-effort

* **MTProto**：实现起来更复杂 — 二进制协议、会话处理、DC 管理、message ID / sequence 处理、TL 对象的重新序列化。对初学者友好的库较少，学习曲线更陡
* **Bot API**：非常易用，有大量各种语言的库、SDK 和示例。迭代和部署都很快，包括在 serverless 环境中

### 资源占用与托管 :id=resource-usage-hosting

* **MTProto**：需要持久连接，通常会占用主机更多的 CPU 和内存（加密、会话状态，以及可能更高的并发）
* **Bot API**：非常适合无状态环境和 serverless 平台（每个请求相互独立），单次请求的资源需求更低

### 可观测性与工具 :id=observability-tooling

* **MTProto**：由于流量是二进制的，没有专门的工具就较难调试，需要理解协议的调试工具或库
* **Bot API**：可以很方便地用 curl、Postman 或基于浏览器的工具进行测试，日志和请求都是人类可读的

### 何时选择哪一个 :id=when-to-choose-which

* **以下情况选择 MTProto**：

  * 你需要 Bot API 未开放的完整客户端级功能
  * 你需要最大的吞吐量、更小的数据载荷，或针对大型媒体的可靠文件传输
  * 你在构建完整的 Telegram 客户端、复杂的用户账号自动化，或者需要在 HTTP 接口不稳定或被屏蔽的网络条件下运行
  * 你能够应对更高的实现复杂度和资源需求

* **以下情况选择 Bot API（HTTP）**：

  * 你在构建一个标准的机器人，并希望以最简单、最快的方式上线到生产环境
  * 你更愿意使用现有的 HTTP / JSON 库，以及 serverless 或低维护成本的托管方式
  * 你不需要仅限用户的功能，并希望使用 Telegram 官方支持的稳定接口

---

## 速览对比表 :id=quick-summary-table

| 方面 | MTProto | Bot API HTTP |
| :---: | :--- | :--- |
| *面向对象* | 完整客户端（用户），也可用于高级机器人 | 机器人（官方） |
| *连接* | 有状态的 TCP / TLS 长连接 | 无状态 HTTP，轮询或 webhook |
| *数据载荷* | 紧凑的二进制（TL） | JSON（冗长） |
| *功能* | 完整的协议访问 | 仅机器人功能 |
| *速率限制* | 单次请求开销更少（但反滥用措施仍然适用） | 有文档记载的限制，对大文件上传更严格 |
| *复杂度* | 高，较难实现 | 低，简单，SDK 众多 |
| *资源占用* | 较高（加密、会话） | 较低（无状态） |
| *最适合* | 高吞吐、完整功能、有韧性的连接 | 快速开发机器人、serverless、简单的工作流 |
