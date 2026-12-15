var workspace;
var encodedUri;
var csvContent = "data:text/csv;charset=utf-8,";

window.addEventListener('load', function () {
   workspace = Blockly.getMainWorkspace();
   workspace.addChangeListener(connection);
   workspace.addChangeListener(dfInfoController);
 })

function connection(event){
  const event_type = 'connection';
  let block_type = '';
  let parent_block_type = '';
  let block_data = [];
  let parent_block_data = [];

  if(event.type == Blockly.Events.BLOCK_MOVE){
    let newParentBlock = workspace.getBlockById(event.newParentId);
    let movedBlock = workspace.getBlockById(event.blockId);

    if(newParentBlock){
      if(movedBlock.type == 'math_number'){
        block_data.push(movedBlock.inputList[0].fieldRow[0].value_)
      }else if(movedBlock.type == 'text'){
        block_data.push(movedBlock.inputList[0].fieldRow[1].value_)
      }else{
        for(input of movedBlock.childBlocks_){
          block_data.push(input.type)
        }
      }

      block_type = movedBlock.type;
      parent_block_type = newParentBlock.type;
      
      for(input of newParentBlock.childBlocks_){
        parent_block_data.push(input.type)
      }

      const rows = [[event_type, block_type, parent_block_type, '"[' + block_data + ']"', '"[' + parent_block_data + ']"']];

      rows.forEach(function(rowArray) {
        let row = rowArray.join(",");
        csvContent += row + "\r\n";
      });
    }
  }
}

function play(result){
  const event_type = 'play';

  const rows = [[event_type, result]];

  rows.forEach(function(rowArray) {
    let row = rowArray.join(",");
    csvContent += row + "\r\n";
  });
}

function generated(language){
  const event_type = 'generated';
  let code;

  if(language == 'JavaScript'){
    code = Blockly.JavaScript.workspaceToCode(workspace);
  }
  else if(language == 'Python'){
    code = Blockly.Python.workspaceToCode(workspace);
  }
  else if(language == 'R'){
    code = Blockly.R.workspaceToCode(workspace);
  }
  else if(language == 'Julia'){
    code = Blockly.Julia.workspaceToCode(workspace);
  }

  code = code.replace(/\n+/gm, '');
  const rows = [[event_type, code]];
  
  rows.forEach(function(rowArray) {
    let row = rowArray.join(",");
    csvContent += row + "\n";
  });
}

function download(){
   encodedUri = encodeURI(csvContent);
   window.open(encodedUri, '_self');
}

function dfInfoController(){
  contador = 0;
  
  const blocks = workspace.getAllBlocks()
  let block_types = []
  for(let item of blocks){
    block_types.push(item.type)
  }
  
  for (let i = 0; i < block_types.length; i++) {
    if (block_types[i] === 'dataframe_info') {
      contador++;
    }
  }
}