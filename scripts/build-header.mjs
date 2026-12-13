import fs from 'node:fs';
import postcss from 'postcss';
const source = 'rem/public/homepage/styles.css';
const original = postcss.parse(fs.readFileSync(source, 'utf8'));
const output = postcss.root();
function collect(parent, target) {
  for (const node of parent.nodes || []) {
    if (node.type === 'atrule' && node.name === 'media') {
      const media = node.clone({ nodes: [] }); collect(node, media);
      if (media.nodes.length) target.append(media);
    } else if (node.type === 'rule') {
      if (node.selector === ':root') {
        const height = node.nodes.filter(n => n.prop === '--header-height');
        if (height.length) target.append(postcss.rule({ selector: ':host', nodes: height.map(n => n.clone()) }));
      } else {
        const selectors = node.selectors.filter(s => /^\.(header|brand|navigation|nav-|dropdown|mobile-toggle|chevron|language-toggle|get-started)/.test(s));
        if (selectors.length) target.append(node.clone({ selector: selectors.join(', ') }));
      }
    }
  }
}
collect(original, output);
const reset = `:host{display:block;position:sticky;top:0;z-index:1000;background:#fff;font:16px/1.3 REMHeaderManrope,Arial,sans-serif;--header-height:76px;}*,*::before,*::after{box-sizing:border-box}button,a{font:inherit;color:inherit;text-decoration:none}button{cursor:pointer;border:0;background:none}button:focus-visible,a:focus-visible{outline:2px solid currentColor;outline-offset:4px}[hidden]{display:none!important}`;
const end = ':host([surface="dark"]){background:#02042a}.header{position:relative!important;inset:auto!important;margin:0!important;width:100%;font-family:REMHeaderManrope,Arial,sans-serif}.header .nav-actions{margin-left:auto}@media(max-width:767px){.header .navigation{font-size:15px}.header .nav-actions{margin-left:0}}';
const css = reset + output.toString().replace(/([\d.]+)rem\b/g, '$1px') + end;
const html = fs.readFileSync('rem/index.html','utf8').match(/<header class="header"[\s\S]*?<\/header>/)[0];
const runtime = fs.readFileSync('rem/shared/header-runtime.js','utf8');
fs.writeFileSync('rem/public/shared/header.js', `/* Generated from the homepage header; body styles are isolated by Shadow DOM. */\n(() => {\nconst template=${JSON.stringify('<style>'+css+'</style>'+html)};\n${runtime}\n})();\n`);
