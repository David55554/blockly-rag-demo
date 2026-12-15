Blockly.R['read'] = function(block) {
  const csv_url = Blockly.R.valueToCode(block, 'read', Blockly.R.ORDER_MEMBER) || ''

  let code = `read_csv(${csv_url})`
  return [code, Blockly.R.ORDER_FUNCTION_CALL]
};

Blockly.R['load'] = function(block) {
  let csv_file = this.inputList[0].fieldRow[2].value_;

  if(csv_file === "No File"){
    csv_file = "";
  }

  let code = `read_csv("${csv_file}")`
  return [code, Blockly.R.ORDER_FUNCTION_CALL]
};

Blockly.R['dataframe_dic'] = function(block) {

  var values = new Array(block.itemCount_);
    for (var i = 0; i < block.itemCount_; i++) {
      values[i] = Blockly.R.valueToCode(block, 'ADD' + i,
      Blockly.R.ORDER_NONE) || 'NULL';
    };
  
    let keys = [];
  for(var i = 0; i < block.inputList.length; i++){
    keys.push(block.inputList[i].fieldRow[1].value_);
  }

  let data = '';
  for(i = 0; i < keys.length; i++){
    if(i === keys.length - 1){
      data += keys[i] + ' = ' + values[i]
    }else{  
      data += keys[i] + ' = ' + values[i] + ','
    }
  }

  let code = `as_tibble(data.frame(${data}))`
  return [code, Blockly.R.ORDER_FUNCTION_CALL]
};

Blockly.R['select'] = function(block) {
  const dataframe = Blockly.R.valueToCode(block, 'select', Blockly.R.ORDER_MEMBER) || 'c()';

  var selectFields = new Array(block.itemCount_);
  for (var i = 0; i < block.itemCount_; i++) {
    selectFields[i] = Blockly.R.valueToCode(block, 'ADD' + i,
    Blockly.R.ORDER_NONE) || 'NULL';
  };

  var code = dataframe + '%>% select(' + selectFields + ')';
  return [code, Blockly.R.ORDER_FUNCTION_CALL];
};

Blockly.R['headTail'] = function(block) {

  const dataframe = Blockly.R.valueToCode(block, 'dataframe', Blockly.R.ORDER_MEMBER) || 'c()';
  const n = Blockly.R.valueToCode(block, 'n', Blockly.R.ORDER_MEMBER) || '1';
  const fieldName = block.getFieldValue('FIELDNAME') || 'head';

  if(!n){
    n = "NULL";
  }
  function headTail(){
    if(fieldName == 'head'){
      return ' %>% head(' + n + ')';
    }
    else{
      return ' %>% tail(' + n + ')';
    }
  }

  var code = dataframe + headTail();
  return [code, Blockly.R.ORDER_FUNCTION_CALL];
};

Blockly.R['groupby'] = function(block) {

  const dataframe = Blockly.R.valueToCode(block, 'dataframe', Blockly.R.ORDER_MEMBER) || 'c()';
  let groupBy = Blockly.R.valueToCode(block, 'by', Blockly.R.ORDER_MEMBER) || 'c()';
  groupBy = groupBy.replace(/'+/g, '')

  var code = dataframe + '%>% group_by(' + groupBy + ')';
  return [code, Blockly.R.ORDER_FUNCTION_CALL];

};

Blockly.R['filter'] = function(block) {
  const dataframe = Blockly.R.valueToCode(block, 'dataframe', Blockly.R.ORDER_MEMBER) || 'c()';

  let fieldList = [];
  for(var i = 1; i < block.inputList.length; i++){
    fieldList.push(block.inputList[i].fieldRow[1].value_);
  };

  let comparatorList = [];
  index = 0;
  while(block.getFieldValue(`DROPDOWN`+index) != null){
    comparatorList.push(block.getFieldValue(`DROPDOWN`+index));
    index ++;
  };

  var valueList = new Array(block.itemCount_);
  for (var i = 0; i < block.itemCount_; i++) {
    valueList[i] = Blockly.R.valueToCode(block, 'ADD' + i,
    Blockly.R.ORDER_NONE) || 'NULL';
  };
  
  let operatorList = [];
  index = 1;
  while(block.getFieldValue(`MIDDLE`+index) != null){
    operatorList.push(block.getFieldValue(`MIDDLE`+index));
    index ++;
  };

  let comparatorMap = new Map()
  comparatorMap.set('ge', '>=')
  comparatorMap.set('le', '<=')
  comparatorMap.set('gt', '>')
  comparatorMap.set('lt', '<')
  comparatorMap.set('eq', '==')

  let operatorMap = new Map();
  operatorMap.set('and', '&');
  operatorMap.set('or', '|');

  let filterCounter = 0;
  var filterString = '';
  var hasFilter = true;

  function mountFilterString() {

    while(hasFilter){

      
      if(fieldList[filterCounter]){
        filterString += fieldList[filterCounter] + ' ';
    }
    
    if(comparatorList[filterCounter]){
      filterString += comparatorMap.get(comparatorList[filterCounter]) + ' ';
    }
  
    if(valueList[filterCounter]){
      filterString += valueList[filterCounter] + ' ';
    }

  
    if(operatorList[filterCounter]){
      filterString += operatorMap.get(operatorList[filterCounter]) + ' ';
      filterCounter += 1;
    }else{
      hasFilter = false;
    }
    
  }
    return filterString;
  }

  var code = dataframe + '%>% filter(' + mountFilterString() + ')';
  return [code, Blockly.R.ORDER_FUNCTION_CALL]
};

Blockly.R['aggFunc'] = function(block) {

  let dataframe = Blockly.R.valueToCode(block, 'dataframe', Blockly.R.ORDER_MEMBER) || 'c()';
  let field = block.getFieldValue('FIELDNAME') || 'mean';
  let on = Blockly.R.valueToCode(block, 'on', Blockly.R.ORDER_MEMBER) || '';
  on = on.replace(/'+/g, '')

  const hasSpace = /\s/.test(on)
  if(hasSpace){
    on = '`' + on + '`'
  }

  switch (field) {
    case 'mean':
      return [dataframe + ' %>% summarize(value = mean(' + on + '))', Blockly.R.ORDER_FUNCTION_CALL]

    case 'sum':
      return [dataframe + ' %>% summarize(value = sum(' + on + '))', Blockly.R.ORDER_FUNCTION_CALL]
    
    case 'count':
      return [dataframe + ' %>% summarize(value = NROW(' + on + '))', Blockly.R.ORDER_FUNCTION_CALL]
    
    case 'max':
      return [dataframe + ' %>% summarize(value = max(' + on + '))', Blockly.R.ORDER_FUNCTION_CALL]
    
    case 'min':
      return [dataframe + ' %>% summarize(value = min(' + on + '))', Blockly.R.ORDER_FUNCTION_CALL]
    
    case 'std':
      return [dataframe + ' %>% summarize(value = sd(' + on + '))', Blockly.R.ORDER_FUNCTION_CALL]
    
    case 'variance':
      return [dataframe + ' %>% summarize(value = var(' + on + '))', Blockly.R.ORDER_FUNCTION_CALL]
    
      default:
      return ['', Blockly.R.ORDER_FUNCTION_CALL]
  }
};

Blockly.R['train_test_split'] = function(block) {
  const test_size = Blockly.R.valueToCode(block, 'teste_size', Blockly.R.ORDER_MEMBER) || '0.2';
  const dataframe = Blockly.R.valueToCode(block, 'dataframe', Blockly.R.ORDER_MEMBER) || 'c()';
  const label = Blockly.R.valueToCode(block, 'label', Blockly.R.ORDER_MEMBER) || 'c()';
  const features = Blockly.R.valueToCode(block, 'features', Blockly.R.ORDER_MEMBER) || 'c()';
  
  let code = `list(${dataframe} %>% sample_frac(${test_size}), dplyr::anti_join(${dataframe}, ${dataframe} %>% sample_frac(${test_size})))`
  return [code, Blockly.R.ORDER_FUNCTION_CALL]
}

Blockly.R['selector_train_test_split'] = function(block) {
  let df = Blockly.R.valueToCode(block, 'train_test', Blockly.R.ORDER_MEMBER) || '[]'
  let field = block.getFieldValue('FIELDNAME') || ''

  var tr_ts_block = (block.getInputTargetBlock('train_test')) ? block.getInputTargetBlock('train_test') : ''
  if(tr_ts_block && tr_ts_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.R.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === df){
          tr_ts_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }
  
  tr_ts_label = Blockly.R.valueToCode(tr_ts_block, 'label', Blockly.R.ORDER_MEMBER) || '[]'
  tr_ts_features = Blockly.R.valueToCode(tr_ts_block, 'features', Blockly.R.ORDER_MEMBER) || '[]'

  var code = ''
  switch (field) {
    case "x_train":
      code = df+'[[1]][' + tr_ts_features + ']'
      break
    case "x_test":
      code = df+'[[2]][' + tr_ts_features + ']'
      break
    case "y_train":
      code = df+'[[1]][' + tr_ts_label + ']'
      break
    case "y_test":
      code = df+'[[2]][' + tr_ts_label + ']'
      break
  }
  return [code, Blockly.R.ORDER_FUNCTION_CALL]
}

Blockly.R['async'] = function(block) {
  let statement = Blockly.R.statementToCode(block, 'DO')
  statement = statement.replace(/^((?:\d+\.)? +)/gm, '')
  return statement
}

Blockly.R['dataframe_info'] = function(block) {
  return ''
}

Blockly.R['db_connection'] = function(block) {
  let user = Blockly.R.valueToCode(block, 'user', Blockly.R.ORDER_MEMBER) || ''
  let password = Blockly.R.valueToCode(block, 'password', Blockly.R.ORDER_MEMBER) || ''
  let host = Blockly.R.valueToCode(block, 'server', Blockly.R.ORDER_MEMBER) || ''
  let database = Blockly.R.valueToCode(block, 'database', Blockly.R.ORDER_MEMBER) || ''
  let db_type = block.getFieldValue('FIELDNAME')

  user = user.replace(/['"]+/g, '')
  password = password.replace(/['"]+/g, '')
  host = host.replace(/['"]+/g, '')
  database = database.replace(/['"]+/g, '')

  let database_type = db_type
  if(db_type == "mysql"){
    database_type = "MySQL"
  }

  let code = `dbConnect(${database_type}(), user = "${user}", password = "${password}",
                 dbname = "${database}", host = "${host}")`


  return [code, Blockly.R.ORDER_FUNCTION_CALL]

}

Blockly.R['db_select'] = function(block) {
  let from = Blockly.R.valueToCode(block, 'from', Blockly.R.ORDER_MEMBER) || ''
  let connection = Blockly.R.valueToCode(block, 'connection', Blockly.R.ORDER_MEMBER) || ''

  from = from.replace(/['"]+/g, '')

  let code = `dbGetQuery(${connection}, "SELECT * FROM ${from}")`
  return [code, Blockly.R.ORDER_FUNCTION_CALL]

}

Blockly.R['concat_dataframe'] = function(block) {
  let dataframeList = new Array(block.itemCount_);
  for (var i = 0; i < block.itemCount_; i++) {
    dataframeList[i] = Blockly.R.valueToCode(block, 'ADD' + i,
    Blockly.R.ORDER_NONE) || 'NULL';
  };

  // Blockly.R.definitions_['import_dplyr'] = 'install.packages("dplyr")\nlibrary(dplyr)';

  let code = 'cbind(' + dataframeList + ')'
  return [code, Blockly.R.ORDER_FUNCTION_CALL]
}

Blockly.R['factorize'] = function(block) {
  let columns = Blockly.R.valueToCode(block, 'columns', Blockly.R.ORDER_NONE) || 'NULL'
    
  // Blockly.R.definitions_['import_dplyr'] = 'install.packages("dplyr")\nlibrary(dplyr)';

  let columns_block = block.getInputTargetBlock('columns')
  if(columns_block && columns_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.R.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === columns){
          columns_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  let field = ''
  if(columns_block && columns_block.type == "select"){
    var selectFields = new Array(block.itemCount_);
    for (var i = 0; i < columns_block.itemCount_; i++) {
      selectFields[i] = Blockly.R.valueToCode(columns_block, 'ADD' + i,
      Blockly.R.ORDER_NONE) || 'NULL';
    }
    field = selectFields[0]
  }

  field = field.replace(/'/g, '')

  let code = columns + '%>% mutate("' + field + '_factor" = factor(' + field + '))'
  return [code, Blockly.R.ORDER_FUNCTION_CALL]
}

Blockly.R['dummies'] = function(block) {
  let columns = Blockly.R.valueToCode(block, 'column', Blockly.R.ORDER_NONE) || 'NULL'

  let columns_block = block.getInputTargetBlock('column')
  if(columns_block && columns_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.R.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === columns){
          columns_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  let field = ''
  let df = ''
  if(columns_block && columns_block.type == "select"){
    var selectFields = new Array(columns_block.itemCount_);
    for (var i = 0; i < columns_block.itemCount_; i++) {
      selectFields[i] = Blockly.R.valueToCode(columns_block, 'ADD' + i,
      Blockly.R.ORDER_NONE) || 'NULL';
    }
    field = selectFields[0]
    df = Blockly.R.valueToCode(columns_block, 'select', Blockly.R.ORDER_NONE) || 'NULL'
  }

  field = field.replace(/'/g, '')
    
  let code = 'as.data.frame(model.matrix(~ ' + field + ' - 1, data = select(' + df + ', ' + field + ')))'
  return [code, Blockly.R.ORDER_FUNCTION_CALL]
}
