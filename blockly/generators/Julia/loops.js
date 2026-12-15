Blockly.Julia['controls_repeat_ext'] = function(block) {
  // Repeat n times.
  if (block.getField('TIMES')) {
    // Internal number.
    var repeats = String(Number(block.getFieldValue('TIMES')));
  } else {
    // External number.
    var repeats = Blockly.Julia.valueToCode(block, 'TIMES',
        Blockly.Julia.ORDER_ASSIGNMENT) || '0';
  }
  var branch = Blockly.Julia.statementToCode(block, 'DO');
  branch = Blockly.Julia.addLoopTrap(branch, block);
  var code = '';
  var loopVar = Blockly.Julia.nameDB_.getDistinctName(
      'count', Blockly.VARIABLE_CATEGORY_NAME);
  var endVar = repeats;
  if (!repeats.match(/^\w+$/) && !Blockly.isNumber(repeats)) {
    endVar = Blockly.Julia.nameDB_.getDistinctName(
        'repeat_end', Blockly.VARIABLE_CATEGORY_NAME);
    code += 'var ' + endVar + ' = ' + repeats + ';\n';
  }
  code += 'for count = 1:' + repeats + '\n' +
      branch + 'end';
  return code;
};

Blockly.Julia['controls_repeat'] = Blockly.Julia['controls_repeat_ext'];

Blockly.Julia['controls_whileUntil'] = function(block) {
  // Do while/until loop.
  var until = block.getFieldValue('MODE') == 'UNTIL';
  var argument0 = Blockly.Julia.valueToCode(block, 'BOOL',
      until ? Blockly.Julia.ORDER_LOGICAL_NOT :
      Blockly.Julia.ORDER_NONE) || 'false';
  var branch = Blockly.Julia.statementToCode(block, 'DO');
  branch = Blockly.Julia.addLoopTrap(branch, block) || Blockly.Julia.PASS;
  if (until) {
    argument0 = '!' + argument0;
  }
  return 'while ' + argument0 + '\n' + branch + 'end';
};

Blockly.Julia['controls_for'] = function(block) {
  // For loop.
  var variable0 = Blockly.Julia.nameDB_.getName(
      block.getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME);
  var argument0 = Blockly.Julia.valueToCode(block, 'FROM',
      Blockly.Julia.ORDER_ASSIGNMENT) || '0';
  var argument1 = Blockly.Julia.valueToCode(block, 'TO',
      Blockly.Julia.ORDER_ASSIGNMENT) || '0';
  var increment = Blockly.Julia.valueToCode(block, 'BY',
      Blockly.Julia.ORDER_ASSIGNMENT) || '1';
  var branch = Blockly.Julia.statementToCode(block, 'DO');
  branch = Blockly.Julia.addLoopTrap(branch, block);
  var code;
  if (Blockly.isNumber(argument0) && Blockly.isNumber(argument1) &&
      Blockly.isNumber(increment)) {
    // All arguments are simple numbers.
    var up = Number(argument0) <= Number(argument1);
    var step = Math.abs(Number(increment));
    code = 'for ' + variable0 + ' in ' + argument0 + ':' +
        (up ? step : "-" + step) + ':' + argument1
    
    code += '\n' + branch + 'end';
  }
  return code;
};

Blockly.Julia['controls_forEach'] = function(block) {
  // For each loop.
  var variable0 = Blockly.Julia.nameDB_.getName(
      block.getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME);
  var argument0 = Blockly.Julia.valueToCode(block, 'LIST',
      Blockly.Julia.ORDER_RELATIONAL) || '[]';
  var branch = Blockly.Julia.statementToCode(block, 'DO');
  branch = Blockly.Julia.addLoopTrap(branch, block) || Blockly.Julia.PASS;
  var code = 'for ' + variable0 + ' in ' + argument0 + '\n' + branch + 'end\n';
  return code;
};

Blockly.Julia['controls_flow_statements'] = function(block) {
  // Flow statements: continue, break.
  var xfix = '';
  if (Blockly.Julia.STATEMENT_PREFIX) {
    // Automatic prefix insertion is switched off for this block.  Add manually.
    xfix += Blockly.Julia.injectId(Blockly.Julia.STATEMENT_PREFIX, block);
  }
  if (Blockly.Julia.STATEMENT_SUFFIX) {
    // Inject any statement suffix here since the regular one at the end
    // will not get executed if the break/continue is triggered.
    xfix += Blockly.Julia.injectId(Blockly.Julia.STATEMENT_SUFFIX, block);
  }
  if (Blockly.Julia.STATEMENT_PREFIX) {
    var loop = Blockly.Constants.Loops
        .CONTROL_FLOW_IN_LOOP_CHECK_MIXIN.getSurroundLoop(block);
    if (loop && !loop.suppressPrefixSuffix) {
      // Inject loop's statement prefix here since the regular one at the end
      // of the loop will not get executed if 'continue' is triggered.
      // In the case of 'break', a prefix is needed due to the loop's suffix.
      xfix += Blockly.Julia.injectId(Blockly.Julia.STATEMENT_PREFIX, loop);
    }
  }
  switch (block.getFieldValue('FLOW')) {
    case 'BREAK':
      return xfix + 'break\n';
    case 'CONTINUE':
      return xfix + 'continue\n';
  }
  throw Error('Unknown flow statement.');
};