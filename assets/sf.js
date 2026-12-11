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
/* Playbook events. Same beacon as sample-request: POST /ls/hit, event name in p, page in src and in the body. v=playbook_v1. sample-request above is unchanged.
   grader_box_click: src is this page path; utm_* on the button are included (they override any utm already on this page URL).
   grader_start fires once on the first answer. grader_complete listens for grader:scored, dispatched after the score text is written, and sends score plus answered (0-12). Both pass through src and utm_* from the page URL so a start can be attributed to the page that linked here. */
(function(){
  var BASE="https://srv1514683.hstgr.cloud/ls/hit";
  function send(name, fields){
    try{
      var q=new URLSearchParams(location.search);
      var tq=q.has("test")?"&test=1":"";
      var extra="";
      var seen={};
      q.forEach(function(v,k){
        if(/^utm_/.test(k) && v){
          extra+="&"+encodeURIComponent(k)+"="+encodeURIComponent(v);
          seen[k]=true;
        }
      });
      var body=new URLSearchParams();
      body.set("page", location.pathname);
      var data=fields||{};
      Object.keys(data).forEach(function(k){
        if(data[k]===undefined || data[k]===null || data[k]==="") return;
        body.set(k, String(data[k]));
        if(!/^utm_/.test(k)) return;
        var bit="&"+encodeURIComponent(k)+"="+encodeURIComponent(String(data[k]));
        if(seen[k]) extra=extra.replace(new RegExp("&"+encodeURIComponent(k)+"=[^&]*"), bit);
        else extra+=bit;
        seen[k]=true;
      });
      var src=location.pathname;
      if((name==="grader_start"||name==="grader_complete") && q.get("src")){
        src=q.get("src");
        body.set("src", src);
        q.forEach(function(v,k){if(/^utm_/.test(k) && v) body.set(k, v)});
      }
      var url=BASE+"?p="+encodeURIComponent(name)+"&v=playbook_v1"+tq+"&src="+encodeURIComponent(src)+extra;
      if(body.has("offer")) url+="&offer="+encodeURIComponent(body.get("offer"));
      if(body.has("price")) url+="&price="+encodeURIComponent(body.get("price"));
      if(body.has("score")) url+="&score="+encodeURIComponent(body.get("score"));
      if(body.has("answered")) url+="&answered="+encodeURIComponent(body.get("answered"));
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
    if(el.hasAttribute && el.hasAttribute("data-grader-box")){
      var fields={};
      try{
        var u=new URL(el.getAttribute("href")||"", location.origin);
        u.searchParams.forEach(function(v,k){if(/^utm_/.test(k) && v) fields[k]=v});
      }catch(err){}
      send("grader_box_click", fields);
    }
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
    gf.addEventListener("grader:scored",function(e){
      var res=document.getElementById("res");
      if(!res||res.hidden) return;
      var sc=document.getElementById("sc");
      var score=sc?String(sc.textContent||"").trim():"";
      var answered=e.detail&&e.detail.answered!=null?String(e.detail.answered):String(gf.querySelectorAll("input[type=radio]:checked").length);
      send("grader_complete",{score:score,answered:answered});
    });
  }
})();
