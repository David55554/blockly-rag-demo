function getModelBlockJulia(block){
  let model = Blockly.Julia.valueToCode(block, 'model', Blockly.Julia.ORDER_MEMBER) || '[]'

  var model_block = block.getInputTargetBlock('model')
  if(model_block && model_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Julia.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === model){
          model_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }
  return model_block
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

function getFeaturesListFromSet(block){
  let features = Blockly.Julia.valueToCode(block, 'features', Blockly.Julia.ORDER_MEMBER) || '[]'

  var features_block = block.getInputTargetBlock('features')
  if(features_block && features_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Julia.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === features){
          argument0 = Blockly.Julia.valueToCode(myblocks[i], 'VALUE',
            Blockly.Julia.ORDER_ASSIGNMENT) || '0'
          return argument0
        }
      }
    }
  }
  return features
}

Blockly.Julia['linear_regression_predictor'] = function(block) {
  const model = Blockly.Julia.valueToCode(block, 'model', Blockly.Julia.ORDER_MEMBER) || '[]';
  let features = Blockly.Julia.valueToCode(block, 'features', Blockly.Julia.ORDER_MEMBER) || '[]';

  const model_block = getModelBlockJulia(block)
  const features_block = getFeatureBlockJulia(block)

  var code = `predict(${model}, ${features})`

  if(features_block && features_block.type == "lists_create_with"){
    Blockly.Julia.definitions_['import_DataFrames'] = 'Pkg.add("DataFrames")\nusing DataFrames'

    const model_feat_block = model_block ? getFeatureBlockJulia(model_block) : null
    if(model_feat_block && model_feat_block.type == "select"){
      let model_feat_list = new Array(model_feat_block.itemCount_);
      for (var i = 0; i < model_feat_block.itemCount_; i++) {
        model_feat_list[i] = Blockly.Julia.valueToCode(model_feat_block, 'ADD' + i,
        Blockly.Julia.ORDER_NONE) || 'nothing'
      }
  
      features = getFeaturesListFromSet(block)
      aux = ''
      for(var i = 0; i < model_feat_list.length; i++){
        aux += JSON.parse(model_feat_list[i]) + '=[' + JSON.parse(features)[i] + '], '
      }

      aux = aux.slice(0, aux.length - 2);

      code = 'predict(' + model + ', DataFrame(' + aux + '))'
    }else if(model_feat_block && model_feat_block.type == "selector_train_test_split"){
      var tr_ts_block = model_feat_block.getInputTargetBlock('train_test')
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
      let tr_ts_features = Blockly.Julia.valueToCode(tr_ts_block, 'features', Blockly.Julia.ORDER_MEMBER) || '[]';
      tr_ts_features = JSON.parse(tr_ts_features)

      features = getFeaturesListFromSet(block)
      aux = ''
      for(var i = 0; i < tr_ts_features.length; i++){
        aux += tr_ts_features[i] + '=[' + JSON.parse(features)[i] + '], '
      }

      aux = aux.slice(0, aux.length - 2);
      code = 'predict(' + model + ', DataFrame(' + aux + '))'
    }else{
      code = `predict(${model}, DataFrame(x=collect(zip(${features}...))))`
    }

  }

  return [code, Blockly.Julia.ORDER_FUNCTION_CALL]
}

Blockly.Julia['neural_network_predictor'] = function(block) {
  const model = Blockly.Julia.valueToCode(block, 'model', Blockly.Julia.ORDER_MEMBER) || '[]'
  let features = Blockly.Julia.valueToCode(block, 'features', Blockly.Julia.ORDER_MEMBER) || '[]'
  
  var features_iteration = ''
  let features_block = getFeatureBlockJulia(block)
  if(features_block && features_block.type == "select"){
    let dataframe = Blockly.Julia.valueToCode(features_block, 'select', Blockly.Julia.ORDER_MEMBER) || '[]';
      
    let features_list = new Array(features_block.itemCount_);
    for (var i = 0; i < features_block.itemCount_; i++) {
      features_list[i] = Blockly.Julia.valueToCode(features_block, 'ADD' + i,
      Blockly.Julia.ORDER_NONE) || 'nothing'
    }

    var features_iteration = "transpose(hcat(";
    for (var i = 0; i < features_list.length; i++) {
      var row = features_list[i];
      var rowWithoutQuotes = row.replace(/"/g, '');
      features_iteration += "[row." + rowWithoutQuotes + " for row in eachrow("+dataframe+")]";
      if (i !== features_list.length - 1) {
        features_iteration += ",\n                                     ";
      }
    }
    features_iteration += "\n                       ))";
  }else if(features_block && features_block.type == "lists_create_with"){
    features_iteration = 'transpose(hcat(' + features + '...))'
  }

  var code = 'vec(Int.(round.(' + model + '(' + features_iteration + '))))'
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
}

Blockly.Julia['decision_tree_predictor'] = function(block) {
  const model = Blockly.Julia.valueToCode(block, 'model', Blockly.Julia.ORDER_MEMBER) || '[]'
  let features = Blockly.Julia.valueToCode(block, 'features', Blockly.Julia.ORDER_MEMBER) || '[]'

  let features_block = getFeatureBlockJulia(block)
  if(features_block && features_block.type == "lists_create_with"){
    let code = 'DecisionTree.predict('+ model + ', hcat(' + features + '...))'
    return [code, Blockly.Julia.ORDER_FUNCTION_CALL]
  }

  let code = 'DecisionTree.predict('+ model + ', Matrix(' + features + '))'
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL]
};