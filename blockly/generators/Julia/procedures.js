Blockly.Julia['procedures_defreturn'] = function(block) {
  // Define a procedure with a return value.
  var funcName = Blockly.Julia.nameDB_.getName(
      block.getFieldValue('NAME'), Blockly.PROCEDURE_CATEGORY_NAME);
  var xfix1 = '';
  if (Blockly.Julia.STATEMENT_PREFIX) {
    xfix1 += Blockly.Julia.injectId(Blockly.Julia.STATEMENT_PREFIX,
        block);
  }
  if (Blockly.Julia.STATEMENT_SUFFIX) {
    xfix1 += Blockly.Julia.injectId(Blockly.Julia.STATEMENT_SUFFIX,
        block);
  }
  if (xfix1) {
    xfix1 = Blockly.Julia.prefixLines(xfix1, Blockly.Julia.INDENT);
  }
  var loopTrap = '';
  if (Blockly.Julia.INFINITE_LOOP_TRAP) {
    loopTrap = Blockly.Julia.prefixLines(
        Blockly.Julia.injectId(Blockly.Julia.INFINITE_LOOP_TRAP,
        block), Blockly.Julia.INDENT);
  }
  var branch = Blockly.Julia.statementToCode(block, 'STACK');
  var returnValue = Blockly.Julia.valueToCode(block, 'RETURN',
      Blockly.Julia.ORDER_NONE) || '';
  var xfix2 = '';
  if (branch && returnValue) {
    // After executing the function body, revisit this block for the return.
    xfix2 = xfix1;
  }
  if (returnValue) {
    returnValue = Blockly.Julia.INDENT + 'return ' + returnValue + '\n';
  }
  var args = [];
  var variables = block.getVars();
  for (var i = 0; i < variables.length; i++) {
    args[i] = Blockly.Julia.nameDB_.getName(variables[i],
        Blockly.VARIABLE_CATEGORY_NAME);
  }
  var code = 'function ' + funcName + '(' + args.join(', ') + ') \n' +
      xfix1 + loopTrap + branch + xfix2 + returnValue + 'end';
  code = Blockly.Julia.scrub_(block, code);
  // Add % so as not to collide with helper functions in definitions list.
  Blockly.Julia.definitions_['%' + funcName] = code;
  return null;
};

// Defining a procedure without a return value uses the same generator as
// a procedure with a return value.
Blockly.Julia['procedures_defnoreturn'] =
    Blockly.Julia['procedures_defreturn'];

Blockly.Julia['procedures_callreturn'] = function(block) {
  // Call a procedure with a return value.
  var funcName = Blockly.Julia.nameDB_.getName(
      block.getFieldValue('NAME'), Blockly.PROCEDURE_CATEGORY_NAME);
  var args = [];
  var variables = block.getVars();
  for (var i = 0; i < variables.length; i++) {
    args[i] = Blockly.Julia.valueToCode(block, 'ARG' + i,
        Blockly.Julia.ORDER_NONE) || 'null';
  }
  var code = funcName + '(' + args.join(', ') + ')';
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
};

Blockly.Julia['procedures_callnoreturn'] = function(block) {
  // Call a procedure with no return value.
  // Generated code is for a function call as a statement is the same as a
  // function call as a value, with the addition of line ending.
  var tuple = Blockly.Julia['procedures_callreturn'](block);
  return tuple[0] + '\n';
};

Blockly.Julia['procedures_ifreturn'] = function(block) {
  // Conditionally return value from a procedure.
  var condition = Blockly.Julia.valueToCode(block, 'CONDITION',
      Blockly.Julia.ORDER_NONE) || 'false';
  var code = 'if ' + condition + ' \n';
  if (Blockly.Julia.STATEMENT_SUFFIX) {
    // Inject any statement suffix here since the regular one at the end
    // will not get executed if the return is triggered.
    code += Blockly.Julia.prefixLines(
        Blockly.Julia.injectId(Blockly.Julia.STATEMENT_SUFFIX, block),
        Blockly.Julia.INDENT);
  }
  if (block.hasReturnValue_) {
    var value = Blockly.Julia.valueToCode(block, 'VALUE',
        Blockly.Julia.ORDER_NONE) || 'null';
    code += Blockly.Julia.INDENT + 'return ' + value + '\n';
  } else {
    code += Blockly.Julia.INDENT + 'return\n';
  }
  code += 'end\n';
  return code;
};
