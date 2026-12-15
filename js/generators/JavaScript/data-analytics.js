Blockly.JavaScript['read'] = function(block) {
  const csv_url = Blockly.JavaScript.valueToCode(block, 'read', Blockly.JavaScript.ORDER_MEMBER);
  
  var readFunction = Blockly.JavaScript.provideFunction_(
    'readCSVFromURL',
    [ 
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(csv_url){',
      '    let dataframe;',
      '    await dfd.readCSV(csv_url).then((df) => {',
      '        dataframe = df;',
      '    }).catch((err) => {console.log(err)});',
      '    return dataframe;',
      '}'
    ]);

  var code = readFunction + '(' + csv_url + ')';
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL];
};

Blockly.JavaScript['dataframe_dic'] = function(block) {

  let valueList = new Array(block.itemCount_);
  for (var i = 0; i < block.itemCount_; i++) {
    valueList[i] = Blockly.JavaScript.valueToCode(block, 'ADD' + i,
    Blockly.JavaScript.ORDER_NONE) || 'null';
  };

  let keyList = [];
  for(var i = 0; i < this.inputList.length; i++){
    keyList.push(this.inputList[i].fieldRow[1].value_);
  }

  let map = new Map();
  for(var i = 0; i < keyList.length; i++){
    valueList[i] = valueList[i].replace(/'/g, '"')
    map.set(keyList[i], JSON.parse(valueList[i]))
  }

  let dictionary = {}
  for (value of map) {
    dictionary[value[0]] = value[1]
  }

  var code = 'new dfd.DataFrame(' + JSON.stringify(dictionary) + ')';
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL];
};

Blockly.JavaScript['load'] = function(block) {
  let file = block.dataframe.replace(/\\r/gm, '')
  var code = file.replace(/"(\d+)"/g,"$1");
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL];
};

Blockly.JavaScript['select'] = function(block) {
  let dataframe = Blockly.JavaScript.valueToCode(block, 'select', Blockly.JavaScript.ORDER_MEMBER) || '[]';

  let fieldList = new Array(block.itemCount_);
  for (var i = 0; i < block.itemCount_; i++) {
    fieldList[i] = Blockly.JavaScript.valueToCode(block, 'ADD' + i,
    Blockly.JavaScript.ORDER_NONE) || 'null';
  };

  let parent = block.getParent() ?block.getParent().type : ''

  if(block.getParent() && block.getParent().type == 'variables_set'){
    let setName = Blockly.JavaScript.nameDB_.getName(block.getParent().getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_get'){
        let getName = Blockly.JavaScript.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(setName == getName){
          if(myblocks[i].getParent()){
            parent = myblocks[i].getParent().type
          }
        }
      }
    }
  }

  var dataframe_block = block.getInputTargetBlock('select')
  if(dataframe_block && dataframe_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.JavaScript.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === dataframe){
          dataframe_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  if(dataframe_block && dataframe_block.type == "selector_train_test_split"){
    return [dataframe, Blockly.JavaScript.ORDER_FUNCTION_CALL]
  }

  var selectFunction = Blockly.JavaScript.provideFunction_(
    'select',
    [ 
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(dataframe, fields, parent){',
      '  var dataframe = await dataframe',
      '  if(parent == "filter" || parent == "headTail" || parent == "tableViewGraph" || parent == "groupby" || parent == "barGraph" || parent == "lineGraph" || parent == "factorize" || parent == "dummies"){',
      '    return dataframe.loc({columns: fields})',
      '  }',
      '  return dataframe.loc({columns: fields}).$data',
      '}'
    ]);

  var code = selectFunction + '(' + dataframe + ', [' + fieldList + '], ' + JSON.stringify(parent) + ')';
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL]
};

Blockly.JavaScript['headTail'] = function(block) {
  let df = Blockly.JavaScript.valueToCode(block, 'dataframe', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  let n = Blockly.JavaScript.valueToCode(block, 'n', Blockly.JavaScript.ORDER_MEMBER) || ''
  let field = block.getFieldValue('FIELDNAME') || ''

  if(!n){
    n = null;
  }
  function headTail(){
    if(field == 'head'){
      return '  return dataframe.head(n)'
    }
    else{
      return '  return dataframe.tail(n)'
    }
  }

  var headTailFunction = Blockly.JavaScript.provideFunction_(
    'headTail',
    [
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(dataframe, n){',
      '  dataframe = await dataframe',
      headTail(n),
      '}'
    ]);

  var code = headTailFunction + '(' + df + ', ' + n + ')';
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL];
}

Blockly.JavaScript['groupby'] = function(block) {
  
  let dataframe = Blockly.JavaScript.valueToCode(block, 'dataframe', Blockly.JavaScript.ORDER_MEMBER);
  let by = Blockly.JavaScript.valueToCode(block, 'by', Blockly.JavaScript.ORDER_MEMBER);

  var groupbyFunction = Blockly.JavaScript.provideFunction_(
    'groupby',
    [
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(dataframe, by){',
      '  var dataframe = await dataframe',
      '  return dataframe.groupby([by])',
      '}'
    ]);

  var code = groupbyFunction + '(' + dataframe + ', ' + by + ')';
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL];
};

Blockly.JavaScript['aggFunc'] = function(block) {
  let dataframe = Blockly.JavaScript.valueToCode(block, 'dataframe', Blockly.JavaScript.ORDER_MEMBER);
  let on = Blockly.JavaScript.valueToCode(block, 'on', Blockly.JavaScript.ORDER_MEMBER);
  let field = block.getFieldValue('FIELDNAME')
  
  const childType = (block.getInputTargetBlock("dataframe")) ? block.getInputTargetBlock("dataframe").type : '';
  const dataframeBlocks = ['load', 'read', 'dataframe_dic']
  let isChildDataframe = false;
  if(dataframeBlocks.includes(childType)){
    isChildDataframe = true;
  }

  function createCodeByChildType(){
    if(isChildDataframe){
      return `    //console.log(dataframe.column(${on}))
      return dataframe.column(${on}).${field}()`
    }else{
      return `   //console.log(dataframe.col([${on}]))
      return dataframe.col([${on}]).${field}()`
    }
  }


  var aggFuncFunction = Blockly.JavaScript.provideFunction_(
    'aggFunc',
    [ 
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(dataframe){',
      'if(Object.prototype.toString.call(dataframe) === "[object Promise]"){',
      '  dataframe = await dataframe',
      '}',
      '  //console.log(dataframe)',
      createCodeByChildType(),
      '}'
    ]);


  var code = aggFuncFunction + '(' + dataframe + ')';
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL];
}

Blockly.JavaScript['filter'] = function(block){
  var dataframe = Blockly.JavaScript.valueToCode(block, 'dataframe', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  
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
  while(Blockly.JavaScript.valueToCode(block, 'ADD'+index, Blockly.JavaScript.ORDER_MEMBER) != ''){
    input_values.push(Blockly.JavaScript.valueToCode(block, 'ADD'+index, Blockly.JavaScript.ORDER_MEMBER));
    index ++;
  };

  let middle = [];
  index = 1;
  while(block.getFieldValue(`MIDDLE`+index) != null){
    middle.push(block.getFieldValue(`MIDDLE`+index));
    index ++;
  };

  //

  let counter = 0;
  
  function getField(){
    if(field_values[counter]){
      return `dataframe["${field_values[counter]}"]`;
    }
    return '';
  }
  function getDropdown(){
    if(dropdown[counter]){
      return `.${dropdown[counter]}`;
    }
    return '';
  }
  function getValue(){
    if(input_values[counter]){
      
      var numero = Number(input_values[counter].replace(/'/g, ''))
      if (!isNaN(numero)) {
        input_values[counter] = numero
      }

      if(counter == 0){
        return `(${input_values[counter]}`;
      }
      return `(${input_values[counter]})`;
    }
    return '';
  }
  function getCondition(){
    if(middle[counter]){
      counter += 1;
      return `.${middle[counter-1]}(${query()}`;
    }
    return '';
  }

  function query(){
    return `${getField()}${getDropdown()}${getValue()})${getCondition()}`;
  }

  let querys = query();

  var filterFunction = Blockly.JavaScript.provideFunction_(
    'filter',
    [
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(dataframe, querys){',
      '  var dataframe = await dataframe',
      '  dataframe = dataframe.resetIndex({ inplace: false })',
      '  let qrs = eval(querys)',
      '  let ret = dataframe.query(qrs)',
      '  return ret',
      '}'
    ]);

  var code = filterFunction + '(' + dataframe + ', ' + JSON.stringify(querys) + ')';
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL];
}

Blockly.JavaScript['train_test_split'] = function(block) {
  const test_size = Blockly.JavaScript.valueToCode(block, 'teste_size', Blockly.JavaScript.ORDER_MEMBER) || '0.2';
  const dataframe = Blockly.JavaScript.valueToCode(block, 'dataframe', Blockly.JavaScript.ORDER_MEMBER) || '[]';
  const label = Blockly.JavaScript.valueToCode(block, 'label', Blockly.JavaScript.ORDER_MEMBER) || '[]';
  const features = Blockly.JavaScript.valueToCode(block, 'features', Blockly.JavaScript.ORDER_MEMBER) || '[]';

  var trainTestSplit = Blockly.JavaScript.provideFunction_(
    'train_test_split',
    [ 
      //  npm install --save train-test-split
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(df, features, label, size){',
      '  var df = await df',
      '  var features = await features',
      '  var label = await label',

      `  const [y_train, y_test] = trainTestSplit(df[label].$data, size, 1)`,
      `  const [x_train, x_test] = trainTestSplit(df.loc({columns: features}).$data, size, 1)`,
      `  return [x_train, x_test, y_train, y_test]`,
      '}'
    ]);

  var code = trainTestSplit + '(' + dataframe + ',' + features + ', ' + label + ', ' + test_size + ')'
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL]
}

Blockly.JavaScript['selector_train_test_split'] = function(block) {
  let df = Blockly.JavaScript.valueToCode(block, 'train_test', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  let field = block.getFieldValue('FIELDNAME') || ''
  
  var selector_train_test = Blockly.JavaScript.provideFunction_(
    'train_test_selector',
    [ 
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(df, field){',
      '  var df = await df',
      '  switch (field) {',
      '    case "x_test":',
      '      return df[0]',
      '    case "x_train":',
      '      return df[1]',
      '    case "y_test":',
      '      return df[2]',
      '    case "y_train":',
      '      return df[3]',
      '  default:',
      '    break;',
      '  }',
      '}'
    ]);

  var code = selector_train_test + '(' + df + ', ' + JSON.stringify(field) + ')'
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL]
}

Blockly.JavaScript['async'] = function(block) {
  let statement = Blockly.JavaScript.statementToCode(block, 'DO')
  return statement
}


Blockly.JavaScript['dataframe_info'] = function(block) {
  let dataframe = Blockly.JavaScript.valueToCode(block, 'dataframe', Blockly.JavaScript.ORDER_MEMBER) || ''
  
  var dataframe_info = Blockly.JavaScript.provideFunction_(
    'dataframeInfo',
    [ 
      
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(dataframe){',
      `
      var df = await dataframe

      // Cria a div que conterá a tabela e o botão de fechar
      const divElement = document.createElement('div');
      divElement.style.display = "flex";
      divElement.style.flexDirection = "column";

      // Cria o botão de fechar tabela
      const buttonElement = document.createElement('button');
      buttonElement.id = 'novo-botao';
      buttonElement.innerHTML = 'X';
      buttonElement.style.alignSelf = 'flex-end';

      let este = document.getElementById('dataframe-info').querySelectorAll("table").length
      if(este < contador){

      // Cria a tabela
      const tabela = document.createElement('table');
      tabela.style.border = '1px solid black';
      tabela.style.borderCollapse = 'collapse';
      tabela.style.width = '100%';
      tabela.style.textAlign = 'center';
    
      // Cria a primeira linha da tabela (cabeçalho)
      const cabecalho = tabela.createTHead().insertRow();
      cabecalho.style.borderBottom = '1px solid black';
    
      // Adiciona as quatro colunas ao cabeçalho
      cabecalho.insertCell().textContent = '#';
      cabecalho.insertCell().textContent = 'Column';
      cabecalho.insertCell().textContent = 'Non-null count';
      cabecalho.insertCell().textContent = 'Dtypes';
    
      // Cria o corpo da tabela
      const corpo = tabela.createTBody();
    
      // Adiciona linhas e colunas ao corpo da tabela dinamicamente
      for (let i = 0; i < df.$columns.length; i++) {
        const linha = corpo.insertRow();
    
        // Adiciona as quatro colunas à linha
        linha.insertCell().textContent = i;
        linha.insertCell().textContent = df.$columns[i];
        linha.insertCell().textContent = df.count().$data[i] + ' non-null';
        linha.insertCell().textContent = df.ctypes.$data[i];
      }
    

    

      divElement.appendChild(buttonElement);
      divElement.appendChild(tabela);

    
      // Adiciona a div à página
      const content = document.getElementById('content_blocks');
      const dataframe_info = document.getElementById('dataframe-info');
      dataframe_info.style.display = 'block';
      dataframe_info.style.top = content.getBoundingClientRect().top + "px";
      dataframe_info.appendChild(divElement);
    }
    
      // Adiciona evento de clique ao botão de fechar
      buttonElement.addEventListener('click', function() {
        divElement.remove();
      });
      `,
      '}'
    ]);

  var code = dataframe_info + '(' + dataframe + ')'
  return code
}

Blockly.JavaScript['db_connection'] = function(block) {
  let user = Blockly.JavaScript.valueToCode(block, 'user', Blockly.JavaScript.ORDER_MEMBER) || ''
  let password = Blockly.JavaScript.valueToCode(block, 'password', Blockly.JavaScript.ORDER_MEMBER) || ''
  let host = Blockly.JavaScript.valueToCode(block, 'server', Blockly.JavaScript.ORDER_MEMBER) || ''
  let database = Blockly.JavaScript.valueToCode(block, 'database', Blockly.JavaScript.ORDER_MEMBER) || ''
  let db_type = block.getFieldValue('FIELDNAME')

  user = user.replace(/['"]+/g, '')
  password = password.replace(/['"]+/g, '')
  host = host.replace(/['"]+/g, '')
  database = database.replace(/['"]+/g, '')


  var code = ''
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL]

}

Blockly.JavaScript['db_select'] = function(block) {
  let from = Blockly.JavaScript.valueToCode(block, 'from', Blockly.JavaScript.ORDER_MEMBER) || ''
  let connection = Blockly.JavaScript.valueToCode(block, 'connection', Blockly.JavaScript.ORDER_MEMBER) || ''

  from = from.replace(/['"]+/g, '')

  var code = ''
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL]

}

Blockly.JavaScript['concat_dataframe'] = function(block) {
  let dataframeList = new Array(block.itemCount_);
  for (var i = 0; i < block.itemCount_; i++) {
    dataframeList[i] = Blockly.JavaScript.valueToCode(block, 'ADD' + i,
    Blockly.JavaScript.ORDER_NONE) || 'null';
  };

  let concatDataframes = Blockly.JavaScript.provideFunction_(
    'concatDataframes',
    [ 
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(dataframes){',
      '  let dataframeList = await Promise.all(dataframes)',
      '  let newDataframe = dfd.concat({ dfList: dataframeList, axis: 1})',
      '  return newDataframe',
      '}'
    ]);
    
  let code = concatDataframes + '([' + dataframeList + '])'
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL]
}

Blockly.JavaScript['factorize'] = function(block) {
  let columns = Blockly.JavaScript.valueToCode(block, 'columns', Blockly.JavaScript.ORDER_NONE) || 'null'

  let factorizeFunction = Blockly.JavaScript.provideFunction_(
    'factorize',
    [ 
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(columns){',
      '  let column = await columns',
      '  let encode = new dfd.LabelEncoder()',
      '  encode.fit(column[column.columns[0]])',
      '  let values = [].concat(...column.values)',
      '  let result = encode.transform(values)',
      '  let columnName = column.$columns[0]',
      '  let df = new dfd.Series(result, { columns: [columnName + "_factor"] });',
      '  return df',
      '}'
    ]);
    
  let code = factorizeFunction + '(' + columns + ')'
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL]
}

Blockly.JavaScript['dummies'] = function(block) {
  let columns = Blockly.JavaScript.valueToCode(block, 'column', Blockly.JavaScript.ORDER_NONE) || 'null'

  let dummyFunction = Blockly.JavaScript.provideFunction_(
    'getDummies',
    [ 
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(columns){',
      '  let column = await columns',
      '  let columnName = column.$columns[0]',
      '  return dfd.getDummies(column, { prefix: columnName })',
      '}'
    ]);
    
  let code = dummyFunction + '(' + columns + ')'
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL]
}
// ===== RAG: LLM Models =====
// If the block is plugged into another block (e.g. a variable assignment), send
// the imports/setup to the top of the file and return just the handle, so the
// parent gets a clean expression (llm = new ChatOpenAI(...)). Standalone, return
// the full code so the block prints its whole snippet on its own.
function ragEmitJs(block, pieces, defKey) {
  if (block.getParent()) {
    Blockly.JavaScript.definitions_[defKey] = pieces.defs
    return [pieces.handle, Blockly.JavaScript.ORDER_FUNCTION_CALL]
  }
  return [pieces.standalone, Blockly.JavaScript.ORDER_ATOMIC]
}

// Initialization block: defines the config constants and builds the chat model.
// Mirrors the Python generator, using langchain.js packages
// (@langchain/openai | @langchain/anthropic | @langchain/google-genai).
// JS Play: the Run button's target. The JavaScript tab (the Node generator)
// emits the npm form; this one imports from the jsDelivr CDN so the code runs
// in a browser page, and sets each SDK's browser-access flag.
Blockly.JavaScript['content_model'] = function(block) {
  let vendor = block.getFieldValue('VENDOR') || 'OpenAI'
  let model = block.getFieldValue('MODEL') || ''
  if (vendor === 'Google') model = model.replace(/^models\//, '')

  let apiKey = Blockly.JavaScript.valueToCode(block, 'API_KEY', Blockly.JavaScript.ORDER_ATOMIC) || '"<APIKEY_input>"'
  let sys = Blockly.JavaScript.valueToCode(block, 'SYS_INSTRUCTIONS', Blockly.JavaScript.ORDER_ATOMIC) || '"<SYS_INSTRUCTIONS>"'
  let temperature = Blockly.JavaScript.valueToCode(block, 'TEMPERATURE', Blockly.JavaScript.ORDER_ATOMIC) || '1'
  let maxTokens = Blockly.JavaScript.valueToCode(block, 'MAX_TOKENS', Blockly.JavaScript.ORDER_ATOMIC) || '2222'

  // History entries are [role, text] pairs here rather than message objects,
  // alternating human/ai down a "create list with" block.
  let history = ''
  let historyBlock = block.getInputTargetBlock('HISTORY')
  if (historyBlock && historyBlock.type === 'lists_create_with' && historyBlock.itemCount_ > 0) {
    let entries = []
    for (let i = 0; i < historyBlock.itemCount_; i++) {
      let itemCode = Blockly.JavaScript.valueToCode(historyBlock, 'ADD' + i, Blockly.JavaScript.ORDER_NONE) || "''"
      entries.push('  ["' + ((i % 2 === 0) ? 'human' : 'ai') + '", ' + itemCode + '],')
    }
    history = '[\n' + entries.join('\n') + '\n]'
  } else {
    history = Blockly.JavaScript.valueToCode(block, 'HISTORY', Blockly.JavaScript.ORDER_ATOMIC) || ''
  }

  let historyDefault =
    '[\n' +
    '  // Example format:\n' +
    '  // ["human", "..."],\n' +
    '  // ["ai", "..."],\n' +
    ']'

  // Google needs no browser flag; the other two SDKs refuse to run in a page
  // without being told to.
  let pkg, chatClass, tokensArg, browserOpt
  if (vendor === 'Google') {
    pkg = '@langchain/google-genai'; chatClass = 'ChatGoogleGenerativeAI'
    tokensArg = 'maxOutputTokens'; browserOpt = ''
  } else if (vendor === 'Anthropic') {
    pkg = '@langchain/anthropic'; chatClass = 'ChatAnthropic'; tokensArg = 'maxTokens'
    browserOpt =
      '  clientOptions: {\n' +
      "    dangerouslyAllowBrowser: true,   // required: Anthropic's SDK blocks browser use by default\n" +
      '  },\n'
  } else {
    pkg = '@langchain/openai'; chatClass = 'ChatOpenAI'; tokensArg = 'maxTokens'
    browserOpt =
      '  configuration: {\n' +
      "    dangerouslyAllowBrowser: true,   // required: OpenAI's SDK blocks browser use by default\n" +
      '  },\n'
  }

  let defs =
    'import { ' + chatClass + ' } from "https://cdn.jsdelivr.net/npm/' + pkg + '/+esm";\n' +
    '\n' +
    'const API_KEY = ' + apiKey + ';\n' +
    'const MODEL = "' + model + '";\n' +
    'const SYSTEM_INSTRUCTION = ' + sys + ';\n' +
    'const TEMPERATURE = ' + temperature + ';\n' +
    'const MAX_TOKENS = ' + maxTokens + ';\n' +
    '\n' +
    'const chatHistory = ' + (history || historyDefault) + ';\n'

  let construction =
    'new ' + chatClass + '({\n' +
    '  model: MODEL,\n' +
    '  apiKey: API_KEY,\n' +
    // Claude's API stopped accepting temperature (API version 2026-10-21), so
    // the block's value is kept as a const but not sent for Anthropic.
    (vendor === 'Anthropic' ? '  // no temperature: Claude\'s API stopped accepting it in API version 2026-10-21\n' : '  temperature: TEMPERATURE,\n') +
    '  ' + tokensArg + ': MAX_TOKENS,\n' +
    browserOpt +
    '})'

  return ragEmitJs(block, { defs: defs, handle: construction, standalone: defs + '\n' + construction }, 'rag_llm_setup')
}

Blockly.JavaScript['content_message'] = function(block) {
  let handle = Blockly.JavaScript.valueToCode(block, 'MODEL', Blockly.JavaScript.ORDER_MEMBER) || 'llm'
  let prompt = Blockly.JavaScript.valueToCode(block, 'PROMPT', Blockly.JavaScript.ORDER_NONE) || '"<MESSAGE>"'

  // Standalone, the ticket's multi-line form. Plugged in, the same steps stay in
  // place as one expression, so they still run after any statement that creates
  // the model. A distinct name lets two standalone blocks share a file.
  let plugged = !!block.getParent()
  let msg = plugged ? 'msg' : Blockly.JavaScript.nameDB_.getDistinctName('msg', Blockly.VARIABLE_CATEGORY_NAME)

  // Role pairs rather than message objects: the CDN setup above does not import
  // SystemMessage or HumanMessage. .text, not .content: Anthropic returns content
  // as an array of blocks, while .text is the plain string on all three vendors.
  let steps =
    'let ' + msg + ' = "";\n' +
    'try {\n' +
    '  const response = await ' + handle + '.invoke([\n' +
    '    ["system", SYSTEM_INSTRUCTION],\n' +
    '    ...chatHistory,\n' +
    '    ["human", ' + prompt + '],\n' +
    '  ]);\n' +
    '  ' + msg + ' = response.text;\n' +
    '} catch (err) {\n' +
    '  console.error(err);\n' +
    '  ' + msg + ' = "Error: " + (err.message || err);\n' +
    '}\n'

  if (!plugged) return [steps + 'alert(' + msg + ')', Blockly.JavaScript.ORDER_ATOMIC]

  let code = '(await (async () => {\n' + Blockly.JavaScript.prefixLines(steps + 'return msg;\n', '  ') + '})())'
  return [code, Blockly.JavaScript.ORDER_MEMBER]
}

// ===== RAG: LLM Models — Embedding model =====
// Per-vendor pieces for an embedding model, mirroring the Python generator:
//   defs       - setup that defines the handle (install note, import, key const)
//   handle     - the embeddings object to call (the construction)
//   standalone - the exact code a standalone block prints
// Each vendor names its key const and model argument the way its SDK docs do.
function embeddingPiecesJavaScript(block) {
  let vendor = block.getFieldValue('VENDOR') || 'Google'
  let model = block.getFieldValue('MODEL') || ''
  let apiKey = Blockly.JavaScript.valueToCode(block, 'API_KEY', Blockly.JavaScript.ORDER_ATOMIC) || '"your-api-key-here"'

  if (vendor === 'OpenAI') {
    let defs =
      'import { OpenAIEmbeddings } from "https://cdn.jsdelivr.net/npm/@langchain/openai/+esm";\n\n' +
      'const KEY = ' + apiKey + ';\n'
    let handle =
      'new OpenAIEmbeddings({\n' +
      '  apiKey: KEY,   // no process.env in the browser, so pass it explicitly\n' +
      '  model: "' + model + '",\n' +
      '  configuration: {\n' +
      "    dangerouslyAllowBrowser: true,   // required: OpenAI's SDK blocks browser use by default\n" +
      '  },\n' +
      '})'
    return { defs: defs, handle: handle, standalone: defs + '\n' + handle }
  } else if (vendor === 'Anthropic') {
    // Anthropic has no embedding model of its own; VoyageAI is the one its
    // docs point to, same as the Python generator does.
    let defs =
      'import { VoyageEmbeddings } from "https://cdn.jsdelivr.net/npm/@langchain/community/embeddings/voyage/+esm";\n\n' +
      'const VOYAGE_API_KEY = ' + apiKey + ';\n'
    let handle =
      'new VoyageEmbeddings({\n' +
      '  apiKey: VOYAGE_API_KEY,\n' +
      '  modelName: "' + model + '",\n' +
      '})'
    return { defs: defs, handle: handle, standalone: defs + '\n' + handle }
  } else {
    let defs =
      'import { GoogleGenerativeAIEmbeddings } from "https://cdn.jsdelivr.net/npm/@langchain/google-genai/+esm";\n\n' +
      // Not API_KEY: the Content Model block declares that name too, and both
      // are hoisted into the same file whenever a Google RAG flow uses both.
      'const EMBEDDING_API_KEY = ' + apiKey + ';\n'
    let handle =
      'new GoogleGenerativeAIEmbeddings({\n' +
      '  apiKey: EMBEDDING_API_KEY,   // no process.env in the browser, so pass it explicitly\n' +
      '  model: "' + model.replace(/^models\//, '') + '",\n' +
      '})'
    return { defs: defs, handle: handle, standalone: defs + '\n' + handle }
  }
}

Blockly.JavaScript['embedding_model'] = function(block) {
  return ragEmitJs(block, embeddingPiecesJavaScript(block), 'rag_embedding_setup')
}

// ===== RAG: Docs, Embeds and Chunks =====
// Documents block: read PDF file(s) and hand on their text.
// One file plugged in yields a single parse; a "create list with" block yields
// the loop form, collecting each file's text into an array.
// True when the PDF Files input holds a list block, so callers know this block
// produces an array of texts rather than a single string.
function documentsIsListJavaScript(block) {
  let child = block && block.getInputTargetBlock('PDF_FILE')
  return !!(child && child.type === 'lists_create_with' && child.itemCount_ > 0)
}

// The ticket's text splitter, shared by Documents and Chunks. Hoisted under
// one key so it is declared once when both blocks are used.
var RAG_RECURSIVE_SPLIT_JavaScript =
  'function recursiveSplit(text, chunkSize = 550, chunkOverlap = 33) {\n' +
  '  const separators = ["\\n\\n", "\\n", " ", ""];\n\n' +
  '  function split(text, seps) {\n' +
  '    const [sep, ...rest] = seps;\n' +
  '    const parts = sep === "" ? [...text] : text.split(sep);\n\n' +
  '    const chunks = [];\n' +
  '    let current = [];\n' +
  '    let currentLen = 0;\n\n' +
  '    for (const part of parts) {\n' +
  '      const pieceLen = part.length + (current.length ? sep.length : 0);\n\n' +
  '      if (part.length > chunkSize && rest.length) {\n' +
  '        if (current.length) {\n' +
  '          chunks.push(current.join(sep));\n' +
  '          current = [];\n' +
  '          currentLen = 0;\n' +
  '        }\n' +
  '        chunks.push(...split(part, rest));\n' +
  '        continue;\n' +
  '      }\n\n' +
  '      if (currentLen + pieceLen > chunkSize && current.length) {\n' +
  '        chunks.push(current.join(sep));\n' +
  '        while (currentLen > chunkOverlap && current.length > 1) {\n' +
  '          currentLen -= current[0].length + sep.length;\n' +
  '          current.shift();\n' +
  '        }\n' +
  '      }\n' +
  '      current.push(part);\n' +
  '      currentLen += pieceLen;\n' +
  '    }\n' +
  '    if (current.length) chunks.push(current.join(sep));\n' +
  '    return chunks;\n' +
  '  }\n\n' +
  '  return split(text, separators)\n' +
  '    .map((t) => t.trim())\n' +
  '    .filter(Boolean)\n' +
  '    .map((t) => ({ pageContent: t, metadata: {} }));\n' +
  '}'

function ragRecursiveSplitJavaScript() {
  Blockly.JavaScript.definitions_['rag_recursive_split'] = RAG_RECURSIVE_SPLIT_JavaScript
}

function documentsPiecesJavaScript(block) {
  let imports =
    '//npm install pdf-parse\n' +
    'import fs from "fs";\n' +
    'import { PDFParse } from "pdf-parse";\n'

  if (documentsIsListJavaScript(block)) {
    // List form: build the file array from the list block's items, then parse
    // each one in turn. "texts" is the resulting array of page text.
    let listBlock = block.getInputTargetBlock('PDF_FILE')
    let items = []
    for (let i = 0; i < listBlock.itemCount_; i++) {
      items.push(Blockly.JavaScript.valueToCode(listBlock, 'ADD' + i, Blockly.JavaScript.ORDER_NONE) || '""')
    }
    let defs =
      imports + '\n' +
      'const files = [' + items.join(', ') + '];\n' +
      'const texts = [];\n\n' +
      'for (const file of files) {\n' +
      '  const parser = new PDFParse({ data: fs.readFileSync(file) });\n' +
      '  const res = await parser.getText();\n' +
      '  await parser.destroy();\n' +
      '  texts.push(res.text);\n' +
      '}'
    return { defs: defs, handle: 'texts', standalone: defs + '\n' + 'texts' }
  }

  // Single file form, for the Play button. A browser cannot read a file by its
  // path, so the PDF comes from the Output box's file picker (#pdfInput) and is
  // parsed with pdf.js. The ticket's listener is wrapped in a promise so the
  // text is ready before the code that uses it runs, and a PDF picked before
  // the listener exists is read straight from the input.
  ragRecursiveSplitJavaScript()
  let defs =
    'import * as pdfjsLib from "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs";\n\n' +
    'pdfjsLib.GlobalWorkerOptions.workerSrc =\n' +
    '  "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";\n\n' +
    '// --- PDF extraction + chunking ---\n' +
    'const text = await new Promise((resolve, reject) => {\n' +
    '  const pdfInput = document.getElementById("pdfInput");\n' +
    '  const read = async (file) => {\n' +
    '    try {\n' +
    '      const buffer = await file.arrayBuffer();\n' +
    '      // verbosity 0: pdf.js warnings would otherwise land in the output.\n' +
    '      const pdf = await pdfjsLib.getDocument({ data: buffer, verbosity: 0 }).promise;\n\n' +
    '      let text = "";\n' +
    '      for (let i = 1; i <= pdf.numPages; i++) {\n' +
    '        const page = await pdf.getPage(i);\n' +
    '        const content = await page.getTextContent();\n' +
    '        text += content.items.map((item) => item.str).join(" ") + "\\n";\n' +
    '      }\n' +
    '      resolve(text);\n' +
    '    } catch (err) {\n' +
    '      reject(err);\n' +
    '    }\n' +
    '  };\n\n' +
    '  // A PDF picked while pdf.js was still loading is already in the input.\n' +
    '  if (pdfInput.files[0]) {\n' +
    '    read(pdfInput.files[0]);\n' +
    '  } else {\n' +
    '    pdfInput.addEventListener("change", (e) => {\n' +
    '      if (e.target.files[0]) read(e.target.files[0]);\n' +
    '    }, { once: true });\n' +
    '  }\n' +
    '});'
  return { defs: defs, handle: 'text', standalone: defs + '\n' + 'text' }
}

Blockly.JavaScript['documents'] = function(block) {
  return ragEmitJs(block, documentsPiecesJavaScript(block), 'rag_documents_setup')
}

// Chunks block, for the Play button: split the connected text with the ticket's
// recursiveSplit, which returns { pageContent, metadata } objects like
// createDocuments does. The Documents list form yields an array of texts, which
// is joined first. Size and overlap default to the ticket's 550 and 33.
function chunksPiecesJavaScript(block) {
  let docsChild = block.getInputTargetBlock('DOCS')
  let docs = Blockly.JavaScript.valueToCode(block, 'DOCS', Blockly.JavaScript.ORDER_MEMBER) || '"<DOC>"'
  if (docsChild && docsChild.type === 'documents' && documentsIsListJavaScript(docsChild)) {
    docs = docs + '.join("\\n")'
  }

  let chunkSize = Blockly.JavaScript.valueToCode(block, 'CHUNK_SIZE', Blockly.JavaScript.ORDER_NONE) || '550'
  let overlap = Blockly.JavaScript.valueToCode(block, 'OVERLAP', Blockly.JavaScript.ORDER_NONE) || '33'

  ragRecursiveSplitJavaScript()
  let handle = 'recursiveSplit(' + docs + ', ' + chunkSize + ', ' + overlap + ')'
  return { defs: '', handle: handle, standalone: handle }
}

Blockly.JavaScript['docs_chunks'] = function(block) {
  return [chunksPiecesJavaScript(block).handle, Blockly.JavaScript.ORDER_FUNCTION_CALL]
}

// Embeddings block: embed one piece of text with the connected embedding model.
// The JS SDK's single-string call is embedQuery (the Python tab's
// embed_documents is the array form); the block takes one Text input, so
// embedQuery is the match. "emb" stands in when nothing is connected.
// The call is async, hence the await.
Blockly.JavaScript['docs_embeddings'] = function(block) {
  let embModel = Blockly.JavaScript.valueToCode(block, 'EMBED_MODEL', Blockly.JavaScript.ORDER_MEMBER) || 'emb'
  let text = Blockly.JavaScript.valueToCode(block, 'TEXT', Blockly.JavaScript.ORDER_NONE) || '"<TEXT>"'

  // Standalone, the ticket's try/catch form. embedQuery returns one flat vector,
  // so the whole array is shown rather than docVectors[0], a single number.
  if (!block.getParent()) {
    let steps =
      'try {\n' +
      '  const docVectors = await ' + embModel + '.embedQuery(' + text + ');\n' +
      '  const msg = JSON.stringify(docVectors);\n' +
      '  alert(msg);\n' +
      '} catch (err) {\n' +
      '  console.error(err);\n' +
      '  alert("Error: " + (err.message || err));\n' +
      '}'
    return [steps, Blockly.JavaScript.ORDER_ATOMIC]
  }

  let code = 'await ' + embModel + '.embedQuery(' + text + ')'
  return [code, Blockly.JavaScript.ORDER_AWAIT]
}


// Follow a value input to the block that really produces it: a variable getter
// resolves to whatever was assigned to that variable, which is how the blocks
// are usually wired (set vecDB to Vector Store, then plug vecDB in).
function ragSourceBlockJavaScript(block, inputName) {
  var child = block.getInputTargetBlock(inputName)
  if (!child || child.type !== 'variables_get') return child
  var name = child.getFieldValue('VAR')
  var ws = block.workspace
  if (!ws || !name) return child
  var all = ws.getAllBlocks(false)
  for (var i = 0; i < all.length; i++) {
    if (all[i].type === 'variables_set' && all[i].getFieldValue('VAR') === name) {
      return all[i].getInputTargetBlock('VALUE') || child
    }
  }
  return child
}

// ===== RAG: Vector DBs =====
// Vector Store, for the Play button. On its own Play shows the JavaScript tab's
// code to run in Node (SCRUM-84); this browser form is used when Store Docs
// or Similarity Search uses it. It sets up the embedding model, the Chroma
// server's REST address and getCollection, and hands on a small store object
// with LangChain's similaritySearchWithScore, done through Chroma's REST API.
// Chroma has to be started with chroma-config.yaml to accept browser requests.
function vectorStorePiecesJavaScript(block) {
  // An Embedding Model plugged in becomes a named "emb" const above the store.
  let embModel = 'emb'
  let child = block.getInputTargetBlock('EMBED_MODEL')
  if (child && child.type === 'embedding_model') {
    let p = embeddingPiecesJavaScript(child)
    Blockly.JavaScript.definitions_['rag_vs_embed_setup'] = p.defs + '\nconst emb = ' + p.handle + ';'
  } else {
    embModel = Blockly.JavaScript.valueToCode(block, 'EMBED_MODEL', Blockly.JavaScript.ORDER_NONE) || 'emb'
  }

  let defs =
    'const CHROMA = "http://localhost:8000/api/v2/tenants/default_tenant/databases/default_database";\n\n' +
    '// Find the collection by name, creating it if it does not exist yet.\n' +
    'async function getCollection(name) {\n' +
    '  const res = await fetch(`${CHROMA}/collections`, {\n' +
    '    method: "POST",\n' +
    '    headers: { "Content-Type": "application/json" },\n' +
    '    body: JSON.stringify({ name, get_or_create: true }),\n' +
    '  });\n' +
    '  if (!res.ok) {\n' +
    '    throw new Error(`Chroma collection ${res.status}: ${await res.text()}`);\n' +
    '  }\n' +
    '  return (await res.json()).id;\n' +
    '}\n\n' +
    '// A browser stand-in for LangChain\'s Chroma store, so similaritySearchWithScore\n' +
    '// returns the same [doc, score] pairs (score is the distance: lower is closer).\n' +
    'function chromaStore(embeddings, collectionName) {\n' +
    '  return {\n' +
    '    embeddings,\n' +
    '    collectionName,\n' +
    '    async similaritySearchWithScore(query, k) {\n' +
    '      const collectionId = await getCollection(collectionName);\n' +
    '      const res = await fetch(`${CHROMA}/collections/${collectionId}/query`, {\n' +
    '        method: "POST",\n' +
    '        headers: { "Content-Type": "application/json" },\n' +
    '        body: JSON.stringify({\n' +
    '          query_embeddings: [await embeddings.embedQuery(query)],\n' +
    '          n_results: k,\n' +
    '          include: ["documents", "metadatas", "distances"],\n' +
    '        }),\n' +
    '      });\n' +
    '      if (!res.ok) {\n' +
    '        throw new Error(`Chroma query ${res.status}: ${await res.text()}`);\n' +
    '      }\n' +
    '      const data = await res.json();\n' +
    '      return data.documents[0].map((text, i) => [\n' +
    '        { pageContent: text, metadata: data.metadatas[0][i] || {} },\n' +
    '        data.distances[0][i],\n' +
    '      ]);\n' +
    '    },\n' +
    '  };\n' +
    '}'

  let handle = 'chromaStore(' + embModel + ', "my-collection")'
  return { defs: defs, handle: handle, standalone: defs + '\n\n' + handle }
}

Blockly.JavaScript['vector_store'] = function(block) {
  return ragEmitJs(block, vectorStorePiecesJavaScript(block), 'rag_vector_store_setup')
}

// Similarity Search: search the connected vector store and collect the page
// content of each hit. similaritySearchWithScore returns [doc, score] pairs,
// so the loop destructures them and keeps the text.
function similaritySearchPiecesJavaScript(block) {
  let vs = ragNamedJavaScript(block, 'VECTOR_STORE', 'vectorStore', 'rag_ss_vs_setup')
  let text = Blockly.JavaScript.valueToCode(block, 'TEXT', Blockly.JavaScript.ORDER_NONE) || '"<TEXT_input>"'
  let k = Blockly.JavaScript.valueToCode(block, 'K', Blockly.JavaScript.ORDER_NONE) || '4'

  // The ticket's loop, with the block's Text and K in place of its search box,
  // and each result logged to the Output box rather than added as a div.
  let defs =
    'const results = await ' + vs + '.similaritySearchWithScore(' + text + ', ' + k + ');\n' +
    'console.log(`Found ${results.length} results.`);\n' +
    'for (const [doc, score] of results) {\n' +
    '  console.log(`\\nDistance: ${score.toFixed(4)}\\n${doc.pageContent}`);\n' +
    '}'

  // Plugged into something, the search has to stay where the block sits: the
  // store it queries is usually assigned by a statement further down, so
  // hoisting this would run the query before that assignment. map() expresses
  // the same loop as one expression.
  let inline = '(await ' + vs + '.similaritySearchWithScore(' + text + ', ' + k + ')).map(([doc, score]) => doc.pageContent)'

  return { defs: defs, handle: 'results', standalone: defs, inline: inline }
}

Blockly.JavaScript['similarity_search'] = function(block) {
  let pieces = similaritySearchPiecesJavaScript(block)
  // Standalone the block prints the ticket's four-line form; plugged in it has
  // to be an expression that runs in place rather than hoisted setup.
  if (block.getParent()) return [pieces.inline, Blockly.JavaScript.ORDER_FUNCTION_CALL]
  return [pieces.standalone, Blockly.JavaScript.ORDER_ATOMIC]
}

// Resolve an input that holds another RAG block into a named const, so the
// generated code reads the way the SDK docs write it (vectorStore.add...,
// splitter output as "chunks") instead of inlining a whole constructor.
// The block's own setup is hoisted; anything else connected is used as-is.
function ragNamedJavaScript(block, inputName, name, defKey) {
  let child = block.getInputTargetBlock(inputName)
  let pieces = null
  if (child && child.type === 'vector_store') {
    pieces = vectorStorePiecesJavaScript(child)
  } else if (child && child.type === 'docs_chunks') {
    pieces = chunksPiecesJavaScript(child)
  } else if (child && child.type === 'documents') {
    pieces = documentsPiecesJavaScript(child)
  }
  if (pieces) {
    Blockly.JavaScript.definitions_[defKey] = (pieces.defs ? pieces.defs + '\n' : '') + 'const ' + name + ' = ' + pieces.handle + ';'
    return name
  }
  return Blockly.JavaScript.valueToCode(block, inputName, Blockly.JavaScript.ORDER_MEMBER) || name
}

// Store Docs, for the Play button: the ticket's add call against Chroma's REST
// API. The chunks are embedded first (the ticket's "vectors"), and Chroma takes
// plain text, so chunk objects are reduced to their pageContent. The ids use
// the picked PDF's name when a Documents block supplied it.
// Statement block (no output), so this returns lines rather than a tuple.
Blockly.JavaScript['store_documents'] = function(block) {
  let vs = ragNamedJavaScript(block, 'VECTOR_STORE', 'vectorStore', 'rag_sd_vs_setup')
  let docs = ragNamedJavaScript(block, 'DOCS', 'chunks', 'rag_sd_docs_setup')
  let hasPdf = block.workspace.getAllBlocks(false).some(function(b) { return b.type === 'documents' })
  let fileName = hasPdf ? 'document.getElementById("pdfInput").files[0].name' : '"doc"'

  return 'const texts = [].concat(' + docs + ').map((c) => (typeof c === "string" ? c : c.pageContent));\n' +
    'const vectors = await ' + vs + '.embeddings.embedDocuments(texts);\n' +
    'const fileName = ' + fileName + ';\n\n' +
    'const collectionId = await getCollection("my-collection");\n' +
    'const addRes = await fetch(`${CHROMA}/collections/${collectionId}/add`, {\n' +
    '  method: "POST",\n' +
    '  headers: { "Content-Type": "application/json" },\n' +
    '  body: JSON.stringify({\n' +
    '    ids: texts.map((_, i) => `${fileName}-chunk-${i}`),\n' +
    '    embeddings: vectors,\n' +
    '    documents: texts,\n' +
    '  }),\n' +
    '});\n' +
    'if (!addRes.ok) {\n' +
    '  throw new Error(`Chroma add ${addRes.status}: ${await addRes.text()}`);\n' +
    '}\n' +
    'console.log(`Stored ${texts.length} chunks in Chroma.`);\n'
}

// ===== LLMs: Agents =====
// Reuse the built-in Functions blocks as tools, the same way the Python
// generator does: the name, arguments, body and the comment balloon (which
// becomes the tool description) are read off the function-definition block.
function agentFuncMetaJavaScript(block) {
  var name = Blockly.JavaScript.nameDB_.getName(block.getFieldValue('NAME'), Blockly.PROCEDURE_CATEGORY_NAME)
  var branch = Blockly.JavaScript.statementToCode(block, 'STACK')
  var returnValue = Blockly.JavaScript.valueToCode(block, 'RETURN', Blockly.JavaScript.ORDER_NONE) || ''
  var args = []
  var vars = block.getVars()
  for (var i = 0; i < vars.length; i++) {
    args[i] = Blockly.JavaScript.nameDB_.getName(vars[i], Blockly.VARIABLE_CATEGORY_NAME)
  }
  var desc = ((block.getCommentText && block.getCommentText()) || '').replace(/[\r\n]+/g, ' ').replace(/"/g, '\\"')
  return { name: name, args: args, branch: branch, returnValue: returnValue, desc: desc }
}

// One function block as a langchain tool(). A function that only returns a
// value becomes a concise arrow; anything with statements keeps a block body.
// No-arg tools take the empty schema the ticket shows; a function with
// arguments gets one string field each, so the model can actually pass them.
function agentToolDefJavaScript(block) {
  var m = agentFuncMetaJavaScript(block)

  var body
  if (!m.branch && m.returnValue) {
    body = '(' + m.args.join(', ') + ') => ' + m.returnValue
  } else {
    var inner = m.branch + (m.returnValue ? Blockly.JavaScript.INDENT + 'return ' + m.returnValue + ';\n' : '')
    body = '(' + m.args.join(', ') + ') => {\n' + inner + '}'
  }

  var schema = 'z.object({})'
  if (m.args.length) {
    var fields = []
    for (var i = 0; i < m.args.length; i++) fields.push(m.args[i] + ': z.string()')
    schema = 'z.object({ ' + fields.join(', ') + ' })'
  }

  return 'const ' + m.name + ' = tool(\n' +
    '  ' + body + ',\n' +
    '  {\n' +
    '    name: "' + m.name + '",\n' +
    '    description: "' + m.desc + '",\n' +
    '    schema: ' + schema + ',\n' +
    '    returnDirect: false,\n' +
    '  }\n' +
    ');'
}

// The function-definition blocks an Agent references over its tools input,
// whether one function is plugged straight in or a "create list with" is used.
function agentToolBlocksJavaScript(agentBlock) {
  var toolsBlock = agentBlock.getInputTargetBlock('TOOLS')
  if (!toolsBlock) return []

  var items = []
  if (toolsBlock.type === 'lists_create_with') {
    var n = toolsBlock.itemCount_ || 0
    for (var i = 0; i < n; i++) {
      var it = toolsBlock.getInputTargetBlock('ADD' + i)
      if (it) items.push(it)
    }
  } else {
    items.push(toolsBlock)
  }

  var defs = []
  for (var j = 0; j < items.length; j++) {
    var b = items[j]
    if (b.type !== 'procedures_callreturn' && b.type !== 'procedures_callnoreturn') continue
    var name = Blockly.JavaScript.nameDB_.getName(b.getFieldValue('NAME'), Blockly.PROCEDURE_CATEGORY_NAME)
    var def = agentFindProcedureDefJavaScript(agentBlock.workspace, name)
    if (def) defs.push(def)
  }
  return defs
}

function agentFindProcedureDefJavaScript(workspace, generatedName) {
  if (!workspace) return null
  var blocks = workspace.getAllBlocks(false)
  for (var i = 0; i < blocks.length; i++) {
    var b = blocks[i]
    if (b.type !== 'procedures_defreturn' && b.type !== 'procedures_defnoreturn') continue
    if (Blockly.JavaScript.nameDB_.getName(b.getFieldValue('NAME'), Blockly.PROCEDURE_CATEGORY_NAME) === generatedName) return b
  }
  return null
}

// A function used as an Agent tool is emitted as a tool(...) definition, so the
// generator's normal "function name() {}" output is skipped for it - otherwise
// the body would appear twice. Functions not used by an Agent are untouched.
function functionUsedByAgentJavaScript(funcBlock) {
  var workspace = funcBlock.workspace
  if (!workspace) return false
  var name = Blockly.JavaScript.nameDB_.getName(funcBlock.getFieldValue('NAME'), Blockly.PROCEDURE_CATEGORY_NAME)
  var blocks = workspace.getAllBlocks(false)
  for (var i = 0; i < blocks.length; i++) {
    if (blocks[i].type !== 'agent' && blocks[i].type !== 'mcp_server') continue
    var defs = agentToolBlocksJavaScript(blocks[i])
    for (var j = 0; j < defs.length; j++) {
      if (Blockly.JavaScript.nameDB_.getName(defs[j].getFieldValue('NAME'), Blockly.PROCEDURE_CATEGORY_NAME) === name) return true
    }
  }
  return false
}

var agentDefaultProcDefJavaScript = Blockly.JavaScript['procedures_defreturn']
Blockly.JavaScript['procedures_defreturn'] = function(block) {
  if (functionUsedByAgentJavaScript(block)) return null
  return agentDefaultProcDefJavaScript.call(this, block)
}
Blockly.JavaScript['procedures_defnoreturn'] = Blockly.JavaScript['procedures_defreturn']

// Agent block, for the Play button: the ticket's browser page. LangChain, the
// vendor package and zod come from jsDelivr like the other Play blocks: the
// ticket's esm.sh builds of langchain@1 currently fail to load ("does not
// provide an export named 'Langsmith'"). The key is passed to the model (no
// process.env in a browser), and Claude and OpenAI get their browser-access
// options. The invoke is wrapped in the ticket's try/catch so an error becomes
// the message instead of stopping the page.
function agentPiecesJavaScript(block) {
  var vendor = block.getFieldValue('VENDOR') || 'OpenAI'
  var model = block.getFieldValue('MODEL') || ''
  if (vendor === 'Google') model = model.replace(/^models\//, '')

  var apiKey = Blockly.JavaScript.valueToCode(block, 'API_KEY', Blockly.JavaScript.ORDER_ATOMIC) || '"your-api-key-here"'
  var sysprompt = Blockly.JavaScript.valueToCode(block, 'SYSPROMPT', Blockly.JavaScript.ORDER_ATOMIC) || '"You are a helpful assistant"'
  var message = Blockly.JavaScript.valueToCode(block, 'MESSAGES', Blockly.JavaScript.ORDER_ATOMIC) || '"<MESSAGE>"'

  // The Content Model block also declares API_KEY and imports the same chat
  // class from the same URL, and both are hoisted into one file. So with one
  // on the page the agent's key gets its own name, and the class is imported
  // once.
  var contentModels = block.workspace ? block.workspace.getAllBlocks(false).filter(function(b) { return b.type === 'content_model' }) : []
  var keyName = contentModels.length ? 'AGENT_API_KEY' : 'API_KEY'
  var classImported = contentModels.some(function(b) { return (b.getFieldValue('VENDOR') || 'OpenAI') === vendor })

  var pkg, chatClass, browserOpt
  if (vendor === 'Google') {
    pkg = '@langchain/google-genai'; chatClass = 'ChatGoogleGenerativeAI'; browserOpt = ''
  } else if (vendor === 'Anthropic') {
    pkg = '@langchain/anthropic'; chatClass = 'ChatAnthropic'
    browserOpt =
      '    clientOptions: {\n' +
      '      dangerouslyAllowBrowser: true,\n' +
      '      defaultHeaders: { "anthropic-dangerous-direct-browser-access": "true" },\n' +
      '    },\n'
  } else {
    pkg = '@langchain/openai'; chatClass = 'ChatOpenAI'
    browserOpt = '    configuration: { dangerouslyAllowBrowser: true },\n'
  }

  // Memory: a connected Memory block adds the ticket's MemorySaver import and
  // thread id on invoke. IN MEMORY maps to langgraph's MemorySaver, the JS name
  // for Python's InMemorySaver. As in the Python tab, the saver is passed to
  // createAgent as its checkpointer, without which nothing is remembered. Each
  // Play click runs the page once, so the saver is kept on the page between
  // clicks: the same thread carries on the conversation, a new one starts over.
  var memBlock = block.getInputTargetBlock('MEMORY')
  var hasMemory = memBlock && memBlock.type === 'agent_memory'
  var threadId = hasMemory ? (Blockly.JavaScript.valueToCode(memBlock, 'THREAD', Blockly.JavaScript.ORDER_ATOMIC) || '"<THREAD_input>"') : ''
  var memImport = hasMemory ? 'import { MemorySaver } from "https://cdn.jsdelivr.net/npm/@langchain/langgraph/+esm";\n' : ''
  var memSaver = hasMemory
    ? '// Kept on the page between Play clicks, so the agent remembers earlier runs.\n' +
      'const memory = (globalThis.agentMemory ??= new MemorySaver());\n\n'
    : ''
  var memCheckpointer = hasMemory ? '  checkpointer: memory,\n' : ''
  var memConfig = hasMemory ? ', { configurable: { thread_id: ' + threadId + ' } }' : ''

  var toolBlocks = agentToolBlocksJavaScript(block)
  var toolDefs = [], toolNames = []
  for (var i = 0; i < toolBlocks.length; i++) {
    toolDefs.push(agentToolDefJavaScript(toolBlocks[i]))
    toolNames.push(Blockly.JavaScript.nameDB_.getName(toolBlocks[i].getFieldValue('NAME'), Blockly.PROCEDURE_CATEGORY_NAME))
  }

  var defs =
    'import { createAgent, tool } from "https://cdn.jsdelivr.net/npm/langchain@1/+esm";\n' +
    (classImported ? '' : 'import { ' + chatClass + ' } from "https://cdn.jsdelivr.net/npm/' + pkg + '/+esm";\n') +
    'import * as z from "https://cdn.jsdelivr.net/npm/zod@4/+esm";\n' +
    memImport +
    '\n' +
    'const ' + keyName + ' = ' + apiKey + ';\n' +
    '\n' +
    (toolDefs.length ? toolDefs.join('\n\n') + '\n\n' : '') +
    memSaver +
    'const agent = createAgent({\n' +
    '  model: new ' + chatClass + '({\n' +
    '    model: "' + model + '",\n' +
    '    apiKey: ' + keyName + ',\n' +
    browserOpt +
    '  }),\n' +
    '  tools: [' + toolNames.join(', ') + '],\n' +
    '  systemPrompt: ' + sysprompt + ',\n' +
    memCheckpointer +
    '});'

  // .text, not .content: Claude's content is an array of blocks, .text is the
  // reply string on all three vendors.
  var steps =
    'let msg = "";\n' +
    'try {\n' +
    '  const response = await agent.invoke({\n' +
    '    messages: [\n' +
    '      { role: "user", content: ' + message + ' },\n' +
    '    ],\n' +
    '  }' + memConfig + ');\n' +
    '  msg = response.messages.at(-1).text;\n' +
    '} catch (err) {\n' +
    '  console.error(err);\n' +
    '  msg = "Error: " + (err.message || err);\n' +
    '}\n'

  // Plugged in, the invoke stays where the block sits as one expression, so it
  // runs after any statement that sets up its message.
  var inline = '(await (async () => {\n' + Blockly.JavaScript.prefixLines(steps + 'return msg;\n', '  ') + '})())'
  return { defs: defs, inline: inline, standalone: defs + '\n\n' + steps + 'alert(msg)' }
}

// Standalone, the ticket's whole page ending in alert(msg), which Play shows in
// the Output box. Plugged into print or Log, the setup is hoisted and the reply
// is the block's value.
Blockly.JavaScript['agent'] = function(block) {
  var pieces = agentPiecesJavaScript(block)
  if (block.getParent()) {
    Blockly.JavaScript.definitions_['agent_setup'] = pieces.defs
    return [pieces.inline, Blockly.JavaScript.ORDER_MEMBER]
  }
  return [pieces.standalone, Blockly.JavaScript.ORDER_ATOMIC]
}

// Memory block on its own: the import and the saver. Connected to an Agent,
// that block reads it directly and emits the import in its own file.
Blockly.JavaScript['agent_memory'] = function(block) {
  var defs = 'import { MemorySaver } from "https://cdn.jsdelivr.net/npm/@langchain/langgraph/+esm";'
  return ragEmitJs(block, { defs: defs, handle: 'new MemorySaver()', standalone: defs + '\n\n' + 'new MemorySaver()' }, 'agent_memory_setup')
}

// MCP Server: a whole standalone Node program - an express app serving the SDK's
// SSE transport, with the connected functions registered as tools. No output
// plug, so this returns a bare string rather than a value.
// Tools come from the same function blocks the Agent uses; a function wired to
// either is emitted there and not also as a plain "function name() {}".
function mcpServerToolCodeJavaScript(block) {
  var m = agentFuncMetaJavaScript(block)

  // The SDK wants the reply wrapped in a content envelope. A function that only
  // returns a value keeps the ticket's concise arrow; one with statements gets
  // a block body that builds the same envelope.
  var body
  if (!m.branch && m.returnValue) {
    body = '    async (' + m.args.join(', ') + ') => ({ content: [{ type: "text", text: ' + m.returnValue + ' }] })'
  } else {
    body =
      '    async (' + m.args.join(', ') + ') => {\n' +
      m.branch.replace(/^/gm, '  ').replace(/^\s+$/gm, '') +
      '      return { content: [{ type: "text", text: ' + (m.returnValue || '""') + ' }] };\n' +
      '    }'
  }

  // Zero-argument tools take the ticket's empty inputSchema; arguments become
  // zod string fields, which is why the ticket npm-installs zod.
  var schema = '{}'
  if (m.args.length) {
    var fields = []
    for (var i = 0; i < m.args.length; i++) fields.push(m.args[i] + ': z.string()')
    schema = '{ ' + fields.join(', ') + ' }'
  }

  return '  server.registerTool(\n' +
    '    "' + m.name + '",\n' +
    '    { description: "' + m.desc + '", inputSchema: ' + schema + ' },\n' +
    body + '\n' +
    '  );'
}

// The function-definition blocks an MCP Server references over its tools input.
function mcpServerToolBlocksJavaScript(serverBlock) {
  return agentToolBlocksJavaScript(serverBlock)
}

Blockly.JavaScript['mcp_server'] = function(block) {
  var name = Blockly.JavaScript.valueToCode(block, 'NAME', Blockly.JavaScript.ORDER_ATOMIC) || '"mcp"'

  var toolBlocks = mcpServerToolBlocksJavaScript(block)
  var tools = [], needsZod = false
  for (var i = 0; i < toolBlocks.length; i++) {
    tools.push(mcpServerToolCodeJavaScript(toolBlocks[i]))
    if (toolBlocks[i].getVars().length) needsZod = true
  }

  return '// npm install @modelcontextprotocol/sdk express zod cors\n' +
    'import express from "express";\n' +
    'import cors from "cors";\n' +
    'import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";\n' +
    'import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";\n' +
    (needsZod ? 'import * as z from "zod";\n' : '') +
    '\n' +
    'const PORT = Number(process.env.PORT ?? 8080);\n' +
    '\n' +
    'function createServer() {\n' +
    '  const server = new McpServer({ name: ' + name + ', version: "1.0.0" });\n' +
    (tools.length ? '\n' + tools.join('\n\n') + '\n' : '') +
    '\n' +
    '  return server;\n' +
    '}\n' +
    '\n' +
    'const app = express();\n' +
    'app.use(cors({ origin: "*" }));\n' +
    '\n' +
    'const transports = {};\n' +
    '\n' +
    'app.get("/sse", async (req, res) => {\n' +
    '  const transport = new SSEServerTransport("/messages", res);\n' +
    '  transports[transport.sessionId] = transport;\n' +
    '\n' +
    '  const server = createServer();\n' +
    '\n' +
    '  res.on("close", () => {\n' +
    '    delete transports[transport.sessionId];\n' +
    '    server.close();\n' +
    '  });\n' +
    '\n' +
    '  await server.connect(transport);\n' +
    '});\n' +
    '\n' +
    'app.post("/messages", async (req, res) => {\n' +
    '  const transport = transports[req.query.sessionId];\n' +
    '  if (!transport) return res.status(400).send("Unknown sessionId");\n' +
    '  await transport.handlePostMessage(req, res);\n' +
    '});\n' +
    '\n' +
    'app.listen(PORT, "0.0.0.0", () => console.log(`MCP on :${PORT}/sse`));\n'
}

// MCP Client, for the Play button: the ticket's browser page. A minimal MCP
// client speaks JSON-RPC over the server's HTTP+SSE transport (connect, rpc,
// handshake), and an agent loop per vendor calls that vendor's API directly,
// running the tools the model asks for until it answers. The server has to
// allow CORS, which the MCP Server block's express app does.
var MCP_CLIENT_CORE_JavaScript =
  'let postUrl = null;\n' +
  'let nextId = 1;\n' +
  'const pending = new Map();\n' +
  '\n' +
  'function connect() {\n' +
  '  return new Promise((resolve, reject) => {\n' +
  '    const es = new EventSource(`${MCP_BASE}/sse`);\n' +
  '\n' +
  '    es.addEventListener("endpoint", e => {\n' +
  '      postUrl = new URL(e.data, MCP_BASE).href;\n' +
  '      resolve();\n' +
  '    });\n' +
  '\n' +
  '    es.addEventListener("message", e => {\n' +
  '      const msg = JSON.parse(e.data);\n' +
  '      const slot = pending.get(msg.id);\n' +
  '      if (!slot) return;\n' +
  '      pending.delete(msg.id);\n' +
  '      msg.error ? slot.reject(new Error(msg.error.message)) : slot.resolve(msg.result);\n' +
  '    });\n' +
  '\n' +
  '    es.onerror = () => reject(new Error("SSE stream failed - server up? CORS enabled?"));\n' +
  '  });\n' +
  '}\n' +
  '\n' +
  'const send = body => fetch(postUrl, {\n' +
  '  method: "POST",\n' +
  '  headers: { "Content-Type": "application/json" },\n' +
  '  body: JSON.stringify({ jsonrpc: "2.0", ...body })\n' +
  '});\n' +
  '\n' +
  'async function rpc(method, params) {\n' +
  '  const id = nextId++;\n' +
  '  const reply = new Promise((resolve, reject) => pending.set(id, { resolve, reject }));\n' +
  '  await send({ id, method, params });\n' +
  '  return reply;                                   // resolved by the SSE listener\n' +
  '}\n' +
  '\n' +
  'async function handshake() {\n' +
  '  await connect();\n' +
  '  await rpc("initialize", {\n' +
  '    protocolVersion: "2024-11-05",\n' +
  '    capabilities: {},\n' +
  '    clientInfo: { name: "html-harness", version: "1.0.0" }\n' +
  '  });\n' +
  '  await send({ method: "notifications/initialized" });\n' +
  '  const { tools } = await rpc("tools/list");\n' +
  '  return tools;\n' +
  '}\n'

// The tool-call text of one MCP tools/call result.
var MCP_RESULT_TEXT_JavaScript = '(result.content ?? []).filter(b => b.type === "text").map(b => b.text).join("")'

var MCP_CLIENT_LOOPS_JavaScript = {
  'Google':
    '// ---- agent loop, Gemini flavour ----\n' +
    'const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;\n' +
    '\n' +
    'async function run(question, mcpTools) {\n' +
    '  // MCP inputSchema -> Gemini function declarations.\n' +
    '  // Zero-arg tools must omit `parameters` entirely; an empty object is rejected.\n' +
    '  const functionDeclarations = mcpTools.map(t => {\n' +
    '    const decl = { name: t.name, description: t.description ?? "" };\n' +
    '    const props = t.inputSchema?.properties;\n' +
    '    if (props && Object.keys(props).length) decl.parameters = t.inputSchema;\n' +
    '    return decl;\n' +
    '  });\n' +
    '\n' +
    '  const contents = [{ role: "user", parts: [{ text: question }] }];\n' +
    '\n' +
    '  for (let turn = 0; turn < 6; turn++) {\n' +
    '    const res = await fetch(ENDPOINT, {\n' +
    '      method: "POST",\n' +
    '      headers: {\n' +
    '        "Content-Type": "application/json",\n' +
    '        "x-goog-api-key": GEMINI_KEY\n' +
    '      },\n' +
    '      body: JSON.stringify({\n' +
    '        systemInstruction: { parts: [{ text: SYSTEM }] },\n' +
    '        contents,\n' +
    '        tools: [{ functionDeclarations }]\n' +
    '      })\n' +
    '    });\n' +
    '\n' +
    '    if (!res.ok) throw new Error(`Gemini ${res.status}: ${await res.text()}`);\n' +
    '\n' +
    '    const parts = (await res.json()).candidates?.[0]?.content?.parts ?? [];\n' +
    '    contents.push({ role: "model", parts });\n' +
    '\n' +
    '    const calls = parts.filter(p => p.functionCall).map(p => p.functionCall);\n' +
    '\n' +
    '    if (!calls.length) {\n' +
    '      return parts.filter(p => p.text).map(p => p.text).join("");\n' +
    '    }\n' +
    '\n' +
    '    // Gemini can emit several calls in one turn; answer them all in one message.\n' +
    '    const replies = [];\n' +
    '    for (const call of calls) {\n' +
    '      const args = call.args ?? {};\n' +
    '      const result = await rpc("tools/call", { name: call.name, arguments: args });\n' +
    '      const text = ' + MCP_RESULT_TEXT_JavaScript + ';\n' +
    '\n' +
    '      console.log(`${call.name}(${JSON.stringify(args)}) -> ${text}`);\n' +
    '      replies.push({ functionResponse: { name: call.name, response: { result: text } } });\n' +
    '    }\n' +
    '    contents.push({ role: "user", parts: replies });\n' +
    '  }\n' +
    '  return "Gave up after six turns without a final answer.";\n' +
    '}\n',
  'Anthropic':
    '// ---- agent loop, Anthropic Messages format ----\n' +
    'const ENDPOINT = "https://api.anthropic.com/v1/messages";\n' +
    '\n' +
    'async function run(question, mcpTools) {\n' +
    '  // MCP inputSchema maps almost directly. Note the snake_case key.\n' +
    '  // An empty properties object is fine here, unlike Gemini.\n' +
    '  const tools = mcpTools.map(t => ({\n' +
    '    name: t.name,\n' +
    '    description: t.description || "",\n' +
    '    input_schema: t.inputSchema || { type: "object", properties: {} }\n' +
    '  }));\n' +
    '\n' +
    '  const messages = [{ role: "user", content: question }];\n' +
    '\n' +
    '  for (let turn = 0; turn < 6; turn++) {\n' +
    '    const res = await fetch(ENDPOINT, {\n' +
    '      method: "POST",\n' +
    '      headers: {\n' +
    '        "content-type": "application/json",\n' +
    '        "x-api-key": ANTHROPIC_KEY,\n' +
    '        "anthropic-version": "2023-06-01",\n' +
    '        "anthropic-dangerous-direct-browser-access": "true"\n' +
    '      },\n' +
    '      body: JSON.stringify({\n' +
    '        model: MODEL,\n' +
    '        max_tokens: 1024,\n' +
    '        system: SYSTEM,\n' +
    '        messages: messages,\n' +
    '        tools: tools\n' +
    '      })\n' +
    '    });\n' +
    '\n' +
    '    if (!res.ok) throw new Error("Anthropic " + res.status + ": " + (await res.text()));\n' +
    '\n' +
    '    const data = await res.json();\n' +
    '    const blocks = data.content || [];\n' +
    '    messages.push({ role: "assistant", content: blocks });\n' +
    '\n' +
    '    if (data.stop_reason !== "tool_use") {\n' +
    '      return blocks.filter(b => b.type === "text").map(b => b.text).join("");\n' +
    '    }\n' +
    '\n' +
    '    // All tool_result blocks for this turn go in a single user message.\n' +
    '    const results = [];\n' +
    '    for (const block of blocks) {\n' +
    '      if (block.type !== "tool_use") continue;\n' +
    '\n' +
    '      const result = await rpc("tools/call", { name: block.name, arguments: block.input || {} });\n' +
    '      const text = ' + MCP_RESULT_TEXT_JavaScript + ';\n' +
    '\n' +
    '      console.log(`${block.name}(${JSON.stringify(block.input || {})}) -> ${text}`);\n' +
    '      results.push({ type: "tool_result", tool_use_id: block.id, content: text });\n' +
    '    }\n' +
    '    messages.push({ role: "user", content: results });\n' +
    '  }\n' +
    '\n' +
    '  return "Gave up after six turns without a final answer.";\n' +
    '}\n',
  'OpenAI':
    '// ---- agent loop ----\n' +
    'async function run(question, mcpTools) {\n' +
    '  const toolSpecs = mcpTools.map(t => ({\n' +
    '    type: "function",\n' +
    '    function: {\n' +
    '      name: t.name,\n' +
    '      description: t.description ?? "",\n' +
    '      parameters: t.inputSchema ?? { type: "object", properties: {} }\n' +
    '    }\n' +
    '  }));\n' +
    '\n' +
    '  const messages = [\n' +
    '    { role: "system", content: SYSTEM },\n' +
    '    { role: "user", content: question }\n' +
    '  ];\n' +
    '\n' +
    '  for (let turn = 0; turn < 6; turn++) {\n' +
    '    const res = await fetch("https://api.openai.com/v1/chat/completions", {\n' +
    '      method: "POST",\n' +
    '      headers: {\n' +
    '        "Content-Type": "application/json",\n' +
    '        Authorization: `Bearer ${OPENAI_KEY}`\n' +
    '      },\n' +
    '      body: JSON.stringify({ model: MODEL, messages, tools: toolSpecs })\n' +
    '    });\n' +
    '\n' +
    '    if (!res.ok) throw new Error(`model API ${res.status}: ${await res.text()}`);\n' +
    '\n' +
    '    const reply = (await res.json()).choices[0].message;\n' +
    '    messages.push(reply);\n' +
    '\n' +
    '    if (!reply.tool_calls?.length) return reply.content;\n' +
    '\n' +
    '    for (const call of reply.tool_calls) {\n' +
    '      const args = JSON.parse(call.function.arguments || "{}");\n' +
    '      const result = await rpc("tools/call", { name: call.function.name, arguments: args });\n' +
    '      const text = ' + MCP_RESULT_TEXT_JavaScript + ';\n' +
    '\n' +
    '      console.log(`${call.function.name}(${JSON.stringify(args)}) -> ${text}`);\n' +
    '      messages.push({ role: "tool", tool_call_id: call.id, content: text });\n' +
    '    }\n' +
    '  }\n' +
    '  return "Gave up after six turns without a final answer.";\n' +
    '}\n'
}

function mcpClientPiecesJavaScript(block) {
  var vendor = block.getFieldValue('VENDOR') || 'OpenAI'
  var model = block.getFieldValue('MODEL') || ''
  if (vendor === 'Google') model = model.replace(/^models\//, '')

  // The client adds "/sse" itself, so a url ending in /sse (the form the
  // JavaScript tab takes) is cut back to the server's base address.
  var url = Blockly.JavaScript.valueToCode(block, 'URL', Blockly.JavaScript.ORDER_ATOMIC) || '"<URL_input>"'
  url = url.replace(/\/sse\/?(['"])$/, '$1')
  var apiKey = Blockly.JavaScript.valueToCode(block, 'API_KEY', Blockly.JavaScript.ORDER_ATOMIC) || '"<APIKEY_input>"'
  var sysprompt = Blockly.JavaScript.valueToCode(block, 'SYS_PROMPT', Blockly.JavaScript.ORDER_ATOMIC) || '"<SYSTEM_INSTRUCTIONS>"'
  var message = Blockly.JavaScript.valueToCode(block, 'MESSAGE', Blockly.JavaScript.ORDER_ATOMIC) || '"<MESSAGE>"'

  var keyName = vendor === 'Google' ? 'GEMINI_KEY' : vendor === 'Anthropic' ? 'ANTHROPIC_KEY' : 'OPENAI_KEY'

  var steps =
    '// ---- config ----\n' +
    'const ' + keyName + ' = ' + apiKey + ';\n' +
    'const MODEL = "' + model + '";\n' +
    'const MCP_BASE = ' + url + ';\n' +
    'const SYSTEM = ' + sysprompt + ';\n' +
    'const QUESTION = ' + message + ';\n' +
    '\n' +
    '// ---- minimal MCP client (JSON-RPC over the HTTP+SSE transport) ----\n' +
    MCP_CLIENT_CORE_JavaScript +
    '\n' +
    (MCP_CLIENT_LOOPS_JavaScript[vendor] || MCP_CLIENT_LOOPS_JavaScript['OpenAI'])

  // Standalone, the ticket's ending: alert the answer, or the error. Plugged
  // into print or Log, the same code runs in place inside one expression and
  // its value is the answer, or the error text.
  var standalone =
    steps +
    '\n' +
    '// ---- go ----\n' +
    'try {\n' +
    '  alert(await run(QUESTION, await handshake()));\n' +
    '} catch (err) {\n' +
    '  alert(err.message);\n' +
    '}'
  var inline =
    '(await (async () => {\n' +
    Blockly.JavaScript.prefixLines(
      steps + '\n' +
      'try {\n' +
      '  return await run(QUESTION, await handshake());\n' +
      '} catch (err) {\n' +
      '  return err.message;\n' +
      '}\n', '  ') +
    '})())'

  return { inline: inline, standalone: standalone }
}

Blockly.JavaScript['mcp_client'] = function(block) {
  var pieces = mcpClientPiecesJavaScript(block)
  if (block.getParent()) return [pieces.inline, Blockly.JavaScript.ORDER_MEMBER]
  return [pieces.standalone, Blockly.JavaScript.ORDER_ATOMIC]
}

// ===== RAG/LLM output: tab assembly =====
// The blocks below emit plain Node code (code.js skips the HTML shell for them),
// so the tab's output has to read exactly like the file you would run.
var RAG_BLOCK_TYPES_JavaScript = ['content_model', 'content_message', 'embedding_model', 'documents',
  'docs_embeddings', 'docs_chunks', 'vector_store', 'similarity_search', 'store_documents',
  'agent', 'agent_memory', 'mcp_server', 'mcp_client']

function ragHasBlockJavaScript(block, type) {
  return RAG_BLOCK_TYPES_JavaScript.indexOf(type) !== -1
}

// Blockly joins the hoisted definitions to the code with three newlines, and
// emits that separator even when there are no definitions - which leaves three
// blank lines at the top of the tab and a double gap before the last statement.
// One blank line between the two, and none at the top.
var ragDefaultFinishJavaScript = Blockly.JavaScript.finish
Blockly.JavaScript.finish = function(code) {
  var defs = Blockly.utils.object.values(this.definitions_)
  var out = ragDefaultFinishJavaScript.call(this, code)

  // Strip Blockly's separator off the front so the body can be rejoined.
  var prefix = defs.join('\n\n')
  var body = (prefix && out.indexOf(prefix + '\n\n\n') === 0)
    ? out.slice(prefix.length + 3)
    : out.replace(/^\n+/, '')
  if (!defs.length) return body

  // Each hoisted section already ends with its own newline, so joining them
  // with a blank line leaves two. Trim first, then separate by one blank line.
  var tidy = []
  for (var i = 0; i < defs.length; i++) tidy.push(String(defs[i]).replace(/\n+$/, ''))
  return tidy.join('\n\n') + '\n\n' + body
}

// window.alert does not exist in Node. A print block holding one of these
// blocks logs instead, which is what the tickets show.
var ragDefaultPrintJavaScript = Blockly.JavaScript['text_print']
Blockly.JavaScript['text_print'] = function(block) {
  var child = block.getInputTargetBlock('TEXT')
  if (child && ragHasBlockJavaScript(block, child.type)) {
    return 'console.log(' + (Blockly.JavaScript.valueToCode(block, 'TEXT', Blockly.JavaScript.ORDER_NONE) || "''") + ');\n'
  }
  return ragDefaultPrintJavaScript.call(this, block)
}
