// Startup controller candidate. Not wired into the generated HTML yet.
(function(root){
  'use strict';
  async function start({locks,activate,report,hold}){
    // Reporting must never cause a partially active document to release its lock.
    const notify=(state,error)=>{try{report(state,error)}catch{}};
    let entered=false;
    try{
      if(!locks||typeof locks.request!=='function'){notify('unsupported');return}
      await locks.request('winror-runtime-v1',{mode:'exclusive',ifAvailable:true},async lock=>{
        if(!lock){notify('busy');return}
        entered=true;
        try{await activate();notify('active')}
        catch(error){notify('failed',error)}
        // Never release while this document can still execute runtime code.
        try{await hold()}catch(error){notify('failed',error)}
        // A returned or rejected hold is not permission to release.
        await new Promise(()=>{});
      });
    }catch(error){notify(entered?'failed':'denied',error)}
  }
  if(typeof module==='object'&&module.exports)module.exports={start};
  else root.winrorStartupController=Object.freeze({start});
})(globalThis);
