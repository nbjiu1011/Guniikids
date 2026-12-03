const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const map = {};
for (const cue of JSON.parse(fs.readFileSync(path.join(root, 'voice-cues.json'), 'utf8'))) {
 const name = cue.file.replace(/\.wav$/, '.mp3');
 map[cue.text] = 'data:audio/mpeg;base64,' + fs.readFileSync(path.join(root, 'voice-ko-v1', name)).toString('base64');
}
const pattern = /window\.GUNII_VOWEL_AUDIO = \{[^;]+\};/;
if (!pattern.test(html) || Object.keys(map).length !== 20) throw Error('Expected 20 bundled clips');
html = html.replace(pattern, () => 'window.GUNII_VOWEL_AUDIO = ' + JSON.stringify(map) + ';');
const bridge = ' if(window.ReactNativeWebView?.postMessage){speechFailed=unavailable;window.ReactNativeWebView.postMessage(JSON.stringify({type:\'GUNII_VOWEL_SPEAK\',value,id:nativeSpeechId}));return}';
if (!html.includes(bridge)) throw Error('Expected native speech fallback');
html = html.replace(bridge + '\n','').replace(' fallback();\n function fallback()', bridge + '\n fallback();\n function fallback()');
fs.writeFileSync(path.join(root, 'expo', 'vowelHtml.ts'), 'export const vowelHtml = ' + JSON.stringify(html) + ';\n');
