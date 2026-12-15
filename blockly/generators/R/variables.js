Blockly.R['variables_get'] = function(block) {
  // Variable getter.
  var code = Blockly.R.nameDB_.getName(block.getFieldValue('VAR'),
      Blockly.VARIABLE_CATEGORY_NAME);
  return [code, Blockly.R.ORDER_ATOMIC];
};

Blockly.R['variables_set'] = function(block) {
  // Variable setter.
  var argument0 = Blockly.R.valueToCode(block, 'VALUE',
      Blockly.R.ORDER_ASSIGNMENT) || '0';
  var varName = Blockly.R.nameDB_.getName(
      block.getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME);
  return varName + ' <- ' + argument0 + '\n';
};
