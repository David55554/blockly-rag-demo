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

function getModelBlockPy(block){
  let model = Blockly.Python.valueToCode(block, 'model', Blockly.Python.ORDER_MEMBER) || '[]'

  var model_block = block.getInputTargetBlock('model')
  if(model_block && model_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Python.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === model){
          model_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }
  return model_block
}

Blockly.Python['score'] = function(block) {
  const model = Blockly.Python.valueToCode(block, 'model', Blockly.Python.ORDER_MEMBER) || ''
  var model_block = getModelBlockPy(block)

  const model_label = Blockly.Python.valueToCode(model_block, 'label', Blockly.Python.ORDER_MEMBER) || 'None'
  var features = Blockly.Python.valueToCode(model_block, 'features', Blockly.Python.ORDER_MEMBER) || 'None'
  
  const function_name = model_block ? model_block.type : ''
  
  features_block = getFeatureBlockPy(model_block)
  if(features_block && features_block.type == "lists_create_with"){
    features = 'pd.DataFrame(' + features + ').T'
  }

  var code = model + '.score(' + features + ', ' + model_label + ')'
  
  if(function_name == 'neural_network_model'){
    code = 'accuracy_score('+ model +'.predict('+ features +') > 0.5, '+ model_label +')'
  }
  
  return [code, Blockly.Python.ORDER_FUNCTION_CALL]
};

Blockly.Python['accuracy'] = function(block) {
  let predictor = Blockly.Python.valueToCode(block, 'predictor', Blockly.Python.ORDER_ATOMIC) || 'None'
  let expected_y = Blockly.Python.valueToCode(block, 'expected_y', Blockly.Python.ORDER_ATOMIC) || 'None'
 
  var expected_block = block.getInputTargetBlock('expected_y')
  if(expected_block && expected_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Python.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === expected_y){
          expected_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  if(expected_block && expected_block.type == "lists_create_with"){
    expected_y = 'pd.DataFrame(' + expected_y + ')'
  }        

  var code = 'accuracy_score(' + predictor + ', ' + expected_y + ')'
  return [code, Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['confusionMatrix'] = function(block) {
    
  var predictedLabels = Blockly.Python.valueToCode(block, 'predictor', Blockly.Python.ORDER_ATOMIC) || '';
  var trueLabels = Blockly.Python.valueToCode(block, 'true_labels', Blockly.Python.ORDER_ATOMIC) || '';
  
  if(/^\[/.test(trueLabels)){
    trueLabels = 'pd.DataFrame(' + trueLabels + ').T'
  }        

  var code = 'confusion_matrix(' + predictedLabels + ', ' + trueLabels + ')'
  return [code, Blockly.Python.ORDER_MEMBER];
};

Blockly.Python['precisionRecall'] = function(block) {
    
  var predictedLabels = Blockly.Python.valueToCode(block, 'predictor', Blockly.Python.ORDER_ATOMIC) || 'None'
  var trueLabels = Blockly.Python.valueToCode(block, 'true_labels', Blockly.Python.ORDER_ATOMIC) || 'None'
  
  if(/^\[/.test(trueLabels)){
    trueLabels = 'pd.DataFrame(' + trueLabels + ').T'
  }

var code = 'classification_report(' + trueLabels + ', ' +  predictedLabels + ')';
return [code, Blockly.Python.ORDER_MEMBER];
};

Blockly.Python['r2'] = function(block) {
  let model = Blockly.Python.valueToCode(block, 'model', Blockly.Python.ORDER_MEMBER) || ''
  const expected_y = Blockly.Python.valueToCode(block, 'expected_y', Blockly.Python.ORDER_MEMBER) || ''
  
  var model_block = (block.getInputTargetBlock('model')) ? block.getInputTargetBlock('model') : ''

    if(block.getInputTargetBlock('model').type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Python.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === model){
          model_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }
  
  const function_name = model_block.type

  var featuresString = new Array(model_block.itemCount_);
  for (var i = 0; i < model_block.itemCount_; i++) {
    featuresString[i] = Blockly.Python.valueToCode(model_block, 'ADD' + i,
    Blockly.Python.ORDER_NONE) || 'null';
  };

  if(/^\[/.test(expected_y)){
    expected_y = 'pd.DataFrame(' + expected_y + ').T'
  }

  if(function_name == 'linear_regression_model'){
    model = model + '.predict(' + featuresString + ')'
  }

  var code = 'metrics.r2_score(' + expected_y + ', ' + model + ')'
  return [code, Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['correlation'] = function(block){
  const dataframe = Blockly.Python.valueToCode(block, 'dataframe', Blockly.Python.ORDER_MEMBER) || '[]'
  
  let code = dataframe + '.corr()'
  return [code, Blockly.Python.ORDER_FUNCTION_CALL]
};