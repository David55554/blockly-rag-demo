function getLayout(block){
  const layoutBlock = block.getInputTargetBlock('layout');
  if(layoutBlock && layoutBlock.type === 'layout'){
     
    var values = new Array(layoutBlock.itemCount_);
    for (var i = 0; i < layoutBlock.itemCount_; i++) {
      values[i] = Blockly.Python.valueToCode(layoutBlock, 'ADD' + i,
      Blockly.Python.ORDER_NONE) || 'NULL';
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
 
    return `{'title':${title}, 'xlabel':${x}, 'ylabel':${y}}`
  }

  return '{}';
}

Blockly.Python['lineGraph'] = function(block) {

  let value_x = Blockly.Python.valueToCode(block, 'x', Blockly.Python.ORDER_MEMBER) || 'None';
  let value_y = Blockly.Python.valueToCode(block, 'y', Blockly.Python.ORDER_MEMBER) || 'None';
  let hue = Blockly.Python.valueToCode(block, 'hue', Blockly.Python.ORDER_MEMBER) || 'None';
  let layout = getLayout(block)
  
  var x_block = block.getInputTargetBlock('x')
  if(x_block && x_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Python.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === value_x){
          x_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  if(x_block && x_block.type == "aggFunc"){
    return 'sns.lineplot(' + value_x + ').set(**' + layout + ')\n'
  }


  if(block.getInputTargetBlock('x')){
    let block_x_type = block.getInputTargetBlock('x').type
    if(block_x_type != 'lists_create_with' && block_x_type != 'select' && !block.getInputTargetBlock('y')){
      return 'sns.lineplot(' + value_x + '.index, ' +  value_x + '.values).set(**' + layout + ')\n'
  
    }
  }
  if(block.getInputTargetBlock('y')){
    let block_y_type = block.getInputTargetBlock('y').type
    if(block_y_type != 'lists_create_with' && block_y_type != 'select' && !block.getInputTargetBlock('x')){
      return 'sns.lineplot(' + value_y + '.index, ' +  value_y + '.values).set(**' + layout + ')\n'
    }
  }

  let y_block = block.getInputTargetBlock('y')
  if(y_block && y_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Python.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === value_x){
          y_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  var dataframe = '""'
  var x = ''
  var y = ''

  if(x_block.type == "select"){
    dataframe = Blockly.Python.valueToCode(x_block, 'select', Blockly.Python.ORDER_MEMBER) || 'None';
    x = new Array(x_block.itemCount_)
    for (var i = 0; i < x_block.itemCount_; i++) {
      x[i] = Blockly.Python.valueToCode(x_block, 'ADD' + i,
      Blockly.Python.ORDER_NONE) || 'null';
    };
  }
  
  if(y_block.type == "select"){
    dataframe = Blockly.Python.valueToCode(y_block, 'select', Blockly.Python.ORDER_MEMBER) || 'None';
    y = new Array(y_block.itemCount_)
    for (var i = 0; i < y_block.itemCount_; i++) {
      y[i] = Blockly.Python.valueToCode(y_block, 'ADD' + i,
      Blockly.Python.ORDER_NONE) || 'null';
    };
  }


  if(y.length > 1){
    var code = 'melted_df = pd.melt(' + dataframe + ', id_vars=[' + x + '], value_vars=[' + y + '], var_name="hue", value_name="value")\n'
    code += 'sns.lineplot(data=melted_df, x=' + x + ', y="value", hue="hue").set(**' + layout + ')\n'
    return code
  }

  return 'sns.lineplot(x = ' + value_x + ', y = ' +  value_y + ').set(**' + layout + ')\n'
};

Blockly.Python['pieGraph'] = function(block) {

  var value_x = Blockly.Python.valueToCode(block, 'x', Blockly.Python.ORDER_MEMBER) || 'None';
  var value_y = Blockly.Python.valueToCode(block, 'y', Blockly.Python.ORDER_MEMBER) || 'None';
  let layout = getLayout(block)
  
  var code = 'plt.pie(' + value_y + ', labels=' +  value_x + ')'

  if(block.getInputTargetBlock('x')){
    let block_x_type = block.getInputTargetBlock('x').type
    if(block_x_type != 'lists_create_with' && block_x_type != 'select' && !block.getInputTargetBlock('y')){
      code = 'plt.pie(' + value_x + '.values, labels=' +  value_x + '.index)'
  
    }
  }

  if(block.getInputTargetBlock('y')){
    let block_y_type = block.getInputTargetBlock('y').type
    if(block_y_type != 'lists_create_with' && block_y_type != 'select' && !block.getInputTargetBlock('x')){
      code = 'plt.pie(' + value_y + '.values, labels=' +  value_y + '.index)'
    }
  }


  
  layout = layout.replace(/,.+/gm, '')
  if(layout.length > 2){
    layout = layout + '}'
  }

  if(layout != '{}'){
    code += '\nplt.legend(**' + layout + ')'
  }

  return code + '\n'

};

Blockly.Python['barGraph'] = function(block) {

  var value_x = Blockly.Python.valueToCode(block, 'x', Blockly.Python.ORDER_MEMBER) || 'None';
  var value_y = Blockly.Python.valueToCode(block, 'y', Blockly.Python.ORDER_MEMBER) || 'None';
  var hue = Blockly.Python.valueToCode(block, 'hue', Blockly.Python.ORDER_MEMBER) || 'None';
  let layout = getLayout(block)
  
  if(block.getInputTargetBlock('x')){
    let block_x_type = block.getInputTargetBlock('x').type
    if(block_x_type != 'lists_create_with' && block_x_type != 'select' && !block.getInputTargetBlock('y')){
      return `sns.barplot(x = ${value_x}.index, y = ${value_x}.values).set(**${layout})\n`
    }
  }
  if(block.getInputTargetBlock('y')){
    let block_y_type = block.getInputTargetBlock('y').type
    if(block_y_type != 'lists_create_with' && block_y_type != 'select' && !block.getInputTargetBlock('x')){
      return `sns.barplot(x = ${value_y}.index, y = ${value_y}.values).set(**${layout})\n`
    }
  }

  let df_block = block.getInputTargetBlock('x')
  if(df_block && df_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Python.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === value_x){
          df_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }


  let y_block = block.getInputTargetBlock('y')
  if(y_block && y_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Python.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === value_x){
          y_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  let df = ''
  if(df_block && df_block.type != 'lists_create_with'){
    df = Blockly.Python.valueToCode(df_block, 'select', Blockly.Python.ORDER_MEMBER) || 'None';
  }

  var dataframe = '""'
  var x = ''
  var y = ''

  if(df_block.type == "select"){
    dataframe = Blockly.Python.valueToCode(df_block, 'select', Blockly.Python.ORDER_MEMBER) || 'None';
    x = new Array(df_block.itemCount_)
    for (var i = 0; i < df_block.itemCount_; i++) {
      x[i] = Blockly.Python.valueToCode(df_block, 'ADD' + i,
      Blockly.Python.ORDER_NONE) || 'null';
    };
  }
  
  if(y_block.type == "select"){
    dataframe = Blockly.Python.valueToCode(y_block, 'select', Blockly.Python.ORDER_MEMBER) || 'None';
    y = new Array(y_block.itemCount_)
    for (var i = 0; i < y_block.itemCount_; i++) {
      y[i] = Blockly.Python.valueToCode(y_block, 'ADD' + i,
      Blockly.Python.ORDER_NONE) || 'null';
    };
  }

  if(y.length > 1){
    var code = 'melted_df = pd.melt(' + dataframe + ', id_vars=[' + x + '], value_vars=[' + y + '], var_name="hue", value_name="value")\n'
    code += 'sns.barplot(data=melted_df, x=' + x + ', y="value", hue="hue")\n'
    return code
  }

  return 'sns.barplot(x = ' + value_x + ', y = ' +  value_y + ').set(**' + layout + ')\n'

};

Blockly.Python['histogramGraph'] = function(block) {

  var value_x = Blockly.Python.valueToCode(block, 'x', Blockly.Python.ORDER_MEMBER) || 'None'
  var bins = Blockly.Python.valueToCode(block, 'y', Blockly.Python.ORDER_MEMBER) || ''
  let layout = getLayout(block)

  if(bins){
  return  `sns.histplot(${value_x}, bins = ${bins}, kde=False).set(**${layout})\n`
  }

  return  `sns.histplot(${value_x}, kde=False).set(**${layout})\n`
};

Blockly.Python['boxplotGraph'] = function(block) {
  var value_x = Blockly.Python.valueToCode(block, 'x', Blockly.Python.ORDER_MEMBER) || 'None'
  let layout = getLayout(block)

  return `sns.boxplot(${value_x}).set(**${layout})\n`
};

Blockly.Python['scatterGraph'] = function(block) {
  let value_x = Blockly.Python.valueToCode(block, 'x', Blockly.Python.ORDER_MEMBER) || 'None'
  let value_y = Blockly.Python.valueToCode(block, 'y', Blockly.Python.ORDER_MEMBER) || 'None'
  let colour = Blockly.Python.valueToCode(block, 'colour', Blockly.Python.ORDER_MEMBER) || 'None'
  let layout = getLayout(block)

  var colour_block = (block.getInputTargetBlock('colour')) ? block.getInputTargetBlock('colour') : ''

  if(block.getInputTargetBlock('colour') && block.getInputTargetBlock('colour').type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Python.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === colour){
          colour_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  if(colour_block && (colour_block.type != "lists_create_with" && colour_block.type != "kmeans" && colour_block.type != "select")){
    colour = colour + '.iloc[:, 0]'
  }

  if(block.getInputTargetBlock('x')){
    let block_x_type = block.getInputTargetBlock('x').type
    if(block_x_type != 'lists_create_with' && block_x_type != 'select' && !block.getInputTargetBlock('y')){
      return `sns.scatterplot(x = ${value_x}.index, y = ${value_x}.values, hue = ${colour}).set(**${layout})\n`
    }
  }
  if(block.getInputTargetBlock('y')){
    let block_y_type = block.getInputTargetBlock('y').type
    if(block_y_type != 'lists_create_with' && block_y_type != 'select' && !block.getInputTargetBlock('x')){
      return `sns.scatterplot(x = ${value_y}.index, y = ${value_y}.values, hue = ${colour}).set(**${layout})\n`
    }
  }

  return `sns.scatterplot(x = ${value_x}, y = ${value_y}, hue = ${colour}).set(**${layout})\n`
};

Blockly.Python['tableViewGraph'] = function(block) {
  let dataFrame = Blockly.Python.valueToCode(block, 'tableView', Blockly.Python.ORDER_MEMBER) || 'None'
  return 'print(' + dataFrame + ')\n'
}

Blockly.Python['mapGraph'] = function(block) {
  let country = block.getFieldValue('COUNTRY') || ''
  let location = Blockly.Python.valueToCode(block, 'location', Blockly.Python.ORDER_MEMBER) || '""';
  let values = Blockly.Python.valueToCode(block, 'values', Blockly.Python.ORDER_MEMBER) || '[]';
  let zoom = Blockly.Python.valueToCode(block, 'zoom', Blockly.Python.ORDER_MEMBER) || '5';

  var location_block = block.getInputTargetBlock('location')
  if(location_block && location_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Python.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === location){
          location_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }
  var values_block = block.getInputTargetBlock('values')
  if(values_block && values_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Python.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === values){
          values_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  let df = ""
  let fields = []
  if(location_block && location_block.type == "select"){
    df = Blockly.Python.valueToCode(location_block, 'select', Blockly.Python.ORDER_MEMBER) || '""';
    fields.push(location_block.getInputTargetBlock('ADD0').inputList[0].fieldRow[1].value_)
  }

  if(values_block && values_block.type == "select"){
    fields.push(values_block.getInputTargetBlock('ADD0').inputList[0].fieldRow[1].value_)
  }

  const geo = new Map()
  geo.set("usa", {
    geojson: "https://raw.githubusercontent.com/lcbjrrr/quant/master/us_states.json",
    lon: 43,
    lat: -85
  })
  geo.set("brazil", {
    geojson: "https://raw.githubusercontent.com/lcbjrrr/quant/master/br_states.json",
    lon: -15.8299,
    lat: -47.8599
  })
  geo.set("world", {
    geojson: "https://raw.githubusercontent.com/johan/world.geo.json/master/countries.geo.json",
    lon: -15.8299,
    lat: -30
  })

  Blockly.Python.definitions_['import_folium'] = 'import folium';

  let map = Blockly.Python.provideFunction_(
    'choroplethMap',
    [ 
      'def ' + Blockly.Python.FUNCTION_NAME_PLACEHOLDER_ + '(dataframe, columns, zoom):',
      '  map = folium.Map(location=[' + geo.get(country).lon + ', ' + geo.get(country).lat + '], zoom_start=zoom)',
      '  folium.Choropleth(',
      '    geo_data = "' + geo.get(country).geojson + '",',
      '    data = dataframe,',
      '    columns = columns,',
      '    key_on = "feature.id",',
      '  ).add_to(map)',
      '  return map'
    ])
  

  var code = map + '(' + df + ', ' + JSON.stringify(fields) + ', ' + zoom + ')\n'
  return code;
}

Blockly.Python['heatMap'] = function(block) {
  let data = Blockly.Python.valueToCode(block, 'data', Blockly.Python.ORDER_MEMBER) || '[]'

  Blockly.Python.definitions_['import_sns'] = 'import seaborn as sns'

  return 'sns.heatmap(' + data + ', annot=True)\n'
}

Blockly.Python['layout'] = function(block) {return ''};
