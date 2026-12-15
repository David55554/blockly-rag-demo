Blockly.JavaScript['log'] = function(block) {
  var log = Blockly.JavaScript.valueToCode(block, 'log', Blockly.JavaScript.ORDER_MEMBER) || ''
  
  return 'console.log('+ log +')'
}

Blockly.Node['log'] = function(block) {
  var log = Blockly.Node.valueToCode(block, 'log', Blockly.Node.ORDER_MEMBER) || ''
  
  if(block.getInputTargetBlock('log') && block.getInputTargetBlock('log').type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var name_variable = Blockly.Node.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        var code_variable = Blockly.Node.valueToCode(myblocks[i], 'VALUE', Blockly.Node.ORDER_MEMBER)
        if(log == name_variable && code_variable.includes('read')){
          return `${log}.then(res => console.log(res))`
        }
      }
    }
  }

  if(log.includes("read")){
    return `${log}.then(res => console.log(res))`
  }

  return 'console.log('+ log +')'
}

Blockly.Python['log'] = function(block) {
  var log = Blockly.Python.valueToCode(block, 'log', Blockly.Python.ORDER_MEMBER) || ''
  
  return 'print('+ log +')'
}

Blockly.JavaScript['text_print'] = function(block) {
  var value = Blockly.JavaScript.valueToCode(block, 'TEXT', Blockly.JavaScript.ORDER_MEMBER) || '';

  // The RAG blocks log, so Play shows the result in the Output box.
  var child = block.getInputTargetBlock('TEXT')
  if (child && ragHasBlockJavaScript(block, child.type)) {
    return 'console.log(' + value + ');\n'
  }

  var text_print = Blockly.JavaScript.provideFunction_(
    'text_print',
    [ 
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(value){',
      `    window.alert(await value)`,
      '}'
    ]);

  var code = text_print + '(' + value + ');'
  return code
}

Blockly.Node['text_print'] = function(block) {
  var value = Blockly.Node.valueToCode(block, 'TEXT', Blockly.Node.ORDER_MEMBER) || ''
  
  var value_block = block.getInputTargetBlock('TEXT')
  if(value_block && value_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Node.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === value){
          value_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  let blocksToString = ["confusionMatrix", "correlation"]

  var code = 'window.alert(' + value + ')'

  if(value_block && blocksToString.includes(value_block.type)){
    code = 'window.alert(JSON.stringify(' + value + '))'
  }
  
  return code
}