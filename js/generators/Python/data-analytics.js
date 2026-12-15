Blockly.Python['read'] = function(block) {
  const dataFrame = Blockly.Python.valueToCode(block, 'read', Blockly.Python.ORDER_MEMBER) || '';
  var code =  'pd.read_csv(' + dataFrame + ')';
  return [code, Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['dataframe_dic'] = function(block){

  let value_features = [];
  index = 0;
  while(Blockly.Python.valueToCode(block, 'ADD'+index, Blockly.Python.ORDER_MEMBER) != ''){
    value_features.push(Blockly.Python.valueToCode(block, 'ADD'+index, Blockly.Python.ORDER_MEMBER));
    index++;
  };
  
  let name_features = [];
  for(var i = 0; i < this.inputList.length; i++){
    name_features.push(this.inputList[i].fieldRow[1].value_);
  }

  let dictionary = new Map();
  if(value_features.length == name_features.length){
    for(var i = 0; i < value_features.length; i++){

      let vl = value_features[i]
      vl = vl.replace(/'/g, '"')
      vl = JSON.parse(vl)

      dictionary.set(name_features[i], vl)
    }
  }

  let dic = {}
  for (value of dictionary) {
    dic[value[0]] = value[1]
  }

  var code = 'pd.DataFrame(' + JSON.stringify(dic) + ')'
  return [code, Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['load'] = function(block) {
  var code = ''
  if(this.dataframeName){
    if(this.dataframeName.includes('.csv')){
      code = 'pd.read_csv(' + this.dataframeName + ')'
    }
    if(this.dataframeName.includes('.xl')){
      code = 'pd.read_excel(' + this.dataframeName + ')'
    }
  }else{
    code = 'pd.read_csv(' + this.dataframeName + ')'
  }

  return [code, Blockly.Python.ORDER_FUNCTION_CALL];
};

Blockly.Python['select'] = function(block) {
  var dataFrame = Blockly.Python.valueToCode(block, 'select', Blockly.Python.ORDER_MEMBER) || 'None'

  let fields = []
  for(var i = 0; i < block.inputList.length-1; i++){
    let field = block.getInputTargetBlock('ADD'+i) ? block.getInputTargetBlock('ADD'+i).inputList[0].fieldRow[1].value_ : ''
    fields.push(field)
  }

  if(fields.length > 1){
    fields = '[' + JSON.stringify(fields) + ']'
  }else{
    fields = JSON.stringify(fields)
  }

  var code = dataFrame + fields
  return [code, Blockly.Python.ORDER_FUNCTION_CALL]
};

Blockly.Python['headTail'] = function(block) {
  let df = Blockly.Python.valueToCode(block, 'dataframe', Blockly.Python.ORDER_MEMBER) || ''
  let n = Blockly.Python.valueToCode(block, 'n', Blockly.Python.ORDER_MEMBER) || '5'
  let field = block.getFieldValue('FIELDNAME')

  var code = ''

  if(field == 'head'){
    code =  df + `.head(${n})`
  }
  else{
    code = df + `.tail(${n})`
  }

  return [code, Blockly.Python.ORDER_FUNCTION_CALL]
};

Blockly.Python['groupby'] = function(block) {
  
  let dataframe = Blockly.Python.valueToCode(block, 'dataframe', Blockly.Python.ORDER_MEMBER) || ''
  let by = Blockly.Python.valueToCode(block, 'by', Blockly.Python.ORDER_MEMBER) || 'None'

  var code = dataframe + '.groupby('  + by + ')'
  return [code, Blockly.Python.ORDER_FUNCTION_CALL]
};

Blockly.Python['aggFunc'] = function(block) {
  let dataframe = Blockly.Python.valueToCode(block, 'dataframe', Blockly.Python.ORDER_MEMBER) || ''
  let on = Blockly.Python.valueToCode(block, 'on', Blockly.Python.ORDER_MEMBER) || 'None'
  let field = block.getFieldValue('FIELDNAME')
  
  var code = dataframe + '.' + field + '()[' + on + ']'
  return [code, Blockly.Python.ORDER_FUNCTION_CALL]
};

Blockly.Python['filter'] = function(block){
  var dataframe = Blockly.Python.valueToCode(block, 'dataframe', Blockly.Python.ORDER_MEMBER) || '';
  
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
  while(Blockly.Python.valueToCode(block, 'ADD'+index, Blockly.Python.ORDER_MEMBER) != ''){
    input_values.push(Blockly.Python.valueToCode(block, 'ADD'+index, Blockly.Python.ORDER_MEMBER));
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
  conditionMap.set('and', '&');
  conditionMap.set('or', '|');

  let counter = 0;
  
  function getField(){
    if(field_values[counter]){
      return `${dataframe}["${field_values[counter]}"]`;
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
      
      let temp = conditionMap.get(middle[counter-1]);
      return temp + query();
    }
    return '';
  }

  function query(){
    return `(${getField()}${getDropdown()}${getValue()})${getCondition()}`;
  }

  let querys = query();

  var code = dataframe + '[' + querys + ']'
  return [code, Blockly.Python.ORDER_FUNCTION_CALL]
};

Blockly.Python['train_test_split'] = function(block) {
  const teste_size = Blockly.Python.valueToCode(block, 'teste_size', Blockly.Python.ORDER_MEMBER) || '0.2';
  const dataframe = Blockly.Python.valueToCode(block, 'dataframe', Blockly.Python.ORDER_MEMBER) || '[]';
  const label = Blockly.Python.valueToCode(block, 'label', Blockly.Python.ORDER_MEMBER) || '[]';
  const features = Blockly.Python.valueToCode(block, 'features', Blockly.Python.ORDER_MEMBER) || '[]';
  
  var code = `train_test_split(${dataframe}[${features}], ${dataframe}[${label}], test_size=${teste_size})`

  return [code, Blockly.Python.ORDER_FUNCTION_CALL]
}

Blockly.Python['selector_train_test_split'] = function(block) {
  let df = Blockly.Python.valueToCode(block, 'train_test', Blockly.Python.ORDER_MEMBER) || '[]'
  let field = block.getFieldValue('FIELDNAME') || ''

  var code = ''
  switch (field) {
    case "x_train":
      code = df+'[0]'
      break
    case "x_test":
      code = df+'[1]'
      break
    case "y_train":
      code = df+'[2]'
      break
    case "y_test":
      code = df+'[3]'
      break
  }

  return [code, Blockly.Python.ORDER_FUNCTION_CALL]
}

Blockly.Python['async'] = function(block) {
  let statement = Blockly.Python.statementToCode(block, 'DO')
  statement = statement.replace(/^((?:\d+\.)? +)/gm, '')
  return statement
}

Blockly.Python['dataframe_info'] = function(block) {
  return ''
}

Blockly.Python['db_connection'] = function(block) {
  let user = Blockly.Python.valueToCode(block, 'user', Blockly.Python.ORDER_MEMBER) || ''
  let password = Blockly.Python.valueToCode(block, 'password', Blockly.Python.ORDER_MEMBER) || ''
  let host = Blockly.Python.valueToCode(block, 'server', Blockly.Python.ORDER_MEMBER) || ''
  let database = Blockly.Python.valueToCode(block, 'database', Blockly.Python.ORDER_MEMBER) || ''
  let db_type = block.getFieldValue('FIELDNAME')

  user = user.replace(/['"]+/g, '')
  password = password.replace(/['"]+/g, '')
  host = host.replace(/['"]+/g, '')
  database = database.replace(/['"]+/g, '')


  var code = 'create_engine("' + db_type + '+pymysql://' + user + ':' + password + '@' + host + '/' + database + '")'
  return [code, Blockly.Python.ORDER_FUNCTION_CALL]

}

Blockly.Python['db_select'] = function(block) {
  let from = Blockly.Python.valueToCode(block, 'from', Blockly.Python.ORDER_MEMBER) || ''
  let connection = Blockly.Python.valueToCode(block, 'connection', Blockly.Python.ORDER_MEMBER) || ''

  from = from.replace(/['"]+/g, '')

  var code = 'pd.read_sql("SELECT * FROM ' + from + '", con=' + connection + ')'
  return [code, Blockly.Python.ORDER_FUNCTION_CALL]

}

Blockly.Python['concat_dataframe'] = function(block) {
  let dataframeList = new Array(block.itemCount_);
  for (var i = 0; i < block.itemCount_; i++) {
    dataframeList[i] = Blockly.Python.valueToCode(block, 'ADD' + i,
    Blockly.Python.ORDER_NONE) || 'None';
  };

  let code = 'pd.concat([' + dataframeList + '], axis=1)'
  return [code, Blockly.Python.ORDER_FUNCTION_CALL]
}

Blockly.Python['factorize'] = function(block) {
  let columns = Blockly.Python.valueToCode(block, 'columns', Blockly.Python.ORDER_NONE) || 'null'
    
  let code = 'pd.Series(pd.factorize(' + columns + ')[0])'
  return [code, Blockly.Python.ORDER_FUNCTION_CALL]
}

Blockly.Python['dummies'] = function(block) {
  let columns = Blockly.Python.valueToCode(block, 'column', Blockly.Python.ORDER_NONE) || 'None'

  let code = 'pd.get_dummies(' + columns + ')'
  return [code, Blockly.Python.ORDER_FUNCTION_CALL]
}

// ===== RAG: LLM Models =====
// Initialization block: defines the config variables and builds the client.
// Gemini bakes everything into the chat object here; GPT and Claude only need
// the API key to build the client (model/system/temperature/etc. are used later
// by a separate "send message" block). Emits as top-level definitions and
// returns the client/chat handle.
Blockly.Python['content_model'] = function(block) {
  let vendor = block.getFieldValue('VENDOR') || 'OpenAI'
  let model = block.getFieldValue('MODEL') || ''

  // Use connected values when present, otherwise sensible defaults.
  let apiKey = Blockly.Python.valueToCode(block, 'API_KEY', Blockly.Python.ORDER_ATOMIC) || '"your-api-key-here"'
  let sys = Blockly.Python.valueToCode(block, 'SYS_INSTRUCTIONS', Blockly.Python.ORDER_ATOMIC) || '"You are a helpful assistant."'
  let temperature = Blockly.Python.valueToCode(block, 'TEMPERATURE', Blockly.Python.ORDER_ATOMIC) || '0.7'
  let maxTokens = Blockly.Python.valueToCode(block, 'MAX_TOKENS', Blockly.Python.ORDER_ATOMIC) || '2048'

  // All vendors use langchain: ChatOpenAI / ChatAnthropic / ChatGoogleGenerativeAI.
  // Google model ids carry a "models/" prefix in the dropdown; langchain wants it
  // without, so strip it here.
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
      let itemCode = Blockly.Python.valueToCode(historyBlock, 'ADD' + i, Blockly.Python.ORDER_NONE) || "''"
      let cls = (i % 2 === 0) ? 'HumanMessage' : 'AIMessage'
      entries.push('    ' + cls + '(content=' + itemCode + '),')
    }
    history = '[\n' + entries.join('\n') + '\n]'
  } else {
    history = Blockly.Python.valueToCode(block, 'HISTORY', Blockly.Python.ORDER_ATOMIC) || ''
  }

  // Shared config variables (consumed by the next "send message" block).
  function configVars(historyDefault) {
    return (
      'API_KEY = ' + apiKey + '\n' +
      'os.environ["' + envKey + '"] = API_KEY\n' +
      "MODEL = '" + model + "'\n" +
      'SYSTEM_INSTRUCTION = ' + sys + '\n' +
      'TEMPERATURE = ' + temperature + '\n' +
      'MAX_TOKENS = ' + maxTokens + '\n\n' +
      'chat_history = ' + (history || historyDefault) + '\n'
    )
  }

  // Default history (used when nothing is plugged in). Content is illustrative —
  // real entries come from the history input.
  let historyDefault =
    '[\n' +
    '    # Example format:\n' +
    '    # HumanMessage(content="..."),\n' +
    '    # AIMessage(content="..."),\n' +
    ']'

  let imports = ''
  let chatClass = ''
  let apiKeyArg = ''
  let maxTokensArg = 'max_tokens'
  let envKey = 'OPENAI_API_KEY'
  let pip = ''

  if (vendor === 'Anthropic') {
    pip = '#!pip install langchain-anthropic'
    imports = 'from langchain_anthropic import ChatAnthropic'
    chatClass = 'ChatAnthropic'
    apiKeyArg = 'anthropic_api_key'
    envKey = 'ANTHROPIC_API_KEY'
  } else if (vendor === 'Google') {
    pip = '#!pip install langchain_google_genai'
    imports = 'from langchain_google_genai import ChatGoogleGenerativeAI'
    chatClass = 'ChatGoogleGenerativeAI'
    apiKeyArg = 'google_api_key'
    maxTokensArg = 'max_output_tokens'
    envKey = 'GOOGLE_API_KEY'
  } else {
    pip = '#!pip install langchain-openai'
    imports = 'from langchain_openai import ChatOpenAI'
    chatClass = 'ChatOpenAI'
    apiKeyArg = 'openai_api_key'
    envKey = 'OPENAI_API_KEY'
  }

  let defs =
    pip + '\n' +
    'import os\n' +
    imports + '\n' +
    'from langchain_core.messages import HumanMessage, AIMessage, SystemMessage\n\n' +
    configVars(historyDefault)

  let construction =
    chatClass + '(\n' +
    '    model=MODEL,\n' +
    '    ' + apiKeyArg + '=API_KEY,\n' +
    // Claude's API stopped accepting temperature (API version 2026-10-21), so
    // the block's value is kept as a variable but not sent for Anthropic.
    (vendor === 'Anthropic'
      ? "    # no temperature: Claude's API stopped accepting it in API version 2026-10-21\n"
      : '    temperature=TEMPERATURE,\n') +
    '    ' + maxTokensArg + '=MAX_TOKENS,\n' +
    ')'

  // Standalone ends with the bare constructor (no "llm =", no trailing "llm").
  // Plugged in (variable / Message): imports + config vars go to the top and the
  // constructor is the handle, so e.g. "llm = ChatAnthropic(...)".
  return ragEmit(block, { defs: defs, handle: construction, standalone: defs + '\n' + construction }, 'rag_llm_setup')
}

// Message block: an expression that invokes the langchain llm plugged into
// "model" with the system prompt + chat_history + the new user prompt. The llm
// handle and shared config variables come from the Content Model block's setup.
// Plug into a print block to print the result.
Blockly.Python['content_message'] = function(block) {
  let handle = Blockly.Python.valueToCode(block, 'MODEL', Blockly.Python.ORDER_ATOMIC) || 'llm'
  let prompt = Blockly.Python.valueToCode(block, 'PROMPT', Blockly.Python.ORDER_NONE) || '"<MESSAGE>"'

  // All vendors use langchain — llm already holds the model/config; invoke it.
  // .content returns the reply text (not the full AIMessage object).
  // .text, not .content: Google returns content as a list of blocks, so
  // .content prints the raw blocks instead of the reply. .text is the plain
  // string on all three vendors.
  let code = handle + '.invoke([SystemMessage(content=SYSTEM_INSTRUCTION)] + chat_history + [HumanMessage(content=' + prompt + ')]).text'

  return [code, Blockly.Python.ORDER_FUNCTION_CALL]
}

// ===== RAG: LLM Models — Embedding model =====
// Per-vendor pieces for an embedding model:
//   defs       - setup that defines the handle (imports/env [+ assignment])
//   handle     - the embeddings object to call (variable name or construction)
//   standalone - the exact code a standalone block prints
function embeddingPieces(block) {
  let vendor = block.getFieldValue('VENDOR') || 'Google'
  let model = block.getFieldValue('MODEL') || ''
  let apiKey = Blockly.Python.valueToCode(block, 'API_KEY', Blockly.Python.ORDER_ATOMIC) || '"your-api-key-here"'

  if (vendor === 'OpenAI') {
    let defs =
      '#pip install langchain_openai\n' +
      'import os\n' +
      'from langchain_openai import OpenAIEmbeddings\n\n' +
      'KEY=' + apiKey + '\n' +
      'os.environ["OPENAI_API_KEY"] = KEY'
    let handle = 'OpenAIEmbeddings(model="' + model + '")'
    return { defs: defs, handle: handle, standalone: defs + '\n\n' + handle }
  } else if (vendor === 'Anthropic') {
    // Anthropic embeddings via VoyageAI.
    let defs =
      '# pip install voyageai langchain-voyageai\n' +
      'import os\n' +
      'from langchain_voyageai import VoyageAIEmbeddings\n' +
      "os.environ['VOYAGE_API_KEY'] = " + apiKey
    let handle = 'VoyageAIEmbeddings(model="' + model + "\", voyage_api_key=os.environ['VOYAGE_API_KEY'])"
    return { defs: defs, handle: handle, standalone: defs + '\n' + handle }
  } else {
    // Google embeddings via langchain-google-genai.
    let defs =
      '#pip install langchain-google-genai\n' +
      'import os\n\n' +
      'API_KEY=' + apiKey + '\n' +
      'os.environ["GOOGLE_API_KEY"] = API_KEY\n' +
      'from langchain_google_genai import GoogleGenerativeAIEmbeddings'
    let handle = 'GoogleGenerativeAIEmbeddings(model="' + model + '")'
    return { defs: defs, handle: handle, standalone: defs + '\n' + handle }
  }
}

// If the block is plugged into another block (e.g. a variable assignment), send
// the imports/setup to the top of the file and return just the handle, so the
// parent gets a clean expression (vec = Chroma(...)). Standalone, return the
// full code so the block prints its whole snippet on its own.
function ragEmit(block, pieces, defKey) {
  if (block.getParent()) {
    Blockly.Python.definitions_[defKey] = pieces.defs
    return [pieces.handle, Blockly.Python.ORDER_FUNCTION_CALL]
  }
  return [pieces.standalone, Blockly.Python.ORDER_ATOMIC]
}

Blockly.Python['embedding_model'] = function(block) {
  return ragEmit(block, embeddingPieces(block), 'rag_embedding_setup')
}

// ===== RAG: Docs, Embeds and Chunks =====
// Documents block: load a PDF and filter its metadata.
// Only imports are hoisted (defs); the loader is inlined into the handle so it
// stays at the point of use and works with loop variables (no hoisting out of a
// for-loop, which would reference an undefined loop variable at the top).
function documentsPieces(block) {
  let pdf = Blockly.Python.valueToCode(block, 'PDF_FILE', Blockly.Python.ORDER_ATOMIC) || '<PDF_FILE>'
  let defs =
    '#!sudo apt-get update && sudo apt-get install -y poppler-utils\n' +
    '#pip install "unstructured[pdf]" langchain_community\n' +
    'from langchain_community.document_loaders import UnstructuredPDFLoader\n' +
    'from langchain_community.vectorstores.utils import filter_complex_metadata'
  let handle = 'filter_complex_metadata(UnstructuredPDFLoader(' + pdf + ', mode="elements").load())'
  return { defs: defs, handle: handle, standalone: defs + '\n' + handle }
}

Blockly.Python['documents'] = function(block) {
  return ragEmit(block, documentsPieces(block), 'rag_documents_setup')
}

// Chunks block: split documents with a size/overlap, then filter metadata.
// Same as Documents — only imports are hoisted; the splitter is inlined so it
// works inside a for-loop.
function chunksPieces(block) {
  let docs = ragResolveHandle(block, 'DOCS', 'rag_chunks_docs_setup') || '<DOCS>'
  // Defaults when not informed: chunk_size 1000, chunk_overlap 50.
  let chunkSize = Blockly.Python.valueToCode(block, 'CHUNK_SIZE', Blockly.Python.ORDER_ATOMIC) || '1000'
  let overlap = Blockly.Python.valueToCode(block, 'OVERLAP', Blockly.Python.ORDER_ATOMIC) || '50'
  let defs =
    '#pip install langchain-text-splitters langchain_community\n' +
    'from langchain_community.vectorstores.utils import filter_complex_metadata\n' +
    'from langchain_text_splitters import RecursiveCharacterTextSplitter'
  let handle = 'filter_complex_metadata(RecursiveCharacterTextSplitter(chunk_size=' + chunkSize + ',chunk_overlap=' + overlap + ').split_documents(' + docs + '))'
  return { defs: defs, handle: handle, standalone: defs + '\n' + handle }
}

Blockly.Python['docs_chunks'] = function(block) {
  return ragEmit(block, chunksPieces(block), 'rag_chunks_setup')
}

// Resolve a value input: if an embedding_model / documents / chunks block is
// plugged in, emit its setup to the top of the file and use its handle;
// otherwise use the plain connected expression.
function ragResolveHandle(block, inputName, defKey) {
  let child = block.getInputTargetBlock(inputName)
  if (child && child.type === 'embedding_model') {
    let p = embeddingPieces(child)
    Blockly.Python.definitions_[defKey] = p.defs
    return p.handle
  }
  if (child && child.type === 'documents') {
    let p = documentsPieces(child)
    Blockly.Python.definitions_[defKey] = p.defs
    return p.handle
  }
  if (child && child.type === 'docs_chunks') {
    let p = chunksPieces(child)
    Blockly.Python.definitions_[defKey] = p.defs
    return p.handle
  }
  if (child && child.type === 'vector_store') {
    let p = vectorStorePieces(child)
    Blockly.Python.definitions_[defKey] = p.defs
    return p.handle
  }
  return Blockly.Python.valueToCode(block, inputName, Blockly.Python.ORDER_ATOMIC)
}

// Embeddings block: <EmbedModel>.embed_documents(<TEXT>)
Blockly.Python['docs_embeddings'] = function(block) {
  let embModel = ragResolveHandle(block, 'EMBED_MODEL', 'rag_embed_model_setup') || 'embed_model'
  let text = ragResolveHandle(block, 'TEXT', 'rag_embed_text_setup') || '<TEXT>'
  let code = embModel + '.embed_documents(' + text + ')'
  return [code, Blockly.Python.ORDER_FUNCTION_CALL]
}

// ===== RAG: Vector DBs =====
// Vector Store: build a Chroma store from an embedding model + persist dir.
function vectorStorePieces(block) {
  let embModel = ragResolveHandle(block, 'EMBED_MODEL', 'rag_vs_embed_setup') || '<EMBEDDING_MODEL>'
  let persist = Blockly.Python.valueToCode(block, 'PERSIST_DIR', Blockly.Python.ORDER_ATOMIC) || "'<PERSIST_DIR>'"
  let defs =
    '#pip install langchain-chroma\n' +
    'from langchain_chroma import Chroma'
  let handle = 'Chroma(embedding_function=' + embModel + ',persist_directory=' + persist + ')'
  return { defs: defs, handle: handle, standalone: defs + '\n' + handle }
}

Blockly.Python['vector_store'] = function(block) {
  return ragEmit(block, vectorStorePieces(block), 'rag_vector_store_setup')
}

// Similarity Search: search a vector store and list the page contents.
// Plugged in (e.g. a variable), inline the search so nothing is hoisted out of
// code-flow order; standalone, show `documents = ...` then the comprehension.
Blockly.Python['similarity_search'] = function(block) {
  let vs = ragResolveHandle(block, 'VECTOR_STORE', 'rag_ss_vs_setup') || 'vectorstore'
  let text = Blockly.Python.valueToCode(block, 'TEXT', Blockly.Python.ORDER_ATOMIC) || '<TEXT>'
  let k = Blockly.Python.valueToCode(block, 'K', Blockly.Python.ORDER_ATOMIC) || '<K_PARAM>'
  let search = vs + '.similarity_search_with_score(' + text + ', k=' + k + ')'
  if (block.getParent()) {
    return ['[doc.page_content for doc, score in ' + search + ']', Blockly.Python.ORDER_ATOMIC]
  }
  return ['documents = ' + search + '\n[doc.page_content for doc, score in documents]', Blockly.Python.ORDER_ATOMIC]
}

// Store Documents: <vectorstore>.add_documents(<chunks>). Statement (no output).
Blockly.Python['store_documents'] = function(block) {
  let vs = ragResolveHandle(block, 'VECTOR_STORE', 'rag_sd_vs_setup') || 'vectorstore'
  let chunks = ragResolveHandle(block, 'DOCS', 'rag_sd_docs_setup') || '<CHUNK_OBJECT_BLOCK>'
  return vs + '.add_documents(' + chunks + ')\n'
}

// ===== LLMs: Agents =====
// Reuse the built-in Functions blocks as tools. Extract the name/args/body/
// description (from the comment balloon) so they can be emitted either as a
// langchain @tool (agent) or an @mcp.tool (MCP server).
function funcMeta(block) {
  var globals = []
  var usedVars = Blockly.Variables.allUsedVarModels(block.workspace) || []
  for (var i = 0, variable; (variable = usedVars[i]); i++) {
    if (block.getVars().indexOf(variable.name) == -1) {
      globals.push(Blockly.Python.nameDB_.getName(variable.name, Blockly.VARIABLE_CATEGORY_NAME))
    }
  }
  var globalsStr = globals.length ? Blockly.Python.INDENT + 'global ' + globals.join(', ') + '\n' : ''
  var name = Blockly.Python.nameDB_.getName(block.getFieldValue('NAME'), Blockly.PROCEDURE_CATEGORY_NAME)
  var branch = Blockly.Python.statementToCode(block, 'STACK')
  var returnValue = Blockly.Python.valueToCode(block, 'RETURN', Blockly.Python.ORDER_NONE) || ''
  if (returnValue) returnValue = Blockly.Python.INDENT + 'return ' + returnValue + '\n'
  else if (!branch) branch = Blockly.Python.PASS
  var args = []
  var vars = block.getVars()
  for (var i = 0; i < vars.length; i++) args[i] = Blockly.Python.nameDB_.getName(vars[i], Blockly.VARIABLE_CATEGORY_NAME)
  var desc = ((block.getCommentText && block.getCommentText()) || '').replace(/[\r\n]+/g, ' ').replace(/"/g, '\\"')
  return { name: name, args: args, globalsStr: globalsStr, branch: branch, returnValue: returnValue, desc: desc }
}
function toolDefCode(block) {
  var m = funcMeta(block)
  return '@tool("' + m.name + '", description="' + m.desc + '", return_direct=False)\n' +
    'def ' + m.name + '(' + m.args.join(', ') + '):\n' +
    m.globalsStr + m.branch + m.returnValue
}
function mcpDefCode(block) {
  var m = funcMeta(block)
  return '@mcp.tool()\n' +
    'def ' + m.name + '(' + m.args.join(', ') + '):\n' +
    Blockly.Python.INDENT + '"""' + m.desc + '"""\n' +
    m.globalsStr + m.branch + m.returnValue
}
// Which function names an MCP Server block references in its tools list.
function mcpToolNames(mcpBlock) {
  var names = []
  var toolsBlock = mcpBlock.getInputTargetBlock('TOOLS')
  var items = []
  if (toolsBlock && toolsBlock.type === 'lists_create_with') {
    var n = toolsBlock.itemCount_ || 0
    for (var i = 0; i < n; i++) { var it = toolsBlock.getInputTargetBlock('ADD' + i); if (it) items.push(it) }
  } else if (toolsBlock) {
    items.push(toolsBlock)
  }
  for (var j = 0; j < items.length; j++) {
    var b = items[j]
    if (b.type === 'procedures_callreturn' || b.type === 'procedures_callnoreturn') {
      names.push(Blockly.Python.nameDB_.getName(b.getFieldValue('NAME'), Blockly.PROCEDURE_CATEGORY_NAME))
    }
  }
  return names
}
function functionUsedByMcp(funcName, workspace) {
  if (!workspace) return false
  var blocks = workspace.getAllBlocks(false)
  for (var i = 0; i < blocks.length; i++) {
    if (blocks[i].type === 'mcp_server' && mcpToolNames(blocks[i]).indexOf(funcName) !== -1) return true
  }
  return false
}

// Every defined function becomes a tool. If it's referenced by an MCP Server
// block, that block emits it as @mcp.tool, so skip it here; otherwise emit @tool.
Blockly.Python['procedures_defreturn'] = function(block) {
  var funcName = Blockly.Python.nameDB_.getName(block.getFieldValue('NAME'), Blockly.PROCEDURE_CATEGORY_NAME)
  if (functionUsedByMcp(funcName, block.workspace)) return null
  Blockly.Python.definitions_['import_langchain_tool'] = 'from langchain.tools import tool'
  Blockly.Python.definitions_['%' + funcName] = toolDefCode(block)
  return null
}
Blockly.Python['procedures_defnoreturn'] = Blockly.Python['procedures_defreturn']

// Agent block: builds create_agent(...) + invoke for the selected vendor.
// Memory block (standalone): emits the checkpointer import and returns
// InMemorySaver(). When connected to an Agent, the agent reads it directly.
Blockly.Python['agent_memory'] = function(block) {
  let memType = block.getFieldValue('MEM_TYPE') || 'InMemorySaver'
  Blockly.Python.definitions_['agent_memory_import'] = 'from langgraph.checkpoint.memory import ' + memType
  return [memType + '()', Blockly.Python.ORDER_FUNCTION_CALL]
}

// A tools value: turn function-call blocks into bare references -> [temp, temp].
// Handles a single call plugged directly (-> [temp]) or a create-list block.
function agentToolName(item) {
  if (item && (item.type === 'procedures_callreturn' || item.type === 'procedures_callnoreturn')) {
    return Blockly.Python.nameDB_.getName(item.getFieldValue('NAME'), Blockly.PROCEDURE_CATEGORY_NAME)
  }
  return null
}
function agentTools(block) {
  let toolsBlock = block.getInputTargetBlock('TOOLS')
  if (!toolsBlock) return '[]'
  if (toolsBlock.type === 'lists_create_with') {
    let names = []
    let n = toolsBlock.itemCount_ || 0
    for (let i = 0; i < n; i++) {
      let item = toolsBlock.getInputTargetBlock('ADD' + i)
      let name = agentToolName(item)
      if (name) names.push(name)
      else if (item) names.push(Blockly.Python.valueToCode(toolsBlock, 'ADD' + i, Blockly.Python.ORDER_NONE) || 'None')
    }
    return '[' + names.join(', ') + ']'
  }
  // A single function plugged straight into the tools socket.
  let single = agentToolName(toolsBlock)
  if (single) return '[' + single + ']'
  return Blockly.Python.valueToCode(block, 'TOOLS', Blockly.Python.ORDER_ATOMIC) || '[]'
}

function agentPieces(block) {
  let vendor = block.getFieldValue('VENDOR') || 'OpenAI'
  let model = block.getFieldValue('MODEL') || ''
  if (vendor === 'Google') model = model.replace(/^models\//, '')

  let apiKey = Blockly.Python.valueToCode(block, 'API_KEY', Blockly.Python.ORDER_ATOMIC) || '"your-api-key-here"'
  let sysprompt = Blockly.Python.valueToCode(block, 'SYSPROMPT', Blockly.Python.ORDER_ATOMIC) || '"You are a helpful assistant"'
  let message = Blockly.Python.valueToCode(block, 'MESSAGES', Blockly.Python.ORDER_ATOMIC) || '"<MESSAGE_INPUT>"'

  // Memory: when an agent_memory block is connected, wire in the checkpointer,
  // a thread id on invoke, and the list-aware response handling.
  let memBlock = block.getInputTargetBlock('MEMORY')
  let hasMemory = memBlock && memBlock.type === 'agent_memory'
  let memType = hasMemory ? (memBlock.getFieldValue('MEM_TYPE') || 'InMemorySaver') : ''
  let threadId = hasMemory ? (Blockly.Python.valueToCode(memBlock, 'THREAD', Blockly.Python.ORDER_ATOMIC) || '"<THREAD_ID>"') : ''

  let pip, vendorImport, chatClass, modelVar, envKey
  if (vendor === 'Google') {
    pip = '#!pip install langchain-google-genai langchain -U'
    vendorImport = 'from langchain_google_genai import ChatGoogleGenerativeAI'
    chatClass = 'ChatGoogleGenerativeAI'; modelVar = 'gemini'; envKey = 'GOOGLE_API_KEY'
  } else if (vendor === 'Anthropic') {
    pip = '#!pip install langchain-anthropic langchain -U'
    vendorImport = 'from langchain_anthropic import ChatAnthropic'
    chatClass = 'ChatAnthropic'; modelVar = 'claude'; envKey = 'ANTHROPIC_API_KEY'
  } else {
    pip = '#!pip install langchain-openai langchain -U'
    vendorImport = 'from langchain_openai import ChatOpenAI'
    chatClass = 'ChatOpenAI'; modelVar = 'gpt'; envKey = 'OPENAI_API_KEY'
  }

  // Shared imports (starts with a #! comment so it stays in the definitions
  // section). Includes the vendor import so the setup below can stay a clean
  // definition block that composes with print / variable assignment.
  let sharedImports = pip + '\n'
  if (hasMemory) sharedImports += 'from langgraph.checkpoint.memory import ' + memType + '\n'
  sharedImports +=
    'from langchain.agents import create_agent\n' +
    'from langchain.tools import tool\n' +
    'import os\n' +
    vendorImport
  Blockly.Python.definitions_['agent_shared_imports'] = sharedImports

  let tools = agentTools(block)

  let createArgs = 'model=' + modelVar + ', tools=' + tools
  if (hasMemory) createArgs += ', checkpointer=' + memType + '()'
  createArgs += ', system_prompt=' + sysprompt

  let invokeArgs = '{"messages": [{"role": "user", "content": ' + message + '}]}'
  if (hasMemory) invokeArgs += ', {"configurable": {"thread_id": ' + threadId + '}}'

  let setup =
    'API_KEY = ' + apiKey + '\n' +
    'os.environ["' + envKey + '"] = API_KEY\n' +
    modelVar + ' = ' + chatClass + '(model="' + model + '")\n\n' +
    'agent = create_agent(' + createArgs + ')\n\n' +
    'response = agent.invoke(' + invokeArgs + ')'

  let handle
  if (hasMemory) {
    setup += '\n' +
      "content = response['messages'][-1].content\n" +
      'if isinstance(content, list):\n' +
      '    resp = "".join(block["text"] for block in content if block.get("type") == "text")\n' +
      'else:\n' +
      '    resp = content'
    handle = 'resp'
  } else {
    handle = "response['messages'][-1].content"
  }

  return { defs: setup, handle: handle, standalone: setup + '\n' + handle }
}

Blockly.Python['agent'] = function(block) {
  return ragEmit(block, agentPieces(block), 'agent_setup')
}

// MCP Server: MCPServer instance + the connected functions as @mcp.tool defs.
function findProcedureDef(workspace, generatedName) {
  var blocks = workspace.getAllBlocks(false)
  for (var i = 0; i < blocks.length; i++) {
    var b = blocks[i]
    if (b.type === 'procedures_defreturn' || b.type === 'procedures_defnoreturn') {
      if (Blockly.Python.nameDB_.getName(b.getFieldValue('NAME'), Blockly.PROCEDURE_CATEGORY_NAME) === generatedName) return b
    }
  }
  return null
}
Blockly.Python['mcp_server'] = function(block) {
  let name = Blockly.Python.valueToCode(block, 'NAME', Blockly.Python.ORDER_ATOMIC) || '"<NAME_INPUT>"'
  let names = mcpToolNames(block)
  let defs = []
  for (let i = 0; i < names.length; i++) {
    let defBlock = findProcedureDef(block.workspace, names[i])
    if (defBlock) defs.push(mcpDefCode(defBlock))
  }
  let funcs = defs.length ? defs.join('\n\n') + '\n\n' : ''
  // Statement block (no output plug), so return a bare string.
  return '#!pip install mcp\n' +
    'from mcp.server.mcpserver import MCPServer\n' +
    'import os\n\n' +
    'PORT = int(os.environ.get("PORT", 8080))\n' +
    'mcp = MCPServer(' + name + ')\n\n' +
    funcs +
    'if __name__ == "__main__":\n' +
    '    mcp.run(transport="sse", host="0.0.0.0", port=PORT)\n'
}

// MCP Client: async agent that pulls its tools from an MCP server over SSE.
Blockly.Python['mcp_client'] = function(block) {
  let vendor = block.getFieldValue('VENDOR') || 'OpenAI'
  let model = block.getFieldValue('MODEL') || ''
  if (vendor === 'Google') model = model.replace(/^models\//, '')

  let name = Blockly.Python.valueToCode(block, 'NAME', Blockly.Python.ORDER_ATOMIC) || '"simple-mcp"'
  let url = Blockly.Python.valueToCode(block, 'URL', Blockly.Python.ORDER_ATOMIC) || '"<URL_INPUT>"'
  let apiKey = Blockly.Python.valueToCode(block, 'API_KEY', Blockly.Python.ORDER_ATOMIC) || '"your-api-key-here"'
  let sysprompt = Blockly.Python.valueToCode(block, 'SYS_PROMPT', Blockly.Python.ORDER_ATOMIC) || '"You are a helpful assistant"'
  let message = Blockly.Python.valueToCode(block, 'MESSAGE', Blockly.Python.ORDER_ATOMIC) || '"<MESSAGE>"'

  let pipVendor, vendorImport, chatClass, modelVar, envKey
  if (vendor === 'Google') {
    pipVendor = 'langchain_google_genai'
    vendorImport = 'from langchain_google_genai import ChatGoogleGenerativeAI'
    chatClass = 'ChatGoogleGenerativeAI'; modelVar = 'gemini'; envKey = 'GOOGLE_API_KEY'
  } else if (vendor === 'Anthropic') {
    pipVendor = 'langchain_anthropic'
    vendorImport = 'from langchain_anthropic import ChatAnthropic'
    chatClass = 'ChatAnthropic'; modelVar = 'claude'; envKey = 'ANTHROPIC_API_KEY'
  } else {
    pipVendor = 'langchain_openai'
    vendorImport = 'from langchain_openai import ChatOpenAI'
    chatClass = 'ChatOpenAI'; modelVar = 'gpt'; envKey = 'OPENAI_API_KEY'
  }

  // main() returns the answer; asyncio.run(main()) is the block's value, so it
  // composes with print / variable assignment like the other blocks.
  let setup =
    '#pip install langchain_mcp_adapters ' + pipVendor + ' langchain\n\n' +
    'import asyncio\n' +
    'from langchain_mcp_adapters.client import MultiServerMCPClient\n' +
    vendorImport + '\n' +
    'from langchain.agents import create_agent\n' +
    'import os\n' +
    'API_KEY = ' + apiKey + '\n' +
    'os.environ["' + envKey + '"] = API_KEY\n\n' +
    'async def main():\n' +
    '    client = MultiServerMCPClient({' + name + ': {"url": ' + url + ', "transport": "sse"}})\n' +
    '    tools = await client.get_tools()\n' +
    '    ' + modelVar + ' = ' + chatClass + '(model="' + model + '")\n' +
    '    agent = create_agent(model=' + modelVar + ', tools=tools, system_prompt=' + sysprompt + ')\n' +
    '    response = await agent.ainvoke({"messages": [{"role": "user", "content": ' + message + '}]})\n' +
    '    content = response["messages"][-1].content\n' +
    '    if isinstance(content, list):\n' +
    '        return("".join(block["text"] for block in content if block.get("type") == "text"))\n' +
    '    else:\n' +
    '        return(content)'

  return ragEmit(block, {
    defs: setup,
    handle: 'asyncio.run(main())',
    standalone: setup + '\n\n' + 'asyncio.run(main())',
  }, 'mcp_client_setup')
}
