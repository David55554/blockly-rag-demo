function RgetLayout(block){
  const layoutBlock = block.getInputTargetBlock('layout');
  if(layoutBlock && layoutBlock.type === 'layout'){
     
    var values = new Array(layoutBlock.itemCount_);
    for (var i = 0; i < layoutBlock.itemCount_; i++) {
      values[i] = Blockly.R.valueToCode(layoutBlock, 'ADD' + i,
      Blockly.R.ORDER_NONE) || 'NULL';
    };
    let keys = [];
    for(var i = 0; i < layoutBlock.inputList.length; i++){
      keys.push(layoutBlock.inputList[i].fieldRow[1].value_);
    }
  
    let x = '';
    let y = '';
    let title = '';
    if(keys.indexOf('xaxis') >= 0){
      x = values[keys.indexOf('xaxis')];
    }
    else if(keys.indexOf('x') >= 0){
      x = values[keys.indexOf('x')];
    }

    if(keys.indexOf('yaxis') >= 0){
      y = values[keys.indexOf('yaxis')];
    }
    else if(keys.indexOf('y') >= 0){
      y = values[keys.indexOf('y')];
    }

    if(keys.indexOf('title') >= 0){
      title = values[keys.indexOf('title')];
    }
 
    return `+ labs(title=${title},x =${x}, y = ${y})`;
  }

  return '';
}

function getXandYValues(block){
  var value_x = Blockly.R.valueToCode(block, 'x', Blockly.R.ORDER_MEMBER) || 'c()'
  var value_y = Blockly.R.valueToCode(block, 'y', Blockly.R.ORDER_MEMBER) || 'c()'

  var x_block = block.getInputTargetBlock('x')
  if(x_block && x_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.R.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === value_x){
          x_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }
  var y_block = block.getInputTargetBlock('y')
  if(y_block && y_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.R.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === value_y){
          y_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }
  return [x_block, y_block]
}

Blockly.R['lineGraph'] = function(block) {
  var value_x = Blockly.R.valueToCode(block, 'x', Blockly.R.ORDER_MEMBER) || 'c()'
  var value_y = Blockly.R.valueToCode(block, 'y', Blockly.R.ORDER_MEMBER) || 'c()'

  if(value_y == 'c()'){
    value_y = '' + value_x + '[2]'
    value_x = '' + value_x + '[1]'
  }else if(value_x == 'c()'){
    value_x = '' + value_y + '[1]'
    value_y = '' + value_y + '[2]'
  }

  var [x_block, y_block] = getXandYValues(block)

  let x = value_x
  let y = value_y

  if(x_block && x_block.type == "select"){
    aux = Blockly.R.valueToCode(x_block, 'ADD0', Blockly.R.ORDER_NONE) || 'NULL'
    x = aux.replace(/['"]+/g, '')
  }else if(x_block && x_block.type == "aggFunc"){
    let aux = x_block.getInputTargetBlock("dataframe")
    aux = Blockly.R.valueToCode(aux, 'by', Blockly.R.ORDER_NONE) || 'NULL'

    x = aux.replace(/['"]+/g, '')
    y = 'value'
  }
  if(y_block && y_block.type == "select"){
    aux = Blockly.R.valueToCode(y_block, 'ADD0', Blockly.R.ORDER_NONE) || 'NULL'
    y = aux.replace(/['"]+/g, '')
  }else if(y_block && y_block.type == "aggFunc"){
    let aux = y_block.getInputTargetBlock("dataframe")
    aux = Blockly.R.valueToCode(aux, 'by', Blockly.R.ORDER_NONE) || 'NULL'

    x = aux.replace(/['"]+/g, '')
    y = 'value'
  }

  if(y_block && y_block.type == "select"){
    let fieldList = new Array(y_block.itemCount_);
    for (var i = 0; i < y_block.itemCount_; i++) {
      fieldList[i] = Blockly.R.valueToCode(y_block, 'ADD' + i,
      Blockly.R.ORDER_NONE) || 'null';
    };

    if(fieldList.length > 1){
      
      var fields = JSON.stringify(fieldList).replace(/\[/g, 'c(')
      fields = fields.replace(/\]/g, ')')
      fields = fields.replace(/["]+/g, '')

      var df = Blockly.R.valueToCode(y_block, 'select', Blockly.R.ORDER_NONE) || '""'
      var code = 'df_melted <- melt(' + df + ', id.vars = "' + x + '", measure.vars = ' + fields + ')\n'

      return code += 'ggplot(df_melted, aes(x = ' + x + ', y = value, color = variable)) + geom_line(aes(group = variable))' + RgetLayout(block)

    }
  }


  var code = `ggplot(data.frame(${value_x}, ${value_y}),aes(x=${x}, y=${y}) ) + geom_line() ` + RgetLayout(block)

  return code
};

Blockly.R['pieGraph'] = function(block) {
  let value_x = Blockly.R.valueToCode(block, 'x', Blockly.R.ORDER_MEMBER) || 'c()'
  let value_y = Blockly.R.valueToCode(block, 'y', Blockly.R.ORDER_MEMBER) || 'c()'
  
  let child_x = value_x
  let child_y = value_y

  let [x_block, y_block] = getXandYValues(block)

  if(x_block && x_block.type == "select"){
    let aux = Blockly.R.valueToCode(x_block, 'ADD0', Blockly.R.ORDER_NONE) || 'NULL'
    child_x = aux.replace(/['"]+/g, '')
  }else if(x_block && x_block.type == "aggFunc"){
    let aux = x_block.getInputTargetBlock("dataframe")
    aux = Blockly.R.valueToCode(aux, 'by', Blockly.R.ORDER_NONE) || 'NULL'

    child_x = aux.replace(/['"]+/g, '')
    child_y = 'value'
  }

  if(y_block && y_block.type == "select"){
    let aux = Blockly.R.valueToCode(y_block, 'ADD0', Blockly.R.ORDER_NONE) || 'NULL'
    child_y = aux.replace(/['"]+/g, '')
  }else if(y_block && y_block.type == "aggFunc"){
    let aux = y_block.getInputTargetBlock("dataframe")
    aux = Blockly.R.valueToCode(aux, 'by', Blockly.R.ORDER_NONE) || 'NULL'

    child_x = aux.replace(/['"]+/g, '')
    child_y = 'value'
  }

  if(value_y == 'c()'){
    value_y = '(' + value_x + ')[2]'
    value_x = '(' + value_x + ')[1]'
  }else if(value_x == 'c()'){
    value_x = '(' + value_y + ')[1]'
    value_y = '(' + value_y + ')[2]'
  }

  let code = `ggplot(data.frame(${value_x}, ${value_y}), aes(x="", y=${child_y}, fill=${child_x})) + geom_bar(stat="identity", width=1, color="white") + coord_polar("y") + geom_text(aes(label = ${child_y}), position=position_stack(vjust = 0.5) )` + RgetLayout(block)

  return code
};

Blockly.R['barGraph'] = function(block) {
  var value_x = Blockly.R.valueToCode(block, 'x', Blockly.R.ORDER_MEMBER) || 'c()'
  var value_y = Blockly.R.valueToCode(block, 'y', Blockly.R.ORDER_MEMBER) || 'c()'

  let child_x = value_x
  let child_y = value_y

  let [x_block, y_block] = getXandYValues(block)

  if(x_block && x_block.type == "select"){
    let aux = Blockly.R.valueToCode(x_block, 'ADD0', Blockly.R.ORDER_NONE) || 'NULL'
    child_x = aux.replace(/['"]+/g, '')
  }else if(x_block && x_block.type == "aggFunc"){
    let aux = x_block.getInputTargetBlock("dataframe")
    aux = Blockly.R.valueToCode(aux, 'by', Blockly.R.ORDER_NONE) || 'NULL'

    child_x = aux.replace(/['"]+/g, '')
    child_y = 'value'
  }else if(x_block && x_block.type == "frequency"){
    value_y = 'var1 = names(' + value_x + ')'
    child_x = 'var1'
    child_y = value_x
  }

  if(y_block && y_block.type == "select"){
    let aux = Blockly.R.valueToCode(y_block, 'ADD0', Blockly.R.ORDER_NONE) || 'NULL'
    child_y = aux.replace(/['"]+/g, '')
  }else if(y_block && y_block.type == "aggFunc"){
    let aux = y_block.getInputTargetBlock("dataframe")
    aux = Blockly.R.valueToCode(aux, 'by', Blockly.R.ORDER_NONE) || 'NULL'

    child_x = aux.replace(/['"]+/g, '')
    child_y = 'value'
  }

  if(y_block && y_block.type == "select"){
    let fieldList = new Array(y_block.itemCount_);
    for (var i = 0; i < y_block.itemCount_; i++) {
      fieldList[i] = Blockly.R.valueToCode(y_block, 'ADD' + i,
      Blockly.R.ORDER_NONE) || 'null';
    };

    if(fieldList.length > 1){

      df = ''
      
      var fields = JSON.stringify(fieldList).replace(/\[/g, 'c(')
      fields = fields.replace(/\]/g, ')')
      fields = fields.replace(/["]+/g, '')

      df = Blockly.R.valueToCode(y_block, 'select', Blockly.R.ORDER_NONE) || '""'
      var code = 'df_melted <- melt(' + df + ', id.vars = "' + child_x + '", measure.vars = ' + fields + ')\n'

      return code += 'ggplot(df_melted, aes(x = ' + child_x + ', y = value, fill = variable)) + geom_bar(stat = "identity", position = "dodge")' + RgetLayout(block)

    }
  }

  

  var code = `ggplot(data.frame(${value_x}, ${value_y}),aes(x=${child_x},y=${child_y}),fill=${child_x}) + geom_bar(stat="identity") `+ RgetLayout(block)
  return code
};

Blockly.R['histogramGraph'] = function(block) {
  var value_x = Blockly.R.valueToCode(block, 'x', Blockly.R.ORDER_MEMBER) || 'c()'
  var bins = Blockly.R.valueToCode(block, 'y', Blockly.R.ORDER_MEMBER) || 'c()'
  
  let [x_block, y_block] = getXandYValues(block)

  let x = value_x
  if(x_block && x_block.type == "select"){
    let aux = Blockly.R.valueToCode(x_block, 'ADD0', Blockly.R.ORDER_NONE) || 'NULL'
    x = aux.replace(/['"]+/g, '')
  }else if(x_block && x_block.type == "aggFunc"){
    let aux = x_block.getInputTargetBlock("dataframe")
    aux = Blockly.R.valueToCode(aux, 'by', Blockly.R.ORDER_NONE) || 'NULL'
    x = aux.replace(/['"]+/g, '')
  }

  let code = `ggplot(data.frame(${value_x}), aes(${x})) + geom_histogram(bins=length(${bins})) ` + RgetLayout(block)

  return code
};

Blockly.R['boxplotGraph'] = function(block) {
  var value_x = Blockly.R.valueToCode(block, 'x', Blockly.R.ORDER_MEMBER) || 'c()'
  
  let [x_block, y_block] = getXandYValues(block)

  let x = value_x
  if(x_block && x_block.type == "select"){
    let aux = Blockly.R.valueToCode(x_block, 'ADD0', Blockly.R.ORDER_NONE) || 'NULL'
    x = aux.replace(/['"]+/g, '')
  }else if(x_block && x_block.type == "aggFunc"){
    let aux = x_block.getInputTargetBlock("dataframe")
    aux = Blockly.R.valueToCode(aux, 'by', Blockly.R.ORDER_NONE) || 'NULL'
    x = aux.replace(/['"]+/g, '')
  }

  let code = `ggplot(data.frame(${value_x}), aes(${x})) + geom_boxplot()` + RgetLayout(block)

  return code
};

Blockly.R['scatterGraph'] = function(block) {
  var value_x = Blockly.R.valueToCode(block, 'x', Blockly.R.ORDER_MEMBER) || 'c()'
  var value_y = Blockly.R.valueToCode(block, 'y', Blockly.R.ORDER_MEMBER) || 'c()'
  var colour = Blockly.R.valueToCode(block, 'colour', Blockly.R.ORDER_MEMBER) || 'c(1)'

  let child_x = value_x
  let child_y = value_y

  let [x_block, y_block] = getXandYValues(block)

  if(x_block && x_block.type == "select"){
    let aux = Blockly.R.valueToCode(x_block, 'ADD0', Blockly.R.ORDER_NONE) || 'NULL'
    child_x = aux.replace(/['"]+/g, '')
  }else if(x_block && x_block.type == "aggFunc"){
    let aux = x_block.getInputTargetBlock("dataframe")
    aux = Blockly.R.valueToCode(aux, 'by', Blockly.R.ORDER_NONE) || 'NULL'

    child_x = aux.replace(/['"]+/g, '')
    child_y = 'value'
  }

  if(y_block && y_block.type == "select"){
    let aux = Blockly.R.valueToCode(y_block, 'ADD0', Blockly.R.ORDER_NONE) || 'NULL'
    child_y = aux.replace(/['"]+/g, '')
  }else if(y_block && y_block.type == "aggFunc"){
    let aux = y_block.getInputTargetBlock("dataframe")
    aux = Blockly.R.valueToCode(aux, 'by', Blockly.R.ORDER_NONE) || 'NULL'

    child_x = aux.replace(/['"]+/g, '')
    child_y = 'value'
  }

  if(value_y == 'c()'){
    value_y = value_x + '[2]'
    value_x = value_x + '[1]'
  }else if(value_x == 'c()'){
    value_x = value_y + '[1]'
    value_y = value_y + '[2]'
  }

  var colour_block = block.getInputTargetBlock('colour')
  if(colour_block && colour_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.R.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === colour){
          colour_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  if(colour_block && colour_block.type == "kmeans"){
    colour = colour + '[1]'
  }

  let code = `ggplot(data.frame(${value_x}, ${value_y}),aes(x=${child_x}, y=${child_y}) ) + geom_point(aes(colour = factor(unlist(${colour})))) ` + RgetLayout(block)
  return code
};

Blockly.R['tableViewGraph'] = function(block) {
  const tableView = Blockly.R.valueToCode(block, 'tableView', Blockly.R.ORDER_MEMBER) || 'c()'
  return 'print(' + tableView + ')'
}

Blockly.R['mapGraph'] = function(block) {
  let country = block.getFieldValue('COUNTRY') || ''
  let location = Blockly.R.valueToCode(block, 'location', Blockly.R.ORDER_MEMBER) || '""';
  let values = Blockly.R.valueToCode(block, 'values', Blockly.R.ORDER_MEMBER) || '[]';
  let zoom = Blockly.R.valueToCode(block, 'zoom', Blockly.R.ORDER_MEMBER) || '5';

  let value_block = block.getInputTargetBlock('values')
  if(value_block && value_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.R.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === values){
          value_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  if(value_block && value_block.type == "select"){
    let df_block = value_block.getInputTargetBlock('select')
    const dataframe = Blockly.R.valueToCode(value_block, 'select', Blockly.R.ORDER_MEMBER) || 'c()';
    if(df_block && df_block.type === 'variables_get'){
      var myblocks = Blockly.mainWorkspace.getAllBlocks()
      for( var i=0; i < myblocks.length; i++){
        if(myblocks[i].type == 'variables_set'){
          var aux = Blockly.R.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
          if(aux === dataframe){
            df_block = myblocks[i].getInputTargetBlock('VALUE')
          }
        }
      }
    }
    if(df_block && df_block.type == "aggFunc"){
      values = values.replace(/'[^']*'/, "'value'");
    }
  }


  const geo = new Map()
  geo.set("usa", {
    geojson: "https://raw.githubusercontent.com/lcbjrrr/quant/master/us_states.json",
    scope: "north america"
  })
  geo.set("brazil", {
    geojson: "https://raw.githubusercontent.com/lcbjrrr/quant/master/br_states.json",
    scope: "south america"
  })

  Blockly.R.definitions_['import_jsonlite'] = 'install.packages("jsonlite")\nlibrary(jsonlite)';
  Blockly.R.definitions_['import_plotly'] = 'install.packages("plotly")\nlibrary(plotly)';

  let map = Blockly.R.provideFunction_(
    'choroplethMap',
    [ 
      Blockly.R.FUNCTION_NAME_PLACEHOLDER_ + '<- function(location, values, zoom){',
      '  plot_ly() %>% add_trace(',
      '    type="choropleth",',
      '    geojson = "' + geo.get(country).geojson + '",',
      '    locations = unlist(location),',
      '    z = unlist(values)',
      '  ) %>% layout(',
      '    geo = list(',
      '      scope = "' + geo.get(country).scope + '"',
      '    )',
      '  )',
      '}'
    ])
  

  var code = map + '(' + location + ', ' + values + ', ' + zoom + ')'
  return code;
}

Blockly.R['heatMap'] = function(block) {
  let data = Blockly.R.valueToCode(block, 'data', Blockly.R.ORDER_MEMBER) || '[]'
  
  var data_block = block.getInputTargetBlock('data')
  if(data_block && data_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.R.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === data){
          data_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  let df_blocks = ["read", "dataframe_dic", "select", "load", "selector_train_test_split"]
  if(data_block && df_blocks.includes(data_block.type)){
    data = 'as.matrix(' + data + ')'
  }else if(data_block && data_block.type == "correlation"){
    data = 'as.matrix(' + data + '[, -1])'
  }

  return 'heatmap(' + data + ', Colv = NA, Rowv = NA, scale="column")\n'
}

Blockly.R['layout'] = function(block) {return ''};
