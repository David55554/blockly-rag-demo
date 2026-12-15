Blockly.R['lists_create_empty'] = function(block) {
  // Create an empty list.
  return ['()', Blockly.R.ORDER_ATOMIC];
};

Blockly.R['lists_create_with'] = function(block) {
  // Create a list with any number of elements of any type.
  var elements = new Array(block.itemCount_);
  for (var i = 0; i < block.itemCount_; i++) {
    elements[i] = Blockly.R.valueToCode(block, 'ADD' + i,
        Blockly.R.ORDER_NONE) || 'NULL';
  }

  var code = 'c(' + elements.join(', ') + ')';
  
  for(var i = 0; i < elements.length; i++){
    if(/^c\(/.test(elements[i])){
      var code = 'cbind(' + elements.join(', ') + ')';
    }
  }

  return [code, Blockly.R.ORDER_ATOMIC];
};

Blockly.R['lists_repeat'] = function(block) {
  // Create a list with one element repeated.
  var element = Blockly.R.valueToCode(block, 'ITEM',
      Blockly.R.ORDER_NONE) || 'null';
  var repeatCount = Blockly.R.valueToCode(block, 'NUM',
      Blockly.R.ORDER_NONE) || '0';
  var code = 'rep(' + element + ', ' + repeatCount + ')';
  return [code, Blockly.R.ORDER_FUNCTION_CALL];
};

Blockly.R['lists_length'] = function(block) {
  // String or array length.
  var list = Blockly.R.valueToCode(block, 'VALUE',
      Blockly.R.ORDER_MEMBER) || 'c()';
  return ['length('+ list + ')', Blockly.R.ORDER_MEMBER];
};

Blockly.R['lists_isEmpty'] = function(block) {
  // Is the string null or array empty?
  var list = Blockly.R.valueToCode(block, 'VALUE',
      Blockly.R.ORDER_MEMBER) || 'c()';
  return ['length('+ list +')==0', Blockly.R.ORDER_LOGICAL_NOT];
};

Blockly.R['lists_indexOf'] = function(block) {
  // Find an item in the list.
  var item = Blockly.R.valueToCode(block, 'FIND',
  Blockly.R.ORDER_NONE) || '\'\'';
  var list = Blockly.R.valueToCode(block, 'VALUE',
  Blockly.R.ORDER_MEMBER) || 'c()';
  var operator = block.getFieldValue('END');

  if(operator == 'FIRST'){
    var code = 'match(' + item + ', ' + list + ')';
  }else{
    var code = 'length(' + list + ') - match(' + item + ', rev(' + list + ')) + 1';
  } 

  return [code, Blockly.R.ORDER_FUNCTION_CALL];
};

Blockly.R['lists_getIndex'] = function(block) {
  // Get element at index.
  // Note: Until January 2013 this block did not have MODE or WHERE inputs.
  var mode = block.getFieldValue('MODE') || 'GET';
  var where = block.getFieldValue('WHERE') || 'FROM_START';
  var listOrder = (where == 'RANDOM') ? Blockly.R.ORDER_NONE :
      Blockly.R.ORDER_MEMBER;
  var list = Blockly.R.valueToCode(block, 'VALUE', listOrder) || 'c()';

  switch (where) {
    case ('FIRST'):
      if (mode == 'GET') {
        var code = list + '[1]';
        return [code, Blockly.R.ORDER_MEMBER];
      } else if (mode == 'GET_REMOVE') {
        var code = list + '[-1]';
        return [code, Blockly.R.ORDER_MEMBER];
      } else if (mode == 'REMOVE') {
        return list + '[-1]\n';
      }
      break;
    case ('LAST'):
      if (mode == 'GET') {
        var code = list + '[length(' + list + ')]';
        return [code, Blockly.R.ORDER_MEMBER];
      } else if (mode == 'GET_REMOVE') {
        var code = 'head(' + list + ', -1)';
        return [code, Blockly.R.ORDER_MEMBER];
      } else if (mode == 'REMOVE') {
        return 'head(' + list + ', -1)';
      }
      break;
    case ('FROM_START'):
      var at = Blockly.R.getAdjusted(block, 'AT', 1);
      if (mode == 'GET') {
        var code = list + '[' + at + ']';
        return [code, Blockly.R.ORDER_MEMBER];
      } else if (mode == 'GET_REMOVE') {
        var code = list + '[-' + at + ']';
        return [code, Blockly.R.ORDER_FUNCTION_CALL];
      } else if (mode == 'REMOVE') {
        return list + '[-' + at + ']';
      }
      break;
    case ('FROM_END'):
      var at = Blockly.R.getAdjusted(block, 'AT', 1);
      if (mode == 'GET') {
        var code = 'rev(' + list + ')[' + at + ']';
        return [code, Blockly.R.ORDER_FUNCTION_CALL];
      } else if (mode == 'GET_REMOVE') {
        var code = 'rev(rev(' + list + ')[-' + at + '])';
        return [code, Blockly.R.ORDER_FUNCTION_CALL];
      } else if (mode == 'REMOVE') {
        return 'rev(rev(' + list + ')[-' + at + '])';
      }
      break;
    case ('RANDOM'):
      if(mode == 'GET'){
        var code = list + '[sample(1:length(' + list + '), 1)]';
        return [code, Blockly.R.ORDER_FUNCTION_CALL];
      }else if(mode == 'GET_REMOVE' || mode == 'REMOVE'){
        return list + '[-sample(1:length(' + list + '), 1)]';
      }
      break;
  }
  throw Error('Unhandled combination (lists_getIndex).');
};

Blockly.R['lists_setIndex'] = function(block) {
  // Set element at index.
  var list = Blockly.R.valueToCode(block, 'LIST', Blockly.R.ORDER_MEMBER) || 'c()';
  var mode = block.getFieldValue('MODE') || 'GET';
  var where = block.getFieldValue('WHERE') || 'FROM_START';
  var value = Blockly.R.valueToCode(block, 'TO', Blockly.R.ORDER_ASSIGNMENT) || 'null';

  function cacheList() {
    if (list.match(/^\w+$/)) {
      return '';
    }
    var listVar = Blockly.R.nameDB_.getDistinctName(
        'tmpList', Blockly.VARIABLE_CATEGORY_NAME);
    var code = listVar + ' <- ' + list + ';\n';
    list = listVar;
    return code;
  }

  switch (where) {
    case ('FIRST'):
      if (mode == 'SET') {
          var code = cacheList();
          code += list + '[1] <- ' + value + '\n';
          return code;
      } else if (mode == 'INSERT') {
        var code = cacheList();
        code += 'append(' + list + ', ' + value + ', after = 0)\n'; 
        return code
      }
      break;
    case ('LAST'):
      if (mode == 'SET') {
        var code = cacheList();
        code += list + '[length(' + list + ')] <- ' + value + '\n';
        return code;
      } else if (mode == 'INSERT') {
        var code = cacheList();
        code += 'append(' + list + ', ' + value + ')';
        return code;
      }
      break;
    case ('FROM_START'):
      var at = Blockly.R.getAdjusted(block, 'AT', 1);
      if (mode == 'SET') {
        var code = cacheList();
        code += list + '[' + at + '] <- ' + value + '\n';
        return code;
      } else if (mode == 'INSERT') {
        var code = cacheList();
        code += 'append(' + list + ', ' + value + ', ' + at + ')';
        return code;
      }
      break;
    case ('FROM_END'):
      var code = cacheList();
      if (mode == 'SET') {
        var at = Blockly.R.getAdjusted(block, 'AT');
        code += list + '[length(' + list + ') - ' + at + '] <- ' + value;
        return code;
      } else if (mode == 'INSERT') {
        var at = Blockly.R.getAdjusted(block, 'AT', 1);
        code += 'append(' + list + ', ' + value + ', length(' + list + ') - ' + at + ')';
        return code;
      }
      break;
    case ('RANDOM'):
      var code = cacheList();
      if (mode == 'SET') {
        code += list + '[sample(1 : length(' + list + '), 1)] <- ' + value + '\n';
        return code;
      } else if (mode == 'INSERT') {
        code += 'append(' + list + ', ' + value + ', sample(1 : length(' + list + '), 1))\n';
        return code;
      }
      break;
  }
  throw Error('Unhandled combination (lists_setIndex).');
};

/**
 * Returns an expression calculating the index into a list.
 * @param {string} listName Name of the list, used to calculate length.
 * @param {string} where The method of indexing, selected by dropdown in Blockly
 * @param {string=} opt_at The optional offset when indexing from start/end.
 * @return {string|undefined} Index expression.
 * @private
 */
Blockly.R.getIndex_ = function(listName, where, opt_at) {
  if (where == 'FIRST') {
    return '0';
  } else if (where == 'FROM_END') {
    return listName + '.length - 1 - ' + opt_at;
  } else if (where == 'LAST') {
    return listName + '.length - 1';
  } else {
    return opt_at;
  }
};

Blockly.R['lists_getSublist'] = function(block) {
  // Get sublist.
  var list = Blockly.R.valueToCode(block, 'LIST',
      Blockly.R.ORDER_MEMBER) || 'c()';
  var where1 = block.getFieldValue('WHERE1');
  var where2 = block.getFieldValue('WHERE2');
  
  if (where1 == 'FIRST' && where2 == 'LAST') {
    var code = list + '[1: length(' + list + ')]';
    return [code, Blockly.R.ORDER_FUNCTION_CALL];
  }
  
  var at1 = Blockly.R.getAdjusted(block, 'AT1', 1);
  var at2 = Blockly.R.getAdjusted(block, 'AT2', 1);

  switch (where1) {
    case 'FROM_START':
      if(where2 == 'FROM_START'){
        var code = list + '[' + at1 + ':' + at2 + ']';
      }else if(where2 == 'FROM_END'){
        var at2 = Blockly.R.getAdjusted(block, 'AT2');
        var code = list + '[' + at1 + ': (length(' + list + ') - ' + at2 + ')]';
      }else if(where2 == 'LAST'){
        var code = list + '[' + at1 + ': length(' + list + ')]';
      }
      break;
  
    case 'FROM_END':
      var at1 = Blockly.R.getAdjusted(block, 'AT1');
      if(where2 == 'FROM_START'){
        var code = list + '[' + '(length(' + list + ') - ' + at1 +  '):' + at2 + ']';
      }else if(where2 == 'FROM_END'){
        var at2 = Blockly.R.getAdjusted(block, 'AT2');
        var code = list + '[' + '(length(' + list + ') - ' + at1 +  '): (length(' + list + ') - ' + at2 + ')]';
      }else if(where2 == 'LAST'){
        var code = list + '[' + '(length(' + list + ') - ' + at1 +  '): length(' + list + ')]';
      }
      break;

    case 'FIRST':
      if(where2 == 'FROM_START'){
        var code = list + '[1:' + at2 + ']';
      }else if(where2 == 'FROM_END'){
        var at2 = Blockly.R.getAdjusted(block, 'AT2');
        var code = list + '[1 : (length(' + list + ') - ' + at2 + ')]';
      }else if(where2 == 'LAST'){
        var code = list + '[1 : length(' + list + ')]';
      }
      break;

  }

  return [code, Blockly.R.ORDER_FUNCTION_CALL];
};

Blockly.R['lists_sort'] = function(block) {
  // Block for sorting a list.
  var list = Blockly.R.valueToCode(block, 'LIST',
      Blockly.R.ORDER_FUNCTION_CALL) || 'c()';
  var direction = block.getFieldValue('DIRECTION') === '1' ? 1 : -1;
  var type = block.getFieldValue('TYPE');

  var code = 'x <- ' + list + '\n';

  switch (type) {
    case 'NUMERIC':
      if(direction == 1){
        return code += 'x[order(x)]';
      }
      else{
        return code += 'x[order(x, decreasing = TRUE)]';
      }
      break;
  
    case 'TEXT':
      if(direction == 1){
        return code += 'x[order(x)]';
      }
      else{
        return code += 'x[order(x, decreasing = TRUE)]';
      }
      break;

    case 'IGNORE_CASE':
      if(direction == 1){
        return code += 'x[order(tolower(x))]';
      }
      else{
        return code += 'x[order(tolower(x), decreasing = TRUE)]';
      }
      break;
  }
};

Blockly.R['lists_split'] = function(block) {
  // Block for splitting text into a list, or joining a list into text.
  var input = Blockly.R.valueToCode(block, 'INPUT',
      Blockly.R.ORDER_MEMBER);
  var delimiter = Blockly.R.valueToCode(block, 'DELIM',
      Blockly.R.ORDER_NONE) || '\'\'';
  var mode = block.getFieldValue('MODE');

  if (mode == 'SPLIT') {
    if (!input) {
      input = '\'\'';
    }
  var code = 'strsplit(' + input + ', ' + delimiter + ')';
  } else if (mode == 'JOIN') {
    if (!input) {
      input = 'c()';
    }
    var code = 'paste(' + input + ', collapse = ' + delimiter + ')';
  } else {
    throw Error('Unknown mode: ' + mode);
  }

  return [code, Blockly.R.ORDER_FUNCTION_CALL];
};

Blockly.R['lists_reverse'] = function(block) {
  // Block for reversing a list.
  var list = Blockly.R.valueToCode(block, 'LIST',
      Blockly.R.ORDER_FUNCTION_CALL) || 'c()';
  var code = 'rev(' + list + ')';
  return [code, Blockly.R.ORDER_FUNCTION_CALL];
};
