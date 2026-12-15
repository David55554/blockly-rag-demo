Blockly.R['frequency'] = function(block){
  let value_x = Blockly.R.valueToCode(block, 'x', Blockly.R.ORDER_MEMBER) || 'c()'
  let bins = Blockly.R.valueToCode(block, 'bins', Blockly.R.ORDER_MEMBER) || 'c()'

  if(bins != 'c()'){
    var code = 'table(cut(unlist(' + value_x + '), ' + bins + '))'
  }else{
    var code = 'table(' + value_x + ')'
  }
  return [code, Blockly.R.ORDER_FUNCTION_CALL]
};

Blockly.R['quartis'] = function(block){
  let value_x = Blockly.R.valueToCode(block, 'x', Blockly.R.ORDER_MEMBER) || ''
  var code =  'summary(' + value_x + ')'
  return [code, Blockly.R.ORDER_FUNCTION_CALL]
};
