(()=>{"use strict";
const API="https://sjp-website-api.shahjalalpramanik-bpl.workers.dev";
const css=`
#ms-ai-launch{position:fixed;right:18px;bottom:20px;z-index:9998;border:0;border-radius:28px;padding:13px 18px;background:#087f78;color:#fff;font:600 15px system-ui,"Noto Sans Bengali",sans-serif;box-shadow:0 4px 18px #0002;cursor:pointer}
#ms-ai-panel{position:fixed;right:16px;bottom:82px;z-index:9999;width:min(390px,calc(100vw - 24px));height:min(590px,calc(100dvh - 112px));background:#fff;border:1px solid #dce8e6;border-radius:18px;box-shadow:0 10px 40px #1233;display:none;overflow:hidden;font-family:system-ui,"Noto Sans Bengali",sans-serif;color:#183331}
#ms-ai-panel.open{display:flex;flex-direction:column}
#ms-ai-head{display:flex;align-items:center;justify-content:space-between;padding:13px 15px;background:#f4faf9;border-bottom:1px solid #e4efed}
#ms-ai-head strong{font-size:15px}#ms-ai-head small{display:block;color:#637572;font-size:11px;margin-top:2px}
#ms-ai-actions{display:flex;gap:7px}#ms-ai-actions button{border:1px solid #d4e2df;background:#fff;border-radius:9px;padding:7px 9px;color:#24534e}
#ms-ai-messages{flex:1;overflow:auto;padding:14px;background:#fff}
.ms-ai-msg{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.55;font-size:14px;padding:10px 12px;border-radius:13px;margin:0 0 10px;max-width:92%}
.ms-ai-user{margin-left:auto;background:#e7f5f2}.ms-ai-bot{background:#f4f6f6;border:1px solid #edf0ef}
#ms-ai-form{display:flex;gap:8px;padding:11px;border-top:1px solid #e5eeec}
#ms-ai-input{min-width:0;flex:1;resize:none;max-height:100px;border:1px solid #cbdcd8;border-radius:12px;padding:10px;font:14px inherit;outline-color:#0a8c82}
#ms-ai-send{border:0;border-radius:11px;background:#087f78;color:#fff;padding:0 15px;font-weight:600}
#ms-ai-foot{padding:0 12px 9px;color:#71817e;font-size:10px;background:#fff}
@media(max-width:480px){#ms-ai-panel{right:8px;bottom:76px;width:calc(100vw - 16px);height:min(650px,calc(100dvh - 94px))}#ms-ai-launch{right:12px;bottom:12px}}
`;
const style=document.createElement("style");style.textContent=css;document.head.append(style);
const launcher=document.createElement("button");launcher.id="ms-ai-launch";launcher.type="button";launcher.textContent="✦ AI সহকারী";
const panel=document.createElement("section");panel.id="ms-ai-panel";panel.setAttribute("aria-label","MediSondhan AI Search Assistant");
panel.innerHTML='<header id="ms-ai-head"><div><strong>মেডিসন্ধান AI সহকারী</strong><small>ডেটাবেজের যাচাইকৃত তথ্য থেকে উত্তর</small></div><div id="ms-ai-actions"><button type="button" id="ms-ai-reset" aria-label="নতুন কথোপকথন">নতুন</button><button type="button" id="ms-ai-close" aria-label="বন্ধ করুন">✕</button></div></header><div id="ms-ai-messages" aria-live="polite"></div><form id="ms-ai-form"><textarea id="ms-ai-input" rows="1" maxlength="300" placeholder="ডাক্তার, হাসপাতাল, টেস্ট বা ওষুধ সম্পর্কে জিজ্ঞাসা করুন…" required></textarea><button id="ms-ai-send" type="submit">পাঠান</button></form><div id="ms-ai-foot">AI চিকিৎসকের বিকল্প নয়। রোগ নির্ণয় বা প্রেসক্রিপশন দেয় না।</div>';
document.body.append(launcher,panel);
const messages=panel.querySelector("#ms-ai-messages"),form=panel.querySelector("#ms-ai-form"),input=panel.querySelector("#ms-ai-input"),send=panel.querySelector("#ms-ai-send");
function add(text,who){const el=document.createElement("div");el.className="ms-ai-msg "+(who==="user"?"ms-ai-user":"ms-ai-bot");el.textContent=text;messages.append(el);messages.scrollTop=messages.scrollHeight;return el}
function reset(){messages.replaceChildren();add("স্বাগতম! MediSondhan-এর যাচাইকৃত ডেটাবেজ থেকে ডাক্তার, হাসপাতাল, ডায়াগনস্টিক টেস্ট, ওষুধ ও জরুরি যোগাযোগের তথ্য খুঁজে দিতে পারি।","bot");input.value;input.focus()}
launcher.addEventListener("click",()=>{panel.classList.add("open");launcher.hidden=true;if(!messages.childElementCount)reset();input.focus()});
panel.querySelector("#ms-ai-close").addEventListener("click",()=>{panel.classList.remove("open");launcher.hidden=false});
panel.querySelector("#ms-ai-reset").addEventListener("click",reset);
form.addEventListener("submit",async e=>{e.preventDefault();const message=input.value.trim();if(message.length<2)return;add(message,"user");input.value="";send.disabled=true;const pending=add("তথ্য খোঁজা হচ্ছে…","bot");
try{const response=await fetch(API+"/health-platform/ai-search",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message})});const data=await response.json();pending.textContent=response.ok&&data.ok?data.answer:(data.error||"দুঃখিত, এখন উত্তর দেওয়া যাচ্ছে না।");}
catch{pending.textContent="সার্ভারের সঙ্গে সংযোগ করা যাচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।"}
finally{send.disabled=false;input.focus();messages.scrollTop=messages.scrollHeight}});
input.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();form.requestSubmit()}});
})();