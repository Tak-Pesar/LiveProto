import fs from 'node:fs';
import path from 'node:path';
import config from '../config.js';
import { frontmatter,detect,slugify,includes } from './markdown.js';

const ignored = new Set(['node_modules','dist','site','.git','.vercel']);
const languages = Object.keys(config.languages);
const fallbackLanguage = config.defaultLanguage;
const rightToLeft = languages.find((language) => config.languages[language].dir === 'rtl');

export function walk(root,directory = ''){
	const found = [];
	for(const entry of fs.readdirSync(path.join(root,directory),{ withFileTypes: true })){
		const relative = directory === '' ? entry.name : directory + '/' + entry.name;
		if(entry.isDirectory()){
			if(directory !== '' || ignored.has(entry.name) === false){
				found.push(...walk(root,relative));
			}
		} else if(entry.isFile()){
			found.push(relative);
		}
	}
	return found.sort();
}

function document(root,source,lang,slug){
	const raw = fs.readFileSync(path.join(root,source),'utf8').replace(/\r\n/g,'\n');
	const { data,body } = frontmatter(raw);
	const written = detect(body,lang === rightToLeft ? 0.25 : 0.5) ? (rightToLeft || fallbackLanguage) : (lang !== null && config.languages[lang].dir === 'ltr' ? lang : fallbackLanguage);
	const language = languages.includes(data.lang) ? data.lang : written;
	const dir = data.dir === 'rtl' || data.dir === 'ltr' ? data.dir : config.languages[language].dir;
	return { source,lang,slug,data,body,language,dir };
}

export function load(root){
	const site = { root,pages: {},shared: new Map(),partials: new Map(),statics: new Set(),notFound: null,links: [],warnings: [] };
	for(const language of languages){
		site.pages[language] = new Map();
	}
	for(const file of walk(root)){
		const parts = file.split('/');
		const name = parts[parts.length - 1];
		const markdown = /\.md$/i.test(name);
		if(markdown === false){
			if(parts.length > 1 && (parts[0].startsWith('_') || languages.includes(parts[0]))){
				site.statics.add(file);
			}
			continue;
		}
		if(parts.length === 1){
			if(file === config.notFound){
				site.notFound = document(root,file,null,'404');
			} else if(config.shared[file] !== undefined){
				site.shared.set(config.shared[file],document(root,file,null,config.shared[file]));
			} else if(name.startsWith('_') || /^(navbar|sidebar|coverpage)\.md$/i.test(name)){
				site.partials.set(file,fs.readFileSync(path.join(root,file),'utf8'));
			} else {
				const slug = name.replace(/\.md$/i,'').toLowerCase();
				site.shared.set(slug,document(root,file,null,slug));
			}
			continue;
		}
		if(languages.includes(parts[0]) === false){
			continue;
		}
		if(name.startsWith('_')){
			site.partials.set(file,fs.readFileSync(path.join(root,file),'utf8'));
			continue;
		}
		let slug = parts.slice(1).join('/').replace(/\.md$/i,'');
		if(/^readme$/i.test(slug)){
			slug = config.index;
		} else {
			slug = slug.replace(/\/readme$/i,'');
		}
		site.pages[parts[0]].set(slug,document(root,file,parts[0],slug));
	}
	site.slugs = new Set([...site.pages[fallbackLanguage].keys(),...site.shared.keys()]);
	for(const language of languages){
		for(const slug of site.pages[language].keys()){
			site.slugs.add(slug);
		}
	}
	return site;
}

export function routes(site,locale){
	const list = [];
	for(const slug of site.slugs){
		const own = site.pages[locale].get(slug);
		const doc = own || site.shared.get(slug) || site.pages[fallbackLanguage].get(slug);
		if(doc === undefined){
			continue;
		}
		list.push({ slug,doc,fallback: own === undefined && doc.language !== locale });
	}
	return list;
}

export function route(base,locale,slug){
	return base + locale + '/' + slug + '/';
}

export function home(base,locale){
	return locale === fallbackLanguage ? base : base + locale + '/';
}

function local(site,url){
	for(const source of config.localSources){
		const match = url.match(source.pattern);
		if(match !== null){
			const relative = path.posix.normalize(source.base + '/' + match[1].split(/[?#]/)[0]);
			if(fs.existsSync(path.join(site.root,relative))){
				return relative;
			}
		}
	}
	return null;
}

export async function preload(site,doc){
	const loaded = new Map();
	for(const href of includes(doc.body)){
		let content = null;
		let url = href;
		const relative = /^https?:\/\//i.test(href) ? local(site,href) : [href.replace(/^\//,''),path.posix.join(path.posix.dirname(doc.source),href)].find((candidate) => fs.existsSync(path.join(site.root,candidate))) || null;
		if(relative !== null){
			content = fs.readFileSync(path.join(site.root,relative),'utf8');
			url = config.repo + '/blob/' + config.branch + '/' + path.posix.normalize(config.docsPath + '/' + relative);
		} else if(/^https?:\/\//i.test(href)){
			try {
				const response = await fetch(href,{ signal: AbortSignal.timeout(10000) });
				if(response.ok){
					content = await response.text();
				}
			} catch(error){
				site.warnings.push('The include ' + href + ' of ' + doc.source + ' could not be fetched');
			}
		}
		if(content === null){
			site.warnings.push('The include ' + href + ' of ' + doc.source + ' was not found , it is shown as a link');
		}
		loaded.set(href,content === null ? null : { content,url });
	}
	return loaded;
}

export function createResolver(site,base,locale,doc){
	const origin = config.url.replace(/\/$/,'');
	const prefix = new RegExp('^/?(?:' + languages.join('|') + ')/(?=[a-z][a-z0-9+.-]*://)','i');
	return function resolve(href,asset){
		let value = String(href).trim();
		if(value === ''){
			return { href: value,external: false };
		}
		if(value.startsWith('#') && value.startsWith('#/') === false){
			return { href: '#' + slugify(decode(value.slice(1))),external: false };
		}
		value = value.replace(prefix,'');
		if(value.toLowerCase().startsWith(origin.toLowerCase() + '/#/')){
			value = value.slice(origin.length + 2);
		} else if(value.startsWith('#/')){
			value = value.slice(1);
		}
		if(/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(value)){
			if(asset){
				const relative = local(site,value);
				if(relative !== null && relative.startsWith('..') === false && site.statics.has(relative)){
					return { href: base + relative,external: false };
				}
			}
			return { href: value,external: /^(?:https?:)?\/\//i.test(value) };
		}
		let [target,hash] = value.split('#');
		const query = target.match(/\?(?:.*&)?id=([^&]+)/);
		if(query !== null){
			hash = query[1];
		}
		target = decode(target.split('?')[0]);
		const anchor = hash === undefined || hash === '' ? '' : '#' + slugify(decode(hash));
		const candidates = target.startsWith('/') ? [target.slice(1)] : [target,path.posix.join(path.posix.dirname(doc.source),target)];
		for(const candidate of candidates){
			const normal = path.posix.normalize(candidate);
			if(site.statics.has(normal)){
				return { href: base + normal,external: false };
			}
			let clean = normal.replace(/\.md$/i,'').replace(/\/$/,'');
			const parts = clean.split('/');
			if(languages.includes(parts[0])){
				clean = parts.slice(1).join('/');
			}
			if(clean === '' || clean === '.' || /^readme$/i.test(clean)){
				clean = config.index;
			}
			clean = clean.replace(/\/readme$/i,'');
			const shared = config.shared[clean] || config.shared[clean + '.md'] || config.shared[clean.toUpperCase() + '.md'];
			const slug = site.slugs.has(clean) ? clean : (shared !== undefined ? shared : (site.slugs.has(clean.toLowerCase()) ? clean.toLowerCase() : null));
			if(slug !== null){
				site.links.push({ from: doc.source,locale,slug,anchor: anchor.slice(1),href });
				return { href: route(base,locale,slug) + anchor,external: false,slug };
			}
		}
		site.warnings.push('The link ' + href + ' of ' + doc.source + ' does not match any page');
		return { href: value,external: false };
	};
}

function decode(value){
	try {
		return decodeURIComponent(value);
	} catch(error){
		return value;
	}
}

export function sidebar(site,base,locale,markdown,labels){
	const file = site.partials.has(locale + '/_sidebar.md') ? locale + '/_sidebar.md' : fallbackLanguage + '/_sidebar.md';
	const source = site.partials.get(file) || '';
	const resolve = createResolver(site,base,locale,{ source: file });
	const listed = new Set();
	let counter = 0;
	const convert = (node) => {
		const item = { id: 'nav-' + (counter++),label: node.label,href: null,slug: null,external: false,children: node.children.map(convert) };
		if(node.href !== null){
			const resolved = resolve(node.href,false);
			item.href = resolved.href;
			item.external = resolved.external;
			item.slug = resolved.slug || null;
			if(item.slug !== null){
				listed.add(item.slug);
			}
		}
		return item;
	};
	const nodes = markdown.tree(source).map(convert);
	const groups = nodes.filter((node) => node.children.length > 0);
	const loose = nodes.filter((node) => node.children.length === 0 && node.href !== null);
	const available = routes(site,locale).map((entry) => entry.slug);
	const missing = available.filter((slug) => listed.has(slug) === false).sort();
	const leaf = (slug) => ({ id: 'nav-' + (counter++),label: null,href: route(base,locale,slug),slug,external: false,children: [] });
	if(missing.includes(config.index)){
		if(groups.length === 0){
			groups.push({ id: 'nav-' + (counter++),label: labels.docs,href: null,slug: null,external: false,children: [] });
		}
		groups[0].children.unshift(leaf(config.index));
	}
	const extra = [...missing.filter((slug) => slug !== config.index).map(leaf),...loose];
	if(extra.length > 0){
		groups.push({ id: 'nav-' + (counter++),label: labels.more,href: null,slug: null,external: false,children: extra });
	}
	return groups;
}

export function flatten(nodes,group = null){
	const list = [];
	for(const node of nodes){
		const parent = group === null ? node : group;
		if(node.slug !== null){
			list.push({ node,group: parent });
		}
		list.push(...flatten(node.children,parent));
	}
	return list;
}
