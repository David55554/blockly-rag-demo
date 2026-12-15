Blockly.Julia['text'] = function(block) {
  // Text value.
  var code = Blockly.Julia.quote_(block.getFieldValue('TEXT'));
  return [code, Blockly.Julia.ORDER_ATOMIC];
};

Blockly.Julia['text_multiline'] = function(block) {
  // Text value.
  var code = Blockly.Julia.multiline_quote_(block.getFieldValue('TEXT'));
  var order = code.indexOf('+') != -1 ? Blockly.Julia.ORDER_ADDITION :
      Blockly.Julia.ORDER_ATOMIC;
  return [code, order];
};

/**
 * Enclose the provided value in 'String(...)' function.
 * Leave string literals alone.
 * @param {string} value Code evaluating to a value.
 * @return {[string, number]} Array containing code evaluating to a string and
 *    the order of the returned code.
 * @private
 */
Blockly.Julia.text.forceString_ = function(value) {
  if (Blockly.Julia.text.forceString_.strRegExp.test(value)) {
    return [value, Blockly.Julia.ORDER_ATOMIC];
  }
  return [value, Blockly.Julia.ORDER_FUNCTION_CALL];
};

/**
 * Regular expression to detect a single-quoted string literal.
 */
Blockly.Julia.text.forceString_.strRegExp = /^\s*'([^']|\\')*'\s*$/;

Blockly.Julia['text_join'] = function(block) {
  // Create a string made up of any number of elements of any type.
  switch (block.itemCount_) {
    case 0:
      return ['\'\'', Blockly.Julia.ORDER_ATOMIC];
    case 1:
      var element = Blockly.Julia.valueToCode(block, 'ADD0',
          Blockly.Julia.ORDER_NONE) || '\'\'';
      var codeAndOrder = Blockly.Julia.text.forceString_(element);
      return codeAndOrder;
    case 2:
      var element0 = Blockly.Julia.valueToCode(block, 'ADD0',
          Blockly.Julia.ORDER_NONE) || '\'\'';
      var element1 = Blockly.Julia.valueToCode(block, 'ADD1',
          Blockly.Julia.ORDER_NONE) || '\'\'';
      var code = Blockly.Julia.text.forceString_(element0)[0] +
          ' * ' + Blockly.Julia.text.forceString_(element1)[0];
      return [code, Blockly.Julia.ORDER_ADDITION];
    default:
      var elements = new Array(block.itemCount_);
      for (var i = 0; i < block.itemCount_; i++) {
        elements[i] = Blockly.Julia.valueToCode(block, 'ADD' + i,
            Blockly.Julia.ORDER_NONE) || '\'\'';
      }
      var code = '[' + elements.join(',') + '].join(\'\')';
      return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
  }
};

Blockly.Julia['text_append'] = function(block) {
  // Append to a variable in place.
  var varName = Blockly.Julia.nameDB_.getName(
      block.getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME);
  var value = Blockly.Julia.valueToCode(block, 'TEXT',
      Blockly.Julia.ORDER_NONE) || '\'\'';
  var code = varName + ' = string(' + varName + ' === nothing ? "" : string(' + varName + '), ' + 
      Blockly.Julia.text.forceString_(value)[0] + ')\n';
  return code;
};

Blockly.Julia['text_length'] = function(block) {
  // String or array length.
  var text = Blockly.Julia.valueToCode(block, 'VALUE',
      Blockly.Julia.ORDER_MEMBER) || '\'\'';
  return ['length(' + text + ')', Blockly.Julia.ORDER_MEMBER];
};

Blockly.Julia['text_isEmpty'] = function(block) {
  // Is the string null or array empty?
  var text = Blockly.Julia.valueToCode(block, 'VALUE',
      Blockly.Julia.ORDER_MEMBER) || '\'\'';
  return ['length(' + text + ') == 0', Blockly.Julia.ORDER_LOGICAL_NOT];
};

Blockly.Julia['text_indexOf'] = function(block) {
  // Search the text for a substring.
  var operator = block.getFieldValue('END') == 'FIRST' ? 'findfirst' : 'findlast';

  var substring = Blockly.Julia.valueToCode(block, 'FIND', Blockly.Julia.ORDER_NONE) || '\'\'';
  
  var text = Blockly.Julia.valueToCode(block, 'VALUE', Blockly.Julia.ORDER_MEMBER) || '\'\'';

  var code = operator + '(' + substring + ', ' + text + ')';
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
};

Blockly.Julia['text_charAt'] = function(block) {
  // Get letter at index.
  // Note: Until January 2013 this block did not have the WHERE input.
  var where = block.getFieldValue('WHERE') || 'FROM_START';

  var textOrder = (where == 'RANDOM') ? Blockly.Julia.ORDER_NONE : Blockly.Julia.ORDER_MEMBER;
  
  var text = Blockly.Julia.valueToCode(block, 'VALUE', textOrder) || '\'\'';

  switch (where) {
    case 'FIRST':
      var code = text + '[1]';
      return [code, Blockly.Julia.ORDER_MEMBER];
    case 'LAST':
      var code = text + '[lastindex(' + text + ')]';
      return [code, Blockly.Julia.ORDER_MEMBER];
    case 'FROM_START':
      var at = Blockly.Julia.getAdjustedInt(block, 'AT');
      var code = text + '[' + at + ']';
      return [code, Blockly.Julia.ORDER_MEMBER];
    case 'FROM_END':
      var at = Blockly.Julia.getAdjustedInt(block, 'AT', 1, true);
      var code = text + '[end' + (at+1) + ']';
      return [code, Blockly.Julia.ORDER_MEMBER];
    case 'RANDOM':
      //Blockly.Julia.definitions_['import_random'] = 'import random';
      var code = text + '[rand(1:length(' + text + '))]'
      return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
  }
  throw Error('Unhandled option (text_charAt).');
};

/**
 * Returns an expression calculating the index into a string.
 * @param {string} stringName Name of the string, used to calculate length.
 * @param {string} where The method of indexing, selected by dropdown in Blockly
 * @param {string=} opt_at The optional offset when indexing from start/end.
 * @return {string|undefined} Index expression.
 * @private
 */
Blockly.Julia.text.getIndex_ = function(stringName, where, opt_at) {
  if (where == 'FIRST') {
    return '0';
  } else if (where == 'FROM_END') {
    return stringName + '.length - 1 - ' + opt_at;
  } else if (where == 'LAST') {
    return stringName + '.length - 1';
  } else {
    return opt_at;
  }
};

Blockly.Julia['text_getSubstring'] = function(block) {
  // Get substring.
  var where1 = block.getFieldValue('WHERE1');
  var where2 = block.getFieldValue('WHERE2');
  var text = Blockly.Julia.valueToCode(block, 'STRING', Blockly.Julia.ORDER_MEMBER) || '\'\'';
  
  switch (where1) {
    case 'FROM_START':
      var at1 = Blockly.Julia.valueToCode(block, 'AT1', Blockly.Julia.ORDER_MEMBER) || '\'\'';
      if (at1 == '0') {
        at1 = 1
      }
      break;
    case 'FROM_END':
      var at1 = 'end'
      at1 += (Blockly.Julia.getAdjustedInt(block, 'AT1', 1, true)+1)
      break;
    case 'FIRST':
      var at1 = 1;
      break;
    default:
      throw Error('Unhandled option (text_getSubstring)');
  }
  switch (where2) {
    case 'FROM_START':
      var at2 = Blockly.Julia.getAdjustedInt(block, 'AT2', 1);
      break;
    case 'FROM_END':
      var at2 = 'end'
      at2 += (Blockly.Julia.getAdjustedInt(block, 'AT2', 1, true)+1)
      break;
    case 'LAST':
      var at2 = 'lastindex(' + text + ')'
      break;
    default:
      throw Error('Unhandled option (text_getSubstring)');
  }
  var code = text + '[' + at1 + ' : ' + at2 + ']';
  return [code, Blockly.Julia.ORDER_MEMBER];
};

Blockly.Julia['text_changeCase'] = function(block) {
  // Change capitalization.
  var OPERATORS = {
    'UPPERCASE': 'uppercase(',
    'LOWERCASE': 'lowercase(',
    'TITLECASE': 'titlecase('
  };
  var operator = OPERATORS[block.getFieldValue('CASE')];
  var textOrder = operator ? Blockly.Julia.ORDER_MEMBER : Blockly.Julia.ORDER_NONE;
  var text = Blockly.Julia.valueToCode(block, 'TEXT', textOrder) || '\'\'';

  var code = operator + text + ')';

  return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
};

Blockly.Julia['text_trim'] = function(block) {
  // Trim spaces.
  var text = Blockly.Julia.valueToCode(block, 'TEXT',
  Blockly.Julia.ORDER_MEMBER) || '\'\'';
  
 
  var OPERATORS = {
    'LEFT': `lstrip(${text})`,
    'RIGHT': `rstrip(${text})`,
    'BOTH': `strip(${text})`
  };
  
  var operator = OPERATORS[block.getFieldValue('MODE')];

  return [operator, Blockly.Julia.ORDER_FUNCTION_CALL];
};

Blockly.Julia['text_print'] = function(block) {
  // Print statement.
  var msg = Blockly.Julia.valueToCode(block, 'TEXT',
      Blockly.Julia.ORDER_NONE) || '\'\'';
  return 'println(' + msg + ')\n';
};

Blockly.Julia['log'] = function(block) {
  // Print statement.
  var msg = Blockly.Julia.valueToCode(block, 'log',
      Blockly.Julia.ORDER_NONE) || '\'\'';
  return 'println(' + msg + ')\n';
};

Blockly.Julia['text_prompt_ext'] = function(block) {
  // Prompt function.
  var functionName = Blockly.Julia.provideFunction_(
      'text_prompt',
      ['function ' + Blockly.Julia.FUNCTION_NAME_PLACEHOLDER_ + '(msg)',
       '  print(msg)',
       '  return readline()',
       'end'
      ]);
  if (block.getField('TEXT')) {
    // Internal message.
    var msg = Blockly.Julia.quote_(block.getFieldValue('TEXT'));
  } else {
    // External message.
    var msg = Blockly.Julia.valueToCode(block, 'TEXT',
        Blockly.Julia.ORDER_NONE) || '\'\'';
  }
  var code = functionName + '(' + msg + ')';
  var toNumber = block.getFieldValue('TYPE') == 'NUMBER';
  if (toNumber) {
    code = 'float(' + code + ')';
  }
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
};

Blockly.Julia['text_prompt'] = Blockly.Julia['text_prompt_ext'];




Blockly.Julia['text_count'] = function(block) {
  var text = Blockly.Julia.valueToCode(block, 'TEXT',
      Blockly.Julia.ORDER_NONE) || '\'\'';
  var sub = Blockly.Julia.valueToCode(block, 'SUB',
      Blockly.Julia.ORDER_NONE) || '\'\'';
  var functionName = Blockly.Julia.provideFunction_(
      'textCount',
      ['function ' + Blockly.Julia.FUNCTION_NAME_PLACEHOLDER_ +
          '(haystack, needle) {',
       '  if (needle.length === 0) {',
       '    return haystack.length + 1;',
       '  } else {',
       '    return haystack.split(needle).length - 1;',
       '  }',
       '}']);
  var code = functionName + '(' + text + ', ' + sub + ')';
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
};

Blockly.Julia['text_replace'] = function(block) {
  var text = Blockly.Julia.valueToCode(block, 'TEXT',
      Blockly.Julia.ORDER_NONE) || '\'\'';
  var from = Blockly.Julia.valueToCode(block, 'FROM',
      Blockly.Julia.ORDER_NONE) || '\'\'';
  var to = Blockly.Julia.valueToCode(block, 'TO',
      Blockly.Julia.ORDER_NONE) || '\'\'';
  // The regex escaping code below is taken from the implementation of
  // goog.string.regExpEscape.
  var functionName = Blockly.Julia.provideFunction_(
      'textReplace',
      ['function ' + Blockly.Julia.FUNCTION_NAME_PLACEHOLDER_ +
          '(haystack, needle, replacement) {',
       '  needle = ' +
           'needle.replace(/([-()\\[\\]{}+?*.$\\^|,:#<!\\\\])/g,"\\\\$1")',
       '                 .replace(/\\x08/g,"\\\\x08");',
       '  return haystack.replace(new RegExp(needle, \'g\'), replacement);',
       '}']);
  var code = functionName + '(' + text + ', ' + from + ', ' + to + ')';
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
};

Blockly.Julia['text_reverse'] = function(block) {
  var text = Blockly.Julia.valueToCode(block, 'TEXT',
      Blockly.Julia.ORDER_MEMBER) || '\'\'';
  var code = text + '.split(\'\').reverse().join(\'\')';
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
};
