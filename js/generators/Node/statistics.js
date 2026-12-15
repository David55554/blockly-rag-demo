Blockly.Node['frequency'] = function(block){
  let value_x = Blockly.Node.valueToCode(block, 'x', Blockly.Node.ORDER_MEMBER) || ''
  let bins = Blockly.Node.valueToCode(block, 'bins', Blockly.Node.ORDER_MEMBER) || '[]'

  let parent = block.getParent() ? block.getParent().type : ''

  if(parent && parent.type == 'variables_set'){
    let setName = Blockly.JavaScript.nameDB_.getName(parent.getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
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

  var freq_string = ''
  if(parent == "text_print"){
    freq_string = '  freq = JSON.stringify(freq)'
  }

  let freq = `
  let bins_range = []
  for(let i = 1; i < bins.length; i++){
    bins_range.push([bins[i-1], bins[i]])
  }

  var freq = {}
  for(let item of bins_range){    
    freq[item] = 0
  }

  for(let i = 0; i < x.length; i++){
    for(let item of bins_range){
      if(x[i] > item[0] && x[i] <= item[1]){
        freq[item]++
      }
    }
  }
  `

  if(bins == '[]'){
    freq = ''
  }

  var frequencyFunction = Blockly.Node.provideFunction_(
  'frequency',
  [ 
    'function ' + Blockly.Node.FUNCTION_NAME_PLACEHOLDER_ + '(x, bins) {',
    '  var freq = {}',
    '',
    '  x = x.filter(function(value) {',
    '    if(typeof value == "string"){',
    '      value = value.trim();',
    '    }',
    '    return (value !== null && value !== "") ? value : "";',
    '  });',
    '',
    '  function map_(k, dic) {',
    '    if (dic[k]==null){ ',
    '      dic[k] = 1;',
    '    }else{',
    '      dic[k]++;',
    '    }',
    '  }',
    '',
    '  function _map(rec) {',
    '    return map_(rec, freq)',
    '  }',
    '',
    '  x.map(_map)',
    freq,
    freq_string,
    '  return freq;',
    '};'
  ]);

  var code =  frequencyFunction + '(' + value_x + ', ' + bins + ')';
  return [code, Blockly.Node.ORDER_FUNCTION_CALL];
};

Blockly.Node['quartis'] = function(block){
  let value_x = Blockly.Node.valueToCode(block, 'x', Blockly.Node.ORDER_MEMBER) || ''

  var quartisFunction = Blockly.Node.provideFunction_(
    'quartis',
    [ 
      'function ' + Blockly.Node.FUNCTION_NAME_PLACEHOLDER_ + '(x) {',
      '  var qs = [];',
      '  for (var i=0; i<=1; i= i+0.25){',
      '    qs.push(math.quantileSeq(x, i))',
      '  }',
      '  return qs;',
      '};'
    ]);

  var code =  quartisFunction + '(' + value_x + ')';
  return [code, Blockly.Node.ORDER_FUNCTION_CALL];
};
