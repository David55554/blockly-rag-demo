function transpose(mat) {
  let columns = mat.length;
  let rows = mat[0].length;
  const matrix = new Array(rows).fill(0).map(() => new Array(columns).fill(0));
  
  for (var i = 0; i < rows; i++) {
    for(var j = 0; j < columns; j++){ 
      let tmp = mat[j][i];
      matrix[i][j] = tmp;
    }
  }
  return matrix;
};

var fileAsDataframe;
var dataframeLoaded;
var fileMap = new Map()

function loadFile(file) {
  dataframeLoaded = file;
  const reader = new FileReader();
  reader.readAsText(file)
  reader.onload = () => {
    fileAsDataframe = createCode(reader.result);
  }
}

function createCode(csvAsString){
  let dataString = csvAsString.split('\n')
  let columnList = dataString[0]
  
  let data = []
  for(var i = 1; i < dataString.length; i++){
    data.push(dataString[i])
  }

  columnList = columnList.split(',');
  let dataList = []
  for(item of data){
    dataList.push(item.split(','))
  }

  return `new dfd.DataFrame(${JSON.stringify(dataList)}, {columns: ${JSON.stringify(columnList)}})`
}

var load_block = ''
document.getElementById('input_file').onchange = function() {
  let selectedFile = document.getElementById('input_file').files[0]
  load_block.getInput('load').fieldRow[2].setValue(selectedFile.name)
  load_block.dataframeName = selectedFile.name
  loadFile(selectedFile)

  setTimeout(() => {
    load_block.dataframe = fileAsDataframe
    document.getElementById('input_file').value = ""
  }, 100)
}


var contador; // usando no dataframe info