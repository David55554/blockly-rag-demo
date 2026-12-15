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

Blockly.Python['linear_regression_model'] = function(block) {
  const label = Blockly.Python.valueToCode(block, 'label', Blockly.Python.ORDER_MEMBER) || '[]';
  let features = Blockly.Python.valueToCode(block, 'features', Blockly.Python.ORDER_MEMBER) || '[]';

  let features_block = getFeatureBlockPy(block)

  if(features_block && features_block.type == "lists_create_with"){
    features = 'pd.DataFrame(' + features + ').T'
  }

  let code = 'LinearRegression().fit(' + features + ', ' + label + ')'
  return [code, Blockly.Python.ORDER_FUNCTION_CALL]
};

Blockly.Python['logistic_regression_model'] = function(block) {
  const label = Blockly.Python.valueToCode(block, 'label', Blockly.Python.ORDER_MEMBER) || 'None';
  let features = Blockly.Python.valueToCode(block, 'features', Blockly.Python.ORDER_MEMBER) || 'None';

  let features_block = getFeatureBlockPy(block)
  
  if(features_block && features_block.type == "lists_create_with"){
    features = 'pd.DataFrame(' + features + ').T'
  }

  let code = 'LogisticRegression().fit(' + features + ', ' + label + ')'
  return [code, Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['knn_model'] = function(block) {
  const value_k = Blockly.Python.valueToCode(block, 'k', Blockly.Python.ORDER_MEMBER) || '1';
  const label = Blockly.Python.valueToCode(block, 'label', Blockly.Python.ORDER_MEMBER) || 'None';
  let features = Blockly.Python.valueToCode(block, 'features', Blockly.Python.ORDER_MEMBER) || 'None';

  let features_block = getFeatureBlockPy(block)

  if(features_block && features_block.type == "lists_create_with"){
    features = 'pd.DataFrame(' + features + ').T'
  }

  let code = `KNeighborsClassifier(n_neighbors=${value_k}).fit(${features}, ${label})`
  return [code, Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['naive_bayes_model'] = function(block) {
  const label = Blockly.Python.valueToCode(block, 'label', Blockly.Python.ORDER_MEMBER) || 'None'
  let features = Blockly.Python.valueToCode(block, 'features', Blockly.Python.ORDER_MEMBER) || 'None'

  let features_block = getFeatureBlockPy(block)
  
  if(features_block && features_block.type == "lists_create_with"){
    features = 'pd.DataFrame(' + features + ').T'
  }

  let code = `MultinomialNB().fit(${features}, ${label})`
  return [code, Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['decision_tree_model'] = function(block) {
  const label = Blockly.Python.valueToCode(block, 'label', Blockly.Python.ORDER_MEMBER) || 'None';
  const maxDepth = Blockly.Python.valueToCode(block, 'max_depth', Blockly.Python.ORDER_MEMBER) || '2';
  let features = Blockly.Python.valueToCode(block, 'features', Blockly.Python.ORDER_MEMBER) || '2';
  
  let features_block = getFeatureBlockPy(block)
  
  if(features_block && features_block.type == "lists_create_with"){
    features = 'pd.DataFrame(' + features + ').T'
  }
  
  Blockly.Python.definitions_['import_source'] = 'from sklearn.tree import DecisionTreeClassifier, export_graphviz\nfrom graphviz import Source'

  var decision_tree_function = Blockly.Python.provideFunction_(
    'decisionTree',
    [
      'def ' + Blockly.Python.FUNCTION_NAME_PLACEHOLDER_ + '(label, features, maxDepth):',
      '  tree = DecisionTreeClassifier(max_depth=maxDepth).fit(features, label)',
      '  labels = [str(x) for x in label.unique()]',
      '  labels.sort()',
      '  display(Source(export_graphviz(tree, filled=True, feature_names=features.columns.tolist(), class_names = labels)))',
      '  return tree'
  ]);

  var code = decision_tree_function + '(' + label + ', ' + features + ', ' + maxDepth + ')'
  return [code, Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['neural_network_model'] = function(block) {
  let label = Blockly.Python.valueToCode(block, 'label', Blockly.Python.ORDER_MEMBER) || '[]';
  let features = Blockly.Python.valueToCode(block, 'features', Blockly.Python.ORDER_MEMBER) || '[]';
  const value_hiddenLayers = Blockly.Python.valueToCode(block, 'hidden_layers', Blockly.Python.ORDER_MEMBER) || '[]';
  
  let features_block = getFeatureBlockPy(block)
  let kerasLength = '.T'
  if(features_block && features_block.type == "lists_create_with"){
    features = 'np.array(' + features + ').T.tolist()'
    kerasLength = '[0]'
  }

  const hiddenLayers = JSON.parse(value_hiddenLayers);
  
  let layers = '';
  for(var i = 0; i < hiddenLayers.length; i++){
    let text = '  keras.layers.Dense('+hiddenLayers[i]+', activation="relu"),\n';
    layers = layers + text;
  }
    
  
  var neuralNetworkFunction = Blockly.Python.provideFunction_(
    'neuralNetworkModel',
    [
      'def ' + Blockly.Python.FUNCTION_NAME_PLACEHOLDER_ + '(features, labels):',
      '  nn = keras.Sequential([',
      '    keras.layers.Input(len(features' + kerasLength + ')),',
           layers,
      '    keras.layers.Dense(1, activation="sigmoid")',
      '  ])',
      '',
      '  nn.compile(optimizer="adam" , loss="binary_crossentropy")',
      '  nn.fit(features, labels)',
      '  return nn'
  ]);

  var code = neuralNetworkFunction + '(' + features + ', ' +  label + ')';
  return [code, Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['kmeans'] = function(block){
  const value_k = Blockly.Python.valueToCode(block, "k", Blockly.Python.ORDER_MEMBER) || '2';
  let features = Blockly.Python.valueToCode(block, "features", Blockly.Python.ORDER_MEMBER) || '2';
  
  let features_block = getFeatureBlockPy(block)
  
  if(features_block && features_block.type == "lists_create_with"){
    features = 'pd.DataFrame(' + features + ').T'
  }

  var code = `KMeans(n_clusters=${value_k}).fit(${features}).labels_`
  return [code, Blockly.Python.ORDER_FUNCTION_CALL]
};
