function getLabelBlockJulia(block){
  let label = Blockly.Julia.valueToCode(block, 'label', Blockly.Julia.ORDER_MEMBER) || '[]'

  var label_block = block.getInputTargetBlock('label')
  if(label_block && label_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Julia.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === label){
          label_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }
  return label_block
}

function getFeatureBlockJulia(block){
  let features = Blockly.Julia.valueToCode(block, 'features', Blockly.Julia.ORDER_MEMBER) || '[]'

  var features_block = block.getInputTargetBlock('features')
  if(features_block && features_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Julia.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === features){
          features_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }
  return features_block
}

Blockly.Julia['linear_regression_model'] = function(block) {
  const label = Blockly.Julia.valueToCode(block, 'label', Blockly.Julia.ORDER_MEMBER) || '[]';
  let features = Blockly.Julia.valueToCode(block, 'features', Blockly.Julia.ORDER_MEMBER) || '[]';

  Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
  Blockly.Julia.definitions_['import_GLM'] = 'Pkg.add("GLM")\nusing GLM'

  const block_label = getLabelBlockJulia(block)
  const block_features = getFeatureBlockJulia(block)
  
  if(block_features && block_features.type == "lists_create_with"){
    Blockly.Julia.definitions_['import_DataFrames'] = 'Pkg.add("DataFrames")\nusing DataFrames'
    let code = 'lm(@formula(y ~ x), DataFrame(x=collect(zip(' + features + '...)), y = '+ label + '))'
    return [code, Blockly.Julia.ORDER_FUNCTION_CALL]
  }

  if(block_features && block_features.type == "selector_train_test_split"){
    var tr_ts_block = block_features.getInputTargetBlock('train_test')
    if(tr_ts_block && tr_ts_block.type === 'variables_get'){
      var myblocks = Blockly.mainWorkspace.getAllBlocks()
      for( var i=0; i < myblocks.length; i++){
        if(myblocks[i].type == 'variables_set'){
          var aux = Blockly.Julia.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
          if(aux === label){
            tr_ts_block = myblocks[i].getInputTargetBlock('VALUE')
          }
        }
      }
    }
    const tr_ts_label = Blockly.Julia.valueToCode(tr_ts_block, 'label', Blockly.Julia.ORDER_MEMBER) || '[]';
    const tr_ts_features = Blockly.Julia.valueToCode(tr_ts_block, 'features', Blockly.Julia.ORDER_MEMBER) || '[]';
    const tr_ts_dataframe = Blockly.Julia.valueToCode(tr_ts_block, 'dataframe', Blockly.Julia.ORDER_MEMBER) || '[]';

    let label_list = tr_ts_label
    let features_list = JSON.parse(tr_ts_features)
    
    features_list = features_list.map(item => item.replace(/"/g, '')).join(' + ')
    
    let field = block_features.getFieldValue('FIELDNAME') || ''
    let tr_ts = Blockly.Julia.valueToCode(block_features, 'train_test', Blockly.Julia.ORDER_MEMBER) || '[]'

    let dataframe = field.includes('train') ? tr_ts + '[1]' : tr_ts + '[2]'
    


    let code = 'lm(@formula(' + JSON.parse(label_list) + ' ~ ' + features_list + '), ' + dataframe + ')'
    return [code, Blockly.Julia.ORDER_FUNCTION_CALL]  
  }
  
  let dataframe = Blockly.Julia.valueToCode(block_label, 'select', Blockly.Julia.ORDER_MEMBER) || '[]';
  
  let label_list = new Array(block_label.itemCount_);
  for (var i = 0; i < block_label.itemCount_; i++) {
    label_list[i] = Blockly.Julia.valueToCode(block_label, 'ADD' + i,
    Blockly.Julia.ORDER_NONE) || 'nothing'
  }
  let features_list = new Array(block_features.itemCount_);
  for (var i = 0; i < block_features.itemCount_; i++) {
    features_list[i] = Blockly.Julia.valueToCode(block_features, 'ADD' + i,
    Blockly.Julia.ORDER_NONE) || 'nothing'
  }
  
  features_list = features_list.map(item => item.replace(/"/g, '')).join(' + ')
  
  let code = 'lm(@formula(' + JSON.parse(label_list) + ' ~ ' + features_list + '), ' + dataframe + ')'
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL]
}

Blockly.Julia['neural_network_model'] = function(block) {
  const label = Blockly.Julia.valueToCode(block, 'label', Blockly.Julia.ORDER_MEMBER) || '[]';
  let features = Blockly.Julia.valueToCode(block, 'features', Blockly.Julia.ORDER_MEMBER) || '[]';
  const value_hiddenLayers = Blockly.Julia.valueToCode(block, 'hidden_layers', Blockly.Julia.ORDER_MEMBER) || '[]'

  Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
  Blockly.Julia.definitions_['import_Flux'] = 'Pkg.add("Flux")\nusing Flux\nusing Flux: crossentropy, throttle'

  const hiddenLayers = JSON.parse(value_hiddenLayers);
  
  let layers = '';
  let  text = '';
  for(var i = 0; i < hiddenLayers.length; i++){
    if(i+1 == hiddenLayers.length){
      text = '    Dense('+hiddenLayers[i]+', 1, identity),\n    softmax';
    }else{
      text = '    Dense('+hiddenLayers[i]+', ' + hiddenLayers[i+1] + ', relu),\n';
    }
    layers = layers + text;
  }

  var label_iteration = ''
  label_block = getLabelBlockJulia(block)
  if(label_block && label_block.type == "select"){
    let dataframe = Blockly.Julia.valueToCode(label_block, 'select', Blockly.Julia.ORDER_MEMBER) || '[]';
      
    let label_list = new Array(label_block.itemCount_);
    for (var i = 0; i < label_block.itemCount_; i++) {
      label_list[i] = Blockly.Julia.valueToCode(label_block, 'ADD' + i,
      Blockly.Julia.ORDER_NONE) || 'nothing'
    }

    var label_iteration = "  label = transpose(hcat(";
    for (var i = 0; i < label_list.length; i++) {
      var row = label_list[i];
      var rowWithoutQuotes = row.replace(/"/g, ''); // Remove as aspas das strings
      label_iteration += "[row." + rowWithoutQuotes + " for row in eachrow("+dataframe+")]";
      if (i !== label_list.length - 1) {
        label_iteration += ",";
      }
    }
    label_iteration += "))";
  }

  var features_iteration = ''
  features_block = getFeatureBlockJulia(block)
  if(features_block && features_block.type == "select"){
    let dataframe = Blockly.Julia.valueToCode(features_block, 'select', Blockly.Julia.ORDER_MEMBER) || '[]';
      
    let features_list = new Array(features_block.itemCount_);
    for (var i = 0; i < features_block.itemCount_; i++) {
      features_list[i] = Blockly.Julia.valueToCode(features_block, 'ADD' + i,
      Blockly.Julia.ORDER_NONE) || 'nothing'
    }

    var features_iteration = "  features = transpose(hcat(";
    for (var i = 0; i < features_list.length; i++) {
      var row = features_list[i];
      var rowWithoutQuotes = row.replace(/"/g, '');
      features_iteration += "[row." + rowWithoutQuotes + " for row in eachrow("+dataframe+")]";
      if (i !== features_list.length - 1) {
        features_iteration += ",\n                            ";
      }
    }
    features_iteration += "\n                       ))";
  }else if(features_block && features_block.type == "lists_create_with"){
    features_iteration = '  features = [['+features+'[j][i] for j = 1:length('+features+')] for i = 1:length('+features+'[1])]'
  }

  var neuralNetworkFunction = Blockly.Julia.provideFunction_(
    'neuralNetworkModel',
    [
      'function ' + Blockly.Julia.FUNCTION_NAME_PLACEHOLDER_ + '(label, features)',
      label_iteration,
      features_iteration,
      '  EP = 20',
      '  N = length(label)',
      '  BS = floor(Int, N / EP)',
      '  data = Flux.Data.DataLoader((features, label), batchsize=BS, shuffle=true)',
      '  ',

      '  nn = Chain(',
      layers,
      '  )',
      '  loss(x, y) = Flux.Losses.binarycrossentropy(nn(x), y)',
      '  ',
      '  for i in 1:EP',
      '      Flux.train!(loss, Flux.params(nn), data, ADAM())',
      '  end',
      '  ',
      '  return nn',
      'end',
  ]);

  var code = neuralNetworkFunction + '(' + label + ', ' +  features + ')'  
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL]
}

Blockly.Julia['decision_tree_model'] = function(block) {
  const label = Blockly.Julia.valueToCode(block, 'label', Blockly.Julia.ORDER_MEMBER) || 'nothin';
  const maxDepth = Blockly.Julia.valueToCode(block, 'max_depth', Blockly.Julia.ORDER_MEMBER) || '3';
  let features = Blockly.Julia.valueToCode(block, 'features', Blockly.Julia.ORDER_MEMBER) || 'nothing';
  
  let block_features = getFeatureBlockJulia(block)
  if(block_features && block_features.type == "lists_create_with"){
    let code = 'DecisionTree.fit!(DecisionTreeClassifier(max_depth=' + maxDepth + '), hcat(' + features + '...), ' + label + ')'
    return [code, Blockly.Julia.ORDER_FUNCTION_CALL]
  }
  
  let code = 'DecisionTree.fit!(DecisionTreeClassifier(max_depth=' + maxDepth + '), Matrix(' + features + '), ' + label + ')'
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL]
}

