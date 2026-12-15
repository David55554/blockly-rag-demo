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

Blockly.R['score'] = function(block) {
  const model = Blockly.R.valueToCode(block, 'model', Blockly.R.ORDER_MEMBER) || 'c()'

  let model_block = getModelBlockR(block)

  const model_label = Blockly.R.valueToCode(model_block, 'label', Blockly.R.ORDER_MEMBER) || 'c()'
  let features = Blockly.R.valueToCode(model_block, 'features', Blockly.R.ORDER_MEMBER) || 'c()'

  function scoreType(){
    if(model_block.type === "logistic_regression_model"){
      return '  prevs <- predict(model, data.frame(x), type="response")>0.5';
    }
    else if(model_block.type === 'knn_model'){
      
      var k_value = 1;
      const k = model_block.getInputTargetBlock('k');
      if(k){
        k_value = Number(k.getFieldValue('NUM'));
      }

      let cl = '  cl = y[,1, drop = TRUE]'
      if(model_block.getInputTargetBlock('label') && model_block.getInputTargetBlock('label').type == "lists_create_with"){
        cl = '  cl = y[drop = TRUE]'
      }

      return '  df<-data.frame(y, x) \n' +
            cl + '\n' +
            '  prevs <- knn(df,df,cl,k=' + k_value + ')';
    }else {
      return '  prevs<-predict(model, data.frame(x))';
    }
  }

  if(model_block.type == "linear_regression_model"){
    var scoreFunction = Blockly.R.provideFunction_(
      'score',
      [Blockly.R.FUNCTION_NAME_PLACEHOLDER_ + ' <- function(model, x, y){', 
    '  prevs <- predict(model, data.frame(x))',
    '  avgy <- mean(unlist(y))',
    '  ac_y <- 0',
    '  ac_p <- 0',
    '  for (i in (1:length(prevs))){',
    '    ac_p = ac_p + (prevs[i]-unlist(y)[i])^2',
    '    ac_y = ac_y + (unlist(y)[i]-avgy)^2',
    '  }',
    '  r2 <- (1 - ac_p/ac_y)',
    '  return(r2)',
    '}'
    ]);
  }else{
    var scoreFunction = Blockly.R.provideFunction_(
      'score',
      [Blockly.R.FUNCTION_NAME_PLACEHOLDER_ + ' <- function(model, x, y){',
      scoreType(),
      '  score <- sum(prevs == unlist(c(y)))/length(prevs)',
      '  return(score)',
      '}'
    ]);
  }

  var code = scoreFunction + '('  + model + ', ' + features + ', ' + model_label + ')';
  return [code, Blockly.R.ORDER_FUNCTION_CALL];  
};

Blockly.R['accuracy'] = function(block) {
  const y_exp = Blockly.R.valueToCode(block, 'expected_y', Blockly.R.ORDER_MEMBER) || 'c()'
  const predict = Blockly.R.valueToCode(block, 'predictor', Blockly.R.ORDER_MEMBER) || 'c()'

  let code = `sum(${predict}==unlist(c(${y_exp}>0.5)))/length(${predict})`
  return [code, Blockly.R.ORDER_FUNCTION_CALL]
}

Blockly.R['confusionMatrix'] = function(block) {
  const y_exp = Blockly.R.valueToCode(block, 'true_labels', Blockly.R.ORDER_MEMBER) || 'c()'
  const predict = Blockly.R.valueToCode(block, 'predictor', Blockly.R.ORDER_MEMBER) || 'c()'

  let code = `table(unlist(c(${y_exp})), ${predict})`
  return [code, Blockly.R.ORDER_FUNCTION_CALL];
}

Blockly.R['precisionRecall'] = function(block) {

  const y_exp = Blockly.R.valueToCode(block, 'true_labels', Blockly.R.ORDER_MEMBER) || 'c()';
  const predict = Blockly.R.valueToCode(block, 'predictor', Blockly.R.ORDER_MEMBER) || 'c()';

  var precisionRecallFunction = Blockly.R.provideFunction_(
    'precision_recall',
    [Blockly.R.FUNCTION_NAME_PLACEHOLDER_ + ' <- function(y_exp, prevs){',
    '    cm <- table(unlist(c(y_exp)), prevs)',
    '    tp<-cm[2,2]',
    '    tn<-cm[1,1]',
    '    fn<-cm[2,1]',
    '    fp<-cm[1,2]',
    '    precision <- tp/(tp+fp)',
    '    recall <- tp/(tp+fn)',
    '    return(c(precision,recall))',
    '}'
    ]
  )

  var code = precisionRecallFunction + '(' + y_exp + ', ' + predict + ')';
  return [code, Blockly.R.ORDER_FUNCTION_CALL];
}

Blockly.R['r2'] = function(block) {
  const predicted = Blockly.R.valueToCode(block, "model", Blockly.R.ORDER_MEMBER) || 'c()'
  const y_exp = Blockly.R.valueToCode(block, "expected_y", Blockly.R.ORDER_MEMBER) || 'c()'

  let model_block = getModelBlockR(block)
  let features = Blockly.R.valueToCode(model_block, "features", Blockly.R.ORDER_MEMBER) || 'c()'

  var prev_code = ''
  if(model_block.type === 'linear_regression_model'){
    prev_code = 'prevs <- predict(' + y + ', data.frame(cbind(' + features + ')))'
  }

  var r2Function = Blockly.R.provideFunction_(
    'R2',
    [
      Blockly.R.FUNCTION_NAME_PLACEHOLDER_ + ' <- function(y_exp, predicted){',
      prev_code,
      '    avgy <- mean(unlist(y_exp))',
      '    ac_y <- 0',
      '    ac_p <- 0',
      '    for (i in (1:length(predicted))){',
      '        ac_p = ac_p + (predicted[i]-unlist(y_exp)[i])^2',
      '        ac_y = ac_y + (unlist(y_exp)[i]-avgy)^2',
      '    }',
      '    r2 <- (1 - ac_p/ac_y)',
      '    return(r2)',
      '}'
    ]);

  var code = code = r2Function + '(' + y_exp + ', ' + predicted + ')'
  return [code, Blockly.R.ORDER_FUNCTION_CALL];
}

Blockly.R['correlation'] = function(block){
  const dataframe = Blockly.R.valueToCode(block, 'dataframe', Blockly.R.ORDER_MEMBER) || '[]'

  Blockly.R.definitions_['import_corrr'] = 'install.packages("corrr")\nlibrary(corrr)'

  let code = 'correlate(' + dataframe + ')'
  return [code, Blockly.R.ORDER_FUNCTION_CALL]
}