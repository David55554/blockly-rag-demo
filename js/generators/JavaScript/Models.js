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

Blockly.JavaScript['linear_regression_model'] = function(block) {
  let label = Blockly.JavaScript.valueToCode(block, 'label', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  let features = Blockly.JavaScript.valueToCode(block, 'features', Blockly.JavaScript.ORDER_MEMBER) || '[]'

  let features_block = getFeatureBlockJS(block)

  if(features_block && features_block.type == 'lists_create_with'){
    features = 'transpose(' + features + ')'
  }

  var LRModel = Blockly.JavaScript.provideFunction_(
    'LRModel',
    [ 
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(label, features){',
      `
        label = await label
        var features = await features

        if(!label[0].length){
          for(let i = 0; i < label.length; i++){
            label[i] = [label[i]];
          }
        }

        return new ML.MultivariateLinearRegression(features, label)
      `,
      '}'
    ]);

  var code = LRModel + '(' + label + ', ' + features + ')'
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL]
};

Blockly.JavaScript['logistic_regression_model'] = function(block) {
  const label = Blockly.JavaScript.valueToCode(block, 'label', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  var features = Blockly.JavaScript.valueToCode(block, 'features', Blockly.JavaScript.ORDER_MEMBER) || '[]'

  let features_block = getFeatureBlockJS(block)

  if(features_block && features_block.type == 'lists_create_with'){
    features = 'transpose(' + features + ')'
  }

  var logregFunction = Blockly.JavaScript.provideFunction_(
    'logisticRegressionModel',
    [
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(label, features) {',
        `
          label = await label
          var features = await features
        `,
        '   const logreg = new LogisticRegression();',
        '   const x = new ML.Matrix(features);',
        '   const y = ML.Matrix.columnVector(label);',
        '   logreg.train(x, y);',
        '   return logreg;',
        '};']);

  let code = logregFunction + '(' + label + ', ' + features + ')'
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL]
};

Blockly.JavaScript['knn_model'] = function(block) {
  const label = Blockly.JavaScript.valueToCode(block, 'label', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  let features = Blockly.JavaScript.valueToCode(block, 'features', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  let k = Blockly.JavaScript.valueToCode(block, 'k', Blockly.JavaScript.ORDER_MEMBER) || '2'
  
  let features_block = getFeatureBlockJS(block)

  if(features_block && features_block.type == 'lists_create_with'){
    features = 'transpose(' + features + ')'
  }


  var logregFunction = Blockly.JavaScript.provideFunction_(
    'logisticRegressionModel',
    [
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(label, features, k) {',
        `
        var label = await label
        var features = await features
        var k = await k
        
        const model = new ML.KNN(features, label, {k: k});
        return model;
        `,
        '}'
    ]);

  let code = logregFunction + '(' + label + ', ' + features + ', ' + k + ')'
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL]
}

Blockly.JavaScript['naive_bayes_model'] = function(block) {
  const label = Blockly.JavaScript.valueToCode(block, 'label', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  let features = Blockly.JavaScript.valueToCode(block, 'features', Blockly.JavaScript.ORDER_MEMBER) || '[]'

  let features_block = getFeatureBlockJS(block)

  if(features_block && features_block.type == 'lists_create_with'){
    features = 'transpose(' + features + ')'
  }

  var naiveBayesFunction = Blockly.JavaScript.provideFunction_(
    'naiveBayesModel',
    [
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(label, features){',
      `
        var label = await label
        var features = await features
        var model = new ML.NaiveBayes.MultinomialNB()
        model.train(features, label)
        return model
      `,
      '}'
     ]);

  let code = naiveBayesFunction + '(' + label + ', ' + features + ')'
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL]
};

Blockly.JavaScript['decision_tree_model'] = function(block) {
  const label = Blockly.JavaScript.valueToCode(block, 'label', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  let features = Blockly.JavaScript.valueToCode(block, 'features', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  const maxDepth = Blockly.JavaScript.valueToCode(block, 'max_depth', Blockly.JavaScript.ORDER_MEMBER) || '2'

  let features_block = getFeatureBlockJS(block)

  

  if(features_block && features_block.type == 'lists_create_with'){
    features = 'transpose(' + features + ')'
  }
  
  var decisionTreeFunction = Blockly.JavaScript.provideFunction_(
    'decisionTreeModel',
    [
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(features, label, maxDepth) {',
      `
      var label = await label
      var features = await features

      var classifier = new ML.DecisionTreeClassifier({
        gainFunction: "gini",
        maxDepth: maxDepth,
        minNumSamples: 2,
      })

      const labelMap = {};
      let counter = 0;
      const numericLabels = [].concat(...label).map((label) => {
        if (!(label in labelMap)) {
          labelMap[label] = counter++;
        }
        return labelMap[label];
      });
    
      if(typeof label[0][0] == "string"){
        label = numericLabels
      }

      classifier.train(features, label)
      return classifier
      `,
      '}'
    ]);

  var code = decisionTreeFunction + '(' + features + ', ' +  label + ', ' + maxDepth + ')'
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL]
};

Blockly.JavaScript['neural_network_model'] = function(block) {  
  const label = Blockly.JavaScript.valueToCode(block, 'label', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  let features = Blockly.JavaScript.valueToCode(block, 'features', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  const hiddenLayers = Blockly.JavaScript.valueToCode(block, 'hidden_layers', Blockly.JavaScript.ORDER_MEMBER) || '[]'

  let features_block = getFeatureBlockJS(block)

  if(features_block && features_block.type == 'lists_create_with'){
    features = 'transpose(' + features + ')'
  }
  
  var neuralNetworkFunction = Blockly.JavaScript.provideFunction_(
    'neuralNetworkModel',
    [
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(label, features, hiddenLayers) {',
      '  var label = await label',
      '  var features = await features',
      '  var fnn = new ML.FNN( {hiddenLayers: hiddenLayers} )',
      '  fnn.train(features, label)',
      '  return fnn',
      '};'
  ]);

  var code = neuralNetworkFunction + '(' + label + ', ' +  features + ', ' + hiddenLayers + ')'
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL]
};

Blockly.JavaScript['kmeans'] = function(block){
  const value_k = Blockly.JavaScript.valueToCode(block, "k", Blockly.JavaScript.ORDER_MEMBER) || '2'
  let features = Blockly.JavaScript.valueToCode(block, "features", Blockly.JavaScript.ORDER_MEMBER) || '[]'

  let features_block = getFeatureBlockJS(block)

  if(features_block && features_block.type == 'lists_create_with'){
    features = 'transpose(' + features + ')'
  }

  var kmeansFunction = Blockly.JavaScript.provideFunction_(
    'kMeans',
    [
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(features, k) {',
      '  var features = await features',
      '  var k = await k',
      '  let ans = new ML.KMeans(features, k);',
      '  return ans.clusters;',
      '};'
    ]);

  var code = kmeansFunction + '(' + features + ', ' +  value_k + ')'
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL]
};