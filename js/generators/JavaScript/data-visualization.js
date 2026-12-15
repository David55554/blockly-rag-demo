function showModal(){
  var modal = document.getElementById("modal");
  var span = document.getElementsByClassName("close")[0];
  
  modal.style.display = "block";

  span.onclick = function() {
    modal.style.display = "none";
  }

  window.onclick = function(event) {
    if (event.target == modal) {
      modal.style.display = "none";
    }
  }
};

function getLayoutJS(block){
  const layoutBlock = block.getInputTargetBlock('layout');
  if(layoutBlock && layoutBlock.type === 'layout'){
     
    var values = new Array(layoutBlock.itemCount_);
    for (var i = 0; i < layoutBlock.itemCount_; i++) {
      values[i] = Blockly.JavaScript.valueToCode(layoutBlock, 'ADD' + i,
      Blockly.JavaScript.ORDER_NONE) || 'null';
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
 
    return `var layout={
      xaxis: {title: ${x}},
      yaxis: {title: ${y}},
      title: ${title}
    }`;
  }

  return 'var layout={}';
}

Blockly.JavaScript['lineGraph'] = function(block) {
  const value_x = Blockly.JavaScript.valueToCode(block, 'x', Blockly.JavaScript.ORDER_MEMBER) || '[]';
  const value_y = Blockly.JavaScript.valueToCode(block, 'y', Blockly.JavaScript.ORDER_MEMBER) || '[]';

  var lineGraph = Blockly.JavaScript.provideFunction_(
    'lineGraph',
    [ 
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(x, y){',

      '  var x = await x',
      '  var y = await y',
      
      '  if(x.constructor.name == "t" && !y.values.length){',
      '    y = x[x.$columns[1]]',
      '    y = new dfd.DataFrame( {\'y.$columns[0]\' : y.values} );',
      '    x = x[x.$columns[0]]',
      '  }',

      'var data = y.$columns.map(item => {',
      '  return {',
      '    x: [].concat(...x.values),',
      '    y: [].concat(...y[item].values),',
      '    mode: "lines",',
      '    name: item',
      '  }',
      '})',
      
      getLayoutJS(block),
      '  Plotly.newPlot("myPlot", data, layout)',
      showModal(),
      '}'
  ])

  var code = lineGraph + '(' + value_x + ', ' + value_y + ');'
  return code;
};

Blockly.JavaScript['pieGraph'] = function(block) {

  const value_x = Blockly.JavaScript.valueToCode(block, 'x', Blockly.JavaScript.ORDER_MEMBER) || '[]';
  const value_y = Blockly.JavaScript.valueToCode(block, 'y', Blockly.JavaScript.ORDER_MEMBER) || '[]';

  var pieGraph = Blockly.JavaScript.provideFunction_(
    'pieGraph',
    [ 
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(x, y){',
      `
        var x = await x
        var y = await y
        
        if(x.constructor.name == "Object" && !y.length){
          y = Object.keys(x)
          x = Object.values(x)
        }else if(y.constructor.name == "Object" && !x.length){
          x = Object.values(y)
          y = Object.keys(y)
        }else if(x.constructor.name == "t" && !y.length){
          y = x.$dataIncolumnFormat[0]
          x = x.$dataIncolumnFormat[1]
        }else if(y.constructor.name == "t" && !x.length){
          x = y.$dataIncolumnFormat[1]
          y = y.$dataIncolumnFormat[0]
        }

        if(x[0] && x[0].length){
          x = [].concat(...x)
        }
          if(y[0] && y[0].length){
          y = [].concat(...y)
        }

        var data = [{
          values: x,
          labels: y,
          type: "pie"
        }]
          
        ${getLayoutJS(block)}
        Plotly.newPlot("myPlot", data, layout)


        ${showModal()}
        
      }
      `
  ])

  var code = pieGraph + '(' + value_y + ', ' + value_x + ');'
  return code;
};

Blockly.JavaScript['barGraph'] = function(block) {
  const value_x = Blockly.JavaScript.valueToCode(block, 'x', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  const value_y = Blockly.JavaScript.valueToCode(block, 'y', Blockly.JavaScript.ORDER_MEMBER) || '[]'

  var x_block = block.getInputTargetBlock('x')
  if(x_block && x_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.JavaScript.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === value_x){
          x_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  let x_name = x_block ? x_block.type : ''

  var barGraph = Blockly.JavaScript.provideFunction_(
    'barGraph',
    [ 
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(x, y, x_name){',
      `
      var x = await x
      var y = await y
  
      if(x_name == "frequency"){
        if(typeof x == "object"){
          x = JSON.stringify(x)
        }
        x = x.replace(/,(?!(?:[^"]*"[^"]*")*[^"]*$)/gm, ':')
        x = JSON.parse(x)
      }
      `,

      '  var data = [{',
      '    x: x,',
      '    y: y,',
      '    type: "bar",',
      '  }]',

      `
      if(x_name == "aggFunc"){
        var data = [{
          x: x.$dataIncolumnFormat[0],
          y: x.$dataIncolumnFormat[1],
          type: "bar"
        }]
      }
      
      if(x_name == "select"){
        
        if(y.$data[0].length > 1){
          var data = y.$columns.map(item => {
            return {
              x: [].concat(...x.values),
              y: [].concat(...y[item].values),
              type: "bar",
              name: item
            }
          })

        }else{
          var data = [{
            x: [].concat(...x.$data),
            y: [].concat(...y.$data),
            type: "bar"
          }]
        }
      }
      `,
      getLayoutJS(block),
      'Plotly.newPlot("myPlot", data, layout)',
      showModal(),

      '}'
  ])

  var code = barGraph + '(' + value_x + ', ' + value_y + ', ' + JSON.stringify(x_name) + ');'
  return code;
};

Blockly.JavaScript['histogramGraph'] = function(block) {

  const value_x = Blockly.JavaScript.valueToCode(block, 'x', Blockly.JavaScript.ORDER_MEMBER) || '[]';
  const bins = Blockly.JavaScript.valueToCode(block, 'y', Blockly.JavaScript.ORDER_MEMBER) || '[null]';

  var histogramGraph = Blockly.JavaScript.provideFunction_(
    'histogramGraph',
    [ 
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(x, bins){',

      '  var x = await x',
      '  var bins = await bins',

      'if(x.constructor.name == "Object"){',
      '  x = Object.keys(x)',
      '}else if(x.constructor.name == "t"){',
      '  x = x.$dataIncolumnFormat[0]',
      '}',

      'let autoBins = false',
      'let new_bins = ""',

      `if(bins[0] == null){
        autoBins = true
        new_bins = { 
        }
      }else{
        new_bins = {
          end: bins[bins.length-1], 
          size: bins[1] - bins[0],
          start: bins[0]
        }
      }`,

      'if(x[0] && x[0].length){',
      '  x = [].concat(...x)',
      '}',
      'if(bins[0] && bins[0].length){',
      '  bins = [].concat(...bins)',
      '}',

      ' if(Array.isArray(bins)){',
      '   new_bins = bins',
      '}',

      'var data = [{',
      '  x: x,',
      '  autobins: autoBins,',
      `  xbins: new_bins,`,
      '  type:"histogram"',
      '}]',
      '',
      getLayoutJS(block),
      'Plotly.newPlot("myPlot", data, layout)',
      showModal(),

      '}'
  ])

  var code = histogramGraph + '(' + value_x + ', ' + bins + ');'
  return code;
};

Blockly.JavaScript['boxplotGraph'] = function(block) {

  const value_x = Blockly.JavaScript.valueToCode(block, 'x', Blockly.JavaScript.ORDER_MEMBER) || '[]';

  var boxplotGraph = Blockly.JavaScript.provideFunction_(
    'boxplotGraph',
    [ 
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(x){',

      '  var x = await x',

      'if(x.constructor.name == "Object"){',
      '  x = Object.keys(x)',
      '}else if(x.constructor.name == "t"){',
      '  x = x.$dataIncolumnFormat[1]',
      '}',

      'if(x[0] && x[0].length){',
      '  x = [].concat(...x)',
      '}',

      'var data = [{',
      '  x: x,',
      '  type:"box"',
      '}]',
      getLayoutJS(block),
      'Plotly.newPlot("myPlot", data, layout)',
      showModal(),

      '}'
  ])

  var code = boxplotGraph + '(' + value_x +  ');'
  return code;
};

Blockly.JavaScript['scatterGraph'] = function(block) {

  const value_x = Blockly.JavaScript.valueToCode(block, 'x', Blockly.JavaScript.ORDER_MEMBER) || '[]';
  const value_y = Blockly.JavaScript.valueToCode(block, 'y', Blockly.JavaScript.ORDER_MEMBER) || '[]';
  const colour = Blockly.JavaScript.valueToCode(block, 'colour', Blockly.JavaScript.ORDER_MEMBER) || '[]';

  var x_block = block.getInputTargetBlock('x')
  if(x_block && x_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.JavaScript.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === value_x){
          x_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  var scatterGraph = Blockly.JavaScript.provideFunction_(
    'scatterGraph',
    [ 
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(x, y, colour){',

      '  var x = await x',
      '  var y = await y',
      '  var colour = await colour',

      '  if(x.constructor.name == "Object" && !y.length){',
      '    y = Object.values(x)',
      '    x = Object.keys(x)',
      '  }else if(y.constructor.name == "Object" && !x.length){',
      '    x = Object.keys(y)',
      '    y = Object.values(y)',
      '  }else if(x.constructor.name == "t" && !y.length){',
      '    y = x.$dataIncolumnFormat[1]',
      '    x = x.$dataIncolumnFormat[0]',
      '  }else if(y.constructor.name == "t" && !x.length){',
      '    x = y.$dataIncolumnFormat[0]',
      '    y = y.$dataIncolumnFormat[1]',
      '  }',

      
      'if(x[0] && x[0].length){',
      '  x = [].concat(...x)',
      '}',

      'if(y[0] && y[0].length){',
      '  y = [].concat(...y)',
      '}',

      'if(colour[0] && colour[0].length){',
      '  colour = [].concat(...colour)',
      '}',

      `
      if(colour[0] != undefined){

        var unique = colour.filter((value, index, array) => array.indexOf(value) === index)

        const map1 = new Map()

        for(var i = 0; i < unique.length; i++){
          map1.set(unique[i], i)
        }

        const mapa = {}
        for(var i = 0; i < colour.length; i++){
          
          if(mapa[colour[i]] == undefined){
            mapa[colour[i]] = [ [x[i]], [y[i]] ]
          }else{
            mapa[colour[i]][0].push(x[i])
            mapa[colour[i]][1].push(y[i])
          }

        }
        
        let traces = ''
        let dataTraces = 'var data = ['
        let auxTraces = ''
        let counter = 0
        while(counter < unique.length){
          traces += 'var trace'+ counter +' = {x:[' + mapa[unique[counter]][0] + '],y: [' + mapa[unique[counter]][1] + '],mode: "markers",type: "scatter", name:"'+unique[counter]+'"};'
          if(counter+1 == unique.length){
            dataTraces += 'trace' + counter
            auxTraces += 'trace' + counter
          }else{  
            dataTraces += 'trace' + counter + ', '
            auxTraces += 'trace' + counter + ', '
          }
          counter++
        }

        traces += 'return [' + auxTraces + ']'
        dataTraces += ']'

        var F = new Function (traces)
        var data = F()
      }
      `,

      'else{',
      
      'var data = [{',
      '  x: x,',
      '  y: y,',
      '  mode:"markers",',
      'marker: {',
      'color: colour',
      '}',
      '}]',
      '}',
      getLayoutJS(block),
      'Plotly.newPlot("myPlot", data, layout);',
      showModal(),

      '}'
  ])


  var code = scatterGraph + '(' + value_x + ', ' + value_y + ', ' + colour + ');'
  return code;
};

Blockly.JavaScript['tableViewGraph'] = function(block) {
  let tableView = Blockly.JavaScript.valueToCode(block, 'tableView', Blockly.JavaScript.ORDER_MEMBER) || '[]';

  var x_block = block.getInputTargetBlock('tableView')
  if(x_block && x_block.type === 'variables_get'){
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_set'){
        var aux = Blockly.JavaScript.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(aux === tableView){
          x_block = myblocks[i].getInputTargetBlock('VALUE')
        }
      }
    }
  }

  let createDF = ''
  if(x_block && (x_block.type == 'frequency' || x_block.type == 'quartis')){
    createDF = 'x = new dfd.DataFrame([x])'
  }

  var tableViewGraph = Blockly.JavaScript.provideFunction_(
    'tableViewGraph',
    [ 
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(x){',
      '  var x = await x',
      
      getLayoutJS(block),
      `
      ${createDF}
      if(Array.isArray(x)){
          var data = [{
            type: 'table',
            cells: {
              values: [x],
              align: "center",
            }
          }]
        Plotly.newPlot("myPlot", data, layout)
      }else{
        x.plot("myPlot").table()
      }
      `,
      showModal(),
      '}'
  ])

  var code = tableViewGraph + '(' + tableView + ');'
  return code;
};

Blockly.JavaScript['mapGraph'] = function(block) {
  let country = block.getFieldValue('COUNTRY') || ''
  let location = Blockly.JavaScript.valueToCode(block, 'location', Blockly.JavaScript.ORDER_MEMBER) || '""'
  let values = Blockly.JavaScript.valueToCode(block, 'values', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  let zoom = Blockly.JavaScript.valueToCode(block, 'zoom', Blockly.JavaScript.ORDER_MEMBER) || '2.5'

  const geo = new Map()
  geo.set("usa", {
    geojson: "https://raw.githubusercontent.com/lcbjrrr/quant/master/us_states.json",
    lon: -90,
    lat: 43
  })
  geo.set("brazil", {
    geojson: "https://raw.githubusercontent.com/lcbjrrr/quant/master/br_states.json",
    lon: -50,
    lat: -18
  })
  geo.set("world", {
    geojson: "https://raw.githubusercontent.com/johan/world.geo.json/master/countries.geo.json",
    lon: -50,
    lat: 20
  })

  let map = Blockly.JavaScript.provideFunction_(
    'choroplethMap',
    [ 
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(location, values, zoom){',

      `
      var location = await location
      var values = await values

      var data = [{
        type: "choroplethmapbox", locations: [].concat(...location), z: [].concat(...values),
        geojson: "${geo.get(country).geojson}"
      }];
      
      var layout = {mapbox: {center: {lon: ${geo.get(country).lon}, lat: ${geo.get(country).lat}}, zoom: zoom},
              width: "100%", height:"100%",
              separators: ","
            };
    
      var config = {mapboxAccessToken: "YOUR_MAPBOX_TOKEN"};
      
      Plotly.newPlot('myPlot', data, layout, config);
      `,
      showModal(),
      '}'
    ])
  

  var code = map + '(' + location + ', ' + values + ', ' + zoom + ');'
  return code
};

Blockly.JavaScript['heatMap'] = function(block) {
  let data = Blockly.JavaScript.valueToCode(block, 'data', Blockly.JavaScript.ORDER_MEMBER) || '[]'

  var heatmap = Blockly.JavaScript.provideFunction_(
    'heatmap',
    [ 
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(data){',
      '  var data = await data',
      
      '  let values = []',
      '  if(data.constructor.name == "t"){',
      '    let columns = data.$columns',
      '    let aux = []',
      '    columns.forEach((column) => {',
      '      aux.push(data[column].values)',
      '    })',
      '    console.log(aux)',
      '    values = transpose(aux)',
      '  }else if(data.constructor.name == "String"){',
      '    try {',
      '      values = JSON.parse(data).reverse();',
      '    } catch (error) {',
      '      console.log("errors occurred during parsing: ", error);',
      '    }',
      '  }else if(data.constructor.name == "Object"){',
      '    const variables = [...new Set(Object.keys(data).flatMap(key => key.split("-")))];',
      '    const matrix = Array(variables.length).fill().map(() => Array(variables.length).fill(0));',
      '    Object.entries(data).forEach(([key, value]) => {',
      '      const [row, column] = key.split("-");',
      '      const rowIndex = variables.indexOf(row);',
      '      const columnIndex = variables.indexOf(column);',
      '      matrix[rowIndex][columnIndex] = value;',
      '      matrix[columnIndex][rowIndex] = value; // Caso a matriz seja simétrica',
      '    });',
      '    values = matrix.reverse()',
      '  }else{',
      '    values = data',
      '  }',

      '  var data = [{',
      '    z: values,',
      '    type:"heatmap",',
      '  }]',
      getLayoutJS(block),
      '  Plotly.newPlot("myPlot", data, layout);',
      showModal(),
      '}'
  ])


  var code = heatmap + '(' + data + ');'
  return code;
}

Blockly.JavaScript['layout'] = function(block) {return ''};

