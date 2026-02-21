import { useState, useEffect, useRef, useMemo, useCallback } from "react";

/* ══════════════════════════════════════════════════════════
   WORLD MAP — embedded polygons, no CDN needed
══════════════════════════════════════════════════════════ */
const REGIONS = [
  { id:"CA", pts:[[83,-140],[83,-52],[60,-52],[46,-53],[45,-64],[44,-66],[47,-70],[46,-75],[45,-75],[44,-77],[43,-79],[43,-82],[46,-84],[47,-88],[48,-89],[49,-95],[49,-117],[49,-123],[50,-128],[54,-130],[59,-136],[60,-139],[68,-140],[72,-141],[75,-130],[80,-120],[83,-110],[83,-80]] },
  { id:"US", pts:[[49,-95],[49,-123],[47,-124],[42,-124],[37,-122],[33,-117],[32,-117],[30,-104],[29,-100],[26,-97],[26,-80],[25,-80],[30,-81],[35,-76],[37,-76],[38,-75],[41,-70],[42,-70],[43,-70],[45,-67],[47,-68],[47,-70],[46,-75],[45,-75],[44,-77],[43,-79],[43,-82],[46,-84],[47,-88],[48,-89],[49,-95]] },
  { id:"MX", pts:[[32,-117],[29,-100],[26,-97],[22,-98],[19,-91],[16,-89],[15,-91],[16,-92],[18,-94],[19,-104],[22,-106],[24,-110],[27,-110],[30,-110],[32,-117]] },
  { id:"GL", pts:[[83,-52],[83,-25],[80,-18],[76,-18],[70,-22],[62,-42],[61,-48],[60,-52],[70,-54],[76,-58],[80,-52]] },
  { id:"CU", pts:[[23,-84],[23,-75],[20,-74],[20,-77],[22,-84]] },
  { id:"BR", pts:[[5,-53],[5,-51],[4,-51],[4,-53],[2,-51],[-5,-35],[-10,-37],[-12,-38],[-16,-39],[-20,-41],[-23,-44],[-25,-48],[-28,-49],[-33,-53],[-34,-58],[-22,-62],[-19,-57],[-16,-57],[-10,-55],[-6,-55],[-4,-60],[-2,-60],[0,-62],[4,-62],[5,-60],[8,-60],[4,-67],[4,-70],[-4,-70],[-4,-74],[0,-75],[0,-78],[2,-78],[2,-77],[5,-75],[8,-74],[5,-73],[5,-67],[3,-66],[3,-62],[5,-62],[5,-53]] },
  { id:"AR", pts:[[-22,-65],[-22,-62],[-34,-58],[-40,-62],[-55,-66],[-55,-68],[-40,-70],[-33,-70],[-22,-65]] },
  { id:"CL", pts:[[-18,-70],[-20,-70],[-55,-68],[-55,-66],[-33,-70],[-18,-70]] },
  { id:"CO", pts:[[12,-72],[12,-71],[8,-77],[2,-78],[0,-78],[0,-75],[-4,-74],[-4,-70],[-2,-70],[0,-70],[2,-70],[4,-67],[8,-60],[12,-64],[12,-72]] },
  { id:"PE", pts:[[0,-78],[-4,-80],[-18,-70],[-18,-63],[-10,-65],[-4,-70],[0,-75]] },
  { id:"VE", pts:[[12,-72],[8,-60],[8,-63],[11,-63],[12,-62],[12,-72]] },
  { id:"NO", pts:[[71,29],[71,25],[70,20],[65,14],[62,5],[58,5],[58,7],[60,11],[60,14],[63,14],[65,14],[68,18],[70,27]] },
  { id:"SE", pts:[[68,28],[65,22],[62,17],[56,13],[60,17],[64,20],[67,23],[68,28]] },
  { id:"FI", pts:[[70,28],[68,28],[65,25],[60,21],[60,22],[62,25],[64,26],[66,29],[68,31],[70,28]] },
  { id:"IS", pts:[[66,-24],[66,-13],[64,-13],[63,-18],[63,-24],[66,-24]] },
  { id:"GB", pts:[[58,-5],[57,-2],[53,-4],[51,-5],[51,0],[53,1],[55,-2],[56,-3],[58,-5]] },
  { id:"IE", pts:[[55,-8],[55,-6],[52,-6],[52,-10],[54,-10],[55,-8]] },
  { id:"PT", pts:[[42,-8],[37,-8],[36,-7],[38,-7],[40,-7],[42,-6],[42,-8]] },
  { id:"ES", pts:[[44,-2],[44,-9],[42,-9],[42,-8],[42,-6],[40,-7],[36,-6],[36,-5],[37,-1],[40,0],[42,2],[44,2],[44,-2]] },
  { id:"FR", pts:[[51,2],[50,3],[49,5],[47,7],[45,6],[43,6],[43,4],[44,2],[42,2],[42,3],[44,3],[46,4],[48,4],[50,2],[51,2]] },
  { id:"DE", pts:[[55,8],[55,14],[51,15],[49,12],[47,13],[48,8],[50,6],[51,7],[53,7],[54,10],[55,8]] },
  { id:"NL", pts:[[53,5],[53,7],[51,7],[51,5],[53,5]] },
  { id:"BE", pts:[[51,3],[51,6],[50,5],[50,3],[51,3]] },
  { id:"CH", pts:[[47,10],[46,9],[46,7],[47,7],[48,8],[47,10]] },
  { id:"AT", pts:[[49,16],[48,17],[47,17],[47,12],[48,11],[49,12],[49,16]] },
  { id:"PL", pts:[[55,14],[54,23],[51,24],[49,22],[50,18],[51,15],[55,14]] },
  { id:"UA", pts:[[52,22],[51,40],[48,39],[46,36],[46,30],[48,30],[48,29],[52,24],[52,22]] },
  { id:"RO", pts:[[48,22],[48,29],[45,29],[44,26],[45,23],[47,22],[48,22]] },
  { id:"BY", pts:[[56,24],[56,32],[52,32],[51,24],[54,22],[56,24]] },
  { id:"HU", pts:[[48,17],[48,22],[46,21],[46,16],[48,17]] },
  { id:"IT", pts:[[47,12],[46,13],[44,12],[42,14],[38,15],[37,15],[40,18],[42,14],[44,12],[46,13],[47,14],[47,12]] },
  { id:"EL", pts:[[42,22],[41,26],[39,26],[37,22],[38,22],[40,23],[42,22]] },
  { id:"RS", pts:[[45,20],[45,22],[44,23],[43,22],[44,20],[45,20]] },
  { id:"BG", pts:[[44,23],[44,28],[42,28],[41,26],[42,22],[44,23]] },
  { id:"DK", pts:[[58,8],[57,10],[55,9],[55,12],[56,12],[57,12],[58,10],[58,8]] },
  { id:"RU", pts:[[81,30],[81,60],[81,100],[78,130],[72,140],[68,141],[65,141],[65,130],[60,120],[60,100],[55,85],[55,60],[55,40],[58,40],[60,40],[60,32],[58,30],[56,24],[56,32],[52,32],[52,22],[56,24],[60,28],[62,30],[66,30],[68,31],[70,30],[72,32],[75,30],[78,25],[81,30]] },
  { id:"TR", pts:[[42,26],[42,36],[40,43],[38,44],[38,36],[36,36],[36,30],[37,26],[40,26],[42,26]] },
  { id:"IR", pts:[[38,44],[38,62],[32,62],[27,56],[26,56],[28,50],[30,48],[33,48],[38,48],[38,44]] },
  { id:"IQ", pts:[[37,42],[38,48],[33,48],[29,48],[30,47],[33,44],[37,40],[37,42]] },
  { id:"SA", pts:[[30,37],[30,55],[22,58],[20,58],[15,44],[15,42],[20,39],[22,39],[25,37],[28,35],[30,37]] },
  { id:"AF", pts:[[38,62],[36,71],[34,70],[31,65],[32,62],[38,62]] },
  { id:"PK", pts:[[36,71],[36,75],[32,74],[24,67],[24,62],[28,62],[32,62],[34,70],[36,71]] },
  { id:"IN", pts:[[36,74],[34,78],[30,80],[28,94],[22,92],[14,80],[8,78],[8,76],[10,76],[12,75],[16,73],[22,68],[24,68],[24,62],[28,62],[32,74],[36,74]] },
  { id:"KZ", pts:[[55,60],[55,85],[47,87],[46,80],[42,72],[42,60],[47,52],[52,52],[55,56],[55,60]] },
  { id:"CN", pts:[[42,73],[42,90],[36,90],[30,93],[28,94],[34,78],[36,74],[38,74],[38,80],[40,80],[42,80],[42,73]] },
  { id:"CN2",pts:[[50,120],[42,130],[28,120],[22,114],[20,110],[22,108],[26,104],[30,100],[34,100],[38,102],[42,105],[48,120],[50,120]] },
  { id:"MN", pts:[[52,96],[50,120],[48,120],[46,105],[42,105],[42,96],[46,92],[52,96]] },
  { id:"KR", pts:[[38,124],[36,129],[34,129],[35,126],[37,124],[38,124]] },
  { id:"KP", pts:[[42,130],[40,130],[38,124],[38,126],[40,128],[42,130]] },
  { id:"JP", pts:[[42,140],[40,142],[36,138],[34,136],[34,131],[35,134],[38,140],[40,140],[42,140]] },
  { id:"JP2",pts:[[45,142],[43,145],[43,141],[44,141],[45,142]] },
  { id:"MM", pts:[[28,98],[26,98],[20,100],[16,98],[20,92],[22,92],[26,96],[28,98]] },
  { id:"TH", pts:[[20,100],[16,100],[6,100],[8,100],[14,100],[18,103],[20,100]] },
  { id:"VN", pts:[[22,104],[22,108],[16,108],[10,104],[14,100],[16,100],[20,103],[22,104]] },
  { id:"MY", pts:[[6,100],[6,116],[4,118],[2,110],[2,104],[4,100],[6,100]] },
  { id:"ID", pts:[[-6,106],[-8,114],[0,114],[0,108],[-6,106]] },
  { id:"ID2",pts:[[2,110],[0,118],[0,114],[4,118],[6,116],[2,110]] },
  { id:"PH", pts:[[20,122],[16,122],[8,124],[10,126],[14,124],[16,122],[18,122],[20,122]] },
  { id:"SG", pts:[[1.5,104],[1,104],[1,103],[1.5,103],[1.5,104]] },
  { id:"IL", pts:[[33,35],[32,36],[31,35],[29,34],[31,34],[33,35]] },
  { id:"MA", pts:[[36,-6],[34,-2],[30,-2],[28,-12],[30,-12],[34,-6],[36,-6]] },
  { id:"DZ", pts:[[37,8],[34,12],[20,12],[20,-2],[28,-2],[30,-2],[34,-2],[37,1],[37,8]] },
  { id:"LY", pts:[[34,12],[32,25],[24,25],[20,20],[20,12],[34,12]] },
  { id:"EG", pts:[[32,25],[30,32],[22,34],[22,30],[22,25],[32,25]] },
  { id:"SD", pts:[[22,25],[22,36],[16,36],[8,34],[8,30],[12,23],[16,22],[22,22],[22,25]] },
  { id:"ET", pts:[[16,36],[8,42],[4,42],[4,34],[8,34],[16,36]] },
  { id:"SO", pts:[[12,42],[2,42],[2,48],[4,48],[12,50],[12,42]] },
  { id:"NG", pts:[[14,4],[12,14],[8,14],[4,8],[4,4],[8,4],[12,2],[14,4]] },
  { id:"CD", pts:[[4,18],[4,30],[0,30],[-12,30],[-12,24],[-4,16],[4,16],[4,18]] },
  { id:"AO", pts:[[-4,12],[-4,24],[-18,24],[-18,12],[-4,12]] },
  { id:"KE", pts:[[4,34],[4,42],[-4,42],[-4,36],[0,34],[4,34]] },
  { id:"TZ", pts:[[-4,36],[-4,42],[-12,40],[-12,36],[-4,36]] },
  { id:"ZA", pts:[[-22,16],[-22,32],[-34,26],[-34,18],[-28,16],[-22,16]] },
  { id:"MG", pts:[[-12,44],[-26,48],[-26,44],[-12,44]] },
  { id:"AU", pts:[[-14,130],[-14,136],[-16,136],[-18,140],[-28,154],[-38,146],[-38,140],[-34,116],[-22,114],[-16,122],[-14,130]] },
  { id:"AU2",pts:[[-16,114],[-34,114],[-34,120],[-26,120],[-22,114],[-16,114]] },
  { id:"NZ", pts:[[-34,172],[-46,168],[-46,170],[-34,172]] },
  { id:"PG", pts:[[-4,142],[0,141],[0,146],[-6,150],[-8,148],[-8,142],[-4,142]] },
];

const COUNTRY_PATHS = REGIONS.map(r => {
  const path = r.pts.map((c,i) => {
    const x = ((c[1]+180)/360)*1000, y = ((90-c[0])/180)*500;
    return `${i===0?"M":"L"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ")+" Z";
  const xs=r.pts.map(c=>((c[1]+180)/360)*1000), ys=r.pts.map(c=>((90-c[0])/180)*500);
  return { ...r, path, cx:xs.reduce((a,b)=>a+b,0)/xs.length, cy:ys.reduce((a,b)=>a+b,0)/ys.length };
});

function project(lat,lng){ return [((lng+180)/360)*1000, ((90-lat)/180)*500]; }

function makeGraticule(){
  const L=[];
  for(let lat=-60;lat<=60;lat+=30){ const y=((90-lat)/180)*500; L.push(`M0,${y.toFixed(1)} H1000`); }
  for(let lng=-180;lng<=180;lng+=30){ const x=((lng+180)/360)*1000; L.push(`M${x.toFixed(1)},0 V500`); }
  return L.join(" ");
}
const GRAT = makeGraticule();

/* ══════════════════════════════════════════════════════════
   DATA
══════════════════════════════════════════════════════════ */
const NATIONS = [
  { id:"US", name:"United States",  flag:"🇺🇸", lat:39.5,  lng:-98.0,  region:"Americas" },
  { id:"CN", name:"China",          flag:"🇨🇳", lat:35.0,  lng:105.0,  region:"Asia"     },
  { id:"RU", name:"Russia",         flag:"🇷🇺", lat:60.0,  lng:90.0,   region:"Europe"   },
  { id:"DE", name:"Germany",        flag:"🇩🇪", lat:51.0,  lng:10.0,   region:"Europe"   },
  { id:"GB", name:"United Kingdom", flag:"🇬🇧", lat:54.0,  lng:-2.0,   region:"Europe"   },
  { id:"JP", name:"Japan",          flag:"🇯🇵", lat:36.0,  lng:138.0,  region:"Asia"     },
  { id:"KR", name:"South Korea",    flag:"🇰🇷", lat:36.0,  lng:127.5,  region:"Asia"     },
  { id:"BR", name:"Brazil",         flag:"🇧🇷", lat:-10.0, lng:-52.0,  region:"Americas" },
  { id:"IN", name:"India",          flag:"🇮🇳", lat:22.0,  lng:80.0,   region:"Asia"     },
  { id:"FR", name:"France",         flag:"🇫🇷", lat:46.0,  lng:2.0,    region:"Europe"   },
  { id:"IR", name:"Iran",           flag:"🇮🇷", lat:33.0,  lng:54.0,   region:"Asia"     },
  { id:"KP", name:"North Korea",    flag:"🇰🇵", lat:40.0,  lng:127.0,  region:"Asia"     },
  { id:"UA", name:"Ukraine",        flag:"🇺🇦", lat:49.0,  lng:32.0,   region:"Europe"   },
  { id:"AU", name:"Australia",      flag:"🇦🇺", lat:-26.0, lng:134.0,  region:"Oceania"  },
  { id:"CA", name:"Canada",         flag:"🇨🇦", lat:56.0,  lng:-106.0, region:"Americas" },
  { id:"NG", name:"Nigeria",        flag:"🇳🇬", lat:9.0,   lng:8.0,    region:"Africa"   },
  { id:"ZA", name:"South Africa",   flag:"🇿🇦", lat:-29.0, lng:25.0,   region:"Africa"   },
  { id:"SG", name:"Singapore",      flag:"🇸🇬", lat:1.35,  lng:103.8,  region:"Asia"     },
  { id:"IL", name:"Israel",         flag:"🇮🇱", lat:31.5,  lng:35.0,   region:"Asia"     },
  { id:"TR", name:"Turkey",         flag:"🇹🇷", lat:39.0,  lng:35.0,   region:"Europe"   },
  { id:"PK", name:"Pakistan",       flag:"🇵🇰", lat:30.0,  lng:70.0,   region:"Asia"     },
  { id:"MX", name:"Mexico",         flag:"🇲🇽", lat:24.0,  lng:-102.0, region:"Americas" },
  { id:"NL", name:"Netherlands",    flag:"🇳🇱", lat:52.0,  lng:5.0,    region:"Europe"   },
  { id:"SE", name:"Sweden",         flag:"🇸🇪", lat:60.0,  lng:15.0,   region:"Europe"   },
];

const ATK_TYPES = [
  { type:"DDoS",         icon:"⚡", color:"#ff1a4a", sev:0.82, src:"AbuseIPDB"  },
  { type:"Exploit",      icon:"💀", color:"#ff6600", sev:0.91, src:"URLhaus"    },
  { type:"Malware",      icon:"🦠", color:"#ff44cc", sev:0.87, src:"URLhaus"    },
  { type:"Port Scan",    icon:"🔍", color:"#ffd700", sev:0.25, src:"GreyNoise"  },
  { type:"Brute Force",  icon:"🔨", color:"#ff8c00", sev:0.62, src:"AbuseIPDB"  },
  { type:"Botnet",       icon:"🤖", color:"#9b59b6", sev:0.76, src:"GreyNoise"  },
  { type:"Ransomware",   icon:"💰", color:"#ff0033", sev:0.96, src:"URLhaus"    },
  { type:"Phishing",     icon:"🎣", color:"#ff7f50", sev:0.66, src:"AbuseIPDB"  },
  { type:"Zero-Day",     icon:"☢️", color:"#e8e8e8", sev:0.99, src:"URLhaus"    },
  { type:"APT Intrusion",icon:"👁️", color:"#00cfff", sev:0.88, src:"GreyNoise"  },
  { type:"Data Exfil",   icon:"📤", color:"#2ecc71", sev:0.79, src:"URLhaus"    },
  { type:"Supply Chain", icon:"📦", color:"#e74c3c", sev:0.93, src:"URLhaus"    },
];

const CAMPAIGNS = ["Lazarus Group","APT28","APT41","Sandworm","Volt Typhoon","LockBit 3.0","Carbanak","Cozy Bear","BlackCat","Scattered Spider"];
const ACTORS = {
  "Lazarus Group":{ sponsor:"North Korea / RGB", since:2009, targets:["Finance","Crypto","Defense"] },
  "APT28":        { sponsor:"Russia / GRU",       since:2007, targets:["Government","Military","Media"] },
  "APT41":        { sponsor:"China / MSS",         since:2012, targets:["Healthcare","Telecom","Finance"] },
  "Sandworm":     { sponsor:"Russia / GRU Unit 74455", since:2008, targets:["Energy","Critical Infrastructure"] },
  "Volt Typhoon": { sponsor:"China / PLA (Presumed)", since:2021, targets:["US Infrastructure","Pacific Military"] },
  "LockBit 3.0":  { sponsor:"RaaS (Russia-linked)", since:2019, targets:["Enterprise","Healthcare"] },
  "Carbanak":     { sponsor:"Russia-linked", since:2013, targets:["Banking","Finance"] },
  "Cozy Bear":    { sponsor:"Russia / SVR", since:2010, targets:["Government","Think Tanks"] },
  "BlackCat":     { sponsor:"RaaS affiliate", since:2021, targets:["Energy","Law firms"] },
  "Scattered Spider":{ sponsor:"Western cybercriminals", since:2022, targets:["Telecom","Tech","Gaming"] },
};

const DEMO_USERS = [
  { email:"analyst@ace.int", password:"Analyst2024!", role:"ANALYST", name:"Alex Morgan",  avatar:"AM", color:"#00d4ff" },
  { email:"admin@ace.int",   password:"Admin2024!",   role:"ADMIN",   name:"Jordan Blake",  avatar:"JB", color:"#ff6600" },
  { email:"watch@ace.int",   password:"Watch2024!",   role:"WATCH",   name:"Casey Chen",   avatar:"CC", color:"#9b59b6" },
];

const clamp  = (v,a,b)=>Math.max(a,Math.min(b,v));
const san    = (s)=>typeof s==="string"?s.replace(/[<>&"']/g,c=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;","'":"&#39;"}[c])):"";
const genIP  = ()=>{ const s=[[1,9],[11,126],[128,172],[173,191],[193,223]],r=s[~~(Math.random()*s.length)],a=r[0]+~~(Math.random()*(r[1]-r[0]+1)); return `${a}.${~~(Math.random()*253+1)}.${~~(Math.random()*253+1)}.${~~(Math.random()*253+1)}`; };
const sevCol = (s)=>s>=0.9?"#ff0033":s>=0.75?"#ff4400":s>=0.5?"#ff8c00":s>=0.3?"#ffd700":"#00ff99";
const sevLbl = (s)=>s>=0.9?"CRITICAL":s>=0.75?"HIGH":s>=0.5?"MEDIUM":s>=0.3?"LOW":"MINIMAL";
const sevBg  = (s)=>s>=0.9?"rgba(255,0,51,.2)":s>=0.75?"rgba(255,68,0,.18)":s>=0.5?"rgba(255,140,0,.18)":s>=0.3?"rgba(255,215,0,.15)":"rgba(0,255,153,.12)";

function mkAtk(){
  let src=NATIONS[~~(Math.random()*NATIONS.length)],tgt=NATIONS[~~(Math.random()*NATIONS.length)];
  while(tgt.id===src.id) tgt=NATIONS[~~(Math.random()*NATIONS.length)];
  const a=ATK_TYPES[~~(Math.random()*ATK_TYPES.length)];
  const camp=Math.random()>0.45?CAMPAIGNS[~~(Math.random()*CAMPAIGNS.length)]:null;
  const j=(v,r)=>clamp(v+(Math.random()-.5)*r,-85,85);
  const jl=(v,r)=>clamp(v+(Math.random()-.5)*r,-180,180);
  const sev=clamp(a.sev+(Math.random()-.5)*.12,0,1);
  return {
    id:crypto.randomUUID(), type:san(a.type), icon:a.icon, color:a.color,
    sourceIp:genIP(), targetIp:genIP(),
    src, tgt,
    srcPt:project(j(src.lat,4),jl(src.lng,8)),
    tgtPt:project(j(tgt.lat,4),jl(tgt.lng,8)),
    sev, sevLbl:sevLbl(sev), sevCol:sevCol(sev), sevBg:sevBg(sev),
    source:a.src, campaign:camp, port:[80,443,22,3389,8080,445,25,53][~~(Math.random()*8)],
    proto:["TCP","UDP","ICMP"][~~(Math.random()*3)], ts:Date.now(), born:Date.now(),
  };
}

/* ══════════════════════════════════════════════════════════
   LOGIN DROPDOWN
══════════════════════════════════════════════════════════ */
function LoginDropdown({ onLogin, onClose }) {
  const ref = useRef(null);
  const [email,setEmail] = useState("");
  const [pass,setPass]   = useState("");
  const [err,setErr]     = useState("");
  const [busy,setBusy]   = useState(false);
  const [showDemo,setShowDemo] = useState(false);

  // Close on outside click
  useEffect(()=>{
    const h=(e)=>{ if(ref.current&&!ref.current.contains(e.target)) onClose(); };
    setTimeout(()=>document.addEventListener("mousedown",h),50);
    return()=>document.removeEventListener("mousedown",h);
  },[onClose]);

  const submit=(e)=>{
    e.preventDefault(); setErr(""); setBusy(true);
    setTimeout(()=>{
      const u=DEMO_USERS.find(u=>u.email===email&&u.password===pass);
      if(u){ onLogin(u); onClose(); }
      else{ setErr("Invalid credentials"); setBusy(false); }
    },700);
  };

  return (
    <div ref={ref} style={{
      position:"absolute", top:"calc(100% + 8px)", right:0,
      width:300, background:"rgba(2,8,20,0.98)",
      border:"1px solid rgba(0,212,255,0.25)", borderRadius:10,
      boxShadow:"0 20px 60px rgba(0,0,0,0.7), 0 0 40px rgba(0,212,255,0.06)",
      overflow:"hidden", zIndex:1000,
      animation:"dropIn 0.18s ease"
    }}>
      {/* Header */}
      <div style={{padding:"14px 16px 12px",borderBottom:"1px solid rgba(0,212,255,0.1)",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div>
          <div style={{fontFamily:"'Orbitron',monospace",fontSize:11,fontWeight:700,color:"#00d4ff",letterSpacing:2}}>OPERATOR LOGIN</div>
          <div style={{fontSize:8,color:"rgba(0,212,255,0.35)",letterSpacing:1,marginTop:1}}>Sign in for full intel access</div>
        </div>
        <div style={{width:28,height:28,background:"linear-gradient(135deg,rgba(0,70,140,0.6),rgba(0,212,255,0.15))",border:"1px solid rgba(0,212,255,0.3)",borderRadius:6,display:"flex",alignItems:"center",justifyContent:"center"}}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#00d4ff" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={submit} style={{padding:"14px 16px"}}>
        <div style={{marginBottom:10}}>
          <input value={email} onChange={e=>{setEmail(e.target.value);setErr("");}} type="email" placeholder="operator@ace.int" required
            style={{width:"100%",background:"rgba(0,212,255,0.05)",border:"1px solid rgba(0,212,255,0.18)",borderRadius:6,padding:"9px 11px",color:"#00d4ff",fontSize:11,fontFamily:"'Share Tech Mono',monospace",outline:"none",boxSizing:"border-box",transition:"border 0.15s"}}
            onFocus={e=>e.target.style.borderColor="rgba(0,212,255,0.5)"}
            onBlur={e=>e.target.style.borderColor="rgba(0,212,255,0.18)"}/>
        </div>
        <div style={{marginBottom:err?8:12}}>
          <input value={pass} onChange={e=>{setPass(e.target.value);setErr("");}} type="password" placeholder="Access code" required
            style={{width:"100%",background:"rgba(0,212,255,0.05)",border:"1px solid rgba(0,212,255,0.18)",borderRadius:6,padding:"9px 11px",color:"#00d4ff",fontSize:11,fontFamily:"'Share Tech Mono',monospace",outline:"none",boxSizing:"border-box",transition:"border 0.15s"}}
            onFocus={e=>e.target.style.borderColor="rgba(0,212,255,0.5)"}
            onBlur={e=>e.target.style.borderColor="rgba(0,212,255,0.18)"}/>
        </div>
        {err&&<div style={{marginBottom:8,fontSize:9,color:"#ff4466",letterSpacing:1}}>⛔ {err}</div>}
        <button type="submit" disabled={busy} style={{width:"100%",padding:"9px",background:busy?"rgba(0,212,255,0.06)":"rgba(0,212,255,0.12)",border:"1px solid rgba(0,212,255,0.35)",borderRadius:6,color:"#00d4ff",fontSize:9,letterSpacing:3,fontFamily:"'Orbitron',monospace",fontWeight:700,cursor:busy?"not-allowed":"pointer",transition:"all 0.15s"}}>
          {busy?"VERIFYING…":"GAIN ACCESS"}
        </button>
      </form>

      {/* Demo creds toggle */}
      <div style={{borderTop:"1px solid rgba(0,212,255,0.08)",padding:"8px 16px 12px"}}>
        <button onClick={()=>setShowDemo(v=>!v)} style={{background:"none",border:"none",color:"rgba(0,212,255,0.35)",fontSize:9,letterSpacing:1,cursor:"pointer",fontFamily:"'Share Tech Mono',monospace",padding:0,marginBottom:showDemo?8:0}}>
          {showDemo?"▲":"▼"} Demo accounts
        </button>
        {showDemo&&DEMO_USERS.map((u,i)=>(
          <div key={i} onClick={()=>{setEmail(u.email);setPass(u.password);setErr("");setShowDemo(false);}}
            style={{display:"flex",alignItems:"center",gap:8,padding:"6px 8px",borderRadius:5,cursor:"pointer",marginBottom:3}}
            onMouseEnter={e=>e.currentTarget.style.background="rgba(0,212,255,0.06)"}
            onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
            <div style={{width:22,height:22,borderRadius:"50%",background:`${u.color}22`,border:`1px solid ${u.color}44`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:7,color:u.color,fontFamily:"'Orbitron',monospace",fontWeight:700,flexShrink:0}}>{u.avatar}</div>
            <div style={{flex:1}}>
              <div style={{fontSize:9,color:"rgba(0,212,255,0.65)",fontFamily:"'Share Tech Mono',monospace"}}>{u.email}</div>
              <div style={{fontSize:7,color:"rgba(0,212,255,0.28)"}}>Role: {u.role}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   DETAIL PANEL — shown on arc/country click
══════════════════════════════════════════════════════════ */
function DetailPanel({ selected, selNation, log, stats, heat, maxHeat, user, onClose, onLogin, onSelNation }) {
  const isAuth = !!user;
  const [loginHint, setLoginHint] = useState(false);

  if (!selected && !selNation) return null;

  const n = selNation ? NATIONS.find(x=>x.id===selNation) : null;
  const nAtks = n ? log.filter(a=>a.src.id===selNation||a.tgt.id===selNation) : [];

  const LockRow = ({label, value, color="#00d4ff"}) => (
    <div style={{background:"rgba(0,212,255,0.03)",border:"1px solid rgba(0,212,255,0.08)",borderRadius:5,padding:"7px 10px"}}>
      <div style={{fontSize:7,color:"rgba(0,212,255,0.3)",letterSpacing:1.5,marginBottom:3,fontFamily:"'Orbitron',monospace"}}>{label}</div>
      {isAuth
        ? <div style={{fontSize:10,color,wordBreak:"break-all",fontFamily:"'Share Tech Mono',monospace"}}>{value}</div>
        : <div style={{display:"flex",alignItems:"center",gap:6}}>
            <div style={{fontSize:10,color:"rgba(255,255,255,0.12)",filter:"blur(5px)",fontFamily:"monospace",userSelect:"none"}}>{value}</div>
            <span style={{fontSize:8,color:"rgba(255,140,0,0.6)"}}>🔒</span>
          </div>
      }
    </div>
  );

  return (
    <div style={{
      position:"absolute", right:0, top:0, bottom:0, width:340,
      background:"rgba(1,8,20,0.97)", borderLeft:"1px solid rgba(0,212,255,0.18)",
      display:"flex", flexDirection:"column", zIndex:50,
      animation:"slideIn 0.2s ease",
    }}>
      {/* Panel header */}
      <div style={{padding:"12px 14px",borderBottom:"1px solid rgba(0,212,255,0.1)",display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
        <div style={{fontSize:8,letterSpacing:3,color:"rgba(0,212,255,0.4)",fontFamily:"'Orbitron',monospace"}}>
          {selected?"INCIDENT REPORT":"NATION PROFILE"}
        </div>
        <button onClick={onClose} style={{width:22,height:22,background:"rgba(255,0,51,0.08)",border:"1px solid rgba(255,0,51,0.2)",color:"rgba(255,60,60,0.6)",borderRadius:4,cursor:"pointer",fontSize:11,display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button>
      </div>

      <div style={{flex:1,overflowY:"auto",padding:"14px"}}>

        {/* ── INCIDENT ── */}
        {selected && (<>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
            <div style={{fontSize:28}}>{selected.icon}</div>
            <div>
              <div style={{fontFamily:"'Orbitron',monospace",fontSize:14,fontWeight:700,color:selected.color,marginBottom:3}}>{selected.type}</div>
              <span style={{fontSize:8,padding:"2px 8px",background:selected.sevBg,color:selected.sevCol,borderRadius:3,letterSpacing:2}}>{selected.sevLbl} · {(selected.sev*100).toFixed(0)}%</span>
            </div>
          </div>

          {/* Always visible */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginBottom:12}}>
            <div style={{background:"rgba(0,212,255,0.03)",border:"1px solid rgba(0,212,255,0.08)",borderRadius:5,padding:"7px 10px"}}>
              <div style={{fontSize:7,color:"rgba(0,212,255,0.3)",letterSpacing:1.5,marginBottom:3,fontFamily:"'Orbitron',monospace"}}>ORIGIN</div>
              <div style={{fontSize:10,color:"#ff8c00"}}>{selected.src.flag} {selected.src.name}</div>
            </div>
            <div style={{background:"rgba(0,212,255,0.03)",border:"1px solid rgba(0,212,255,0.08)",borderRadius:5,padding:"7px 10px"}}>
              <div style={{fontSize:7,color:"rgba(0,212,255,0.3)",letterSpacing:1.5,marginBottom:3,fontFamily:"'Orbitron',monospace"}}>TARGET</div>
              <div style={{fontSize:10,color:"#ff1a4a"}}>{selected.tgt.flag} {selected.tgt.name}</div>
            </div>
            <div style={{background:"rgba(0,212,255,0.03)",border:"1px solid rgba(0,212,255,0.08)",borderRadius:5,padding:"7px 10px"}}>
              <div style={{fontSize:7,color:"rgba(0,212,255,0.3)",letterSpacing:1.5,marginBottom:3,fontFamily:"'Orbitron',monospace"}}>THREAT FEED</div>
              <div style={{fontSize:10,color:"#00d4ff"}}>{selected.source}</div>
            </div>
            <div style={{background:"rgba(0,212,255,0.03)",border:"1px solid rgba(0,212,255,0.08)",borderRadius:5,padding:"7px 10px"}}>
              <div style={{fontSize:7,color:"rgba(0,212,255,0.3)",letterSpacing:1.5,marginBottom:3,fontFamily:"'Orbitron',monospace"}}>TIMESTAMP</div>
              <div style={{fontSize:10,color:"rgba(0,212,255,0.6)"}}>{new Date(selected.ts).toLocaleTimeString()}</div>
            </div>
          </div>

          {/* Auth-gated section */}
          <div style={{marginBottom:14}}>
            <div style={{fontSize:8,letterSpacing:2,color:"rgba(0,212,255,0.3)",marginBottom:8,fontFamily:"'Orbitron',monospace",display:"flex",alignItems:"center",gap:6}}>
              INTELLIGENCE DETAIL {!isAuth&&<span style={{color:"rgba(255,140,0,0.5)"}}>🔒</span>}
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}}>
              <LockRow label="SOURCE IP"  value={selected.sourceIp} color="#ff8c00"/>
              <LockRow label="TARGET IP"  value={selected.targetIp} color="#ff1a4a"/>
              <LockRow label="PROTOCOL"   value={`${selected.proto} / Port ${selected.port}`}/>
              <LockRow label="CAMPAIGN"   value={selected.campaign||"Unknown"} color="#9b59b6"/>
            </div>

            {/* Campaign actor info for auth users */}
            {isAuth && selected.campaign && ACTORS[selected.campaign] && (
              <div style={{marginTop:8,padding:"10px 12px",background:"rgba(155,89,182,0.07)",border:"1px solid rgba(155,89,182,0.2)",borderRadius:6}}>
                <div style={{fontSize:8,color:"#9b59b6",fontWeight:700,marginBottom:4,letterSpacing:1}}>⚑ {selected.campaign}</div>
                <div style={{fontSize:8,color:"rgba(0,212,255,0.5)",marginBottom:2}}>Sponsor: {ACTORS[selected.campaign].sponsor}</div>
                <div style={{fontSize:8,color:"rgba(0,212,255,0.5)",marginBottom:3}}>Active since: {ACTORS[selected.campaign].since}</div>
                <div style={{display:"flex",flexWrap:"wrap",gap:3}}>
                  {ACTORS[selected.campaign].targets.map(t=>(
                    <span key={t} style={{fontSize:7,padding:"1px 5px",background:"rgba(155,89,182,0.1)",border:"1px solid rgba(155,89,182,0.2)",borderRadius:3,color:"rgba(155,89,182,0.7)"}}>{t}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Upsell */}
            {!isAuth&&(
              <div onClick={()=>setLoginHint(v=>!v)} style={{marginTop:8,padding:"10px 12px",background:"rgba(255,140,0,0.05)",border:"1px dashed rgba(255,140,0,0.25)",borderRadius:6,cursor:"pointer"}}>
                <div style={{fontSize:9,color:"rgba(255,140,0,0.7)",fontWeight:700,marginBottom:3}}>🔒 Full Intelligence Locked</div>
                <div style={{fontSize:8,color:"rgba(255,140,0,0.45)"}}>Sign in to reveal source/target IPs, port data, campaign attribution, and threat actor profiles.</div>
              </div>
            )}
          </div>
        </>)}

        {/* ── NATION ── */}
        {!selected && n && (<>
          <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16}}>
            <div style={{fontSize:36}}>{n.flag}</div>
            <div>
              <div style={{fontFamily:"'Orbitron',monospace",fontSize:13,fontWeight:700,color:"#00d4ff",marginBottom:3}}>{n.name}</div>
              <div style={{fontSize:8,color:"rgba(0,212,255,0.4)",letterSpacing:2}}>{n.region} · {selNation}</div>
            </div>
          </div>

          {/* Stats grid — always visible */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginBottom:14}}>
            {[
              {l:"ATTACKS OUT",  v:stats.bySrc[selNation]||0,  c:"#ff8c00"},
              {l:"TIMES TARGETED",v:~~(heat[selNation]||0),     c:"#ff1a4a"},
              {l:"LIVE INCIDENTS",v:nAtks.length,               c:"#9b59b6"},
              {l:"THREAT SCORE", v:`${Math.min(99,~~((heat[selNation]||0)/maxHeat*100))}%`, c:"#ffd700"},
            ].map(s=>(
              <div key={s.l} style={{background:"rgba(0,212,255,0.03)",border:"1px solid rgba(0,212,255,0.08)",borderRadius:5,padding:"10px"}}>
                <div style={{fontFamily:"'Orbitron',monospace",fontSize:17,fontWeight:700,color:s.c}}>{s.v}</div>
                <div style={{fontSize:7,color:"rgba(0,212,255,0.3)",letterSpacing:1,marginTop:2}}>{s.l}</div>
              </div>
            ))}
          </div>

          {/* Recent activity — public */}
          <div style={{fontSize:8,letterSpacing:2,color:"rgba(0,212,255,0.3)",marginBottom:8,fontFamily:"'Orbitron',monospace"}}>RECENT ACTIVITY</div>
          {nAtks.length===0&&<div style={{fontSize:9,color:"rgba(0,212,255,0.2)"}}>No recent activity</div>}
          {nAtks.slice(0,5).map(atk=>(
            <div key={atk.id} style={{padding:"7px 9px",marginBottom:4,borderRadius:5,borderLeft:`3px solid ${atk.color}`,background:"rgba(0,212,255,0.02)"}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:2}}>
                <span style={{fontSize:9,color:atk.color}}>{atk.icon} {atk.type}</span>
                <span style={{fontSize:7,padding:"1px 4px",background:atk.sevBg,color:atk.sevCol,borderRadius:2}}>{atk.sevLbl}</span>
              </div>
              <div style={{fontSize:8,color:"rgba(0,212,255,0.4)"}}>{atk.src.id===selNation?`→ targeted ${atk.tgt.flag} ${atk.tgt.name}`:`← from ${atk.src.flag} ${atk.src.name}`}</div>
              <div style={{fontSize:7,color:"rgba(0,212,255,0.2)",marginTop:1,display:"flex",justifyContent:"space-between"}}>
                <span>{new Date(atk.ts).toLocaleTimeString()}</span>
                {isAuth&&atk.campaign&&<span style={{color:"#9b59b6"}}>⚑ {atk.campaign}</span>}
              </div>
            </div>
          ))}

          {/* Auth-gated: campaign details */}
          {!isAuth&&nAtks.some(a=>a.campaign)&&(
            <div style={{marginTop:10,padding:"10px 12px",background:"rgba(255,140,0,0.05)",border:"1px dashed rgba(255,140,0,0.25)",borderRadius:6}}>
              <div style={{fontSize:9,color:"rgba(255,140,0,0.7)",fontWeight:700,marginBottom:2}}>🔒 Campaign attribution hidden</div>
              <div style={{fontSize:8,color:"rgba(255,140,0,0.4)"}}>Sign in to see which threat actors are behind these attacks.</div>
            </div>
          )}

          {/* Auth: actor links */}
          {isAuth&&(()=>{
            const actorCamps=[...new Set(nAtks.filter(a=>a.campaign).map(a=>a.campaign))];
            if(!actorCamps.length) return null;
            return (
              <div style={{marginTop:10}}>
                <div style={{fontSize:8,letterSpacing:2,color:"rgba(0,212,255,0.3)",marginBottom:6,fontFamily:"'Orbitron',monospace"}}>ATTRIBUTED CAMPAIGNS</div>
                {actorCamps.map(c=>(
                  <div key={c} style={{padding:"6px 9px",marginBottom:3,background:"rgba(155,89,182,0.06)",border:"1px solid rgba(155,89,182,0.18)",borderRadius:5}}>
                    <div style={{fontSize:9,color:"#9b59b6",fontWeight:700}}>⚑ {c}</div>
                    {ACTORS[c]&&<div style={{fontSize:8,color:"rgba(0,212,255,0.4)",marginTop:1}}>{ACTORS[c].sponsor}</div>}
                  </div>
                ))}
              </div>
            );
          })()}
        </>)}
      </div>

      {/* Sign-in CTA at bottom for guests */}
      {!isAuth&&(
        <div style={{padding:"12px 14px",borderTop:"1px solid rgba(0,212,255,0.1)",background:"rgba(0,212,255,0.02)"}}>
          <div style={{fontSize:8,color:"rgba(0,212,255,0.4)",marginBottom:8,letterSpacing:1}}>Sign in to unlock full intelligence access</div>
          <button onClick={onLogin} style={{width:"100%",padding:"8px",background:"rgba(0,212,255,0.1)",border:"1px solid rgba(0,212,255,0.3)",borderRadius:5,color:"#00d4ff",fontSize:9,letterSpacing:3,fontFamily:"'Orbitron',monospace",fontWeight:700,cursor:"pointer"}}>
            SIGN IN
          </button>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   MAIN APP
══════════════════════════════════════════════════════════ */
export default function App() {
  const svgRef      = useRef(null);
  const mapWrapRef  = useRef(null);
  const contRef     = useRef(null);
  const divDrag     = useRef(false);
  const divStartY   = useRef(0);
  const divStartPct = useRef(72);
  const panActive   = useRef(false);
  const panStart    = useRef(null);
  const panOrigin   = useRef(null);

  const [user,     setUser]     = useState(null);
  const [showLogin,setShowLogin]= useState(false);
  const [vb,       setVb]       = useState({x:0,y:0,scale:1});
  const [mapPct,   setMapPct]   = useState(72);
  const [divDragging,setDivDragging]=useState(false);
  const [activePreset,setActivePreset]=useState("70/30");
  const [attacks,  setAttacks]  = useState([]);
  const [log,      setLog]      = useState([]);
  const [stats,    setStats]    = useState({total:0,crit:0,byType:{},bySrc:{},byTgt:{}});
  const [paused,   setPaused]   = useState(false);
  const [tick,     setTick]     = useState(0);
  const [hovId,    setHovId]    = useState(null);
  const [selNation,setSelNation]= useState(null);
  const [selected, setSelected] = useState(null);
  const [tooltip,  setTooltip]  = useState(null);
  const [panelOpen,setPanelOpen]= useState(false);
  const [activeTab,setActiveTab]= useState("feed");
  const [filterT,  setFilterT]  = useState("ALL");
  const loginBtnRef = useRef(null);

  const PRESETS=[{l:"70/30",v:70},{l:"60/40",v:60},{l:"50/50",v:50},{l:"80/20",v:80},{l:"Full",v:96}];

  // RAF
  useEffect(()=>{ let id; const t=()=>{setTick(n=>n+1);id=requestAnimationFrame(t);}; id=requestAnimationFrame(t); return()=>cancelAnimationFrame(id); },[]);

  // Simulator
  useEffect(()=>{
    if(paused) return;
    const id=setInterval(()=>{
      const n=~~(Math.random()*3)+1, batch=Array.from({length:n},mkAtk), now=Date.now();
      setAttacks(p=>[...batch,...p].filter(a=>now-a.born<9000).slice(0,150));
      setLog(p=>[...batch,...p].slice(0,100));
      setStats(p=>{
        const bt={...p.byType},bs={...p.bySrc},bT={...p.byTgt};
        batch.forEach(a=>{bt[a.type]=(bt[a.type]||0)+1;bs[a.src.id]=(bs[a.src.id]||0)+1;bT[a.tgt.id]=(bT[a.tgt.id]||0)+1;});
        return {total:p.total+batch.length,crit:p.crit+batch.filter(a=>a.sev>=0.9).length,byType:bt,bySrc:bs,byTgt:bT};
      });
    },1800);
    return()=>clearInterval(id);
  },[paused]);

  const heat = useMemo(()=>{ const m={}; log.forEach(a=>{m[a.tgt.id]=(m[a.tgt.id]||0)+1;m[a.src.id]=(m[a.src.id]||0)+0.4;}); return m; },[log]);
  const maxHeat = useMemo(()=>Math.max(1,...Object.values(heat)),[heat]);

  // Pan
  useEffect(()=>{
    const mv=(e)=>{ if(!panActive.current||!panStart.current) return; const dx=(e.clientX-panStart.current.x)/vb.scale,dy=(e.clientY-panStart.current.y)/vb.scale; setVb(v=>({...v,x:clamp(panOrigin.current.x-dx,-200,400),y:clamp(panOrigin.current.y-dy,-100,200)})); };
    const up=()=>{ panActive.current=false; };
    window.addEventListener("mousemove",mv); window.addEventListener("mouseup",up);
    return()=>{ window.removeEventListener("mousemove",mv); window.removeEventListener("mouseup",up); };
  },[vb.scale]);

  // Wheel zoom
  useEffect(()=>{
    const el=svgRef.current; if(!el) return;
    const h=(e)=>{ e.preventDefault(); setVb(v=>({...v,scale:clamp(v.scale*(e.deltaY<0?1.15:0.87),1,8)})); };
    el.addEventListener("wheel",h,{passive:false}); return()=>el.removeEventListener("wheel",h);
  },[]);

  // Divider drag
  useEffect(()=>{
    const mv=(e)=>{ if(!divDrag.current||!contRef.current) return; const bh=contRef.current.clientHeight; setMapPct(clamp(divStartPct.current+((e.clientY-divStartY.current)/bh)*100,15,97)); };
    const up=()=>{ if(!divDrag.current) return; divDrag.current=false; setDivDragging(false); document.body.style.cursor=""; document.body.style.userSelect=""; };
    window.addEventListener("mousemove",mv); window.addEventListener("mouseup",up);
    return()=>{ window.removeEventListener("mousemove",mv); window.removeEventListener("mouseup",up); };
  },[]);

  const now=Date.now();
  const vbX=vb.x*vb.scale,vbY=vb.y*vb.scale,vbW=1000/vb.scale,vbH=500/vb.scale;
  const filtLog=filterT==="ALL"?log:log.filter(a=>a.type===filterT);
  const atkTypes=["ALL",...Object.keys(stats.byType).sort()];

  const openDetail=(atk=null, nat=null)=>{
    setSelected(atk); setSelNation(nat); setPanelOpen(true);
    if(atk) setSelNation(null);
    if(nat) setSelected(null);
  };
  const closeDetail=()=>{ setPanelOpen(false); setSelected(null); setSelNation(null); };

  const panelWidth = panelOpen ? 340 : 0;

  return (
    <div style={{width:"100vw",height:"100vh",overflow:"hidden",display:"flex",flexDirection:"column",background:"#010812",fontFamily:"'Share Tech Mono','Courier New',monospace",color:"#00d4ff"}}>
      <link href="https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Orbitron:wght@400;600;700;900&family=Rajdhani:wght@400;600;700&display=swap" rel="stylesheet"/>

      {/* ══ TOPBAR ══ */}
      <div style={{height:48,flexShrink:0,display:"flex",alignItems:"center",padding:"0 16px",background:"rgba(1,8,20,0.98)",borderBottom:"1px solid rgba(0,212,255,0.14)",zIndex:300,gap:16}}>

        {/* Logo */}
        <div style={{display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
          <div style={{width:32,height:32,background:"linear-gradient(135deg,#001f3f,#003a6e)",border:"1px solid rgba(0,212,255,0.4)",borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 0 18px rgba(0,212,255,0.28)",flexShrink:0}}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#00d4ff" strokeWidth="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
          <div>
            <div style={{lineHeight:1}}>
              <span style={{fontFamily:"'Orbitron',monospace",fontSize:14,fontWeight:900,letterSpacing:4,color:"#00d4ff"}}>ACE</span>
              <span style={{fontFamily:"'Orbitron',monospace",fontSize:14,fontWeight:900,letterSpacing:3,color:"#ff1a4a",marginLeft:7}}>CYBER MAP</span>
            </div>
            <div style={{fontSize:7,color:"rgba(0,212,255,0.3)",letterSpacing:3,marginTop:1,fontFamily:"'Rajdhani',sans-serif"}}>LIVE GLOBAL THREAT INTELLIGENCE</div>
          </div>
        </div>

        {/* Live counters */}
        <div style={{display:"flex",gap:0,marginLeft:4}}>
          {[{l:"EVENTS",v:stats.total.toLocaleString(),c:"#00d4ff"},{l:"CRITICAL",v:stats.crit,c:"#ff0033"},{l:"LIVE",v:attacks.length,c:"#9b59b6"}].map((s,i)=>(
            <div key={i} style={{textAlign:"center",padding:"0 13px",borderLeft:"1px solid rgba(0,212,255,0.08)"}}>
              <div style={{fontSize:14,fontWeight:700,color:s.c,fontFamily:"'Orbitron',monospace",lineHeight:1.1}}>{s.v}</div>
              <div style={{fontSize:7,color:"rgba(0,212,255,0.28)",letterSpacing:2,marginTop:1}}>{s.l}</div>
            </div>
          ))}
        </div>

        {/* Layout presets */}
        <div style={{display:"flex",alignItems:"center",gap:4,marginLeft:"auto"}}>
          <span style={{fontSize:7,color:"rgba(0,212,255,0.25)",letterSpacing:2,marginRight:2}}>LAYOUT</span>
          {PRESETS.map(p=>(
            <button key={p.l} onClick={()=>{setMapPct(p.v);setActivePreset(p.l);}} style={{padding:"3px 8px",background:activePreset===p.l?"rgba(0,212,255,0.12)":"rgba(0,212,255,0.03)",border:`1px solid ${activePreset===p.l?"rgba(0,212,255,0.45)":"rgba(0,212,255,0.1)"}`,color:activePreset===p.l?"#00d4ff":"rgba(0,212,255,0.3)",borderRadius:3,cursor:"pointer",fontSize:8,letterSpacing:1,fontFamily:"inherit"}}>{p.l}</button>
          ))}
        </div>

        <div style={{width:1,height:20,background:"rgba(0,212,255,0.1)"}}/>

        {/* Pause */}
        <button onClick={()=>setPaused(v=>!v)} style={{padding:"4px 10px",background:"transparent",border:`1px solid ${paused?"#ff8c00":"rgba(0,212,255,0.18)"}`,color:paused?"#ff8c00":"#00d4ff",borderRadius:4,cursor:"pointer",fontSize:8,letterSpacing:2,fontFamily:"inherit"}}>{paused?"▶":"⏸"}</button>
        <div style={{display:"flex",alignItems:"center",gap:5}}>
          <div style={{width:7,height:7,borderRadius:"50%",background:paused?"#ff8c00":"#00ff99",boxShadow:`0 0 8px ${paused?"#ff8c00":"#00ff99"}`,animation:paused?"none":"blink 1.4s infinite"}}/>
          <span style={{fontSize:8,color:paused?"#ff8c00":"#00ff99",letterSpacing:2}}>{paused?"PAUSED":"LIVE"}</span>
        </div>

        <div style={{width:1,height:20,background:"rgba(0,212,255,0.1)"}}/>

        {/* ── USER AREA — top right ── */}
        <div style={{position:"relative",flexShrink:0}} ref={loginBtnRef}>
          {user ? (
            /* Logged-in avatar + name */
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end"}}>
                <span style={{fontSize:10,color:"rgba(0,212,255,0.75)",fontFamily:"'Rajdhani',sans-serif",fontWeight:600,lineHeight:1.2}}>{user.name}</span>
                <span style={{fontSize:7,padding:"0 5px",background:`${user.color}22`,color:user.color,borderRadius:3,letterSpacing:2,fontFamily:"'Orbitron',monospace",border:`1px solid ${user.color}33`}}>{user.role}</span>
              </div>
              <div style={{width:30,height:30,borderRadius:"50%",background:`linear-gradient(135deg,${user.color}44,${user.color}18)`,border:`1.5px solid ${user.color}66`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,color:user.color,fontFamily:"'Orbitron',monospace",fontWeight:700}}>{user.avatar}</div>
              <button onClick={()=>setUser(null)} style={{padding:"3px 8px",background:"rgba(255,0,51,0.07)",border:"1px solid rgba(255,0,51,0.2)",color:"rgba(255,60,60,0.55)",borderRadius:4,cursor:"pointer",fontSize:8,letterSpacing:1,fontFamily:"inherit"}}>OUT</button>
            </div>
          ) : (
            /* Sign in button */
            <button
              onClick={()=>setShowLogin(v=>!v)}
              style={{display:"flex",alignItems:"center",gap:7,padding:"6px 14px",background:showLogin?"rgba(0,212,255,0.12)":"rgba(0,212,255,0.06)",border:"1px solid rgba(0,212,255,0.28)",borderRadius:6,color:"#00d4ff",fontSize:9,letterSpacing:2,fontFamily:"'Orbitron',monospace",fontWeight:700,cursor:"pointer",transition:"all 0.15s",boxShadow:showLogin?"0 0 16px rgba(0,212,255,0.15)":"none"}}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              SIGN IN
            </button>
          )}

          {/* Login dropdown */}
          {showLogin&&!user&&(
            <LoginDropdown onLogin={u=>{setUser(u);setShowLogin(false);}} onClose={()=>setShowLogin(false)}/>
          )}
        </div>
      </div>

      {/* ══ BODY ══ */}
      <div ref={contRef} style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>

        {/* ══ MAP ROW ══ */}
        <div style={{height:`${mapPct}%`,flexShrink:0,position:"relative",overflow:"hidden",background:"#010f20",transition:divDragging?"none":"height 0.2s ease"}}>

          {/* MAP SVG */}
          <div style={{position:"absolute",inset:0,right:panelWidth,transition:"right 0.2s ease"}}>
            <svg ref={svgRef} viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`} preserveAspectRatio="xMidYMid meet"
              style={{width:"100%",height:"100%",display:"block",cursor:panActive.current?"grabbing":"grab"}}
              onMouseDown={e=>{ if(e.target.closest("[data-i]")) return; panActive.current=true; panStart.current={x:e.clientX,y:e.clientY}; panOrigin.current={...vb}; }}>
              <defs>
                <filter id="glo" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                <filter id="gloS" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                <radialGradient id="ocean" cx="50%" cy="44%"><stop offset="0%" stopColor="#011d35"/><stop offset="100%" stopColor="#010c1a"/></radialGradient>
              </defs>
              <rect x={-1000} y={-1000} width={3000} height={2000} fill="url(#ocean)"/>
              <path d={GRAT} fill="none" stroke="rgba(0,150,200,0.09)" strokeWidth={0.5}/>
              <line x1={0} y1={277.8} x2={1000} y2={277.8} stroke="rgba(0,212,255,0.18)" strokeWidth={0.7} strokeDasharray="6,10"/>
              <line x1={500} y1={0} x2={500} y2={500} stroke="rgba(0,212,255,0.09)" strokeWidth={0.5} strokeDasharray="6,10"/>

              {/* Countries */}
              {COUNTRY_PATHS.map(c=>{
                const nid=NATIONS.find(n=>n.id===c.id)?.id||null;
                const level=nid?clamp((heat[nid]||0)/maxHeat,0,1):0;
                const isH=nid&&hovId===nid, isS=nid&&(selNation===nid);
                let fill="#0a1e35",stroke="rgba(0,155,200,0.2)",sw=0.6;
                if(isS){fill="rgba(0,212,255,0.3)";stroke="#00d4ff";sw=1.5;}
                else if(isH){fill="rgba(0,212,255,0.16)";stroke="rgba(0,212,255,0.55)";sw=0.9;}
                else if(level>0.6){fill=`rgba(220,20,50,${0.15+level*0.35})`;stroke=`rgba(255,30,70,${0.3+level*0.4})`;}
                else if(level>0.25){fill=`rgba(200,90,0,${0.1+level*0.25})`;stroke=`rgba(255,130,0,${0.2+level*0.3})`;}
                else if(level>0){fill=`rgba(0,140,200,${0.05+level*0.1})`;}
                return (
                  <path key={c.id+c.cx} d={c.path} fill={fill} stroke={stroke} strokeWidth={sw/vb.scale} strokeLinejoin="round"
                    style={{cursor:nid?"pointer":"default",transition:"fill 0.2s"}} data-i={nid?"1":undefined}
                    onMouseEnter={()=>{if(nid){setHovId(nid);setTooltip({nid,cx:c.cx,cy:c.cy});}}}
                    onMouseLeave={()=>{setHovId(null);setTooltip(null);}}
                    onClick={()=>{if(!nid)return;openDetail(null,nid);}}
                  />
                );
              })}

              {/* Arcs */}
              {attacks.map(atk=>{
                const age=(now-atk.born)/9000; if(age>1) return null;
                const alpha=Math.max(0,1-age);
                const [sx,sy]=atk.srcPt,[tx,ty]=atk.tgtPt;
                const dx=tx-sx,dy2=ty-sy,dist=Math.hypot(dx,dy2); if(dist<2) return null;
                const mx=(sx+tx)/2,my=(sy+ty)/2,bend=Math.max(14,dist*0.28);
                const nx=-dy2/dist,ny=dx/dist;
                const cpx=mx+nx*bend,cpy=my+ny*bend;
                const d=`M${sx.toFixed(1)},${sy.toFixed(1)} Q${cpx.toFixed(1)},${cpy.toFixed(1)} ${tx.toFixed(1)},${ty.toFixed(1)}`;
                const t=clamp((age*1.3)%1,0,1);
                const bx=(1-t)*(1-t)*sx+2*(1-t)*t*cpx+t*t*tx;
                const by=(1-t)*(1-t)*sy+2*(1-t)*t*cpy+t*t*ty;
                const lw=Math.max(0.5,atk.sev*2);
                return (
                  <g key={atk.id} style={{opacity:alpha,cursor:"pointer"}} data-i="1"
                    onClick={()=>openDetail(atk,null)}>
                    <path d={d} fill="none" stroke={atk.color} strokeWidth={(lw+4)/vb.scale} strokeOpacity={0.08} filter="url(#glo)"/>
                    <path d={d} fill="none" stroke={atk.color} strokeWidth={lw/vb.scale} strokeOpacity={0.88} strokeLinecap="round" strokeDasharray={`${dist*0.3/vb.scale} ${dist*2}`}/>
                    <circle cx={bx} cy={by} r={5/vb.scale} fill={atk.color} opacity={0.2} filter="url(#gloS)"/>
                    <circle cx={bx} cy={by} r={2/vb.scale} fill="#fff" opacity={0.95}/>
                    <circle cx={sx} cy={sy} r={(3+age*5)/vb.scale} fill="none" stroke={atk.color} strokeWidth={0.7/vb.scale} opacity={Math.max(0,0.6-age)}/>
                    <circle cx={sx} cy={sy} r={2/vb.scale} fill={atk.color} opacity={0.88}/>
                    <circle cx={tx} cy={ty} r={(5+age*12)/vb.scale} fill="none" stroke={atk.sevCol} strokeWidth={1/vb.scale} opacity={Math.max(0,0.75-age*1.2)}/>
                    <circle cx={tx} cy={ty} r={3/vb.scale} fill={atk.sevCol} opacity={0.95} filter="url(#glo)"/>
                  </g>
                );
              })}

              {/* Nation nodes */}
              {NATIONS.map(n=>{
                const [px,py]=project(n.lat,n.lng);
                const lvl=(heat[n.id]||0)/maxHeat;
                const isH=hovId===n.id,isS=selNation===n.id&&panelOpen;
                const pulse=Math.sin(Date.now()*0.002+n.lat*0.2)*0.5+0.5;
                const nr=(3.5+lvl*4+(isS?2:0))/vb.scale;
                const nc=lvl>0.55?"#ff1a4a":lvl>0.22?"#ff8c00":"#00d4ff";
                return (
                  <g key={"n"+n.id} style={{cursor:"pointer"}} data-i="1"
                    onMouseEnter={()=>{setHovId(n.id);setTooltip({nid:n.id,cx:px,cy:py});}}
                    onMouseLeave={()=>{setHovId(null);setTooltip(null);}}
                    onClick={()=>openDetail(null,n.id)}>
                    <circle cx={px} cy={py} r={(nr+7+pulse*7)/vb.scale} fill="none" stroke={nc} strokeWidth={0.6/vb.scale} opacity={0.13+pulse*0.14}/>
                    <circle cx={px} cy={py} r={(nr+2)/vb.scale} fill="none" stroke={nc} strokeWidth={0.8/vb.scale} opacity={0.3}/>
                    <circle cx={px} cy={py} r={nr} fill={nc} opacity={0.9} filter="url(#glo)"/>
                    <circle cx={px} cy={py} r={nr*0.38} fill="#fff" opacity={0.7}/>
                    {(isH||isS)&&<text x={px} y={py-nr-6/vb.scale} textAnchor="middle" fill="#00d4ff" fontSize={8/vb.scale} fontFamily="Share Tech Mono" opacity={0.9}>{n.id}</text>}
                  </g>
                );
              })}

              {/* SVG tooltip */}
              {tooltip&&(()=>{
                const n=NATIONS.find(x=>x.id===tooltip.nid); if(!n) return null;
                const [cx,cy]=[tooltip.cx,tooltip.cy];
                const bw=148/vb.scale,bh=62/vb.scale;
                const tx=clamp(cx+7/vb.scale,vbX+2,vbX+vbW-bw-2);
                const ty=clamp(cy-bh/2,vbY+2,vbY+vbH-bh-2);
                const fs=7/vb.scale;
                return (
                  <g pointerEvents="none">
                    <rect x={tx} y={ty} width={bw} height={bh} rx={3/vb.scale} fill="rgba(1,10,25,0.96)" stroke="rgba(0,212,255,0.4)" strokeWidth={0.7/vb.scale}/>
                    <text x={tx+7/vb.scale} y={ty+13/vb.scale} fill="#00d4ff" fontSize={fs*1.1} fontFamily="Share Tech Mono" fontWeight="bold">{n.flag} {n.name}</text>
                    <text x={tx+7/vb.scale} y={ty+24/vb.scale} fill="rgba(0,212,255,0.38)" fontSize={fs*0.85} fontFamily="Share Tech Mono">{n.region}</text>
                    <text x={tx+7/vb.scale} y={ty+37/vb.scale} fill="rgba(0,212,255,0.35)" fontSize={fs} fontFamily="Share Tech Mono">Targeted:</text>
                    <text x={tx+bw-8/vb.scale} y={ty+37/vb.scale} fill="#ff1a4a" fontSize={fs} fontFamily="Share Tech Mono" textAnchor="end" fontWeight="bold">{~~(heat[n.id]||0)}</text>
                    <text x={tx+7/vb.scale} y={ty+50/vb.scale} fill="rgba(0,212,255,0.35)" fontSize={fs} fontFamily="Share Tech Mono">Click to inspect →</text>
                  </g>
                );
              })()}
            </svg>

            {/* Zoom controls */}
            <div style={{position:"absolute",top:"50%",right:12,transform:"translateY(-50%)",display:"flex",flexDirection:"column",gap:3}}>
              {[{l:"+",f:()=>setVb(v=>({...v,scale:clamp(v.scale*1.5,1,8)}))},{l:"−",f:()=>setVb(v=>({...v,scale:clamp(v.scale/1.5,1,8)}))},{l:"⌂",f:()=>setVb({x:0,y:0,scale:1})}].map(b=>(
                <button key={b.l} onClick={b.f} style={{width:28,height:28,background:"rgba(1,8,20,0.92)",border:"1px solid rgba(0,212,255,0.22)",color:"#00d4ff",borderRadius:4,cursor:"pointer",fontSize:b.l==="⌂"?12:16,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"inherit"}}>{b.l}</button>
              ))}
            </div>

            {/* Legend */}
            <div style={{position:"absolute",bottom:10,left:12,background:"rgba(1,8,20,0.88)",border:"1px solid rgba(0,212,255,0.12)",borderRadius:5,padding:"6px 12px",display:"flex",gap:12,alignItems:"center"}}>
              {[{l:"CRITICAL",c:"#ff0033"},{l:"HIGH",c:"#ff4400"},{l:"MEDIUM",c:"#ff8c00"},{l:"LOW",c:"#ffd700"}].map(s=>(
                <div key={s.l} style={{display:"flex",alignItems:"center",gap:5}}>
                  <div style={{width:6,height:6,borderRadius:"50%",background:s.c,boxShadow:`0 0 5px ${s.c}`}}/>
                  <span style={{fontSize:8,color:"rgba(0,212,255,0.4)",letterSpacing:1}}>{s.l}</span>
                </div>
              ))}
            </div>

            {/* Click hint */}
            <div style={{position:"absolute",bottom:10,left:"50%",transform:"translateX(-50%)",background:"rgba(1,8,20,0.8)",border:"1px solid rgba(0,212,255,0.1)",borderRadius:20,padding:"4px 14px",fontSize:8,color:"rgba(0,212,255,0.35)",letterSpacing:1,pointerEvents:"none",whiteSpace:"nowrap"}}>
              Click any arc or country to inspect · scroll to zoom · drag to pan
            </div>

            {/* Info: scale */}
            <div style={{position:"absolute",bottom:10,right:46,background:"rgba(1,8,20,0.75)",border:"1px solid rgba(0,212,255,0.07)",borderRadius:3,padding:"2px 7px",fontSize:7,color:"rgba(0,212,255,0.28)",letterSpacing:1}}>
              ×{vb.scale.toFixed(1)} · {Math.round(mapPct)}%
            </div>

            {/* Corner brackets */}
            {[["top","left"],["top","right"],["bottom","left"],["bottom","right"]].map(([v,h])=>(
              <div key={v+h} style={{position:"absolute",[v]:8,[h]:8,width:14,height:14,borderTop:v==="top"?"1.5px solid rgba(0,212,255,0.28)":"none",borderBottom:v==="bottom"?"1.5px solid rgba(0,212,255,0.28)":"none",borderLeft:h==="left"?"1.5px solid rgba(0,212,255,0.28)":"none",borderRight:h==="right"?"1.5px solid rgba(0,212,255,0.28)":"none",pointerEvents:"none"}}/>
            ))}
            <div style={{position:"absolute",inset:0,pointerEvents:"none",backgroundImage:"repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.03) 2px,rgba(0,0,0,0.03) 4px)"}}/>
          </div>

          {/* DETAIL PANEL — slides in from right of map */}
          {panelOpen&&(
            <div style={{position:"absolute",top:0,bottom:0,right:0,width:panelWidth,transition:"width 0.2s ease",overflow:"hidden"}}>
              <DetailPanel
                selected={selected} selNation={selNation}
                log={log} stats={stats} heat={heat} maxHeat={maxHeat}
                user={user} onClose={closeDetail}
                onLogin={()=>setShowLogin(true)}
                onSelNation={setSelNation}
              />
            </div>
          )}
        </div>

        {/* ══ RESIZE DIVIDER ══ */}
        <div onMouseDown={e=>{e.preventDefault();divDrag.current=true;divStartY.current=e.clientY;divStartPct.current=mapPct;setDivDragging(true);setActivePreset(null);document.body.style.cursor="row-resize";document.body.style.userSelect="none";}}
          style={{height:9,flexShrink:0,cursor:"row-resize",display:"flex",alignItems:"center",justifyContent:"center",background:divDragging?"rgba(0,212,255,0.12)":"rgba(0,212,255,0.03)",borderTop:"1px solid rgba(0,212,255,0.2)",borderBottom:"1px solid rgba(0,212,255,0.2)",position:"relative",zIndex:100,userSelect:"none"}}>
          <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:1.5,pointerEvents:"none"}}>
            <div style={{width:34,height:1.5,borderRadius:1,background:divDragging?"#00d4ff":"rgba(0,212,255,0.38)",boxShadow:divDragging?"0 0 8px rgba(0,212,255,0.7)":"none",transition:"all 0.15s"}}/>
            <div style={{width:22,height:1.5,borderRadius:1,background:divDragging?"#00d4ff":"rgba(0,212,255,0.2)",transition:"all 0.15s"}}/>
          </div>
          {divDragging
            ?<div style={{position:"absolute",background:"rgba(0,212,255,0.1)",border:"1px solid rgba(0,212,255,0.5)",borderRadius:4,padding:"2px 10px",fontSize:9,color:"#00d4ff",letterSpacing:2,fontFamily:"'Orbitron',monospace",boxShadow:"0 0 12px rgba(0,212,255,0.3)",pointerEvents:"none"}}>MAP {Math.round(mapPct)}% ↕ PANEL {Math.round(100-mapPct)}%</div>
            :<div style={{position:"absolute",fontSize:7,letterSpacing:2,color:"rgba(0,212,255,0.25)",pointerEvents:"none"}}>↕ DRAG TO RESIZE</div>
          }
        </div>

        {/* ══ BOTTOM PANEL ══ */}
        {mapPct<96&&(
          <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",background:"rgba(1,8,20,0.99)"}}>
            {/* Tabs */}
            <div style={{height:34,flexShrink:0,display:"flex",alignItems:"stretch",borderBottom:"1px solid rgba(0,212,255,0.1)",background:"rgba(0,0,0,0.2)"}}>
              {[{id:"feed",label:"⚡ LIVE FEED"},{id:"nations",label:"🌐 NATIONS"},{id:"vectors",label:"📊 VECTORS"}].map(tab=>(
                <button key={tab.id} onClick={()=>setActiveTab(tab.id)} style={{flex:1,background:activeTab===tab.id?"rgba(0,212,255,0.07)":"transparent",border:"none",borderBottom:activeTab===tab.id?"2px solid #00d4ff":"2px solid transparent",color:activeTab===tab.id?"#00d4ff":"rgba(0,212,255,0.28)",cursor:"pointer",fontSize:8,letterSpacing:2,fontFamily:"inherit",transition:"all 0.12s"}}>{tab.label}</button>
              ))}
              {activeTab==="feed"&&(
                <div style={{display:"flex",alignItems:"center",gap:3,padding:"0 10px",borderLeft:"1px solid rgba(0,212,255,0.08)",overflowX:"auto"}}>
                  {atkTypes.slice(0,8).map(t=>{const a=ATK_TYPES.find(x=>x.type===t); return <button key={t} onClick={()=>setFilterT(t)} style={{padding:"2px 7px",background:filterT===t?"rgba(0,212,255,0.1)":"transparent",border:`1px solid ${filterT===t?"rgba(0,212,255,0.4)":"rgba(0,212,255,0.09)"}`,color:filterT===t?"#00d4ff":"rgba(0,212,255,0.27)",borderRadius:3,cursor:"pointer",fontSize:8,letterSpacing:1,fontFamily:"inherit",whiteSpace:"nowrap"}}>{t==="ALL"?"ALL":`${a?.icon} ${t}`}</button>;})}
                </div>
              )}
            </div>

            <div style={{flex:1,overflow:"hidden",display:"flex"}}>

              {/* LIVE FEED */}
              {activeTab==="feed"&&(
                <div style={{flex:1,display:"flex",overflow:"hidden"}}>
                  {filtLog[0]&&(
                    <div style={{width:230,flexShrink:0,borderRight:"1px solid rgba(0,212,255,0.08)",padding:"10px 14px",display:"flex",flexDirection:"column",justifyContent:"space-between",background:"rgba(0,212,255,0.012)"}}>
                      <div>
                        <div style={{fontSize:7,letterSpacing:3,color:"rgba(0,212,255,0.28)",marginBottom:6,fontFamily:"'Orbitron',monospace"}}>LATEST INCIDENT</div>
                        <div style={{fontSize:20,marginBottom:3}}>{filtLog[0].icon}</div>
                        <div style={{fontFamily:"'Orbitron',monospace",fontSize:11,fontWeight:700,color:filtLog[0].color,marginBottom:4}}>{filtLog[0].type}</div>
                        <span style={{fontSize:8,color:filtLog[0].sevCol,marginBottom:6,padding:"2px 7px",background:filtLog[0].sevBg,borderRadius:3,display:"inline-block",letterSpacing:2}}>{filtLog[0].sevLbl}</span>
                        <div style={{marginTop:6,fontSize:10,color:"rgba(0,212,255,0.62)",marginBottom:2}}>{filtLog[0].src.flag} {filtLog[0].src.name}</div>
                        <div style={{fontSize:9,color:"rgba(0,212,255,0.35)"}}>→ {filtLog[0].tgt.flag} {filtLog[0].tgt.name}</div>
                        {user&&filtLog[0].campaign&&<div style={{marginTop:6,fontSize:8,color:"#9b59b6"}}>⚑ {filtLog[0].campaign}</div>}
                        {!user&&filtLog[0].campaign&&<div style={{marginTop:6,fontSize:8,color:"rgba(255,140,0,0.45)"}}>🔒 Campaign hidden — sign in</div>}
                      </div>
                      <button onClick={()=>openDetail(filtLog[0],null)} style={{marginTop:8,padding:"6px",background:"rgba(0,212,255,0.06)",border:"1px solid rgba(0,212,255,0.2)",borderRadius:4,color:"#00d4ff",fontSize:8,letterSpacing:2,cursor:"pointer",fontFamily:"'Orbitron',monospace"}}>INSPECT →</button>
                    </div>
                  )}
                  <div style={{flex:1,overflowY:"auto"}}>
                    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(185px,1fr))"}}>
                      {filtLog.slice(1).map(atk=>(
                        <div key={atk.id} onClick={()=>openDetail(atk,null)}
                          style={{padding:"8px 10px",borderBottom:"1px solid rgba(0,212,255,0.05)",borderRight:"1px solid rgba(0,212,255,0.04)",cursor:"pointer",borderLeft:`3px solid ${atk.color}`}}
                          onMouseEnter={e=>e.currentTarget.style.background="rgba(0,212,255,0.04)"}
                          onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:2}}>
                            <span style={{fontSize:10,color:atk.color,fontWeight:700}}>{atk.icon} {atk.type}</span>
                            <span style={{fontSize:7,padding:"1px 4px",background:atk.sevBg,color:atk.sevCol,borderRadius:2}}>{atk.sevLbl}</span>
                          </div>
                          <div style={{fontSize:8,color:"rgba(0,212,255,0.45)",marginBottom:1}}>{atk.src.flag}{atk.src.id} → {atk.tgt.flag}{atk.tgt.id}</div>
                          <div style={{display:"flex",justifyContent:"space-between",fontSize:7,color:"rgba(0,212,255,0.2)"}}>
                            <span>{new Date(atk.ts).toLocaleTimeString()}</span>
                            {atk.campaign&&<span style={{color:user?"#9b59b6":"rgba(255,140,0,0.3)"}}>⚑</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* NATIONS */}
              {activeTab==="nations"&&(
                <div style={{flex:1,display:"flex",overflow:"hidden"}}>
                  {[{title:"TOP TARGETED",data:stats.byTgt,color:"#ff1a4a"},{title:"TOP SOURCES",data:stats.bySrc,color:"#ff8c00"}].map(panel=>(
                    <div key={panel.title} style={{flex:1,borderRight:"1px solid rgba(0,212,255,0.08)",padding:"12px 14px",overflowY:"auto"}}>
                      <div style={{fontSize:7,letterSpacing:3,color:"rgba(0,212,255,0.3)",marginBottom:8,fontFamily:"'Orbitron',monospace"}}>{panel.title}</div>
                      {Object.entries(panel.data||{}).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([id,cnt],i)=>{
                        const n=NATIONS.find(x=>x.id===id); if(!n) return null;
                        const pct=stats.total?cnt/stats.total*100:0;
                        return (
                          <div key={id} style={{display:"flex",alignItems:"center",gap:6,marginBottom:6,cursor:"pointer"}} onClick={()=>openDetail(null,id)}>
                            <span style={{fontSize:8,color:"rgba(0,212,255,0.25)",width:12}}>{i+1}</span>
                            <span style={{fontSize:13}}>{n.flag}</span>
                            <div style={{flex:1}}>
                              <div style={{display:"flex",justifyContent:"space-between",marginBottom:2}}><span style={{fontSize:9,color:"rgba(0,212,255,0.6)"}}>{n.name}</span><span style={{fontSize:9,color:panel.color,fontWeight:700}}>{cnt}</span></div>
                              <div style={{height:3,background:"rgba(0,212,255,0.05)",borderRadius:1.5}}><div style={{height:"100%",width:`${pct}%`,background:panel.color,borderRadius:1.5}}/></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}

              {/* VECTORS */}
              {activeTab==="vectors"&&(
                <div style={{flex:1,display:"flex",overflow:"hidden"}}>
                  <div style={{flex:1,borderRight:"1px solid rgba(0,212,255,0.08)",padding:"12px 14px",overflowY:"auto"}}>
                    <div style={{fontSize:7,letterSpacing:3,color:"rgba(0,212,255,0.3)",marginBottom:10,fontFamily:"'Orbitron',monospace"}}>ATTACK VECTORS</div>
                    {Object.entries(stats.byType).sort((a,b)=>b[1]-a[1]).map(([type,cnt])=>{
                      const a=ATK_TYPES.find(x=>x.type===type); const pct=stats.total?cnt/stats.total*100:0;
                      return (
                        <div key={type} style={{marginBottom:8}}>
                          <div style={{display:"flex",justifyContent:"space-between",marginBottom:2}}><span style={{fontSize:10,color:"rgba(0,212,255,0.65)"}}>{a?.icon} {type}</span><span style={{fontSize:10,color:a?.color||"#00d4ff",fontWeight:700}}>{cnt} <span style={{fontSize:8,color:"rgba(0,212,255,0.25)"}}>({pct.toFixed(1)}%)</span></span></div>
                          <div style={{height:4,background:"rgba(0,212,255,0.05)",borderRadius:2}}><div style={{height:"100%",width:`${pct}%`,background:a?.color||"#00d4ff",borderRadius:2,transition:"width 0.5s"}}/></div>
                        </div>
                      );
                    })}
                  </div>
                  <div style={{flex:1,padding:"12px 14px",overflowY:"auto"}}>
                    <div style={{fontSize:7,letterSpacing:3,color:"rgba(0,212,255,0.3)",marginBottom:10,fontFamily:"'Orbitron',monospace"}}>SEVERITY BREAKDOWN</div>
                    {[{l:"CRITICAL",c:"#ff0033",f:a=>a.sev>=0.9},{l:"HIGH",c:"#ff4400",f:a=>a.sev>=0.75&&a.sev<0.9},{l:"MEDIUM",c:"#ff8c00",f:a=>a.sev>=0.5&&a.sev<0.75},{l:"LOW",c:"#ffd700",f:a=>a.sev<0.5}].map(s=>{
                      const cnt=log.filter(s.f).length,pct=log.length?cnt/log.length*100:0;
                      return (
                        <div key={s.l} style={{marginBottom:10}}>
                          <div style={{display:"flex",justifyContent:"space-between",marginBottom:2}}>
                            <div style={{display:"flex",alignItems:"center",gap:6}}><div style={{width:7,height:7,borderRadius:"50%",background:s.c,boxShadow:`0 0 5px ${s.c}`}}/><span style={{fontSize:10,color:"rgba(0,212,255,0.55)"}}>{s.l}</span></div>
                            <span style={{fontSize:13,fontWeight:700,color:s.c,fontFamily:"'Orbitron',monospace"}}>{cnt}</span>
                          </div>
                          <div style={{height:5,background:"rgba(0,212,255,0.05)",borderRadius:2.5}}><div style={{height:"100%",width:`${pct}%`,background:s.c,borderRadius:2.5}}/></div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes blink{0%,100%{opacity:1}50%{opacity:0.15}}
        @keyframes dropIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}
        @keyframes slideIn{from{transform:translateX(20px);opacity:0}to{transform:translateX(0);opacity:1}}
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:3px;height:3px;}
        ::-webkit-scrollbar-track{background:transparent;}
        ::-webkit-scrollbar-thumb{background:rgba(0,212,255,0.14);border-radius:2px;}
        button:focus{outline:none;}
        svg{touch-action:none;}
        input::placeholder{color:rgba(0,212,255,0.22);}
      `}</style>
    </div>
  );
}
