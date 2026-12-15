Blockly.R['text'] = function(block) {
  // Text value.
  var code = Blockly.R.quote_(block.getFieldValue('TEXT'));
  return [code, Blockly.R.ORDER_ATOMIC];
};

Blockly.R['text_multiline'] = function(block) {
  // Text value.
  var code = Blockly.R.multiline_quote_(block.getFieldValue('TEXT'));
  var order = code.indexOf('+') != -1 ? Blockly.R.ORDER_ADDITION :
      Blockly.R.ORDER_ATOMIC;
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
Blockly.R.text.forceString_ = function(value) {
  if (Blockly.R.text.forceString_.strRegExp.test(value)) {
    return [value, Blockly.R.ORDER_ATOMIC];
  }
  return ['String(' + value + ')', Blockly.R.ORDER_FUNCTION_CALL];
};

/**
 * Regular expression to detect a single-quoted string literal.
 */
Blockly.R.text.forceString_.strRegExp = /^\s*'([^']|\\')*'\s*$/;

Blockly.R['text_join'] = function(block) {
  // Create a string made up of any number of elements of any type.
  switch (block.itemCount_) {
    case 0:
      return ['\'\'', Blockly.R.ORDER_ATOMIC];
    case 1:
      var element = Blockly.R.valueToCode(block, 'ADD0',
          Blockly.R.ORDER_NONE) || '\'\'';
      var codeAndOrder = Blockly.R.text.forceString_(element);
      return codeAndOrder;
    case 2:
      var element0 = Blockly.R.valueToCode(block, 'ADD0',
          Blockly.R.ORDER_NONE) || '\'\'';
      var element1 = Blockly.R.valueToCode(block, 'ADD1',
          Blockly.R.ORDER_NONE) || '\'\'';
      var code = Blockly.R.text.forceString_(element0)[0] +
          ' + ' + Blockly.R.text.forceString_(element1)[0];
      return [code, Blockly.R.ORDER_ADDITION];
    default:
      var elements = new Array(block.itemCount_);
      for (var i = 0; i < block.itemCount_; i++) {
        elements[i] = Blockly.R.valueToCode(block, 'ADD' + i,
            Blockly.R.ORDER_NONE) || '\'\'';
      }
      var code = '[' + elements.join(',') + '].join(\'\')';
      return [code, Blockly.R.ORDER_FUNCTION_CALL];
  }
};

Blockly.R['text_append'] = function(block) {
  // Append to a variable in place.
  var varName = Blockly.R.nameDB_.getName(
      block.getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME);
  var value = Blockly.R.valueToCode(block, 'TEXT',
      Blockly.R.ORDER_NONE) || '\'\'';
  var code = 'paste(' + varName + ', ' +
      Blockly.R.text.forceString_(value)[0] + ',sep="")\n';
  return code;
};

Blockly.R['text_length'] = function(block) {
  // String or array length.
  var text = Blockly.R.valueToCode(block, 'VALUE',
      Blockly.R.ORDER_MEMBER) || '\'\'';
  return ['nchar(' + text + ')', Blockly.R.ORDER_MEMBER];
};

Blockly.R['text_isEmpty'] = function(block) {
  // Is the string null or array empty?
  var text = Blockly.R.valueToCode(block, 'VALUE',
      Blockly.R.ORDER_MEMBER) || '\'\'';
  return ['nchar(' + text + ') == 0', Blockly.R.ORDER_LOGICAL_NOT];
};

Blockly.R['text_indexOf'] = function(block) {
  // Search the text for a substring.
  var operator = block.getFieldValue('END') == 'FIRST' ?
      'indexOf' : 'lastIndexOf';
  var substring = Blockly.R.valueToCode(block, 'FIND',
      Blockly.R.ORDER_NONE) || '\'\'';
  var text = Blockly.R.valueToCode(block, 'VALUE',
      Blockly.R.ORDER_MEMBER) || '\'\'';
  var code = 'grepl(' + substring + ', ' + text + ')';
  return [code, Blockly.R.ORDER_FUNCTION_CALL];
};

Blockly.R['text_charAt'] = function(block) {
  // Get letter at index.
  // Note: Until January 2013 this block did not have the WHERE input.
  var where = block.getFieldValue('WHERE') || 'FROM_START';
  var textOrder = (where == 'RANDOM') ? Blockly.R.ORDER_NONE :
      Blockly.R.ORDER_MEMBER;
  var text = Blockly.R.valueToCode(block, 'VALUE',
      textOrder) || '\'\'';
  switch (where) {
    case 'FIRST':
      var code = 'substr(' + text + ',1,1)';
      return [code, Blockly.R.ORDER_FUNCTION_CALL];
    case 'LAST':
      var code = 'substr(' + text + ', nchar(' + text + ')' + ',nchar(' + text + '))';
      return [code, Blockly.R.ORDER_FUNCTION_CALL];
    case 'FROM_START':
      var at = Blockly.R.valueToCode(block, 'AT',
      textOrder) || '\'\'';
      // Adjust index if using one-based indices.
      var code = 'substr(' + text + ', ' + at + ', ' + at + ')';
      return [code, Blockly.R.ORDER_FUNCTION_CALL];
    case 'FROM_END':
      var at = Blockly.R.getAdjusted(block, 'AT', 0, true);
      var code = 'substr(' + text + ', ' + 'nchar(' + text + ')' + at + ', ' + 'nchar(' + text + ')' + at + ')';
      return [code, Blockly.R.ORDER_FUNCTION_CALL];
    case 'RANDOM':
      var code = 'rand = sample(1:nchar(' + text + '), 1)\n';
      code += 'substr(' + text + ', ' + 'rand, rand)';
      return [code, Blockly.R.ORDER_FUNCTION_CALL];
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
Blockly.R.text.getIndex_ = function(stringName, where, opt_at) {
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

Blockly.R['text_getSubstring'] = function(block) {
  // Get substring.
  var where1 = block.getFieldValue('WHERE1');
  var where2 = block.getFieldValue('WHERE2');
  var requiresLengthCall = (where1 != 'FROM_END' && where1 != 'LAST' &&
      where2 != 'FROM_END' && where2 != 'LAST');
  var textOrder = requiresLengthCall ? Blockly.R.ORDER_MEMBER :
      Blockly.R.ORDER_NONE;
  var text = Blockly.R.valueToCode(block, 'STRING',
      textOrder) || '\'\'';
  if (where1 == 'FIRST' && where2 == 'LAST') {
    var code = text;
    return [code, Blockly.R.ORDER_NONE];
  } else if (text.match(/^'?\w+'?$/) || requiresLengthCall) {
    // If the text is a variable or literal or doesn't require a call for
    // length, don't generate a helper function.
    switch (where1) {
      case 'FROM_START':
        var at1 = Blockly.R.getAdjusted(block, 'AT1');
        break;
      case 'FROM_END':
        var at1 = Blockly.R.getAdjusted(block, 'AT1', 1, false,
            Blockly.R.ORDER_SUBTRACTION);
        at1 = 'nchar(' + text + ') - ' + at1;
        break;
      case 'FIRST':
        var at1 = '0';
        break;
      default:
        throw Error('Unhandled option (text_getSubstring).');
    }
    switch (where2) {
      case 'FROM_START':
        var at2 = Blockly.R.getAdjusted(block, 'AT2', 1);
        break;
      case 'FROM_END':
        var at2 = Blockly.R.getAdjusted(block, 'AT2', 0, false,
            Blockly.R.ORDER_SUBTRACTION);
        at2 = 'nchar(' + text + ') - ' + at2;
        break;
      case 'LAST':
        var at2 = 'nchar(' + text + ')';
        break;
      default:
        throw Error('Unhandled option (text_getSubstring).');
    }
    if(!isNaN(at1)){
      at1 = JSON.parse(at1) + 1
    }
    code = 'substr(' + text + ', ' + at1 + ', ' + at2 + ')';

  } else {
    var at1 = Blockly.R.getAdjusted(block, 'AT1');
    var at2 = Blockly.R.getAdjusted(block, 'AT2');
    var getIndex_ = Blockly.R.text.getIndex_;
    var wherePascalCase = {'FIRST': 'First', 'LAST': 'Last',
      'FROM_START': 'FromStart', 'FROM_END': 'FromEnd'};
    var functionName = Blockly.R.provideFunction_(
        'subsequence' + wherePascalCase[where1] + wherePascalCase[where2],
        ['function ' + Blockly.R.FUNCTION_NAME_PLACEHOLDER_ +
        '(sequence' +
        // The value for 'FROM_END' and'FROM_START' depends on `at` so
        // we add it as a parameter.
        ((where1 == 'FROM_END' || where1 == 'FROM_START') ? ', at1' : '') +
        ((where2 == 'FROM_END' || where2 == 'FROM_START') ? ', at2' : '') +
        ') {',
          '  var start = ' + getIndex_('sequence', where1, 'at1') + ';',
          '  var end = ' + getIndex_('sequence', where2, 'at2') + ' + 1;',
          '  return sequence.slice(start, end);',
          '}']);
    var code = functionName + '(' + text +
        // The value for 'FROM_END' and 'FROM_START' depends on `at` so we
        // pass it.
        ((where1 == 'FROM_END' || where1 == 'FROM_START') ? ', ' + at1 : '') +
        ((where2 == 'FROM_END' || where2 == 'FROM_START') ? ', ' + at2 : '') +
        ')';
  }
  return [code, Blockly.R.ORDER_FUNCTION_CALL];
};

Blockly.R['text_changeCase'] = function(block) {
  // Change capitalization.
  var OPERATORS = {
    'UPPERCASE': 'toupper(',
    'LOWERCASE': 'tolower(',
    'TITLECASE': 'tools::toTitleCase('
  };
  var operator = OPERATORS[block.getFieldValue('CASE')];
  var textOrder = operator ? Blockly.R.ORDER_MEMBER :
      Blockly.R.ORDER_NONE;
  var text = Blockly.R.valueToCode(block, 'TEXT',
      textOrder) || '\'\'';

  var code = operator + text + ')';

  return [code, Blockly.R.ORDER_FUNCTION_CALL];
};

Blockly.R['text_trim'] = function(block) {
  // Trim spaces.
  var text = Blockly.R.valueToCode(block, 'TEXT',
  Blockly.R.ORDER_MEMBER) || '\'\'';
  
  var code = 'install.packages("stringr") \nlibrary(stringr) \n\n'
  
  var OPERATORS = {
    'LEFT': `str_trim(${text}, "left")`,
    'RIGHT': `str_trim(${text}, "right")`,
    'BOTH': `str_trim(${text})`
  };
  
  var operator = OPERATORS[block.getFieldValue('MODE')];

  return [code + operator, Blockly.R.ORDER_FUNCTION_CALL];
};

Blockly.R['text_print'] = function(block) {
  // Print statement.
  var msg = Blockly.R.valueToCode(block, 'TEXT',
      Blockly.R.ORDER_NONE) || '\'\'';
  return 'print(' + msg + ')\n';
};

Blockly.R['log'] = function(block) {
  // Print statement.
  var msg = Blockly.R.valueToCode(block, 'log',
      Blockly.R.ORDER_NONE) || '\'\'';
  return 'print(' + msg + ')\n';
};

Blockly.R['text_prompt_ext'] = function(block) {
  // Prompt function.
  if (block.getField('TEXT')) {
    // Internal message.
    var msg = Blockly.R.quote_(block.getFieldValue('TEXT'));
  } else {
    // External message.
    var msg = Blockly.R.valueToCode(block, 'TEXT',
        Blockly.R.ORDER_NONE) || '\'\'';
  }
  var code = 'readline(' + msg + ')';
  var toNumber = block.getFieldValue('TYPE') == 'NUMBER';
  if (toNumber) {
    code = 'as.double(' + code + ')';
  }
  return [code, Blockly.R.ORDER_FUNCTION_CALL];
};

Blockly.R['text_prompt'] = Blockly.R['text_prompt_ext'];

Blockly.R['text_count'] = function(block) {
  var text = Blockly.R.valueToCode(block, 'TEXT',
      Blockly.R.ORDER_NONE) || '\'\'';
  var sub = Blockly.R.valueToCode(block, 'SUB',
      Blockly.R.ORDER_NONE) || '\'\'';
  var functionName = Blockly.R.provideFunction_(
      'textCount',
      ['function ' + Blockly.R.FUNCTION_NAME_PLACEHOLDER_ +
          '(haystack, needle) {',
       '  if (needle.length === 0) {',
       '    return haystack.length + 1;',
       '  } else {',
       '    return haystack.split(needle).length - 1;',
       '  }',
       '}']);
  var code = functionName + '(' + text + ', ' + sub + ')';
  return [code, Blockly.R.ORDER_FUNCTION_CALL];
};

Blockly.R['text_replace'] = function(block) {
  var text = Blockly.R.valueToCode(block, 'TEXT',
      Blockly.R.ORDER_NONE) || '\'\'';
  var from = Blockly.R.valueToCode(block, 'FROM',
      Blockly.R.ORDER_NONE) || '\'\'';
  var to = Blockly.R.valueToCode(block, 'TO',
      Blockly.R.ORDER_NONE) || '\'\'';
  // The regex escaping code below is taken from the implementation of
  // goog.string.regExpEscape.
  var functionName = Blockly.R.provideFunction_(
      'textReplace',
      ['function ' + Blockly.R.FUNCTION_NAME_PLACEHOLDER_ +
          '(haystack, needle, replacement) {',
       '  needle = ' +
           'needle.replace(/([-()\\[\\]{}+?*.$\\^|,:#<!\\\\])/g,"\\\\$1")',
       '                 .replace(/\\x08/g,"\\\\x08");',
       '  return haystack.replace(new RegExp(needle, \'g\'), replacement);',
       '}']);
  var code = functionName + '(' + text + ', ' + from + ', ' + to + ')';
  return [code, Blockly.R.ORDER_FUNCTION_CALL];
};

Blockly.R['text_reverse'] = function(block) {
  var text = Blockly.R.valueToCode(block, 'TEXT',
      Blockly.R.ORDER_MEMBER) || '\'\'';
  var code = text + '.split(\'\').reverse().join(\'\')';
  return [code, Blockly.R.ORDER_FUNCTION_CALL];
};
