Blockly.Node['variables_get'] = function(block) {
  // Variable getter.
  var code = Blockly.Node.nameDB_.getName(block.getFieldValue('VAR'),
      Blockly.VARIABLE_CATEGORY_NAME);
  return [code, Blockly.Node.ORDER_ATOMIC];
};

Blockly.Node['variables_set'] = function(block) {
  // Variable setter.
  var argument0 = Blockly.Node.valueToCode(block, 'VALUE',
      Blockly.Node.ORDER_ASSIGNMENT) || '0';
  var varName = Blockly.Node.nameDB_.getName(
      block.getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME);
  return varName + ' = ' + argument0 + ';\n';
};
