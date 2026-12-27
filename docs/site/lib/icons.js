import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..','..');
const cache = new Map();

function read(file){
	if(fs.existsSync(file) === false){
		throw new Error('Icon not found : ' + file);
	}
	return fs.readFileSync(file,'utf8');
}

export function icon(name,className = ''){
	const key = 'lucide:' + name;
	if(cache.has(key) === false){
		const svg = read(path.join(root,'node_modules','lucide-static','icons',name + '.svg'));
		const body = svg.replace(/<!--[\s\S]*?-->/g,'').replace(/<svg[\s\S]*?>/,'').replace(/<\/svg>/,'').replace(/\s*\n\s*/g,' ').replace(/\s+\/>/g,'/>').trim();
		cache.set(key,body);
	}
	const classes = ['icon','icon-' + name,className].filter(Boolean).join(' ');
	return '<svg class="' + classes + '" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + cache.get(key) + '</svg>';
}

export function brand(name,className = ''){
	const key = 'brand:' + name;
	if(cache.has(key) === false){
		const svg = read(path.join(root,'node_modules','simple-icons','icons',name + '.svg'));
		const match = svg.match(/<path d="([^"]+)"/);
		cache.set(key,match[1]);
	}
	const classes = ['icon','icon-brand','icon-' + name,className].filter(Boolean).join(' ');
	return '<svg class="' + classes + '" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="' + cache.get(key) + '"/></svg>';
}

export function asset(file){
	const key = 'asset:' + file;
	if(cache.has(key) === false){
		const svg = read(path.join(root,file));
		cache.set(key,svg.replace(/<!--[\s\S]*?-->/g,'').replace(/\s*\n\s*/g,' ').trim());
	}
	return cache.get(key);
}
