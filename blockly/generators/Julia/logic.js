Blockly.Julia['controls_if'] = function(block) {
  // If/elseif/else condition.
  var n = 0;
  var code = '', branchCode, conditionCode;
  if (Blockly.Julia.STATEMENT_PREFIX) {
    // Automatic prefix insertion is switched off for this block.  Add manually.
    code += Blockly.Julia.injectId(Blockly.Julia.STATEMENT_PREFIX,
        block);
  }
  do {
    conditionCode = Blockly.Julia.valueToCode(block, 'IF' + n,
        Blockly.Julia.ORDER_NONE) || 'false';
    branchCode = Blockly.Julia.statementToCode(block, 'DO' + n);
    if (Blockly.Julia.STATEMENT_SUFFIX) {
      branchCode = Blockly.Julia.prefixLines(
          Blockly.Julia.injectId(Blockly.Julia.STATEMENT_SUFFIX,
          block), Blockly.Julia.INDENT) + branchCode;
    }
    code += (n > 0 ? 'else' : '') +
        'if ' + conditionCode + '\n' + branchCode + '';
    ++n;
  } while (block.getInput('IF' + n));

  if (block.getInput('ELSE') || Blockly.Julia.STATEMENT_SUFFIX) {
    branchCode = Blockly.Julia.statementToCode(block, 'ELSE');
    if (Blockly.Julia.STATEMENT_SUFFIX) {
      branchCode = Blockly.Julia.prefixLines(
          Blockly.Julia.injectId(Blockly.Julia.STATEMENT_SUFFIX,
          block), Blockly.Julia.INDENT) + branchCode;
    }
    code += 'else \n' + branchCode + '';
  }
  return code + 'end\n';
};

Blockly.Julia['controls_ifelse'] = Blockly.Julia['controls_if'];

Blockly.Julia['logic_boolean'] = function(block) {
  // Boolean values true and false.
  var code = (block.getFieldValue('BOOL') == 'TRUE') ? 'true' : 'false';
  return [code, Blockly.Julia.ORDER_ATOMIC];
};

Blockly.Julia['logic_compare'] = function(block) {
  // Comparison operator.
  var OPERATORS = {
    'EQ': '==',
    'NEQ': '!=',
    'LT': '<',
    'LTE': '<=',
    'GT': '>',
    'GTE': '>='
  };
  var operator = OPERATORS[block.getFieldValue('OP')];
  var order = (operator == '==' || operator == '!=') ?
      Blockly.Julia.ORDER_EQUALITY : Blockly.Julia.ORDER_RELATIONAL;
  var argument0 = Blockly.Julia.valueToCode(block, 'A', order) || '0';
  var argument1 = Blockly.Julia.valueToCode(block, 'B', order) || '0';
  var code = argument0 + ' ' + operator + ' ' + argument1;
  return [code, order];
};

Blockly.Julia['logic_operation'] = function(block) {
  // Operations 'and', 'or'.
  var operator = (block.getFieldValue('OP') == 'AND') ? '&&' : '||';
  var order = (operator == '&&') ? Blockly.Julia.ORDER_LOGICAL_AND :
      Blockly.Julia.ORDER_LOGICAL_OR;
  var argument0 = Blockly.Julia.valueToCode(block, 'A', order);
  var argument1 = Blockly.Julia.valueToCode(block, 'B', order);
  if (!argument0 && !argument1) {
    // If there are no arguments, then the return value is false.
    argument0 = 'false';
    argument1 = 'false';
  } else {
    // Single missing arguments have no effect on the return value.
    var defaultArgument = (operator == '&&') ? 'true' : 'false';
    if (!argument0) {
      argument0 = defaultArgument;
    }
    if (!argument1) {
      argument1 = defaultArgument;
    }
  }
  var code = argument0 + ' ' + operator + ' ' + argument1;
  return [code, order];
};

Blockly.Julia['logic_negate'] = function(block) {
  // Negation.
  var order = Blockly.Julia.ORDER_LOGICAL_NOT;
  var argument0 = Blockly.Julia.valueToCode(block, 'BOOL', order) ||
      'true';
  var code = '!' + argument0;
  return [code, order];
};

Blockly.Julia['logic_null'] = function(block) {
  // Null data type.
  return ['nothing', Blockly.Julia.ORDER_ATOMIC];
};

Blockly.Julia['logic_ternary'] = function(block) {
  // Ternary operator.
  var value_if = Blockly.Julia.valueToCode(block, 'IF',
      Blockly.Julia.ORDER_CONDITIONAL) || 'F';
  var value_then = Blockly.Julia.valueToCode(block, 'THEN',
      Blockly.Julia.ORDER_CONDITIONAL) || 'NULL';
  var value_else = Blockly.Julia.valueToCode(block, 'ELSE',
      Blockly.Julia.ORDER_CONDITIONAL) || 'NULL';
  var code = value_if + ' ? ' + value_then + ' : ' + value_else;
  return [code, Blockly.Julia.ORDER_CONDITIONAL];
};