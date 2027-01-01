import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';
import config from './config.js';
import { createRenderer,escape } from './lib/markdown.js';
import { load,routes,route,home,preload,createResolver,sidebar,flatten } from './lib/content.js';
import { doc,missing } from './lib/templates.js';
import { landing } from './lib/home.js';
import { icon } from './lib/icons.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here,'..');
const output = path.join(root,'dist');
const modules = path.join(root,'node_modules');
const args = process.argv.slice(2);
const base = (process.env.BASE_PATH || '/').replace(/\/?$/,'/');
const languages = Object.keys(config.languages);
const styles = ['tokens.css','base.css','layout.css','prose.css','search.css','home.css','interact.css'];
const fonts = [
	{ module: '@fontsource-variable/inter',sheet: 'wght.css',files: ['inter-latin-wght-normal.woff2','inter-latin-ext-wght-normal.woff2','inter-cyrillic-wght-normal.woff2','inter-cyrillic-ext-wght-normal.woff2'] },
	{ module: '@fontsource-variable/inter',sheet: 'wght-italic.css',files: ['inter-latin-wght-italic.woff2','inter-cyrillic-wght-italic.woff2'] },
	{ module: '@fontsource-variable/vazirmatn',sheet: 'wght.css',files: ['vazirmatn-arabic-wght-normal.woff2'] },
	{ module: '@fontsource-variable/jetbrains-mono',sheet: 'wght.css',files: ['jetbrains-mono-latin-wght-normal.woff2','jetbrains-mono-latin-ext-wght-normal.woff2','jetbrains-mono-cyrillic-wght-normal.woff2'] }
];

let version = null;

function write(file,content){
	const target = path.join(output,file);
	fs.mkdirSync(path.dirname(target),{ recursive: true });
	fs.writeFileSync(target,content);
}

function emit(name,content){
	const hash = crypto.createHash('sha256').update(content).digest('hex').slice(0,10);
	const extension = path.extname(name);
	const file = 'assets/' + name.slice(0,name.length - extension.length) + '.' + hash + extension;
	write(file,content);
	return base + file;
}

async function latest(){
	if(version !== null){
		return version;
	}
	version = config.version;
	if(process.env.LP_VERSION){
		version = process.env.LP_VERSION.replace(/^v/i,'');
		return version;
	}
	try {
		const response = await fetch('https://repo.packagist.org/p2/' + config.package + '.json',{ signal: AbortSignal.timeout(5000) });
		if(response.ok){
			const data = await response.json();
			const stable = data.packages[config.package].map((release) => release.version).find((name) => /^v?\d+(\.\d+)*$/.test(name));
			if(stable !== undefined){
				version = stable.replace(/^v/i,'');
			}
		}
	} catch(error){
		console.warn('The latest version could not be read from Packagist , using ' + version);
	}
	return version;
}

function typefaces(){
	const preloads = { ltr: [],rtl: [] };
	let css = '';
	for(const font of fonts){
		const directory = path.join(modules,font.module);
		const sheet = fs.readFileSync(path.join(directory,font.sheet),'utf8');
		const pattern = /@font-face\s*\{([^}]*)\}/g;
		let match;
		while((match = pattern.exec(sheet)) !== null){
			const file = match[1].match(/url\(\.\/files\/([^)]+)\)/)[1];
			if(font.files.includes(file) === false){
				continue;
			}
			const url = emit('fonts/' + file,fs.readFileSync(path.join(directory,'files',file)));
			css += '@font-face{' + match[1].replace(/url\(\.\/files\/[^)]+\)/,'url(' + url + ')').replace(/\s+/g,' ').trim() + '}\n';
			if(file === 'inter-latin-wght-normal.woff2'){
				preloads.ltr.push(url);
				preloads.rtl.push(url);
			} else if(file === 'vazirmatn-arabic-wght-normal.woff2'){
				preloads.rtl.unshift(url);
			}
		}
	}
	return { css,preloads };
}

async function bundle(){
	const faces = typefaces();
	const source = faces.css + styles.map((file) => fs.readFileSync(path.join(here,'theme',file),'utf8')).join('\n');
	const css = await esbuild.transform(source,{ loader: 'css',minify: true,target: ['chrome109','firefox115','safari16'] });
	const scripts = await esbuild.build({ entryPoints: [path.join(here,'client','app.js'),path.join(here,'client','search.js')],bundle: true,minify: true,format: 'iife',target: ['es2020'],write: false,outdir: 'out',legalComments: 'none' });
	const find = (name) => scripts.outputFiles.find((file) => path.basename(file.path) === name).text;
	return {
		css: emit('site.css',css.code),
		js: emit('app.js',find('app.js')),
		search: emit('search.js',find('search.js')),
		mermaid: emit('mermaid.js',fs.readFileSync(path.join(modules,'mermaid','dist','mermaid.min.js'))),
		preload: faces.preloads,
		index: {}
	};
}

function chunks(blocks,limit){
	const list = [];
	let current = '';
	for(const block of blocks){
		if(current !== '' && current.length + block.length > limit){
			list.push(current);
			current = '';
		}
		if(block.length > limit * 2){
			for(let i = 0;i < block.length;i += limit * 2){
				list.push(block.slice(i,i + limit * 2));
			}
			continue;
		}
		current += (current === '' ? '' : ' \u2022 ') + block;
	}
	if(current !== ''){
		list.push(current);
	}
	return list;
}

function catalogue(pages){
	const list = [];
	const entries = [];
	const icons = {};
	pages.forEach((page,position) => {
		const name = config.icons[page.slug] || 'file-text';
		icons[name] = icon(name);
		list.push({ u: page.url,t: page.label,g: page.group !== null && page.group.label ? page.group.label : '',i: name });
		for(const section of page.sections){
			const parts = chunks(section.blocks,480);
			if(parts.length === 0){
				parts.push('');
			}
			for(const part of parts){
				entries.push([position,section.id,section.id === '' ? page.title : section.heading,part]);
			}
		}
	});
	icons.hash = icon('hash');
	icons.enter = icon('arrow-right','flip');
	icons.clock = icon('history');
	const suggest = config.suggestions.map((slug) => pages.findIndex((page) => page.slug === slug)).filter((position) => position !== -1);
	return JSON.stringify({ pages: list,entries,icons,suggest });
}

async function build(){
	const started = Date.now();
	fs.rmSync(output,{ recursive: true,force: true });
	fs.mkdirSync(output,{ recursive: true });
	const site = load(root);
	const markdown = createRenderer();
	const assets = await bundle();
	const release = await latest();
	const locales = {};
	const included = new Map();
	for(const locale of languages){
		const t = (await import('./locales/' + locale + '.js')).default;
		const pages = [];
		for(const entry of routes(site,locale)){
			if(included.has(entry.doc.source) === false){
				included.set(entry.doc.source,await preload(site,entry.doc));
			}
			const env = { resolve: createResolver(site,base,locale,entry.doc),includes: included.get(entry.doc.source),labels: t.labels,dir: entry.doc.dir };
			const rendered = markdown.render(entry.doc.body,env);
			pages.push({ ...rendered,slug: entry.slug,source: entry.doc.source,language: entry.doc.language,dir: entry.doc.dir,fallback: entry.fallback,data: entry.doc.data,url: route(base,locale,entry.slug) });
		}
		const navigation = sidebar(site,base,locale,markdown,{ docs: t.nav.docs,more: t.nav.more });
		const order = flatten(navigation);
		const titles = new Map();
		for(const page of pages){
			const listed = order.find((item) => item.node.slug === page.slug);
			page.group = listed === undefined ? null : listed.group;
			page.title = page.data.title || page.title || (listed !== undefined && listed.node.label) || (page.slug === config.index ? t.doc.overview : page.slug);
			page.label = (listed !== undefined && listed.node.label) || (page.slug === config.index ? t.doc.overview : page.title);
			page.description = page.data.description || page.description.slice(0,180);
			titles.set(page.slug,page.label);
		}
		pages.sort((a,b) => {
			const left = order.findIndex((item) => item.node.slug === a.slug);
			const right = order.findIndex((item) => item.node.slug === b.slug);
			return (left === -1 ? Infinity : left) - (right === -1 ? Infinity : right);
		});
		pages.forEach((page,position) => {
			const link = (other) => other === undefined ? null : { href: other.url,label: other.label };
			page.previous = link(pages[position - 1]);
			page.next = link(pages[position + 1]);
		});
		assets.index[locale] = emit('search-' + locale + '.json',catalogue(pages));
		locales[locale] = { t,pages,navigation,titles };
	}
	const common = (locale) => ({ base,locale,dir: config.languages[locale].dir,t: locales[locale].t,assets,version: release,sidebar: locales[locale].navigation,titles: locales[locale].titles,markdown });
	const urls = [];
	for(const locale of languages){
		const { t,pages } = locales[locale];
		for(const page of pages){
			const alternates = languages.map((language) => ({ locale: language,path: route(base,language,page.slug) }));
			write(locale + '/' + page.slug + '/index.html',doc({ ...common(locale),kind: 'doc',page,title: page.title,description: page.description,path: page.url,alternates }));
			urls.push(page.url);
		}
		const alternates = languages.map((language) => ({ locale: language,path: home(base,language) }));
		const html = landing({ ...common(locale),kind: 'home',description: t.site.description,path: home(base,locale),alternates });
		write(locale + '/index.html',html);
		if(locale === config.defaultLanguage){
			write('index.html',html);
		}
		urls.push(home(base,locale));
	}
	if(site.notFound !== null){
		const locale = config.defaultLanguage;
		const env = { resolve: createResolver(site,base,locale,site.notFound),includes: new Map(),labels: locales[locale].t.labels,dir: site.notFound.dir };
		const rendered = markdown.render('# ' + site.notFound.body.replace(/^\s*---\s*$/gm,'').trim().replace(/^#+\s*/,''),env);
		const alternates = languages.map((language) => ({ locale: language,path: home(base,language) }));
		write('404.html',missing({ ...common(locale),kind: 'error',page: rendered,title: '404',description: locales[locale].t.error.text,path: base + '404.html',alternates }));
	}
	for(const file of site.statics){
		write(file,fs.readFileSync(path.join(root,file)));
	}
	const origin = config.url.replace(/\/$/,'');
	write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + [...new Set(urls)].map((url) => '\t<url><loc>' + escape(origin + url) + '</loc></url>').join('\n') + '\n</urlset>\n');
	write('robots.txt','User-agent: *\nAllow: /\n\nSitemap: ' + origin + '/sitemap.xml\n');
	for(const link of site.links){
		if(link.anchor === ''){
			continue;
		}
		const target = locales[link.locale].pages.find((page) => page.slug === link.slug);
		if(target !== undefined && target.headings.some((heading) => heading.id === link.anchor) === false){
			site.warnings.push('The anchor #' + link.anchor + ' of the link ' + link.href + ' in ' + link.from + ' does not exist in ' + target.source);
		}
	}
	for(const warning of new Set(site.warnings)){
		console.warn('warning : ' + warning);
	}
	const total = languages.reduce((sum,locale) => sum + locales[locale].pages.length,0);
	console.log('Built ' + total + ' pages in ' + languages.length + ' languages , version ' + release + ' , ' + (Date.now() - started) + ' ms');
}

function serve(port){
	const types = { '.html': 'text/html; charset=utf-8','.css': 'text/css; charset=utf-8','.js': 'text/javascript; charset=utf-8','.json': 'application/json; charset=utf-8','.svg': 'image/svg+xml','.png': 'image/png','.jpg': 'image/jpeg','.ico': 'image/x-icon','.woff2': 'font/woff2','.xml': 'application/xml','.txt': 'text/plain; charset=utf-8' };
	const server = http.createServer((request,response) => {
		let pathname = decodeURIComponent(new URL(request.url,'http://localhost').pathname);
		if(pathname.startsWith(base)){
			pathname = '/' + pathname.slice(base.length);
		}
		let file = path.join(output,path.normalize(pathname));
		if(file.startsWith(output) === false){
			response.writeHead(403).end();
			return;
		}
		if(fs.existsSync(file) && fs.statSync(file).isDirectory()){
			if(pathname.endsWith('/') === false){
				response.writeHead(308,{ Location: request.url.replace(/(\?|$)/,'/$1') }).end();
				return;
			}
			file = path.join(file,'index.html');
		}
		if(fs.existsSync(file) === false){
			const fallback = path.join(output,'404.html');
			response.writeHead(404,{ 'Content-Type': types['.html'] }).end(fs.existsSync(fallback) ? fs.readFileSync(fallback) : 'Not Found');
			return;
		}
		response.writeHead(200,{ 'Content-Type': types[path.extname(file)] || 'application/octet-stream','Cache-Control': 'no-cache' }).end(fs.readFileSync(file));
	});
	server.listen(port,() => console.log('Serving on http://localhost:' + port + base));
}

function watch(){
	let timer = null;
	let running = false;
	const run = async() => {
		if(running){
			timer = setTimeout(run,200);
			return;
		}
		running = true;
		try {
			await build();
		} catch(error){
			console.error(error);
		}
		running = false;
	};
	fs.watch(root,{ recursive: true },(event,file) => {
		if(file === null || /^(dist|node_modules|\.git)([\\/]|$)/.test(file)){
			return;
		}
		clearTimeout(timer);
		timer = setTimeout(run,150);
	});
}

await build();

if(args.includes('--serve')){
	const index = args.indexOf('--port');
	serve(index === -1 ? Number(process.env.PORT || 4173) : Number(args[index + 1]));
}

if(args.includes('--watch')){
	watch();
}
