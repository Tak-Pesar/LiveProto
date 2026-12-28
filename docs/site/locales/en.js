export default {
	site: {
		title: 'LiveProto',
		suffix: 'LiveProto Documentation',
		description: 'An async , pure PHP MTProto client for Telegram bots and user accounts',
		slogan: 'Build. Integrate. Scale.'
	},
	nav: {
		docs: 'Docs',
		start: 'Getting Started',
		guides: 'Guides',
		api: 'API Reference',
		changelog: 'Changelog',
		home: 'Home',
		menu: 'Open navigation',
		close: 'Close',
		main: 'Main navigation',
		sidebar: 'Documentation navigation',
		more: 'More',
		language: 'Change language',
		theme: 'Switch between dark and light theme',
		github: 'LiveProto on GitHub',
		skip: 'Skip to content',
		breadcrumbs: 'Breadcrumbs',
		version: 'Release notes',
		top: 'Back to top',
		tl: 'TL Reference'
	},
	search: {
		placeholder: 'Search documentation...',
		label: 'Search documentation',
		suggestions: 'Suggested pages',
		results: 'Top Results',
		recent: 'Recent searches',
		empty: 'No results for',
		hint: 'Try a method name , an error code or a setting',
		loading: 'Loading the search index...',
		failed: 'The search index could not be loaded',
		navigate: 'to navigate',
		open: 'to open',
		dismiss: 'to close',
		clear: 'Clear'
	},
	doc: {
		toc: 'On this page',
		edit: 'Edit this page on GitHub',
		previous: 'Previous',
		next: 'Next',
		fallback: 'This page has not been translated to Persian yet , so the English version is shown',
		overview: 'Overview',
		communityTitle: 'Join our community',
		communityText: 'Get help , share ideas and contribute',
		communityButton: 'Telegram chat',
		default: 'Default'
	},
	labels: {
		copy: 'Copy',
		copied: 'Copied',
		source: 'View source',
		anchor: 'Link to this section',
		table: 'Table',
		done: 'Done',
		todo: 'Not done',
		note: 'Note',
		tip: 'Tip',
		important: 'Important',
		warning: 'Warning',
		danger: 'Attention'
	},
	error: {
		code: '404',
		text: 'The page may have been moved , or the address may be mistyped',
		home: 'Back to home',
		docs: 'Browse the docs'
	},
	footer: {
		made: 'Made by',
		docs: 'Documentation',
		project: 'Project',
		community: 'Community',
		license: 'Released under the MIT License',
		chat: 'Chat',
		news: 'News channel',
		snippets: 'Snippets',
		releases: 'Releases',
		issues: 'Issues',
		packagist: 'Packagist'
	},
	home: {
		title: 'LiveProto : the async PHP MTProto client for Telegram',
		badge: 'A new era of LiveProto',
		heading: 'Build with Telegram\'s protocol. The <em>async</em> PHP way.',
		text: 'A modern , fully asynchronous MTProto client for PHP. One library for bots and user accounts , with the whole Telegram API at your fingertips.',
		start: 'Get started',
		github: 'View on GitHub',
		cube: 'The LiveProto logo inside a glass cube',
		install: {
			label: 'Installation methods',
			composer: 'Composer',
			phar: 'Phar',
			docker: 'Docker',
			installer: 'Installer'
		},
		strip: [
			{ icon: 'zap',title: 'Pure PHP',text: 'No external runtime' },
			{ icon: 'refresh-cw',title: 'Async by design',text: 'Powered by Fibers' },
			{ icon: 'users',title: 'Bot & user accounts',text: 'Full MTProto support' },
			{ icon: 'database',title: 'Session storage',text: 'Persistent sessions' },
			{ icon: 'shield-check',title: 'Reliable networking',text: 'Reconnect & resend' }
		],
		features: {
			eyebrow: 'Capabilities',
			heading: 'Everything you need to speak MTProto',
			text: 'LiveProto takes care of the protocol , the sessions and the network , so your code stays about what your bot or client actually does.',
			items: [
				{ icon: 'layers',title: 'Full MTProto protocol',text: 'A complete implementation of Telegram\'s low level protocol : key exchange , encryption , transports and the TL layer are handled for you.',link: 'vs',action: 'MTProto vs Bot API' },
				{ icon: 'zap',title: 'Asynchronous I/O',text: 'Built on PHP Fibers with Asyncio and optional Swoole coroutines. Requests never block each other , downloads and uploads run in parallel.',link: 'configuration',action: 'Tune the client' },
				{ icon: 'bell',title: 'Expressive update handlers',text: 'Subscribe with attributes , closures or class methods and narrow updates down with composable filters like <code dir="ltr">Incoming & IsPrivate</code>.',link: 'handlers',action: 'Handle updates' },
				{ icon: 'database',title: 'Sessions wherever you want',text: 'MySQL , PostgreSQL , MongoDB , Redis , SQLite , string , text or memory. Every database uses a native asynchronous driver , without PDO.',link: 'database',action: 'Pick a database' },
				{ icon: 'network',title: 'A connection that heals itself',text: 'Lost sockets reconnect with backoff , pending requests are resent safely with the same message id and missed updates are fetched again.',link: 'connection',action: 'How reconnection works' },
				{ icon: 'route',title: 'Every kind of proxy',text: 'SOCKS5 , SOCKS4 , HTTP and HTTPS proxies , TLS variants and MTProxy with plain , <code dir="ltr">dd</code> or fake TLS secrets , set with a single call.',link: 'configuration#proxy',action: 'Proxy settings' },
				{ icon: 'key-round',title: 'Authorization made simple',text: 'Log in as a user with phone , code and password or as a bot with a token , from the CLI or the web , and keep the session for the next run.',link: 'authorization',action: 'Sign in' },
				{ icon: 'braces',title: 'Friendly and raw API together',text: 'Use bound methods such as <code dir="ltr">reply()</code> and <code dir="ltr">download()</code> , or call any raw Telegram method through chaining or dynamic invocation.',link: 'invoking',action: 'Invoke methods' },
				{ icon: 'gauge',title: 'Built for many accounts',text: 'Connection pools , media workers , flood wait handling and automatic peer caching keep memory and CPU low when you run a lot of sessions.',link: 'configuration',action: 'See the settings' }
			]
		},
		code: {
			eyebrow: 'Quick start',
			heading: 'From zero to your first message',
			text: 'Install the library , create a client and call Telegram. The same client works for a bot token and for a user account.',
			tabs: { message: 'Send a message',handlers: 'Handle updates',raw: 'Raw API',errors: 'Handle errors' },
			steps: [
				{ title: 'Install',text: 'Add the package with Composer , or load the single Phar file , or pull the Docker image.',link: 'installation' },
				{ title: 'Create a client',text: 'Choose a session name , a storage driver and your settings.',link: 'quickstart' },
				{ title: 'Talk to Telegram',text: 'Start the client , then invoke methods and subscribe to updates.',link: 'invoking' }
			],
			more: 'Read the quick start'
		},
		compare: {
			eyebrow: 'Why MTProto',
			heading: 'More than the HTTP Bot API',
			text: 'MTProto is the protocol the official Telegram apps speak. LiveProto gives PHP the same direct line to Telegram\'s servers.',
			rows: [
				{ title: 'Connection',mtproto: 'Stateful , long lived connection with pushed updates',http: 'Stateless HTTP requests , polling or webhooks' },
				{ title: 'Payloads',mtproto: 'Compact binary TL serialization',http: 'Verbose JSON over HTTP' },
				{ title: 'Features',mtproto: 'The full Telegram feature set , for users and bots',http: 'Official bot functionality only' },
				{ title: 'Large files',mtproto: 'Chunked , parallel , resumable transfers',http: 'Tighter size and throughput limits' }
			],
			mtproto: 'MTProto with LiveProto',
			http: 'HTTP Bot API',
			topic: 'Topic',
			more: 'Read the full comparison'
		},
		requirements: {
			heading: 'Requirements',
			items: ['PHP {php} or newer , 64 bit','The openssl , gmp , json , xml , dom , filter , hash , zlib and fileinfo extensions','Composer 2 , unless you use the Phar file','Optional : swoole , tgcrypto and pcntl for extra speed and signal handling']
		},
		ecosystem: {
			eyebrow: 'Ecosystem',
			heading: 'One family of libraries',
			items: [
				{ key: 'asyncio',icon: 'workflow',title: 'Asyncio',text: 'Modern async foundations for PHP. The event loop , streams , HTTP client and database drivers behind LiveProto.' },
				{ key: 'tl',icon: 'list-tree',title: 'TL Reference',text: 'Every raw method , constructor and type of the current layer , on its own separate website.' },
				{ key: 'tgcrypto',icon: 'lock',title: 'TgCrypto',text: 'An optional PHP extension that speeds up the encryption and decryption of MTProto.' },
				{ key: 'phptgcalls',icon: 'megaphone',title: 'PHPTgCalls',text: 'A PHP extension powered by Rust for Telegram voice and video calls.' }
			]
		},
		community: {
			eyebrow: 'Community',
			heading: 'Join our community',
			text: 'Users and the development team are usually on Telegram. Ask questions , share snippets and follow the news.',
			chat: 'Chat',
			chatText: 'Talk with other developers',
			news: 'News',
			newsText: 'Releases and announcements',
			snippets: 'Snippets',
			snippetsText: 'Ready to use code samples'
		},
		cta: {
			heading: 'Ready to build ?',
			text: 'Create your first client in a couple of minutes.',
			docs: 'Read the docs'
		}
	}
};
