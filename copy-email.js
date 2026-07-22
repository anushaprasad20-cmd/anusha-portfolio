(function(){
  if (customElements.get('copy-email')) return;
  const COPY='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:1.05em;height:1.05em;display:block"><rect x="9" y="9" width="11" height="11" rx="2"></rect><path d="M5 15V5a2 2 0 0 1 2-2h10"></path></svg>';
  const CHECK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="width:1.1em;height:1.1em;display:block"><path d="M20 6 9 17l-5-5"></path></svg>';
  class CopyEmail extends HTMLElement {
    connectedCallback(){
      if(this._built) return; this._built=true;
      const email=this.getAttribute('email')||this.textContent.trim();
      const root=this.attachShadow({mode:'open'});
      root.innerHTML='<button type="button" aria-label="Copy email address" part="btn" style="display:inline-flex;align-items:center;gap:8px;background:transparent;border:none;padding:13px 0;margin:0;font:inherit;color:inherit;cursor:pointer;text-align:left;line-height:inherit"><span>'+email+'</span><span class="ce-ic" aria-hidden="true" style="display:inline-flex;align-items:center;opacity:.55;transition:opacity .2s;flex:none">'+COPY+'</span></button>';
      const btn=root.querySelector('button');
      const ic=root.querySelector('.ce-ic');
      btn.addEventListener('mouseenter',()=>{if(!this._copied)ic.style.opacity='.9';});
      btn.addEventListener('mouseleave',()=>{if(!this._copied)ic.style.opacity='.55';});
      btn.addEventListener('click',(e)=>{e.preventDefault();this._copy(email,ic);});
    }
    _copy(email,ic){
      const done=()=>{
        this._copied=true; ic.innerHTML=CHECK; ic.style.opacity='1';
        clearTimeout(this._t);
        this._t=setTimeout(()=>{this._copied=false;ic.innerHTML=COPY;ic.style.opacity='.55';},1800);
      };
      try{
        if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(email).then(done,done);}
        else{const ta=document.createElement('textarea');ta.value=email;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');}catch(e){}document.body.removeChild(ta);done();}
      }catch(e){done();}
    }
  }
  customElements.define('copy-email',CopyEmail);
})();