Blockly.R['math_number'] = function(block) {
  // Numeric value.
  var code = Number(block.getFieldValue('NUM'));
  var order = code >= 0 ? Blockly.R.ORDER_ATOMIC :
              Blockly.R.ORDER_UNARY_NEGATION;
  return [code, order];
};

Blockly.R['math_single'] = function(block) {
  // Math operators with single operand.
  var operator = block.getFieldValue('OP');
  var code;
  var arg;
  if (operator == 'NEG') {
    // Negation is a special case given its different operator precedence.
    arg = Blockly.R.valueToCode(block, 'NUM',
        Blockly.R.ORDER_UNARY_NEGATION) || '0';
    if (arg[0] == '-') {
      // --3 is not legal in JS.
      arg = ' ' + arg;
    }
    code = '-' + arg;
    return [code, Blockly.R.ORDER_UNARY_NEGATION];
  }
  if (operator == 'SIN' || operator == 'COS' || operator == 'TAN') {
    arg = Blockly.R.valueToCode(block, 'NUM',
        Blockly.R.ORDER_DIVISION) || '0';
  } else {
    arg = Blockly.R.valueToCode(block, 'NUM',
        Blockly.R.ORDER_NONE) || '0';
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
      code = 'ceiling(' + arg + ')';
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
    return [code, Blockly.R.ORDER_FUNCTION_CALL];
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
  return [code, Blockly.R.ORDER_DIVISION];
};

Blockly.R['math_round'] = Blockly.R['math_single'];

Blockly.R['math_trig'] = Blockly.R['math_single'];

Blockly.R['math_arithmetic'] = function(block) {
  // Basic arithmetic operators, and power.
  var OPERATORS = {
    'ADD': [' + ', Blockly.R.ORDER_ADDITION],
    'MINUS': [' - ', Blockly.R.ORDER_SUBTRACTION],
    'MULTIPLY': [' * ', Blockly.R.ORDER_MULTIPLICATION],
    'DIVIDE': [' / ', Blockly.R.ORDER_DIVISION],
    'POWER': [null, Blockly.R.ORDER_NONE]  // Handle power separately.
  };
  var tuple = OPERATORS[block.getFieldValue('OP')];
  var operator = tuple[0];
  var order = tuple[1];
  var argument0 = Blockly.R.valueToCode(block, 'A', order) || '0';
  var argument1 = Blockly.R.valueToCode(block, 'B', order) || '0';
  var code;
  // Power in R requires a special case since it has no operator.
  if (!operator) {
    code = argument0 + '^' + argument1;
    return [code, Blockly.R.ORDER_FUNCTION_CALL];
  }
  code = argument0 + operator + argument1;
  return [code, order];
};

Blockly.R['math_constant'] = function(block) {
  // Constants: PI, E, the Golden Ratio, sqrt(2), 1/sqrt(2), INFINITY.
  var CONSTANTS = {
    'PI': ['pi', Blockly.R.ORDER_MEMBER],
    'E': ['exp(1)', Blockly.R.ORDER_MEMBER],
    'GOLDEN_RATIO':
        ['(1 + sqrt(5)) / 2', Blockly.R.ORDER_DIVISION],
    'SQRT2': ['sqrt(2)', Blockly.R.ORDER_MEMBER],
    'SQRT1_2': ['sqrt(0.5)', Blockly.R.ORDER_MEMBER],
    'INFINITY': ['inf', Blockly.R.ORDER_ATOMIC]
  };
  return CONSTANTS[block.getFieldValue('CONSTANT')];
};

Blockly.R['math_constrain'] = function(block) {
  // Constrain a number between two limits.
  var argument0 = Blockly.R.valueToCode(block, 'VALUE',
      Blockly.R.ORDER_NONE) || '0';
  var argument1 = Blockly.R.valueToCode(block, 'LOW',
      Blockly.R.ORDER_NONE) || '0';
  var argument2 = Blockly.R.valueToCode(block, 'HIGH',
      Blockly.R.ORDER_NONE) || 'Infinity';
  var code = 'min(max(' + argument0 + ', ' + argument1 + '), ' +
      argument2 + ')';
  return [code, Blockly.R.ORDER_FUNCTION_CALL];
};

Blockly.R['math_random_int'] = function(block) {
  // Random integer between [X] and [Y].
  var argument0 = Blockly.R.valueToCode(block, 'FROM',
      Blockly.R.ORDER_NONE) || '0';
  var argument1 = Blockly.R.valueToCode(block, 'TO',
      Blockly.R.ORDER_NONE) || '0';
  var code = 'sample(' + argument0 + ': ' + argument1 + ', 1)';
  return [code, Blockly.R.ORDER_FUNCTION_CALL];
};

Blockly.R['math_atan2'] = function(block) {
  // Arctangent of point (X, Y) in degrees from -180 to 180.
  var argument0 = Blockly.R.valueToCode(block, 'X',
      Blockly.R.ORDER_NONE) || '0';
  var argument1 = Blockly.R.valueToCode(block, 'Y',
      Blockly.R.ORDER_NONE) || '0';
  return ['atan2(' + argument1 + ', ' + argument0 + ') / pi * 180',
      Blockly.R.ORDER_DIVISION];
};

Blockly.R['math_modulo'] = function(block) {
  // Remainder computation.
  var argument0 = Blockly.R.valueToCode(block, 'DIVIDEND',
      Blockly.R.ORDER_MODULUS) || '0';
  var argument1 = Blockly.R.valueToCode(block, 'DIVISOR',
      Blockly.R.ORDER_MODULUS) || '0';
  var code = argument0 + ' %% ' + argument1;
  return [code, Blockly.R.ORDER_MODULUS];
};

Blockly.R['math_random_float'] = function(block) {
  // Random fraction between 0 and 1.
  return ['sample(1:100,1)/100', Blockly.R.ORDER_FUNCTION_CALL];
};

Blockly.R['math_change'] = function(block) {
  // Add to a variable in place.
  var argument0 = Blockly.R.valueToCode(block, 'DELTA',Blockly.R.ORDER_ADDITION) || '0';
  var varName = Blockly.R.nameDB_.getName(block.getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME);

  return varName + ' <- if (typeof(' + varName + ') == \'double\') ' + varName + '+' + argument0 +
      ' else ' + argument0 + '\n';
};

Blockly.R['math_on_list'] = function(block) {
  // Math functions for lists.
  var func = block.getFieldValue('OP');
  var list = Blockly.R.valueToCode(block, 'LIST', Blockly.R.ORDER_NONE) || '[]';
  var code;
  
  switch (func) {
    case 'SUM':
      list = Blockly.R.valueToCode(block, 'LIST', Blockly.R.ORDER_MEMBER) || '[]';
      code = 'sum(' + list + ')';
      break;
    case 'MIN':
      code = 'min(' + list + ')';
      break;
    case 'MAX':
      code = 'max(' + list + ')';
      break;
    case 'AVERAGE':
      code = 'mean(' + list + ')';
      break;
    case 'MEDIAN':
      code = 'median(' + list + ')';
      break;
    case 'MODE':
      code = 'subset(table(' + list + '), table(' + list + ') == max(table(' + list + ')))';
      break;
    case 'STD_DEV':
      code = 'sd(' + list + ')';
      break;
    case 'RANDOM':
      code = 'sample(' + list + ', 1)';
      break;  
  }

  return [code, Blockly.R.ORDER_FUNCTION_CALL];
};

Blockly.R['math_number_property'] = function(block) {
  // Check if a number is even, odd, prime, whole, positive, or negative
  // or if it is divisible by certain number. Returns true or false.
  var number_to_check = Blockly.R.valueToCode(block, 'NUMBER_TO_CHECK',
      Blockly.R.ORDER_MODULUS) || '0';
  var dropdown_property = block.getFieldValue('PROPERTY');
  var code;
  if (dropdown_property == 'PRIME') {
    // Prime is a special case as it is not a one-liner test.
    var functionName = Blockly.R.provideFunction_(
        'mathIsPrime',
        [Blockly.R.FUNCTION_NAME_PLACEHOLDER_ + ' <- function(n) {',
        '    lim <- n/2',
        '    prime <- T',
        '    for(i in 2:lim){',
        '        if(n %% i == 0) prime <- FALSE',
        '    }',
        '',
        '    if(n==2) prime <- T',
        '    if(prime) return(T)',
        '    else return(F)',
        '}']);
    code = functionName + '(' + number_to_check + ')';
    return [code, Blockly.R.ORDER_FUNCTION_CALL];
  }
  switch (dropdown_property) {
    case 'EVEN':
      code = number_to_check + ' %% 2 == 0';
      break;
    case 'ODD':
      code = number_to_check + ' %% 2 == 1';
      break;
    case 'WHOLE':
      code = number_to_check + ' %% 1 == 0';
      break;
    case 'POSITIVE':
      code = number_to_check + ' > 0';
      break;
    case 'NEGATIVE':
      code = number_to_check + ' < 0';
      break;
    case 'DIVISIBLE_BY':
      var divisor = Blockly.R.valueToCode(block, 'DIVISOR',
          Blockly.R.ORDER_MODULUS) || '0';
      code = number_to_check + ' %% ' + divisor + ' == 0';
      break;
  }
  return [code, Blockly.R.ORDER_EQUALITY];
};