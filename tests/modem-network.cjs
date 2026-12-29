'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'..','src/apps/modem-network.js'),'utf8');
const start=source.indexOf('async function netFetch(');
const end=source.indexOf('function stopSound', start);
assert(start>=0&&end>start,'netFetch not found in modem-network.js');
const netFetchSource=source.slice(start,end);

const buildCtx=(factory)=>{
  let captured=null;
  const fetchImpl=async(url,opts={})=>{captured={url,opts};return factory();};
  const ctx=vm.createContext({
    assertOnline:()=>{},
    activeRequests:new Set(),
    location:{href:'https://winror.test/'},
    AbortController,
    URL,
    fetch:fetchImpl
  });
  vm.runInContext(netFetchSource, ctx);
  return {ctx,netFetch:ctx.netFetch,captured:()=>captured};
};

(async()=>{
  // (1) relative '/api/x' resolves against location.href and returns same-origin response
  {
    const response={ok:true,status:200,statusText:'OK',url:'https://winror.test/api/x',headers:{get:k=>k==='content-type'?'application/json':''}};
    const {netFetch,captured}=buildCtx(()=>response);
    const result=await netFetch('/api/x',{expectedContentType:'application/json'});
    assert.equal(result,response);
    assert.equal(captured().url,'/api/x');
  }
  // (2) cross-origin response origin differs -> rejects, fail-closed
  {
    const {netFetch}=buildCtx(()=>({ok:true,status:200,statusText:'OK',url:'https://evil.test/api/x',headers:{get:()=>''}}));
    await assert.rejects(netFetch('/api/x'),/неожиданный источник ответа/);
  }
  // (3) wrong expectedContentType -> rejects
  {
    const {netFetch}=buildCtx(()=>({ok:true,status:200,statusText:'OK',url:'https://winror.test/api/x',headers:{get:()=>'text/plain'}}));
    await assert.rejects(netFetch('/api/x',{expectedContentType:'application/json'}),/неверный content-type ответа/);
  }
  // (4) non-ok response -> rejects
  {
    const {netFetch}=buildCtx(()=>({ok:false,status:500,statusText:'Internal Server Error',url:'https://winror.test/api/x',headers:{get:()=>''}}));
    await assert.rejects(netFetch('/api/x'),/NET-619: 500 /);
  }
  console.log('PASS: netFetch resolves relative URLs against location.href and stays fail-closed for cross-origin, wrong content-type and non-ok responses');
})().catch(e=>{console.error(e);process.exitCode=1});
