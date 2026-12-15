function getFeatureBlockHTML(block){
  let features = Blockly.Node.valueToCode(block, 'features', Blockly.Node.ORDER_MEMBER) || '[]'

  var features_block = block.getInputTargetBlock('features')
  if(features_block && features_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Node.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === features){
          features_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }
  return features_block
}
function getLabelBlockHTML(block){
  let label = Blockly.Node.valueToCode(block, 'label', Blockly.Node.ORDER_MEMBER) || '[]'

  var label_block = block.getInputTargetBlock('label')
  if(label_block && label_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Node.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === label){
          label_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }
  return label_block
}

Blockly.Node['linear_regression_predictor'] = function(block) {
  const model = Blockly.Node.valueToCode(block, 'model', Blockly.Node.ORDER_MEMBER)
  let features = Blockly.Node.valueToCode(block, 'features', Blockly.Node.ORDER_MEMBER)

  let features_block = getFeatureBlockHTML(block)
  if(features_block && features_block.type == "lists_create_with"){
    features = `math.transpose(${features})`
  }

  let code = `${model}.predict(${features})`
  return [code, Blockly.Node.ORDER_FUNCTION_CALL]
};

Blockly.Node['logistic_regression_predictor'] = function(block) {
  const model = Blockly.Node.valueToCode(block, 'model', Blockly.Node.ORDER_MEMBER)
  let features = Blockly.Node.valueToCode(block, 'features', Blockly.Node.ORDER_MEMBER)

  let features_block = getFeatureBlockHTML(block)
  if(features_block && features_block.type == "lists_create_with"){
    features = `math.transpose(${features})`
  }

  let code = `${model}.predict(new ML.Matrix(${features}))`
  return [code, Blockly.Node.ORDER_FUNCTION_CALL]
};

Blockly.Node['knn_predictor'] = function(block) {
  const model = Blockly.Node.valueToCode(block, 'model', Blockly.Node.ORDER_MEMBER)
  let features = Blockly.Node.valueToCode(block, 'features', Blockly.Node.ORDER_MEMBER)

  let features_block = getFeatureBlockHTML(block)
  if(features_block && features_block.type == "lists_create_with"){
    features = `math.transpose(${features})`
  }

  let code = `${model}.predict(${features})`
  return [code, Blockly.Node.ORDER_FUNCTION_CALL]
};

Blockly.Node['naive_bayes_predictor'] = function(block) {
  const model = Blockly.Node.valueToCode(block, 'model', Blockly.Node.ORDER_MEMBER)
  let features = Blockly.Node.valueToCode(block, 'features', Blockly.Node.ORDER_MEMBER)

  let features_block = getFeatureBlockHTML(block)
  if(features_block && features_block.type == "lists_create_with"){
    features = `math.transpose(${features})`
  }

  let code = `${model}.predict(${features})`
  return [code, Blockly.Node.ORDER_FUNCTION_CALL]
};

Blockly.Node['decision_tree_predictor'] = function(block) {
  const model = Blockly.Node.valueToCode(block, 'model', Blockly.Node.ORDER_MEMBER)
  let features = Blockly.Node.valueToCode(block, 'features', Blockly.Node.ORDER_MEMBER)

  let features_block = getFeatureBlockHTML(block)
  if(features_block && features_block.type == "lists_create_with"){
    features = `math.transpose(${features})`
  }

  let code = `${model}.predict(${features})`
  return [code, Blockly.Node.ORDER_FUNCTION_CALL]
};

Blockly.Node['neural_network_predictor'] = function(block) {
  const model = Blockly.Node.valueToCode(block, 'model', Blockly.Node.ORDER_MEMBER)
  let features = Blockly.Node.valueToCode(block, 'features', Blockly.Node.ORDER_MEMBER)

  let features_block = getFeatureBlockHTML(block)
  if(features_block && features_block.type == "lists_create_with"){
    features = `math.transpose(${features})`
  }

  let code = `${model}.predict(${features})`
  return [code, Blockly.Node.ORDER_FUNCTION_CALL]
};