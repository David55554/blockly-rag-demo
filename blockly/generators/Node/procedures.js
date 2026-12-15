Blockly.Node['procedures_defreturn'] = function(block) {
  // Define a procedure with a return value.
  var funcName = Blockly.Node.nameDB_.getName(
      block.getFieldValue('NAME'), Blockly.PROCEDURE_CATEGORY_NAME);
  var xfix1 = '';
  if (Blockly.Node.STATEMENT_PREFIX) {
    xfix1 += Blockly.Node.injectId(Blockly.Node.STATEMENT_PREFIX,
        block);
  }
  if (Blockly.Node.STATEMENT_SUFFIX) {
    xfix1 += Blockly.Node.injectId(Blockly.Node.STATEMENT_SUFFIX,
        block);
  }
  if (xfix1) {
    xfix1 = Blockly.Node.prefixLines(xfix1, Blockly.Node.INDENT);
  }
  var loopTrap = '';
  if (Blockly.Node.INFINITE_LOOP_TRAP) {
    loopTrap = Blockly.Node.prefixLines(
        Blockly.Node.injectId(Blockly.Node.INFINITE_LOOP_TRAP,
        block), Blockly.Node.INDENT);
  }
  var branch = Blockly.Node.statementToCode(block, 'STACK');
  var returnValue = Blockly.Node.valueToCode(block, 'RETURN',
      Blockly.Node.ORDER_NONE) || '';
  var xfix2 = '';
  if (branch && returnValue) {
    // After executing the function body, revisit this block for the return.
    xfix2 = xfix1;
  }
  if (returnValue) {
    returnValue = Blockly.Node.INDENT + 'return ' + returnValue + ';\n';
  }
  var args = [];
  var variables = block.getVars();
  for (var i = 0; i < variables.length; i++) {
    args[i] = Blockly.Node.nameDB_.getName(variables[i],
        Blockly.VARIABLE_CATEGORY_NAME);
  }
  var code = 'function ' + funcName + '(' + args.join(', ') + ') {\n' +
      xfix1 + loopTrap + branch + xfix2 + returnValue + '}';
  code = Blockly.Node.scrub_(block, code);
  // Add % so as not to collide with helper functions in definitions list.
  Blockly.Node.definitions_['%' + funcName] = code;
  return null;
};

// Defining a procedure without a return value uses the same generator as
// a procedure with a return value.
Blockly.Node['procedures_defnoreturn'] =
    Blockly.Node['procedures_defreturn'];

Blockly.Node['procedures_callreturn'] = function(block) {
  // Call a procedure with a return value.
  var funcName = Blockly.Node.nameDB_.getName(
      block.getFieldValue('NAME'), Blockly.PROCEDURE_CATEGORY_NAME);
  var args = [];
  var variables = block.getVars();
  for (var i = 0; i < variables.length; i++) {
    args[i] = Blockly.Node.valueToCode(block, 'ARG' + i,
        Blockly.Node.ORDER_NONE) || 'null';
  }
  var code = funcName + '(' + args.join(', ') + ')';
  return [code, Blockly.Node.ORDER_FUNCTION_CALL];
};

Blockly.Node['procedures_callnoreturn'] = function(block) {
  // Call a procedure with no return value.
  // Generated code is for a function call as a statement is the same as a
  // function call as a value, with the addition of line ending.
  var tuple = Blockly.Node['procedures_callreturn'](block);
  return tuple[0] + ';\n';
};

Blockly.Node['procedures_ifreturn'] = function(block) {
  // Conditionally return value from a procedure.
  var condition = Blockly.Node.valueToCode(block, 'CONDITION',
      Blockly.Node.ORDER_NONE) || 'false';
  var code = 'if (' + condition + ') {\n';
  if (Blockly.Node.STATEMENT_SUFFIX) {
    // Inject any statement suffix here since the regular one at the end
    // will not get executed if the return is triggered.
    code += Blockly.Node.prefixLines(
        Blockly.Node.injectId(Blockly.Node.STATEMENT_SUFFIX, block),
        Blockly.Node.INDENT);
  }
  if (block.hasReturnValue_) {
    var value = Blockly.Node.valueToCode(block, 'VALUE',
        Blockly.Node.ORDER_NONE) || 'null';
    code += Blockly.Node.INDENT + 'return ' + value + ';\n';
  } else {
    code += Blockly.Node.INDENT + 'return;\n';
  }
  code += '}\n';
  return code;
};
