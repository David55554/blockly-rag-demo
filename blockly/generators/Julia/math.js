Blockly.Julia['math_number'] = function(block) {
  // Numeric value.
  var code = Number(block.getFieldValue('NUM'));
  var order;
  if (code == Infinity) {
    code = 'float("inf")';
    order = Blockly.Julia.ORDER_FUNCTION_CALL;
  } else if (code == -Infinity) {
    code = '-float("inf")';
    order = Blockly.Julia.ORDER_UNARY_SIGN;
  } else {
    order = code < 0 ? Blockly.Julia.ORDER_UNARY_SIGN :
            Blockly.Julia.ORDER_ATOMIC;
  }
  return [code, order];
};

Blockly.Julia['math_arithmetic'] = function(block) {
  // Basic arithmetic operators, and power.
  var OPERATORS = {
    'ADD': [' + ', Blockly.Julia.ORDER_ADDITION],
    'MINUS': [' - ', Blockly.Julia.ORDER_SUBTRACTION],
    'MULTIPLY': [' * ', Blockly.Julia.ORDER_MULTIPLICATION],
    'DIVIDE': [' / ', Blockly.Julia.ORDER_DIVISION],
    'POWER': [null, Blockly.Julia.ORDER_NONE]  // Handle power separately.
  };
  var tuple = OPERATORS[block.getFieldValue('OP')];
  var operator = tuple[0];
  var order = tuple[1];
  var argument0 = Blockly.Julia.valueToCode(block, 'A', order) || '0';
  var argument1 = Blockly.Julia.valueToCode(block, 'B', order) || '0';
  var code;
  // Power in R requires a special case since it has no operator.
  if (!operator) {
    code = argument0 + '^' + argument1;
    return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
  }
  code = argument0 + operator + argument1;
  return [code, order];
};

Blockly.Julia['math_single'] = function(block) {
  // Math operators with single operand.
  var operator = block.getFieldValue('OP');
  var code;
  var arg;
  if (operator == 'NEG') {
    // Negation is a special case given its different operator precedence.
    arg = Blockly.Julia.valueToCode(block, 'NUM',
        Blockly.Julia.ORDER_UNARY_NEGATION) || '0';
    if (arg[0] == '-') {
      // --3 is not legal in JS.
      arg = ' ' + arg;
    }
    code = '-' + arg;
    return [code, Blockly.Julia.ORDER_UNARY_NEGATION];
  }
  if (operator == 'SIN' || operator == 'COS' || operator == 'TAN') {
    arg = Blockly.Julia.valueToCode(block, 'NUM',
        Blockly.Julia.ORDER_DIVISION) || '0';
  } else {
    arg = Blockly.Julia.valueToCode(block, 'NUM',
        Blockly.Julia.ORDER_NONE) || '0';
  }
  // First, handle cases which generate values that don't need parentheses
  // wrapping the code.
  switch (operator) {
    case 'ABS':
      code = 'abs(' + arg + ')';
      break;
    case 'ROOT':
      code = 'sqrt(' + arg + ')';
      break;
    case 'LN':
      code = 'log(' + arg + ')';
      break;
    case 'EXP':
      code = 'exp(' + arg + ')';
      break;
    case 'POW10':
      code = '10^' + arg;
      break;
    case 'ROUND':
      code = 'round(' + arg + ')';
      break;
    case 'ROUNDUP':
      code = 'ceil(' + arg + ')';
      break;
    case 'ROUNDDOWN':
      code = 'floor(' + arg + ')';
      break;
    case 'SIN':
      code = 'sin(' + arg + ')';
      break;
    case 'COS':
      code = 'cos(' + arg + ')';
      break;
    case 'TAN':
      code = 'tan(' + arg + ')';
      break;
  }
  if (code) {
    return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
  }
  // Second, handle cases which generate values that may need parentheses
  // wrapping the code.
  switch (operator) {
    case 'LOG10':
      code = 'log10(' + arg + ')';
      break;
    case 'ASIN':
      code = 'asin(' + arg + ')';
      break;
    case 'ACOS':
      code = 'acos(' + arg + ')';
      break;
    case 'ATAN':
      code = 'atan(' + arg + ')';
      break;
    default:
      throw Error('Unknown math operator: ' + operator);
  }
  return [code, Blockly.Julia.ORDER_DIVISION];
};

Blockly.Julia['math_trig'] = Blockly.Julia['math_single'];

Blockly.Julia['math_constant'] = function(block) {
  // Constants: PI, E, the Golden Ratio, sqrt(2), 1/sqrt(2), INFINITY.
  var CONSTANTS = {
    'PI': ['pi', Blockly.Julia.ORDER_MEMBER],
    'E': ['exp(1)', Blockly.Julia.ORDER_MEMBER],
    'GOLDEN_RATIO':
        ['(1 + sqrt(5)) / 2', Blockly.Julia.ORDER_DIVISION],
    'SQRT2': ['sqrt(2)', Blockly.Julia.ORDER_MEMBER],
    'SQRT1_2': ['sqrt(0.5)', Blockly.Julia.ORDER_MEMBER],
    'INFINITY': ['Inf', Blockly.Julia.ORDER_ATOMIC]
  };
  return CONSTANTS[block.getFieldValue('CONSTANT')];
};

Blockly.Julia['math_number_property'] = function(block) {
  // Check if a number is even, odd, prime, whole, positive, or negative
  // or if it is divisible by certain number. Returns true or false.
  var number_to_check = Blockly.Julia.valueToCode(block, 'NUMBER_TO_CHECK',
      Blockly.Julia.ORDER_MODULUS) || '0';
  var dropdown_property = block.getFieldValue('PROPERTY');
  var code;
  if (dropdown_property == 'PRIME') {
    // Prime is a special case as it is not a one-liner test.
    var functionName = Blockly.Julia.provideFunction_(
        'mathIsPrime',
        ['function ' + Blockly.Julia.FUNCTION_NAME_PLACEHOLDER_ + '(n)',
        '  lim = div(n, 2)',
        '  prime = true',
        '  for i in 2:lim',
        '      if n % i == 0',
        '          prime = false',
        '      end',
        '  end',
        '',
        '  if n == 2',
        '      prime = true',
        '  end',
        '  if prime',
        '      return true',
        '  else',
        '      return false',
        '  end',
        'end',
      ]);
    code = functionName + '(' + number_to_check + ')';
    return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
  }
  switch (dropdown_property) {
    case 'EVEN':
      code = number_to_check + ' % 2 == 0';
      break;
    case 'ODD':
      code = number_to_check + ' % 2 == 1';
      break;
    case 'WHOLE':
      code = 'isinteger(' + number_to_check + ')';
      break;
    case 'POSITIVE':
      code = number_to_check + ' > 0';
      break;
    case 'NEGATIVE':
      code = number_to_check + ' < 0';
      break;
    case 'DIVISIBLE_BY':
      var divisor = Blockly.Julia.valueToCode(block, 'DIVISOR',
          Blockly.Julia.ORDER_MODULUS) || '0';
      code = number_to_check + ' % ' + divisor + ' == 0';
      break;
  }
  return [code, Blockly.Julia.ORDER_EQUALITY];
};

Blockly.Julia['math_round'] = Blockly.Julia['math_single'];

Blockly.Julia['math_on_list'] = function(block) {
  // Math functions for lists.
  var func = block.getFieldValue('OP');
  var list = Blockly.Julia.valueToCode(block, 'LIST', Blockly.Julia.ORDER_NONE) || '[]';
  var code;

  if(func == "MODE"){
    var functionName = Blockly.Julia.provideFunction_(
      'math_modes',
      ['function ' + Blockly.Julia.FUNCTION_NAME_PLACEHOLDER_ + '(some_list)',
      '  modes = []',
      '  counts = []',
      '  maxCount = 1',
      '  for item in some_list',
      '      found = false',
      '      for count in counts',
      '          if count[1] == item',
      '              count[2] += 1',
      '              maxCount = max(maxCount, count[2])',
      '              found = true',
      '          end',
      '      end',
      '      if !found',
      '          push!(counts, [item, 1])',
      '      end',
      '  end',
      '  for count in counts',
      '      if count[2] == maxCount',
      '          push!(modes, count[1])',
      '      end',
      '  end',
      '  return modes',
      'end',
    ]);
    code = functionName + '(' + list + ')';
    return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
  }

  if(func == "STD_DEV"){
    var functionName = Blockly.Julia.provideFunction_(
      'math_standard_deviation',
      ['function ' + Blockly.Julia.FUNCTION_NAME_PLACEHOLDER_ + '(numbers)',
      '  n = length(numbers)',
      '  if n == 0',
      '      return',
      '  end',
      '  mean = sum(numbers) / n',
      '  variance = sum((x - mean) ^ 2 for x in numbers) / n',
      '  return sqrt(variance)',
      'end',
    ]);
    code = functionName + '(' + list + ')';
    return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
  }

  if(func == "AVERAGE"){
    var functionName = Blockly.Julia.provideFunction_(
      'math_mean',
      ['function ' + Blockly.Julia.FUNCTION_NAME_PLACEHOLDER_ + '(myList)',
      '  localList = [e for e in myList if isa(e, Number)]',
      '  if isempty(localList)',
      '      return',
      '  end',
      '  return sum(localList) / length(localList)',
      'end',
    ]);
    code = functionName + '(' + list + ')';
    return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
  }
  
  switch (func) {
    case 'SUM':
      list = Blockly.Julia.valueToCode(block, 'LIST', Blockly.Julia.ORDER_MEMBER) || '[]';
      code = 'sum(' + list + ')';
      break;
    case 'MIN':
      code = 'minimum(' + list + ')';
      break;
    case 'MAX':
      code = 'maximum(' + list + ')';
      break;
    case 'MEDIAN':
      Blockly.Julia.definitions_['import_statistics'] = 'using Statistics'
      code = 'median(' + list + ')';
      break;
    case 'RANDOM':
      code = 'rand(' + list + ')';
      break;  
  }

  return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
};

Blockly.Julia['math_modulo'] = function(block) {
  // Remainder computation.
  var argument0 = Blockly.Julia.valueToCode(block, 'DIVIDEND',
      Blockly.Julia.ORDER_MODULUS) || '0';
  var argument1 = Blockly.Julia.valueToCode(block, 'DIVISOR',
      Blockly.Julia.ORDER_MODULUS) || '0';
  var code = argument0 + ' % ' + argument1;
  return [code, Blockly.Julia.ORDER_MODULUS];
};

Blockly.Julia['math_constrain'] = function(block) {
  // Constrain a number between two limits.
  var argument0 = Blockly.Julia.valueToCode(block, 'VALUE',
      Blockly.Julia.ORDER_NONE) || '0';
  var argument1 = Blockly.Julia.valueToCode(block, 'LOW',
      Blockly.Julia.ORDER_NONE) || '0';
  var argument2 = Blockly.Julia.valueToCode(block, 'HIGH',
      Blockly.Julia.ORDER_NONE) || 'Infinity';
  var code = 'minimum([maximum([' + argument0 + ', ' + argument1 + ']), ' +
      argument2 + '])';
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
};

Blockly.Julia['math_random_int'] = function(block) {
  // Random integer between [X] and [Y].
  var argument0 = Blockly.Julia.valueToCode(block, 'FROM',
      Blockly.Julia.ORDER_NONE) || '0';
  var argument1 = Blockly.Julia.valueToCode(block, 'TO',
      Blockly.Julia.ORDER_NONE) || '0';
  var code = 'rand(' + argument0 + ': ' + argument1 + ')';
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
};

Blockly.Julia['math_random_float'] = function(block) {
  // Random fraction between 0 and 1.
  return ['rand(1:100)/100', Blockly.Julia.ORDER_FUNCTION_CALL];
};

Blockly.Julia['math_atan2'] = function(block) {
  // Arctangent of point (X, Y) in degrees from -180 to 180.
  var argument0 = Blockly.Julia.valueToCode(block, 'X',
      Blockly.Julia.ORDER_NONE) || '0';
  var argument1 = Blockly.Julia.valueToCode(block, 'Y',
      Blockly.Julia.ORDER_NONE) || '0';
  return ['atan(' + argument1 + ', ' + argument0 + ') / pi * 180',
      Blockly.Julia.ORDER_DIVISION];
};
