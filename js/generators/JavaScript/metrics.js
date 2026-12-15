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

Blockly.JavaScript['score'] = function(block) {
  const model = Blockly.JavaScript.valueToCode(block, 'model', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  
  var model_block = block.getInputTargetBlock('model')
  if(model_block && model_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.JavaScript.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === model){
          model_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  let function_name = model_block ? model_block.type : ''
  
  const model_label = Blockly.JavaScript.valueToCode(model_block, 'label', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  let features = Blockly.JavaScript.valueToCode(model_block, 'features', Blockly.JavaScript.ORDER_MEMBER) || '[]'


  let features_block = getFeatureBlockJS(model_block)
  if(features_block && features_block.type == "lists_create_with"){
    features = 'transpose(' + features + ')'
  }

  var scoreFunction = Blockly.JavaScript.provideFunction_(
    'score',
    ['async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(model, label, features, function_name) {',
      `
        var model = await model
        var label = await label
        var features = await features        
        var x = features
        var y = label

        `,
        
        '  if(!y[0].length){',
        '    for(let i = 0; i < y.length; i++){',
        '      y[i] = [y[i]];',
        '    }',
        '  }',

        '   if(function_name === "linear_regression_model"){',
        '     var prediction = model.predict(x);',
        '     var sy = 0;',
      '     for (var i=0;i<y.length;i++){',
      '       sy = sy + y[i][0];',
      '     };',
      
      '     var avgy = sy/y.length;',
      
      '     var ac_y = 0;',
      '     var ac_p = 0;',
      '     for (var i=0;i<prediction.length;i++){',      
      
      '       ac_p = ac_p + (prediction[i]-y[i])**2;',
      '       ac_y = ac_y + (y[i][0]-avgy)**2;',
      '     }',
      '     var score = 1 - ac_p/ac_y;',
      '     return score;',
      '   }else{',
      '',
      '    if(function_name === "logistic_regression_model"){',
      '      x = new ML.Matrix(x);',
      '     var prediction = model.predict(x);',
      '    }else{',
      
      '     var prediction = model.predict(x);',
      '  //console.log(prediction)',
      '    }',
      '     var ac_treino = 0;',
      
      '     y = [].concat(...y)',
      '     prediction = [].concat(...prediction)',
      '     for (var i = 0; i < prediction.length; i++){',
      '       if(prediction[i] == y[i]){',
      '         ac_treino++;',
      '       }',
      '     }',

      '     var score_treino = ac_treino/prediction.length;',
      '     return score_treino;',
      ' }',
        '',
      '};'
    ]);
  
  var code = scoreFunction + '('  + model + ', ' + model_label + ', ' + features + ', ' + JSON.stringify(function_name) + ')';
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL];
};

Blockly.JavaScript['accuracy'] = function(block) {
  let predictor = Blockly.JavaScript.valueToCode(block, 'predictor', Blockly.JavaScript.ORDER_ATOMIC) || 'null'
  let expected_y = Blockly.JavaScript.valueToCode(block, 'expected_y', Blockly.JavaScript.ORDER_ATOMIC) || 'null'

  var predictor_block = block.getInputTargetBlock('predictor')
  if(predictor_block && predictor_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.JavaScript.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === predictor){
          predictor_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  let function_name = predictor_block ? predictor_block.type : ''

      
  var accuracyFunction = Blockly.JavaScript.provideFunction_(
    'accuracy',
    ['async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(function_name, predicted, expected_y) {',
      '  var predicted = await predicted',
      '  var expected_y = await expected_y',
      ' if(function_name == "linear_regression_predictor"){',
      '   var sy = 0;',
      '   for (var i=0;i<expected_y.length;i++){',
      '     sy= sy + expected_y[i]',
      '   }',
      '',
      '   var avgy = sy/expected_y.length',
      '   var ac_y = 0;',
      '   var ac_p = 0;',
      '   for (var i=0;i<predicted.length;i++){',
      '     ac_p = ac_p + (predicted[i]-expected_y[i])**2',
      '     ac_y = ac_y + (expected_y[i]-avgy)**2',
      '   }',
      '   var acuracia = 1 - ac_p/ac_y',
      '   return acuracia',
      ' } else{',
      '   var ac_teste = 0;',
      '   for (var i=0;i<predicted.length;i++){',
      '     if(predicted[i]==expected_y[i]){',
      '       ac_teste++;',
      '     }',
      '   }',
      '   acuracia  = ac_teste/predicted.length',
      '   return acuracia',
      ' }',
      '}']);

  var code = accuracyFunction + '(' + JSON.stringify(function_name) + ', ' + predictor + ', ' + expected_y + ')';  
    
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL];  
};

Blockly.JavaScript['confusionMatrix'] = function(block) {
  
  const predictedLabels = Blockly.JavaScript.valueToCode(block, 'predictor', Blockly.JavaScript.ORDER_ATOMIC) || '';
  const trueLabels = Blockly.JavaScript.valueToCode(block, 'true_labels', Blockly.JavaScript.ORDER_ATOMIC) || '';
  
  var confusionMatrixFunction = Blockly.JavaScript.provideFunction_(
    'confusionMatrix',
    [
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(predictedLabels, trueLabels) {',
      `
      var predictedLabels = await predictedLabels
      var trueLabels = await trueLabels      
      `,
      '  var arr1d = [].concat(...predictedLabels);',
      '  trueLabels = [].concat(...trueLabels)',
      '  const CM2 = ML.ConfusionMatrix.fromLabels(trueLabels, arr1d);',
      '  var matrix = "[["+ CM2.matrix[0] + "], " ',
      '    + "[" + CM2.matrix[1] + "]]" ',
      '',
      '  return matrix',
      '}'
    ]);
  
    var code = confusionMatrixFunction + '(' + predictedLabels + ', ' +  trueLabels + ')';
    return [code, Blockly.JavaScript.ORDER_MEMBER];
};

Blockly.JavaScript['precisionRecall'] = function(block) {
	var predictedLabels = Blockly.JavaScript.valueToCode(block, 'predictor', Blockly.JavaScript.ORDER_ATOMIC) || 'null'
	var trueLabels = Blockly.JavaScript.valueToCode(block, 'true_labels', Blockly.JavaScript.ORDER_ATOMIC) || 'null'

	var precisionRecallFunction = Blockly.JavaScript.provideFunction_(
		'precisionRecall',
		[
			'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(predictedLabels, trueLabels) {',
      '  var predictedLabels = await predictedLabels',
      '  var trueLabels = await trueLabels',
			'   predictedLabels = [].concat(...predictedLabels);',
			'   trueLabels = [].concat(...trueLabels);',
			'',
			'   const CM2 = ML.ConfusionMatrix.fromLabels(trueLabels, predictedLabels);',

			'   let tn=CM2.matrix[0][0];',
			'   let tp=CM2.matrix[1][1];',
			'   let fp=CM2.matrix[0][1];',
			'   let fn=CM2.matrix[1][0];',

      '   let precision = tp/(tp+fp);',
			'   if(!precision){',
			'      precision = 0;',
			'   }',
			'',
			'   let recall = tp/(tp+fn);',
			'',
			'   if(!recall){',
			'      recall = 0;',
			'   }',

			'   const precisionRecall = `Precision: `+ precision + `, Recall: ` + recall;',
			'   return precisionRecall;',
			'}'
		]);

	var code = precisionRecallFunction + '(' + predictedLabels + ', ' +  trueLabels + ')';
	return [code, Blockly.JavaScript.ORDER_MEMBER];
};

Blockly.JavaScript['r2'] = function(block){
  const value_model = Blockly.JavaScript.valueToCode(block, 'model', Blockly.JavaScript.ORDER_MEMBER) || ''
  const expected_y = Blockly.JavaScript.valueToCode(block, 'expected_y', Blockly.JavaScript.ORDER_MEMBER) || ''
  let function_name = '';

  var model_block = block.getInputTargetBlock('model')
  
  if(block.getInputTargetBlock('model').type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.JavaScript.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === value_model){
          model_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  function_name = model_block.type;


  var featuresString = Blockly.JavaScript.valueToCode(model_block, 'features', Blockly.JavaScript.ORDER_NONE) || 'null'
/*
  var featuresString = new Array(model_block.itemCount_);
  for (var i = 0; i < model_block.itemCount_; i++) {
    featuresString[i] = Blockly.JavaScript.valueToCode(model_block, 'ADD' + i,
    Blockly.JavaScript.ORDER_NONE) || 'null';
  };*/

  //console.log(featuresString)


  var r2Function = Blockly.JavaScript.provideFunction_(
    'r2',
    [
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(model, expected_y, y, function_name) {',
      '  var model = await model',
      '  var expected_y = await expected_y',
      '  var y = await y',
      
      
      '  let prediction;',
      '  if(function_name === "linear_regression_model"){',
      '     prediction = model.predict(transpose(y));',
      '   }else{',
      '     prediction = model;',
      '   }',
      
      '  var sy = 0;',
      '  for (var i = 0; i < expected_y.length; i++){',
      '    if(expected_y[i][0]){',
      '      sy = sy + expected_y[i][0];',
      '    }else{',
      '      sy = sy + expected_y[i];',
      '    }',
      '  };',
      
      '  var avgy = sy/expected_y.length;',
      '  var ac_y = 0;',
      '  var ac_p = 0;',
      '  for (var i = 0; i < prediction.length; i++){',
      '      ac_p = ac_p + (prediction[i]-expected_y[i])**2;',
      '      ac_y = ac_y + (expected_y[i]-avgy)**2;',
      '  };',

      '  var accuracy = 1 - ac_p/ac_y;',
      '  return accuracy;',
      '};',
  ]);
  
  var code = r2Function + '(' + value_model + ', ' + expected_y + ',' + featuresString + ', ' + JSON.stringify(function_name) + ')';
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL];
};

Blockly.JavaScript['correlation'] = function(block){
  const dataframe = Blockly.JavaScript.valueToCode(block, 'dataframe', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  
  var corrFunction = Blockly.JavaScript.provideFunction_(
    'correlation',
    [
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(dataframe) {',
      '  var df = await dataframe',
      '  const colunas = df.columns;',
      '  const numColunas = colunas.length;',
      '  const correlacoes = {};',
      
      '  for (let i = 0; i < numColunas; i++) {',
      '    for (let j = i + 1; j < numColunas; j++) {',
      '      const coluna1 = colunas[i];',
      '      const coluna2 = colunas[j];',
      '      const feature1 = df[coluna1].values;',
      '      const feature2 = df[coluna2].values;',
      '      const correlacao = ss.sampleCorrelation(feature1, feature2);',
      '      correlacoes[`${coluna1}-${coluna2}`] = correlacao;',
      '    }',
      '  }',
      '  return correlacoes;',
      '};',
  ])

  let code = corrFunction + '(' + dataframe + ')'
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL]
};
