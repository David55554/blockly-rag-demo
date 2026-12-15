Blockly.Julia['frequency'] = function(block){ 
  let value_x = Blockly.Julia.valueToCode(block, 'x', Blockly.Julia.ORDER_MEMBER) || '""'
  let bins = Blockly.Julia.valueToCode(block, 'bins', Blockly.Julia.ORDER_MEMBER) || ''
  
  Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
  Blockly.Julia.definitions_['import_StatsBase'] = 'Pkg.add("StatsBase")\nusing StatsBase'
  
  var code = 'countmap(' + value_x + ')'

  if(bins){
    Blockly.Julia.definitions_['import_CategoricalArrays'] = 'Pkg.add("CategoricalArrays")\nusing CategoricalArrays'
    code = 'countmap(cut(' + value_x + ', ' + bins + '; extend=true))'
  }

  return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
};

  Blockly.Julia['quartis'] = function(block){
    let value_x = Blockly.Julia.valueToCode(block, 'x', Blockly.Julia.ORDER_MEMBER) || ''

    Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
    Blockly.Julia.definitions_['import_StatsBase'] = 'Pkg.add("StatsBase")\nusing StatsBase'
   
    var code = 'describe(' + value_x + ')'
    return [code, Blockly.Julia.ORDER_FUNCTION_CALL]
  };
  