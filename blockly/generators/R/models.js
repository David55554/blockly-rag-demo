function getLabelBlockR(block){
  let label = Blockly.R.valueToCode(block, 'label', Blockly.R.ORDER_MEMBER) || '[]'

  var label_block = block.getInputTargetBlock('label')
  if(label_block && label_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.R.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === label){
          label_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }
  return label_block
}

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

Blockly.R['linear_regression_model'] = function(block) {
  let label = Blockly.R.valueToCode(block, 'label', Blockly.R.ORDER_MEMBER) || 'c()'
  let features = Blockly.R.valueToCode(block, 'features', Blockly.R.ORDER_MEMBER) || 'c()'

  let label_block = getLabelBlockR(block)
  let features_block = getFeatureBlockR(block)

  if(features_block && features_block.type == "lists_create_with"){
    features = 'data.frame(' + features + ')'
  }
  if(label_block && (label_block.type == "select" || label_block.type == "selector_train_test_split")){
    
    label = 'unlist(' + label + ')'
  }

  var code = `lm(${label} ~., data = ${features})`  
  return [code, Blockly.R.ORDER_FUNCTION_CALL]
}

Blockly.R['logistic_regression_model'] = function(block) {
  const label = Blockly.R.valueToCode(block, 'label', Blockly.R.ORDER_MEMBER) || 'c()'
  let features = Blockly.R.valueToCode(block, 'features', Blockly.R.ORDER_MEMBER) || 'c()'
  
  var label_block = getLabelBlockR(block)
  
  var code = `glm(${label} ~ ., data.frame(${label}, ${features}), family = "binomial")`
  
  if(label_block && label_block.type == "selector_train_test_split"){
    let split = Blockly.R.valueToCode(label_block, 'train_test', Blockly.R.ORDER_MEMBER) || '[]'
    let child = label_block.getInputTargetBlock('train_test')
    if(child && child.type === 'variables_get'){
      var myblocks = Blockly.mainWorkspace.getAllBlocks()
      for( var i=0; i < myblocks.length; i++){
        if(myblocks[i].type == 'variables_set'){
          var aux = Blockly.R.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
          if(aux === split){
            child = myblocks[i].getInputTargetBlock('VALUE')
          }
        }
      }
    }

    let tr_ts_label = Blockly.R.valueToCode(child, 'label', Blockly.R.ORDER_NONE) || 'NULL'
    tr_ts_label = tr_ts_label.replace(/['"]+/g, '')
    code = `glm(${tr_ts_label} ~ ., data.frame(${label}, ${features}), family = "binomial")`
  }

  if(label_block && label_block.type == "select"){
    let child = Blockly.R.valueToCode(label_block, 'ADD0', Blockly.R.ORDER_NONE) || 'NULL'
    child = child.replace(/['"]+/g, '')
    var code = `glm(${child} ~ ., data.frame(${label}, ${features}), family = "binomial")`
  }

  return [code, Blockly.R.ORDER_FUNCTION_CALL]
}

Blockly.R['knn_model'] = function(block) {
  const label = Blockly.R.valueToCode(block, 'label', Blockly.R.ORDER_MEMBER) || 'c()'
  const k = Blockly.R.valueToCode(block, 'k', Blockly.R.ORDER_MEMBER) || '2';
  let features = Blockly.R.valueToCode(block, 'features', Blockly.R.ORDER_MEMBER) || 'c()'

  var label_block = block.getInputTargetBlock('label')
  if(block.getInputTargetBlock('label').type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.R.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === label){
          label_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  let cl = `cl = (${label})[,1, drop = TRUE]`
  if(label_block && label_block.type == "lists_create_with"){    
    cl =   `cl = (${label})[drop = TRUE]`
  }

  var code = `knn(data.frame(${label}, ${features}), data.frame(${label}, ${features}), ${cl}, k=${k})`

  return [code, Blockly.R.ORDER_FUNCTION_CALL];
}

Blockly.R['naive_bayes_model'] = function(block) {
  const label = Blockly.R.valueToCode(block, 'label', Blockly.R.ORDER_MEMBER) || 'c()'
  let features = Blockly.R.valueToCode(block, 'features', Blockly.R.ORDER_MEMBER) || 'c()'
  
  let code =  `naiveBayes(${features}, ${label})`
  return [code, Blockly.R.ORDER_FUNCTION_CALL]
}

Blockly.R['decision_tree_model'] = function(block) {
  const label = Blockly.R.valueToCode(block, 'label', Blockly.R.ORDER_MEMBER) || 'c()'
  let features = Blockly.R.valueToCode(block, 'features', Blockly.R.ORDER_MEMBER) || 'c()'
  const maxDepth = Blockly.R.valueToCode(block, 'max_depth', Blockly.R.ORDER_MEMBER) || '2'

  var label_block = getLabelBlockR(block)
  
  let code = `rpart(${label} ~., data=data.frame(${label}, ${features}),  control = list(maxdepth = ${maxDepth}),minbucket=1)`
  if(label_block && label_block.type == "selector_train_test_split"){
    code = `rpart(unlist(${label}) ~., data=data.frame(${label}, ${features}),  control = list(maxdepth = ${maxDepth}),minbucket=1)`
  
  }
  let child = ''
  if(label_block && label_block.type == "select"){
    child = Blockly.R.valueToCode(label_block, 'ADD0', Blockly.R.ORDER_NONE) || 'NULL'
    child = child.replace(/['"]+/g, '')
    code = `rpart(${child} ~., data=data.frame(${label}, ${features}),  control = list(maxdepth = ${maxDepth}),minbucket=1)`
  }

  if(label_block && label_block.type == "selector_train_test_split"){
    let split = Blockly.R.valueToCode(label_block, 'train_test', Blockly.R.ORDER_MEMBER) || '[]'
    let child = label_block.getInputTargetBlock('train_test')
    if(child && child.type === 'variables_get'){
      var myblocks = Blockly.mainWorkspace.getAllBlocks()
      for( var i=0; i < myblocks.length; i++){
        if(myblocks[i].type == 'variables_set'){
          var aux = Blockly.R.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
          if(aux === split){
            child = myblocks[i].getInputTargetBlock('VALUE')
          }
        }
      }
    }

    let tr_ts_label = Blockly.R.valueToCode(child, 'label', Blockly.R.ORDER_NONE) || 'NULL'
    tr_ts_label = tr_ts_label.replace(/['"]+/g, '')
    code = `rpart(${tr_ts_label} ~., data=data.frame(${label}, ${features}),  control = list(maxdepth = ${maxDepth}),minbucket=1)`
  }

  return [code, Blockly.R.ORDER_FUNCTION_CALL]
}

Blockly.R['neural_network_model'] = function(block) {
  const label = Blockly.R.valueToCode(block, 'label', Blockly.R.ORDER_MEMBER) || 'c()'
  let features = Blockly.R.valueToCode(block, 'features', Blockly.R.ORDER_MEMBER) || 'c()'
  const hiddenLayers = Blockly.R.valueToCode(block, 'hidden_layers', Blockly.R.ORDER_MEMBER) || 'c()'

  var label_block = getLabelBlockR(block)

  let child = label
  if(label_block && label_block.type == "select"){
    let child_label = Blockly.R.valueToCode(label_block, 'ADD0', Blockly.R.ORDER_NONE) || 'NULL'
    child = child_label.replace(/['"]+/g, '')
  }

  if(label_block && label_block.type == "selector_train_test_split"){
    let split = Blockly.R.valueToCode(label_block, 'train_test', Blockly.R.ORDER_MEMBER) || '[]'
    let train_test_block = label_block.getInputTargetBlock('train_test')
    if(train_test_block && train_test_block.type === 'variables_get'){
      var myblocks = Blockly.mainWorkspace.getAllBlocks()
      for( var i=0; i < myblocks.length; i++){
        if(myblocks[i].type == 'variables_set'){
          var aux = Blockly.R.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
          if(aux === split){
            train_test_block = myblocks[i].getInputTargetBlock('VALUE')
          }
        }
      }
    }

    let tr_ts_label = Blockly.R.valueToCode(train_test_block, 'label', Blockly.R.ORDER_NONE) || 'NULL'
    tr_ts_label = tr_ts_label.replace(/['"]+/g, '')
    child = tr_ts_label
  }


  let code = `neuralnet(${child} ~ ., data=data.frame(${label}, ${features}), hidden= ${hiddenLayers})`
  return [code, Blockly.R.ORDER_FUNCTION_CALL]
}

Blockly.R['kmeans'] = function(block) {  
  const k = Blockly.R.valueToCode(block, "k", Blockly.R.ORDER_MEMBER) || '0'
  let features = Blockly.R.valueToCode(block, "features", Blockly.R.ORDER_MEMBER) || '0'

  let code = `kmeans(x = data.frame(${features}), centers = ${k})`
  return [code, Blockly.R.ORDER_FUNCTION_CALL]
}