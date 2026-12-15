function getFeatureBlockJS(block){
  let features = Blockly.JavaScript.valueToCode(block, 'features', Blockly.JavaScript.ORDER_MEMBER) || '[]'

  var features_block = block.getInputTargetBlock('features')
  if(features_block && features_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.JavaScript.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === features){
          features_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }
  return features_block
}

Blockly.JavaScript['linear_regression_predictor'] = function(block) {
  const model = Blockly.JavaScript.valueToCode(block, 'model', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  let features = Blockly.JavaScript.valueToCode(block, 'features', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  
  var features_block = getFeatureBlockJS(block)

  if(features_block && features_block.type == 'lists_create_with'){
    features = 'transpose(' + features + ')'
  }

  var LRPredictor = Blockly.JavaScript.provideFunction_(
    'LRPredictor',
    [ 
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(model, features){',
      `
        var model = await model
        var features = await features        
        return model.predict(features)
      `,
      '}'
    ]);

  var code = LRPredictor + '(' + model + ', ' + features + ')'
  return[code, Blockly.JavaScript.ORDER_FUNCTION_CALL]
};

Blockly.JavaScript['logistic_regression_predictor'] = function(block) {
  let model = Blockly.JavaScript.valueToCode(block, 'model', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  let features = Blockly.JavaScript.valueToCode(block, 'features', Blockly.JavaScript.ORDER_MEMBER) || '[]'

  var features_block = getFeatureBlockJS(block)

  if(features_block && features_block.type == 'lists_create_with'){
    features = 'transpose(' + features + ')'
  }

  var logregFunction = Blockly.JavaScript.provideFunction_(
    'logisticRegressionPredictor',
    ['async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(model, features) {',
      `
      var model = await model
      var features = await features
    `,
    '   const x = new ML.Matrix(features);',
    '   const prediction = model.predict(x);',
    '   return prediction;',
    '}'
    ]);

  var code = logregFunction + '(' + model + ', ' + features + ')'
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL]
};

Blockly.JavaScript['knn_predictor'] = function(block) {
  const model = Blockly.JavaScript.valueToCode(block, 'model', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  let features = Blockly.JavaScript.valueToCode(block, 'features', Blockly.JavaScript.ORDER_MEMBER) || '[]'

  var features_block = getFeatureBlockJS(block)

  if(features_block && features_block.type == 'lists_create_with'){
    features = 'transpose(' + features + ')'
  }

  var knnFunction = Blockly.JavaScript.provideFunction_(
    'knnPredictor',
    [
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(model, features) {',
      '  var model = await model',
      '  var features = await features',

      '  const prediction = model.predict(features);',
      '  return prediction;',
     '};']);

  var code = knnFunction + '(' + model + ', ' + features + ')'

  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL];
};

Blockly.JavaScript['naive_bayes_predictor'] = function(block) {
  const model = Blockly.JavaScript.valueToCode(block, 'model', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  let features = Blockly.JavaScript.valueToCode(block, 'features', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  
  var features_block = getFeatureBlockJS(block)

  if(features_block && features_block.type == 'lists_create_with'){
    features = 'transpose(' + features + ')'
  }

  var naiveBayesFunction = Blockly.JavaScript.provideFunction_(
    'naiveBayesPredictor',
    [
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(model, features) {',
      '  var model = await model',
      '  var features = await features',
      '  const predict = model.predict(features);',
      '  return predict;',
      '};'
    ]);

  var code = naiveBayesFunction + '('  + model + ', ' + features + ')'
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL]
};

Blockly.JavaScript['decision_tree_predictor'] = function(block) {
  const model = Blockly.JavaScript.valueToCode(block, 'model', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  let features = Blockly.JavaScript.valueToCode(block, 'features', Blockly.JavaScript.ORDER_MEMBER) || '[]'

  var features_block = getFeatureBlockJS(block)

  if(features_block && features_block.type == 'lists_create_with'){
    features = 'transpose(' + features + ')'
  }

  var decisionTreePredictionFunction = Blockly.JavaScript.provideFunction_(
    'decisionTreePredictor',
    [
    'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(model, features) {',
    '  var model = await model',
    '  var features = await features',
    '  const result = model.predict(features);',
    '  return result;',
    '};'
    ]);
  var code = decisionTreePredictionFunction + '(' + model + ', ' +  features  + ')';

  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL];
};

Blockly.JavaScript['neural_network_predictor'] = function(block) {
  const model = Blockly.JavaScript.valueToCode(block, 'model', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  let features = Blockly.JavaScript.valueToCode(block, 'features', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  
  var features_block = getFeatureBlockJS(block)

  if(features_block && features_block.type == 'lists_create_with'){
    features = 'transpose(' + features + ')'
  }

  var neuralNetworkFunction = Blockly.JavaScript.provideFunction_(
    'neuralNetworkPredictor',
    [
    'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(model, features) {',
    '  var model = await model',
    '  var features = await features',
    '  const prediction = model.predict(features);',
    '  return prediction;',
    '};'
  ]);

  var code = neuralNetworkFunction + '(' + model + ', ' +  features + ')'
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL]
};