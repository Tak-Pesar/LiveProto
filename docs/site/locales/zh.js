export default {
	site: {
		title: 'LiveProto',
		suffix: 'LiveProto 文档',
		description: '面向 Telegram 机器人和用户账号的异步纯 PHP MTProto 客户端',
		slogan: '构建。集成。扩展。'
	},
	nav: {
		docs: '文档',
		start: '快速上手',
		guides: '指南',
		api: 'API 参考',
		changelog: '更新日志',
		home: '首页',
		menu: '打开导航',
		close: '关闭',
		main: '主导航',
		sidebar: '文档导航',
		more: '更多',
		language: '切换语言',
		theme: '切换深色和浅色主题',
		github: 'GitHub 上的 LiveProto',
		skip: '跳到正文',
		breadcrumbs: '面包屑导航',
		version: '发布说明',
		top: '回到顶部',
		tl: 'TL 参考'
	},
	search: {
		placeholder: '搜索文档…',
		label: '搜索文档',
		suggestions: '推荐页面',
		results: '最佳结果',
		recent: '最近搜索',
		empty: '没有找到结果：',
		hint: '试试方法名、错误代码或设置项',
		loading: '正在加载搜索索引…',
		failed: '搜索索引加载失败',
		navigate: '选择',
		open: '打开',
		dismiss: '关闭',
		clear: '清除'
	},
	doc: {
		toc: '本页内容',
		edit: '在 GitHub 上编辑此页',
		previous: '上一页',
		next: '下一页',
		fallback: '此页面尚未翻译成中文，因此显示的是英文版本',
		overview: '概览',
		communityTitle: '加入我们的社区',
		communityText: '获取帮助、分享想法并参与贡献',
		communityButton: 'Telegram 聊天群',
		default: '默认'
	},
	labels: {
		copy: '复制',
		copied: '已复制',
		source: '查看源码',
		anchor: '本节链接',
		table: '表格',
		done: '已完成',
		todo: '未完成',
		note: '注意',
		tip: '提示',
		important: '重要',
		warning: '警告',
		danger: '小心'
	},
	error: {
		code: '404',
		text: '页面可能已被移动，或者地址输入有误',
		home: '返回首页',
		docs: '浏览文档'
	},
	footer: {
		made: '作者',
		docs: '文档',
		project: '项目',
		community: '社区',
		license: '基于 MIT 许可证发布',
		chat: '聊天群',
		news: '新闻频道',
		snippets: '代码片段',
		releases: '版本发布',
		issues: 'Issues',
		packagist: 'Packagist'
	},
	home: {
		title: 'LiveProto：面向 Telegram 的异步 PHP MTProto 客户端',
		badge: 'LiveProto 的新时代',
		heading: '用 Telegram 的协议构建应用。<em>异步</em>的 PHP 方式。',
		text: '现代的、完全异步的 PHP MTProto 客户端。一个库同时支持机器人和用户账号，完整的 Telegram API 触手可及。',
		start: '开始使用',
		github: '在 GitHub 上查看',
		cube: '玻璃立方体中的 LiveProto 标志',
		install: {
			label: '安装方式',
			composer: 'Composer',
			phar: 'Phar',
			docker: 'Docker',
			installer: '安装脚本'
		},
		strip: [
			{ icon: 'zap',title: '纯 PHP',text: '无需外部运行时' },
			{ icon: 'refresh-cw',title: '为异步而设计',text: '基于 Fibers' },
			{ icon: 'users',title: '机器人和用户账号',text: '完整支持 MTProto' },
			{ icon: 'database',title: '会话存储',text: '持久化的会话' },
			{ icon: 'shield-check',title: '可靠的网络',text: '重连与重发' }
		],
		features: {
			heading: '使用 MTProto 所需的一切',
			text: 'LiveProto 负责处理协议、会话和网络，让你的代码只关注机器人或客户端真正要做的事。',
			items: [
				{ icon: 'layers',title: '完整的 MTProto 协议',text: '完整实现了 Telegram 的底层协议：密钥交换、加密、传输层和 TL 层都已为你处理好。',link: 'vs',action: 'MTProto 与 Bot API 的对比' },
				{ icon: 'zap',title: '异步 I/O',text: '基于 PHP Fibers 和 Asyncio 构建，可选 Swoole 协程。请求之间互不阻塞，下载和上传并行进行。',link: 'configuration',action: '调整客户端' },
				{ icon: 'bell',title: '表达力强的更新处理器',text: '通过 attribute、闭包或类方法订阅更新，并用 <code dir="ltr">Incoming & IsPrivate</code> 这样可组合的过滤器缩小范围。',link: 'handlers',action: '处理更新' },
				{ icon: 'database',title: '会话存到哪里都可以',text: 'MySQL、PostgreSQL、MongoDB、Redis、SQLite、string、text 或内存。每种数据库都使用原生异步驱动，不需要 PDO。',link: 'database',action: '选择数据库' },
				{ icon: 'network',title: '能自我修复的连接',text: '断开的套接字会以退避策略重连，等待中的请求会用相同的 message id 安全地重发，错过的更新会重新获取。',link: 'connection',action: '重连是如何工作的' },
				{ icon: 'route',title: '支持各种代理',text: 'SOCKS5、SOCKS4、HTTP 和 HTTPS 代理及其 TLS 变体，以及使用普通、<code dir="ltr">dd</code> 或 fake TLS secret 的 MTProxy，一次调用即可设置。',link: 'configuration#proxy',action: '代理设置' },
				{ icon: 'key-round',title: '简单的授权',text: '用手机号、验证码和密码以用户身份登录，或用 token 以机器人身份登录，可以在 CLI 或网页中完成，并保留会话供下次运行使用。',link: 'authorization',action: '登录' },
				{ icon: 'braces',title: '友好的 API 与原始 API 并存',text: '使用 <code dir="ltr">reply()</code> 和 <code dir="ltr">download()</code> 这样的绑定方法，或者通过链式调用或动态调用来调用任何 Telegram 原始方法。',link: 'invoking',action: '调用方法' },
				{ icon: 'gauge',title: '为多账号而生',text: '连接池、媒体 worker、flood wait 处理和自动 Peer 缓存，让你在运行大量会话时保持较低的内存和 CPU 占用。',link: 'configuration',action: '查看设置' }
			]
		},
		code: {
			heading: '从零到第一条消息',
			text: '安装库，创建客户端，然后调用 Telegram。同一个客户端既可以使用机器人 token，也可以使用用户账号。',
			tabs: { message: '发送消息',handlers: '处理更新',raw: '原始 API',errors: '处理错误' },
			steps: [
				{ title: '安装',text: '用 Composer 添加这个包，或者加载单个 Phar 文件，或者拉取 Docker 镜像。',link: 'installation' },
				{ title: '创建客户端',text: '选择会话名称、存储驱动和你的设置。',link: 'quickstart' },
				{ title: '与 Telegram 通信',text: '启动客户端，然后调用方法并订阅更新。',link: 'invoking' }
			],
			more: '阅读快速开始'
		},
		compare: {
			heading: '不止于 HTTP Bot API',
			text: 'MTProto 是 Telegram 官方应用使用的协议。LiveProto 让 PHP 拥有同样直达 Telegram 服务器的通道。',
			rows: [
				{ title: '连接',mtproto: '有状态的长连接，更新由服务器推送',http: '无状态的 HTTP 请求，轮询或 webhook' },
				{ title: '数据格式',mtproto: '紧凑的二进制 TL 序列化',http: '通过 HTTP 传输冗长的 JSON' },
				{ title: '功能',mtproto: '完整的 Telegram 功能，适用于用户和机器人',http: '仅限官方的机器人功能' },
				{ title: '大文件',mtproto: '分块、并行、可续传的传输',http: '更严格的大小和吞吐量限制' }
			],
			mtproto: '使用 LiveProto 的 MTProto',
			http: 'HTTP Bot API',
			topic: '主题',
			more: '阅读完整对比'
		},
		requirements: {
			heading: '环境要求',
			items: ['PHP {php} 或更高版本，64 位','openssl、gmp、json、xml、dom、filter、hash、zlib 和 fileinfo 扩展','Composer 2，除非你使用 Phar 文件','可选：swoole、tgcrypto 和 pcntl，用于提升速度和处理信号']
		},
		ecosystem: {
			heading: '同一个家族的库',
			items: [
				{ key: 'asyncio',icon: 'workflow',title: 'Asyncio',text: '现代的 PHP 异步基础设施。LiveProto 背后的事件循环、流、HTTP 客户端和数据库驱动。' },
				{ key: 'tl',icon: 'list-tree',title: 'TL 参考',text: '当前 Layer 的每一个原始方法、构造器和类型，位于独立的网站上。' },
				{ key: 'tgcrypto',icon: 'lock',title: 'TgCrypto',text: '可选的 PHP 扩展，用于加速 MTProto 的加密和解密。' },
				{ key: 'phptgcalls',icon: 'megaphone',title: 'PHPTgCalls',text: '由 Rust 驱动的 PHP 扩展，用于 Telegram 语音和视频通话。' }
			]
		},
		community: {
			heading: '加入我们的社区',
			text: '用户和开发团队通常都在 Telegram 上。提出问题、分享代码片段并关注最新消息。',
			chat: '聊天群',
			chatText: '与其他开发者交流',
			news: '新闻',
			newsText: '版本发布和公告',
			snippets: '代码片段',
			snippetsText: '开箱即用的代码示例'
		},
		cta: {
			heading: '准备好开始构建了吗？',
			text: '几分钟内创建你的第一个客户端。',
			docs: '阅读文档'
		}
	}
};
