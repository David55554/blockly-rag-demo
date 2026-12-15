function getLayoutHTML(block){
  const layoutBlock = block.getInputTargetBlock('layout');
  if(layoutBlock && layoutBlock.type === 'layout'){
     
    var values = new Array(layoutBlock.itemCount_);
    for (var i = 0; i < layoutBlock.itemCount_; i++) {
      values[i] = Blockly.Node.valueToCode(layoutBlock, 'ADD' + i,
      Blockly.Node.ORDER_NONE) || 'NULL';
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
 
    return `{
      xaxis: {title: ${x}},
      yaxis: {title: ${y}},
      title: ${title}
    }`;
  }

  return '{}';
}

Blockly.Node['lineGraph'] = function(block) {
  const value_x = Blockly.Node.valueToCode(block, 'x', Blockly.Node.ORDER_MEMBER) || '[]'
  const value_y = Blockly.Node.valueToCode(block, 'y', Blockly.Node.ORDER_MEMBER) || '[]'

  var x_block = block.getInputTargetBlock('x')
  var y_block = block.getInputTargetBlock('y')

  if(x_block && x_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Node.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === value_x){
          x_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  if(y_block && y_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Node.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === value_x){
          y_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  if(y_block && y_block.type == "select"){
    let aux = new Array(y_block.itemCount_)
    for (var i = 0; i < y_block.itemCount_; i++) {
      aux[i] = Blockly.Node.valueToCode(y_block, 'ADD' + i,
      Blockly.Node.ORDER_NONE) || 'null';
    };

    if(aux.length > 1){
      var code = `var data = ${value_y}.$columns.map(item => {
  return {
    x: [].concat(...${value_x}.values),
    y: [].concat(...${value_y}[item].values),
    mode: "lines",
    name: item
  }
})\n`
    code += 'Plotly.newPlot("plot", data, ' + getLayoutHTML(block) + ')'
    return code + '\n'
    }else{
      var code = `Plotly.newPlot("plot", [{
        x: [].concat(...${value_x}.$data),
        y: [].concat(...${value_y}.$data),
        mode: "lines"
      }], ${getLayoutHTML(block)});`
      return code + '\n'
    }
  }

  if(x_block && x_block.type == "aggFunc"){
    var code = `Plotly.newPlot("plot", [{
      x: ${value_x}[${value_x}.$columns[0]].values,
      y: ${value_x}[${value_x}.$columns[1]].values,
      mode: "lines"
    }], ${getLayoutHTML(block)});`
    return code + '\n'
  }
  if(y_block && y_block.type == "aggFunc"){
    var code = `Plotly.newPlot("plot", [{
      x: ${value_y}[${value_y}.$columns[0]].values,
      y: ${value_y}[${value_y}.$columns[1]].values,
      mode: "lines"
    }], ${getLayoutHTML(block)});`
    return code + '\n'
  }

  var code = `
Plotly.newPlot("plot", [{
  x: ${value_x},
  y: ${value_y},
  mode: "lines"
}], ${getLayoutHTML(block)});`
  return code + '\n'
};

Blockly.Node['pieGraph'] = function(block) {
  const value_x = Blockly.Node.valueToCode(block, 'x', Blockly.Node.ORDER_MEMBER) || '[]'
  const value_y = Blockly.Node.valueToCode(block, 'y', Blockly.Node.ORDER_MEMBER) || '[]'

  var x_block = block.getInputTargetBlock('x')
  var y_block = block.getInputTargetBlock('y')

  if(x_block && x_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Node.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === value_x){
          x_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  if(y_block && y_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Node.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === value_x){
          y_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  if(x_block && x_block.type == "aggFunc"){
    var code = `
Plotly.newPlot("plot", [{
  values: ${value_x}.$dataIncolumnFormat[1],
  labels: ${value_x}.$dataIncolumnFormat[0],
  type: "pie"
}], ${getLayoutHTML(block)});`
      return code + '\n';
  }

  var code = `
Plotly.newPlot("plot", [{
  values: [].concat(...${value_x}),
  labels: [].concat(...${value_y}),
  type: "pie"
}], ${getLayoutHTML(block)});`
  return code + '\n';
};

Blockly.Node['barGraph'] = function(block) {

  let value_x = Blockly.Node.valueToCode(block, 'x', Blockly.Node.ORDER_MEMBER) || '[]';
  let value_y = Blockly.Node.valueToCode(block, 'y', Blockly.Node.ORDER_MEMBER) || '[]';

  var x_block = block.getInputTargetBlock('x')
  var y_block = block.getInputTargetBlock('y')

  if(x_block && x_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Node.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === value_x){
          x_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  if(y_block && y_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Node.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === value_x){
          y_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  if(x_block && x_block.type == "frequency"){
    value_y = 'Object.values(' + value_x + ')'
    value_x = 'Object.keys(' + value_x + ')'
  }

  if(x_block && x_block.type == "aggFunc"){
    var code = `Plotly.newPlot("plot", [{
  x: ${value_x}.$dataIncolumnFormat[0],
  y: ${value_x}.$dataIncolumnFormat[1],
  type: "bar"
}], ${getLayoutHTML(block)});`
  return code + '\n'
  }

  if(y_block && y_block.type == "select"){
    let aux = new Array(y_block.itemCount_)
    for (var i = 0; i < y_block.itemCount_; i++) {
      aux[i] = Blockly.Node.valueToCode(y_block, 'ADD' + i,
      Blockly.Node.ORDER_NONE) || 'null';
    };

    if(aux.length > 1){
      var code = `var data = ${value_y}.$columns.map(item => {
  return {
    x: [].concat(...${value_x}.values),
    y: [].concat(...${value_y}[item].values),
    type: "bar",
    name: item
  }
})\n`
    code += 'Plotly.newPlot("plot", data, ' + getLayoutHTML(block) + ')'
    return code + '\n'
    }else{
      var code = `Plotly.newPlot("plot", [{
        x: [].concat(...${value_x}.$data),
        y: [].concat(...${value_y}.$data),
        type: "bar"
      }], ${getLayoutHTML(block)});`
      return code + '\n'
    }
  }

  var code = `
Plotly.newPlot("plot", [{
  x: ${value_x},
  y: ${value_y},
  type: "bar"
}], ${getLayoutHTML(block)});`
  return code + '\n';
};

Blockly.Node['histogramGraph'] = function(block) {
  const value_x = Blockly.Node.valueToCode(block, 'x', Blockly.Node.ORDER_MEMBER) || '[]';
  const bins = Blockly.Node.valueToCode(block, 'y', Blockly.Node.ORDER_MEMBER) || '[]';

  var bins_block = block.getInputTargetBlock('y')
  if(bins_block && bins_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Node.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === bins){
          bins_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  if(bins_block && bins_block.type == "select"){
    var code = `
    Plotly.newPlot("plot", [{
      x: [].concat(...${value_x}),
      autobinx: false,
      xbins: [].concat(...${bins}),
      type: "histogram"
    }], ${getLayoutHTML(block)});`
    
      return code + '\n';
  }




  var code = `
Plotly.newPlot("plot", [{
  x: [].concat(...${value_x}),
  autobinx: false,
  xbins: ${bins},
  type: "histogram"
}], ${getLayoutHTML(block)});`

  return code + '\n';
};

Blockly.Node['boxplotGraph'] = function(block) {
  const value_x = Blockly.Node.valueToCode(block, 'x', Blockly.Node.ORDER_MEMBER) || '[]';

  var code = `
Plotly.newPlot("plot", [{
  x: [].concat(...${value_x}),
  type: "box"
}], ${getLayoutHTML(block)});`

  return code + '\n';
};

Blockly.Node['scatterGraph'] = function(block) {
  const value_x = Blockly.Node.valueToCode(block, 'x', Blockly.Node.ORDER_MEMBER) || '[]'
  const value_y = Blockly.Node.valueToCode(block, 'y', Blockly.Node.ORDER_MEMBER) || '[]'
  const colors = Blockly.Node.valueToCode(block, 'y', Blockly.Node.ORDER_MEMBER) || ''


  let cor = ''
  if(colors){
    cor = `marker: {
  color: [].concat(...${colors})
}`
  }

  var code = `
  Plotly.newPlot("plot", [{
    x: [].concat(...${value_x}),
    y: [].concat(...${value_y}),
    mode:"markers",
    ${cor}
  }], ${getLayoutHTML(block)});`
  
  return code + '\n';
};

Blockly.Node['tableViewGraph'] = function(block) {
  const tableView = Blockly.Node.valueToCode(block, 'tableView', Blockly.Node.ORDER_MEMBER) || '[]'

  var tableViewBlock = block.getInputTargetBlock('tableView')
  if(tableViewBlock && tableViewBlock.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Node.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === tableView){
          tableViewBlock = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  let code = tableView + '.plot("plot").table();'

  if(tableViewBlock && tableViewBlock.type == "lists_create_with"){
    code = `Plotly.newPlot("plot", [{
  type: 'table',
  cells: {
    values: [${tableView}],
  }
}], ${getLayoutHTML(block)})`
  }

  return code + '\n';
};

Blockly.Node['mapGraph'] = function(block) {
  let country = block.getFieldValue('COUNTRY') || ''
  let location = Blockly.Node.valueToCode(block, 'location', Blockly.Node.ORDER_MEMBER) || '""'
  let values = Blockly.Node.valueToCode(block, 'values', Blockly.Node.ORDER_MEMBER) || '[]'
  let zoom = Blockly.Node.valueToCode(block, 'zoom', Blockly.Node.ORDER_MEMBER) || '2.5'

  const geo = new Map()
  geo.set("usa", {
    geojson: "https://raw.githubusercontent.com/python-visualization/folium/master/examples/data/us-states.json",
    lon: -90,
    lat: 43
  })
  geo.set("brazil", {
    geojson: "https://raw.githubusercontent.com/lcbjrrr/quant/master/br_states.json",
    lon: -50,
    lat: -18
  })

  let map = Blockly.Node.provideFunction_(
    'choroplethMap',
    [ 
      'function ' + Blockly.Node.FUNCTION_NAME_PLACEHOLDER_ + '(location, values, zoom){',

      `
  var data = [{
    type: "choroplethmapbox", locations: [].concat(...location), z: [].concat(...values),
    geojson: "${geo.get(country).geojson}"
  }];
      
  var layout = {mapbox: {center: {lon: ${geo.get(country).lon}, lat: ${geo.get(country).lat}}, zoom: zoom},
          width: "100%", height:"100%",
          separators: ","
        };
    
  var config = {mapboxAccessToken: "YOUR_MAPBOX_TOKEN"};
      
  Plotly.newPlot('plot', data, layout, config);
      `,
  '}'
    ])
  

  var code = map + '(' + location + ', ' + values + ', ' + zoom + ')'
  return code
};

Blockly.Node['heatMap'] = function(block) {
  let data = Blockly.Node.valueToCode(block, 'data', Blockly.Node.ORDER_MEMBER) || '[]'

  var data_block = block.getInputTargetBlock('data')
  if(data_block && data_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Node.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === data){
          data_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  let df_values = ''
  let df_blocks = ["read", "dataframe_dic", "select", "load", "selector_train_test_split"]
  if(data_block && df_blocks.includes(data_block.type)){
    df_values = `  let columns = data.$columns
  let aux = []
  columns.forEach((column) => {
    aux.push(data[column].values)
  })
  data = math.transpose(aux)`
  }else if (data_block && data_block.type == "correlation"){
    df_values = `  const variables = [...new Set(Object.keys(data).flatMap(key => key.split("-")))];
  const matrix = Array(variables.length).fill().map(() => Array(variables.length).fill(0));
  Object.entries(data).forEach(([key, value]) => {
    const [row, column] = key.split("-");
    const rowIndex = variables.indexOf(row);
    const columnIndex = variables.indexOf(column);
    matrix[rowIndex][columnIndex] = value;
    matrix[columnIndex][rowIndex] = value; // Caso a matriz seja simétrica
  });
  data = matrix.reverse()`
  }

  var heatmap = Blockly.Node.provideFunction_(
    'heatmap',
    [ 
      'function ' + Blockly.Node.FUNCTION_NAME_PLACEHOLDER_ + '(data){',
      df_values,
      '  Plotly.newPlot("plot", [{',
      '  z: data,',
      '  type:"heatmap"',
      '  }], ' + getLayoutHTML(block) + ')',
      '}',
  ])


  var code = heatmap + '(' + data + ');'
  return code;
}

Blockly.Node['layout'] = function(block) {return ''};
