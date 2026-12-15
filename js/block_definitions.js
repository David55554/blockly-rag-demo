Blockly.Blocks['lists_create_with_container'] = {
  /**
   * Mutator block for list container.
   * @this Blockly.Block
   */
  init: function() {
    //this.setColour(Blockly.Blocks.lists.HUE);
    this.appendDummyInput()
        .appendField('features');
    this.appendStatementInput('STACK');
    this.setTooltip(Blockly.Msg.LISTS_CREATE_WITH_CONTAINER_TOOLTIP);
    this.contextMenu = false;
  }
};

Blockly.Blocks['lists_create_with_item'] = {
  /**
   * Mutator bolck for adding items.
   * @this Blockly.Block
   */
  init: function() {
    //this.setColour(Blockly.Blocks.lists.HUE);
    this.appendDummyInput()
        .appendField(Blockly.Msg.LISTS_CREATE_WITH_ITEM_TITLE);
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setTooltip(Blockly.Msg.LISTS_CREATE_WITH_ITEM_TOOLTIP);
    this.contextMenu = false;
  }
};

// models
Blockly.Blocks['linear_regression_model'] = {  
  init: function() {
    this.appendValueInput("label")
      .setCheck("Array")
      .appendField("(LR Model)")
      .appendField("Label:");

    this.appendValueInput("features")
      .setCheck("Array")
      .appendField("               Features:");
      
    this.setOutput(true)
    this.setColour('#5566A6')
    this.setTooltip("Linear Regression Model")
    this.setHelpUrl("")
  }
};

Blockly.Blocks['logistic_regression_model'] = {
 init: function() {   
    this.appendValueInput("label")
      .setCheck("Array")
      .appendField("(logReg Model)")
      .appendField("Label:");

    this.appendValueInput("features")
      .setCheck("Array")
      .appendField("                      Features:")
   
   this.setOutput(true);
   this.setColour('#5566A6');
   this.setTooltip("Logistic Regression Model");
   this.setHelpUrl("");
  }
};

Blockly.Blocks['knn_model'] = {
  init: function() {
    this.appendValueInput("k")
      .setCheck("Number")
      .appendField("(knn Model)")
      .appendField("K:");
    
    this.appendValueInput("label")
      .setCheck("Array")
      .appendField("               Label:");

      this.appendValueInput("features")
      .setCheck("Array")
      .appendField("          Features:");
      
    this.setOutput(true, "Array");
    this.setColour('#5566A6');
    this.setTooltip("KNN Regression Model");
    this.setHelpUrl("");
  }
};

Blockly.Blocks['naive_bayes_model'] = {
  init: function() {
    this.appendValueInput("label")
      .setCheck("Array")
      .appendField("(naive bayes model)")
      .appendField("Label:");

    this.appendValueInput("features")
      .appendField("                              Features:")
      
    this.setOutput(true, "Array");
    this.setColour('#5566A6');
    this.setTooltip("naive bayes Regression Model");
    this.setHelpUrl("");
  }
};

Blockly.Blocks['decision_tree_model'] = {
  init: function() {
    this.appendValueInput("max_depth")
      .setCheck("Number")
      .appendField("(Decision Tree Model)")
      .appendField("max Depth:");

    this.appendValueInput("label")
      .setCheck("Array")
      .appendField("                                            Label:");
    
      this.appendValueInput("features")
      .setCheck("Array")
      .appendField("                                        Features:");
      
        
    this.setOutput(true, "Array");
    this.setColour('#5566A6');
    this.setTooltip("Linear Regression Model");
    this.setHelpUrl("");
  }
};

Blockly.Blocks['neural_network_model'] = {
  init: function() {
    this.appendValueInput("hidden_layers")
      .setCheck("Array")
      .appendField("                          Hidden Layers: ");

    this.appendValueInput("label")
      .setCheck("Array")
      .appendField("(Neural Network Model)")
      .appendField("Label:");

    this.appendValueInput("features")
      .setCheck("Array")
      .appendField("                                   Features:");
      
        
    this.setOutput(true, "Array");
    this.setColour('#5566A6');
    this.setTooltip("Neural Network Model");
    this.setHelpUrl("");
  }
};

Blockly.Blocks['kmeans'] = {
  init: function() {
    this.appendValueInput("k")
      .setCheck("Number")   
      .appendField("(KMeans)")
      .appendField("K:");

    this.appendValueInput("features")
      .setCheck("Array")   
      .appendField("      Features:")
      
    this.setOutput(true, "Array");
    this.setColour('#5566A6');
    this.setTooltip("KMeans");
    this.setHelpUrl("");
  }
};

// predictors
Blockly.Blocks['linear_regression_predictor'] = {
  init: function() {
    this.appendValueInput("model")
      .setCheck("Array")
      .appendField("(LR Predictor)")
      .appendField("Model:");
      
    this.appendValueInput("features")
      .setCheck("Array")
      .appendField("                    Features:");

        
    this.setOutput(true, "Array");
    this.setColour('#9D65A6');
    this.setTooltip("Linear Regression Model");
    this.setHelpUrl("");
  }
};

Blockly.Blocks['logistic_regression_predictor'] = {
  init: function() {
    this.appendValueInput("model")
      .setCheck("Array")
      .appendField("(logReg Predictor)")
      .appendField("Model:");
 
    this.appendValueInput("features")
      .setCheck("Array")
      .appendField("                           Features:");
 
    this.setOutput(true, "Array");
    this.setColour('#9D65A6');
    this.setTooltip("Logistic Regression Predictor");
    this.setHelpUrl("");
  }
};

Blockly.Blocks['knn_predictor'] = {
  init: function() {
    this.appendValueInput("model")
      .setCheck("Array")       
      .appendField("(knn Predictor)")
      .appendField("Model: ");
      
    this.appendValueInput("features")
      .setCheck("Array")
      .appendField("                      Features:")

    this.setOutput(true, "Array");
    this.setColour('#9D65A6');
    this.setTooltip("KNN Regression Predictor");
    this.setHelpUrl("");
  }
};

Blockly.Blocks['naive_bayes_predictor'] = {
  init: function() {
    this.appendValueInput("model")
      .setCheck("Array")
      .appendField("(naive bayes predictor)")
      .appendField("Model:");

    this.appendValueInput("features")
      .setCheck("Array")
      .appendField("                                   Features:")

      
    this.setOutput(true, "Array");
    this.setColour('#9D65A6');
    this.setTooltip("naive bayes Regression Model");
    this.setHelpUrl("");
  }
};

Blockly.Blocks['decision_tree_predictor'] = {
  init: function() {
    this.appendValueInput("model")
      .setCheck("Array")
      .appendField("(Decision Tree Predictor)")
      .appendField("Model:");

    this.appendValueInput("features")
      .setCheck("Array")
      .appendField("                                      Features:")
      
    this.setOutput(true, "Array");
    this.setColour('#9D65A6');
    this.setTooltip("Decision Tree Predictor");
    this.setHelpUrl("");
  }
};


Blockly.Blocks['neural_network_predictor'] = {
   init: function() {
     this.appendValueInput("model")
      .setCheck("Array")
      .appendField("(Neural Network Predictor)")
      .appendField("Model:");

    this.appendValueInput("features")
      .setCheck("Array")
      .appendField("                                        Features:")
      
    this.setOutput(true, "Array");
    this.setColour('#9D65A6');
    this.setTooltip("Neural Network Predictor");
    this.setHelpUrl("");
  }
};

/** metrics */
Blockly.Blocks['score'] = {
  init: function() {
    this.appendValueInput("model")
      .setCheck("Array")
      .appendField("(Score)")
      .appendField("Model:");
      
    this.setOutput(true, "Number");
    this.setColour('#659AA6');
    this.setTooltip("Score");
    this.setHelpUrl("");
  }
};

Blockly.Blocks['accuracy'] = {
  /**
   * Block for creating a list with any number of elements of any type.
   * @this Blockly.Block
   */
  
  init: function() {
    
      /* Input labels */
    this.appendValueInput("predictor")
      .appendField("(Accuracy)")
      .appendField("Predictor: ");
      
    this.appendValueInput("expected_y")
      .setCheck("Array")
      .appendField("Expected Y: ");

    this.setOutput(true, "Number");
    this.setColour('#659AA6');
    this.setTooltip("Score");
    this.setHelpUrl("");
  },

};

Blockly.Blocks['confusionMatrix'] = {
  /**
   * @this Blockly.Block
   */
  
  init: function() {
    
      /* Input labels */
    this.appendValueInput("predictor")
      .appendField("(Confusion Matrix)")
      .appendField("Predicted: ");
      
    this.appendValueInput("true_labels")
      .setCheck("Array")
      .appendField("True Labels: ");

    this.setOutput(true, "Number");
    this.setColour('#659AA6');
    this.setTooltip("Confusion Matrix");
    this.setHelpUrl("");
  },
};

Blockly.Blocks['precisionRecall'] = {
  /**
   * @this Blockly.Block
   */
  
  init: function() {
    
      /* Input labels */
    this.appendValueInput("predictor")
      .appendField("(Precision, Recall)")
      .appendField("Predicted: ");
      
    this.appendValueInput("true_labels")
      .setCheck("Array")
      .appendField("True Labels: ");

    this.setOutput(true, "Number");
    this.setColour('#659AA6');
    this.setTooltip("Precision, Recall");
    this.setHelpUrl("");
  },
};

Blockly.Blocks['r2'] = {
  /**
   * Block for creating a list with any number of elements of any type.
   * @this Blockly.Block
   */
  
  init: function() {
    
    /* Input model */
    this.appendValueInput("model")
      .appendField("(R2) ")
      .appendField("Y: ");
    
      /* Input labels */
    this.appendValueInput("expected_y")
      .setCheck("Array")
      .appendField("Expected Y: ");
      
    this.setOutput(true, "Array");
    this.setColour('#659AA6');
    this.setTooltip("R2");
    this.setHelpUrl("");
  }
};

/** graphs */
Blockly.Blocks['lineGraph'] = {
  init: function() {

    this.appendValueInput("x")
    .appendField("(Line Graph):")
      .appendField("X: ")
      .setCheck("Array");
    
    this.appendValueInput("y")
      .appendField("                        Y: ")
      .setCheck("Array");

    this.appendValueInput("layout")
      .appendField("                layout:");

    this.setPreviousStatement(true)
    this.setNextStatement(true)
      
    this.setOutput(false);
    this.setColour('green');
    this.setTooltip("Line Graph");
    this.setHelpUrl("");
  }
};

Blockly.Blocks['pieGraph'] = {
  init: function() {

    this.appendValueInput("x")
      .appendField("(Pie Graph): ")
      .appendField("X: ")
      .setCheck("Array");
    
    this.appendValueInput("y")
      .appendField("                       Y: ")
      .setCheck("Array");

    this.appendValueInput("layout")
      .appendField("               layout:");

    this.setPreviousStatement(true)
    this.setNextStatement(true)

    this.setOutput(false);
    this.setColour('green');
    this.setTooltip("Pie Graph");
    this.setHelpUrl("");
  }
};

Blockly.Blocks['barGraph'] = {
  init: function() {

    this.appendValueInput("x")
      .appendField("(Bar Graph): ")
      .appendField("X: ")
      .setCheck("Array");
    
    this.appendValueInput("y")
      .appendField("                       Y: ")
      .setCheck("Array");
    
    this.appendValueInput("layout")
      .appendField("               layout:");

    this.setPreviousStatement(true)
    this.setNextStatement(true)
    
    this.setOutput(false);
    this.setColour('green');
    this.setTooltip("Bar Graph");
    this.setHelpUrl("");
  }
};

Blockly.Blocks['histogramGraph'] = {
  init: function() {

    this.appendValueInput("x")
      .appendField("(Histogram Graph) ")
      .appendField("X: ")
      .setCheck("Array");
    
    this.appendValueInput("y")
      .appendField("                             Bins: ")

    this.appendValueInput("layout")
      .appendField("                           layout:");

    this.setPreviousStatement(true)
    this.setNextStatement(true)
    
    this.setOutput(false);
    this.setColour('green');
    this.setTooltip("Histogram Graph");
    this.setHelpUrl("");
  }
};

Blockly.Blocks['boxplotGraph'] = {
  init: function() {

    this.appendValueInput("x")
      .appendField("(boxplot Graph) ")
      .appendField("X: ")
      .setCheck("Array");
    
    
    this.appendValueInput("layout")
      .appendField("                     layout:");
    
    this.setPreviousStatement(true)
    this.setNextStatement(true)

    this.setOutput(false);
    this.setColour('green');
    this.setTooltip("boxplot Graph");
    this.setHelpUrl("");
  }
};

Blockly.Blocks['scatterGraph'] = {
  init: function() {

    this.appendValueInput("x")
      .appendField("(Scatter Graph) ")
      .appendField("X: ")
      .setCheck("Array");
    
    this.appendValueInput("y")
      .appendField("                            Y: ")
      .setCheck("Array");
    
    this.appendValueInput("colour")
      .appendField("                   Colour: ")
      .setCheck("Array");

    this.appendValueInput("layout")
      .appendField("                     layout:");

    this.setPreviousStatement(true)
    this.setNextStatement(true)
    
    this.setOutput(false);
    this.setColour('green');
    this.setTooltip("Scatter Graph");
    this.setHelpUrl("");
  }
};

Blockly.Blocks['tableViewGraph'] = {
  init: function() {

    this.appendValueInput("tableView")
      .appendField("(Table View Graph) ")
      .appendField("DataFrame: ")
    
    this.setPreviousStatement(true)
    this.setNextStatement(true)
    
    this.setOutput(false);
    this.setColour('green');
    this.setTooltip("table view graph");
    this.setHelpUrl("");
    this.setOutput(false);
  }
};

Blockly.Blocks['mapGraph'] = {
  init: function() {

    this.appendDummyInput('map')
      .appendField("Country")
      .appendField(new Blockly.FieldDropdown([
        ['Brazil', 'brazil'],
        ['USA', 'usa'],
        ['World', 'world']
      ]), 'COUNTRY')

    this.appendValueInput("location")
      .appendField("(Maps)")
      .appendField("   Location: ")

    this.appendValueInput("values")
      .appendField("                    Values: ")
    
    this.appendValueInput("zoom")
      .appendField("                     Zoom: ")
    
    this.setPreviousStatement(true)
    this.setNextStatement(true)
    
    this.setOutput(false);
    this.setColour('green');
    this.setTooltip("table view graph");
    this.setHelpUrl("");
    this.setOutput(false);
  }
};

Blockly.Blocks['heatMap'] = {
  init: function(){
    this.appendValueInput('data')
      .appendField('(Heat Map)')
      .appendField('Data:')
    
    this.setPreviousStatement(true)
    this.setNextStatement(true)
    
    this.setOutput(false);
    this.setColour('green');
    this.setTooltip("Heat Map");
    this.setHelpUrl("");
    this.setOutput(false);
  }
}

/** layout */
Blockly.Blocks['layout'] = {
  /**
   * Block for creating a list with any number of elements of any type.
   * @this Blockly.Block
   */
  
  init: function() {
    
    this.updateShape_();
    this.setMutator(new Blockly.Mutator(['lists_create_with_item']));
    this.itemCount_ = 3;

    /*
    this.appendDummyInput("layout")
      .appendField("Layout")
    */ 
      
    this.setOutput(true, "Array");
    this.setColour('green');
    this.setTooltip("KMeans");
    this.setHelpUrl("");
  },
  /**
   * Create XML to represent list inputs.
    @return {!Element} XML storage element.
   * @this Blockly.Block
   */
  mutationToDom: function() {
    var container = document.createElement('mutation');
    container.setAttribute('items', this.itemCount_);
    return container;
  },
  /**
   * Parse XML to restore the list inputs.
   * @param {!Element} xmlElement XML storage element.
   * @this Blockly.Block
   */
  domToMutation: function(xmlElement) {
    this.itemCount_ = parseInt(xmlElement.getAttribute('items'), 10);
    this.updateShape_();
  },
  /**
   * Populate the mutator's dialog with this block's components.
   * @param {!Blockly.Workspace} workspace Mutator's workspace.
   * @return {!Blockly.Block} Root block in mutator.
   * @this Blockly.Block
   */
  decompose: function(workspace) {
    var containerBlock = workspace.newBlock('lists_create_with_container');
    containerBlock.initSvg();
    var connection = containerBlock.getInput('STACK').connection;
    for (var i = 0; i < this.itemCount_; i++) {
      var itemBlock = workspace.newBlock('lists_create_with_item');
      itemBlock.initSvg();
      connection.connect(itemBlock.previousConnection);
      connection = itemBlock.nextConnection;
    }
    return containerBlock;
  },
  /**
   * Reconfigure this block based on the mutator dialog's components.
   * @param {!Blockly.Block} containerBlock Root block in mutator.
   * @this Blockly.Block
   */
  compose: function(containerBlock) {
    var itemBlock = containerBlock.getInputTargetBlock('STACK');
    // Count number of inputs.
    var connections = [];
    while (itemBlock) {
      connections.push(itemBlock.valueConnection_);
      itemBlock = itemBlock.nextConnection &&
          itemBlock.nextConnection.targetBlock();
    }
    // Disconnect any children that don't belong.
    for (var i = 0; i < this.itemCount_; i++) {
      var connection = this.getInput('ADD' + i).connection.targetConnection;
      if (connection && connections.indexOf(connection) == -1) {
        connection.disconnect();
      }
    }
    this.itemCount_ = connections.length;
    this.updateShape_();
    // Reconnect any child blocks.
    for (var i = 0; i < this.itemCount_; i++) {
      Blockly.Mutator.reconnect(connections[i], this, 'ADD' + i);
    }
  },
  /**
   * Store pointers to any connected child blocks.
   * @param {!Blockly.Block} containerBlock Root block in mutator.
   * @this Blockly.Block
   */
  saveConnections: function(containerBlock) {
    var itemBlock = containerBlock.getInputTargetBlock('STACK');
    var i = 0;
    while (itemBlock) {
      var input = this.getInput('ADD' + i);
      itemBlock.valueConnection_ = input && input.connection.targetConnection;
      i++;
      itemBlock = itemBlock.nextConnection &&
          itemBlock.nextConnection.targetBlock();
    }
  },
  /**
   * Modify this block to have the correct number of inputs.
   * @private
   * @this Blockly.Block
   */
  updateShape_: function() {
    if (this.itemCount_ && this.getInput('EMPTY')) {
      this.removeInput('EMPTY');
    } else if (!this.itemCount_ && !this.getInput('EMPTY')) {
      this.appendDummyInput('EMPTY')
      .appendField('Layout  ')
    }
    // Add new inputs.
    for (var i = 0; i < this.itemCount_; i++) {
      var deafultText = '';
      if (!this.getInput('ADD' + i)) {
        if(i == 0){deafultText = 'xaxis';}
        if(i == 1){deafultText = 'yaxis'}
        if(i == 2){deafultText = 'title'}

        var input = this.appendValueInput('ADD' + i)
        if(i == 0){
          input.appendField('Layout')
        }
        if(i > 0){
          input.appendField('                  ')
        }
        input.appendField(new Blockly.FieldTextInput(deafultText),
        'FIELDNAME' + i);

      }
    }
    // Remove deleted inputs.
    while (this.getInput('ADD' + i)) {
      this.removeInput('ADD' + i);
      i++;
    }
  }
};

Blockly.Blocks['log'] = {
  /**
   * Block for creating a list with any number of elements of any type.
   * @this Blockly.Block
   */
  
  init: function() {

    this.appendValueInput("log")
      .appendField("Log: ")
    
    
    this.setOutput(false);
    this.setColour('#5ba58c');
    this.setTooltip("log");
    this.setHelpUrl("");
  }
};


Blockly.Blocks['frequency'] = {
  /**
   * Block for creating a list with any number of elements of any type.
   * @this Blockly.Block
   */
  
  init: function() {

    this.appendValueInput("x")
      .appendField("(Frequency) ")
      .appendField("X: ")
      .setCheck('Array')

    this.appendValueInput('bins')
      .appendField('                   bins:')
      .setCheck('Array')
    
    this.setOutput(false);
    this.setColour('#2E5159');
    this.setTooltip("Frequency");
    this.setHelpUrl("");
    this.setOutput(true);
  }
};

Blockly.Blocks['quartis'] = {
  /**
   * Block for creating a list with any number of elements of any type.
   * @this Blockly.Block
   */
  
  init: function() {

    this.appendValueInput("x")
      .appendField("(Quartis) ")
      .appendField("X: ")
      .setCheck('Array')
    
    
    this.setOutput(false);
    this.setColour('#2E5159');
    this.setTooltip("Quartis");
    this.setHelpUrl("");
    this.setOutput(true);
  }
};

Blockly.Blocks['read'] = {
  /**
   * Block for creating a list with any number of elements of any type.
   * @this Blockly.Block
   */
  
  init: function() {

    this.appendValueInput("read")
      .appendField("(Read) ")
      .appendField("DataFrame: ")
    
    
    this.setOutput(false);
    this.setColour('#596570');
    this.setTooltip("DataFrame Read");
    this.setHelpUrl("");
    this.setOutput(true);
  }
};

Blockly.Blocks['dataframe_dic'] = {
  /**
   * Block for creating a list with any number of elements of any type.
   * @this Blockly.Block
   */
  
  init: function() {
    
    this.updateShape_();
    this.setMutator(new Blockly.Mutator(['lists_create_with_item']));
    this.itemCount_ = 3;

    /*
    this.appendDummyInput("layout")
      .appendField("Layout")
    */ 
      
    this.setOutput(true, "Array");
    this.setColour('#596570');
    this.setTooltip("data frame dictionary");
    this.setHelpUrl("");
  },
  /**
   * Create XML to represent list inputs.
    @return {!Element} XML storage element.
   * @this Blockly.Block
   */
  mutationToDom: function() {
    var container = document.createElement('mutation');
    container.setAttribute('items', this.itemCount_);
    return container;
  },
  /**
   * Parse XML to restore the list inputs.
   * @param {!Element} xmlElement XML storage element.
   * @this Blockly.Block
   */
  domToMutation: function(xmlElement) {
    this.itemCount_ = parseInt(xmlElement.getAttribute('items'), 10);
    this.updateShape_();
  },
  /**
   * Populate the mutator's dialog with this block's components.
   * @param {!Blockly.Workspace} workspace Mutator's workspace.
   * @return {!Blockly.Block} Root block in mutator.
   * @this Blockly.Block
   */
  decompose: function(workspace) {
    var containerBlock = workspace.newBlock('lists_create_with_container');
    containerBlock.initSvg();
    var connection = containerBlock.getInput('STACK').connection;
    for (var i = 0; i < this.itemCount_; i++) {
      var itemBlock = workspace.newBlock('lists_create_with_item');
      itemBlock.initSvg();
      connection.connect(itemBlock.previousConnection);
      connection = itemBlock.nextConnection;
    }
    return containerBlock;
  },
  /**
   * Reconfigure this block based on the mutator dialog's components.
   * @param {!Blockly.Block} containerBlock Root block in mutator.
   * @this Blockly.Block
   */
  compose: function(containerBlock) {
    var itemBlock = containerBlock.getInputTargetBlock('STACK');
    // Count number of inputs.
    var connections = [];
    while (itemBlock) {
      connections.push(itemBlock.valueConnection_);
      itemBlock = itemBlock.nextConnection &&
          itemBlock.nextConnection.targetBlock();
    }
    // Disconnect any children that don't belong.
    for (var i = 0; i < this.itemCount_; i++) {
      var connection = this.getInput('ADD' + i).connection.targetConnection;
      if (connection && connections.indexOf(connection) == -1) {
        connection.disconnect();
      }
    }
    this.itemCount_ = connections.length;
    this.updateShape_();
    // Reconnect any child blocks.
    for (var i = 0; i < this.itemCount_; i++) {
      Blockly.Mutator.reconnect(connections[i], this, 'ADD' + i);
    }
  },
  /**
   * Store pointers to any connected child blocks.
   * @param {!Blockly.Block} containerBlock Root block in mutator.
   * @this Blockly.Block
   */
  saveConnections: function(containerBlock) {
    var itemBlock = containerBlock.getInputTargetBlock('STACK');
    var i = 0;
    while (itemBlock) {
      var input = this.getInput('ADD' + i);
      itemBlock.valueConnection_ = input && input.connection.targetConnection;
      i++;
      itemBlock = itemBlock.nextConnection &&
          itemBlock.nextConnection.targetBlock();
    }
  },
  /**
   * Modify this block to have the correct number of inputs.
   * @private
   * @this Blockly.Block
   */
  updateShape_: function() {
    if (this.itemCount_ && this.getInput('EMPTY')) {
      this.removeInput('EMPTY');
    } else if (!this.itemCount_ && !this.getInput('EMPTY')) {
      this.appendDummyInput('EMPTY')
      .appendField('(dataFrame dictionary)')
    }
    // Add new inputs.
    for (var i = 0; i < this.itemCount_; i++) {
      var deafultText = '';
      if (!this.getInput('ADD' + i)) {

        var input = this.appendValueInput('ADD' + i)
        if(i == 0){
          input.appendField('(dataFrame dictionary)  ')
        }
        if(i > 0){
          input.appendField('                                             ')
        }
        input.appendField(new Blockly.FieldTextInput(deafultText),
        'FIELDNAME' + i);

      }
    }
    // Remove deleted inputs.
    while (this.getInput('ADD' + i)) {
      this.removeInput('ADD' + i);
      i++;
    }
  }
};

Blockly.Blocks['select'] = {
  /**
   * Block for creating a list with any number of elements of any type.
   * @this Blockly.Block
   */
  
  init: function() {
    
    this.updateShape_();
    this.setMutator(new Blockly.Mutator(['lists_create_with_item']));
    this.itemCount_ = 1;

    this.appendValueInput("select")
    .appendField("(Select) ")
    .appendField("DataFrame: ")
      
    this.setOutput(true);
    this.setColour('#596570');
    this.setTooltip("Select");
    this.setHelpUrl("");
  },
  /**
   * Create XML to represent list inputs.
    @return {!Element} XML storage element.
   * @this Blockly.Block
   */
  mutationToDom: function() {
    var container = document.createElement('mutation');
    container.setAttribute('items', this.itemCount_);
    return container;
  },
  /**
   * Parse XML to restore the list inputs.
   * @param {!Element} xmlElement XML storage element.
   * @this Blockly.Block
   */
  domToMutation: function(xmlElement) {
    this.itemCount_ = parseInt(xmlElement.getAttribute('items'), 10);
    this.updateShape_();
  },
  /**
   * Populate the mutator's dialog with this block's components.
   * @param {!Blockly.Workspace} workspace Mutator's workspace.
   * @return {!Blockly.Block} Root block in mutator.
   * @this Blockly.Block
   */
  decompose: function(workspace) {
    var containerBlock = workspace.newBlock('lists_create_with_container');
    containerBlock.initSvg();
    var connection = containerBlock.getInput('STACK').connection;
    for (var i = 0; i < this.itemCount_; i++) {
      var itemBlock = workspace.newBlock('lists_create_with_item');
      itemBlock.initSvg();
      connection.connect(itemBlock.previousConnection);
      connection = itemBlock.nextConnection;
    }
    return containerBlock;
  },
  /**
   * Reconfigure this block based on the mutator dialog's components.
   * @param {!Blockly.Block} containerBlock Root block in mutator.
   * @this Blockly.Block
   */
  compose: function(containerBlock) {
    var itemBlock = containerBlock.getInputTargetBlock('STACK');
    // Count number of inputs.
    var connections = [];
    while (itemBlock) {
      connections.push(itemBlock.valueConnection_);
      itemBlock = itemBlock.nextConnection &&
          itemBlock.nextConnection.targetBlock();
    }
    // Disconnect any children that don't belong.
    for (var i = 0; i < this.itemCount_; i++) {
      var connection = this.getInput('ADD' + i).connection.targetConnection;
      if (connection && connections.indexOf(connection) == -1) {
        connection.disconnect();
      }
    }
    this.itemCount_ = connections.length;
    this.updateShape_();
    // Reconnect any child blocks.
    for (var i = 0; i < this.itemCount_; i++) {
      Blockly.Mutator.reconnect(connections[i], this, 'ADD' + i);
    }
  },
  /**
   * Store pointers to any connected child blocks.
   * @param {!Blockly.Block} containerBlock Root block in mutator.
   * @this Blockly.Block
   */
  saveConnections: function(containerBlock) {
    var itemBlock = containerBlock.getInputTargetBlock('STACK');
    var i = 0;
    while (itemBlock) {
      var input = this.getInput('ADD' + i);
      itemBlock.valueConnection_ = input && input.connection.targetConnection;
      i++;
      itemBlock = itemBlock.nextConnection &&
          itemBlock.nextConnection.targetBlock();
    }
  },
  /**
   * Modify this block to have the correct number of inputs.
   * @private
   * @this Blockly.Block
   */
  updateShape_: function() {
    if (this.itemCount_ && this.getInput('EMPTY')) {
      this.removeInput('EMPTY');
    } else if (!this.itemCount_ && !this.getInput('EMPTY')) {
      this.appendDummyInput('EMPTY')
      .appendField('(Select)')
    }
    // Add new inputs.
    for (var i = 0; i < this.itemCount_; i++) {

      if (!this.getInput('ADD' + i)) {

        var input = this.appendValueInput('ADD' + i)
        input.appendField('                       Field')
            

      }
    }
    // Remove deleted inputs.
    while (this.getInput('ADD' + i)) {
      this.removeInput('ADD' + i);
      i++;
    }
  }
};

Blockly.Blocks['headTail'] = {
  
  init: function(){
    
    this.appendValueInput('dataframe')
    .appendField('Head Tail:')
    .appendField(new Blockly.FieldDropdown([
      ['Head', 'head'],
      ['Tail', 'tail']
    ]), 'FIELDNAME')

    this.appendValueInput('n')
      .appendField('                        N:')
      .setCheck('Number')

    this.setColour('#596570');
    this.setTooltip("head Tail");
    this.setHelpUrl("");
    this.setOutput(true);

  }
}

Blockly.Blocks['groupby'] = {
  
  init: function(){
    
    this.appendValueInput('dataframe')
    .appendField('(Group By)')
    .appendField('dataframe:')

    this.appendValueInput('by')
    .appendField('                     By:')
    .setCheck('String')

    this.setColour('#596570');
    this.setTooltip("Group By");
    this.setHelpUrl("");
    this.setOutput(true);

  }
}

Blockly.Blocks['aggFunc'] = {
  
  init: function(){
    
    this.appendValueInput('dataframe')
    .appendField('AggFunc:')
    .appendField(new Blockly.FieldDropdown([
      ['mean', 'mean'],
      ['sum', 'sum'],
      ['count', 'count'],
      ['max', 'max'],
      ['min', 'min'],
      ['std', 'std'],
      ['variance', 'var'],
    ]), 'FIELDNAME')

    this.appendValueInput('on')
      .appendField('                        On:')

    this.setColour('#596570');
    this.setTooltip("Agg Func");
    this.setHelpUrl("");
    this.setOutput(true);

  }
}

Blockly.Blocks['filter'] = {
  /**
   * Block for creating a list with any number of elements of any type.
   * @this Blockly.Block
   */
  
  init: function() {
    
    this.updateShape_();
    this.setMutator(new Blockly.Mutator(['lists_create_with_item']));
    this.itemCount_ = 1;

    this.appendValueInput("dataframe")
    .appendField("(Filter) ")
    .appendField("DataFrame: ")
      
    this.setOutput(true);
    this.setColour('#596570');
    this.setTooltip("Filter");
    this.setHelpUrl("");
  },
  /**
   * Create XML to represent list inputs.
    @return {!Element} XML storage element.
   * @this Blockly.Block
   */
  mutationToDom: function() {
    var container = document.createElement('mutation');
    container.setAttribute('items', this.itemCount_);
    return container;
  },
  /**
   * Parse XML to restore the list inputs.
   * @param {!Element} xmlElement XML storage element.
   * @this Blockly.Block
   */
  domToMutation: function(xmlElement) {
    this.itemCount_ = parseInt(xmlElement.getAttribute('items'), 10);
    this.updateShape_();
  },
  /**
   * Populate the mutator's dialog with this block's components.
   * @param {!Blockly.Workspace} workspace Mutator's workspace.
   * @return {!Blockly.Block} Root block in mutator.
   * @this Blockly.Block
   */
  decompose: function(workspace) {
    var containerBlock = workspace.newBlock('lists_create_with_container');
    containerBlock.initSvg();
    var connection = containerBlock.getInput('STACK').connection;
    for (var i = 0; i < this.itemCount_; i++) {
      var itemBlock = workspace.newBlock('lists_create_with_item');
      itemBlock.initSvg();
      connection.connect(itemBlock.previousConnection);
      connection = itemBlock.nextConnection;
    }
    return containerBlock;
  },
  /**
   * Reconfigure this block based on the mutator dialog's components.
   * @param {!Blockly.Block} containerBlock Root block in mutator.
   * @this Blockly.Block
   */
  compose: function(containerBlock) {
    var itemBlock = containerBlock.getInputTargetBlock('STACK');
    // Count number of inputs.
    var connections = [];
    while (itemBlock) {
      connections.push(itemBlock.valueConnection_);
      itemBlock = itemBlock.nextConnection &&
          itemBlock.nextConnection.targetBlock();
    }
    // Disconnect any children that don't belong.
    for (var i = 0; i < this.itemCount_; i++) {
      var connection = this.getInput('ADD' + i).connection.targetConnection;
      if (connection && connections.indexOf(connection) == -1) {
        connection.disconnect();
      }
    }
    this.itemCount_ = connections.length;
    this.updateShape_();
    // Reconnect any child blocks.
    for (var i = 0; i < this.itemCount_; i++) {
      Blockly.Mutator.reconnect(connections[i], this, 'ADD' + i);
    }
  },
  /**
   * Store pointers to any connected child blocks.
   * @param {!Blockly.Block} containerBlock Root block in mutator.
   * @this Blockly.Block
   */
  saveConnections: function(containerBlock) {
    var itemBlock = containerBlock.getInputTargetBlock('STACK');
    var i = 0;
    while (itemBlock) {
      var input = this.getInput('ADD' + i);
      itemBlock.valueConnection_ = input && input.connection.targetConnection;
      i++;
      itemBlock = itemBlock.nextConnection &&
          itemBlock.nextConnection.targetBlock();
    }
  },
  /**
   * Modify this block to have the correct number of inputs.
   * @private
   * @this Blockly.Block
   */
  updateShape_: function() {
    if (this.itemCount_ && this.getInput('EMPTY')) {
      this.removeInput('EMPTY');
    } else if (!this.itemCount_ && !this.getInput('EMPTY')) {
      this.appendDummyInput('EMPTY')
    }
    // Add new inputs.
    for (var i = 0; i < this.itemCount_; i++) {

      if (!this.getInput('ADD' + i)) {

        var input = this.appendValueInput('ADD' + i) //input values
        
        if(i == 0){
          input.appendField('              ')
        }

        if(i > 0){
          input.appendField(new Blockly.FieldDropdown([
            ['AND', 'and'],
            ['OR', 'or']
          ]), 'MIDDLE'+i)
        }

        input.appendField(new Blockly.FieldTextInput('Field'),
        'FIELDNAME' + i);

        input.appendField(new Blockly.FieldDropdown([
          ['>', 'gt'],
          ['<', 'lt'],
          ['>=', 'ge'],
          ['<=', 'le'],
          ['==', 'eq'],
          ['!=', 'ne'],
        ]), 'DROPDOWN'+i)

      }
    }
    // Remove deleted inputs.
    while (this.getInput('ADD' + i)) {
      this.removeInput('ADD' + i);
      i++;
    }
  }
};

Blockly.Blocks['load'] = {

  init: function(){

    this.dataframe = ''
    this.dataframeName = ''

    var imageClick = function() {
      const element = document.getElementById('input_file');
      element.click();
      load_block = this.sourceBlock_
    };

    var fileInput = new Blockly.FieldImage(
      "./js/img/file.png", 15, 15,"*");
      
    fileInput.setOnClickHandler(imageClick);
      
    var input = this.appendDummyInput("load")
      .appendField('OPEN FILE')
		  .appendField(fileInput)

      var field = new Blockly.Field('No File'); 
      input.appendField(field)

  
    this.setColour('#596570');
    this.setTooltip("Load dataframe");
    this.setHelpUrl("");
    this.setOutput(true);
  }
}

Blockly.Blocks['dataframe_info'] = {

  init: function(){

    this.appendValueInput('dataframe')
    .appendField('Dataframe info')
  
    this.setColour('#596570');
    this.setTooltip("dataframe info");
    this.setHelpUrl("");
    this.setOutput(false);
  }
}

Blockly.Blocks['train_test_split'] = {
  init: function(){
    this.appendValueInput('teste_size')
    .appendField('                              Test Size')
    .setCheck('Number')

    this.appendValueInput('dataframe')
    .appendField('(train test split)')
    .appendField('DataFrame')
    
    this.appendValueInput('label')
    .appendField('                                   Label')

    this.appendValueInput('features')
    .appendField('                              Features')

    this.setColour('#596570');
    this.setTooltip("train teste split");
    this.setHelpUrl("");
    this.setOutput(true);

  }
}

Blockly.Blocks['selector_train_test_split'] = {
  init: function(){

    this.appendValueInput('train_test')
    .appendField('train test split')
    .appendField(new Blockly.FieldDropdown([
      ['x train', 'x_train'],
      ['x test', 'x_test'],
      ['y train', 'y_train'],
      ['y test', 'y_test'],
    ]), 'FIELDNAME')


    this.setColour('#596570');
    this.setTooltip("train test split selector");
    this.setHelpUrl("");
    this.setOutput(true);

  }
}

Blockly.Blocks['async'] = {
  init: function(){

    this.appendDummyInput()
    .appendField('to do async')

  this.appendStatementInput('DO')

  this.setColour('#596570');
  this.setTooltip("async function");
  this.setHelpUrl("");

  }
}

Blockly.Blocks['db_connection'] = {
  init: function(){

    this.appendDummyInput()
    .appendField('DataBase type:')
    .appendField(new Blockly.FieldDropdown([
      ['MYSQL', 'mysql'],
    ]), 'FIELDNAME')
    
    this.appendValueInput('user')
      .appendField('                                    User:');
    
    this.appendValueInput('password')
      .appendField('                            Password:');
    
    this.appendValueInput('server')
      .appendField('                                 Server:');
    
    this.appendValueInput('database')
      .appendField('                            DataBase:');

    this.setOutput(true)
    this.setColour('#596570');
    this.setTooltip("async function");
    this.setHelpUrl("");

  }
}

Blockly.Blocks['db_select'] = {
  init: function(){
    this.appendValueInput('from')
      .appendField('SELECT * FROM:')

    this.appendValueInput('connection')
      .appendField('          Connection:')
    

    this.setOutput(true)
    this.setColour('#596570');
    this.setTooltip("async function");
    this.setHelpUrl("");
  }
}

Blockly.Blocks['correlation'] = {
  init: function(){
    this.appendValueInput('dataframe')
      .appendField('(Correlation)')
      .appendField('DataFrame:')
    

    this.setOutput(true)
    this.setColour('#659AA6');
    this.setTooltip("Correlation");
    this.setHelpUrl("");
  }
}

Blockly.Blocks['concat_dataframe'] = {
  /**
   * Block for creating a list with any number of elements of any type.
   * @this Blockly.Block
   */
  
  init: function() {
    
    this.updateShape_();
    this.setMutator(new Blockly.Mutator(['lists_create_with_item']));
    this.itemCount_ = 1;

    this.appendDummyInput("dataframe")
    .appendField("concat dataframes:")
      
    this.setOutput(true);
    this.setColour('#596570');
    this.setTooltip("Concatenate multiple dataframes into one.");
    this.setHelpUrl("");
  },
  /**
   * Create XML to represent list inputs.
    @return {!Element} XML storage element.
   * @this Blockly.Block
   */
  mutationToDom: function() {
    var container = document.createElement('mutation');
    container.setAttribute('items', this.itemCount_);
    return container;
  },
  /**
   * Parse XML to restore the list inputs.
   * @param {!Element} xmlElement XML storage element.
   * @this Blockly.Block
   */
  domToMutation: function(xmlElement) {
    this.itemCount_ = parseInt(xmlElement.getAttribute('items'), 10);
    this.updateShape_();
  },
  /**
   * Populate the mutator's dialog with this block's components.
   * @param {!Blockly.Workspace} workspace Mutator's workspace.
   * @return {!Blockly.Block} Root block in mutator.
   * @this Blockly.Block
   */
  decompose: function(workspace) {
    var containerBlock = workspace.newBlock('lists_create_with_container');
    containerBlock.initSvg();
    var connection = containerBlock.getInput('STACK').connection;
    for (var i = 0; i < this.itemCount_; i++) {
      var itemBlock = workspace.newBlock('lists_create_with_item');
      itemBlock.initSvg();
      connection.connect(itemBlock.previousConnection);
      connection = itemBlock.nextConnection;
    }
    return containerBlock;
  },
  /**
   * Reconfigure this block based on the mutator dialog's components.
   * @param {!Blockly.Block} containerBlock Root block in mutator.
   * @this Blockly.Block
   */
  compose: function(containerBlock) {
    var itemBlock = containerBlock.getInputTargetBlock('STACK');
    // Count number of inputs.
    var connections = [];
    while (itemBlock) {
      connections.push(itemBlock.valueConnection_);
      itemBlock = itemBlock.nextConnection &&
          itemBlock.nextConnection.targetBlock();
    }
    // Disconnect any children that don't belong.
    for (var i = 0; i < this.itemCount_; i++) {
      var connection = this.getInput('ADD' + i).connection.targetConnection;
      if (connection && connections.indexOf(connection) == -1) {
        connection.disconnect();
      }
    }
    this.itemCount_ = connections.length;
    this.updateShape_();
    // Reconnect any child blocks.
    for (var i = 0; i < this.itemCount_; i++) {
      Blockly.Mutator.reconnect(connections[i], this, 'ADD' + i);
    }
  },
  /**
   * Store pointers to any connected child blocks.
   * @param {!Blockly.Block} containerBlock Root block in mutator.
   * @this Blockly.Block
   */
  saveConnections: function(containerBlock) {
    var itemBlock = containerBlock.getInputTargetBlock('STACK');
    var i = 0;
    while (itemBlock) {
      var input = this.getInput('ADD' + i);
      itemBlock.valueConnection_ = input && input.connection.targetConnection;
      i++;
      itemBlock = itemBlock.nextConnection &&
          itemBlock.nextConnection.targetBlock();
    }
  },
  /**
   * Modify this block to have the correct number of inputs.
   * @private
   * @this Blockly.Block
   */
  updateShape_: function() {
    if (this.itemCount_ && this.getInput('EMPTY')) {
      this.removeInput('EMPTY');
    } else if (!this.itemCount_ && !this.getInput('EMPTY')) {
      this.appendDummyInput('EMPTY')
      .appendField('EMPTY')
    }
    // Add new inputs.
    for (var i = 0; i < this.itemCount_; i++) {

      if (!this.getInput('ADD' + i)) {

        var input = this.appendValueInput('ADD' + i)
        input.appendField('                DataFrame ' + (i+1))
            

      }
    }
    // Remove deleted inputs.
    while (this.getInput('ADD' + i)) {
      this.removeInput('ADD' + i);
      i++;
    }
  }
};

Blockly.Blocks['factorize'] = {
  init: function(){
    this.appendValueInput('columns')
      .appendField('factorize column')
    

    this.setOutput(true)
    this.setColour('#596570');
    this.setTooltip("factorize")
    this.setHelpUrl("");
  }
}

Blockly.Blocks['dummies'] = {
  init: function(){
    this.appendValueInput('column')
      .appendField('get dummies')


    this.setOutput(true)
    this.setColour('#596570');
    this.setTooltip("get dummy variable from dataframe column")
    this.setHelpUrl("");
  }
}

// ===== RAG: LLM Models =====
// Models grouped by vendor. Each entry is [display name, model id].
// Selecting a vendor filters the Model Name dropdown to that vendor's models.
var RAG_VENDOR_MODELS = {
  'OpenAI': [
    ['GPT-6.1 Sol', 'gpt-6.1-sol'],
    ['GPT-6 Luna', 'gpt-6-luna'],
    ['GPT-6 Sol', 'gpt-6-sol'],
    ['GPT-6 Astra', 'gpt-6-astra'],
    ['GPT-5.6 Luna', 'gpt-5.6-luna'],
    ['GPT-5.6 Terra', 'gpt-5.6-terra'],
    ['GPT-5.6 Sol', 'gpt-5.6-sol'],
    ['Chat (Latest)', 'chat-latest'],
    ['GPT-5.5 Pro (April 2026)', 'gpt-5.5-pro-2026-04-23'],
    ['GPT-5.5 Pro', 'gpt-5.5-pro'],
    ['GPT-5.5 (April 2026)', 'gpt-5.5-2026-04-23'],
    ['GPT-5.5', 'gpt-5.5'],
    ['GPT-5.4 Mini', 'gpt-5.4-mini'],
    ['GPT-5.4 Mini (March 2026)', 'gpt-5.4-mini-2026-03-17'],
    ['GPT-5.4 Nano', 'gpt-5.4-nano'],
    ['GPT-5.4 Nano (March 2026)', 'gpt-5.4-nano-2026-03-17'],
    ['GPT-5.4', 'gpt-5.4'],
    ['GPT-5.4 Pro (March 2026)', 'gpt-5.4-pro-2026-03-05'],
    ['GPT-5.4 Pro', 'gpt-5.4-pro'],
    ['GPT-5.4 (March 2026)', 'gpt-5.4-2026-03-05'],
    ['GPT-5.3 Codex', 'gpt-5.3-codex'],
    ['GPT-5.2 Pro', 'gpt-5.2-pro'],
    ['GPT-5.2 Pro (December 2025)', 'gpt-5.2-pro-2025-12-11'],
    ['GPT-5.2', 'gpt-5.2'],
    ['GPT-5.2 (December 2025)', 'gpt-5.2-2025-12-11'],
    ['GPT-5.1', 'gpt-5.1'],
    ['GPT-5.1 (November 2025)', 'gpt-5.1-2025-11-13'],
    ['GPT-5 Pro', 'gpt-5-pro'],
    ['GPT-5 Pro (October 2025)', 'gpt-5-pro-2025-10-06'],
    ['GPT-5 Nano', 'gpt-5-nano'],
    ['GPT-5 Nano (August 2025)', 'gpt-5-nano-2025-08-07'],
    ['GPT-5 Mini', 'gpt-5-mini'],
    ['GPT-5 Mini (August 2025)', 'gpt-5-mini-2025-08-07'],
    ['GPT-5', 'gpt-5'],
    ['GPT-5 (August 2025)', 'gpt-5-2025-08-07'],
    ['GPT-4.1 Mini', 'gpt-4.1-mini'],
    ['GPT-4.1 Mini (April 2025)', 'gpt-4.1-mini-2025-04-14'],
    ['GPT-4.1', 'gpt-4.1'],
    ['GPT-4.1 (April 2025)', 'gpt-4.1-2025-04-14'],
    ['o3', 'o3'],
    ['o3 (April 2025)', 'o3-2025-04-16'],
    ['GPT-4o (November 2024)', 'gpt-4o-2024-11-20'],
    ['GPT-4o (August 2024)', 'gpt-4o-2024-08-06'],
    ['GPT-4o Mini', 'gpt-4o-mini'],
    ['GPT-4o Mini (July 2024)', 'gpt-4o-mini-2024-07-18'],
    ['GPT-4o', 'gpt-4o'],
  ],
  'Anthropic': [
    ['Claude Haiku 5.5', 'claude-haiku-5-5'],
    ['Claude Sonnet 5.5', 'claude-sonnet-5-5'],
    ['Claude Opus 5.5', 'claude-opus-5-5'],
    ['Claude Fable 5.1', 'claude-fable-5-1'],
    ['Claude Opus 5', 'claude-opus-5'],
    ['Claude Sonnet 5', 'claude-sonnet-5'],
    ['Claude Fable 5', 'claude-fable-5'],
    ['Claude Opus 4.8', 'claude-opus-4-8'],
    ['Claude Opus 4.7', 'claude-opus-4-7'],
    ['Claude Sonnet 4.6', 'claude-sonnet-4-6'],
    ['Claude Opus 4.6', 'claude-opus-4-6'],
    ['Claude Opus 4.5', 'claude-opus-4-5-20251101'],
    ['Claude Haiku 4.5', 'claude-haiku-4-5-20251001'],
    ['Claude Sonnet 4.5', 'claude-sonnet-4-5-20250929'],
  ],
  'Google': [
    ['Gemini 3 Flash Preview', 'models/gemini-3-flash-preview'],
    ['Gemini 3.1 Flash Lite', 'models/gemini-3.1-flash-lite'],
    ['Gemini 3.1 Flash Lite Preview', 'models/gemini-3.1-flash-lite-preview'],
    ['Gemini 3.1 Pro Preview', 'models/gemini-3.1-pro-preview'],
    ['Gemini 3.1 Pro Preview Custom Tools', 'models/gemini-3.1-pro-preview-customtools'],
    ['Gemini 3.5 Flash', 'models/gemini-3.5-flash'],
    ['Gemini 3.5 Flash-Lite', 'models/gemini-3.5-flash-lite'],
    ['Gemini 3.5 Transcribe', 'models/gemini-3.5-transcribe'],
    ['Gemini 3.6 Flash', 'models/gemini-3.6-flash'],
    ['Gemini 3.7 Flash', 'models/gemini-3.7-flash'],
    ['Gemini 3.8 Flash', 'models/gemini-3.8-flash'],
    ['Gemini 4 Argon', 'models/gemini-4-argon'],
    ['Gemini Flash Latest', 'models/gemini-flash-latest'],
    ['Gemini Flash-Lite Latest', 'models/gemini-flash-lite-latest'],
    ['Gemini Nano Banana 2.1', 'models/gemini-nano-banana-2.1'],
    ['Gemini Pro Latest', 'models/gemini-pro-latest'],
    ['Gemini Robotics-ER 2 Preview', 'models/gemini-robotics-er-2-preview'],
    ['Gemma 4 26B A4B IT', 'models/gemma-4-26b-a4b-it'],
    ['Gemma 4 31B IT', 'models/gemma-4-31b-it'],
    ['Nano Banana Pro Preview', 'models/nano-banana-pro-preview'],
  ],
};

Blockly.Blocks['content_model'] = {
  init: function(){
    var block = this;

    // Title shares the top row with the api_key input so the inputs start at
    // the very top of the block.
    this.appendValueInput('API_KEY')
      .appendField('Content Model')
      .appendField('api_key').setAlign(Blockly.ALIGN_RIGHT)
      .setCheck('String')

    this.appendValueInput('SYS_INSTRUCTIONS')
      .appendField('sys_inst').setAlign(Blockly.ALIGN_RIGHT)
      .setCheck('String')

    this.appendValueInput('TEMPERATURE')
      .appendField('temperature').setAlign(Blockly.ALIGN_RIGHT)
      .setCheck('Number')

    this.appendValueInput('MAX_TOKENS')
      .appendField('max_tokens').setAlign(Blockly.ALIGN_RIGHT)
      .setCheck('Number')

    this.appendValueInput('HISTORY')
      .appendField('history').setAlign(Blockly.ALIGN_RIGHT)

    // Vendor + Model Name dropdowns underneath the inputs.
    // Vendor list — selecting one filters the Model Name list below.
    var vendorField = new Blockly.FieldDropdown([
      ['OpenAI', 'OpenAI'],
      ['Google', 'Google'],
      ['Anthropic', 'Anthropic'],
    ], function(newVendor){
      var modelField = block.getField('MODEL');
      if (modelField) {
        // ragPendingVendor_ makes the model option generator return the new
        // vendor's list while we reset the selection to its first model.
        block.ragPendingVendor_ = newVendor;
        // Refresh the field's cached option list first: setValue validates
        // against it, and a stale list (the old vendor's) rejects the new
        // model, leaving the block on a model the vendor doesn't have.
        modelField.getOptions(false);
        modelField.setValue(RAG_VENDOR_MODELS[newVendor][0][1]);
        block.ragPendingVendor_ = null;
      }
      return newVendor;
    });
    this.appendDummyInput()
      .appendField('Vendor')
      .appendField(vendorField, 'VENDOR')

    // Model Name — dynamic options filtered by the selected vendor.
    var modelField = new Blockly.FieldDropdown(function(){
      var vendor = block.ragPendingVendor_ || block.getFieldValue('VENDOR') || 'OpenAI';
      return RAG_VENDOR_MODELS[vendor] || RAG_VENDOR_MODELS['OpenAI'];
    });
    this.appendDummyInput()
      .appendField('Model Name')
      .appendField(modelField, 'MODEL')

    this.setOutput(true);
    this.setColour('#9B5DE5');
    this.setTooltip("Configure an LLM content model (OpenAI / Anthropic / Google)");
    this.setHelpUrl("");
  }
}

// Message block: plug a Content Model into "model" and a prompt into "prompt".
// Emits the vendor-appropriate send-message code, reusing the variables the
// Content Model block defines.
Blockly.Blocks['content_message'] = {
  init: function(){
    this.appendDummyInput()
      .appendField('Message')

    // prompt first, model last: a tall Content Model plugged into "model"
    // extends downward instead of stranding "prompt" at the bottom (no gap).
    this.appendValueInput('PROMPT')
      .appendField('prompt').setAlign(Blockly.ALIGN_RIGHT)
      .setCheck('String')

    this.appendValueInput('MODEL')
      .appendField('model').setAlign(Blockly.ALIGN_RIGHT)

    this.setInputsInline(false);
    this.setOutput(true);
    this.setColour('#9B5DE5');
    this.setTooltip("Send a prompt to the configured LLM model");
    this.setHelpUrl("");
  }
}

// Embedding model — vendor selects the SDK, Model Name is filtered per vendor.
// Each entry is [display name, model id]; the id is used to generate code.
var EMBED_VENDOR_MODELS = {
  'Google': [
    ['Gemini Embedding 001', 'models/gemini-embedding-001'],
    ['Gemini Embedding 2', 'models/gemini-embedding-2'],
    ['Gemini Embedding 2 Preview', 'models/gemini-embedding-2-preview'],
  ],
  'OpenAI': [
    ['text-embedding-3-large', 'text-embedding-3-large'],
    ['text-embedding-3-small', 'text-embedding-3-small'],
    ['text-embedding-ada-002', 'text-embedding-ada-002'],
  ],
  'Anthropic': [
    ['Voyage 4 Large', 'voyage-4-large'],
    ['Voyage 4', 'voyage-4'],
    ['Voyage 4 Lite', 'voyage-4-lite'],
    ['Voyage Code 4', 'voyage-code-4'],
    ['Voyage Finance 2', 'voyage-finance-2'],
    ['Voyage Law 2', 'voyage-law-2'],
    ['Voyage 3 Large', 'voyage-3-large'],
    ['Voyage 3.5', 'voyage-3.5'],
    ['Voyage 3.5 Lite', 'voyage-3.5-lite'],
    ['Voyage 3', 'voyage-3'],
    ['Voyage 3 Lite', 'voyage-3-lite'],
    ['Voyage Code 3', 'voyage-code-3'],
    ['Voyage Multilingual 2', 'voyage-multilingual-2'],
    ['Voyage Large 2 Instruct', 'voyage-large-2-instruct'],
    ['Voyage Large 2', 'voyage-large-2'],
    ['Voyage 2', 'voyage-2'],
    ['Voyage Lite 02 Instruct', 'voyage-lite-02-instruct'],
    ['Voyage 02', 'voyage-02'],
    ['Voyage 01', 'voyage-01'],
  ],
};

Blockly.Blocks['embedding_model'] = {
  init: function(){
    var block = this;

    // Title shares the top row with api_key so the block aligns without a gap.
    this.appendValueInput('API_KEY')
      .appendField('Embedding Model')
      .appendField('api_key').setAlign(Blockly.ALIGN_RIGHT)
      .setCheck('String')

    // Vendor + Model Name dropdowns underneath.
    var vendorField = new Blockly.FieldDropdown([
      ['Google', 'Google'],
      ['OpenAI', 'OpenAI'],
      ['Anthropic', 'Anthropic'],
    ], function(newVendor){
      var modelField = block.getField('MODEL');
      if (modelField) {
        block.embedPendingVendor_ = newVendor;
        // Refresh the field's cached option list first: setValue validates
        // against it, and a stale list (the old vendor's) rejects the new
        // model, leaving the block on a model the vendor doesn't have.
        modelField.getOptions(false);
        modelField.setValue(EMBED_VENDOR_MODELS[newVendor][0][1]);
        block.embedPendingVendor_ = null;
      }
      return newVendor;
    });
    this.appendDummyInput()
      .appendField('Vendor')
      .appendField(vendorField, 'VENDOR')

    var modelField = new Blockly.FieldDropdown(function(){
      var vendor = block.embedPendingVendor_ || block.getFieldValue('VENDOR') || 'Google';
      return EMBED_VENDOR_MODELS[vendor] || EMBED_VENDOR_MODELS['Google'];
    });
    this.appendDummyInput()
      .appendField('Model Name')
      .appendField(modelField, 'MODEL')

    this.setOutput(true);
    this.setColour('#9B5DE5');
    this.setTooltip("Configure an embedding model (Google / OpenAI / Anthropic)");
    this.setHelpUrl("");
  }
}

// ===== RAG: Docs, Embeds and Chunks =====
// Documents — load PDF file(s) into a filtered document list.
Blockly.Blocks['documents'] = {
  init: function(){
    // Title shares the row with the input so there is no empty title row.
    this.appendValueInput('PDF_FILE')
      .appendField('Documents')
      .appendField('PDF Files').setAlign(Blockly.ALIGN_RIGHT)

    this.setOutput(true);
    this.setColour('#9B5DE5');
    this.setTooltip("Load PDF file(s) into a document list");
    this.setHelpUrl("");
  }
}

// Embeddings — embed text with an embedding model: embeds <Text> via <Embed Model>.
Blockly.Blocks['docs_embeddings'] = {
  init: function(){
    // Title shares the row with the first input so there is no empty title row.
    this.appendValueInput('TEXT')
      .appendField('Embeddings')
      .appendField('Text').setAlign(Blockly.ALIGN_RIGHT)

    this.appendValueInput('EMBED_MODEL')
      .appendField('Embed Model').setAlign(Blockly.ALIGN_RIGHT)

    this.setOutput(true);
    this.setColour('#9B5DE5');
    this.setTooltip("Embed text using the connected embedding model");
    this.setHelpUrl("");
  }
}

// Chunks — split documents into chunks with a size and overlap.
Blockly.Blocks['docs_chunks'] = {
  init: function(){
    // Title shares the row with the first input so there is no empty title row.
    this.appendValueInput('DOCS')
      .appendField('Chunks')
      .appendField('Docs').setAlign(Blockly.ALIGN_RIGHT)

    this.appendValueInput('CHUNK_SIZE')
      .appendField('Chunk size').setAlign(Blockly.ALIGN_RIGHT)
      .setCheck('Number')

    this.appendValueInput('OVERLAP')
      .appendField('overlap').setAlign(Blockly.ALIGN_RIGHT)
      .setCheck('Number')

    this.setOutput(true);
    this.setColour('#9B5DE5');
    this.setTooltip("Split documents into chunks");
    this.setHelpUrl("");
  }
}

// ===== RAG: Vector DBs =====
// Vector Store — build a Chroma vector store from an embedding model + persist dir.
Blockly.Blocks['vector_store'] = {
  init: function(){
    // Title shares the row with the first input so there is no empty title row.
    this.appendValueInput('EMBED_MODEL')
      .appendField('Vector Store')
      .appendField('Embedding model').setAlign(Blockly.ALIGN_RIGHT)

    this.appendValueInput('PERSIST_DIR')
      .appendField('persist dir').setAlign(Blockly.ALIGN_RIGHT)
      .setCheck('String')

    // Vector DB type selector (only ChromaDB for now).
    this.appendDummyInput()
      .appendField('DB')
      .appendField(new Blockly.FieldDropdown([
        ['ChromaDB', 'chromadb'],
      ]), 'DB_TYPE')

    this.setInputsInline(false);
    this.setOutput(true);
    this.setColour('#9B5DE5');
    this.setTooltip("Build a vector store (ChromaDB) from an embedding model");
    this.setHelpUrl("");
  }
}

// Similarity Search — vectorstore.similarity_search_with_score(text, k=...).
Blockly.Blocks['similarity_search'] = {
  init: function(){
    this.appendValueInput('TEXT')
      .appendField('Similarity Search')
      .appendField('Text').setAlign(Blockly.ALIGN_RIGHT)

    this.appendValueInput('VECTOR_STORE')
      .appendField('Vector Store').setAlign(Blockly.ALIGN_RIGHT)

    this.appendValueInput('K')
      .appendField('K').setAlign(Blockly.ALIGN_RIGHT)
      .setCheck('Number')

    this.setOutput(true);
    this.setColour('#9B5DE5');
    this.setTooltip("Similarity search over a vector store");
    this.setHelpUrl("");
  }
}

// Store Documents — vectorstore.add_documents(chunks). No output (action block).
Blockly.Blocks['store_documents'] = {
  init: function(){
    this.appendValueInput('DOCS')
      .appendField('Store Docs')
      .appendField('docs/chunks').setAlign(Blockly.ALIGN_RIGHT)

    this.appendValueInput('VECTOR_STORE')
      .appendField('Vector Store').setAlign(Blockly.ALIGN_RIGHT)

    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour('#9B5DE5');
    this.setTooltip("Add documents/chunks to a vector store");
    this.setHelpUrl("");
  }
}
// ===== LLMs: Agents =====
// Agent block: create_agent with tools, vendor/model, system prompt and message.
Blockly.Blocks['agent'] = {
  init: function(){
    var block = this;

    this.appendDummyInput()
      .appendField('Agent')

    this.appendValueInput('API_KEY')
      .appendField('api_key').setAlign(Blockly.ALIGN_RIGHT)
      .setCheck('String')

    this.appendValueInput('TOOLS')
      .appendField('tools').setAlign(Blockly.ALIGN_RIGHT)

    this.appendValueInput('SYSPROMPT')
      .appendField('sys_prompt').setAlign(Blockly.ALIGN_RIGHT)
      .setCheck('String')

    this.appendValueInput('MESSAGES')
      .appendField('message').setAlign(Blockly.ALIGN_RIGHT)

    this.appendValueInput('MEMORY')
      .appendField('memory').setAlign(Blockly.ALIGN_RIGHT)

    // Vendor / Model sit at the bottom, below every input parameter.
    var vendorField = new Blockly.FieldDropdown([
      ['OpenAI', 'OpenAI'],
      ['Google', 'Google'],
      ['Anthropic', 'Anthropic'],
    ], function(newVendor){
      var modelField = block.getField('MODEL');
      if (modelField) {
        block.agentPendingVendor_ = newVendor;
        // Refresh the field's cached option list first: setValue validates
        // against it, and a stale list (the old vendor's) rejects the new
        // model, leaving the block on a model the vendor doesn't have.
        modelField.getOptions(false);
        modelField.setValue(RAG_VENDOR_MODELS[newVendor][0][1]);
        block.agentPendingVendor_ = null;
      }
      return newVendor;
    });
    this.appendDummyInput()
      .appendField('Vendor')
      .appendField(vendorField, 'VENDOR')

    var modelField = new Blockly.FieldDropdown(function(){
      var vendor = block.agentPendingVendor_ || block.getFieldValue('VENDOR') || 'OpenAI';
      return RAG_VENDOR_MODELS[vendor] || RAG_VENDOR_MODELS['OpenAI'];
    });
    this.appendDummyInput()
      .appendField('Model Name')
      .appendField(modelField, 'MODEL')

    this.setOutput(true);
    this.setColour('#9B5DE5');
    this.setTooltip("Create an agent with tools (OpenAI / Google / Anthropic)");
    this.setHelpUrl("");
  }
}

// Memory block: an in-memory checkpointer (thread) for an agent.
Blockly.Blocks['agent_memory'] = {
  init: function(){
    this.appendDummyInput()
      .appendField('Memory')

    this.appendDummyInput()
      .appendField(new Blockly.FieldDropdown([
        ['IN MEMORY', 'InMemorySaver'],
      ]), 'MEM_TYPE')

    this.appendValueInput('THREAD')
      .appendField('thread').setAlign(Blockly.ALIGN_RIGHT)

    this.setOutput(true);
    this.setColour('#9B5DE5');
    this.setTooltip("In-memory checkpointer (thread) for an agent");
    this.setHelpUrl("");
  }
}

// MCP Client: run an agent over an MCP server's tools (self-contained async app).
Blockly.Blocks['mcp_client'] = {
  init: function(){
    var block = this;

    this.appendDummyInput()
      .appendField('MCP Client')

    this.appendValueInput('NAME')
      .appendField('name').setAlign(Blockly.ALIGN_RIGHT).setCheck('String')

    this.appendValueInput('URL')
      .appendField('url').setAlign(Blockly.ALIGN_RIGHT).setCheck('String')

    this.appendValueInput('API_KEY')
      .appendField('api_key').setAlign(Blockly.ALIGN_RIGHT).setCheck('String')

    this.appendValueInput('SYS_PROMPT')
      .appendField('sys_prompt').setAlign(Blockly.ALIGN_RIGHT).setCheck('String')

    this.appendValueInput('MESSAGE')
      .appendField('message').setAlign(Blockly.ALIGN_RIGHT)

    // Vendor / Model sit at the bottom, below every input parameter.
    var vendorField = new Blockly.FieldDropdown([
      ['OpenAI', 'OpenAI'],
      ['Google', 'Google'],
      ['Anthropic', 'Anthropic'],
    ], function(newVendor){
      var modelField = block.getField('MODEL');
      if (modelField) {
        block.mcpPendingVendor_ = newVendor;
        // Refresh the field's cached option list first: setValue validates
        // against it, and a stale list (the old vendor's) rejects the new
        // model, leaving the block on a model the vendor doesn't have.
        modelField.getOptions(false);
        modelField.setValue(RAG_VENDOR_MODELS[newVendor][0][1]);
        block.mcpPendingVendor_ = null;
      }
      return newVendor;
    });
    this.appendDummyInput()
      .appendField('Vendor')
      .appendField(vendorField, 'VENDOR')

    var modelField = new Blockly.FieldDropdown(function(){
      var vendor = block.mcpPendingVendor_ || block.getFieldValue('VENDOR') || 'OpenAI';
      return RAG_VENDOR_MODELS[vendor] || RAG_VENDOR_MODELS['OpenAI'];
    });
    this.appendDummyInput()
      .appendField('Model Name')
      .appendField(modelField, 'MODEL')

    this.setOutput(true);
    this.setColour('#9B5DE5');
    this.setTooltip("MCP client: run an agent over an MCP server's tools");
    this.setHelpUrl("");
  }
}

// MCP Server: expose the connected functions as MCP tools via MCPServer.
Blockly.Blocks['mcp_server'] = {
  init: function(){
    this.appendDummyInput()
      .appendField('MCP Server')

    this.appendValueInput('NAME')
      .appendField('name').setAlign(Blockly.ALIGN_RIGHT).setCheck('String')

    this.appendValueInput('TOOLS')
      .appendField('tools').setAlign(Blockly.ALIGN_RIGHT)

    // No output plug: the server is a whole standalone program, not a value.
    this.setColour('#9B5DE5');
    this.setTooltip("MCP server exposing functions as @mcp.tool");
    this.setHelpUrl("");
  }
}
