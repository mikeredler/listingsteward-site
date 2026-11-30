/* ListingSteward free-sample-fix request form. Posts to our own beacon (VPS, logs to hits.jsonl as p=sample-request); falls back to email if the post fails. */
(function(){
  var EP="https://srv1514683.hstgr.cloud/ls/hit?p=sample-request&form=free_sample";
  function mailto(d){
    var b="Hi Lorenzo,\n\nPlease send my free sample fix.\n\nBusiness name: "+d.business+"\nTown: "+d.town+"\nMy email: "+d.email+(d.score?"\nGrader score: "+d.score:"")+"\n";
    return "mailto:lorenzo@listingsteward.com?subject="+encodeURIComponent("Free sample fix: "+d.business)+"&body="+encodeURIComponent(b);
  }
  document.querySelectorAll("form.sf").forEach(function(f){
    f.addEventListener("submit",function(e){
      e.preventDefault();
      if(f.website&&f.website.value)return; /* honeypot */
      var d={business:f.business.value.trim(),town:f.town.value.trim(),email:f.email.value.trim(),page:location.pathname,score:(f.dataset.score||"")};
      var q=new URLSearchParams(location.search),tq=q.has("test")?"&test=1":"";q.forEach(function(v,k){if(/^utm_/.test(k))d[k]=v});
      var btn=f.querySelector("button"),msg=f.querySelector(".sf-msg");btn.disabled=true;btn.textContent="Sending…";
      var body=new URLSearchParams(d);
      fetch(EP+tq+"&src="+encodeURIComponent(location.pathname),{method:"POST",body:body,mode:"cors"}).then(function(r){
        if(!r.ok)throw 0;
        f.classList.add("done");msg.hidden=false;
        msg.innerHTML="<strong>Got it.</strong> I'll email your free sample fix for "+d.business.replace(/[<>&"]/g,"")+" to "+d.email.replace(/[<>&"]/g,"")+" within 1 business day. Nothing to pay.";
        btn.textContent="Request sent";
      }).catch(function(){
        btn.disabled=false;btn.textContent="Get my free sample fix";msg.hidden=false;
        msg.innerHTML="That didn't go through. <a href=\""+mailto(d)+"\">Email the request instead</a> (it's pre-filled).";
      });
    });
  });
})();
/* Playbook events. Same beacon as sample-request: POST /ls/hit, event name in p, page in src and in the body. v=playbook_v1. sample-request above is unchanged. */
(function(){
  var BASE="https://srv1514683.hstgr.cloud/ls/hit";
  function send(name, fields){
    try{
      var q=new URLSearchParams(location.search);
      var tq=q.has("test")?"&test=1":"";
      var extra="";
      q.forEach(function(v,k){if(/^utm_/.test(k))extra+="&"+encodeURIComponent(k)+"="+encodeURIComponent(v)});
      var body=new URLSearchParams();
      body.set("page", location.pathname);
      var data=fields||{};
      Object.keys(data).forEach(function(k){
        if(data[k]!==undefined && data[k]!==null && data[k]!=="") body.set(k, String(data[k]));
      });
      var url=BASE+"?p="+encodeURIComponent(name)+"&v=playbook_v1"+tq+"&src="+encodeURIComponent(location.pathname)+extra;
      if(body.has("offer")) url+="&offer="+encodeURIComponent(body.get("offer"));
      if(body.has("price")) url+="&price="+encodeURIComponent(body.get("price"));
      if(body.has("score")) url+="&score="+encodeURIComponent(body.get("score"));
      fetch(url,{method:"POST",body:body,mode:"cors",keepalive:true}).catch(function(){});
    }catch(e){}
  }
  function offerOf(el){
    var marked=el.closest("[data-offer]");
    if(marked){
      var o=marked.getAttribute("data-offer");
      if(o==="cleanup"||o==="monthly") return o;
    }
    var text=(el.textContent||"").replace(/\s+/g," ");
    var has149=/\$149\b/.test(text);
    var has199=/\$199\b/.test(text);
    if(has149 && !has199) return "cleanup";
    if(has199 && !has149) return "monthly";
    return "";
  }
  document.addEventListener("click",function(e){
    var el=e.target && e.target.closest ? e.target.closest("a,button") : null;
    if(!el) return;
    var offer=offerOf(el);
    if(!offer) return;
    send("offer_click",{offer:offer,price:offer==="cleanup"?"149":"199"});
  },true);
  var gf=document.getElementById("gf");
  if(gf){
    var started=false;
    gf.addEventListener("change",function(e){
      if(started) return;
      var t=e.target;
      if(!t || t.tagName!=="INPUT") return;
      started=true;
      send("grader_start",{});
    });
    gf.addEventListener("submit",function(){
      setTimeout(function(){
        var sc=document.getElementById("sc");
        send("grader_complete",{score:sc?String(sc.textContent||"").trim():""});
      },0);
    });
  }
})();
