Blockly.Julia['variables_get'] = function(block) {
  // Variable getter.
  var code = Blockly.Julia.nameDB_.getName(block.getFieldValue('VAR'),
      Blockly.VARIABLE_CATEGORY_NAME);
  return [code, Blockly.Julia.ORDER_ATOMIC];
};

Blockly.Julia['variables_set'] = function(block) {
  // Variable setter.
  var argument0 = Blockly.Julia.valueToCode(block, 'VALUE',
      Blockly.Julia.ORDER_ASSIGNMENT) || '0';
  var varName = Blockly.Julia.nameDB_.getName(
      block.getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME);
  return varName + ' = ' + argument0 + '\n';
};

Blockly.Julia['variables_get_dynamic'] =
    Blockly.Julia['variables_get'];
Blockly.Julia['variables_set_dynamic'] =
    Blockly.Julia['variables_set'];