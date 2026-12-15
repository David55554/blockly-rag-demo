Blockly.Julia['read'] = function(block) {
  const url = Blockly.Julia.valueToCode(block, 'read', Blockly.Julia.ORDER_MEMBER);

  Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
  Blockly.Julia.definitions_['import_CSV'] = 'Pkg.add("CSV")\nusing CSV'
  Blockly.Julia.definitions_['import_HTTP'] = 'Pkg.add("HTTP")\nusing HTTP'
  Blockly.Julia.definitions_['import_DataFrames'] = 'Pkg.add("DataFrames")\nusing DataFrames'

  var code = 'CSV.read(IOBuffer(String(HTTP.get(' + url + ').body)), DataFrame)'
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL]
};

Blockly.Julia['dataframe_dic'] = function(block) {

  let valueList = new Array(block.itemCount_);
  for (var i = 0; i < block.itemCount_; i++) {
    valueList[i] = Blockly.Julia.valueToCode(block, 'ADD' + i,
    Blockly.Julia.ORDER_NONE) || 'null';
  };

  let keyList = [];
  for(var i = 0; i < this.inputList.length; i++){
    keyList.push(this.inputList[i].fieldRow[1].value_);
  }

  let dataframe = ''
  for(i = 0; i < keyList.length; i++){
    dataframe += keyList[i] + ' = ' + valueList[i]
    i + 1 == keyList.length ? dataframe += '\n' : dataframe += ',\n'
  }

  Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
  Blockly.Julia.definitions_['import_DataFrames'] = 'Pkg.add("DataFrames")\nusing DataFrames'

  dataframe = Blockly.Julia.prefixLines(dataframe, Blockly.Julia.INDENT)
  var code = 'DataFrame(\n' + dataframe + ')'
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL]
};

Blockly.Julia['load'] = function(block) {
  Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
  Blockly.Julia.definitions_['import_CSV'] = 'Pkg.add("CSV")\nusing CSV'
  Blockly.Julia.definitions_['import_DataFrames'] = 'Pkg.add("DataFrames")\nusing DataFrames'

  let code = 'CSV.read("./' + this.dataframeName + '", DataFrame)'
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL]
};

Blockly.Julia['dataframe_info'] = function(block) {
  return ''
}

Blockly.Julia['select'] = function(block) {
  let dataframe = Blockly.Julia.valueToCode(block, 'select', Blockly.Julia.ORDER_MEMBER) || '[]';

  let fieldList = new Array(block.itemCount_);
  for (var i = 0; i < block.itemCount_; i++) {
    fieldList[i] = Blockly.Julia.valueToCode(block, 'ADD' + i,
    Blockly.Julia.ORDER_NONE) || 'nothing';
  };

  if(fieldList.length == 1){
    return [dataframe + '.' + JSON.parse(fieldList), Blockly.Julia.ORDER_FUNCTION_CALL]
  }
  let code = dataframe + '[:, [' + fieldList + ']]'
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL]
};

Blockly.Julia['headTail'] = function(block) {
  let df = Blockly.Julia.valueToCode(block, 'dataframe', Blockly.Julia.ORDER_MEMBER) || ''
  let n = Blockly.Julia.valueToCode(block, 'n', Blockly.Julia.ORDER_MEMBER) || '5'
  let field = block.getFieldValue('FIELDNAME')

  if(field == 'head'){
    return ['first(' + df + ', ' + n + ')', Blockly.Julia.ORDER_FUNCTION_CALL]
  }
  
  let code = 'last(' + df + ', ' + n + ')'
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL]
};

Blockly.Julia['groupby'] = function(block) {
  let dataframe = Blockly.Julia.valueToCode(block, 'dataframe', Blockly.Julia.ORDER_MEMBER) || '""'
  let by = Blockly.Julia.valueToCode(block, 'by', Blockly.Julia.ORDER_MEMBER) || '""'

  var code = 'groupby(' + dataframe  + ', :' + by + ')'
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
};

Blockly.Julia['aggFunc'] = function(block) {
  let dataframe = Blockly.Julia.valueToCode(block, 'dataframe', Blockly.Julia.ORDER_MEMBER) || '""'
  let on = Blockly.Julia.valueToCode(block, 'on', Blockly.Julia.ORDER_MEMBER) || '""'
  let field = block.getFieldValue('FIELDNAME')

  let op = field
  switch (field) {
    case "count":
      op = 'length'
    break;

    case "max":
      op = 'maximum'
    break;
    case "min":
      op = 'minimum'
    break;
    default:
      break;
  }

  Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
  Blockly.Julia.definitions_['import_Stats'] = 'Pkg.add("Statistics")\nusing Statistics'

  var code = 'combine(' + dataframe + ', :' + on + '=>' + op + ')'
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL]
}

Blockly.Julia['filter'] = function(block){
  var dataframe = Blockly.Julia.valueToCode(block, 'dataframe', Blockly.Julia.ORDER_MEMBER) || '';
  
  let field_values = [];
  for(var i = 1; i < this.inputList.length; i++){
    field_values.push(this.inputList[i].fieldRow[1].value_);
  };

  let dropdown = [];
  index = 0;
  while(block.getFieldValue(`DROPDOWN`+index) != null){
    dropdown.push(block.getFieldValue(`DROPDOWN`+index));
    index ++;
  };

  let input_values = [];
  index = 0;
  while(Blockly.Julia.valueToCode(block, 'ADD'+index, Blockly.Julia.ORDER_MEMBER) != ''){
    input_values.push(Blockly.Julia.valueToCode(block, 'ADD'+index, Blockly.Julia.ORDER_MEMBER));
    index ++;
  };

  let middle = [];
  index = 1;
  while(block.getFieldValue(`MIDDLE`+index) != null){
    middle.push(block.getFieldValue(`MIDDLE`+index));
    index ++;
  };

  //

  let dropdownMap = new Map()
  dropdownMap.set('ge', '>=')
  dropdownMap.set('le', '<=')
  dropdownMap.set('gt', '>')
  dropdownMap.set('lt', '<')
  dropdownMap.set('eq', '==')
  dropdownMap.set('ne', '!=')

  let conditionMap = new Map();
  conditionMap.set('and', '&&');
  conditionMap.set('or', '||');

  let counter = 0;
  
  function getField(){
    if(field_values[counter]){
      return field_values[counter];
    }
    return '';
  }
  function getDropdown(){
    if(dropdown[counter]){
      let temp = dropdownMap.get(dropdown[counter]);

      return temp;
    }
    return '';
  }
  function getValue(){
    if(input_values[counter]){
      return `${input_values[counter]}`;
    }
    return '';
  }
  function getCondition(){
    if(middle[counter]){
      counter += 1;
      
      let temp = ' ' + conditionMap.get(middle[counter-1]) + ' ';
      return temp + query();
    }
    return '';
  }

  function query(){
    return `row.${getField()} ${getDropdown()} ${getValue()}${getCondition()}`;
  }

  let querys = query();

  let code = 'filter(row -> ' + querys + ', ' + dataframe  + ')'
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL]
};

Blockly.Julia['train_test_split'] = function(block) {
  const teste_size = Blockly.Julia.valueToCode(block, 'teste_size', Blockly.Julia.ORDER_MEMBER) || '0.2';
  const dataframe = Blockly.Julia.valueToCode(block, 'dataframe', Blockly.Julia.ORDER_MEMBER) || '[]';
  const label = Blockly.Julia.valueToCode(block, 'label', Blockly.Julia.ORDER_MEMBER) || '[]';
  const features = Blockly.Julia.valueToCode(block, 'features', Blockly.Julia.ORDER_MEMBER) || '[]';
  
  Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
  Blockly.Julia.definitions_['import_Lathe'] = 'Pkg.add("Lathe")\nusing Lathe.preprocess: TrainTestSplit'
  
  var code = 'TrainTestSplit(' + dataframe + ', ' + teste_size + ')'
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL]
}

Blockly.Julia['selector_train_test_split'] = function(block) {
  let df = Blockly.Julia.valueToCode(block, 'train_test', Blockly.Julia.ORDER_MEMBER) || '[]'
  let field = block.getFieldValue('FIELDNAME') || ''

  var tr_ts_block = (block.getInputTargetBlock('train_test')) ? block.getInputTargetBlock('train_test') : ''
  if(tr_ts_block && tr_ts_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Julia.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === df){
          tr_ts_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }
  
  tr_ts_label = Blockly.Julia.valueToCode(tr_ts_block, 'label', Blockly.Julia.ORDER_MEMBER) || '[]'
  tr_ts_features = Blockly.Julia.valueToCode(tr_ts_block, 'features', Blockly.Julia.ORDER_MEMBER) || '[]'

  var code = ''
  switch (field) {
    case "x_train":
      code = df+'[1][:, ' + tr_ts_features + ']'
      break
    case "x_test":
      code = df+'[2][:, ' + tr_ts_features + ']'
      break
    case "y_train":
      code = df+'[1][:, ' + tr_ts_label + ']'
      break
    case "y_test":
      code = df+'[2][:, ' + tr_ts_label + ']'
      break
  }

  return [code, Blockly.Julia.ORDER_FUNCTION_CALL]
}

Blockly.Julia['async'] = function(block) {
  let statement = Blockly.Julia.statementToCode(block, 'DO')
  statement = statement.replace(/^((?:\d+\.)? +)/gm, '')
  return statement
}

Blockly.Julia['concat_dataframe'] = function(block) {
  let dataframeList = new Array(block.itemCount_);
  for (var i = 0; i < block.itemCount_; i++) {
    dataframeList[i] = Blockly.Julia.valueToCode(block, 'ADD' + i,
    Blockly.Julia.ORDER_NONE) || 'notinhg';
  };

  Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
  Blockly.Julia.definitions_['import_DataFrames'] = 'Pkg.add("DataFrames")\nusing DataFrames'

  let code = 'hcat(' + dataframeList + ')'
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL]
}

Blockly.Julia['factorize'] = function(block) {
  let columns = Blockly.Julia.valueToCode(block, 'columns', Blockly.Julia.ORDER_NONE) || 'nothing'

  Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
  Blockly.Julia.definitions_['import_CategoricalArrays'] = 'Pkg.add("CategoricalArrays")\nusing CategoricalArrays'

  let code = 'categorical(' + columns + ')'
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL]
}

Blockly.Julia['dummies'] = function(block) {
  let column = Blockly.Julia.valueToCode(block, 'column', Blockly.Julia.ORDER_NONE) || 'nothing'

  Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
  Blockly.Julia.definitions_['import_OneHotArrays'] = 'Pkg.add("OneHotArrays")\nusing OneHotArrays'

  let dummyFunction = Blockly.Julia.provideFunction_(
    'getDummies',
    [ 
      'function ' + Blockly.Julia.FUNCTION_NAME_PLACEHOLDER_ + '(data)',
      '  dummy = onehotbatch(data, unique(data))',
      '  dummy_array = Matrix(dummy)',
      '  transposed_dummy_array = transpose(dummy_array)',
      '  return DataFrame(transposed_dummy_array, Symbol.(unique(data)))',
      'end'
    ]);
    
  let code = dummyFunction + '(' + column + ')'
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL]
}