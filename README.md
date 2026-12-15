# Blockly AI

Block-based tools for building RAG apps. RAG and LLM blocks developed by David Amo, Undergraduate Research Fellow, Alma College CORE Program, on the Blockly AI platform led by Dr. Luiz C. Barboza.

**Live demo:** https://david55554.github.io/blockly-rag-demo/

A visual block editor for building LLM and retrieval-augmented generation (RAG) programs.
Drag and connect blocks for chat models, embeddings, documents, vector stores, agents and MCP,
and see the matching JavaScript and Python (LangChain) code in the tabs.

## Try it

1. Connect blocks, or start from the examples on the page.
2. Open the **JavaScript** or **Python** tab to see the generated code.
3. To run the AI blocks, paste your own Google, OpenAI or Anthropic API key into the blocks and click **Play**.
   No keys are included in this demo.

## My contribution

This editor was built as a university team project. My part:

- JavaScript code generation for the AI blocks (chat models, embeddings, documents, chunks,
  vector stores, similarity search, agents, memory, MCP server and client) for Google, OpenAI and Anthropic
- The in-browser runner behind the Play button, with an output panel
- An automated test cycle that clicks Play on every block with all three providers (24/24 passing)
- Work tracked through Jira tickets and 30+ GitHub pull requests
