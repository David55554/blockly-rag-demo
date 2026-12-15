function getFeatureBlockR(block){
  let features = Blockly.R.valueToCode(block, 'features', Blockly.R.ORDER_MEMBER) || '[]'

  var features_block = block.getInputTargetBlock('features')
  if(features_block && features_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.R.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === features){
          features_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }
  return features_block
}

function getModelBlockR(block){
  let model = Blockly.R.valueToCode(block, 'model', Blockly.R.ORDER_MEMBER) || '[]'

  var model_block = block.getInputTargetBlock('model')
  if(model_block && model_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.R.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === model){
          model_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }
  return model_block
}


Blockly.R['linear_regression_predictor'] = function(block) {
  const model = Blockly.R.valueToCode(block, 'model', Blockly.R.ORDER_MEMBER) || 'c()';
  let features = Blockly.R.valueToCode(block, 'features', Blockly.R.ORDER_MEMBER) || 'c()';

  var features_block = getFeatureBlockR(block)
  
  var code = `predict(${model}, ${features})`

  if(features_block && features_block.type == "lists_create_with"){
    var code = `predict(${model}, as.data.frame(${features}))`
  }

  return [code, Blockly.R.ORDER_FUNCTION_CALL];
};

Blockly.R['logistic_regression_predictor'] = function(block) {
  const model = Blockly.R.valueToCode(block, 'model', Blockly.R.ORDER_MEMBER) || 'c()'
  let features = Blockly.R.valueToCode(block, 'features', Blockly.R.ORDER_MEMBER) || 'c()'

  var code =  `factor(predict(${model}, data.frame(${features}), type = "response")>0.5,levels=c(F,T))`
  return [code, Blockly.R.ORDER_FUNCTION_CALL]
};

Blockly.R['knn_predictor'] = function(block) {
  const model = Blockly.R.valueToCode(block, 'model', Blockly.R.ORDER_MEMBER) || 'c()'
  let features = Blockly.R.valueToCode(block, 'features', Blockly.R.ORDER_MEMBER) || 'c()'
  
  model_block = getModelBlockR(block)
  
  let k = 0;
  if(model_block && model_block.type == "knn_model"){
    let child = model_block
    if(child.getInputTargetBlock('k')){
      k = child.getInputTargetBlock('k').inputList[0].fieldRow[0].value_;
    }
  }

  var knnFunction = Blockly.R.provideFunction_(
    'knn_predictor',
    [
      Blockly.R.FUNCTION_NAME_PLACEHOLDER_ + ' <- function(model, features, k) {',
      '    feat_n <- data.frame(features)',
      '    df_n <- cbind(model, feat_n)',
      '    prev_teste <- knn(df_n, df_n, cl = df_n$model ,k=k)',
      '    return(prev_teste)',
      '}'
    ]);

  var code = knnFunction + '(' + model + ', cbind(' + features + '), ' + k + ')';
  return [code, Blockly.R.ORDER_FUNCTION_CALL];
}

Blockly.R['naive_bayes_predictor'] = function(block) {
  const model = Blockly.R.valueToCode(block, 'model', Blockly.R.ORDER_MEMBER) || 'c()'
  let features = Blockly.R.valueToCode(block, 'features', Blockly.R.ORDER_MEMBER) || 'c()'
  
  let code = `predict(${model}, ${features})`
  return [code, Blockly.R.ORDER_FUNCTION_CALL]
};

Blockly.R['decision_tree_predictor'] = function(block) {
  const model = Blockly.R.valueToCode(block, 'model', Blockly.R.ORDER_MEMBER) || 'c()'
  let features = Blockly.R.valueToCode(block, 'features', Blockly.R.ORDER_MEMBER) || 'c()'
  
  let code = `predict(${model}, ${features})`

  let features_block = getFeatureBlockR(block)
  if(features_block && features_block.type == 'lists_create_with'){
     code = `predict(${model}, data.frame(${features}))>0.5`
  }

  return [code, Blockly.R.ORDER_FUNCTION_CALL]
};

Blockly.R['neural_network_predictor'] = function(block) {
  const model = Blockly.R.valueToCode(block, 'model', Blockly.R.ORDER_MEMBER) || 'c()'
  let features = Blockly.R.valueToCode(block, 'features', Blockly.R.ORDER_MEMBER) || 'c()'
  

  let code = `factor(compute(${model}, ${features})$net.result > 0.5 ,levels=c(F,T))`
  return [code, Blockly.R.ORDER_FUNCTION_CALL]
};
