// Loads the real compressed Blockly + blockly_setup_end.js in jsdom and checks the
// GUI > Window flyout's "set [window] to main window" block.
const fs = require('fs');
const assert = require('assert');
const {JSDOM} = require('jsdom');

const dom = new JSDOM(
  '<!doctype html><html><body><input type="file" id="inputfile">' +
  '<div><textarea id="python-div"></textarea></div><div id="blocklyDiv"></div></body></html>',
  {runScripts: 'outside-only', pretendToBeVisual: true});
const w = dom.window;
for (const f of ['blockly_compressed.js', 'blocks_compressed.js', 'python_compressed.js', 'en.js']) {
  w.eval(fs.readFileSync(f, 'utf8'));
}
const B = w.Blockly;
assert(B && B.Python, 'Blockly did not load');

// Pretend workspace that records the flyout callbacks setup_end registers
const callbacks = {};
const fake = new Proxy(function () {}, {
  get: (t, p) => p === 'registerToolboxCategoryCallback'
    ? (key, fn) => { callbacks[key] = fn; }
    : (p === Symbol.toPrimitive ? undefined : fake),
  apply: () => fake,
});
B.inject = () => fake;
w.CodeMirror = () => fake;
try {
  w.eval(fs.readFileSync('blockly_setup_end.js', 'utf8'));
} catch (e) {
  console.log('(setup_end stopped later on, which is fine here):', e.message);
}
assert(callbacks.GUI_Windows, 'GUI_Windows callback was not registered');

function flyout(names) {
  const ws = new B.Workspace();
  names.forEach((n) => ws.createVariable(n, 'GUI_Window'));
  const list = Array.from(callbacks.GUI_Windows(ws));
  const root = list.find((x) => x.getAttribute && x.getAttribute('type') === 'tkinter_set_window_as_root');
  assert(root, 'no set-as-main-window block in flyout');
  return {ws, list, root};
}

// 0 windows: empty
let f = flyout([]);
assert.strictEqual(f.root.getElementsByTagName('value').length, 0);
console.log('0 windows: empty  OK');

// 1 window: prefilled, and it makes the right Python
f = flyout(['my_window']);
const value = f.root.getElementsByTagName('value')[0];
assert(value && value.getAttribute('name') === 'WINDOW', 'WINDOW not filled');
const block = B.Xml.domToBlock(f.root, f.ws);
const inner = block.getInputTargetBlock('WINDOW');
assert.strictEqual(inner.type, 'tkinter_variables_get_window');
assert.strictEqual(inner.getField('VAR').getText(), 'my_window');
const code = B.Python.workspaceToCode(f.ws);
console.log(code);
assert(code.includes('my_window = tkinter.Tk()'), 'wrong Python');
// The flyout order is unchanged: getter, then set-as-main
const types = f.list.filter((x) => x.getAttribute).map((x) => String(x.tagName.toLowerCase() === 'button' ? 'button' : x.getAttribute('type')));
console.log(types.join(', '));
assert.strictEqual(types.slice(0, 4).join(','), 'button,tkinter_variables_get_window,tkinter_set_window_as_root,tkinter_set_additional_window');
console.log('1 window: prefilled OK');

// 2 windows: empty
f = flyout(['main', 'popup']);
assert.strictEqual(f.root.getElementsByTagName('value').length, 0);
console.log('2 windows: empty  OK');
console.log('ALL PASSED');
