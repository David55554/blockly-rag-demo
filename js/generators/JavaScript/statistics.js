Blockly.JavaScript['frequency'] = function(block){
  
  let value_x = Blockly.JavaScript.valueToCode(block, 'x', Blockly.JavaScript.ORDER_MEMBER) || '[]'
  let bins = Blockly.JavaScript.valueToCode(block, 'bins', Blockly.JavaScript.ORDER_MEMBER) || '[]'

  // check if it will be printed
  let freq = '  return freq'
  if(block.getParent() && block.getParent().type == 'text_print'){
    freq = '  return JSON.stringify(freq)'
  }
  if(block.getParent() && block.getParent().type == 'variables_set'){
    let setName = Blockly.JavaScript.nameDB_.getName(block.getParent().getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
   
    var myblocks = Blockly.mainWorkspace.getAllBlocks()
    for( var i=0; i < myblocks.length; i++){
      if(myblocks[i].type == 'variables_get'){
        let getName = Blockly.JavaScript.nameDB_.getName(myblocks[i].getFieldValue('VAR'), Blockly.VARIABLE_CATEGORY_NAME)
        if(setName == getName){
          if(myblocks[i].getParent() && myblocks[i].getParent().type == "text_print"){
            freq = '  return JSON.stringify(freq)'
          }
        }
      }
    }
  }

  var frequencyFunction = Blockly.JavaScript.provideFunction_(
  'frequency',
  [ 
    'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(x, bins) {',
    '  var x = await x',
    '  var bins = await bins',
    '  var freq = {}',
    '',
    '  x = x.filter(function(value) {',
    '    if(typeof value == "string"){',
    '      value = value.trim();',
    '    }',
    '    return (value !== null && value !== "") ? value : "";',
    '  });',
    '',

    '   function map_(k, dic) {',
    '     if (dic[k]==null){ ',
    '       dic[k] = 1;',
    '     }else{',
    '       dic[k]++;',
    '     }',
    '   }',
    '',
    '   function _map(rec) {',
    '     return map_(rec, freq)',
    '   }',
    '',
    '  x.map(_map)',

    `
    if(typeof bins[0] == "number"){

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
    }
    `,
    
    freq,
    '};'
  ]);

  var code =  frequencyFunction + '(' + value_x + ', ' + bins + ')';
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL];
};

Blockly.JavaScript['quartis'] = function(block){
  let value_x = Blockly.JavaScript.valueToCode(block, 'x', Blockly.JavaScript.ORDER_MEMBER) || ''

  var quartisFunction = Blockly.JavaScript.provideFunction_(
    'quartis',
    [ 
      'async function ' + Blockly.JavaScript.FUNCTION_NAME_PLACEHOLDER_ + '(x) {',
      '  var x = await x',
      '  x = [].concat(...x)',
      '  var qs = [];',
      `
      var x = x.filter(function (el) {
        return el != null;
      });
      `,
      '  for (var i=0; i<=1; i= i+0.25){',
      '    qs.push(math.quantileSeq(x, i))',
      '  }',
      '  return qs;',
      '};'
    ]);

  var code =  quartisFunction + '(' + value_x + ')';
  return [code, Blockly.JavaScript.ORDER_FUNCTION_CALL];
};
