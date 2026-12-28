// Startup controller candidate. Not wired into the generated HTML yet.
(function(root){
  'use strict';
  async function start({locks,activate,report,hold}){
    if(!locks||typeof locks.request!=='function'){report('unsupported');return}
    let entered=false;
    try{
      await locks.request('winror-runtime-v1',{mode:'exclusive',ifAvailable:true},async lock=>{
        if(!lock){report('busy');return}
        entered=true;
        try{await activate();report('active')}
        catch(error){report('failed',error)}
        // Never release while this document can still execute runtime code.
        await hold();
      });
    }catch(error){report(entered?'failed':'denied',error)}
  }
  if(typeof module==='object'&&module.exports)module.exports={start};
  else root.winrorStartupController=Object.freeze({start});
})(globalThis);
