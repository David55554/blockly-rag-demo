function getFeatureBlockPy(block){
  let features = Blockly.Python.valueToCode(block, 'features', Blockly.Python.ORDER_MEMBER) || '[]'

  var features_block = block.getInputTargetBlock('features')
  if(features_block && features_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Python.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === features){
          features_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }
  return features_block
}

Blockly.Python['linear_regression_predictor'] = function(block) {
  const model = Blockly.Python.valueToCode(block, 'model', Blockly.Python.ORDER_MEMBER) || '[]'
  let features = Blockly.Python.valueToCode(block, 'features', Blockly.Python.ORDER_MEMBER) || '[]'

  let features_block = getFeatureBlockPy(block)
  if(features_block && features_block.type == "lists_create_with"){
    features = 'pd.DataFrame(' + features + ').T'
  }
  
  let code = model + '.predict(' + features + ')'
  return [code, Blockly.Python.ORDER_FUNCTION_CALL]
};

Blockly.Python['logistic_regression_predictor'] = function(block) {
  const model = Blockly.Python.valueToCode(block, 'model', Blockly.Python.ORDER_MEMBER) || ''
  let features = Blockly.Python.valueToCode(block, 'features', Blockly.Python.ORDER_MEMBER) || ''

  let features_block = getFeatureBlockPy(block)
  if(features_block && features_block.type == "lists_create_with"){
    features = 'pd.DataFrame(' + features + ').T'
  }

  let code = model + '.predict(' + features + ')'
  return [code, Blockly.Python.ORDER_FUNCTION_CALL]
};

Blockly.Python['knn_predictor'] = function(block) {
  const model = Blockly.Python.valueToCode(block, 'model', Blockly.Python.ORDER_ATOMIC) || '[]'
  let features = Blockly.Python.valueToCode(block, 'features', Blockly.Python.ORDER_ATOMIC) || '[]'
  
  let features_block = getFeatureBlockPy(block)
  if(features_block && features_block.type == "lists_create_with"){
    features = 'pd.DataFrame(' + features + ').T'
  }

  var code = model + '.predict(' + features + ')'
  return [code, Blockly.Python.ORDER_FUNCTION_CALL]
};

Blockly.Python['naive_bayes_predictor'] = function(block) {
  const model = Blockly.Python.valueToCode(block, 'model', Blockly.Python.ORDER_MEMBER) || '[]'
  let features = Blockly.Python.valueToCode(block, 'features', Blockly.Python.ORDER_MEMBER) || '[]'
  
  let features_block = getFeatureBlockPy(block)
  if(features_block && features_block.type == "lists_create_with"){
    features = 'pd.DataFrame(' + features + ').T'
  }

  let code = model + '.predict(' + features + ')'
  return [code, Blockly.Python.ORDER_FUNCTION_CALL]
};

Blockly.Python['decision_tree_predictor'] = function(block) {
  const model = Blockly.Python.valueToCode(block, 'model', Blockly.Python.ORDER_MEMBER) || '[]'
  let features = Blockly.Python.valueToCode(block, 'features', Blockly.Python.ORDER_MEMBER) || '[]'

  let features_block = getFeatureBlockPy(block)
  if(features_block && features_block.type == "lists_create_with"){
    features = 'pd.DataFrame(' + features + ').T'
  }

  let code = model + '.predict(' + features + ')' 
  return [code, Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['neural_network_predictor'] = function(block) {
  const model = Blockly.Python.valueToCode(block, 'model', Blockly.Python.ORDER_MEMBER) || '[]'
  let features = Blockly.Python.valueToCode(block, 'features', Blockly.Python.ORDER_MEMBER) || '[]'
  
  let features_block = getFeatureBlockPy(block)
  if(features_block && features_block.type == "lists_create_with"){
    features = 'pd.DataFrame(' + features + ').T'
  }

  var code = model + '.predict(' + features + ') > 0.5'
  return [code, Blockly.Python.ORDER_FUNCTION_CALL];
};
