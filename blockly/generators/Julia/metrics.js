Blockly.Julia['score'] = function(block) {
  const model = Blockly.Julia.valueToCode(block, 'model', Blockly.Julia.ORDER_MEMBER) || 'nothing'
  
  Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
  Blockly.Julia.definitions_['import_GLM'] = 'Pkg.add("GLM")\nusing GLM'

  let code = 'r2(' + model + ')' 
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL]
}

Blockly.Julia['r2'] = function(block) {
  let model = Blockly.Julia.valueToCode(block, 'model', Blockly.Julia.ORDER_MEMBER) || 'nothing'
  const expected_y = Blockly.Julia.valueToCode(block, 'expected_y', Blockly.Julia.ORDER_MEMBER) || 'nothing'
  
  Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
  Blockly.Julia.definitions_['import_Statistics'] = 'Pkg.add("Statistics")\nusing Statistics'

  var R2_function = Blockly.Julia.provideFunction_(
    'R2',
    [
      'function ' + Blockly.Julia.FUNCTION_NAME_PLACEHOLDER_ + '(y, pred)',
      '  df = DataFrame(y = y, pred = pred)',
      '  avg_y = mean(y)',
      '  df.y_diff_sq = (df.y .- avg_y) .* (df.y .- avg_y)',
      '  sum_y_diff_sq = sum(df.y_diff_sq)',
      '  df.error = df[!,:y] - df[!,:pred]',
      '  df.error_sq = df.error.*df.error  ',
      '  sum_pred_diff_sq = sum(df.error_sq)',
      '  r2 = 1 - sum_pred_diff_sq/sum_y_diff_sq',
      '  return r2',
      'end'
  ]);

  var code = R2_function + '(' + expected_y + ', ' + model + ')'
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
}

Blockly.Julia['accuracy'] = function(block) {
  let predictor = Blockly.Julia.valueToCode(block, 'predictor', Blockly.Julia.ORDER_ATOMIC) || 'nothing'
  let expected_y = Blockly.Julia.valueToCode(block, 'expected_y', Blockly.Julia.ORDER_ATOMIC) || 'nothing'

  var accuracyFunctioin = Blockly.Julia.provideFunction_(
    'accuracy',
    [
      'function ' + Blockly.Julia.FUNCTION_NAME_PLACEHOLDER_ + '(y, pred)',
      '  acc = sum(pred.==y)/length(y)',
      '  return acc',
      'end'
  ]);

  var code = accuracyFunctioin + '(' + expected_y + ', ' + predictor + ')'
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL]
}

Blockly.Julia['confusionMatrix'] = function(block) {
  var predictedLabels = Blockly.Julia.valueToCode(block, 'predictor', Blockly.Julia.ORDER_ATOMIC) || 'nothing'
  var trueLabels = Blockly.Julia.valueToCode(block, 'true_labels', Blockly.Julia.ORDER_ATOMIC) || 'nothing'

  Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
  Blockly.Julia.definitions_['import_GLM'] = 'Pkg.add("StatsBase")\nusing StatsBase'

  var code = 'counts(' + predictedLabels + ', ' + trueLabels + ')'
  return [code, Blockly.Julia.ORDER_MEMBER]
}

Blockly.Julia['precisionRecall'] = function(block) {    
  var predictedLabels = Blockly.Julia.valueToCode(block, 'predictor', Blockly.Julia.ORDER_ATOMIC) || 'nothing'
  var trueLabels = Blockly.Julia.valueToCode(block, 'true_labels', Blockly.Julia.ORDER_ATOMIC) || 'nothing'
  
  Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
  Blockly.Julia.definitions_['import_GLM'] = 'Pkg.add("EvalMetrics")\nusing EvalMetrics'

  var code = 'precision(' + trueLabels + ', ' +  predictedLabels + '), recall(' + trueLabels + ', ' +  predictedLabels + ')'
  return [code, Blockly.Julia.ORDER_MEMBER];
}

Blockly.Julia['correlation'] = function(block){
  const dataframe = Blockly.Julia.valueToCode(block, 'dataframe', Blockly.Julia.ORDER_MEMBER) || '[]'

  Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
  Blockly.Julia.definitions_['import_Statistics'] = 'Pkg.add("Statistics")\nusing Statistics'

  let code = 'cor(Matrix(' + dataframe + '))'
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL]
}