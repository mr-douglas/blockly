p = 'blockly_setup_end.js'
t = open(p, encoding='utf-8', newline='').read()
old = "xmlList.push(Blockly.Xml.textToDom('<block type=\"tkinter_set_window_as_root\"></block>'));"
new = """if (variableModelList.length == 1) {
                                                                                        // Only one window, so it must be the main window: fill it in
                                                                                        var rootBlock = Blockly.utils.xml.createElement('block');
                                                                                        rootBlock.setAttribute('type', 'tkinter_set_window_as_root');
                                                                                        var rootValue = Blockly.utils.xml.createElement('value');
                                                                                        rootValue.setAttribute('name', 'WINDOW');
                                                                                        var rootWindow = Blockly.utils.xml.createElement('block');
                                                                                        rootWindow.setAttribute('type', 'tkinter_variables_get_window');
                                                                                        rootWindow.appendChild(Blockly.Variables.generateVariableFieldDom(variableModelList[0]));
                                                                                        rootValue.appendChild(rootWindow);
                                                                                        rootBlock.appendChild(rootValue);
                                                                                        xmlList.push(rootBlock);
                                                                                      } else {
                                                                                        xmlList.push(Blockly.Xml.textToDom('<block type="tkinter_set_window_as_root"></block>'));
                                                                                      }"""
assert t.count(old) == 1, t.count(old)
t = t.replace(old, new)
open(p, 'w', encoding='utf-8', newline='').write(t)
print('edited')
