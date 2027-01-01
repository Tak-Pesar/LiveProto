import config from '../config.js';
import { icon,brand } from './icons.js';
import { escape,direction } from './markdown.js';
import { route,home } from './content.js';

const e = escape;

function isolate(ctx,text){
	const found = direction(text,ctx.dir);
	return found === null || found === ctx.dir ? e(text) : '<span dir="' + found + '">' + e(text) + '</span>';
}

export function logo(ctx,size = 30){
	return '<img class="brand-mark" src="' + ctx.base + '_images/brand/logo-1-sprout-plane.svg" width="' + size + '" height="' + size + '" alt="">';
}

function wordmark(){
	return '<span class="brand-name" dir="ltr" translate="no">Live<b>Proto</b></span>';
}

function absolute(ctx){
	return config.url.replace(/\/$/,'') + ctx.path;
}

function head(ctx){
	const t = ctx.t;
	const title = ctx.kind === 'home' ? t.home.title : ctx.title + ' | ' + t.site.suffix;
	const description = ctx.description || t.site.description;
	const image = config.url.replace(/\/$/,'') + '/_images/brand/social.png';
	const data = {
		base: ctx.base,
		locale: ctx.locale,
		search: ctx.assets.search,
		index: ctx.assets.index[ctx.locale],
		mermaid: ctx.assets.mermaid,
		labels: { copy: t.labels.copy,copied: t.labels.copied,results: t.search.results,suggestions: t.search.suggestions,recent: t.search.recent,empty: t.search.empty,hint: t.search.hint,loading: t.search.loading,failed: t.search.failed,clear: t.search.clear,defaults: t.doc.default }
	};
	const legacy = ctx.kind === 'home' || ctx.kind === 'error' ? '<script>(function(){var h=location.hash;if(h.indexOf("#/")!==0){return}var q=h.slice(2).split("?"),p=q[0].replace(/\\.md$/i,"").replace(/^\\/+|\\/+$/g,"").split("/"),l=' + JSON.stringify(Object.keys(config.languages)) + ',d=' + JSON.stringify(config.defaultLanguage) + ',b=' + JSON.stringify(ctx.base) + ',g=l.indexOf(p[0])>-1?p.shift():d,s=p.join("/").toLowerCase(),m=(q[1]||"").match(/(?:^|&)id=([^&]+)/);if(s===""||s==="readme"){location.replace(g===d?b:b+g+"/");return}location.replace(b+g+"/"+s+"/"+(m?"#"+m[1]:""))})();</script>' : '';
	return [
		'<!doctype html>',
		'<html lang="' + ctx.locale + '" dir="' + ctx.dir + '" data-theme="dark" data-kind="' + ctx.kind + '">',
		'<head>',
		'<meta charset="utf-8">',
		'<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
		'<title>' + e(title) + '</title>',
		'<meta name="description" content="' + e(description) + '">',
		'<meta name="keywords" content="doc,docs,documentation,document,live,proto,liveproto,mtproto,php,client,telegram,telegramclient,bot,userbot">',
		'<meta name="color-scheme" content="dark light">',
		'<meta name="theme-color" content="#050d0b">',
		ctx.kind === 'error' ? '<meta name="robots" content="noindex">' : '<link rel="canonical" href="' + e(absolute(ctx)) + '">',
		...(ctx.kind === 'error' ? [] : ctx.alternates.map((alternate) => '<link rel="alternate" hreflang="' + alternate.locale + '" href="' + e(config.url.replace(/\/$/,'') + alternate.path) + '">')),
		'<meta property="og:type" content="website">',
		'<meta property="og:site_name" content="' + e(config.name) + '">',
		'<meta property="og:title" content="' + e(title) + '">',
		'<meta property="og:description" content="' + e(description) + '">',
		'<meta property="og:url" content="' + e(absolute(ctx)) + '">',
		'<meta property="og:image" content="' + e(image) + '">',
		'<meta name="twitter:card" content="summary_large_image">',
		'<link rel="icon" href="' + ctx.base + '_images/brand/badge.svg" type="image/svg+xml">',
		'<link rel="alternate icon" href="' + ctx.base + '_images/favicon.ico">',
		'<link rel="apple-touch-icon" href="' + ctx.base + '_images/brand/touch.png">',
		...ctx.assets.preload[ctx.dir].map((font) => '<link rel="preload" href="' + font + '" as="font" type="font/woff2" crossorigin>'),
		'<link rel="stylesheet" href="' + ctx.assets.css + '">',
		'<script>(function(){var t="dark";try{var s=localStorage.getItem("lp-theme");if(s==="light"||s==="dark"){t=s}}catch(e){}document.documentElement.setAttribute("data-theme",t)})();</script>',
		legacy,
		'<script id="site-data" type="application/json">' + JSON.stringify(data).replace(/</g,'\\u003c') + '</script>',
		'<script defer src="' + ctx.assets.js + '"></script>',
		'</head>'
	].filter(Boolean).join('\n');
}

function tabs(ctx,className){
	const t = ctx.t;
	return '<nav class="' + className + '" aria-label="' + e(t.nav.main) + '"><ul>' + config.tabs.map((tab) => {
		const active = ctx.kind === 'doc' && tab.match.includes(ctx.page.slug);
		return '<li><a href="' + route(ctx.base,ctx.locale,tab.page) + '"' + (active ? ' class="is-active" aria-current="true"' : '') + '>' + e(t.nav[tab.key]) + '</a></li>';
	}).join('') + '</ul></nav>';
}

function header(ctx){
	const t = ctx.t;
	const languages = ctx.alternates.map((alternate) => {
		const language = config.languages[alternate.locale];
		const active = alternate.locale === ctx.locale;
		return '<li><a href="' + alternate.path + '" hreflang="' + alternate.locale + '" lang="' + alternate.locale + '"' + (active ? ' class="is-active" aria-current="true"' : '') + '><span class="lang-code" dir="ltr">' + language.short + '</span><span dir="' + language.dir + '">' + e(language.label) + '</span>' + (active ? icon('check') : '') + '</a></li>';
	}).join('');
	return [
		'<header class="topbar">',
		'<div class="topbar-inner">',
		'<button class="icon-button menu-button" type="button" data-drawer aria-controls="sidebar" aria-expanded="false" aria-label="' + e(t.nav.menu) + '">' + icon('menu') + '</button>',
		'<a class="brand" href="' + home(ctx.base,ctx.locale) + '" aria-label="' + e(config.name + ' , ' + t.nav.home) + '">' + logo(ctx) + wordmark() + '</a>',
		tabs(ctx,'tabs'),
		'<button class="search-trigger" type="button" data-search aria-haspopup="dialog" aria-label="' + e(t.search.label) + '">' + icon('search') + '<span class="search-trigger-text">' + e(t.search.placeholder) + '</span><kbd dir="ltr"><span data-modifier>Ctrl</span> K</kbd></button>',
		'<div class="topbar-actions">',
		'<button class="icon-button search-button" type="button" data-search aria-haspopup="dialog" aria-label="' + e(t.search.label) + '">' + icon('search') + '</button>',
		'<div class="lang">',
		'<button class="lang-button" type="button" data-menu="lang-menu" aria-haspopup="true" aria-expanded="false" aria-controls="lang-menu" aria-label="' + e(t.nav.language) + '">' + icon('globe') + '<span dir="ltr">' + config.languages[ctx.locale].short + '</span>' + icon('chevron-down','chevron') + '</button>',
		'<ul class="lang-menu" id="lang-menu" hidden>' + languages + '</ul>',
		'</div>',
		'<button class="icon-button theme-button" type="button" data-theme-toggle aria-label="' + e(t.nav.theme) + '">' + icon('moon') + icon('sun') + '</button>',
		'<a class="icon-button github-button" href="' + config.repo + '" target="_blank" rel="noopener" aria-label="' + e(t.nav.github) + '">' + brand('github') + '</a>',
		'</div>',
		'</div>',
		'</header>'
	].join('\n');
}

function tree(ctx,nodes,depth){
	return nodes.map((node) => {
		const label = node.label || (node.slug === config.index ? ctx.t.doc.overview : ctx.titles.get(node.slug)) || node.slug;
		const active = ctx.kind === 'doc' && node.slug !== null && node.slug === ctx.page.slug;
		const glyph = node.external ? 'external-link' : (config.icons[node.slug] || 'file-text');
		const text = '<span class="item-label">' + isolate(ctx,label) + '</span>';
		const heading = '<span class="group-label">' + isolate(ctx,label) + '</span>';
		if(node.children.length === 0){
			if(node.href === null){
				return '';
			}
			return '<li><a class="item' + (active ? ' is-active' : '') + (node.external ? ' is-external' : '') + '" href="' + e(node.href) + '"' + (active ? ' aria-current="page"' : '') + (node.external ? ' target="_blank" rel="noopener"' : '') + '>' + icon(node.external ? 'file-text' : glyph,'item-icon') + text + (node.external ? icon('external-link','item-external') : '') + '</a></li>';
		}
		const open = '<button class="group-toggle" type="button" aria-expanded="true" aria-controls="' + node.id + '" data-group="' + e(node.slug || label) + '">' + (node.href !== null ? '' : heading) + icon('chevron-down','chevron') + '</button>';
		const link = node.href !== null ? '<a class="item' + (active ? ' is-active' : '') + '" href="' + e(node.href) + '"' + (active ? ' aria-current="page"' : '') + '>' + icon(glyph,'item-icon') + text + '</a>' : '';
		const body = '<div class="group-body" id="' + node.id + '"><ul>' + tree(ctx,node.children,depth + 1) + '</ul></div>';
		if(depth === 0){
			return '<li class="group">' + (link === '' ? open : '<div class="group-head">' + link + open + '</div>') + body + '</li>';
		}
		return '<li class="branch"><div class="group-head">' + (link === '' ? '<span class="item item-static">' + icon('list-tree','item-icon') + text + '</span>' : link) + open.replace(heading,'') + '</div>' + body + '</li>';
	}).join('');
}

function sidebar(ctx){
	const t = ctx.t;
	return [
		'<aside class="sidebar" id="sidebar" aria-label="' + e(t.nav.sidebar) + '">',
		'<div class="sidebar-head">',
		'<a class="brand" href="' + home(ctx.base,ctx.locale) + '">' + logo(ctx,26) + wordmark() + '</a>',
		'<button class="icon-button" type="button" data-drawer-close aria-label="' + e(t.nav.close) + '">' + icon('x') + '</button>',
		'</div>',
		'<div class="sidebar-scroll" data-scroll="sidebar">',
		'<div class="sidebar-top">',
		'<a class="pill pill-version" href="' + route(ctx.base,ctx.locale,'changelog') + '" aria-label="' + e(t.nav.version) + '" dir="ltr">v' + e(ctx.version) + '</a>',
		'<a class="sidebar-link" href="' + config.tl + '" target="_blank" rel="noopener">' + e(t.nav.tl) + icon('external-link') + '</a>',
		'</div>',
		tabs(ctx,'sidebar-tabs'),
		'<nav class="tree" aria-label="' + e(t.nav.sidebar) + '"><ul>' + tree(ctx,ctx.sidebar,0) + '</ul></nav>',
		'</div>',
		'</aside>',
		'<div class="scrim" data-drawer-close hidden></div>'
	].join('\n');
}

function search(ctx){
	const t = ctx.t;
	return [
		'<div class="search" id="search" role="dialog" aria-modal="true" aria-label="' + e(t.search.label) + '" hidden>',
		'<div class="search-backdrop" data-search-close></div>',
		'<div class="search-panel">',
		'<div class="search-field">' + icon('search') + '<input id="search-input" type="search" placeholder="' + e(t.search.placeholder) + '" aria-label="' + e(t.search.label) + '" autocomplete="off" autocapitalize="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="search-results" aria-autocomplete="list" dir="auto"><button class="search-esc" type="button" data-search-close aria-label="' + e(t.nav.close) + '"><kbd dir="ltr">Esc</kbd></button></div>',
		'<div class="search-body" id="search-results" role="listbox" aria-label="' + e(t.search.results) + '"></div>',
		'<div class="search-foot" aria-hidden="true"><span><kbd>' + icon('arrow-up') + '</kbd><kbd>' + icon('arrow-down') + '</kbd>' + e(t.search.navigate) + '</span><span><kbd>' + icon('corner-down-left') + '</kbd>' + e(t.search.open) + '</span><span><kbd dir="ltr">esc</kbd>' + e(t.search.dismiss) + '</span></div>',
		'</div>',
		'</div>'
	].join('\n');
}

function years(){
	const current = new Date().getFullYear();
	return current > config.since ? config.since + ' - ' + current : String(config.since);
}

export function footer(ctx){
	const t = ctx.t;
	const link = (href,label,external = true) => '<li><a href="' + e(href) + '"' + (external ? ' target="_blank" rel="noopener"' : '') + '>' + e(label) + '</a></li>';
	const columns = ctx.kind !== 'home' ? '' : [
		'<div class="footer-columns">',
		'<div class="footer-about">',
		'<a class="brand" href="' + home(ctx.base,ctx.locale) + '">' + logo(ctx,34) + wordmark() + '</a>',
		'<p>' + e(t.site.description) + '</p>',
		'<p class="footer-license">' + e(t.footer.license) + '</p>',
		'</div>',
		'<nav aria-label="' + e(t.footer.docs) + '"><h2>' + e(t.footer.docs) + '</h2><ul>' + config.tabs.map((tab) => link(route(ctx.base,ctx.locale,tab.page),t.nav[tab.key],false)).join('') + link(config.tl,t.nav.tl) + '</ul></nav>',
		'<nav aria-label="' + e(t.footer.project) + '"><h2>' + e(t.footer.project) + '</h2><ul>' + link(config.repo,'GitHub') + link(config.repo + '/releases',t.footer.releases) + link(config.repo + '/issues',t.footer.issues) + link('https://packagist.org/packages/' + config.package,t.footer.packagist) + '</ul></nav>',
		'<nav aria-label="' + e(t.footer.community) + '"><h2>' + e(t.footer.community) + '</h2><ul>' + link(config.community.chat,t.footer.chat) + link(config.community.news,t.footer.news) + link(config.community.snippets,t.footer.snippets) + '</ul></nav>',
		'</div>'
	].join('\n');
	return [
		'<footer class="site-footer">',
		'<div class="footer-inner">',
		columns,
		'<div class="footer-bar">',
		'<a class="footer-repo" href="' + config.repo + '" target="_blank" rel="noopener" dir="ltr">' + brand('github') + '<span>' + e(config.repoName) + '</span></a>',
		'<p class="footer-slogan">' + e(t.site.slogan) + '</p>',
		'<p class="footer-made">' + icon('heart') + '<span>' + e(t.footer.made) + ' <a href="' + config.authorUrl + '" target="_blank" rel="noopener" dir="ltr">' + e(config.author) + '</a> <span dir="ltr">&copy; ' + years() + '</span></span></p>',
		'</div>',
		'</div>',
		'</footer>'
	].join('\n');
}

export function layout(ctx,main){
	return [
		head(ctx),
		'<body>',
		'<a class="skip" href="#content">' + e(ctx.t.nav.skip) + '</a>',
		header(ctx),
		'<div class="shell shell-' + ctx.kind + '">',
		sidebar(ctx),
		main,
		'</div>',
		footer(ctx),
		search(ctx),
		'<button class="to-top" type="button" data-top aria-label="' + e(ctx.t.nav.top) + '" hidden>' + icon('arrow-up') + '</button>',
		'</body>',
		'</html>',
		''
	].join('\n');
}

function contents(ctx){
	const headings = ctx.page.headings;
	if(headings.length === 0){
		return '';
	}
	const levels = [...new Set(headings.map((heading) => heading.level))].sort().slice(0,config.tocLevels);
	const visible = headings.filter((heading) => levels.includes(heading.level));
	if(visible.length < 2){
		return '';
	}
	return '<ul>' + visible.map((heading) => '<li class="toc-level-' + (levels.indexOf(heading.level) + 1) + '"><a href="#' + e(heading.id) + '">' + isolate(ctx,heading.text) + '</a></li>').join('') + '</ul>';
}

export function doc(ctx){
	const t = ctx.t;
	const page = ctx.page;
	const list = contents(ctx);
	const crumbs = [{ label: t.nav.docs,href: route(ctx.base,ctx.locale,config.index) }];
	if(page.group !== null && page.group.label){
		crumbs.push({ label: page.group.label,href: null });
	}
	crumbs.push({ label: page.label,href: null,current: true });
	const breadcrumbs = '<nav class="breadcrumbs" aria-label="' + e(t.nav.breadcrumbs) + '"><ol>' + crumbs.map((crumb,index) => '<li>' + (index > 0 ? icon('chevron-right','flip') : '') + (crumb.href !== null ? '<a href="' + crumb.href + '">' + e(crumb.label) + '</a>' : '<span' + (crumb.current ? ' aria-current="page"' : '') + '>' + isolate(ctx,crumb.label) + '</span>') + '</li>').join('') + '</ol></nav>';
	const titleDirection = direction(page.title) || ctx.dir;
	const pager = (entry,kind) => entry === null ? '<span></span>' : '<a class="pager pager-' + kind + '" href="' + entry.href + '" rel="' + (kind === 'previous' ? 'prev' : 'next') + '"><span class="pager-kind">' + (kind === 'previous' ? icon('arrow-left','flip') : '') + e(t.doc[kind]) + (kind === 'next' ? icon('arrow-right','flip') : '') + '</span><span class="pager-title">' + isolate(ctx,entry.label) + '</span></a>';
	const community = [
		'<div class="community-card">',
		'<img src="' + ctx.base + '_images/brand/logo-2-leaf-bubble.svg" width="44" height="44" alt="" loading="lazy">',
		'<p class="community-title">' + e(t.doc.communityTitle) + '</p>',
		'<p class="community-text">' + e(t.doc.communityText) + '</p>',
		'<div class="community-actions">',
		'<a class="button button-small button-primary" href="' + config.community.chat + '" target="_blank" rel="noopener">' + brand('telegram') + '<span>' + e(t.doc.communityButton) + '</span></a>',
		'<a class="button button-small button-ghost" href="' + config.repo + '" target="_blank" rel="noopener">' + brand('github') + '<span>GitHub</span></a>',
		'</div>',
		'</div>'
	].join('');
	const main = [
		'<main class="content" id="content">',
		'<div class="doc">',
		breadcrumbs,
		'<header class="doc-head"><h1 dir="' + titleDirection + '">' + (page.titleHtml || e(page.title)) + '</h1></header>',
		page.fallback ? '<p class="notice">' + icon('languages') + '<span>' + e(t.doc.fallback) + '</span></p>' : '',
		list === '' ? '' : '<details class="toc-mobile"><summary>' + icon('list-tree') + '<span>' + e(t.doc.toc) + '</span>' + icon('chevron-down','chevron') + '</summary>' + list + '</details>',
		'<article class="prose" lang="' + page.language + '" dir="' + page.dir + '">',
		page.html,
		'</article>',
		'<footer class="doc-foot">',
		'<a class="edit" href="' + e(config.repo + '/edit/' + config.branch + '/' + config.docsPath + '/' + page.source) + '" target="_blank" rel="noopener">' + icon('pencil-line') + '<span>' + e(t.doc.edit) + '</span></a>',
		'<nav class="pagers" aria-label="' + e(t.doc.previous + ' / ' + t.doc.next) + '">' + pager(page.previous,'previous') + pager(page.next,'next') + '</nav>',
		'</footer>',
		'</div>',
		'<aside class="toc" aria-label="' + e(t.doc.toc) + '">',
		'<div class="toc-inner" data-scroll="toc">',
		list === '' ? '' : '<p class="toc-title">' + icon('list-tree') + '<span>' + e(t.doc.toc) + '</span></p><nav class="toc-list" aria-label="' + e(t.doc.toc) + '">' + list + '</nav>',
		community,
		'</div>',
		'</aside>',
		'</main>'
	].join('\n');
	return layout(ctx,main);
}

export function missing(ctx){
	const t = ctx.t;
	const main = [
		'<main class="content content-error" id="content">',
		'<div class="error-page">',
		'<img src="' + ctx.base + '_images/brand/logo-2-leaf-bubble.svg" width="132" height="132" alt="">',
		'<p class="error-code" dir="ltr">404</p>',
		'<h1 class="error-title">' + (ctx.page.titleHtml || e(t.error.code)) + '</h1>',
		ctx.page.html.trim() === '' ? '' : '<div class="prose">' + ctx.page.html + '</div>',
		'<p class="error-text">' + e(t.error.text) + '</p>',
		'<div class="error-actions">',
		'<a class="button button-primary" href="' + home(ctx.base,ctx.locale) + '">' + icon('house') + '<span>' + e(t.error.home) + '</span></a>',
		'<a class="button button-ghost" href="' + route(ctx.base,ctx.locale,config.index) + '">' + icon('book-open') + '<span>' + e(t.error.docs) + '</span></a>',
		'</div>',
		'</div>',
		'</main>'
	].join('\n');
	return layout(ctx,main);
}
