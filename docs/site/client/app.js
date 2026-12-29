const root = document.documentElement;
const data = JSON.parse(document.getElementById('site-data').textContent);
const labels = data.labels;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

function store(area,key,value){
	try {
		if(value === undefined){
			return area.getItem(key);
		}
		area.setItem(key,value);
	} catch(error){
		return null;
	}
	return value;
}

function escape(text){
	return String(text).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function slug(text){
	return String(text).trim().toLowerCase().replace(/<[^>]+>/g,'').replace(/[\u2000-\u206F\u2E00-\u2E7F\u060C\u061B\u061F\\'!"#$%&()*+,./:;<=>?@[\]^`{|}~]/g,'').replace(/\s/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'').replace(/^(\d)/,'_$1');
}

function token(name){
	return getComputedStyle(root).getPropertyValue(name).trim();
}

function theme(){
	const buttons = document.querySelectorAll('[data-theme-toggle]');
	const meta = document.querySelector('meta[name="theme-color"]');
	const paint = () => {
		if(meta !== null){
			meta.setAttribute('content',token('--chrome'));
		}
	};
	const apply = (name) => {
		root.setAttribute('data-theme',name);
		buttons.forEach((button) => button.setAttribute('aria-pressed',String(name === 'light')));
		paint();
		document.dispatchEvent(new CustomEvent('themechange',{ detail: name }));
	};
	paint();
	buttons.forEach((button) => {
		button.setAttribute('aria-pressed',String(root.getAttribute('data-theme') === 'light'));
		button.addEventListener('click',() => {
			const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
			store(localStorage,'lp-theme',next);
			apply(next);
		});
	});
	window.addEventListener('storage',(event) => {
		if(event.key === 'lp-theme' && (event.newValue === 'light' || event.newValue === 'dark')){
			apply(event.newValue);
		}
	});
}

function drawer(){
	const sidebar = document.getElementById('sidebar');
	const scrim = document.querySelector('.scrim');
	const openers = document.querySelectorAll('[data-drawer]');
	if(sidebar === null){
		return;
	}
	let last = null;
	const set = (open) => {
		root.classList.toggle('drawer-open',open);
		scrim.hidden = open === false;
		openers.forEach((button) => button.setAttribute('aria-expanded',String(open)));
		if(open){
			last = document.activeElement;
			const target = sidebar.querySelector('[data-drawer-close]');
			if(target !== null){
				target.focus({ preventScroll: true });
			}
		} else if(last !== null){
			last.focus({ preventScroll: true });
			last = null;
		}
	};
	openers.forEach((button) => button.addEventListener('click',() => set(root.classList.contains('drawer-open') === false)));
	document.querySelectorAll('[data-drawer-close]').forEach((button) => button.addEventListener('click',() => set(false)));
	document.addEventListener('keydown',(event) => {
		if(event.key === 'Escape' && root.classList.contains('drawer-open')){
			set(false);
		}
	});
	window.matchMedia('(min-width: 1024px)').addEventListener('change',() => {
		if(root.classList.contains('drawer-open')){
			set(false);
		}
	});
}

function groups(){
	let saved = {};
	try {
		saved = JSON.parse(store(localStorage,'lp-groups') || '{}') || {};
	} catch(error){
		saved = {};
	}
	document.querySelectorAll('.group-toggle').forEach((button) => {
		const body = document.getElementById(button.getAttribute('aria-controls'));
		const key = data.locale + ':' + button.getAttribute('data-group');
		const holder = button.closest('li');
		const current = holder.querySelector('.is-active') !== null;
		const set = (open) => {
			button.setAttribute('aria-expanded',String(open));
			holder.classList.toggle('is-collapsed',open === false);
			body.inert = open === false;
		};
		set(current || saved[key] !== false);
		button.addEventListener('click',() => {
			const open = button.getAttribute('aria-expanded') !== 'true';
			set(open);
			saved[key] = open;
			store(localStorage,'lp-groups',JSON.stringify(saved));
		});
	});
	requestAnimationFrame(() => root.classList.add('is-ready'));
}

function scrolls(){
	const area = document.querySelector('[data-scroll="sidebar"]');
	if(area === null){
		return;
	}
	const saved = store(sessionStorage,'lp-sidebar');
	const active = area.querySelector('.is-active');
	if(saved !== null){
		area.scrollTop = Number(saved);
	}
	if(active !== null){
		const box = active.getBoundingClientRect();
		const frame = area.getBoundingClientRect();
		if(box.top < frame.top + 8 || box.bottom > frame.bottom - 8){
			area.scrollTop += box.top - frame.top - frame.height / 2 + box.height / 2;
		}
	}
	window.addEventListener('pagehide',() => store(sessionStorage,'lp-sidebar',String(area.scrollTop)));
}

function menus(){
	document.querySelectorAll('[data-menu]').forEach((button) => {
		const menu = document.getElementById(button.getAttribute('data-menu'));
		const set = (open) => {
			menu.hidden = open === false;
			button.setAttribute('aria-expanded',String(open));
		};
		button.addEventListener('click',(event) => {
			event.stopPropagation();
			set(menu.hidden);
			if(menu.hidden === false){
				const first = menu.querySelector('a');
				if(first !== null){
					first.focus();
				}
			}
		});
		document.addEventListener('click',(event) => {
			if(menu.hidden === false && menu.contains(event.target) === false){
				set(false);
			}
		});
		document.addEventListener('keydown',(event) => {
			if(event.key === 'Escape' && menu.hidden === false){
				set(false);
				button.focus();
			}
		});
	});
}

function clip(text,button){
	const done = () => {
		const label = button.querySelector('span');
		const previous = label === null ? null : label.textContent;
		button.classList.add('is-copied');
		if(label !== null){
			label.textContent = labels.copied;
		}
		setTimeout(() => {
			button.classList.remove('is-copied');
			if(label !== null){
				label.textContent = previous;
			}
		},1600);
	};
	if(navigator.clipboard && window.isSecureContext){
		navigator.clipboard.writeText(text).then(done).catch(() => {});
		return;
	}
	const area = document.createElement('textarea');
	area.value = text;
	area.setAttribute('readonly','');
	area.style.position = 'fixed';
	area.style.opacity = '0';
	document.body.appendChild(area);
	area.select();
	try {
		document.execCommand('copy');
		done();
	} catch(error){
	}
	area.remove();
}

function source(code){
	const rows = code.querySelectorAll('.line');
	if(rows.length === 0){
		return code.textContent;
	}
	return Array.from(rows).map((row) => row.textContent).join('\n');
}

function copies(){
	document.addEventListener('click',(event) => {
		const button = event.target.closest('[data-copy]');
		if(button === null){
			return;
		}
		const holder = button.getAttribute('data-copy') === 'window' ? button.closest('[data-tabs]').querySelector('[role="tabpanel"]:not([hidden])') : button.closest('.code, .install-panel');
		const code = holder === null ? null : holder.querySelector('code');
		if(code !== null){
			clip(source(code),button);
		}
	});
}

function tabs(){
	document.querySelectorAll('[data-tabs]').forEach((holder) => {
		const buttons = Array.from(holder.querySelectorAll('[role="tab"]'));
		const select = (button,focus) => {
			buttons.forEach((other) => {
				const active = other === button;
				other.setAttribute('aria-selected',String(active));
				other.tabIndex = active ? 0 : -1;
				document.getElementById(other.getAttribute('aria-controls')).hidden = active === false;
			});
			if(focus){
				button.focus();
			}
		};
		buttons.forEach((button,index) => {
			button.addEventListener('click',() => select(button,false));
			button.addEventListener('keydown',(event) => {
				const forward = getComputedStyle(button).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
				const backward = forward === 'ArrowRight' ? 'ArrowLeft' : 'ArrowRight';
				if(event.key === forward){
					select(buttons[(index + 1) % buttons.length],true);
				} else if(event.key === backward){
					select(buttons[(index - 1 + buttons.length) % buttons.length],true);
				} else if(event.key === 'Home'){
					select(buttons[0],true);
				} else if(event.key === 'End'){
					select(buttons[buttons.length - 1],true);
				} else {
					return;
				}
				event.preventDefault();
			});
		});
	});
}

function contents(){
	const links = Array.from(document.querySelectorAll('.toc-list a'));
	const mobile = document.querySelector('.toc-mobile');
	if(mobile !== null){
		mobile.addEventListener('click',(event) => {
			if(event.target.closest('a') !== null){
				mobile.open = false;
			}
		});
	}
	if(links.length === 0){
		return;
	}
	const pairs = links.map((link) => ({ link,heading: document.getElementById(decodeURIComponent(link.hash.slice(1))) })).filter((pair) => pair.heading !== null);
	const area = document.querySelector('[data-scroll="toc"]');
	let current = null;
	let frame = 0;
	const update = () => {
		frame = 0;
		const offset = 120;
		let active = pairs[0];
		for(const pair of pairs){
			if(pair.heading.getBoundingClientRect().top - offset <= 0){
				active = pair;
			} else {
				break;
			}
		}
		if(window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4){
			active = pairs[pairs.length - 1];
		}
		if(active === current){
			return;
		}
		if(current !== null){
			current.link.classList.remove('is-active');
			current.link.removeAttribute('aria-current');
		}
		current = active;
		current.link.classList.add('is-active');
		current.link.setAttribute('aria-current','location');
		if(area !== null && area.scrollHeight > area.clientHeight){
			const box = current.link.getBoundingClientRect();
			const bounds = area.getBoundingClientRect();
			if(box.top < bounds.top + 40 || box.bottom > bounds.bottom - 40){
				area.scrollTop += box.top - bounds.top - bounds.height / 2;
			}
		}
	};
	window.addEventListener('scroll',() => {
		if(frame === 0){
			frame = requestAnimationFrame(update);
		}
	},{ passive: true });
	update();
}

function hints(){
	const marks = [];
	document.querySelectorAll('.prose kbd[onclick]').forEach((mark) => {
		const match = (mark.getAttribute('onclick') || '').match(/^\s*alert\(\s*(['"])([\s\S]*)\1\s*\)\s*;?\s*$/);
		if(match === null){
			return;
		}
		mark.removeAttribute('onclick');
		mark.setAttribute('data-tip',match[2].replace(/^default\s*:/i,labels.defaults + ' :'));
		mark.setAttribute('tabindex','0');
		mark.setAttribute('role','button');
		marks.push(mark);
	});
	if(marks.length === 0){
		return;
	}
	const tip = document.createElement('div');
	tip.className = 'tip';
	tip.setAttribute('role','tooltip');
	tip.id = 'tip';
	tip.hidden = true;
	document.body.appendChild(tip);
	let owner = null;
	const hide = () => {
		if(owner !== null){
			owner.removeAttribute('aria-describedby');
		}
		owner = null;
		tip.hidden = true;
	};
	const show = (mark) => {
		owner = mark;
		tip.textContent = mark.getAttribute('data-tip');
		tip.hidden = false;
		mark.setAttribute('aria-describedby','tip');
		const box = mark.getBoundingClientRect();
		const size = tip.getBoundingClientRect();
		const left = Math.min(Math.max(8,box.left + box.width / 2 - size.width / 2),window.innerWidth - size.width - 8);
		const above = box.top - size.height - 8;
		tip.style.left = left + window.scrollX + 'px';
		tip.style.top = (above < 8 ? box.bottom + 8 : above) + window.scrollY + 'px';
	};
	marks.forEach((mark) => {
		mark.addEventListener('mouseenter',() => show(mark));
		mark.addEventListener('mouseleave',hide);
		mark.addEventListener('focus',() => show(mark));
		mark.addEventListener('blur',hide);
		mark.addEventListener('click',(event) => {
			event.stopPropagation();
			show(mark);
		});
		mark.addEventListener('keydown',(event) => {
			if(event.key === 'Enter' || event.key === ' '){
				event.preventDefault();
				show(mark);
			} else if(event.key === 'Escape'){
				hide();
			}
		});
	});
	document.addEventListener('click',hide);
	window.addEventListener('scroll',hide,{ passive: true });
}

function script(url){
	return new Promise((resolve,reject) => {
		const element = document.createElement('script');
		element.src = url;
		element.onload = resolve;
		element.onerror = reject;
		document.head.appendChild(element);
	});
}

function diagrams(){
	const blocks = Array.from(document.querySelectorAll('pre.mermaid'));
	if(blocks.length === 0){
		return;
	}
	blocks.forEach((block) => block.setAttribute('data-source',block.textContent));
	let counter = 0;
	const draw = async() => {
		const paint = (name) => token('--diagram-' + name);
		window.mermaid.initialize({
			startOnLoad: false,
			securityLevel: 'strict',
			theme: 'base',
			fontFamily: '"Inter Variable", "Vazirmatn Variable", system-ui, sans-serif',
			themeVariables: {
				darkMode: root.getAttribute('data-theme') !== 'light',
				background: paint('surface'),
				primaryColor: paint('node'),
				primaryTextColor: paint('text'),
				primaryBorderColor: paint('border'),
				lineColor: paint('line'),
				secondaryColor: paint('node-alt'),
				tertiaryColor: paint('surface'),
				noteBkgColor: paint('note'),
				noteTextColor: paint('text'),
				noteBorderColor: paint('note-border'),
				actorBkg: paint('node'),
				actorBorder: paint('border'),
				actorTextColor: paint('text'),
				signalColor: paint('line'),
				signalTextColor: paint('text'),
				labelBoxBkgColor: paint('node'),
				labelTextColor: paint('text'),
				loopTextColor: paint('text'),
				activationBkgColor: paint('active'),
				activationBorderColor: paint('border'),
				sequenceNumberColor: paint('number')
			}
		});
		for(const block of blocks){
			try {
				const result = await window.mermaid.render('diagram-' + (counter++),block.getAttribute('data-source'));
				block.innerHTML = result.svg;
				block.classList.add('is-drawn');
			} catch(error){
				block.textContent = block.getAttribute('data-source');
			}
		}
	};
	const start = () => script(data.mermaid).then(() => {
		draw();
		document.addEventListener('themechange',draw);
	}).catch(() => {});
	if('IntersectionObserver' in window){
		const observer = new IntersectionObserver((entries) => {
			if(entries.some((entry) => entry.isIntersecting)){
				observer.disconnect();
				start();
			}
		},{ rootMargin: '600px' });
		blocks.forEach((block) => observer.observe(block));
	} else {
		start();
	}
}

function reveal(element){
	let parent = element.parentElement;
	while(parent !== null){
		if(parent.tagName === 'DETAILS'){
			parent.open = true;
		}
		parent = parent.parentElement;
	}
}

function anchors(){
	const jump = () => {
		if(location.hash.length < 2){
			return;
		}
		let id = location.hash.slice(1);
		try {
			id = decodeURIComponent(id);
		} catch(error){
		}
		const target = document.getElementById(id) || document.getElementById(slug(id));
		if(target === null){
			return;
		}
		reveal(target);
		if(target.id !== id){
			history.replaceState(null,'','#' + target.id);
		}
		target.scrollIntoView();
	};
	window.addEventListener('hashchange',jump);
	if(location.hash.length > 1 && new URLSearchParams(location.search).has('h') === false){
		jump();
	}
}

function hits(){
	const params = new URLSearchParams(location.search);
	const query = params.get('h');
	const prose = document.querySelector('.prose');
	if(query === null || prose === null){
		return;
	}
	params.delete('h');
	const rest = params.toString();
	history.replaceState(null,'',location.pathname + (rest === '' ? '' : '?' + rest) + location.hash);
	const terms = query.toLowerCase().split(/\s+/).filter((term) => term.length > 1).sort((a,b) => b.length - a.length);
	if(terms.length === 0){
		return;
	}
	let id = location.hash.slice(1);
	try {
		id = decodeURIComponent(id);
	} catch(error){
	}
	const start = id === '' ? null : document.getElementById(id);
	const level = start !== null && /^H[1-6]$/.test(start.tagName) ? Number(start.tagName.slice(1)) : 0;
	const walker = document.createTreeWalker(prose,NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
	const found = [];
	let inside = start === null;
	let node = walker.nextNode();
	while(node !== null && found.length < 60){
		if(node.nodeType === 1){
			if(node === start){
				inside = true;
			} else if(inside && start !== null && /^H[1-6]$/.test(node.tagName) && node.id !== '' && Number(node.tagName.slice(1)) <= level){
				break;
			}
		} else if(inside && node.nodeValue.trim() !== '' && node.parentElement.closest('.heading-anchor, .code-head, svg') === null){
			const text = node.nodeValue.toLowerCase();
			for(const term of terms){
				const index = text.indexOf(term);
				if(index !== -1){
					found.push({ node,index,length: term.length });
					break;
				}
			}
		}
		node = walker.nextNode();
	}
	const marks = found.map((hit) => {
		const range = document.createRange();
		range.setStart(hit.node,hit.index);
		range.setEnd(hit.node,hit.index + hit.length);
		const mark = document.createElement('mark');
		mark.className = 'hit';
		try {
			range.surroundContents(mark);
		} catch(error){
			return null;
		}
		return mark;
	}).filter((mark) => mark !== null);
	const target = marks[0] || start;
	if(target !== null && target !== undefined){
		reveal(target);
		requestAnimationFrame(() => target.scrollIntoView({ block: marks.length > 0 ? 'center' : 'start' }));
	}
}

function finder(){
	const dialog = document.getElementById('search');
	const input = document.getElementById('search-input');
	const body = document.getElementById('search-results');
	const panel = dialog.querySelector('.search-panel');
	let engine = null;
	let loading = null;
	let items = [];
	let active = -1;
	let opener = null;
	const recents = () => {
		try {
			const list = JSON.parse(store(localStorage,'lp-recent') || '[]');
			return Array.isArray(list) ? list.filter((item) => typeof item === 'string').slice(0,5) : [];
		} catch(error){
			return [];
		}
	};
	const remember = (query) => {
		const clean = query.trim();
		if(clean.length < 2){
			return;
		}
		store(localStorage,'lp-recent',JSON.stringify([clean,...recents().filter((item) => item !== clean)].slice(0,5)));
	};
	const mark = (index,scroll) => {
		items.forEach((item,position) => {
			item.classList.toggle('is-active',position === index);
			item.setAttribute('aria-selected',String(position === index));
		});
		active = index;
		if(index > -1){
			input.setAttribute('aria-activedescendant',items[index].id);
			if(scroll){
				items[index].scrollIntoView({ block: 'nearest' });
			}
		} else {
			input.removeAttribute('aria-activedescendant');
		}
	};
	const row = (result,index) => '<a class="search-item" id="search-item-' + index + '" role="option" aria-selected="false" href="' + escape(result.url) + '"><span class="search-icon">' + result.icon + '</span><span class="search-copy"><span class="search-title" dir="auto">' + result.title + '</span>' + (result.text === '' ? '' : '<span class="search-text" dir="auto">' + result.text + '</span>') + '</span>' + (result.meta === '' ? '' : '<span class="search-meta" dir="auto">' + escape(result.meta) + '</span>') + '<span class="search-enter">' + engine.icons.enter + '</span></a>';
	const paint = () => {
		const query = input.value.trim();
		if(engine === null){
			body.innerHTML = '<p class="search-note">' + escape(loading === false ? labels.failed : labels.loading) + '</p>';
			items = [];
			return;
		}
		let html = '';
		if(query === ''){
			const recent = recents();
			if(recent.length > 0){
				html += '<p class="search-heading"><span>' + escape(labels.recent) + '</span><button type="button" data-clear>' + escape(labels.clear) + '</button></p>' + recent.map((item) => '<button class="search-item search-recent" type="button" role="option" aria-selected="false" data-query="' + escape(item) + '"><span class="search-icon">' + engine.icons.clock + '</span><span class="search-copy"><span class="search-title" dir="auto">' + escape(item) + '</span></span></button>').join('');
			}
			html += '<p class="search-heading"><span>' + escape(labels.suggestions) + '</span></p>' + engine.suggestions().map((result,index) => row(result,'s' + index)).join('');
		} else {
			const results = engine.search(query);
			if(results.length === 0){
				html = '<div class="search-empty"><p dir="auto">' + escape(labels.empty) + ' <strong>' + escape(query) + '</strong></p><p>' + escape(labels.hint) + '</p></div>';
			} else {
				html = '<p class="search-heading"><span>' + escape(labels.results) + '</span><span class="search-count">' + results.length + '</span></p>' + results.map(row).join('');
			}
		}
		body.innerHTML = html;
		body.scrollTop = 0;
		items = Array.from(body.querySelectorAll('.search-item'));
		items.forEach((item,index) => {
			if(item.id === ''){
				item.id = 'search-option-' + index;
			}
		});
		mark(items.length > 0 && query !== '' ? 0 : -1,false);
	};
	const load = () => {
		if(loading !== null && loading !== false){
			return;
		}
		loading = Promise.all([fetch(data.index).then((response) => {
			if(response.ok === false){
				throw new Error(String(response.status));
			}
			return response.json();
		}),script(data.search)]).then(([index]) => {
			engine = window.LiveProtoSearch.create(index);
			paint();
		}).catch(() => {
			loading = false;
			paint();
		});
	};
	const open = (query) => {
		if(dialog.hidden === false){
			input.focus();
			return;
		}
		opener = document.activeElement;
		dialog.hidden = false;
		root.classList.add('search-open');
		if(typeof query === 'string'){
			input.value = query;
		}
		paint();
		load();
		input.focus();
		input.select();
	};
	const close = () => {
		if(dialog.hidden){
			return;
		}
		dialog.hidden = true;
		root.classList.remove('search-open');
		if(opener !== null && typeof opener.focus === 'function'){
			opener.focus({ preventScroll: true });
		}
	};
	document.querySelectorAll('[data-search]').forEach((button) => {
		button.addEventListener('click',() => open());
		button.addEventListener('pointerenter',load,{ once: true });
	});
	dialog.querySelectorAll('[data-search-close]').forEach((button) => button.addEventListener('click',close));
	input.addEventListener('input',paint);
	body.addEventListener('pointermove',(event) => {
		const item = event.target.closest('.search-item');
		if(item !== null && items.indexOf(item) !== active){
			mark(items.indexOf(item),false);
		}
	});
	body.addEventListener('click',(event) => {
		const clear = event.target.closest('[data-clear]');
		const recent = event.target.closest('[data-query]');
		const link = event.target.closest('a.search-item');
		if(clear !== null){
			store(localStorage,'lp-recent','[]');
			paint();
			input.focus();
		} else if(recent !== null){
			input.value = recent.getAttribute('data-query');
			paint();
			input.focus();
		} else if(link !== null){
			remember(input.value);
			opener = null;
			setTimeout(close,0);
		}
	});
	dialog.addEventListener('keydown',(event) => {
		if(event.key === 'Escape'){
			event.preventDefault();
			close();
		} else if(event.key === 'ArrowDown' || event.key === 'ArrowUp'){
			event.preventDefault();
			if(items.length > 0){
				const step = event.key === 'ArrowDown' ? 1 : -1;
				mark((active + step + items.length) % items.length,true);
			}
		} else if(event.key === 'Enter' && active > -1){
			event.preventDefault();
			items[active].click();
		} else if(event.key === 'Tab'){
			const focusable = Array.from(panel.querySelectorAll('input, button, a[href]')).filter((element) => element.offsetParent !== null);
			const first = focusable[0];
			const last = focusable[focusable.length - 1];
			if(event.shiftKey && document.activeElement === first){
				event.preventDefault();
				last.focus();
			} else if(event.shiftKey === false && document.activeElement === last){
				event.preventDefault();
				first.focus();
			}
		}
	});
	document.addEventListener('keydown',(event) => {
		const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName) || event.target.isContentEditable;
		if((event.key === 'k' || event.key === 'K') && (event.metaKey || event.ctrlKey) && event.altKey === false){
			event.preventDefault();
			if(dialog.hidden){
				open();
			} else {
				close();
			}
		} else if(event.key === '/' && typing === false && event.metaKey === false && event.ctrlKey === false && dialog.hidden){
			event.preventDefault();
			open();
		}
	});
	if(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)){
		document.querySelectorAll('[data-modifier]').forEach((element) => {
			element.textContent = '\u2318';
		});
	}
}

function chrome(){
	const top = document.querySelector('[data-top]');
	let frame = 0;
	const update = () => {
		frame = 0;
		root.classList.toggle('is-scrolled',window.scrollY > 8);
		if(top !== null){
			top.hidden = window.scrollY < 900;
		}
	};
	window.addEventListener('scroll',() => {
		if(frame === 0){
			frame = requestAnimationFrame(update);
		}
	},{ passive: true });
	update();
	if(top !== null){
		top.addEventListener('click',() => window.scrollTo({ top: 0,behavior: reduced.matches ? 'auto' : 'smooth' }));
	}
}

function art(){
	const cube = document.querySelector('.cube');
	if(cube === null || ('IntersectionObserver' in window) === false){
		return;
	}
	const observer = new IntersectionObserver((entries) => {
		cube.classList.toggle('is-paused',entries[entries.length - 1].isIntersecting === false);
	});
	observer.observe(cube);
}

function ripples(){
	const hosts = '.button,.code-copy,.to-top,a.pill,.icon-button,.lang-button,.heading-anchor,.code-source,.search-esc,.group-toggle,.search-heading button,a.item,.tabs a,.sidebar-tabs a,.lang-menu a,.toc-list a,.toc-mobile a,.toc-mobile summary,.prose summary,.search-trigger,.search-item,.steps a,.install-tabs button,.window-tabs button,.card,.pager,.community-links a';
	const events = ['pointerup','pointercancel','pointerleave'];
	const spawn = (host,x,y) => {
		const box = host.getBoundingClientRect();
		const left = x === null ? box.width / 2 : x - box.left;
		const top = y === null ? box.height / 2 : y - box.top;
		const size = Math.hypot(Math.max(left,box.width - left),Math.max(top,box.height - top)) * 2;
		let layer = host.querySelector(':scope > .ripples');
		if(layer === null){
			layer = document.createElement('i');
			layer.className = 'ripples';
			layer.setAttribute('aria-hidden','true');
			host.appendChild(layer);
		}
		const wave = document.createElement('i');
		wave.className = 'ripple';
		wave.style.width = size + 'px';
		wave.style.height = size + 'px';
		wave.style.left = (left - size / 2) + 'px';
		wave.style.top = (top - size / 2) + 'px';
		layer.appendChild(wave);
		return wave;
	};
	const fade = (wave) => {
		wave.classList.add('is-leaving');
		setTimeout(() => {
			const layer = wave.parentNode;
			wave.remove();
			if(layer !== null && layer.childElementCount === 0){
				layer.remove();
			}
		},300);
	};
	document.addEventListener('pointerdown',(event) => {
		const host = event.target.closest(hosts);
		if(host === null || host.disabled === true || reduced.matches || (event.pointerType === 'mouse' && event.button !== 0)){
			return;
		}
		const wave = spawn(host,event.clientX,event.clientY);
		const release = () => {
			events.forEach((name) => host.removeEventListener(name,release));
			setTimeout(() => fade(wave),160);
		};
		events.forEach((name) => host.addEventListener(name,release));
	},{ passive: true });
	document.addEventListener('keydown',(event) => {
		if((event.key !== 'Enter' && event.key !== ' ') || event.repeat || reduced.matches || event.target.matches('input')){
			return;
		}
		const host = event.target.closest(hosts);
		if(host !== null && host.disabled !== true){
			const wave = spawn(host,null,null);
			setTimeout(() => fade(wave),240);
		}
	});
}

function modality(){
	document.addEventListener('pointerdown',() => root.classList.add('is-pointer'),{ capture: true,passive: true });
	document.addEventListener('keydown',(event) => {
		if(event.key === 'Tab' || event.key.indexOf('Arrow') === 0){
			root.classList.remove('is-pointer');
		}
	},{ capture: true });
}

function prefetch(){
	const seen = new Set();
	const connection = navigator.connection;
	if(connection && (connection.saveData || /2g/.test(connection.effectiveType || ''))){
		return;
	}
	let timer = 0;
	document.addEventListener('pointerover',(event) => {
		const link = event.target.closest('a[href]');
		if(link === null || link.origin !== location.origin || link.pathname === location.pathname || link.target === '_blank' || seen.has(link.pathname)){
			return;
		}
		clearTimeout(timer);
		timer = setTimeout(() => {
			seen.add(link.pathname);
			const hint = document.createElement('link');
			hint.rel = 'prefetch';
			hint.href = link.pathname;
			document.head.appendChild(hint);
		},90);
	});
}

theme();
drawer();
groups();
scrolls();
menus();
copies();
tabs();
contents();
hints();
diagrams();
anchors();
hits();
finder();
chrome();
art();
modality();
ripples();
prefetch();
