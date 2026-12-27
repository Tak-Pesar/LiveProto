import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import config from '../config.js';
import { icon,brand } from './icons.js';
import { escape } from './markdown.js';
import { route } from './content.js';
import { layout } from './templates.js';

const e = escape;
const samples = path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..','samples');

const commands = {
	composer: 'composer require ' + config.package,
	phar: 'php -r "copy(\'https://installer.liveproto.dev/liveproto.php\',\'liveproto.php\');"',
	docker: 'docker pull ' + config.package + ':latest',
	installer: 'bash <(curl -Ls https://raw.githubusercontent.com/TakNone/LiveProto/master/install.sh)'
};

const images = {
	session: 'icon-2-session-store.svg',
	auth: 'icon-1-auth-key.svg'
};

function cube(ctx){
	return [
		'<svg class="cube" viewBox="0 0 440 470" role="img" aria-label="' + e(ctx.t.home.cube) + '">',
		'<defs>',
		'<linearGradient id="cube-top" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7dffc8" stop-opacity=".34"/><stop offset="1" stop-color="#2be08e" stop-opacity=".06"/></linearGradient>',
		'<linearGradient id="cube-left" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2be08e" stop-opacity=".22"/><stop offset="1" stop-color="#0b5a3a" stop-opacity=".1"/></linearGradient>',
		'<linearGradient id="cube-right" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#62b8e2" stop-opacity=".16"/><stop offset="1" stop-color="#0a3d2a" stop-opacity=".2"/></linearGradient>',
		'<linearGradient id="cube-edge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9ffe2"/><stop offset="1" stop-color="#2be08e"/></linearGradient>',
		'<radialGradient id="cube-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#2be08e" stop-opacity=".55"/><stop offset="1" stop-color="#2be08e" stop-opacity="0"/></radialGradient>',
		'<radialGradient id="cube-core" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#2be08e" stop-opacity=".3"/><stop offset="1" stop-color="#2be08e" stop-opacity="0"/></radialGradient>',
		'</defs>',
		'<ellipse class="cube-shadow" cx="220" cy="432" rx="150" ry="26" fill="url(#cube-glow)"/>',
		'<g class="cube-body">',
		'<circle cx="220" cy="215" r="170" fill="url(#cube-core)"/>',
		'<g fill="none" stroke="#2be08e" stroke-opacity=".28" stroke-width="2" stroke-linecap="round"><path d="M220 200V44"/><path d="M220 200L74 290"/><path d="M220 200L366 290"/></g>',
		'<image href="' + ctx.base + '_images/brand/logo-1-sprout-plane.svg" x="126" y="118" width="188" height="188"/>',
		'<path d="M220 44L366 128L220 228L74 128Z" fill="url(#cube-top)"/>',
		'<path d="M74 128L220 228V392L74 300Z" fill="url(#cube-left)"/>',
		'<path d="M366 128V300L220 392V228Z" fill="url(#cube-right)"/>',
		'<path d="M220 44L366 128V300L220 392L74 300V128Z" fill="none" stroke="url(#cube-edge)" stroke-width="3.5" stroke-linejoin="round"/>',
		'<path d="M74 128L220 228L366 128M220 228V392" fill="none" stroke="#b9ffe2" stroke-opacity=".7" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>',
		'<path d="M92 146L206 224V250L92 172Z" fill="#fff" fill-opacity=".05"/>',
		'<path d="M220 58L340 127L318 142L220 86Z" fill="#fff" fill-opacity=".07"/>',
		'</g>',
		'<g class="cube-sparks" fill="#7dffc8"><circle cx="52" cy="92" r="3"/><circle cx="398" cy="70" r="2"/><circle cx="410" cy="340" r="2.5"/><circle cx="30" cy="330" r="2"/><circle cx="330" cy="26" r="1.5"/></g>',
		'</svg>'
	].join('');
}

function backdrop(){
	return [
		'<div class="hero-backdrop" aria-hidden="true">',
		'<svg viewBox="0 0 1440 760" preserveAspectRatio="xMidYMid slice" focusable="false">',
		'<defs><linearGradient id="streak" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2be08e" stop-opacity="0"/><stop offset=".5" stop-color="#2be08e" stop-opacity=".9"/><stop offset="1" stop-color="#2be08e" stop-opacity="0"/></linearGradient><filter id="soft" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="6"/></filter></defs>',
		'<g fill="none" stroke="url(#streak)" stroke-linecap="round">',
		'<path d="M-80 640C260 560 520 720 860 640S1320 420 1560 470" stroke-width="2" filter="url(#soft)" opacity=".7"/>',
		'<path d="M-80 640C260 560 520 720 860 640S1320 420 1560 470" stroke-width="1" opacity=".55"/>',
		'<path d="M-60 700C300 640 560 760 900 690S1300 520 1540 560" stroke-width="1" opacity=".3"/>',
		'<path d="M900 -40C1040 80 1240 110 1500 40" stroke-width="1.5" filter="url(#soft)" opacity=".55"/>',
		'<path d="M940 -60C1080 60 1260 80 1520 0" stroke-width="1" opacity=".3"/>',
		'</g>',
		'</svg>',
		'</div>'
	].join('');
}

function command(ctx,name,active){
	const t = ctx.t;
	return '<div class="install-panel" id="install-' + name + '" role="tabpanel" aria-labelledby="install-tab-' + name + '"' + (active ? '' : ' hidden') + '><span class="install-prompt" aria-hidden="true">' + icon('chevron-right') + '</span><pre tabindex="0" dir="ltr"><code>' + e(commands[name]) + '</code></pre><button class="code-copy" type="button" data-copy aria-label="' + e(t.labels.copy) + '">' + icon('copy') + icon('check') + '<span>' + e(t.labels.copy) + '</span></button></div>';
}

function sample(ctx,name,active){
	const source = fs.readFileSync(path.join(samples,name + '.php'),'utf8').replace(/\n*$/,'\n');
	const rendered = ctx.markdown.lines(ctx.markdown.highlight(source,'php'));
	return '<div class="window-panel" id="sample-' + name + '" role="tabpanel" aria-labelledby="sample-tab-' + name + '"' + (active ? '' : ' hidden') + '><div class="code code-numbered code-flat" dir="ltr"><pre tabindex="0"><code class="hljs language-php">' + rendered.html + '</code></pre></div></div>';
}

export function landing(ctx){
	const t = ctx.t.home;
	const labels = ctx.t.labels;
	const go = (slug) => {
		const [page,anchor] = slug.split('#');
		return route(ctx.base,ctx.locale,page) + (anchor ? '#' + anchor : '');
	};
	const arrow = icon('arrow-right','flip');
	const names = Object.keys(commands);
	const sampleNames = Object.keys(t.code.tabs);
	const links = { asyncio: config.ecosystem.asyncio,tl: config.tl,tgcrypto: config.ecosystem.tgcrypto,phptgcalls: config.ecosystem.phptgcalls };
	const main = [
		'<main class="home" id="content">',
		'<section class="hero">',
		backdrop(),
		'<div class="hero-inner">',
		'<div class="hero-copy">',
		'<p class="hero-badges"><a class="pill pill-version" href="' + go('changelog') + '" dir="ltr">v' + e(ctx.version) + '</a><span class="pill pill-soft">' + e(t.badge) + icon('star') + '</span></p>',
		'<h1>' + t.heading + '</h1>',
		'<p class="hero-text">' + e(t.text) + '</p>',
		'<div class="hero-actions">',
		'<a class="button button-primary button-large" href="' + go('quickstart') + '">' + icon('rocket') + '<span>' + e(t.start) + '</span>' + arrow + '</a>',
		'<a class="button button-ghost button-large" href="' + config.repo + '" target="_blank" rel="noopener">' + brand('github') + '<span>' + e(t.github) + '</span></a>',
		'</div>',
		'<div class="install" data-tabs>',
		'<div class="install-tabs" role="tablist" aria-label="' + e(t.install.label) + '">' + names.map((name,index) => '<button type="button" role="tab" id="install-tab-' + name + '" aria-controls="install-' + name + '" aria-selected="' + (index === 0) + '"' + (index === 0 ? '' : ' tabindex="-1"') + '>' + e(t.install[name]) + '</button>').join('') + '</div>',
		names.map((name,index) => command(ctx,name,index === 0)).join(''),
		'</div>',
		'</div>',
		'<div class="hero-art">' + cube(ctx) + '</div>',
		'</div>',
		'<ul class="strip">' + t.strip.map((item) => '<li><span class="strip-icon">' + icon(item.icon) + '</span><span class="strip-copy"><strong>' + e(item.title) + '</strong><span>' + e(item.text) + '</span></span></li>').join('') + '</ul>',
		'</section>',

		'<section class="section" id="features">',
		'<header class="section-head"><p class="eyebrow">' + e(t.features.eyebrow) + '</p><h2>' + e(t.features.heading) + '</h2><p>' + e(t.features.text) + '</p></header>',
		'<ul class="cards">' + t.features.items.map((item) => '<li class="card"><span class="card-icon' + (item.image ? ' card-icon-image' : '') + '">' + (item.image ? '<img src="' + ctx.base + '_images/brand/' + images[item.image] + '" width="30" height="30" alt="" loading="lazy">' : icon(item.icon)) + '</span><h3>' + e(item.title) + '</h3><p>' + item.text + '</p><a class="card-link" href="' + go(item.link) + '"><span>' + e(item.action) + '</span>' + arrow + '</a></li>').join('') + '</ul>',
		'</section>',

		'<section class="section section-split" id="quickstart">',
		'<div class="split-copy">',
		'<header class="section-head section-head-start"><p class="eyebrow">' + e(t.code.eyebrow) + '</p><h2>' + e(t.code.heading) + '</h2><p>' + e(t.code.text) + '</p></header>',
		'<ol class="steps">' + t.code.steps.map((step) => '<li><a href="' + go(step.link) + '"><strong>' + e(step.title) + '</strong><span>' + e(step.text) + '</span></a></li>').join('') + '</ol>',
		'<a class="button button-ghost" href="' + go('quickstart') + '"><span>' + e(t.code.more) + '</span>' + arrow + '</a>',
		'</div>',
		'<div class="window" data-tabs dir="ltr">',
		'<div class="window-bar"><span class="window-dots" aria-hidden="true"><i></i><i></i><i></i></span><div class="window-tabs" role="tablist" dir="' + ctx.dir + '">' + sampleNames.map((name,index) => '<button type="button" role="tab" id="sample-tab-' + name + '" aria-controls="sample-' + name + '" aria-selected="' + (index === 0) + '"' + (index === 0 ? '' : ' tabindex="-1"') + '>' + e(t.code.tabs[name]) + '</button>').join('') + '</div><button class="code-copy" type="button" data-copy="window" aria-label="' + e(labels.copy) + '">' + icon('copy') + icon('check') + '<span>' + e(labels.copy) + '</span></button></div>',
		sampleNames.map((name,index) => sample(ctx,name,index === 0)).join(''),
		'</div>',
		'</section>',

		'<section class="section" id="compare">',
		'<header class="section-head"><p class="eyebrow">' + e(t.compare.eyebrow) + '</p><h2>' + e(t.compare.heading) + '</h2><p>' + e(t.compare.text) + '</p></header>',
		'<div class="compare" role="table" aria-label="' + e(t.compare.heading) + '">',
		'<div class="compare-row compare-head" role="row"><span role="columnheader"><span class="sr-only">' + e(t.compare.topic) + '</span></span><span class="compare-best" role="columnheader">' + icon('zap') + e(t.compare.mtproto) + '</span><span role="columnheader">' + e(t.compare.http) + '</span></div>',
		t.compare.rows.map((row) => '<div class="compare-row" role="row"><span class="compare-title" role="rowheader">' + e(row.title) + '</span><span class="compare-best" role="cell">' + icon('check') + '<span>' + e(row.mtproto) + '</span></span><span role="cell">' + e(row.http) + '</span></div>').join(''),
		'</div>',
		'<p class="section-more"><a class="button button-ghost" href="' + go('vs') + '"><span>' + e(t.compare.more) + '</span>' + arrow + '</a></p>',
		'</section>',

		'<section class="section" id="ecosystem">',
		'<header class="section-head"><p class="eyebrow">' + e(t.ecosystem.eyebrow) + '</p><h2>' + e(t.ecosystem.heading) + '</h2></header>',
		'<div class="ecosystem">',
		'<ul class="cards cards-wide">' + t.ecosystem.items.map((item) => '<li class="card card-row"><span class="card-icon">' + icon(item.icon) + '</span><div><h3><a href="' + links[item.key] + '" target="_blank" rel="noopener"><span dir="auto">' + e(item.title) + '</span>' + icon('external-link') + '</a></h3><p>' + e(item.text) + '</p></div></li>').join('') + '</ul>',
		'<div class="requirements"><h3>' + icon('list-checks') + '<span>' + e(t.requirements.heading) + '</span></h3><ul>' + t.requirements.items.map((item) => '<li>' + icon('check') + '<span>' + e(item.replace('{php}',config.php)) + '</span></li>').join('') + '</ul><p class="requirements-meta" dir="ltr">' + brand('php') + '<span>PHP ' + e(config.php) + '+</span>' + brand('composer') + '<span>' + e(config.package) + '</span>' + icon('scale') + '<span>' + e(config.license) + '</span></p></div>',
		'</div>',
		'</section>',

		'<section class="section" id="community">',
		'<div class="community">',
		'<div class="community-copy"><img src="' + ctx.base + '_images/brand/logo-2-leaf-bubble.svg" width="84" height="84" alt="" loading="lazy"><p class="eyebrow">' + e(t.community.eyebrow) + '</p><h2>' + e(t.community.heading) + '</h2><p>' + e(t.community.text) + '</p></div>',
		'<ul class="community-links">' + ['chat','news','snippets'].map((key) => '<li><a href="' + config.community[key] + '" target="_blank" rel="noopener"><span class="card-icon">' + (key === 'chat' ? icon('message-circle') : (key === 'news' ? icon('megaphone') : icon('scissors'))) + '</span><span class="community-link-copy"><strong>' + e(t.community[key]) + '</strong><span>' + e(t.community[key + 'Text']) + '</span></span>' + arrow + '</a></li>').join('') + '</ul>',
		'</div>',
		'</section>',

		'<section class="section section-cta">',
		'<div class="cta"><h2>' + e(t.cta.heading) + '</h2><p>' + e(t.cta.text) + '</p><div class="hero-actions"><a class="button button-primary button-large" href="' + go('quickstart') + '">' + icon('rocket') + '<span>' + e(t.start) + '</span>' + arrow + '</a><a class="button button-ghost button-large" href="' + go(config.index) + '">' + icon('book-open') + '<span>' + e(t.cta.docs) + '</span></a></div></div>',
		'</section>',
		'</main>'
	].join('\n');
	return layout(ctx,main);
}
