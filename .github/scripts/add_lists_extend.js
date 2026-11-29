// One-off: adds the "lists_extend" block (Python's list.extend()) to this repository.
// Run from the repository root: node .github/scripts/add_lists_extend.js
//
// - blocks/lists.js and generators/python/lists.js: the source of the block and its Python
// - blocks_compressed.js and python_compressed.js: the same code added to the built files.
//   It is added to the end of the last line of code, so no lines move and the .js.map files
//   still line up. (Running "npm run build" later produces the same block from the source.)
// - blockly_setup_end.js: adds the block to the Lists category of the toolbox
// Safe to run more than once.
const fs = require('fs');

function edit(file, alreadyDoneText, find, makeReplacement) {
  let text = fs.readFileSync(file, 'utf8');
  if (text.includes(alreadyDoneText)) {
    console.log(file + ': already has lists_extend');
    return;
  }
  const first = text.indexOf(find);
  if (first < 0 || text.indexOf(find, first + 1) >= 0) {
    throw new Error(file + ': expected to find this text exactly once: ' + JSON.stringify(find));
  }
  text = text.slice(0, first) + makeReplacement(find) + text.slice(first + find.length);
  fs.writeFileSync(file, text);
  console.log(file + ': added lists_extend');
}

const MESSAGE = 'add the elements of %1 to the end of %2';
const TOOLTIP = 'Add every element of the first list to the end of the second list (list.extend() in Python).';
const HELP_URL = 'https://docs.python.org/3/tutorial/datastructures.html#more-on-lists';

// ---------- blocks/lists.js ----------
const BLOCK_JSON = [
  '  {',
  '    "type": "lists_extend",',
  '    "message0": "' + MESSAGE + '",',
  '    "args0": [',
  '      {',
  '        "type": "input_value",',
  '        "name": "ITEMS",',
  '        "check": "Array"',
  '      },',
  '      {',
  '        "type": "input_value",',
  '        "name": "LIST",',
  '        "check": "Array"',
  '      }',
  '    ],',
  '    "inputsInline": true,',
  '    "previousStatement": null,',
  '    "nextStatement": null,',
  '    "style": "list_blocks",',
  '    "tooltip": "' + TOOLTIP + '",',
  '    "helpUrl": "' + HELP_URL + '"',
  '  },',
  '',
].join('\n');

edit('blocks/lists.js', '"type": "lists_extend"',
    '    "tooltip": "Append an item to the end of a list.",\n    "helpUrl": ""\n  },\n',
    (found) => found + BLOCK_JSON);

// ---------- generators/python/lists.js ----------
const GENERATOR = [
  '',
  "Blockly.Python['lists_extend'] = function(block) {",
  '  // Add every element of one list to the end of another (list.extend()).',
  "  var items = Blockly.Python.valueToCode(block, 'ITEMS', Blockly.Python.ORDER_NONE) || '[]';",
  "  var list = Blockly.Python.valueToCode(block, 'LIST', Blockly.Python.ORDER_MEMBER) || '[]';",
  "  return list + '.extend(' + items + ')\\n';",
  '};',
  '',
].join('\n');

edit('generators/python/lists.js', "Blockly.Python['lists_extend']",
    "  return list + '.append(' + item + ')\\n';\n};\n",
    (found) => found + GENERATOR);

// ---------- compressed files ----------
const BLOCK_MIN = 'Blockly.defineBlocksWithJsonArray([{type:"lists_extend",message0:"' + MESSAGE +
    '",args0:[{type:"input_value",name:"ITEMS",check:"Array"},{type:"input_value",name:"LIST",check:"Array"}],' +
    'inputsInline:!0,previousStatement:null,nextStatement:null,style:"list_blocks",tooltip:"' + TOOLTIP +
    '",helpUrl:"' + HELP_URL + '"}]);';
const PYTHON_MIN = 'Blockly.Python.lists_extend=function(a){var b=Blockly.Python.valueToCode(a,"ITEMS",' +
    'Blockly.Python.ORDER_NONE)||"[]";return(Blockly.Python.valueToCode(a,"LIST",Blockly.Python.ORDER_MEMBER)' +
    '||"[]")+".extend("+b+")\\n"};';

edit('blocks_compressed.js', 'type:"lists_extend"', '\nreturn Blockly.Blocks;',
    (found) => BLOCK_MIN + found);
edit('python_compressed.js', 'Blockly.Python.lists_extend=', '\nreturn Blockly.Python;',
    (found) => PYTHON_MIN + found);

// ---------- toolbox ----------
const TOOLBOX_LINE = 'toolboxString += \'<block type="lists_extend">' +
    '<value name="ITEMS"><block type="lists_create_with"><mutation items="2"></mutation>' +
    '<value name="ADD0"><shadow type="text"><field name="TEXT">item 1</field></shadow></value>' +
    '<value name="ADD1"><shadow type="text"><field name="TEXT">item 2</field></shadow></value>' +
    '</block></value>' +
    '<value name="LIST"><block type="variables_get"><field name="VAR">list</field></block></value>' +
    '</block>\';\n';

const appendLine = 'toolboxString += \'<block type="lists_append"><value name="ITEM"><shadow type="text"><field name="TEXT">item</field></shadow></value><value name="LIST"><block type="variables_get"><field name="VAR">list</field></block></value></block>\';\n';
edit('blockly_setup_end.js', '<block type="lists_extend">', appendLine,
    (found) => found + TOOLBOX_LINE);
