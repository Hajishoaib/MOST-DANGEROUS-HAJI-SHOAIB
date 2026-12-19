const $ = id => document.getElementById(id);
const token = () => $("token").value.trim();
async function api(url, options={}) {
  const res = await fetch(url,{...options,headers:{"Content-Type":"application/json","x-dashboard-token":token(),...(options.headers||{})}});
  const data = await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}
async function refresh(){
  try{
    const d=await api("/api/status");
    $("status").textContent="Authenticated";
    $("connection").textContent=d.connected?"ONLINE":d.connecting?"CONNECTING":"OFFLINE";
    $("user").textContent=d.user||d.lastDisconnect||"Waiting for WhatsApp";
    $("mode").textContent=(d.mode||"both").toUpperCase();
    await loadLogs();
  }catch(e){$("status").textContent=e.message;$("connection").textContent="—"}
}
async function pair(){
  $("pairResult").textContent="Requesting…";
  try{const d=await api("/api/pair",{method:"POST",body:JSON.stringify({phone:$("phone").value})});$("pairResult").textContent=`Pair code: ${d.code}`;}
  catch(e){$("pairResult").textContent=e.message}
}
async function setMode(mode){
  try{await api("/api/mode",{method:"POST",body:JSON.stringify({mode})});await refresh();}
  catch(e){alert(e.message)}
}
async function loadLogs(){
  try{const d=await api("/api/logs");$("logs").textContent=(d.logs||[]).join("\n")||"No logs yet."}
  catch(e){$("logs").textContent=e.message}
}
