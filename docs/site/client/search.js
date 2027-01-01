import MiniSearch from 'minisearch';

function escape(text){
	return String(text).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function normalize(term){
	return term.toLowerCase().replace(/\u064A/g,'\u06CC').replace(/\u0643/g,'\u06A9').replace(/[\u200C\u200D\u064B-\u065F\u0640]/g,'');
}

const han = /[\u3400-\u4DBF\u4E00-\u9FFF]+/g;

function tokenize(text){
	const terms = [];
	for(const word of String(text).split(/[^\p{L}\p{N}_]+/u)){
		if(word === ''){
			continue;
		}
		terms.push(word);
		for(const run of word.match(han) || []){
			for(let i = 0;i < run.length - 1;i++){
				terms.push(run.slice(i,i + 2));
			}
		}
		const parts = word.split(/_+|(?<=[a-z0-9])(?=[A-Z])/).filter((part) => part !== '');
		if(parts.length > 1){
			terms.push(...parts);
		}
	}
	return terms;
}

function words(query){
	return Array.from(new Set(String(query).split(/[^\p{L}\p{N}_]+/u).filter((word) => word !== '').map(normalize)));
}

function mark(text,terms){
	if(terms.length === 0){
		return escape(text);
	}
	const lower = normalize(text);
	if(lower.length !== text.length){
		return escape(text);
	}
	const ranges = [];
	for(const term of terms){
		let from = 0;
		let index = lower.indexOf(term,from);
		while(index !== -1 && ranges.length < 40){
			ranges.push([index,index + term.length]);
			from = index + term.length;
			index = lower.indexOf(term,from);
		}
	}
	ranges.sort((a,b) => a[0] - b[0]);
	let html = '';
	let cursor = 0;
	for(const [start,end] of ranges){
		if(start < cursor){
			continue;
		}
		html += escape(text.slice(cursor,start)) + '<mark>' + escape(text.slice(start,end)) + '</mark>';
		cursor = end;
	}
	return html + escape(text.slice(cursor));
}

function snippet(text,terms){
	if(text === ''){
		return '';
	}
	const lower = normalize(text);
	let first = -1;
	if(lower.length === text.length){
		for(const term of terms){
			const index = lower.indexOf(term);
			if(index !== -1 && (first === -1 || index < first)){
				first = index;
			}
		}
	}
	let start = Math.max(0,(first === -1 ? 0 : first) - 48);
	if(start > 0){
		const space = text.indexOf(' ',start);
		start = space !== -1 && space < start + 24 ? space + 1 : start;
	}
	const end = Math.min(text.length,start + 150);
	return (start > 0 ? '\u2026 ' : '') + mark(text.slice(start,end),terms) + (end < text.length ? ' \u2026' : '');
}

export function create(index){
	const pages = index.pages;
	const entries = index.entries;
	const engine = new MiniSearch({
		fields: ['heading','page','text'],
		tokenize,
		processTerm: (term) => {
			const clean = normalize(term);
			return clean === '' ? null : clean;
		},
		searchOptions: {
			boost: { heading: 5,page: 2.5 },
			prefix: (term) => term.length > 1,
			fuzzy: (term) => term.length > 5 ? 0.18 : false,
			combineWith: 'AND',
			weights: { fuzzy: 0.3,prefix: 0.7 }
		}
	});
	engine.addAll(entries.map((entry,id) => ({ id,heading: entry[2],page: pages[entry[0]].t,text: entry[3] })));
	const result = (entry,terms,query) => {
		const page = pages[entry[0]];
		const top = entry[1] === '';
		return {
			url: page.u + (query === '' ? '' : '?h=' + encodeURIComponent(query)) + (top ? '' : '#' + encodeURIComponent(entry[1])),
			icon: top ? (index.icons[page.i] || '') : index.icons.hash,
			title: mark(top ? page.t : entry[2],terms),
			text: snippet(entry[3],terms),
			meta: top ? page.g : page.t
		};
	};
	return {
		icons: index.icons,
		suggestions(){
			return (index.suggest || []).map((position) => ({ url: pages[position].u,icon: index.icons[pages[position].i] || '',title: escape(pages[position].t),text: '',meta: pages[position].g }));
		},
		search(query){
			const terms = words(query);
			if(terms.length === 0){
				return [];
			}
			let found = engine.search(query);
			if(found.length === 0){
				found = engine.search(query,{ combineWith: 'OR' });
			}
			const seen = new Set();
			const list = [];
			for(const hit of found){
				const entry = entries[hit.id];
				const key = entry[0] + '#' + entry[1];
				if(seen.has(key)){
					continue;
				}
				seen.add(key);
				list.push(result(entry,terms,terms.join(' ')));
				if(list.length === 24){
					break;
				}
			}
			return list;
		}
	};
}

window.LiveProtoSearch = { create };
