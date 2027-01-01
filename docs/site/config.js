export default {
	name: 'LiveProto',
	url: 'https://docs.liveproto.dev',
	repo: 'https://github.com/TakNone/LiveProto',
	repoName: 'TakNone/LiveProto',
	branch: 'main',
	docsPath: 'docs',
	package: 'taknone/liveproto',
	version: '2.0',
	php: '8.4',
	license: 'MIT',
	author: 'TakNone',
	authorUrl: 'https://TakNone.t.me',
	since: 2025,
	tl: 'https://tl.liveproto.dev',
	defaultLanguage: 'en',
	languages: {
		en: { label: 'English',short: 'EN',dir: 'ltr' },
		fa: { label: 'فارسی',short: 'FA',dir: 'rtl' },
		zh: { label: '简体中文',short: 'ZH',dir: 'ltr' },
		ru: { label: 'Русский',short: 'RU',dir: 'ltr' }
	},
	community: {
		chat: 'https://t.me/LiveProtoChat',
		news: 'https://t.me/LiveProto',
		snippets: 'https://t.me/LiveProtoSnippets'
	},
	ecosystem: {
		asyncio: 'https://github.com/TakNone/Asyncio',
		bootstrapper: 'https://github.com/TakNone/Bootstrapper',
		tgcrypto: 'https://github.com/TakNone/tgcrypto',
		phptgcalls: 'https://github.com/TakNone/phptgcalls'
	},
	localSources: [
		{ pattern: /^https:\/\/raw\.githubusercontent\.com\/TakNone\/LiveProto\/(?:refs\/heads\/)?(?:main|master)\/docs\/(.+)$/i,base: '.' },
		{ pattern: /^https:\/\/raw\.githubusercontent\.com\/TakNone\/LiveProto\/(?:refs\/heads\/)?(?:main|master)\/(.+)$/i,base: '..' }
	],
	index: 'overview',
	shared: {
		'CHANGELOG.md': 'changelog'
	},
	notFound: '404.md',
	tocLevels: 2,
	tabs: [
		{ key: 'docs',page: 'overview',match: ['overview','examples','vs','testservers','tgcrypto','phptgcalls'] },
		{ key: 'start',page: 'quickstart',match: ['quickstart','installation','docker','configuration','connection','database','authorization','invoking','running'] },
		{ key: 'guides',page: 'objects',match: ['objects','concurrency','troubleshooting','glossary','architecture','development'] },
		{ key: 'api',page: 'methods',match: ['methods','bound','enums','handlers','errors','client'] },
		{ key: 'changelog',page: 'changelog',match: ['changelog'] }
	],
	icons: {
		overview: 'book-open',
		quickstart: 'rocket',
		installation: 'download',
		docker: 'container',
		examples: 'file-code-2',
		vs: 'scale',
		testservers: 'flask-conical',
		configuration: 'settings',
		connection: 'network',
		database: 'database',
		authorization: 'key-round',
		invoking: 'send',
		running: 'square-terminal',
		objects: 'boxes',
		concurrency: 'workflow',
		troubleshooting: 'life-buoy',
		glossary: 'book-a',
		architecture: 'blocks',
		development: 'git-branch',
		methods: 'braces',
		bound: 'link',
		enums: 'list-tree',
		handlers: 'bell',
		errors: 'triangle-alert',
		client: 'component',
		tgcrypto: 'lock',
		phptgcalls: 'megaphone',
		changelog: 'history'
	},
	suggestions: ['quickstart','configuration','handlers','methods','errors']
};
