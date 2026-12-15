Blockly.Python['frequency'] = function(block){ 
  let value_x = Blockly.Python.valueToCode(block, 'x', Blockly.Python.ORDER_MEMBER) || ''
  let bins = Blockly.Python.valueToCode(block, 'bins', Blockly.Python.ORDER_MEMBER) || ''
 

  var child = (block.getInputTargetBlock('x')) ? block.getInputTargetBlock('x') : ''

  if(block.getInputTargetBlock('x').type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Python.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === value_x){
          child = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }
  const function_name = child.type

  if(function_name == 'lists_create_with'){
    var code = 'pd.DataFrame(' + value_x + ').describe()'
  }else{ 
    var code = value_x + '.describe()'
  }

  if(bins){
    if(function_name == 'lists_create_with'){
      var code =  'pd.value_counts(pd.cut(' + 'pd.DataFrame(' + value_x + '), bins=' + bins + '))'
    }else{
      var code =  'pd.value_counts(pd.cut(' + value_x + ', bins=' + bins + '))'
    }
  }else{
    if(function_name == 'lists_create_with'){
      var code = 'pd.DataFrame(' + value_x + ').value_counts()'
    }else{
      var code =  value_x + '.value_counts()'
    }
  }

  return [code, Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['quartis'] = function(block){
  let value_x = Blockly.Python.valueToCode(block, 'x', Blockly.Python.ORDER_MEMBER) || ''
 
  var child = (block.getInputTargetBlock('x')) ? block.getInputTargetBlock('x') : ''

  if(block.getInputTargetBlock('x').type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Python.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === value_x){
          child = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }
  const function_name = child.type

  if(function_name == 'lists_create_with'){
    var code = 'pd.DataFrame(' + value_x + ').describe()'
  }else{ 
    var code = value_x + '.describe()'
  }
  return [code, Blockly.Python.ORDER_FUNCTION_CALL]
};
