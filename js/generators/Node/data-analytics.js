function hasAsyncVariable(block){
  var listaDeVariaveisNoBloco = []
  for(var item of block.childBlocks_){
    if(item.type === "variables_get"){
      listaDeVariaveisNoBloco.push(Blockly.Node.nameDB_.getName(item.getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME))
    }
  }
  var variable_code_list = []
  var myblocks = Blockly.mainWorkspace.getAllBlocks()
  for( var i=0; i < myblocks.length; i++){
    if(myblocks[i].type == 'variables_set'){
      var aux = Blockly.Node.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
      if(listaDeVariaveisNoBloco.includes(aux)){
        variable_code_list.push(Blockly.Node.valueToCode(myblocks[i], 'VALUE', Blockly.Node.ORDER_MEMBER))
      }
    }
  }
  for(var item of variable_code_list){
    if(item.includes('read')){
      return true
    }
  }
  return false
}

Blockly.Node['read'] = function(block) {
  const url = Blockly.Node.valueToCode(block, 'read', Blockly.Node.ORDER_MEMBER) || '';
  var code = `await dfd.readCSV(${url})`
  return [code, Blockly.Node.ORDER_FUNCTION_CALL]
}

Blockly.Node['dataframe_dic'] = function(block){

  var valueList = new Array(block.itemCount_);
  for (var i = 0; i < block.itemCount_; i++) {
    valueList[i] = Blockly.Node.valueToCode(block, 'ADD' + i,
    Blockly.Node.ORDER_NONE) || '';
  };
  
  let keyList = [];
  for(var i = 0; i < this.inputList.length; i++){
    keyList.push(this.inputList[i].fieldRow[1].value_);
  }

  let map = new Map();
  for(var i = 0; i < keyList.length; i++){
    try {
      valueList[i] = valueList[i].replace(/'/g, '"')
      map.set(keyList[i], JSON.parse(valueList[i]))  
    } catch (error) {
      map.set(keyList[i], valueList[i])
    }
  }

  let dictionary = {}
  for (value of map) {
    dictionary[value[0]] = value[1]
  }

  
  
  for(var item of block.workspace.getAllBlocks(true)){
    if(item.type == 'read' || item.type == 'load'){
      dfdImport = ''
    }
  }

  var code = 'new dfd.DataFrame(' + JSON.stringify(dictionary) + ')';
  return [code, Blockly.Node.ORDER_FUNCTION_CALL];
}

Blockly.Node['select'] = function(block) {
  var dataFrame = Blockly.Node.valueToCode(block, 'select', Blockly.Node.ORDER_MEMBER) || ''

  var fields = new Array(block.itemCount_);
  for (var i = 0; i < block.itemCount_; i++) {
    fields[i] = Blockly.Node.valueToCode(block, 'ADD' + i,
    Blockly.Node.ORDER_NONE) || '';
  };

  let parentType = block.getParent() ?block.getParent().type : ''

  if(block.getParent() && block.getParent().type == 'variables_set'){
    let setName = Blockly.Node.nameDB_.getName(block.getParent().getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_get'){
        let getName = Blockly.Node.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(setName == getName){
          parentType = myblocks[i].getParent().type
          
        }
      }
    }
  }
  
  let code = `${dataFrame}.loc({columns: [${fields}]}).$data`
  
  let column_list = ["filter", "headTail", "tableViewGraph", "groupby", "barGraph", "lineGraph", "factorize", "dummies"]
  if(column_list.includes(parentType)){
    code = `${dataFrame}.loc({columns: [${fields}]})`
  }
  return [code, Blockly.Node.ORDER_FUNCTION_CALL]
}

Blockly.Node['load'] = function(block) {
  var loadFunction = Blockly.Node.provideFunction_(
  'loadFile',
  [
    'function ' + Blockly.Node.FUNCTION_NAME_PLACEHOLDER_ + '(){',
    `
  return new Promise((resolve, reject) => {
    const fileInput = document.getElementById('input-file');
    fileInput.addEventListener('change', async () => {
      try {
        const file = fileInput.files[0];
        const df = await dfd.readCSV(file);
        resolve(df);
      } catch (error) {
        reject(error);
      }
    });
  });
}
    `
  ]);

  var code = 'await ' + loadFunction + '()';

  return [code, Blockly.Node.ORDER_FUNCTION_CALL];

}

Blockly.Node['headTail'] = function(block) {
  let df = Blockly.Node.valueToCode(block, 'dataframe', Blockly.Node.ORDER_MEMBER) || ''
  let n = Blockly.Node.valueToCode(block, 'n', Blockly.Node.ORDER_MEMBER) || 1
  let field = block.getFieldValue('FIELDNAME') || ''

  let code = ''
  if(field == 'head'){
    code = df + '.head(' + n + ')'
  }
  else{
    code = df + '.tail(' + n + ')'
  }

  return [code, Blockly.Node.ORDER_FUNCTION_CALL];
}

Blockly.Node['groupby'] = function(block) {
  let dataframe = Blockly.Node.valueToCode(block, 'dataframe', Blockly.Node.ORDER_MEMBER) || ''
  let by = Blockly.Node.valueToCode(block, 'by', Blockly.Node.ORDER_MEMBER) || ''

  var code = dataframe + '.groupby([' + by + '])'
  return [code, Blockly.Node.ORDER_FUNCTION_CALL];
}

Blockly.Node['aggFunc'] = function(block) {
  let dataframe = Blockly.Node.valueToCode(block, 'dataframe', Blockly.Node.ORDER_MEMBER) || ''
  let on = Blockly.Node.valueToCode(block, 'on', Blockly.Node.ORDER_MEMBER) || ''
  let field = block.getFieldValue('FIELDNAME') || ''
  
  let columnType = ''
  let columnComplement = ''
  const seriesBlocks = ['select', 'groupby']
  seriesBlocks.some(value => {
    if(dataframe.includes(value)){
      columnType = '.col('
      columnComplement = ')'
    }
  })

  let code = dataframe + columnType + '['+on+']' + columnComplement + '.'+field+'()'
  return [code, Blockly.Node.ORDER_FUNCTION_CALL];
}

Blockly.Node['filter'] = function(block){
  var dataframe = Blockly.Node.valueToCode(block, 'dataframe', Blockly.Node.ORDER_MEMBER)
  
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
  while(Blockly.Node.valueToCode(block, 'ADD'+index, Blockly.Node.ORDER_MEMBER) != ''){
    input_values.push(Blockly.Node.valueToCode(block, 'ADD'+index, Blockly.Node.ORDER_MEMBER));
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
      return `${dataframe}["${field_values[counter]}"]`;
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

  let code = dataframe + '.query('+ querys +')'
  return [code, Blockly.Node.ORDER_FUNCTION_CALL];
}

Blockly.Node['train_test_split'] = function(block) {
  const test_size = Blockly.Node.valueToCode(block, 'teste_size', Blockly.Node.ORDER_MEMBER) || '0.2';
  const dataframe = Blockly.Node.valueToCode(block, 'dataframe', Blockly.Node.ORDER_MEMBER) || '[]';
  const label = Blockly.Node.valueToCode(block, 'label', Blockly.Node.ORDER_MEMBER) || '[]';
  const features = Blockly.Node.valueToCode(block, 'features', Blockly.Node.ORDER_MEMBER) || '[]';

  var trainTestSplit = Blockly.Node.provideFunction_(
    'train_test_split',
    [
      'function ' + Blockly.Node.FUNCTION_NAME_PLACEHOLDER_ + '(df, features, label, size){',
      `  const [y_train, y_test] = trainTestSplit(df[label].$data, size, 1)`,
      `  const [x_train, x_test] = trainTestSplit(df.loc({columns: features}).$data, size, 1)`,
      `  return [x_train, x_test, y_train, y_test]`,
      '}'
    ]);

  var code = trainTestSplit + '(' + dataframe + ',' + features + ', ' + label + ', ' + test_size + ')'
  return [code, Blockly.Node.ORDER_FUNCTION_CALL]
}

Blockly.Node['selector_train_test_split'] = function(block) {
  let df = Blockly.Node.valueToCode(block, 'train_test', Blockly.Node.ORDER_MEMBER) || '[]'
  let field = block.getFieldValue('FIELDNAME') || ''
  
  let code = ''
  switch (field) {
    case "x_test":
      code = df + '[0]'
      break;
    case "x_train":
      code = df + '[1]'
      break;
    case "y_test":
      code = df + '[2]'
      break;
    case "y_train":
      code = df + '[3]'
      break;
  default:
    break;
  }

  return [code, Blockly.Node.ORDER_FUNCTION_CALL]
}

Blockly.Node['async'] = function(block) {
  var branch = Blockly.Node.statementToCode(block, 'DO')
  
  var code = '(async function() {\n' +
   branch +  '})()';
   
  return code
}


Blockly.Node['dataframe_info'] = function(block) {
  return ''
}

Blockly.Node['concat_dataframe'] = function(block) {
  let dataframeList = new Array(block.itemCount_);
  for (var i = 0; i < block.itemCount_; i++) {
    dataframeList[i] = Blockly.Node.valueToCode(block, 'ADD' + i,
    Blockly.Node.ORDER_NONE) || 'null';
  };

  let code = 'dfd.concat({ dfList: [' + dataframeList + '], axis: 1})'
  return [code, Blockly.Node.ORDER_FUNCTION_CALL]
}

Blockly.Node['factorize'] = function(block) {
  let columns = Blockly.Node.valueToCode(block, 'columns', Blockly.Node.ORDER_NONE) || 'null'

  let factorizeFunction = Blockly.Node.provideFunction_(
    'factorize',
    [ 
      'function ' + Blockly.Node.FUNCTION_NAME_PLACEHOLDER_ + '(column){',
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
  return [code, Blockly.Node.ORDER_FUNCTION_CALL]
}

Blockly.Node['dummies'] = function(block) {
  let columns = Blockly.Node.valueToCode(block, 'column', Blockly.Node.ORDER_NONE) || 'null'

  let dummyFunction = Blockly.Node.provideFunction_(
    'getDummies',
    [ 
      'function ' + Blockly.Node.FUNCTION_NAME_PLACEHOLDER_ + '(column){',
      '  let columnName = column.$columns[0]',
      '  return dfd.getDummies(column, { prefix: columnName })',
      '}'
    ]);
    
  let code = dummyFunction + '(' + columns + ')'
  return [code, Blockly.Node.ORDER_FUNCTION_CALL]
}

// ===== RAG: LLM Models =====
// If the block is plugged into another block (e.g. a variable assignment), send
// the imports/setup to the top of the file and return just the handle, so the
// parent gets a clean expression (llm = new ChatOpenAI(...)). Standalone, return
// the full code so the block prints its whole snippet on its own.
function ragEmitNode(block, pieces, defKey) {
  if (block.getParent()) {
    Blockly.Node.definitions_[defKey] = pieces.defs
    return [pieces.handle, Blockly.Node.ORDER_FUNCTION_CALL]
  }
  return [pieces.standalone, Blockly.Node.ORDER_ATOMIC]
}

// Initialization block: defines the config constants and builds the chat model.
// Mirrors the Python generator, using langchain.js packages
// (@langchain/openai | @langchain/anthropic | @langchain/google-genai).
Blockly.Node['content_model'] = function(block) {
  let vendor = block.getFieldValue('VENDOR') || 'OpenAI'
  let model = block.getFieldValue('MODEL') || ''

  // Use connected values when present, otherwise sensible defaults.
  let apiKey = Blockly.Node.valueToCode(block, 'API_KEY', Blockly.Node.ORDER_ATOMIC) || '"your-api-key-here"'
  let sys = Blockly.Node.valueToCode(block, 'SYS_INSTRUCTIONS', Blockly.Node.ORDER_ATOMIC) || '"You are a helpful assistant."'
  let temperature = Blockly.Node.valueToCode(block, 'TEMPERATURE', Blockly.Node.ORDER_ATOMIC) || '0.7'
  let maxTokens = Blockly.Node.valueToCode(block, 'MAX_TOKENS', Blockly.Node.ORDER_ATOMIC) || '2048'

  // Google model ids carry a "models/" prefix in the dropdown; langchain wants
  // it without, so strip it here.
  if (vendor === 'Google') {
    model = model.replace(/^models\//, '')
  }

  // History entries use langchain message objects (HumanMessage / AIMessage) for
  // every vendor. If a "create list with" block is plugged in, wrap each item,
  // alternating Human/AI. Otherwise use the connected expression as-is.
  let history = ''
  let historyBlock = block.getInputTargetBlock('HISTORY')
  if (historyBlock && historyBlock.type === 'lists_create_with' && historyBlock.itemCount_ > 0) {
    let entries = []
    for (let i = 0; i < historyBlock.itemCount_; i++) {
      let itemCode = Blockly.Node.valueToCode(historyBlock, 'ADD' + i, Blockly.Node.ORDER_NONE) || "''"
      let cls = (i % 2 === 0) ? 'HumanMessage' : 'AIMessage'
      entries.push('  new ' + cls + '(' + itemCode + '),')
    }
    history = '[\n' + entries.join('\n') + '\n]'
  } else {
    history = Blockly.Node.valueToCode(block, 'HISTORY', Blockly.Node.ORDER_ATOMIC) || ''
  }

  // Default history (used when nothing is plugged in). Content is illustrative —
  // real entries come from the history input.
  let historyDefault =
    '[\n' +
    '  // Example format:\n' +
    '  // new HumanMessage("..."),\n' +
    '  // new AIMessage("..."),\n' +
    ']'

  let npm = ''
  let imports = ''
  let chatClass = ''
  let maxTokensArg = 'maxTokens'
  // Note next to apiKey for the vendors whose SDK also reads an env var.
  let envNote = ''

  if (vendor === 'Anthropic') {
    npm = '//npm install @langchain/anthropic @langchain/core'
    imports = 'import { ChatAnthropic } from "@langchain/anthropic";'
    chatClass = 'ChatAnthropic'
    envNote = '        // also accepts the ANTHROPIC_API_KEY env var'
  } else if (vendor === 'Google') {
    npm = '//npm install @langchain/google-genai @langchain/core'
    imports = 'import { ChatGoogleGenerativeAI } from "@langchain/google-genai";'
    chatClass = 'ChatGoogleGenerativeAI'
    maxTokensArg = 'maxOutputTokens'
  } else {
    npm = '//npm install @langchain/openai @langchain/core'
    imports = 'import { ChatOpenAI } from "@langchain/openai";'
    chatClass = 'ChatOpenAI'
    envNote = '        // also accepts the OPENAI_API_KEY env var'
  }

  let defs =
    npm + '\n' +
    imports + '\n' +
    'import { HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";\n\n' +
    'const API_KEY = ' + apiKey + ';\n' +
    'const MODEL = "' + model + '";\n' +
    'const SYSTEM_INSTRUCTION = ' + sys + ';\n' +
    'const TEMPERATURE = ' + temperature + ';\n' +
    'const MAX_TOKENS = ' + maxTokens + ';\n\n' +
    'const chatHistory = ' + (history || historyDefault) + ';\n'

  let construction =
    'new ' + chatClass + '({\n' +
    '  model: MODEL,\n' +
    '  apiKey: API_KEY,' + envNote + '\n' +
    // Claude's API stopped accepting temperature (API version 2026-10-21), so
    // the block's value is kept as a const but not sent for Anthropic.
    (vendor === 'Anthropic' ? '  // no temperature: Claude\'s API stopped accepting it in API version 2026-10-21\n' : '  temperature: TEMPERATURE,\n') +
    '  ' + maxTokensArg + ': MAX_TOKENS,\n' +
    '})'

  // Standalone: the whole snippet (the generator appends the trailing ";").
  // Plugged in: imports + config consts go to the top and the constructor is the
  // handle, so e.g. "llm = new ChatAnthropic({...});".
  return ragEmitNode(block, { defs: defs, handle: construction, standalone: defs + '\n' + construction }, 'rag_llm_setup')
}

// Message block: an expression that invokes the langchain model plugged into
// "model" with the system prompt + chatHistory + the new user prompt. The model
// handle and shared config consts come from the Content Model block's setup.
// Plug into a print block to print the result.
Blockly.Node['content_message'] = function(block) {
  let handle = Blockly.Node.valueToCode(block, 'MODEL', Blockly.Node.ORDER_MEMBER) || 'llm'
  let prompt = Blockly.Node.valueToCode(block, 'PROMPT', Blockly.Node.ORDER_NONE) || '"<MESSAGE>"'

  // .text, not .content: Anthropic returns content as an array of blocks
  // (including thinking blocks), so .content prints objects instead of the
  // reply. .text is the plain string on all three vendors. invoke() is async.
  let code = '(await ' + handle + '.invoke([new SystemMessage(SYSTEM_INSTRUCTION), ...chatHistory, new HumanMessage(' + prompt + ')])).text'

  return [code, Blockly.Node.ORDER_MEMBER]
}

// ===== RAG: LLM Models — Embedding model =====
// Per-vendor pieces for an embedding model, mirroring the Python generator:
//   defs       - setup that defines the handle (install note, import, key const)
//   handle     - the embeddings object to call (the construction)
//   standalone - the exact code a standalone block prints
// Each vendor names its key const and model argument the way its SDK docs do.
function embeddingPiecesNode(block) {
  let vendor = block.getFieldValue('VENDOR') || 'Google'
  let model = block.getFieldValue('MODEL') || ''
  let apiKey = Blockly.Node.valueToCode(block, 'API_KEY', Blockly.Node.ORDER_ATOMIC) || '"your-api-key-here"'

  if (vendor === 'OpenAI') {
    let defs =
      '//npm install @langchain/openai @langchain/core\n' +
      'import { OpenAIEmbeddings } from "@langchain/openai";\n\n' +
      'const KEY = ' + apiKey + ';\n'
    let handle =
      'new OpenAIEmbeddings({\n' +
      '  apiKey: KEY,\n' +
      '  model: "' + model + '",\n' +
      '})'
    return { defs: defs, handle: handle, standalone: defs + '\n' + handle }
  } else if (vendor === 'Anthropic') {
    // Anthropic has no embedding model of its own; VoyageAI is the one its
    // docs point to, same as the Python generator does.
    let defs =
      '//npm install @langchain/community @langchain/core\n' +
      'import { VoyageEmbeddings } from "@langchain/community/embeddings/voyage";\n\n' +
      'const VOYAGE_API_KEY = ' + apiKey + ';\n'
    let handle =
      'new VoyageEmbeddings({\n' +
      '  apiKey: VOYAGE_API_KEY,\n' +
      '  modelName: "' + model + '",\n' +
      '})'
    return { defs: defs, handle: handle, standalone: defs + '\n' + handle }
  } else {
    // Google embedding ids keep their "models/" prefix — that is the form
    // GoogleGenerativeAIEmbeddings expects (and what the Python generator emits).
    let defs =
      '//npm install @langchain/google-genai @langchain/core\n' +
      'import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";\n\n' +
      // Not API_KEY: the Content Model block declares that name too, and both
      // are hoisted into the same file whenever a Google RAG flow uses both.
      'const EMBEDDING_API_KEY = ' + apiKey + ';\n'
    let handle =
      'new GoogleGenerativeAIEmbeddings({\n' +
      '  apiKey: EMBEDDING_API_KEY,\n' +
      '  model: "' + model + '",\n' +
      '})'
    return { defs: defs, handle: handle, standalone: defs + '\n' + handle }
  }
}

Blockly.Node['embedding_model'] = function(block) {
  return ragEmitNode(block, embeddingPiecesNode(block), 'rag_embedding_setup')
}

// ===== RAG: Docs, Embeds and Chunks =====
// Documents block: read PDF file(s) and hand on their text.
// One file plugged in yields a single parse; a "create list with" block yields
// the loop form, collecting each file's text into an array.
// True when the PDF Files input holds a list block, so callers know this block
// produces an array of texts rather than a single string.
function documentsIsListNode(block) {
  let child = block && block.getInputTargetBlock('PDF_FILE')
  return !!(child && child.type === 'lists_create_with' && child.itemCount_ > 0)
}

function documentsPiecesNode(block) {
  let imports =
    '//npm install pdf-parse\n' +
    'import fs from "fs";\n' +
    'import { PDFParse } from "pdf-parse";\n'

  if (documentsIsListNode(block)) {
    // List form: build the file array from the list block's items, then parse
    // each one in turn. "texts" is the resulting array of page text.
    let listBlock = block.getInputTargetBlock('PDF_FILE')
    let items = []
    for (let i = 0; i < listBlock.itemCount_; i++) {
      items.push(Blockly.Node.valueToCode(listBlock, 'ADD' + i, Blockly.Node.ORDER_NONE) || '""')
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

  // Single file form.
  let pdf = Blockly.Node.valueToCode(block, 'PDF_FILE', Blockly.Node.ORDER_NONE) || '"<PDF-FILE_input>"'
  let defs =
    imports + '\n' +
    'const parser = new PDFParse({ data: fs.readFileSync(' + pdf + ') });\n' +
    'const result = await parser.getText();\n' +
    'await parser.destroy();'
  return { defs: defs, handle: 'result.text', standalone: defs + '\n' + 'result.text' }
}

Blockly.Node['documents'] = function(block) {
  return ragEmitNode(block, documentsPiecesNode(block), 'rag_documents_setup')
}

// Chunks block: split the connected documents with a size and overlap.
// createDocuments takes an array, so a single document's text is wrapped in
// one; the Documents block's list form already yields an array and is passed
// through as-is.
function chunksPiecesNode(block) {
  let docsChild = block.getInputTargetBlock('DOCS')
  let docs = Blockly.Node.valueToCode(block, 'DOCS', Blockly.Node.ORDER_NONE) || '<DOC>'
  let docsArg = (docsChild && docsChild.type === 'documents' && documentsIsListNode(docsChild))
    ? docs
    : '[' + docs + ']'

  // Defaults when not informed: chunk size 1000, overlap 50 (same as Python).
  let chunkSize = Blockly.Node.valueToCode(block, 'CHUNK_SIZE', Blockly.Node.ORDER_ATOMIC) || '1000'
  let overlap = Blockly.Node.valueToCode(block, 'OVERLAP', Blockly.Node.ORDER_ATOMIC) || '50'

  let defs =
    '//npm install @langchain/textsplitters @langchain/core\n' +
    'import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";\n' +
    'const splitter = new RecursiveCharacterTextSplitter({\n' +
    '  chunkSize: ' + chunkSize + ',\n' +
    '  chunkOverlap: ' + overlap + ',\n' +
    '});'

  let handle = 'await splitter.createDocuments(' + docsArg + ')'
  return { defs: defs, handle: handle, standalone: defs + '\n\n' + handle }
}

Blockly.Node['docs_chunks'] = function(block) {
  return ragEmitNode(block, chunksPiecesNode(block), 'rag_chunks_setup')
}

// Embeddings block: embed one piece of text with the connected embedding model.
// The JS SDK's single-string call is embedQuery (the Python tab's
// embed_documents is the array form); the block takes one Text input, so
// embedQuery is the match. "emb" stands in when nothing is connected.
// The call is async, hence the await.
Blockly.Node['docs_embeddings'] = function(block) {
  let embModel = Blockly.Node.valueToCode(block, 'EMBED_MODEL', Blockly.Node.ORDER_MEMBER) || 'emb'
  let text = Blockly.Node.valueToCode(block, 'TEXT', Blockly.Node.ORDER_NONE) || '"<TEXT>"'

  let code = 'await ' + embModel + '.embedQuery(' + text + ')'
  return [code, Blockly.Node.ORDER_AWAIT]
}


// Follow a value input to the block that really produces it: a variable getter
// resolves to whatever was assigned to that variable, which is how the blocks
// are usually wired (set vecDB to Vector Store, then plug vecDB in).
function ragSourceBlockNode(block, inputName) {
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
// Vector Store: build a Chroma store from an embedding model + persist dir.
// The JS Chroma client talks to a running Chroma server rather than opening a
// local directory, so the persist dir goes to the server command (emitted as a
// comment) and the constructor gets the server url. Collection name and url are
// fixed values, not block inputs.
function vectorStorePiecesNode(block) {
  // An Embedding Model plugged in becomes a named "emb" const above the store,
  // so the constructor reads the way the SDK docs write it.
  let embModel = 'emb'
  let child = block.getInputTargetBlock('EMBED_MODEL')
  if (child && child.type === 'embedding_model') {
    let p = embeddingPiecesNode(child)
    Blockly.Node.definitions_['rag_vs_embed_setup'] = p.defs + '\nconst emb = ' + p.handle + ';'
  } else {
    embModel = Blockly.Node.valueToCode(block, 'EMBED_MODEL', Blockly.Node.ORDER_NONE) || 'emb'
  }

  let persist = Blockly.Node.valueToCode(block, 'PERSIST_DIR', Blockly.Node.ORDER_ATOMIC) || '"./chroma_db"'
  // The server command is a shell line, so strip the JS string quotes.
  let persistPath = persist.replace(/^['"]|['"]$/g, '')

  // The store needs the connected embedding model's package too, so name it on
  // the same install line (Voyage already ships inside @langchain/community).
  let embPkg = ''
  let embSource = ragSourceBlockNode(block, 'EMBED_MODEL')
  if (embSource && embSource.type === 'embedding_model') {
    let embVendor = embSource.getFieldValue('VENDOR') || 'Google'
    if (embVendor === 'OpenAI') embPkg = '@langchain/openai '
    else if (embVendor === 'Google') embPkg = '@langchain/google-genai '
  }

  let defs =
    '//npm install ' + embPkg + '@langchain/community chromadb @langchain/core\n' +
    '//pip install chromadb\n' +
    '//chroma run --path ' + persistPath + '\n' +
    'import { Chroma } from "@langchain/community/vectorstores/chroma";'

  let handle =
    'new Chroma(' + embModel + ', {\n' +
    '  collectionName: "my-collection",\n' +
    '})'

  return { defs: defs, handle: handle, standalone: defs + '\n\n' + handle }
}

Blockly.Node['vector_store'] = function(block) {
  return ragEmitNode(block, vectorStorePiecesNode(block), 'rag_vector_store_setup')
}

// Similarity Search: search the connected vector store and collect the page
// content of each hit. similaritySearchWithScore returns [doc, score] pairs,
// so the loop destructures them and keeps the text.
function similaritySearchPiecesNode(block) {
  let vs = ragNamedNode(block, 'VECTOR_STORE', 'vectorStore', 'rag_ss_vs_setup')
  let text = Blockly.Node.valueToCode(block, 'TEXT', Blockly.Node.ORDER_NONE) || '"<TEXT_input>"'
  let k = Blockly.Node.valueToCode(block, 'K', Blockly.Node.ORDER_NONE) || '4'

  let defs =
    'const results = await ' + vs + '.similaritySearchWithScore(' + text + ', ' + k + ');\n' +
    'const docs = [];\n' +
    'for (const [doc, score] of results) { docs.push(doc.pageContent); }'

  // Plugged into something, the search has to stay where the block sits: the
  // store it queries is usually assigned by a statement further down, so
  // hoisting this would run the query before that assignment. map() expresses
  // the same loop as one expression.
  let inline = '(await ' + vs + '.similaritySearchWithScore(' + text + ', ' + k + ')).map(([doc, score]) => doc.pageContent)'

  return { defs: defs, handle: 'docs', standalone: defs + '\n' + 'docs', inline: inline }
}

Blockly.Node['similarity_search'] = function(block) {
  let pieces = similaritySearchPiecesNode(block)
  // Standalone the block prints the ticket's four-line form; plugged in it has
  // to be an expression that runs in place rather than hoisted setup.
  if (block.getParent()) return [pieces.inline, Blockly.Node.ORDER_FUNCTION_CALL]
  return [pieces.standalone, Blockly.Node.ORDER_ATOMIC]
}

// Resolve an input that holds another RAG block into a named const, so the
// generated code reads the way the SDK docs write it (vectorStore.add...,
// splitter output as "chunks") instead of inlining a whole constructor.
// The block's own setup is hoisted; anything else connected is used as-is.
function ragNamedNode(block, inputName, name, defKey) {
  let child = block.getInputTargetBlock(inputName)
  let pieces = null
  if (child && child.type === 'vector_store') {
    pieces = vectorStorePiecesNode(child)
  } else if (child && child.type === 'docs_chunks') {
    pieces = chunksPiecesNode(child)
  } else if (child && child.type === 'documents') {
    pieces = documentsPiecesNode(child)
  }
  if (pieces) {
    Blockly.Node.definitions_[defKey] = pieces.defs + '\nconst ' + name + ' = ' + pieces.handle + ';'
    return name
  }
  return Blockly.Node.valueToCode(block, inputName, Blockly.Node.ORDER_MEMBER) || name
}

// Store Docs: add the connected docs/chunks to the connected vector store.
// Statement block (no output), so this returns a line rather than a tuple.
Blockly.Node['store_documents'] = function(block) {
  let vs = ragNamedNode(block, 'VECTOR_STORE', 'vectorStore', 'rag_sd_vs_setup')
  let docs = ragNamedNode(block, 'DOCS', 'chunks', 'rag_sd_docs_setup')

  return 'await ' + vs + '.addDocuments(' + docs + ');\n'
}

// ===== LLMs: Agents =====
// Reuse the built-in Functions blocks as tools, the same way the Python
// generator does: the name, arguments, body and the comment balloon (which
// becomes the tool description) are read off the function-definition block.
function agentFuncMetaNode(block) {
  var name = Blockly.Node.nameDB_.getName(block.getFieldValue('NAME'), Blockly.PROCEDURE_CATEGORY_NAME)
  var branch = Blockly.Node.statementToCode(block, 'STACK')
  var returnValue = Blockly.Node.valueToCode(block, 'RETURN', Blockly.Node.ORDER_NONE) || ''
  var args = []
  var vars = block.getVars()
  for (var i = 0; i < vars.length; i++) {
    args[i] = Blockly.Node.nameDB_.getName(vars[i], Blockly.VARIABLE_CATEGORY_NAME)
  }
  var desc = ((block.getCommentText && block.getCommentText()) || '').replace(/[\r\n]+/g, ' ').replace(/"/g, '\\"')
  return { name: name, args: args, branch: branch, returnValue: returnValue, desc: desc }
}

// One function block as a langchain tool(). A function that only returns a
// value becomes a concise arrow; anything with statements keeps a block body.
// No-arg tools take the empty schema the ticket shows; a function with
// arguments gets one string field each, so the model can actually pass them.
function agentToolDefNode(block) {
  var m = agentFuncMetaNode(block)

  var body
  if (!m.branch && m.returnValue) {
    body = '(' + m.args.join(', ') + ') => ' + m.returnValue
  } else {
    var inner = m.branch + (m.returnValue ? Blockly.Node.INDENT + 'return ' + m.returnValue + ';\n' : '')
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
function agentToolBlocksNode(agentBlock) {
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
    var name = Blockly.Node.nameDB_.getName(b.getFieldValue('NAME'), Blockly.PROCEDURE_CATEGORY_NAME)
    var def = agentFindProcedureDefNode(agentBlock.workspace, name)
    if (def) defs.push(def)
  }
  return defs
}

function agentFindProcedureDefNode(workspace, generatedName) {
  if (!workspace) return null
  var blocks = workspace.getAllBlocks(false)
  for (var i = 0; i < blocks.length; i++) {
    var b = blocks[i]
    if (b.type !== 'procedures_defreturn' && b.type !== 'procedures_defnoreturn') continue
    if (Blockly.Node.nameDB_.getName(b.getFieldValue('NAME'), Blockly.PROCEDURE_CATEGORY_NAME) === generatedName) return b
  }
  return null
}

// A function used as an Agent tool is emitted as a tool(...) definition, so the
// generator's normal "function name() {}" output is skipped for it - otherwise
// the body would appear twice. Functions not used by an Agent are untouched.
function functionUsedByAgentNode(funcBlock) {
  var workspace = funcBlock.workspace
  if (!workspace) return false
  var name = Blockly.Node.nameDB_.getName(funcBlock.getFieldValue('NAME'), Blockly.PROCEDURE_CATEGORY_NAME)
  var blocks = workspace.getAllBlocks(false)
  for (var i = 0; i < blocks.length; i++) {
    if (blocks[i].type !== 'agent' && blocks[i].type !== 'mcp_server') continue
    var defs = agentToolBlocksNode(blocks[i])
    for (var j = 0; j < defs.length; j++) {
      if (Blockly.Node.nameDB_.getName(defs[j].getFieldValue('NAME'), Blockly.PROCEDURE_CATEGORY_NAME) === name) return true
    }
  }
  return false
}

var agentDefaultProcDefNode = Blockly.Node['procedures_defreturn']
Blockly.Node['procedures_defreturn'] = function(block) {
  if (functionUsedByAgentNode(block)) return null
  return agentDefaultProcDefNode.call(this, block)
}
Blockly.Node['procedures_defnoreturn'] = Blockly.Node['procedures_defreturn']

// Agent block: createAgent(...) for the selected vendor plus the invoke, with
// the reply text as the block's value so it composes with print / variables.
function agentPiecesNode(block) {
  var vendor = block.getFieldValue('VENDOR') || 'OpenAI'
  var model = block.getFieldValue('MODEL') || ''
  if (vendor === 'Google') model = model.replace(/^models\//, '')

  var apiKey = Blockly.Node.valueToCode(block, 'API_KEY', Blockly.Node.ORDER_ATOMIC) || '"your-api-key-here"'
  var sysprompt = Blockly.Node.valueToCode(block, 'SYSPROMPT', Blockly.Node.ORDER_ATOMIC) || '"You are a helpful assistant"'
  var message = Blockly.Node.valueToCode(block, 'MESSAGES', Blockly.Node.ORDER_ATOMIC) || '"<MESSAGE>"'

  // The key is read from the environment by each SDK, so the model only needs
  // the model id.
  var pkg, chatClass, modelVar, envKey
  if (vendor === 'Google') {
    pkg = '@langchain/google-genai'; chatClass = 'ChatGoogleGenerativeAI'
    modelVar = 'gemini'; envKey = 'GOOGLE_API_KEY'
  } else if (vendor === 'Anthropic') {
    pkg = '@langchain/anthropic'; chatClass = 'ChatAnthropic'
    modelVar = 'claude'; envKey = 'ANTHROPIC_API_KEY'
  } else {
    pkg = '@langchain/openai'; chatClass = 'ChatOpenAI'
    modelVar = 'openai'; envKey = 'OPENAI_API_KEY'
  }

  // Memory: a connected Memory block adds the langgraph package to the npm
  // comment, the MemorySaver import, and a thread id on invoke. IN MEMORY maps
  // to langgraph's MemorySaver, the JS name for Python's InMemorySaver.
  var memBlock = block.getInputTargetBlock('MEMORY')
  var hasMemory = memBlock && memBlock.type === 'agent_memory'
  var threadId = hasMemory ? (Blockly.Node.valueToCode(memBlock, 'THREAD', Blockly.Node.ORDER_ATOMIC) || '"<THREAD_input>"') : ''
  var memPkg = hasMemory ? ' @langchain/langgraph' : ''
  var memImport = hasMemory ? 'import { MemorySaver } from "@langchain/langgraph";\n' : ''
  // The ticket leaves a second blank line after the imports in this case.
  var memGap = hasMemory ? '\n' : ''
  var memConfig = hasMemory ? ',{ configurable: { thread_id: ' + threadId + ' } }' : ''

  var toolBlocks = agentToolBlocksNode(block)
  var toolDefs = [], toolNames = []
  for (var i = 0; i < toolBlocks.length; i++) {
    toolDefs.push(agentToolDefNode(toolBlocks[i]))
    toolNames.push(Blockly.Node.nameDB_.getName(toolBlocks[i].getFieldValue('NAME'), Blockly.PROCEDURE_CATEGORY_NAME))
  }

  var defs =
    '// npm install langchain ' + pkg + ' @langchain/core' + memPkg + ' zod\n' +
    'import { createAgent, tool } from "langchain";\n' +
    'import { ' + chatClass + ' } from "' + pkg + '";\n' +
    'import * as z from "zod";\n' +
    memImport +
    '\n' +
    memGap +
    'process.env.' + envKey + ' = ' + apiKey + ';\n' +
    '\n' +
    (toolDefs.length ? toolDefs.join('\n\n') + '\n\n' : '') +
    'const ' + modelVar + ' = new ' + chatClass + '({ model: "' + model + '" });\n' +
    '\n' +
    'const agent = createAgent({\n' +
    '  model: ' + modelVar + ',\n' +
    '  tools: [' + toolNames.join(', ') + '],\n' +
    '  systemPrompt: ' + sysprompt + ',\n' +
    '});\n' +
    '\n' +
    'const response = await agent.invoke({\n' +
    '  messages: [\n' +
    '    { role: "user", content: ' + message + ' },\n' +
    '  ],\n' +
    '}' + memConfig + ');'

  var handle = 'response.messages.at(-1).text'
  return { defs: defs, handle: handle, standalone: defs + '\n\n' + handle }
}

Blockly.Node['agent'] = function(block) {
  return ragEmitNode(block, agentPiecesNode(block), 'agent_setup')
}

// Memory block on its own: the import and the saver. Connected to an Agent,
// that block reads it directly and emits the import in its own file.
Blockly.Node['agent_memory'] = function(block) {
  var defs = 'import { MemorySaver } from "@langchain/langgraph";'
  return ragEmitNode(block, { defs: defs, handle: 'new MemorySaver()', standalone: defs + '\n\n' + 'new MemorySaver()' }, 'agent_memory_setup')
}

// MCP Server: a whole standalone Node program - an express app serving the SDK's
// SSE transport, with the connected functions registered as tools. No output
// plug, so this returns a bare string rather than a value.
// Tools come from the same function blocks the Agent uses; a function wired to
// either is emitted there and not also as a plain "function name() {}".
function mcpServerToolCodeNode(block) {
  var m = agentFuncMetaNode(block)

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
function mcpServerToolBlocksNode(serverBlock) {
  return agentToolBlocksNode(serverBlock)
}

Blockly.Node['mcp_server'] = function(block) {
  var name = Blockly.Node.valueToCode(block, 'NAME', Blockly.Node.ORDER_ATOMIC) || '"mcp"'

  var toolBlocks = mcpServerToolBlocksNode(block)
  var tools = [], needsZod = false
  for (var i = 0; i < toolBlocks.length; i++) {
    tools.push(mcpServerToolCodeNode(toolBlocks[i]))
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

// MCP Client: connect to an MCP server over SSE, hand its tools to an agent and
// invoke it. main() returns the reply text and the block's value is await
// main(), so it composes with print / variable assignment like the other blocks.
function mcpClientPiecesNode(block) {
  var vendor = block.getFieldValue('VENDOR') || 'OpenAI'
  var model = block.getFieldValue('MODEL') || ''
  if (vendor === 'Google') model = model.replace(/^models\//, '')

  var name = Blockly.Node.valueToCode(block, 'NAME', Blockly.Node.ORDER_ATOMIC) || '"client"'
  var url = Blockly.Node.valueToCode(block, 'URL', Blockly.Node.ORDER_ATOMIC) || '"<URL_input>"'
  var apiKey = Blockly.Node.valueToCode(block, 'API_KEY', Blockly.Node.ORDER_ATOMIC) || '"<APIKEY_input>"'
  var sysprompt = Blockly.Node.valueToCode(block, 'SYS_PROMPT', Blockly.Node.ORDER_ATOMIC) || '"<SYSTEM_INSTRUCTIONS>"'
  var message = Blockly.Node.valueToCode(block, 'MESSAGE', Blockly.Node.ORDER_ATOMIC) || '"<MESSAGE>"'

  // The server name keys the mcpServers map. A plain identifier is written
  // bare, the way the ticket has it; anything else stays a quoted key.
  var serverKey = /^"[A-Za-z_$][A-Za-z0-9_$]*"$/.test(name) ? name.slice(1, -1) : name

  var pkg, chatClass, modelVar, envKey, modelLine, npmLine
  if (vendor === 'Google') {
    pkg = '@langchain/google-genai'; chatClass = 'ChatGoogleGenerativeAI'
    modelVar = 'gemini'; envKey = 'GOOGLE_API_KEY'
    npmLine = '// npm install ' + pkg
    modelLine =
      '  const gemini = new ChatGoogleGenerativeAI({\n' +
      '    model: "' + model + '",\n' +
      '    temperature: 0\n' +
      '  });'
  } else if (vendor === 'Anthropic') {
    pkg = '@langchain/anthropic'; chatClass = 'ChatAnthropic'
    modelVar = 'claude'; envKey = 'ANTHROPIC_API_KEY'
    npmLine = '// npm install langchain ' + pkg + ' @langchain/mcp-adapters'
    modelLine = '  const claude = new ChatAnthropic({ model: "' + model + '" });'
  } else {
    pkg = '@langchain/openai'; chatClass = 'ChatOpenAI'
    modelVar = 'gpt'; envKey = 'OPENAI_API_KEY'
    npmLine = '// npm install ' + pkg
    modelLine = '  const gpt = new ChatOpenAI({ model: "' + model + '", temperature: 1 });'
  }

  var defs =
    npmLine + '\n' +
    'import { MultiServerMCPClient } from "@langchain/mcp-adapters";\n' +
    'import { ' + chatClass + ' } from "' + pkg + '";\n' +
    'import { createAgent } from "langchain";\n' +
    '\n' +
    'process.env.' + envKey + ' = ' + apiKey + ';\n' +
    '\n' +
    'async function main() {\n' +
    '  const client = new MultiServerMCPClient({\n' +
    '    mcpServers: {\n' +
    '      ' + serverKey + ': { url: ' + url + ', transport: "sse" }\n' +
    '    }\n' +
    '  });\n' +
    '\n' +
    '  const tools = await client.getTools();\n' +
    '\n' +
    modelLine + '\n' +
    '\n' +
    '  const agent = createAgent({\n' +
    '    model: ' + modelVar + ',\n' +
    '    tools,\n' +
    '    systemPrompt: ' + sysprompt + '\n' +
    '  });\n' +
    '\n' +
    '  const response = await agent.invoke({\n' +
    '    messages: [\n' +
    '      { role: "user", content: ' + message + ' }\n' +
    '    ]\n' +
    '  });\n' +
    '\n' +
    '  return response.messages.at(-1).text;\n' +
    '}'

  return { defs: defs, handle: 'await main()', standalone: defs + '\n\n' + 'await main()' }
}

Blockly.Node['mcp_client'] = function(block) {
  return ragEmitNode(block, mcpClientPiecesNode(block), 'mcp_client_setup')
}

// ===== RAG/LLM output: tab assembly =====
// The blocks below emit plain Node code (code.js skips the HTML shell for them),
// so the tab's output has to read exactly like the file you would run.
var RAG_BLOCK_TYPES_Node = ['content_model', 'content_message', 'embedding_model', 'documents',
  'docs_embeddings', 'docs_chunks', 'vector_store', 'similarity_search', 'store_documents',
  'agent', 'agent_memory', 'mcp_server', 'mcp_client']

function ragHasBlockNode(block, type) {
  return RAG_BLOCK_TYPES_Node.indexOf(type) !== -1
}

// Blockly joins the hoisted definitions to the code with three newlines, and
// emits that separator even when there are no definitions - which leaves three
// blank lines at the top of the tab and a double gap before the last statement.
// One blank line between the two, and none at the top.
var ragDefaultFinishNode = Blockly.Node.finish
Blockly.Node.finish = function(code) {
  var defs = Blockly.utils.object.values(this.definitions_)
  var out = ragDefaultFinishNode.call(this, code)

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
var ragDefaultPrintNode = Blockly.Node['text_print']
Blockly.Node['text_print'] = function(block) {
  var child = block.getInputTargetBlock('TEXT')
  if (child && ragHasBlockNode(block, child.type)) {
    return 'console.log(' + (Blockly.Node.valueToCode(block, 'TEXT', Blockly.Node.ORDER_NONE) || "''") + ');\n'
  }
  return ragDefaultPrintNode.call(this, block)
}
