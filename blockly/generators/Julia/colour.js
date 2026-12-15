Blockly.Julia['colour_picker'] = function(block) {
  // Colour picker.
  var code = Blockly.Julia.quote_(block.getFieldValue('COLOUR'));
  return [code, Blockly.Julia.ORDER_ATOMIC];
};

Blockly.Julia['colour_random'] = function(block) {
  // Generate a random colour.
  var code = '"#" * string(rand(UInt32, 1)[1], base=16, pad=6)';
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
};

Blockly.Julia['colour_rgb'] = function(block) {
  // Compose a colour from RGB components expressed as percentages.
  Blockly.Julia.definitions_['import_Colors'] = `#= 
  in your terminal type: julia
  then: 
    import Pkg; Pkg.add("pkg")
    import Pkg; Pkg.add("Colors")
    exit()
  =#
  using Colors`;
 
  var r = Blockly.Julia.valueToCode(block, 'RED',
    Blockly.Julia.ORDER_NONE) || 0;
  var g = Blockly.Julia.valueToCode(block, 'GREEN',
    Blockly.Julia.ORDER_NONE) || 0;
  var b = Blockly.Julia.valueToCode(block, 'BLUE',
    Blockly.Julia.ORDER_NONE) || 0;

  var code = '"#" * hex(RGB(' + r + '/100, ' + g + '/100, ' + b + '/100))';
  return [code, Blockly.Julia.ORDER_FUNCTION_CALL];
};

