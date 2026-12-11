/* The Discord Giveaway: authoritative admin ticket synchronisation. */
(()=>{
  'use strict';
  const endpoint='/api/tickets';
  let inFlight=null, lastLoad=0, timer=null;
  const notice=document.createElement('div');
  notice.id='dg-shared-sync-status';
  notice.setAttribute('role','status');
  notice.style.cssText='position:sticky;top:0;z-index:1000;background:#15382c;color:#fff5d6;padding:9px 15px;font:600 13px Arial,sans-serif;text-align:center;border-bottom:1px solid #d6b76c';
  notice.textContent='Loading shared ticket records…';
  document.body.prepend(notice);
  function status(text,failed=false){notice.textContent=text;notice.style.background=failed?'#68252b':'#15382c'}
  function repaint(){
    if(typeof renderDashboard==='function')renderDashboard();
    if(typeof renderTickets==='function')renderTickets();
    if(typeof renderGifts==='function')renderGifts();
    if(typeof renderEntrants==='function')renderEntrants();
  }
  async function sync(force=false){
    if(inFlight)return inFlight;
    if(!force&&Date.now()-lastLoad<2500)return;
    inFlight=(async()=>{
      try{
        const response=await fetch(endpoint,{credentials:'same-origin',cache:'no-store'});
        if(response.status===401){status('Admin session expired. Please sign in again.',true);return}
        if(!response.ok)throw new Error('Ticket service returned '+response.status);
        const data=await response.json();
        if(!Array.isArray(data.tickets))throw new Error('Ticket service returned unexpected data');
        // Never merge with browser-local tickets. The server is authoritative.
        state.tickets=data.tickets;
        if(typeof sharedTicketsLoaded!=='undefined')sharedTicketsLoaded=true;
        lastLoad=Date.now();
        repaint();
        status('Shared database connected • '+data.tickets.length+' allocated tickets loaded');
      }catch(error){
        // Do not silently display stale browser-local totals when remote loading fails.
        state.tickets=[];
        repaint();
        status('Unable to load shared tickets. Totals unavailable. '+error.message,true);
      }finally{inFlight=null}
    })();
    return inFlight;
  }
  window.dgRefreshSharedTickets=()=>sync(true);
  // Refresh after admin sign-in, tab changes, and approval activity.
  document.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button)return;
    const page=button.dataset.page||button.dataset.go||'';
    if(['dashboard','register','requests','entrants','gifts'].includes(page)||button.classList.contains('approveReq')||button.classList.contains('denyReq')){
      setTimeout(()=>sync(true),page==='requests'?400:700);
    }
  });
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync(true)});
  window.addEventListener('focus',()=>sync());
  // Show no misleading local ticket counts while initial request is loading.
  if(typeof state!=='undefined'){
    state.tickets=[];
    repaint();
  }
  sync(true);
  timer=setInterval(()=>{if(!document.hidden)sync()},30000);
})();
