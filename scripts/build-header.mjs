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
        const variables = node.nodes.filter(n => n.type === 'decl' && n.prop.startsWith('--'));
        if (variables.length) target.append(postcss.rule({ selector: ':host', nodes: variables.map(n => n.clone()) }));
      } else {
        const selectors = node.selectors.filter(s => /^\.(header|brand|navigation|nav-|dropdown|mobile-toggle|chevron|language-toggle|get-started)/.test(s));
        if (selectors.length) target.append(node.clone({ selector: selectors.join(', ') }));
      }
    }
  }
}
collect(original, output);
const reset = `:host{display:block;position:sticky;top:0;z-index:1000;background:transparent;font:16px/1.3 REMHeaderManrope,Arial,sans-serif;--header-height:76px;}*,*::before,*::after{box-sizing:border-box}button,a{font:inherit;color:inherit;text-decoration:none}button{cursor:pointer;border:0;background:none}button:focus-visible,a:focus-visible{outline:2px solid currentColor;outline-offset:4px}[hidden]{display:none!important}`;
const end = '.header{position:relative!important;inset:auto!important;margin:0!important;width:100%;font-family:REMHeaderManrope,Arial,sans-serif}.header .nav-actions{margin-left:auto}@media(max-width:767px){.header .navigation{font-size:15px}.header .nav-actions{margin-left:0}}';
// The inner-page header blurs the scene without tinting it by section theme.
// Page-specific label contrast stays fixed as the page scrolls.
const clearGlass = `
.header,.header[data-theme="light"]{
  --header-glass:linear-gradient(#ffffff06,#ffffff06);
  --header-panel:var(--header-glass);
  background:var(--header-glass);
  border-bottom-color:#ffffff24;
  -webkit-backdrop-filter:blur(24px);
  backdrop-filter:blur(24px);
  box-shadow:0 1px 0 #02042a08;
}
.header[data-theme="dark"]{background:#02042ae6}
.header[data-page="contact"]{background:linear-gradient(110deg,#52616f30,#59677524)}
.header[data-theme="light"]{--header-ink:#12161d;--header-edge:#12161d88}
.header .nav-about{position:relative;isolation:isolate;display:flex;align-items:center;white-space:nowrap;padding:8px 12px;border:1px solid transparent;border-radius:30px;color:var(--header-ink)}
.header .nav-about:hover,.header .nav-about:focus-visible{border-color:currentColor}
.header .dropdown{background:#fffffaf2;color:#12161d;-webkit-backdrop-filter:blur(28px);backdrop-filter:blur(28px)}
.header .dropdown > a,.header .dropdown > button{color:#12161d}
.header .dropdown > a:hover,.header .dropdown > button:hover{color:#12161d}
.header[data-theme="dark"] .dropdown{background:#02042af2;color:#fff}
.header[data-theme="dark"] .dropdown > a,.header[data-theme="dark"] .dropdown > button{color:#fff}
.header[data-theme="dark"] .dropdown > a:hover,.header[data-theme="dark"] .dropdown > button:hover{color:#fff}
@media(max-width:767px){
.header .nav-about{padding:11px 14px;font-size:15px}
.header .navigation{background:#fffffaf2;-webkit-backdrop-filter:blur(28px);backdrop-filter:blur(28px)}
.header[data-theme="dark"] .navigation{background:#02042af2}
}
`;
const css = reset + output.toString().replace(/([\d.]+)rem\b/g, '$1px') + end + clearGlass;
const html = fs.readFileSync('rem/index.html','utf8').match(/<header class="header"[\s\S]*?<\/header>/)[0];
const runtime = fs.readFileSync('rem/shared/header-runtime.js','utf8');
fs.writeFileSync('rem/public/shared/header.js', `/* Generated from the homepage header; body styles are isolated by Shadow DOM. */\n(() => {\nconst template=${JSON.stringify('<style>'+css+'</style>'+html)};\n${runtime}\n})();\n`);
