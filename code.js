/**
 * @license
 * Copyright 2012 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @fileoverview JavaScript for Blockly's Code demo.
 * @author fraser@google.com (Neil Fraser)
 */
'use strict';

/**
 * Create a namespace for the application.
 */
var Code = {};

/**
 * Lookup for names of supported languages.  Keys should be in ISO 639 format.
 */
Code.LANGUAGE_NAME = {
  'ar': 'العربية',
  'be-tarask': 'Taraškievica',
  'br': 'Brezhoneg',
  'ca': 'Català',
  'cs': 'Česky',
  'da': 'Dansk',
  'de': 'Deutsch',
  'el': 'Ελληνικά',
  'en': 'English',
  'es': 'Español',
  'et': 'Eesti',
  'fa': 'فارسی',
  'fr': 'Français',
  'he': 'עברית',
  'hrx': 'Hunsrik',
  'hu': 'Magyar',
  'ia': 'Interlingua',
  'is': 'Íslenska',
  'it': 'Italiano',
  'ja': '日本語',
  'kab': 'Kabyle',
  'ko': '한국어',
  'mk': 'Македонски',
  'ms': 'Bahasa Melayu',
  'nb': 'Norsk Bokmål',
  'nl': 'Nederlands, Vlaams',
  'oc': 'Lenga d\'òc',
  'pl': 'Polski',
  'pms': 'Piemontèis',
  'pt-br': 'Português Brasileiro',
  'ro': 'Română',
  'ru': 'Русский',
  'sc': 'Sardu',
  'sk': 'Slovenčina',
  'sr': 'Српски',
  'sv': 'Svenska',
  'ta': 'தமிழ்',
  'th': 'ภาษาไทย',
  'tlh': 'tlhIngan Hol',
  'tr': 'Türkçe',
  'uk': 'Українська',
  'vi': 'Tiếng Việt',
  'zh-hans': '简体中文',
  'zh-hant': '正體中文'
};

/**
 * List of RTL languages.
 */
Code.LANGUAGE_RTL = ['ar', 'fa', 'he', 'lki'];

/**
 * Blockly's main workspace.
 * @type {Blockly.WorkspaceSvg}
 */
Code.workspace = null;

/**
 * Extracts a parameter from the URL.
 * If the parameter is absent default_value is returned.
 * @param {string} name The name of the parameter.
 * @param {string} defaultValue Value to return if parameter not found.
 * @return {string} The parameter value or the default value if not found.
 */
Code.getStringParamFromUrl = function (name, defaultValue) {
  var val = location.search.match(new RegExp('[?&]' + name + '=([^&]+)'));
  return val ? decodeURIComponent(val[1].replace(/\+/g, '%20')) : defaultValue;
};

/**
 * Get the language of this user from the URL.
 * @return {string} User's language.
 */
Code.getLang = function () {
  var lang = Code.getStringParamFromUrl('lang', '');
  if (Code.LANGUAGE_NAME[lang] === undefined) {
    // Default to English.
    lang = 'en';
  }
  return lang;
};

/**
 * Is the current language (Code.LANG) an RTL language?
 * @return {boolean} True if RTL, false if LTR.
 */
Code.isRtl = function () {
  return Code.LANGUAGE_RTL.indexOf(Code.LANG) != -1;
};

/**
 * Load blocks saved on App Engine Storage or in session/local storage.
 * @param {string} defaultXml Text representation of default blocks.
 */
Code.loadBlocks = function (defaultXml) {
  try {
    var loadOnce = window.sessionStorage.loadOnceBlocks;
  } catch (e) {
    // Firefox sometimes throws a SecurityError when accessing sessionStorage.
    // Restarting Firefox fixes this, so it looks like a bug.
    var loadOnce = null;
  }
  if ('BlocklyStorage' in window && window.location.hash.length > 1) {
    // An href with #key trigers an AJAX call to retrieve saved blocks.
    BlocklyStorage.retrieveXml(window.location.hash.substring(1));
  } else if (loadOnce) {
    // Language switching stores the blocks during the reload.
    delete window.sessionStorage.loadOnceBlocks;
    var xml = Blockly.Xml.textToDom(loadOnce);
    Blockly.Xml.domToWorkspace(xml, Code.workspace);
  } else if (defaultXml) {
    // Load the editor with default starting blocks.
    var xml = Blockly.Xml.textToDom(defaultXml);
    Blockly.Xml.domToWorkspace(xml, Code.workspace);
  } else if ('BlocklyStorage' in window) {
    // Restore saved blocks in a separate thread so that subsequent
    // initialization is not affected from a failed load.
    window.setTimeout(BlocklyStorage.restoreBlocks, 0);
  }
};

/**
 * Save the blocks and reload with a different language.
 */
Code.changeLanguage = function () {
  // Store the blocks for the duration of the reload.
  // MSIE 11 does not support sessionStorage on file:// URLs.
  if (window.sessionStorage) {
    var xml = Blockly.Xml.workspaceToDom(Code.workspace);
    var text = Blockly.Xml.domToText(xml);
    window.sessionStorage.loadOnceBlocks = text;
  }

  var languageMenu = document.getElementById('languageMenu');
  var newLang = encodeURIComponent(
    languageMenu.options[languageMenu.selectedIndex].value);
  var search = window.location.search;
  if (search.length <= 1) {
    search = '?lang=' + newLang;
  } else if (search.match(/[?&]lang=[^&]*/)) {
    search = search.replace(/([?&]lang=)[^&]*/, '$1' + newLang);
  } else {
    search = search.replace(/\?/, '?lang=' + newLang + '&');
  }

  window.location = window.location.protocol + '//' +
    window.location.host + window.location.pathname + search;
};

/**
 * Changes the output language by clicking the tab matching
 * the selected language in the codeMenu.
 */
Code.changeCodingLanguage = function () {
  var codeMenu = document.getElementById('code_menu');
  Code.tabClick(codeMenu.options[codeMenu.selectedIndex].value);
}

/**
 * Bind a function to a button's click event.
 * On touch enabled browsers, ontouchend is treated as equivalent to onclick.
 * @param {!Element|string} el Button element or ID thereof.
 * @param {!Function} func Event handler to bind.
 */
Code.bindClick = function (el, func) {
  if (typeof el == 'string') {
    el = document.getElementById(el);
  }
  el.addEventListener('click', func, true);
  el.addEventListener('touchend', func, true);
};

/**
 * Load the Prettify CSS and JavaScript.
 */
Code.importPrettify = function () {
  var script = document.createElement('script');
  // rawgit.com was shut down in 2019; jsDelivr serves the same file.
  script.setAttribute('src', 'https://cdn.jsdelivr.net/gh/google/code-prettify@master/loader/run_prettify.js');
  document.head.appendChild(script);
};

/**
 * Compute the absolute coordinates and dimensions of an HTML element.
 * @param {!Element} element Element to match.
 * @return {!Object} Contains height, width, x, and y properties.
 * @private
 */
Code.getBBox_ = function (element) {
  var height = element.offsetHeight;
  var width = element.offsetWidth;
  var x = 0;
  var y = 0;
  do {
    x += element.offsetLeft;
    y += element.offsetTop;
    element = element.offsetParent;
  } while (element);
  return {
    height: height,
    width: width,
    x: x,
    y: y
  };
};

/**
 * User's language (e.g. "en").
 * @type {string}
 */
Code.LANG = Code.getLang();

/**
 * List of tab names.
 * @private
 */
Code.TABS_ = ['blocks', 'python', 'R', 'Node', 'Julia'];

/**
 * List of tab names with casing, for display in the UI.
 * @private
 */
Code.TABS_DISPLAY_ = [
  'Blocks', 'Python', 'R', 'Node', 'Julia'
];

Code.selected = 'blocks';

/**
 * Switch the visible pane when a tab is clicked.
 * @param {string} clickedName Name of tab clicked.
 */
Code.tabClick = function (clickedName) {
  // If the XML tab was open, save and render the content.
  /*if (document.getElementById('tab_xml').classList.contains('tabon')) {
    var xmlTextarea = document.getElementById('content_xml');
    var xmlText = xmlTextarea.value;
    var xmlDom = null;
    try {
      xmlDom = Blockly.Xml.textToDom(xmlText);
    } catch (e) {
      var q =
          window.confirm(MSG['badXml'].replace('%1', e));
      if (!q) {
        // Leave the user on the XML tab.
        return;
      }
    }
    if (xmlDom) {
      Code.workspace.clear();
      Blockly.Xml.domToWorkspace(xmlDom, Code.workspace);
    }
  }*/

  if (document.getElementById('tab_blocks').classList.contains('tabon')) {
    Code.workspace.setVisible(false);
  }
  // Deselect all tabs and hide all panes.
  for (var i = 0; i < Code.TABS_.length; i++) {
    var name = Code.TABS_[i];
    var tab = document.getElementById('tab_' + name);
    tab.classList.add('taboff');
    tab.classList.remove('tabon');
    document.getElementById('content_' + name).style.visibility = 'hidden';
  }

  // Select the active tab.
  Code.selected = clickedName;
  var selectedTab = document.getElementById('tab_' + clickedName);
  selectedTab.classList.remove('taboff');
  selectedTab.classList.add('tabon');
  // Show the selected pane.
  document.getElementById('content_' + clickedName).style.visibility =
    'visible';
  Code.renderContent();
  // The code menu tab is on if the blocks tab is off.
  var codeMenuTab = document.getElementById('tab_code');
  if (clickedName == 'blocks') {
    Code.workspace.setVisible(true);
    codeMenuTab.className = 'taboff';
  } else {
    codeMenuTab.className = 'tabon';
  }
  // Sync the menu's value with the clicked tab value if needed.
  var codeMenu = document.getElementById('code_menu');
  for (var i = 0; i < codeMenu.options.length; i++) {
    if (codeMenu.options[i].value == clickedName) {
      codeMenu.selectedIndex = i;
      break;
    }
  }
  Blockly.svgResize(Code.workspace);
};

/**
 * Populate the currently selected pane with content generated from the blocks.
 */
Code.renderContent = function () {
  var content = document.getElementById('content_' + Code.selected);
  // Initialize the pane.
  if (content.id == 'content_xml') {
    var xmlTextarea = document.getElementById('content_xml');
    var xmlDom = Blockly.Xml.workspaceToDom(Code.workspace);
    var xmlText = Blockly.Xml.domToPrettyText(xmlDom);
    xmlTextarea.value = xmlText;
    xmlTextarea.focus();
  } else if (content.id == 'content_javascript') {
    Code.attemptCodeGeneration(Blockly.JavaScript);
  } else if (content.id == 'content_python') {
    Code.attemptCodeGeneration(Blockly.Python);
  } else if (content.id == 'content_php') {
    Code.attemptCodeGeneration(Blockly.PHP);
  } else if (content.id == 'content_dart') {
    Code.attemptCodeGeneration(Blockly.Dart);
  } else if (content.id == 'content_lua') {
    Code.attemptCodeGeneration(Blockly.Lua);
  } else if (content.id == 'content_R') {
    Code.attemptCodeGeneration(Blockly.R);
  } else if (content.id == 'content_Node') {
    Code.attemptCodeGeneration(Blockly.Node);
  } else if (content.id == 'content_Julia') {
    Code.attemptCodeGeneration(Blockly.Julia);
  }
  if (typeof PR == 'object') {
    PR.prettyPrint();
  }
};

/**
 * Attempt to generate the code and display it in the UI, pretty printed.
 * @param generator {!Blockly.Generator} The generator to use.
 */

Code.attemptCodeGeneration = function (generator) {
  var content = document.getElementById('content_' + Code.selected);
  content.textContent = '';
  if (Code.checkAllGeneratorFunctionsDefined(generator)) {
    var code = ''

    // import R dplyr library
    if (Code.selected == 'R') {

      let workspaceBlocksType = []
      workspace.getAllBlocks(false).forEach(element => {
        workspaceBlocksType.push(element.type)
      })

      let dplyrBlocks = ['select', 'headTail', 'aggFunc', 'groupby', 'filter', 'train_test_split', 'dummies']
      let readrBlock = ['read', 'load']
      let tibbleBlocks = ['dataframe_dic']
      let ggplot2Blocks = ['lineGraph', 'pieGraph', 'barGraph', 'boxplotGraph', 'scatterGraph']
      let classBlocks = ['knn_model']
      let e1071Blocks = ['naive_bayes_model']
      let rpartBlocks = ['decision_tree_model']
      let neuralnetBlocks = ['neural_network_model']
      let clusterBlocks = ['kmeans']
      let sqlBlocks = ['db_connection', 'db_select']

      const hasBlockInWorkspace = blockName => workspaceBlocksType.includes(blockName)

      let importClass = classBlocks.some(hasBlockInWorkspace)
      importClass ? code += 'install.packages("class")\nlibrary(class)\n' : ''
      
      let importDplyr = dplyrBlocks.some(hasBlockInWorkspace)
      importDplyr ? code += 'install.packages("dplyr")\nlibrary("dplyr")\n' : ''
      
      let importTibble = tibbleBlocks.some(hasBlockInWorkspace)
      importTibble ? code += 'install.packages("tibble")\nlibrary("tibble")\n' : ''
      
      let importE1071 = e1071Blocks.some(hasBlockInWorkspace)
      importE1071 ? code += 'install.packages("e1071",repos = "http://cran.us.r-project.org")\nlibrary(e1071)\n' : ''
      
      let importGgplot2 = ggplot2Blocks.some(hasBlockInWorkspace)
      importGgplot2 ? code += 'install.packages("ggplot2")\nlibrary(ggplot2)\n' : ''
      
      let importReadr = readrBlock.some(hasBlockInWorkspace)
      importReadr ? code += 'install.packages("readr")\nlibrary(readr)\n' : ''
      
      let importRpart = rpartBlocks.some(hasBlockInWorkspace)
      importRpart ? code += 'install.packages("rpart")\ninstall.packages("rpart.plot")\nlibrary(rpart)\nlibrary(rpart.plot)\n' : ''
      
      let importNeural = neuralnetBlocks.some(hasBlockInWorkspace)
      importNeural ? code += 'install.packages("neuralnet")\nlibrary("neuralnet")\n' : ''
      
      let importCluster = clusterBlocks.some(hasBlockInWorkspace)
      importCluster ? code += 'install.packages("cluster",repos = "http://cran.us.r-project.org")\nlibrary(cluster)\n' : ''
      
      let importMySQL = sqlBlocks.some(hasBlockInWorkspace)
      importMySQL ? code += 'install.packages("RMySQL")\nlibrary(RMySQL)\n' : ''

    }

    // imports python
    if (Code.selected == 'python') {

      let workspaceBlocksType = []
      workspace.getAllBlocks(false).forEach(element => {
        workspaceBlocksType.push(element.type)
        
        // check if neural network block is connected to score and import accuracy_score if it's true
        if(element.type == 'neural_network_model'){
          if(element.getParent().type == "score"){
            code += 'from sklearn.metrics import accuracy_score\n'
          }
          if(element.getParent().type == "variables_set"){
            var aux = element.getParent().getField('VAR').getText()
            for (var item of workspace.getAllBlocks(false)) {
              if(item.type == 'score'){
                if(item.getInputTargetBlock('model').type == 'variables_get'){
                  if(item.getInputTargetBlock('model').getField("VAR").getText() == aux){
                    code += 'from sklearn.metrics import accuracy_score\n'
                  }
                }
              }
            }
          }
        }
        
      })

      var pandasBlocks = ['read', 'dataframe_dic', 'load', 'frequency', 'quartis', 'db_select', 'factorize']
      var numpyBlocks = ['linear_regression_model', 'logistic_regression_model', 'knn_model', 'knn_model', 'naive_bayes_model', 'decision_tree_model', 'neural_network_model', 'kmeans']
      var seabornBlocks = ['boxplotGraph', 'lineGraph', 'barGraph', 'histogramGraph', 'scatterGraph']
      var matplotBlocks = ['pieGraph']
      var metricsBlock = ['accuracy']
      var confusion_matrix = ['confusionMatrix']
      var precision_recall = ['precisionRecall']
      var R2 = ['r2']
      var lr = ['linear_regression_model']
      var logreg = ['logistic_regression_model']
      let train_testBlocks = ['train_test_split']
      let knn = ['knn_model']
      let nb = ['naive_bayes_model']
      var decisionTree = ['decision_tree_model']
      var nn = ['neural_network_model']
      var kmeans = ['kmeans']
      var mysql = ['db_connection']

      const hasBlockInWorkspace = blockName => workspaceBlocksType.includes(blockName)

      let importPandas = pandasBlocks.some(hasBlockInWorkspace)
      importPandas ? code += 'import pandas as pd\n' : ''

      let importNumpy = numpyBlocks.some(hasBlockInWorkspace)
      importNumpy ? code += 'import numpy as np\n' : ''
      
      let importSeaborn = seabornBlocks.some(hasBlockInWorkspace)
      importSeaborn ? code += 'import seaborn as sns\n' : ''
      
      let importMatplot = matplotBlocks.some(hasBlockInWorkspace)
      importMatplot ? code += 'import matplotlib.pyplot as plt\n' : ''
      
      let importAccuracy = metricsBlock.some(hasBlockInWorkspace)
      importAccuracy ? code += 'from sklearn.metrics import accuracy_score\n' : ''
      
      let importConfusion = confusion_matrix.some(hasBlockInWorkspace)
      importConfusion ? code += 'from sklearn.metrics import confusion_matrix\n' : ''
      
      let importPrecision = precision_recall.some(hasBlockInWorkspace)
      importPrecision ? code += 'from sklearn.metrics import classification_report\n' : ''
      
      let importR2 = R2.some(hasBlockInWorkspace)
      importR2 ? code += 'from sklearn import metrics\n' : ''
      
      let importLR = lr.some(hasBlockInWorkspace)
      importLR ? code += 'from sklearn.linear_model import LinearRegression\n' : ''
      
      let importLogReg = logreg.some(hasBlockInWorkspace)
      importLogReg ? code += 'from sklearn.linear_model import LogisticRegression\n' : ''
      
      let importTrain = train_testBlocks.some(hasBlockInWorkspace)
      importTrain ? code += 'from sklearn.model_selection import train_test_split\n' : ''
      
      let importKnn = knn.some(hasBlockInWorkspace)
      importKnn ? code += 'from sklearn.neighbors import KNeighborsClassifier\n' : ''
      
      let importNB = nb.some(hasBlockInWorkspace)
      importNB ? code += 'from sklearn.naive_bayes import MultinomialNB\n' : ''
      
      let importDecisionTree = decisionTree.some(hasBlockInWorkspace)
      importDecisionTree ? code += 'from sklearn.tree import DecisionTreeClassifier\nfrom sklearn.tree import export_graphviz\nfrom graphviz import Source\n' : ''
      
      let importNN = nn.some(hasBlockInWorkspace)
      importNN ? code += 'import tensorflow\nfrom tensorflow import keras\n' : ''
      
      let importKMeans = kmeans.some(hasBlockInWorkspace)
      importKMeans ? code += 'from sklearn.cluster import KMeans\n' : ''
      
      let importpymysql = mysql.some(hasBlockInWorkspace)
      importpymysql ? code += '!pip install pymysql\nfrom sqlalchemy import create_engine\nimport pymysql\n' : ''
    }

    code += generator.workspaceToCode(Code.workspace);

    if(Code.selected == 'Node'){
      let workspaceBlocksType = []
      workspace.getAllBlocks(false).forEach(element => {
        workspaceBlocksType.push(element.type)      
      })

      let mljsBlocks = ['linear_regression_model', 'logistic_regression_model', 'knn_model','naive_bayes_model','decision_tree_model','neural_network_model','kmeans', 'confusionMatrix', 'precisionRecall']

      let plotBlocks = ['lineGraph','pieGraph','barGraph','histogramGraph','boxplotGraph','scatterGraph','tableViewGraph', 'mapGraph', 'heatMap']

      let danfoBlocks = ['read','dataframe_dic','select','load','headTail','groupby','aggFunc','filter','train_test_split','selector_train_test_split']

      let logRegBlock = ['logistic_regression_model']

      let inputBlock = ['load']

      let trainTestSplitBlock = ['train_test_split']

      let corrBlock = ['correlation']

      const hasBlockInWorkspace = blockName => workspaceBlocksType.includes(blockName)
      
      let importMljs = mljsBlocks.some(hasBlockInWorkspace)
      let importPlotly = plotBlocks.some(hasBlockInWorkspace)
      let importDanfo = danfoBlocks.some(hasBlockInWorkspace)
      let importInput = inputBlock.some(hasBlockInWorkspace)
      let importLogReg = logRegBlock.some(hasBlockInWorkspace)
      let importTrainTestSplit = trainTestSplitBlock.some(hasBlockInWorkspace)
      let importSS = corrBlock.some(hasBlockInWorkspace)

      

      function NodeImports() {
        var text = '<!--\n'

        var unique = workspaceBlocksType.filter((value, index, array) => array.indexOf(value) === index);
        for(let item of unique){
          switch (item) {
            case 'linear_regression_model':
              text += '  npm install --save ml-regression-multivariate-linear\n'
              break
              
            case 'logistic_regression_model':
              text += '  npm i ml-logistic-regression\n'
              break
              
            case 'knn_model':
              text += '  npm i ml-knn\n'
              break
              
            case 'naive_bayes_model':
              text += '  npm install ml-naivebayes\n'
              break
              
            case 'decision_tree_model':
              text += '  npm i ml-cart\n'
              break
              
            case 'neural_network_model':
              text += '  npm i ml-fnn\n'
              break
              
            case 'kmeans':
              text += '  npm i ml-kmeans\n'
              break
              
            case 'confusionMatrix':
              text += '  npm install --save ml-confusion-matrix\n'
              break

            case 'train_test_split':
              text += '  npm install --save train-test-split\n'
              break
            }
          }
        importDanfo ? text += '  npm install danfojs\n' : ''
        importPlotly ? text += '  npm install plotly.js-dist\n' : ''
        text += '-->'
        return text
      }

      // The HTML shell below exists for the browser-side blocks (danfo, plotly,
      // ml.js). The RAG blocks emit Node code — npm installs and ESM imports,
      // which a browser <script> tag cannot run — so when any of them is in the
      // workspace the JavaScript tab shows the plain generated code instead,
      // the same way the Python tab does.
      let ragBlocks = ['content_model', 'content_message', 'embedding_model', 'documents',
        'docs_embeddings', 'docs_chunks', 'vector_store', 'similarity_search',
        'store_documents', 'agent', 'agent_memory', 'mcp_server', 'mcp_client']
      let hasRagBlock = ragBlocks.some(hasBlockInWorkspace)

      if (!hasRagBlock) {
      code = `${NodeImports()}\n<html>
  <head>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/mathjs/11.5.1/math.js"></script>
    ${importDanfo ? '<script src="https://cdn.jsdelivr.net/npm/danfojs@1.1.2/lib/bundle.min.js"></script>' : ''}
    ${importPlotly ? '<script src="https://cdn.plot.ly/plotly-2.12.1.min.js"></script>' : ''}
    ${importMljs ? '<script src="https://www.lactame.com/lib/ml/6.0.0/ml.min.js"></script>' : ''}
    ${importLogReg ? '<script src="http://quant-research.group/ml-logreg.js"></script>' : ''}
    ${importTrainTestSplit ? '<script src="https://quant-research.group/train-test-split.js"></script>' : ''}
    ${importSS ? '  <script src="https://cdnjs.cloudflare.com/ajax/libs/simple-statistics/7.1.0/simple-statistics.min.js"></script>' : ''}
  </head>
  <body>
    ${importInput ? '<input type="file" id="input-file"/>' : ''}
    <div id="plot"></div>
    <script>\n${generator.prefixLines(generator.workspaceToCode(Code.workspace), this.INDENT = "      ")}
    </script>
  </body>
</html>`
      }
    }


    content.textContent = code;
    // Remove the 'prettyprinted' class, so that Prettify will recalculate.
    content.className = content.className.replace('prettyprinted', '');
  }
};

/**
 * Check whether all blocks in use have generator functions.
 * @param generator {!Blockly.Generator} The generator to use.
 */
Code.checkAllGeneratorFunctionsDefined = function (generator) {
  var blocks = Code.workspace.getAllBlocks(false);
  var missingBlockGenerators = [];
  for (var i = 0; i < blocks.length; i++) {
    var blockType = blocks[i].type;
    if (!generator[blockType]) {
      if (missingBlockGenerators.indexOf(blockType) == -1) {
        missingBlockGenerators.push(blockType);
      }
    }
  }

  var valid = missingBlockGenerators.length == 0;
  if (!valid) {
    var msg = 'The generator code for the following blocks not specified for ' +
      generator.name_ + ':\n - ' + missingBlockGenerators.join('\n - ');
    Blockly.alert(msg);  // Assuming synchronous. No callback.
  }
  return valid;
};

/**
 * Initialize Blockly.  Called on page load.
 */
Code.init = function () {
  Code.initLanguage();

  var rtl = Code.isRtl();
  var container = document.getElementById('content_area');
  var onresize = function (e) {
    var bBox = Code.getBBox_(container);
    for (var i = 0; i < Code.TABS_.length; i++) {
      var el = document.getElementById('content_' + Code.TABS_[i]);
      el.style.top = bBox.y + 'px';
      el.style.left = bBox.x + 'px';
      // Height and width need to be set, read back, then set again to
      // compensate for scrollbars.
      el.style.height = bBox.height + 'px';
      el.style.height = (2 * bBox.height - el.offsetHeight) + 'px';
      el.style.width = bBox.width + 'px';
      el.style.width = (2 * bBox.width - el.offsetWidth) + 'px';
    }
    // Make the 'Blocks' tab line up with the toolbox.
    if (Code.workspace && Code.workspace.getToolbox().width) {
      document.getElementById('tab_blocks').style.minWidth =
        (Code.workspace.getToolbox().width - 38) + 'px';
      // Account for the 19 pixel margin and on each side.
    }
  };
  window.addEventListener('resize', onresize, false);

  // The toolbox XML specifies each category name using Blockly's messaging
  // format (eg. `<category name="%{BKY_CATLOGIC}">`).
  // These message keys need to be defined in `Blockly.Msg` in order to
  // be decoded by the library. Therefore, we'll use the `MSG` dictionary that's
  // been defined for each language to import each category name message
  // into `Blockly.Msg`.
  // TODO: Clean up the message files so this is done explicitly instead of
  // through this for-loop.
  for (var messageKey in MSG) {
    if (messageKey.indexOf('cat') == 0) {
      Blockly.Msg[messageKey.toUpperCase()] = MSG[messageKey];
    }
  }

  // Construct the toolbox XML, replacing translated variable names.
  var toolboxText = document.getElementById('toolbox').outerHTML;
  toolboxText = toolboxText.replace(/(^|[^%]){(\w+)}/g,
    function (m, p1, p2) { return p1 + MSG[p2]; });
  var toolboxXml = Blockly.Xml.textToDom(toolboxText);

  Code.workspace = Blockly.inject('content_blocks',
    {
      grid:
      {
        spacing: 25,
        length: 3,
        colour: '#ccc',
        snap: true
      },
      media: 'blockly/media/',
      rtl: rtl,
      toolbox: toolboxXml,
      zoom:
      {
        controls: true,
        wheel: true
      }
    });

  // Add to reserved word list: Local variables in execution environment (runJS)
  // and the infinite loop detection function.
  Blockly.JavaScript.addReservedWords('code,timeouts,checkTimeout');

  Code.loadBlocks('');

  if ('BlocklyStorage' in window) {
    // Hook a save function onto unload.
    BlocklyStorage.backupOnUnload(Code.workspace);
  }

  Code.tabClick(Code.selected);

  Code.bindClick('trashButton',
    function () { Code.discard(); Code.renderContent(); });
  Code.bindClick('runButton', Code.runJS);
  // Disable the link button if page isn't backed by App Engine storage.
  var linkButton = document.getElementById('linkButton');
  if ('BlocklyStorage' in window) {
    BlocklyStorage['HTTPREQUEST_ERROR'] = MSG['httpRequestError'];
    BlocklyStorage['LINK_ALERT'] = MSG['linkAlert'];
    BlocklyStorage['HASH_ERROR'] = MSG['hashError'];
    BlocklyStorage['XML_ERROR'] = MSG['xmlError'];
    Code.bindClick(linkButton,
      function () { BlocklyStorage.link(Code.workspace); });
  } else if (linkButton) {
    linkButton.className = 'disabled';
  }

  for (var i = 0; i < Code.TABS_.length; i++) {
    var name = Code.TABS_[i];
    Code.bindClick('tab_' + name,
      function (name_) { return function () { Code.tabClick(name_); }; }(name));
  }
  Code.bindClick('tab_code', function (e) {
    if (e.target !== document.getElementById('tab_code')) {
      // Prevent clicks on child codeMenu from triggering a tab click.
      return;
    }
    Code.changeCodingLanguage();
  });

  onresize();
  Blockly.svgResize(Code.workspace);

  // Lazy-load the syntax-highlighting.
  window.setTimeout(Code.importPrettify, 1);
};

/**
 * Initialize the page language.
 */
Code.initLanguage = function () {
  // Set the HTML's language and direction.
  var rtl = Code.isRtl();
  document.dir = rtl ? 'rtl' : 'ltr';
  document.head.parentElement.setAttribute('lang', Code.LANG);

  // Sort languages alphabetically.
  var languages = [];
  for (var lang in Code.LANGUAGE_NAME) {
    languages.push([Code.LANGUAGE_NAME[lang], lang]);
  }
  var comp = function (a, b) {
    // Sort based on first argument ('English', 'Русский', '简体字', etc).
    if (a[0] > b[0]) return 1;
    if (a[0] < b[0]) return -1;
    return 0;
  };
  languages.sort(comp);
  // Populate the language selection menu.
  var languageMenu = document.getElementById('languageMenu');
  languageMenu.options.length = 0;
  for (var i = 0; i < languages.length; i++) {
    var tuple = languages[i];
    var lang = tuple[tuple.length - 1];
    var option = new Option(tuple[0], lang);
    if (lang == Code.LANG) {
      option.selected = true;
    }
    languageMenu.options.add(option);
  }
  languageMenu.addEventListener('change', Code.changeLanguage, true);

  // Populate the coding language selection menu.
  var codeMenu = document.getElementById('code_menu');
  codeMenu.options.length = 0;
  for (var i = 1; i < Code.TABS_.length; i++) {
    codeMenu.options.add(new Option(Code.TABS_DISPLAY_[i], Code.TABS_[i]));
  }
  codeMenu.addEventListener('change', Code.changeCodingLanguage);

  // Inject language strings.
  //document.title += ' ' + MSG['title'];
  //document.getElementById('title').textContent = MSG['title'];
  document.getElementById('tab_blocks').textContent = MSG['blocks'];

  document.getElementById('linkButton').title = MSG['linkTooltip'];
  document.getElementById('runButton').title = MSG['runTooltip'];
  document.getElementById('trashButton').title = MSG['trashTooltip'];
};

/**
 * Execute the user's code.
 * Just a quick and dirty eval.  Catch infinite loops.
 */
Code.runJS = function () {
  // Vector Store on its own needs Node packages, so Play shows the JavaScript
  // tab's code in a plain alert instead of running it. Store Docs and Similarity
  // Search run in the browser against Chroma's REST API.
  var types = Code.workspace.getAllBlocks(false).map(function (block) {
    return block.type;
  });

  // An MCP server is a long-running Node program, so it cannot run in a page.
  if (types.indexOf('mcp_server') !== -1) {
    alert("MCP servers can't run in the browser. Copy the code from the JavaScript tab and run it locally with Node.");
    return;
  }

  var usesChroma = types.indexOf('store_documents') !== -1 || types.indexOf('similarity_search') !== -1;
  if (types.indexOf('vector_store') !== -1 && !usesChroma) {
    alert('RUN IN NODE\n\n' + Blockly.Node.workspaceToCode(Code.workspace));
    return;
  }

  var isRag = Code.workspace.getAllBlocks(false).some(function (block) {
    return RAG_BLOCK_TYPES_JavaScript.indexOf(block.type) !== -1;
  });
  if (isRag) {
    Code.runModule(Blockly.JavaScript.workspaceToCode(Code.workspace));
    return;
  }

  Blockly.JavaScript.INFINITE_LOOP_TRAP = 'checkTimeout();\n';
  var timeouts = 0;
  var checkTimeout = function () {
    if (timeouts++ > 1000000) {
      throw MSG['timeout'];
    }
  };
  var code = Blockly.JavaScript.workspaceToCode(Code.workspace);
  Blockly.JavaScript.INFINITE_LOOP_TRAP = null;
  try {
    eval(code);
  } catch (e) {
    alert(MSG['badCode'].replace('%1', e));
  }
};

/**
 * Execute generated code that uses import or await, which eval cannot run.
 * Loads it as a module and shows what it logs or alerts in the Output box.
 */
Code.runModule = function (code) {
  if (Code.moduleRunning) {
    return;
  }
  Code.moduleRunning = true;

  // The Documents block waits for a PDF from this picker.
  var picker = document.getElementById('pdfInput');
  var needsPdf = code.indexOf('"pdfInput"') !== -1;
  picker.value = '';
  picker.style.display = needsPdf ? 'block' : 'none';
  Code.showOutput(needsPdf ? 'Choose a PDF file above.' : 'Running...');
  picker.onchange = function () {
    Code.showOutput('Running...');
  };

  var lines = [];
  var realLog = console.log;
  var realAlert = window.alert;
  var show = function (args) {
    lines.push(Array.prototype.map.call(args, Code.outputText).join(' '));
    Code.showOutput(lines.join('\n'));
  };
  console.log = function () {
    realLog.apply(console, arguments);
    show(arguments);
  };
  window.alert = function () {
    show(arguments);
  };

  var url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
  var finish = function () {
    console.log = realLog;
    window.alert = realAlert;
    picker.style.display = 'none';
    URL.revokeObjectURL(url);
    Code.moduleRunning = false;
  };
  import(url).then(function () {
    finish();
    if (!lines.length) {
      Code.showOutput('Finished with no output.');
    }
  }, function (e) {
    finish();
    lines.push('Error: ' + (e && e.message ? e.message : e));
    Code.showOutput(lines.join('\n'));
  });
};

/**
 * Text for one console.log argument.
 */
Code.outputText = function (value) {
  // A vector stays on one flowing block; anything else is indented.
  if (Array.isArray(value) && value.every(function (n) { return typeof n === 'number'; })) {
    return JSON.stringify(value);
  }
  return typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value);
};

/**
 * Open the Output box with the given text.
 */
Code.showOutput = function (text) {
  document.getElementById('outputText').textContent = text;
  document.getElementById('outputBox').style.display = 'block';
};

/**
 * Discard all blocks from the workspace.
 */
Code.discard = function () {
  var count = Code.workspace.getAllBlocks(false).length;
  if (count < 2 ||
    window.confirm(Blockly.Msg['DELETE_ALL_BLOCKS'].replace('%1', count))) {
    Code.workspace.clear();
    if (window.location.hash) {
      window.location.hash = '';
    }
  }
};

// Load the Code demo's language strings.
document.write('<script src="msg/' + Code.LANG + '.js"></script>\n');
// Load Blockly's language strings.
document.write('<script src="blockly/msg/js/' + Code.LANG + '.js"></script>\n');

window.addEventListener('load', Code.init);
