Blockly.Node['controls_if'] = function(block) {
  // If/elseif/else condition.
  var n = 0;
  var code = '', branchCode, conditionCode;
  if (Blockly.Node.STATEMENT_PREFIX) {
    // Automatic prefix insertion is switched off for this block.  Add manually.
    code += Blockly.Node.injectId(Blockly.Node.STATEMENT_PREFIX,
        block);
  }
  do {
    conditionCode = Blockly.Node.valueToCode(block, 'IF' + n,
        Blockly.Node.ORDER_NONE) || 'false';
    branchCode = Blockly.Node.statementToCode(block, 'DO' + n);
    if (Blockly.Node.STATEMENT_SUFFIX) {
      branchCode = Blockly.Node.prefixLines(
          Blockly.Node.injectId(Blockly.Node.STATEMENT_SUFFIX,
          block), Blockly.Node.INDENT) + branchCode;
    }
    code += (n > 0 ? ' else ' : '') +
        'if (' + conditionCode + ') {\n' + branchCode + '}';
    ++n;
  } while (block.getInput('IF' + n));

  if (block.getInput('ELSE') || Blockly.Node.STATEMENT_SUFFIX) {
    branchCode = Blockly.Node.statementToCode(block, 'ELSE');
    if (Blockly.Node.STATEMENT_SUFFIX) {
      branchCode = Blockly.Node.prefixLines(
          Blockly.Node.injectId(Blockly.Node.STATEMENT_SUFFIX,
          block), Blockly.Node.INDENT) + branchCode;
    }
    code += ' else {\n' + branchCode + '}';
  }
  return code + '\n';
};

Blockly.Node['controls_ifelse'] = Blockly.Node['controls_if'];

Blockly.Node['logic_compare'] = function(block) {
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
      Blockly.Node.ORDER_EQUALITY : Blockly.Node.ORDER_RELATIONAL;
  var argument0 = Blockly.Node.valueToCode(block, 'A', order) || '0';
  var argument1 = Blockly.Node.valueToCode(block, 'B', order) || '0';
  var code = argument0 + ' ' + operator + ' ' + argument1;
  return [code, order];
};

Blockly.Node['logic_operation'] = function(block) {
  // Operations 'and', 'or'.
  var operator = (block.getFieldValue('OP') == 'AND') ? '&&' : '||';
  var order = (operator == '&&') ? Blockly.Node.ORDER_LOGICAL_AND :
      Blockly.Node.ORDER_LOGICAL_OR;
  var argument0 = Blockly.Node.valueToCode(block, 'A', order);
  var argument1 = Blockly.Node.valueToCode(block, 'B', order);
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

Blockly.Node['logic_negate'] = function(block) {
  // Negation.
  var order = Blockly.Node.ORDER_LOGICAL_NOT;
  var argument0 = Blockly.Node.valueToCode(block, 'BOOL', order) ||
      'true';
  var code = '!' + argument0;
  return [code, order];
};

Blockly.Node['logic_boolean'] = function(block) {
  // Boolean values true and false.
  var code = (block.getFieldValue('BOOL') == 'TRUE') ? 'true' : 'false';
  return [code, Blockly.Node.ORDER_ATOMIC];
};

Blockly.Node['logic_null'] = function(block) {
  // Null data type.
  return ['null', Blockly.Node.ORDER_ATOMIC];
};

Blockly.Node['logic_ternary'] = function(block) {
  // Ternary operator.
  var value_if = Blockly.Node.valueToCode(block, 'IF',
      Blockly.Node.ORDER_CONDITIONAL) || 'false';
  var value_then = Blockly.Node.valueToCode(block, 'THEN',
      Blockly.Node.ORDER_CONDITIONAL) || 'null';
  var value_else = Blockly.Node.valueToCode(block, 'ELSE',
      Blockly.Node.ORDER_CONDITIONAL) || 'null';
  var code = value_if + ' ? ' + value_then + ' : ' + value_else;
  return [code, Blockly.Node.ORDER_CONDITIONAL];
};
