function getModelBlockHTML(block){
  let model = Blockly.Node.valueToCode(block, 'model', Blockly.Node.ORDER_MEMBER) || '[]'

  var model_block = block.getInputTargetBlock('model')
  if(model_block && model_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Node.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === model){
          model_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }
  return model_block
}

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

Blockly.Node['score'] = function(block) {
  const model = Blockly.Node.valueToCode(block, 'model', Blockly.Node.ORDER_MEMBER) || '[]'
  
  var model_block = getModelBlockHTML(block)
  
  const label = Blockly.Node.valueToCode(model_block, 'label', Blockly.Node.ORDER_MEMBER) || '[]'
  var features = Blockly.Node.valueToCode(model_block, 'features', Blockly.Node.ORDER_MEMBER) || '[]'

  const features_block = getFeatureBlockHTML(model_block)
  if(features_block && features_block.type == "lists_create_with"){
    features = `math.transpose(${features})`
  }
  
  const function_name = model_block ? model_block.type : ''

  var functionCode = ''
  if(function_name === "linear_regression_model"){
      functionCode += `  var prediction = model.predict(features)
  label = [].concat(...label)
  var sy = 0;
  for (var i=0;i<label.length;i++){
    sy = sy + label[i];
  };

  var avgy = sy/label.length;
    
  var ac_y = 0;
  var ac_p = 0;
  for (var i=0;i<prediction.length;i++){
    ac_p = ac_p + (prediction[i]-label[i])**2;
    ac_y = ac_y + (label[i]-avgy)**2;
  }
  var score = 1 - ac_p/ac_y;
    
  return score`
  }else{
    if(function_name === "logistic_regression_model"){
      functionCode += `  x = new ML.Matrix(features)
  var prediction = model.predict(x)\n`
    }else{
      functionCode += `  var prediction = model.predict(features)\n`
    }
    
    functionCode += `  var ac_treino = 0;
  prediction = [].concat(...prediction)
  label = [].concat(...label)
  for (var i = 0; i < prediction.length; i++){
    if(prediction[i] == label[i]){
      ac_treino++;
    }
  }

  var score_treino = ac_treino/prediction.length;
  return score_treino`
  }
  var scoreFunction = Blockly.Node.provideFunction_(
    'score',
    [
      'function ' + Blockly.Node.FUNCTION_NAME_PLACEHOLDER_ + '(model, label, features) {',
      functionCode,
      '};'
    ])
  
  var code = scoreFunction + '('  + model + ', ' + label + ', ' + features + ')'
  return [code, Blockly.Node.ORDER_FUNCTION_CALL]
};

Blockly.Node['accuracy'] = function(block) {
  let predictor = Blockly.Node.valueToCode(block, 'predictor', Blockly.Node.ORDER_ATOMIC) || '[]'
  let expected_y = Blockly.Node.valueToCode(block, 'expected_y', Blockly.Node.ORDER_ATOMIC) || '[]'
  
  var model_block = getModelBlockHTML(block)
  const function_name = model_block ? model_block.type : ''

  var functionCode = ''
  if(function_name == "linear_regression_predictor"){
    functionCode += `  var sy = 0;
  for (var i=0;i<expected_y.length;i++){
    sy= sy + expected_y[i]
  }
  var avgy = sy/expected_y.length
  var ac_y = 0;
  var ac_p = 0;
  for (var i=0;i<predicted.length;i++){
    ac_p = ac_p + (predicted[i]-expected_y[i])**2
    ac_y = ac_y + (expected_y[i]-avgy)**2
  }
  var acuracia = 1 - ac_p/ac_y
  return acuracia`
  }else{
    functionCode += `  var ac_teste = 0;
  for (var i=0;i<predicted.length;i++){
    if(predicted[i]==expected_y[i]){
      ac_teste++;
    }
  }
  acuracia  = ac_teste/predicted.length
  return acuracia`
  }

      
  var accuracyFunction = Blockly.Node.provideFunction_(
    'accuracy',
    [
      'function ' + Blockly.Node.FUNCTION_NAME_PLACEHOLDER_ + '(predicted, expected_y) {',
      functionCode,
      '}'
    ]);

  var code = accuracyFunction + '(' + predictor + ', ' + expected_y + ')';  
    
  return [code, Blockly.Node.ORDER_FUNCTION_CALL];  
};

Blockly.Node['confusionMatrix'] = function(block) {
  const predictedLabels = Blockly.Node.valueToCode(block, 'predictor', Blockly.Node.ORDER_ATOMIC) || '[]'
  const trueLabels = Blockly.Node.valueToCode(block, 'true_labels', Blockly.Node.ORDER_ATOMIC) || '[]'
  
  let code = `ML.ConfusionMatrix.fromLabels([].concat(...${trueLabels}), ${predictedLabels}).matrix`
  return [code, Blockly.Node.ORDER_MEMBER]
};

Blockly.Node['precisionRecall'] = function(block) {
	var predictedLabels = Blockly.Node.valueToCode(block, 'predictor', Blockly.Node.ORDER_ATOMIC) || '[]'
	var trueLabels = Blockly.Node.valueToCode(block, 'true_labels', Blockly.Node.ORDER_ATOMIC) || '[]'



	var precisionRecallFunction = Blockly.Node.provideFunction_(
		'precisionRecall',
		[
      'function ' + Blockly.Node.FUNCTION_NAME_PLACEHOLDER_ + '(predictedLabels, trueLabels) {',
			'  var trueLabels = [].concat(...trueLabels);',
			'  const CM2 = ML.ConfusionMatrix.fromLabels(trueLabels, predictedLabels);',

			'  let tn=CM2.matrix[0][0];',
			'  let tp=CM2.matrix[1][1];',
			'  let fp=CM2.matrix[0][1];',
			'  let fn=CM2.matrix[1][0];',
			'',
			'  let precision = tp/(tp+fp);',
			'  if(!precision){',
			'     precision = 0;',
			'  }',
			'',
			'  let recall = tp/(tp+fn);',
			'',
			'  if(!recall){',
			'     recall = 0;',
			'  }',

			'  const precisionRecall = `Precision: ${precision}, Recall: ${recall}`',
			'  return precisionRecall',
			'}'
		]);

	var code = precisionRecallFunction + '(' + predictedLabels + ', ' +  trueLabels + ')';
	return [code, Blockly.Node.ORDER_MEMBER];
};

Blockly.Node['r2'] = function(block){
  const value_model = Blockly.Node.valueToCode(block, 'model', Blockly.Node.ORDER_MEMBER) || '[]'
  const expected_y = Blockly.Node.valueToCode(block, 'expected_y', Blockly.Node.ORDER_MEMBER) || '[]'

  const model_block = getModelBlockHTML(block)
  
  var function_name = model_block ? model_block.type : ''
  let features = Blockly.Node.valueToCode(model_block, 'features', Blockly.Node.ORDER_MEMBER) || ''


  var functionCode = ''
  if(function_name === "linear_regression_model"){
    functionCode += '  prediction = model.predict(y)\n'
  }else{
    functionCode += '  prediction = [].concat(...model)\n'
  }
  functionCode += `  expected_y = [].concat(...expected_y)
  var sy = 0;
  for (var i = 0; i < expected_y.length; i++){
    sy= sy + expected_y[i];
  };
  var avgy = sy/expected_y.length;
  var ac_y = 0;
  var ac_p = 0;
  for (var i = 0; i < prediction.length; i++){
    ac_p = ac_p + (prediction[i]-expected_y[i])**2;
    ac_y = ac_y + (expected_y[i]-avgy)**2;
  };
  var accuracy = 1 - ac_p/ac_y;
  return accuracy`

  var r2Function = Blockly.Node.provideFunction_(
    'r2',
    [
      'function ' + Blockly.Node.FUNCTION_NAME_PLACEHOLDER_ + '(model, expected_y, y) {',
    '  let prediction;',
    functionCode,
    '};',
  ]);
  
  var code = r2Function + '(' + value_model + ', ' + expected_y + ', ' + features + ')'
  return [code, Blockly.Node.ORDER_FUNCTION_CALL]
};

Blockly.Node['correlation'] = function(block){
  const dataframe = Blockly.Node.valueToCode(block, 'dataframe', Blockly.Node.ORDER_MEMBER) || '[]'
  
  var corrFunction = Blockly.Node.provideFunction_(
    'correlation',
    [
      'function ' + Blockly.Node.FUNCTION_NAME_PLACEHOLDER_ + '(dataframe) {',
      '  const colunas = dataframe.columns;',
      '  const numColunas = colunas.length;',
      '  const correlacoes = {};',
      
      '  for (let i = 0; i < numColunas; i++) {',
      '    for (let j = i + 1; j < numColunas; j++) {',
      '      const coluna1 = colunas[i];',
      '      const coluna2 = colunas[j];',
      '      const feature1 = dataframe[coluna1].values;',
      '      const feature2 = dataframe[coluna2].values;',
      '      const correlacao = ss.sampleCorrelation(feature1, feature2);',
      '      correlacoes[`${coluna1}-${coluna2}`] = correlacao;',
      '    }',
      '  }',
      '  return correlacoes;',
      '};',
  ])

  let code = corrFunction + '(' + dataframe + ')'
  return [code, Blockly.Node.ORDER_FUNCTION_CALL]
};
