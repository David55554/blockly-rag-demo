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

Blockly.Node['linear_regression_model'] = function(block) {
  let label = Blockly.Node.valueToCode(block, 'label', Blockly.Node.ORDER_MEMBER) || '[]'
  let features = Blockly.Node.valueToCode(block, 'features', Blockly.Node.ORDER_MEMBER) || '[]'

  let features_block = getFeatureBlockHTML(block)

  label = label+'.map(value => {return [value]})'

  if(features_block && features_block.type == "lists_create_with"){
    features = `math.transpose(${features})`
  }

  var code = `new ML.MultivariateLinearRegression(${features}, ${label})`
  return [code, Blockly.Node.ORDER_FUNCTION_CALL]
};

Blockly.Node['logistic_regression_model'] = function(block) {
  const label = Blockly.Node.valueToCode(block, 'label', Blockly.Node.ORDER_MEMBER) || '[]'
  let features = Blockly.Node.valueToCode(block, 'features', Blockly.Node.ORDER_MEMBER) || '[]'

  let features_block = getFeatureBlockHTML(block)

  if(features_block && features_block.type == "lists_create_with"){
    features = `math.transpose(${features})`
  }

  var logregFunction = Blockly.Node.provideFunction_(
    'logisticRegressionModel',
    [
      '// npm i ml-logistic-regression',
      'function ' + Blockly.Node.FUNCTION_NAME_PLACEHOLDER_ + '(label, features) {',
      '  const logreg = new LogisticRegression()',
      '  const x = new ML.Matrix(features)',
      '  const y = ML.Matrix.columnVector(label)',
      '  logreg.train(x, y)',
      '  return logreg;',
      '}'
    ]);

  var code = `${logregFunction}(${label}, ${features})`
  return [code, Blockly.Node.ORDER_FUNCTION_CALL];
};

Blockly.Node['knn_model'] = function(block) {  
  const label = Blockly.Node.valueToCode(block, 'label', Blockly.Node.ORDER_MEMBER) || '[]'
  let features = Blockly.Node.valueToCode(block, 'features', Blockly.Node.ORDER_MEMBER) || '[]'
  var value_k = Blockly.Node.valueToCode(block, 'k', Blockly.Node.ORDER_MEMBER) || '1'

  let features_block = getFeatureBlockHTML(block)
  if(features_block && features_block.type == "lists_create_with"){
    features = `math.transpose(${features})`
  }

  let code = `new ML.KNN(${features}, ${label}, {k: ${value_k}})`
  return [code, Blockly.Node.ORDER_FUNCTION_CALL];
};

Blockly.Node['naive_bayes_model'] = function(block) {
  const label = Blockly.Node.valueToCode(block, 'label', Blockly.Node.ORDER_MEMBER) || '[]'
  let features = Blockly.Node.valueToCode(block, 'features', Blockly.Node.ORDER_MEMBER) || '[]'

  let features_block = getFeatureBlockHTML(block)
  if(features_block && features_block.type == "lists_create_with"){
    features = `math.transpose(${features})`
  }

  var naiveBayesFunction = Blockly.Node.provideFunction_(
    'naiveBayesModel',
    [
      'function ' + Blockly.Node.FUNCTION_NAME_PLACEHOLDER_ + '(label, features){',
      'var model = new ML.NaiveBayes.MultinomialNB()',
      'model.train(features, label)',
      'return model',
      '}'
     ]);

  let code = naiveBayesFunction + '(' + label + ', ' + features + ')'
  return [code, Blockly.Node.ORDER_FUNCTION_CALL];
};

Blockly.Node['decision_tree_model'] = function(block) {
  const value_label = Blockly.Node.valueToCode(block, 'label', Blockly.Node.ORDER_MEMBER) || '[]'
  let features = Blockly.Node.valueToCode(block, 'features', Blockly.Node.ORDER_MEMBER) || '[]'
  const maxDepth = Blockly.Node.valueToCode(block, 'max_depth', Blockly.Node.ORDER_MEMBER) || '2'
  
  let async = ''
  let awaitLabel = ''
  let awaitFeatures = ''
  let transposeFeatures = 'features'

  let features_block = getFeatureBlockHTML(block)
  if(features_block && features_block.type == "lists_create_with"){
    features = `math.transpose(${features})`
    transposeFeatures = 'math.transpose(features)'
  }

  if(value_label.includes('read') || features.includes("read") || hasAsyncVariable(block)){
    async = 'async '
    awaitLabel = '  var label = await label'
    awaitFeatures = `  var features = await Promise.all(features)`
  }

  var decisionTreeFunction = Blockly.Node.provideFunction_(
    'decisionTreeModel',
    [
      async + 'function ' + Blockly.Node.FUNCTION_NAME_PLACEHOLDER_ + '(features, label, maxDepth) {',
      awaitLabel,
      awaitFeatures,
      '  var classifier = new ML.DecisionTreeClassifier({',
      '    gainFunction: `gini`,',
      '    maxDepth: maxDepth,',
      '    minNumSamples: 2,',
      '  });',
      '  classifier.train(' + transposeFeatures + ', label);',
      '  return classifier;',
      '};'
    ]);

  var code = decisionTreeFunction + '(' + features + ', ' +  value_label + ', ' + maxDepth + ')';
  return [code, Blockly.Node.ORDER_FUNCTION_CALL];
};

Blockly.Node['neural_network_model'] = function(block) {  
  const label = Blockly.Node.valueToCode(block, 'label', Blockly.Node.ORDER_MEMBER) || '[]'
  let features = Blockly.Node.valueToCode(block, 'features', Blockly.Node.ORDER_MEMBER) || '[]'
  const hiddenLayers = Blockly.Node.valueToCode(block, 'hidden_layers', Blockly.Node.ORDER_MEMBER) || '[]'
  
  let features_block = getFeatureBlockHTML(block)
  if(features_block && features_block.type == "lists_create_with"){
    features = `math.transpose(${features})`
  }

  var neuralNetworkFunction = Blockly.Node.provideFunction_(
    'neuralNetworkModel',
    [
      'function ' + Blockly.Node.FUNCTION_NAME_PLACEHOLDER_ + '(label, features, hiddenLayers) {',
      '  var fnn = new ML.FNN( {hiddenLayers: hiddenLayers} )',
      '  fnn.train(features, label)',
      '  return fnn',
      '};'
  ]);

  var code = neuralNetworkFunction + '(' + label + ', ' +  features + ', ' + hiddenLayers + ')'
  return [code, Blockly.Node.ORDER_FUNCTION_CALL];
};

Blockly.Node['kmeans'] = function(block){
  const value_k = Blockly.Node.valueToCode(block, "k", Blockly.Node.ORDER_MEMBER) || '2'
  let features = Blockly.Node.valueToCode(block, "features", Blockly.Node.ORDER_MEMBER) || '[]'

  let features_block = getFeatureBlockHTML(block)
  if(features_block && features_block.type == "lists_create_with"){
    features = `math.transpose(${features})`
  }

  var code = `new ML.KMeans(${features}, ${value_k}).clusters`
  return [code, Blockly.Node.ORDER_FUNCTION_CALL];
};
