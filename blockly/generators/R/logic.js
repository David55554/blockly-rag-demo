Blockly.R['logic_boolean'] = function(block) {
  // Boolean values true and false.
  var code = (block.getFieldValue('BOOL') == 'TRUE') ? 'T' : 'F';
  return [code, Blockly.R.ORDER_ATOMIC];
};

Blockly.R['logic_compare'] = function(block) {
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
      Blockly.R.ORDER_EQUALITY : Blockly.R.ORDER_RELATIONAL;
  var argument0 = Blockly.R.valueToCode(block, 'A', order) || '0';
  var argument1 = Blockly.R.valueToCode(block, 'B', order) || '0';
  var code = argument0 + ' ' + operator + ' ' + argument1;
  return [code, order];
};

Blockly.R['controls_if'] = function(block) {
  // If/elseif/else condition.
  var n = 0;
  var code = '', branchCode, conditionCode;
  if (Blockly.R.STATEMENT_PREFIX) {
    // Automatic prefix insertion is switched off for this block.  Add manually.
    code += Blockly.R.injectId(Blockly.R.STATEMENT_PREFIX,
        block);
  }
  do {
    conditionCode = Blockly.R.valueToCode(block, 'IF' + n,
        Blockly.R.ORDER_NONE) || 'F';
    branchCode = Blockly.R.statementToCode(block, 'DO' + n);
    if (Blockly.R.STATEMENT_SUFFIX) {
      branchCode = Blockly.R.prefixLines(
          Blockly.R.injectId(Blockly.R.STATEMENT_SUFFIX,
          block), Blockly.R.INDENT) + branchCode;
    }
    code += (n > 0 ? ' else ' : '') +
        'if (' + conditionCode + ') {\n' + branchCode + '}';
    ++n;
  } while (block.getInput('IF' + n));

  if (block.getInput('ELSE') || Blockly.R.STATEMENT_SUFFIX) {
    branchCode = Blockly.R.statementToCode(block, 'ELSE');
    if (Blockly.R.STATEMENT_SUFFIX) {
      branchCode = Blockly.R.prefixLines(
          Blockly.R.injectId(Blockly.R.STATEMENT_SUFFIX,
          block), Blockly.R.INDENT) + branchCode;
    }
    code += ' else {\n' + branchCode + '}';
  }
  return code + '\n';
};

Blockly.R['controls_ifelse'] = Blockly.R['controls_if'];

Blockly.R['logic_operation'] = function(block) {
  // Operations 'and', 'or'.
  var operator = (block.getFieldValue('OP') == 'AND') ? '&' : '|';
  var order = (operator == '&&') ? Blockly.R.ORDER_LOGICAL_AND :
      Blockly.R.ORDER_LOGICAL_OR;
  var argument0 = Blockly.R.valueToCode(block, 'A', order);
  var argument1 = Blockly.R.valueToCode(block, 'B', order);
  if (!argument0 && !argument1) {
    // If there are no arguments, then the return value is false.
    argument0 = 'F';
    argument1 = 'F';
  } else {
    // Single missing arguments have no effect on the return value.
    var defaultArgument = (operator == '&&') ? 'T' : 'F';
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

Blockly.R['logic_negate'] = function(block) {
  // Negation.
  var order = Blockly.R.ORDER_LOGICAL_NOT;
  var argument0 = Blockly.R.valueToCode(block, 'BOOL', order) ||
      'T';
  var code = '!' + argument0;
  return [code, order];
};

Blockly.R['logic_null'] = function(block) {
  // Null data type.
  return ['NULL', Blockly.R.ORDER_ATOMIC];
};

Blockly.R['logic_ternary'] = function(block) {
  // Ternary operator.
  var value_if = Blockly.R.valueToCode(block, 'IF',
      Blockly.R.ORDER_CONDITIONAL) || 'F';
  var value_then = Blockly.R.valueToCode(block, 'THEN',
      Blockly.R.ORDER_CONDITIONAL) || 'NULL';
  var value_else = Blockly.R.valueToCode(block, 'ELSE',
      Blockly.R.ORDER_CONDITIONAL) || 'NULL';
  var code = 'ifelse(' + value_if + ', ' + value_then + ', ' + value_else + ')';
  return [code, Blockly.R.ORDER_CONDITIONAL];
};