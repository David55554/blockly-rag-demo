function getLayout(block){
  const layoutBlock = block.getInputTargetBlock('layout');
  if(layoutBlock && layoutBlock.type === 'layout'){
     
    var values = new Array(layoutBlock.itemCount_);
    for (var i = 0; i < layoutBlock.itemCount_; i++) {
      values[i] = Blockly.Julia.valueToCode(layoutBlock, 'ADD' + i,
      Blockly.Julia.ORDER_NONE) || 'NULL';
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

function getValueYJulia(block){
  let value_y = Blockly.Julia.valueToCode(block, 'y', Blockly.Julia.ORDER_MEMBER) || '[]'

  var value_y_block = block.getInputTargetBlock('y')
  if(value_y_block && value_y_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Julia.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === value_y){
          value_y_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }
  return value_y_block
}

function getValueXJulia(block){
  let value_x = Blockly.Julia.valueToCode(block, 'x', Blockly.Julia.ORDER_MEMBER) || '[]'

  var value_x_block = block.getInputTargetBlock('x')
  if(value_x_block && value_x_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Julia.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === value_x){
          value_x_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }
  return value_x_block
}

Blockly.Julia['lineGraph'] = function(block) {

  let value_x = Blockly.Julia.valueToCode(block, 'x', Blockly.Julia.ORDER_MEMBER) || 'nothing'
  let value_y = Blockly.Julia.valueToCode(block, 'y', Blockly.Julia.ORDER_MEMBER) || 'nothing'
  let hue = Blockly.Julia.valueToCode(block, 'hue', Blockly.Julia.ORDER_MEMBER) || 'nothing'
  let layout = getLayout(block)
  
  Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
  Blockly.Julia.definitions_['import_Plots'] = 'Pkg.add("Plots")\nusing Plots'

  // check if y has more than one field
  const y_block = getValueYJulia(block)
  if(y_block && y_block.type == "select"){
    let fieldList = new Array(y_block.itemCount_);
    for (var i = 0; i < y_block.itemCount_; i++) {
      fieldList[i] = Blockly.Julia.valueToCode(y_block, 'ADD' + i,
      Blockly.Julia.ORDER_NONE) || 'notinhg'
    }
    if(fieldList.length > 1){
      let df = value_y.split('[')[0].trim();
      
      let aux = ''
      fieldList.forEach(element => {
        aux += df + '.' + element + ', '
      });
      value_y = aux.slice(0, -2);
    }
  }

  const x_block = getValueXJulia(block)
  if(x_block && x_block.type == "aggFunc"){
    let on = Blockly.Julia.valueToCode(x_block, 'on', Blockly.Julia.ORDER_MEMBER) || 'nothing'

    const group_block = x_block.getInputTargetBlock('dataframe')
    const by = Blockly.Julia.valueToCode(group_block, 'by', Blockly.Julia.ORDER_MEMBER) || 'nothing'
    let field = x_block.getFieldValue('FIELDNAME')
    
    switch (field) {
      case "count":
        field = 'length'
      break;

      case "max":
        field = 'maximum'
      break;
      case "min":
        field = 'minimum'
      break;
      default:
        break;
    }

    on =  JSON.parse(on) + '_' + field

    value_y = value_x + '.' + on    
    value_x = value_x + '.' + JSON.parse(by)
  }

  return 'plot(' + value_x + ', [' + value_y + '])'
}

Blockly.Julia['pieGraph'] = function(block) {
  var value_x = Blockly.Julia.valueToCode(block, 'x', Blockly.Julia.ORDER_MEMBER) || 'notinhg'
  var value_y = Blockly.Julia.valueToCode(block, 'y', Blockly.Julia.ORDER_MEMBER) || 'notinhg'
  let layout = getLayout(block)

  Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
  Blockly.Julia.definitions_['import_Plots'] = 'Pkg.add("Plots")\nusing Plots'

  const x_block = getValueXJulia(block)
  if(x_block && x_block.type == "aggFunc"){
    let on = Blockly.Julia.valueToCode(x_block, 'on', Blockly.Julia.ORDER_MEMBER) || 'nothing'

    const group_block = x_block.getInputTargetBlock('dataframe')
    const by = Blockly.Julia.valueToCode(group_block, 'by', Blockly.Julia.ORDER_MEMBER) || 'nothing'
    let field = x_block.getFieldValue('FIELDNAME')
    
    switch (field) {
      case "count":
        field = 'length'
      break;

      case "max":
        field = 'maximum'
      break;
      case "min":
        field = 'minimum'
      break;
      default:
        break;
    }

    on =  JSON.parse(on) + '_' + field

    value_y = value_x + '.' + on    
    value_x = value_x + '.' + JSON.parse(by)
  }
  
  var code = 'pie(' + value_x + ', ' + value_y + ')'
  return code + '\n'
}

Blockly.Julia['barGraph'] = function(block) {

  var value_x = Blockly.Julia.valueToCode(block, 'x', Blockly.Julia.ORDER_MEMBER) || 'None';
  var value_y = Blockly.Julia.valueToCode(block, 'y', Blockly.Julia.ORDER_MEMBER) || 'None';
  var hue = Blockly.Julia.valueToCode(block, 'hue', Blockly.Julia.ORDER_MEMBER) || 'None';
  let layout = getLayout(block)

  Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
  Blockly.Julia.definitions_['import_Plots'] = 'Pkg.add("Plots")\nusing Plots'

  // check if y has more than one field
  const y_block = getValueYJulia(block)
  if(y_block && y_block.type == "select"){
    let fieldList = new Array(y_block.itemCount_);
    for (var i = 0; i < y_block.itemCount_; i++) {
      fieldList[i] = Blockly.Julia.valueToCode(y_block, 'ADD' + i,
      Blockly.Julia.ORDER_NONE) || 'notinhg'
    }
    if(fieldList.length > 1){
      let df = value_y.split('[')[0].trim();
      
      let aux = ''
      fieldList.forEach(element => {
        aux += df + '.' + element + ', '
      });
      value_y = aux.slice(0, -2);
    }
  }

  const x_block = getValueXJulia(block)
  if(x_block && x_block.type == "aggFunc"){
    let on = Blockly.Julia.valueToCode(x_block, 'on', Blockly.Julia.ORDER_MEMBER) || 'nothing'

    const group_block = x_block.getInputTargetBlock('dataframe')
    const by = Blockly.Julia.valueToCode(group_block, 'by', Blockly.Julia.ORDER_MEMBER) || 'nothing'
    let field = x_block.getFieldValue('FIELDNAME')
    
    switch (field) {
      case "count":
        field = 'length'
      break;

      case "max":
        field = 'maximum'
      break;
      case "min":
        field = 'minimum'
      break;
      default:
        break;
    }

    on =  JSON.parse(on) + '_' + field

    value_y = value_x + '.' + on    
    value_x = value_x + '.' + JSON.parse(by)
  }
  
  var code = 'bar(' + value_x + ', [' + value_y + '])'
  return code + '\n'

}

Blockly.Julia['histogramGraph'] = function(block) {
  var value_x = Blockly.Julia.valueToCode(block, 'x', Blockly.Julia.ORDER_MEMBER) || 'nothing'
  var bins = Blockly.Julia.valueToCode(block, 'y', Blockly.Julia.ORDER_MEMBER) || ''
  let layout = getLayout(block)

  Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
  Blockly.Julia.definitions_['import_Plots'] = 'Pkg.add("Plots")\nusing Plots'

  if(bins){
  return 'histogram(' + value_x + ', bins = ' + bins + ')'
  }

  return 'histogram(' + value_x + ')'
}

Blockly.Julia['boxplotGraph'] = function(block) {
  var value_x = Blockly.Julia.valueToCode(block, 'x', Blockly.Julia.ORDER_MEMBER) || 'None'
  let layout = getLayout(block)

  Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
  Blockly.Julia.definitions_['import_StatsPlots'] = 'Pkg.add("StatsPlots")\nusing StatsPlots'

  return 'boxplot(' + value_x + ', orientation=:horizontal  )\n'
}

Blockly.Julia['scatterGraph'] = function(block) {
  let value_x = Blockly.Julia.valueToCode(block, 'x', Blockly.Julia.ORDER_MEMBER) || 'nothing'
  let value_y = Blockly.Julia.valueToCode(block, 'y', Blockly.Julia.ORDER_MEMBER) || 'nothing'
  let colour = Blockly.Julia.valueToCode(block, 'colour', Blockly.Julia.ORDER_MEMBER) || ''
  let layout = getLayout(block)

  Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
  Blockly.Julia.definitions_['import_Plots'] = 'Pkg.add("Plots")\nusing Plots'

  if(colour){
    return 'scatter(' + value_x + ', [' + value_y + '], markercolor=' + colour + ')'
  }

  let code = 'scatter(' + value_x + ', [' + value_y + '])'
  return code + '\n'
}

Blockly.Julia['tableViewGraph'] = function(block) {
  let dataFrame = Blockly.Julia.valueToCode(block, 'tableView', Blockly.Julia.ORDER_MEMBER) || 'None'
  return 'println(' + dataFrame + ')\n'
}

Blockly.Julia['mapGraph'] = function(block) {
  let country = block.getFieldValue('COUNTRY') || ''
  let location = Blockly.Julia.valueToCode(block, 'location', Blockly.Julia.ORDER_MEMBER) || '""';
  let values = Blockly.Julia.valueToCode(block, 'values', Blockly.Julia.ORDER_MEMBER) || '[]';
  let zoom = Blockly.Julia.valueToCode(block, 'zoom', Blockly.Julia.ORDER_MEMBER) || '5';

  Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
  Blockly.Julia.definitions_['import_GeoJSON'] = 'Pkg.add("GeoJSON")\nusing GeoJSON'

  var location_block = block.getInputTargetBlock('location')
  if(location_block && location_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Julia.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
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
        var aux = Blockly.Julia.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === values){
          values_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  let df = ""
  let fields = []
  if(location_block && location_block.type == "select"){
    df = Blockly.Julia.valueToCode(location_block, 'select', Blockly.Julia.ORDER_MEMBER) || '""';
    fields.push(location_block.getInputTargetBlock('ADD0').inputList[0].fieldRow[1].value_)
  }

  if(values_block && values_block.type == "select"){
    fields.push(values_block.getInputTargetBlock('ADD0').inputList[0].fieldRow[1].value_)
  }

  const geo = new Map()
  geo.set("usa", {
    geojson: "https://raw.githubusercontent.com/Julia-visualization/folium/master/examples/data/us-states.json",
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

  Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
  Blockly.Julia.definitions_['import_Plots'] = 'Pkg.add("Plots")\nusing Plots'

  // plot(dados_geojson, color=values, seriestype=:polygons, legend=:bottomright,
  //  legend_title="Renda", title="Choropleth Map - Renda por Estado")
  
  let code = 'plot(' + geo.get(country).geojson + ', color=' + values + ', seriestype=:polygons)'

  return code;
}

Blockly.Julia['heatMap'] = function(block) {
  let data = Blockly.Julia.valueToCode(block, 'data', Blockly.Julia.ORDER_MEMBER) || '[]'

  Blockly.Julia.definitions_['import_pkg'] = 'using Pkg'
  Blockly.Julia.definitions_['import_StatsPlots'] = 'Pkg.add("StatsPlots")\nusing StatsPlots'
  
  var data_block = block.getInputTargetBlock('data')
  if(data_block && data_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.Julia.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === data){
          data_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  let df_blocks = ["read", "dataframe_dic", "select", "load", "selector_train_test_split"]
  if(data_block && df_blocks.includes(data_block.type)){
    data = 'Matrix(' + data + ')'
  }

  return 'heatmap(' + data + ')\n'
}