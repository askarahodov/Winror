// Candidate DOM adapter for trusted, assembled classic scripts.
// The assembler must emit inert blocks and append a completion marker to each.
(function(root){
  'use strict';
  function activate(document,expectedCount){
    const blocks=Array.from(document.querySelectorAll('script[type="application/x-winror"]'));
    if(!Number.isSafeInteger(expectedCount)||expectedCount<1||blocks.length!==expectedCount)throw Error('Invalid runtime block count');
    for(const [index,block] of blocks.entries()){
      if(block.dataset.winrorOrder!==String(index)||block.hasAttribute('src'))throw Error('Invalid runtime block order');
    }
    for(const [index,block] of blocks.entries()){
      const script=document.createElement('script');
      if(block.id)script.id=block.id;
      let completed=false;
      const marker=()=>{completed=true};
      Object.defineProperty(root,'__winrorBlockComplete',{value:marker,configurable:true});
      try{
        script.textContent=block.textContent+'\n;globalThis.__winrorBlockComplete();\n';
        block.replaceWith(script);
        if(!completed)throw Error('Runtime block failed: '+index);
      }finally{delete root.__winrorBlockComplete}
    }
  }
  if(typeof module==='object'&&module.exports)module.exports={activate};
  else root.winrorStartupDOM=Object.freeze({activate});
})(globalThis);
