Blockly.Julia['lists_create_empty'] = function(block) {
  // Create an empty list.
  return ['[]', Blockly.Julia.ORDER_ATOMIC];
};

Blockly.Julia['lists_create_with'] = function(block) {
  // Create a list with any number of elements of any type.
  var elements = new Array(block.itemCount_);
  for (var i = 0; i < block.itemCount_; i++) {
    elements[i] = Blockly.Julia.valueToCode(block, 'ADD' + i,
        Blockly.Julia.ORDER_NONE) || 'nothing';
  }

  var code = '[' + elements.join(', ') + ']';
  return [code, Blockly.Julia.ORDER_ATOMIC];
};

Blockly.Julia['lists_repeat'] = function(block) {
  // Create a list with one element repeated.
  var element = Blockly.Julia.valueToCode(block, 'ITEM',
      Blockly.Julia.ORDER_NONE) || 'null';
  var repeatCount = Blockly.Julia.valueToCode(block, 'NUM',
      Blockly.Julia.ORDER_NONE) || '0';
  var code = 'fill(' + element + ', ' + repeatCount + ')';
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
};

Blockly.Julia['lists_length'] = function(block) {
  // String or array length.
  var list = Blockly.Julia.valueToCode(block, 'VALUE',
      Blockly.Julia.ORDER_MEMBER) || '[]';
  return ['length('+ list + ')', Blockly.Julia.ORDER_MEMBER];
};

Blockly.Julia['lists_isEmpty'] = function(block) {
  // Is the string null or array empty?
  var list = Blockly.Julia.valueToCode(block, 'VALUE',
      Blockly.Julia.ORDER_MEMBER) || '[]';
  return ['length('+ list +') == 0', Blockly.Julia.ORDER_LOGICAL_NOT];
};

Blockly.Julia['lists_indexOf'] = function(block) {
  // Find an item in the list.
  var item = Blockly.Julia.valueToCode(block, 'FIND',
  Blockly.Julia.ORDER_NONE) || '\'\'';
  var list = Blockly.Julia.valueToCode(block, 'VALUE',
  Blockly.Julia.ORDER_MEMBER) || 'c()';
  var operator = block.getFieldValue('END');

  if(operator == 'FIRST'){
    var code = 'findfirst(isequal(' + item + '), ' + list + ')';
  }else{
    var code = 'findlast(isequal(' + item + '), ' + list + ')';
  } 

  return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
};

Blockly.Julia['lists_getIndex'] = function(block) {
  // Get element at index.
  // Note: Until January 2013 this block did not have MODE or WHERE inputs.
  var mode = block.getFieldValue('MODE') || 'GET';
  var where = block.getFieldValue('WHERE') || 'FROM_START';
  var listOrder = (where == 'RANDOM') ? Blockly.Julia.ORDER_NONE :
      Blockly.Julia.ORDER_MEMBER;
  var list = Blockly.Julia.valueToCode(block, 'VALUE', listOrder) || '[]';

  switch (where) {
    case ('FIRST'):
      if (mode == 'GET') {
        var code = list + '[1]';
        return [code, Blockly.Julia.ORDER_MEMBER];
      } else if (mode == 'GET_REMOVE') {
        var code = 'popfirst!(' + list + ')';
        return [code, Blockly.Julia.ORDER_MEMBER];
      } else if (mode == 'REMOVE') {
        return 'popfirst!(' + list + ')\n';
      }
      break;
    case ('LAST'):
      if (mode == 'GET') {
        var code = list + '[lastindex(' + list + ')]';
        return [code, Blockly.Julia.ORDER_MEMBER];
      } else if (mode == 'GET_REMOVE') {
        var code = 'pop!(' + list + ')';
        return [code, Blockly.Julia.ORDER_MEMBER];
      } else if (mode == 'REMOVE') {
        return 'pop!(' + list + ')';
      }
      break;
    case ('FROM_START'):
      var at = Blockly.Julia.getAdjusted(block, 'AT', 1);
      if (mode == 'GET') {
        var code = list + '[' + at + ']';
        return [code, Blockly.Julia.ORDER_MEMBER];
      } else if (mode == 'GET_REMOVE') {
        var code = 'splice!(' + list + ', ' + at + ')';
        return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
      } else if (mode == 'REMOVE') {
        return 'splice!(' + list + ', ' + at + ')';
      }
      break;
    case ('FROM_END'):
      var at = Blockly.Julia.getAdjusted(block, 'AT', 1);
      if (mode == 'GET') {
        var code = list + '[end-' + (at-1) + ']';
        return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
      } else if (mode == 'GET_REMOVE') {
        var code = 'splice!(' + list + ', ' + list  + '[end-' + (at-1) + '])';
        return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
      } else if (mode == 'REMOVE') {
        return 'splice!(' + list + ', ' + list  + '[end-' + (at-1) + '])';
      }
      break;
    case ('RANDOM'):
      if(mode == 'GET'){
        var code = 'rand(' + list + ')';
        return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
      }else if(mode == 'GET_REMOVE'){
        
        var code = 'splice!(' + list + ', rand(1:length(' + list + ')))';
        return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
      }else if(mode == 'REMOVE'){
        
        return 'splice!(' + list + ', rand(1:length(' + list + ')))';

      }
      break;
  }
  throw Error('Unhandled combination (lists_getIndex).');
};

Blockly.Julia['lists_setIndex'] = function(block) {
  // Set element at index.
  var list = Blockly.Julia.valueToCode(block, 'LIST', Blockly.Julia.ORDER_MEMBER) || '[]';
  var mode = block.getFieldValue('MODE') || 'GET';
  var where = block.getFieldValue('WHERE') || 'FROM_START';
  var value = Blockly.Julia.valueToCode(block, 'TO', Blockly.Julia.ORDER_ASSIGNMENT) || 'nothing';

  function cacheList() {
    if (list.match(/^\w+$/)) {
      return '';
    }
    var listVar = Blockly.Julia.nameDB_.getDistinctName(
        'tmpList', Blockly.VARIABLE_CATEGORY_NAME);
    var code = listVar + ' = ' + list + ';\n';
    list = listVar;
    return code;
  }

  switch (where) {
    case ('FIRST'):
      if (mode == 'SET') {
          var code = cacheList();
          code += list + '[1] = ' + value + '\n';
          return code;
      } else if (mode == 'INSERT') {
        var code = cacheList();
        code += 'pushfirst!(' + list + ', ' + value + ')\n'; 
        return code
      }
      break;
    case ('LAST'):
      if (mode == 'SET') {
        var code = cacheList();
        code += list + '[end] = ' + value + '\n';
        return code;
      } else if (mode == 'INSERT') {
        var code = cacheList();
        code += 'push!(' + list + ', ' + value + ')';
        return code;
      }
      break;
    case ('FROM_START'):
      var at = Blockly.Julia.getAdjusted(block, 'AT', 1);
      if (mode == 'SET') {
        var code = cacheList();
        code += list + '[' + at + '] = ' + value + '\n';
        return code;
      } else if (mode == 'INSERT') {
        var code = cacheList();
        code += 'insert!(' + list + ', ' + at + ', ' + value + ')';
        return code;
      }
      break;
    case ('FROM_END'):
      var code = cacheList();
      if (mode == 'SET') {
        var at = Blockly.Julia.getAdjusted(block, 'AT');
        code += list + '[end-' + (at) + '] = ' + value + '\n';
        return code;
      } else if (mode == 'INSERT') {
        var at = Blockly.Julia.getAdjusted(block, 'AT', 1);
        code += 'insert!(' + list + ', ' + list + '[end-' + (at-1) + '], ' + value + ')';
        return code;
      }
      break;
    case ('RANDOM'):
      var code = cacheList();
      if (mode == 'SET') {
        code += list + '[rand(1 : length(' + list + '))] = ' + value + '\n';
        return code;
      } else if (mode == 'INSERT') {
        code += 'insert!(' + list + ', ' + list + '[rand(1:length(' + list + '))], ' + value +  ')\n';
        return code;
      }
      break;
  }
  throw Error('Unhandled combination (lists_setIndex).');
};

Blockly.Julia['lists_getSublist'] = function(block) {
  // Get sublist.
  var list = Blockly.Julia.valueToCode(block, 'LIST',
      Blockly.Julia.ORDER_MEMBER) || '[]';
  var where1 = block.getFieldValue('WHERE1');
  var where2 = block.getFieldValue('WHERE2');
  
  if (where1 == 'FIRST' && where2 == 'LAST') {
    var code = list + '[1: length(' + list + ')]';
    return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
  }
  
  var at1 = Blockly.Julia.getAdjusted(block, 'AT1', 1);
  var at2 = Blockly.Julia.getAdjusted(block, 'AT2', 1);

  switch (where1) {
    case 'FROM_START':
      if(where2 == 'FROM_START'){
        var code = list + '[' + at1 + ':' + at2 + ']';
      }else if(where2 == 'FROM_END'){
        var at2 = Blockly.Julia.getAdjusted(block, 'AT2', true);
        var code = list + '[' + at1 + ': (length(' + list + ') - ' + at2 + ')]';
      }else if(where2 == 'LAST'){
        var code = list + '[' + at1 + ': length(' + list + ')]';
      }
      break;
  
    case 'FROM_END':
      var at1 = Blockly.Julia.getAdjusted(block, 'AT1');
      if(where2 == 'FROM_START'){
        var code = list + '[' + '(length(' + list + ') - ' + at1 +  '):' + at2 + ']';
      }else if(where2 == 'FROM_END'){
        var at2 = Blockly.Julia.getAdjusted(block, 'AT2');
        var code = list + '[' + '(length(' + list + ') - ' + at1 +  '): (length(' + list + ') - ' + at2 + ')]';
      }else if(where2 == 'LAST'){
        var code = list + '[' + '(length(' + list + ') - ' + at1 +  '): length(' + list + ')]';
      }
      break;

    case 'FIRST':
      if(where2 == 'FROM_START'){
        var code = list + '[1:' + at2 + ']';
      }else if(where2 == 'FROM_END'){
        var at2 = Blockly.Julia.getAdjusted(block, 'AT2');
        var code = list + '[1 : (length(' + list + ') - ' + at2 + ')]';
      }else if(where2 == 'LAST'){
        var code = list + '[1 : length(' + list + ')]';
      }
      break;

  }

  return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
};

Blockly.Julia['lists_split'] = function(block) {
  // Block for splitting text into a list, or joining a list into text.
  var input = Blockly.Julia.valueToCode(block, 'INPUT',
      Blockly.Julia.ORDER_MEMBER);
  var delimiter = Blockly.Julia.valueToCode(block, 'DELIM',
      Blockly.Julia.ORDER_NONE) || '\'\'';
  var mode = block.getFieldValue('MODE');

  if (mode == 'SPLIT') {
    if (!input) {
      input = '\'\'';
    }
  var code = 'split(' + input + ', ' + delimiter + ')';
  } else if (mode == 'JOIN') {
    if (!input) {
      input = '[]';
    }
    var code = 'join(' + input + ', ' + delimiter + ')';
  } else {
    throw Error('Unknown mode: ' + mode);
  }

  return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
};

Blockly.Julia['lists_sort'] = function(block) {
  // Block for sorting a list.
  var list = Blockly.Julia.valueToCode(block, 'LIST',
      Blockly.Julia.ORDER_FUNCTION_CALL) || '[]';
  var direction = block.getFieldValue('DIRECTION') === '1' ? 1 : -1;
  var type = block.getFieldValue('TYPE');

  switch (type) {
    case 'NUMERIC':
      if(direction == 1){
        var code = 'sort(' + list + ')';
      }
      else{
        code = 'sort(' + list + ', rev = true)';
      }
      break;
  
    case 'TEXT':
      if(direction == 1){
        code = 'sort(' + list + ')';
      }
      else{
        code = 'sort(' + list + ', rev = true)';
      }
      break;

    case 'IGNORE_CASE':
      if(direction == 1){
        code = 'sort(' + list + ')';
        code = 'sort(' + list + ', lt=(a, b) -> lowercase(a) < lowercase(b))'
      }
      else{
        code = 'sort!(' + list + ', lt=(a, b) -> lowercase(a) > lowercase(b))';
      }
      break;
  }

  return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
};