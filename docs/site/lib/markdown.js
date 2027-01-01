import MarkdownIt from 'markdown-it';
import { full as emoji } from 'markdown-it-emoji';
import hljs from 'highlight.js/lib/common';
import { icon } from './icons.js';

const punctuation = /[\u2000-\u206F\u2E00-\u2E7F\u060C\u061B\u061F\\'!"#$%&()*+,./:;<=>?@[\]^`{|}~]/g;
const arabic = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/g;
const latin = /[A-Za-z\u00C0-\u024F\u0400-\u052F\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF]/g;

const alerts = {
	NOTE: 'note',
	INFO: 'note',
	TIP: 'tip',
	HINT: 'tip',
	SUCCESS: 'tip',
	IMPORTANT: 'important',
	WARNING: 'warning',
	CAUTION: 'danger',
	ATTENTION: 'danger',
	DANGER: 'danger'
};

const alertIcons = {
	note: 'info',
	tip: 'lightbulb',
	important: 'sparkles',
	warning: 'triangle-alert',
	danger: 'circle-alert'
};

const aliases = {
	sh: 'bash',
	shell: 'bash',
	zsh: 'bash',
	console: 'bash',
	html: 'xml',
	js: 'javascript',
	ts: 'typescript',
	yml: 'yaml',
	text: 'plaintext',
	txt: 'plaintext'
};

const extensions = {
	php: 'php',
	phar: 'php',
	js: 'javascript',
	json: 'json',
	sh: 'bash',
	yml: 'yaml',
	yaml: 'yaml',
	html: 'xml',
	xml: 'xml',
	css: 'css',
	sql: 'sql',
	md: 'markdown',
	ini: 'ini'
};

export function escape(text){
	return String(text).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

export function slugify(text){
	const slug = String(text).trim().toLowerCase().replace(/<[^>]+>/g,'').replace(punctuation,'').replace(/\s/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'').replace(/^(\d)/,'_$1');
	return slug === '' ? 'section' : slug;
}

export function count(text){
	const clean = String(text);
	return { arabic: (clean.match(arabic) || []).length,latin: (clean.match(latin) || []).length };
}

export function direction(text,base = 'rtl'){
	const total = count(text);
	if(total.arabic > 0 && (base === 'rtl' || total.arabic > total.latin)){
		return 'rtl';
	}
	return total.latin > 0 ? 'ltr' : null;
}

export function detect(source,share = 0.5){
	const clean = String(source).replace(/```[\s\S]*?```/g,' ').replace(/`[^`\n]*`/g,' ').replace(/<[^>]+>/g,' ').replace(/\]\([^)]*\)/g,']');
	const total = count(clean);
	return total.arabic > 0 && total.arabic / (total.arabic + total.latin) > share;
}

export function frontmatter(source){
	const match = source.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
	const data = {};
	if(match === null){
		return { data,body: source };
	}
	for(const line of match[1].split(/\r?\n/)){
		const pair = line.match(/^([A-Za-z_][\w-]*)\s*:\s*(.*)$/);
		if(pair === null){
			return { data: {},body: source };
		}
		data[pair[1].toLowerCase()] = pair[2].trim().replace(/^(['"])(.*)\1$/,'$2');
	}
	return { data,body: source.slice(match[0].length) };
}

export function includes(source){
	const found = [];
	const pattern = /\[([^\]]*)\]\(\s*(\S+?)\s+(['"]):include([^'"]*)\3\s*\)/g;
	let match;
	while((match = pattern.exec(source)) !== null){
		found.push(match[2]);
	}
	return found;
}

function plain(token){
	if(token.children === null){
		return token.content;
	}
	let text = '';
	for(const child of token.children){
		if(child.type === 'text' || child.type === 'code_inline' || child.type === 'emoji'){
			text += child.content;
		} else if(child.type === 'softbreak' || child.type === 'hardbreak'){
			text += ' ';
		} else if(child.type === 'image'){
			text += child.content;
		}
	}
	return text;
}

function prose(token){
	if(token.children === null){
		return token.content;
	}
	return token.children.filter((child) => child.type === 'text').map((child) => child.content).join(' ');
}

function flags(title){
	const result = {};
	for(const part of String(title).trim().split(/\s+/)){
		const match = part.match(/^:([\w-]+)(?:=(.*))?$/);
		if(match !== null){
			result[match[1]] = match[2] === undefined ? true : match[2];
		}
	}
	return result;
}

function lines(html){
	const open = [];
	const output = [];
	const rows = html.replace(/\n$/,'').split('\n');
	for(const row of rows){
		const prefix = open.join('');
		const pattern = /<span[^>]*>|<\/span>/g;
		let match;
		while((match = pattern.exec(row)) !== null){
			if(match[0] === '</span>'){
				open.pop();
			} else {
				open.push(match[0]);
			}
		}
		output.push('<span class="line">' + prefix + row + '</span>'.repeat(open.length) + '</span>');
	}
	return { html: output.join(''),total: rows.length };
}

function highlight(code,lang){
	const name = aliases[lang] || lang;
	if(name !== '' && hljs.getLanguage(name)){
		return hljs.highlight(code,{ language: name,ignoreIllegals: true }).value;
	}
	return escape(code);
}

function closing(tokens,index){
	const type = tokens[index].type.replace(/_open$/,'_close');
	for(let i = index + 1;i < tokens.length;i++){
		if(tokens[i].type === type && tokens[i].level === tokens[index].level){
			return i;
		}
	}
	return -1;
}

function callout(state,kind,title){
	const open = new state.Token('html_block','',0);
	const head = title ? '<p class="callout-title">' + escape(title) + '</p>' : '';
	open.content = '<div class="callout callout-' + kind + '" role="note"><span class="callout-icon">' + icon(alertIcons[kind]) + '</span><div class="callout-content">' + head;
	const close = new state.Token('html_block','',0);
	close.content = '</div></div>\n';
	return [open,close];
}

export function createRenderer(){
	const md = new MarkdownIt({ html: true,linkify: true });
	md.linkify.set({ fuzzyLink: false,fuzzyEmail: false });
	md.use(emoji,{ shortcuts: {} });

	md.core.ruler.push('includes',(state) => {
		const tokens = state.tokens;
		for(let i = 0;i < tokens.length - 2;i++){
			if(tokens[i].type !== 'paragraph_open' || tokens[i + 1].type !== 'inline'){
				continue;
			}
			const children = (tokens[i + 1].children || []).filter((child) => child.type !== 'softbreak' && (child.type !== 'text' || child.content.trim() !== ''));
			const link = children.find((child) => child.type === 'link_open');
			if(link === undefined || children[0] !== link || children[children.length - 1].type !== 'link_close'){
				continue;
			}
			const options = flags(link.attrGet('title') || '');
			if(options.include !== true){
				continue;
			}
			const href = link.attrGet('href');
			const loaded = state.env.includes ? state.env.includes.get(href) : undefined;
			if(loaded === undefined || loaded === null){
				link.attrs = link.attrs.filter((attr) => attr[0] !== 'title');
				continue;
			}
			const name = decodeURIComponent(href.split(/[?#]/)[0].split('/').pop());
			const extension = name.includes('.') ? name.split('.').pop().toLowerCase() : '';
			if(options.type === 'markdown' || (options.type === undefined && extension === 'md')){
				const nested = md.parse(loaded.content,state.env);
				tokens.splice(i,3,...nested);
				i += nested.length - 1;
				continue;
			}
			const fence = new state.Token('fence','code',0);
			fence.info = options.type && options.type !== 'code' ? options.type : (extensions[extension] || extension);
			fence.content = loaded.content.replace(/\r\n/g,'\n').replace(/\n*$/,'\n');
			fence.markup = '```';
			fence.block = true;
			fence.meta = { title: name,url: loaded.url };
			tokens.splice(i,3,fence);
		}
	});

	md.core.ruler.push('callouts',(state) => {
		const tokens = state.tokens;
		for(let i = 0;i < tokens.length;i++){
			if(tokens[i].type === 'paragraph_open' && tokens[i + 1].type === 'inline'){
				const inline = tokens[i + 1];
				const match = inline.content.match(/^([?!])>\s?/);
				const first = inline.children[0];
				if(match === null || first === undefined || first.type !== 'text' || first.content.startsWith(match[1] + '>') === false){
					continue;
				}
				first.content = first.content.replace(/^[?!]>\s?/,'');
				inline.content = inline.content.slice(match[0].length);
				const end = closing(tokens,i);
				const [open,close] = callout(state,match[1] === '?' ? 'tip' : 'warning');
				tokens.splice(end + 1,0,close);
				tokens.splice(i,0,open);
				i++;
			} else if(tokens[i].type === 'blockquote_open' && tokens[i + 1].type === 'paragraph_open' && tokens[i + 2].type === 'inline'){
				const inline = tokens[i + 2];
				const first = inline.children[0];
				if(first === undefined || first.type !== 'text'){
					continue;
				}
				const match = first.content.match(/^\[!([A-Za-z]+)\]\s*/);
				if(match === null || alerts[match[1].toUpperCase()] === undefined){
					continue;
				}
				const kind = alerts[match[1].toUpperCase()];
				first.content = first.content.slice(match[0].length);
				if(first.content === '' && inline.children[1] && inline.children[1].type === 'softbreak'){
					inline.children.splice(0,2);
				}
				inline.content = inline.content.replace(/^\[![A-Za-z]+\]\s*/,'');
				const end = closing(tokens,i);
				const labels = state.env.labels || {};
				const [open,close] = callout(state,kind,labels[kind] || match[1]);
				tokens.splice(end,1,close);
				tokens.splice(i,1,open);
			}
		}
	});

	md.core.ruler.push('tasks',(state) => {
		const tokens = state.tokens;
		for(let i = 0;i < tokens.length - 2;i++){
			if(tokens[i].type !== 'list_item_open' || tokens[i + 1].type !== 'paragraph_open' || tokens[i + 2].type !== 'inline'){
				continue;
			}
			const inline = tokens[i + 2];
			const first = inline.children[0];
			if(first === undefined || first.type !== 'text'){
				continue;
			}
			const match = first.content.match(/^\[([ xX])\]\s+/);
			if(match === null){
				continue;
			}
			const checked = match[1] !== ' ';
			const labels = state.env.labels || {};
			first.content = first.content.slice(match[0].length);
			const box = new state.Token('html_inline','',0);
			box.content = '<span class="task-box' + (checked ? ' is-checked' : '') + '" role="img" aria-label="' + escape(checked ? (labels.done || 'Done') : (labels.todo || 'Not done')) + '">' + (checked ? icon('check') : '') + '</span>';
			inline.children.unshift(box);
			tokens[i].attrJoin('class','task');
			for(let j = i - 1;j >= 0;j--){
				if((tokens[j].type === 'bullet_list_open' || tokens[j].type === 'ordered_list_open') && tokens[j].level === tokens[i].level - 1){
					if((tokens[j].attrGet('class') || '').includes('task-list') === false){
						tokens[j].attrJoin('class','task-list');
					}
					break;
				}
			}
		}
	});

	md.core.ruler.push('headings',(state) => {
		const tokens = state.tokens;
		const env = state.env;
		const used = new Map();
		const headings = [];
		const indexes = [];
		for(let i = 0;i < tokens.length;i++){
			if(tokens[i].type === 'heading_open' && tokens[i].level === 0){
				indexes.push(i);
			}
		}
		const levels = indexes.map((i) => Number(tokens[i].tag.slice(1)));
		const first = levels.indexOf(1);
		const second = levels.indexOf(1,first + 1);
		const titled = first === 0 && (second === -1 || second > 1);
		let shift = titled ? 0 : (levels.includes(1) ? 1 : 0);
		env.title = null;
		env.titleHtml = null;
		const remove = [];
		let depth = 1;
		indexes.forEach((index,position) => {
			const open = tokens[index];
			const inline = tokens[index + 1];
			const close = tokens[index + 2];
			let level = levels[position];
			const last = inline.children[inline.children.length - 1];
			let custom = null;
			if(last !== undefined && last.type === 'text'){
				const match = last.content.match(/\s*:id=([\w-]+)\s*$/);
				if(match !== null){
					custom = match[1];
					last.content = last.content.slice(0,match.index);
				}
			}
			const text = plain(inline).trim();
			if(titled && position === 0){
				env.title = text;
				env.titleHtml = md.renderer.renderInline(inline.children,md.options,env);
				remove.push(index);
				return;
			}
			if(titled && level === 1){
				shift = 1;
			}
			level = Math.min(6,level + shift);
			depth = Math.min(level,depth + 1);
			open.tag = close.tag = 'h' + depth;
			if(depth !== level){
				open.attrJoin('class','as-h' + level);
			}
			if(level > 4){
				return;
			}
			let id = custom || slugify(text);
			const seen = used.get(id);
			used.set(id,seen === undefined ? 0 : seen + 1);
			if(seen !== undefined){
				id = id + '-' + (seen + 1);
				used.set(id,0);
			}
			open.attrSet('id',id);
			close.meta = { id,text };
			headings.push({ level,id,text,html: md.renderer.renderInline(inline.children,md.options,env) });
		});
		for(const index of remove.reverse()){
			tokens.splice(index,3);
		}
		env.headings = headings;
	});

	md.core.ruler.push('direction',(state) => {
		const tokens = state.tokens;
		const base = state.env.dir || 'ltr';
		let depth = 0;
		const mark = (token,text) => {
			const found = direction(text,base);
			if(found !== null && found !== base){
				token.attrSet('dir',found);
			}
		};
		for(let i = 0;i < tokens.length;i++){
			const token = tokens[i];
			if(token.type === 'bullet_list_open' || token.type === 'ordered_list_open' || token.type === 'table_open'){
				if(depth === 0){
					const end = closing(tokens,i);
					let text = '';
					for(let j = i;j < end;j++){
						if(tokens[j].type === 'inline'){
							text += ' ' + prose(tokens[j]);
						}
					}
					mark(token,text);
				}
				depth++;
			} else if(token.type === 'bullet_list_close' || token.type === 'ordered_list_close' || token.type === 'table_close'){
				depth--;
			} else if(depth === 0 && (token.type === 'paragraph_open' || token.type === 'heading_open') && tokens[i + 1] && tokens[i + 1].type === 'inline'){
				mark(token,prose(tokens[i + 1]));
			} else if(token.type === 'html_block'){
				token.content = token.content.replace(/<summary(\s[^>]*)?>([\s\S]*?)<\/summary>/g,(all,attributes = '',text) => {
					const found = direction(text.replace(/<[^>]+>/g,' '),base);
					return found === null || found === base || /\sdir\s*=/.test(attributes) ? all : '<summary' + attributes + ' dir="' + found + '">' + text + '</summary>';
				});
			}
		}
	});

	md.core.ruler.push('sources',(state) => {
		const env = state.env;
		if(typeof env.resolve !== 'function'){
			return;
		}
		const rewrite = (html) => html.replace(/(<[a-zA-Z][^>]*?\s)(src|href)(\s*=\s*)(["'])(.*?)\4/g,(all,before,name,equal,quote,value) => {
			const resolved = env.resolve(value,name === 'src');
			return before + name + equal + quote + escape(resolved.href) + quote + (resolved.external && name === 'href' && /target\s*=/.test(all) === false ? ' target="_blank" rel="noopener"' : '');
		});
		for(const token of state.tokens){
			if(token.type === 'html_block'){
				token.content = rewrite(token.content);
			} else if(token.type === 'inline' && token.children){
				for(const child of token.children){
					if(child.type === 'html_inline'){
						child.content = rewrite(child.content);
					}
				}
			}
		}
	});

	md.renderer.rules.link_open = (tokens,index,options,env,self) => {
		const token = tokens[index];
		const title = token.attrGet('title');
		const extra = title !== null && title.trim().startsWith(':') ? flags(title) : {};
		if(title !== null && title.trim().startsWith(':')){
			token.attrs = token.attrs.filter((attr) => attr[0] !== 'title');
		}
		const href = token.attrGet('href') || '';
		const resolved = typeof env.resolve === 'function' && extra.ignore !== true ? env.resolve(href,false) : { href,external: /^[a-z][a-z0-9+.-]*:/i.test(href) };
		token.attrSet('href',resolved.href);
		if(resolved.external || extra.target === '_blank'){
			token.attrSet('target','_blank');
			token.attrSet('rel','noopener');
			token.attrJoin('class','external');
		}
		if(typeof extra.class === 'string'){
			token.attrJoin('class',extra.class);
		}
		if(typeof extra.id === 'string'){
			token.attrSet('id',extra.id);
		}
		return self.renderToken(tokens,index,options);
	};

	md.renderer.rules.image = (tokens,index,options,env,self) => {
		const token = tokens[index];
		const title = token.attrGet('title');
		if(title !== null && title.trim().startsWith(':')){
			const extra = flags(title);
			token.attrs = token.attrs.filter((attr) => attr[0] !== 'title');
			if(typeof extra.size === 'string'){
				const [width,height] = extra.size.split('x');
				token.attrSet('width',width);
				if(height){
					token.attrSet('height',height);
				}
			}
			if(typeof extra.class === 'string'){
				token.attrJoin('class',extra.class);
			}
			if(typeof extra.id === 'string'){
				token.attrSet('id',extra.id);
			}
		}
		if(typeof env.resolve === 'function'){
			token.attrSet('src',env.resolve(token.attrGet('src') || '',true).href);
		}
		token.attrSet('alt',self.renderInlineAsText(token.children,options,env));
		token.attrSet('loading','lazy');
		token.attrSet('decoding','async');
		return self.renderToken(tokens,index,options);
	};

	md.renderer.rules.heading_close = (tokens,index,options,env,self) => {
		const token = tokens[index];
		const labels = env.labels || {};
		const anchor = token.meta ? '<a class="heading-anchor" href="#' + escape(token.meta.id) + '" aria-label="' + escape((labels.anchor || 'Link to this section') + ' : ' + token.meta.text) + '">' + icon('hash') + '</a>' : '';
		return anchor + self.renderToken(tokens,index,options);
	};

	md.renderer.rules.table_open = (tokens,index,options,env,self) => {
		env.tables = (env.tables || 0) + 1;
		return '<div class="table-wrap" tabindex="0" role="region" aria-label="' + escape(((env.labels || {}).table || 'Table') + ' ' + env.tables) + '">' + self.renderToken(tokens,index,options);
	};
	md.renderer.rules.table_close = (tokens,index,options,env,self) => self.renderToken(tokens,index,options) + '</div>';

	md.renderer.rules.code_inline = (tokens,index) => '<code dir="ltr" translate="no">' + escape(tokens[index].content) + '</code>';

	md.renderer.rules.code_block = (tokens,index,options,env) => block(tokens[index].content,'',null,env);

	md.renderer.rules.fence = (tokens,index,options,env) => {
		const token = tokens[index];
		const lang = token.info.trim().split(/\s+/)[0].toLowerCase();
		if(lang === 'mermaid'){
			env.mermaid = true;
			return '<figure class="diagram"><pre class="mermaid" dir="ltr">' + escape(token.content) + '</pre></figure>\n';
		}
		return block(token.content,lang,token.meta,env);
	};

	function block(content,lang,meta,env){
		const labels = env.labels || {};
		const rendered = lines(highlight(content,lang));
		const single = rendered.total === 1 && meta === null;
		const name = aliases[lang] || lang;
		const title = meta && meta.title ? meta.title : (name === 'plaintext' ? '' : lang);
		const source = meta && meta.url ? '<a class="code-source external" href="' + escape(meta.url) + '" target="_blank" rel="noopener" aria-label="' + escape(labels.source || 'View source') + '">' + icon('external-link') + '</a>' : '';
		const copy = '<button class="code-copy" type="button" data-copy aria-label="' + escape(labels.copy || 'Copy') + '">' + icon('copy') + icon('check') + '<span>' + escape(labels.copy || 'Copy') + '</span></button>';
		const head = single ? '' : '<div class="code-head"><span class="code-title">' + (meta && meta.title ? icon('file-code-2') : '') + '<span>' + escape(title) + '</span></span><span class="code-actions">' + source + copy + '</span></div>';
		const classes = ['code',single ? 'code-single' : '',rendered.total > 1 ? 'code-numbered' : '',name === 'bash' ? 'code-shell' : ''].filter(Boolean).join(' ');
		return '<div class="' + classes + '" dir="ltr" data-lang="' + escape(lang) + '">' + head + '<pre tabindex="0" translate="no"><code class="hljs' + (name ? ' language-' + escape(name) : '') + '">' + rendered.html + '</code></pre>' + (single ? copy : '') + '</div>\n';
	}

	function sections(tokens,title){
		const list = [{ id: '',heading: title || '',level: 1,blocks: [] }];
		let current = list[0];
		for(let i = 0;i < tokens.length;i++){
			const token = tokens[i];
			if(token.type === 'heading_open'){
				const id = token.attrGet('id');
				const text = plain(tokens[i + 1]).trim();
				if(id !== null){
					current = { id,heading: text,level: Number(token.tag.slice(1)),blocks: [] };
					list.push(current);
				} else {
					current.blocks.push(text);
				}
				i++;
			} else if(token.type === 'inline'){
				const text = plain(token).replace(/\s+/g,' ').trim();
				if(text !== ''){
					current.blocks.push(text);
				}
			} else if(token.type === 'fence' || token.type === 'code_block'){
				if(token.info.trim().toLowerCase() !== 'mermaid'){
					current.blocks.push(token.content.replace(/\s+/g,' ').trim());
				}
			} else if(token.type === 'html_block'){
				const text = token.content.replace(/<svg[\s\S]*?<\/svg>/g,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
				if(text !== ''){
					current.blocks.push(text);
				}
			}
		}
		return list.filter((section) => section.heading !== '' || section.blocks.length > 0);
	}

	function render(source,env){
		const tokens = md.parse(source,env);
		const html = md.renderer.render(tokens,md.options,env);
		const lead = tokens.findIndex((token) => token.type === 'paragraph_open' && token.level === 0);
		const description = lead === -1 ? '' : plain(tokens[lead + 1]).replace(/\s+/g,' ').trim();
		return { html,title: env.title,titleHtml: env.titleHtml,headings: env.headings || [],sections: sections(tokens,env.title),description,mermaid: env.mermaid === true };
	}

	function tree(source){
		const tokens = md.parse(source,{});
		const walk = (start,end) => {
			const nodes = [];
			for(let i = start;i < end;i++){
				if(tokens[i].type !== 'list_item_open'){
					continue;
				}
				const stop = closing(tokens,i);
				const node = { label: '',href: null,children: [] };
				for(let j = i + 1;j < stop;j++){
					if(tokens[j].type === 'inline' && node.label === ''){
						const link = tokens[j].children.find((child) => child.type === 'link_open');
						node.label = plain(tokens[j]).trim();
						node.href = link === undefined ? null : link.attrGet('href');
					} else if(tokens[j].type === 'bullet_list_open' || tokens[j].type === 'ordered_list_open'){
						const close = closing(tokens,j);
						node.children = walk(j + 1,close);
						j = close;
					}
				}
				nodes.push(node);
				i = stop;
			}
			return nodes;
		};
		const first = tokens.findIndex((token) => token.type === 'bullet_list_open' || token.type === 'ordered_list_open');
		return first === -1 ? [] : walk(first + 1,closing(tokens,first));
	}

	function inline(source,env = {}){
		return md.renderInline(source,env);
	}

	return { render,tree,inline,highlight,lines };
}
