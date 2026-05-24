(function(){"use strict";const W=new Set(["example.com","example.org","example.net","example.edu","test.com","test.de","test.org","test.net"]);function Le(t){const e=t.indexOf("@");if(e===-1)return!1;const n=t.slice(0,e).toLowerCase(),a=t.slice(e+1).toLowerCase();if(n==="test"||W.has(a))return!1;for(const o of W)if(a.endsWith(`.${o}`))return!1;return!0}const Re={id:"email-address",category:"email",name:"Email Address",pattern:/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,severity:40,validate:Le},Pe={id:"phone-number",category:"phone",name:"Phone Number",pattern:/(?:\+?\d{1,3}[\s.-]?)?\(?\d{2,4}\)?[\s.-]?\d{3,4}[\s.-]?\d{3,4}/g,severity:30},Be={id:"iban",category:"iban",name:"IBAN",pattern:/\b[A-Z]{2}\d{2}[\s]?[\dA-Z]{4}[\s]?(?:[\dA-Z]{4}[\s]?){1,7}[\dA-Z]{1,4}\b/g,severity:70},Me=new Set(["AD","AE","AF","AG","AI","AL","AM","AO","AQ","AR","AS","AT","AU","AW","AX","AZ","BA","BB","BD","BE","BF","BG","BH","BI","BJ","BL","BM","BN","BO","BQ","BR","BS","BT","BV","BW","BY","BZ","CA","CC","CD","CF","CG","CH","CI","CK","CL","CM","CN","CO","CR","CU","CV","CW","CX","CY","CZ","DE","DJ","DK","DM","DO","DZ","EC","EE","EG","EH","ER","ES","ET","FI","FJ","FK","FM","FO","FR","GA","GB","GD","GE","GF","GG","GH","GI","GL","GM","GN","GP","GQ","GR","GS","GT","GU","GW","GY","HK","HM","HN","HR","HT","HU","ID","IE","IL","IM","IN","IO","IQ","IR","IS","IT","JE","JM","JO","JP","KE","KG","KH","KI","KM","KN","KP","KR","KW","KY","KZ","LA","LB","LC","LI","LK","LR","LS","LT","LU","LV","LY","MA","MC","MD","ME","MF","MG","MH","MK","ML","MM","MN","MO","MP","MQ","MR","MS","MT","MU","MV","MW","MX","MY","MZ","NA","NC","NE","NF","NG","NI","NL","NO","NP","NR","NU","NZ","OM","PA","PE","PF","PG","PH","PK","PL","PM","PN","PR","PS","PT","PW","PY","QA","RE","RO","RS","RU","RW","SA","SB","SC","SD","SE","SG","SH","SI","SJ","SK","SL","SM","SN","SO","SR","SS","ST","SV","SX","SY","SZ","TC","TD","TF","TG","TH","TJ","TK","TL","TM","TN","TO","TR","TT","TV","TW","TZ","UA","UG","UM","US","UY","UZ","VA","VC","VE","VG","VI","VN","VU","WF","WS","YE","YT","ZA","ZM","ZW"]);function $e(t){return Me.has(t.slice(4,6))}const Ne={id:"swift-bic",category:"swift_bic",name:"SWIFT/BIC Code",pattern:/\b[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}(?:[A-Z0-9]{3})?\b/g,severity:70,validate:$e};function Oe(t){const e=t.replace(/\D/g,"");if(e.length<13||e.length>19)return!1;let n=0,a=!1;for(let o=e.length-1;o>=0;o--){let s=parseInt(e[o],10);a&&(s*=2,s>9&&(s-=9)),n+=s,a=!a}return n%10===0}const De=new Set(["4111111111111111","4242424242424242","4000056655665556","4000000000000002","5555555555554444","5200828282828210","5105105105105100","2223003122003222","378282246310005","371449635398431","6011111111111117","6011000990139424","3530111333300000","3566002020360505","6304000000000000"]);function qe(t){const e=t.replace(/\D/g,"");return De.has(e)?!1:Oe(t)}const He={id:"credit-card",category:"credit_card",name:"Credit Card Number",pattern:/\b(?:\d{4}[\s-]?){3}\d{1,4}\b/g,severity:80,validate:qe},ze=[{id:"secret-api-key-generic",category:"secret",name:"Generic API Key",pattern:/(?:api[_-]?key|apikey|api[_-]?secret|api[_-]?token)\s*[:=]\s*["']?([a-zA-Z0-9_\-]{16,})["']?/gi,severity:90},{id:"secret-aws-key",category:"secret",name:"AWS Access Key",pattern:/\b(?:AKIA|ABIA|ACCA|ASIA)[0-9A-Z]{16}\b/g,severity:95},{id:"secret-bearer-token",category:"secret",name:"Bearer Token",pattern:/Bearer\s+[a-zA-Z0-9_\-.]{20,}/g,severity:85},{id:"secret-private-key",category:"secret",name:"Private Key",pattern:/-----BEGIN\s(?:RSA\s)?PRIVATE\sKEY-----/g,severity:95},{id:"secret-password",category:"secret",name:"Password Assignment",pattern:/(?:password|passwd|pwd)\s*[:=]\s*["']?([^\s"']{8,})["']?/gi,severity:80},{id:"secret-jwt",category:"secret",name:"JWT Token",pattern:/\beyJhbGci[A-Za-z0-9_-]*\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g,severity:85}],je={id:"postal-address",category:"address",name:"Postal Address",pattern:/\b\d{1,5}\s+[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s.'-]{2,40},?\s*\d{4,5}\s+[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s-]{2,30}\b/g,severity:50},Ge={id:"postal-address-de",category:"address",name:"German Postal Address",pattern:/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s.'-]{2,40}\s+\d{1,5}[a-zA-Z]?,?\s*\d{5}\s+[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s-]{2,30}/g,severity:50},Fe=[{id:"hr-salary",category:"hr_data",name:"Salary Information",pattern:/(?:salary|gehalt|compensation|vergütung|lohn)\s*[:=]?\s*[\d.,]+\s*(?:€|EUR|USD|\$|k)?/gi,severity:60},{id:"hr-ssn",category:"hr_data",name:"Social Security / Tax ID",pattern:/(?:sozialversicherungsnummer|steuer-?id|tax\s*id|ssn|sv-?nummer)\s*[:=]?\s*[\d\s/-]{6,}/gi,severity:75},{id:"hr-ssn-bare",category:"hr_data",name:"Social Security Number (Format)",pattern:/\b\d{3}[-\s/]?\d{2}[-\s/]?\d{4}\b/g,severity:80},{id:"hr-ssn-natural",category:"hr_data",name:"Social Security (Natural Language)",pattern:/(?:my\s+)?(?:ssn|social\s+security\s+(?:number|nr)|sosialversicherungsnummer|steuer-?id|tax\s+id)\s+(?:is|:)?\s*\d{3}[-\s/]?\d{2}[-\s/]?\d{4}/gi,severity:85},{id:"hr-driver-license",category:"hr_data",name:"Driver's License Number",pattern:/(?:driver[\'s]*\s+lic(?:ense|\.)?|dl\s*#?|driver\s*id|fahrererlaubnis|führerschein)\s*[:=]?\s*[A-Z]\d{6,8}|\b[A-Z]{1,2}\d{5,8}\b/gi,severity:70},{id:"hr-dob",category:"hr_data",name:"Date of Birth",pattern:/(?:dob|date\s+of\s+birth|geburtsdatum|born|geb\.?)\s*[:=]?\s*\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\b(?:0?[1-9]|[12]\d|3[01])[/-](?:0?[1-9]|1[0-2])[/-](?:19\d{2}|20\d{2})\b/gi,severity:65}],Ke={id:"employee-id",category:"employee_id",name:"Employee Identifier",pattern:/(?:employee[_\s-]?id|mitarbeiter[_\s-]?nr|personal[_\s-]?nummer)\s*[:=]?\s*[A-Z0-9-]{3,}/gi,severity:40},We={id:"customer-id",category:"customer_id",name:"Customer / Order ID",pattern:/(?:customer[_\s-]?id|kunden[_\s-]?nr|order[_\s-]?id|bestell[_\s-]?nr|ticket[_\s-]?id)\s*[:=]?\s*[A-Z0-9-]{3,}/gi,severity:35},Ue=[{id:"ctx-password-de",category:"secret",name:"Passwort (natürliche Sprache, DE)",pattern:new RegExp(`(?<=(?:mein\\s+passwort|das\\s+passwort|passwort\\s+lautet?|passwort\\s+ist)\\s+)["']?\\S{6,}["']?`,"gi"),severity:80},{id:"ctx-password-en",category:"secret",name:"Password (natural language, EN)",pattern:new RegExp(`(?<=(?:my\\s+password|the\\s+password|password\\s+is|login\\s+password\\s+is)\\s+)["']?\\S{6,}["']?`,"gi"),severity:80},{id:"ctx-api-key-de",category:"secret",name:"API-Schlüssel (natürliche Sprache, DE)",pattern:new RegExp(`(?<=(?:(?:mein|der|unser)\\s+)?api[_\\s-]?(?:key|schlüssel|token)\\s+(?:ist|lautet?|:)\\s*)["']?[a-zA-Z0-9_\\-\\.]{8,}["']?`,"gi"),severity:85},{id:"ctx-api-key-en",category:"secret",name:"API Key (natural language, EN)",pattern:new RegExp(`(?<=(?:my|the|our)\\s+api[_\\s-]?(?:key|token)\\s+(?:is|:)\\s*)["']?[a-zA-Z0-9_\\-\\.]{8,}["']?`,"gi"),severity:85},{id:"ctx-token-natural",category:"secret",name:"Token (natürliche Sprache)",pattern:new RegExp(`(?<=(?:(?:mein|der|the|my)\\s+)?(?:access[_\\s-]?token|auth[_\\s-]?token|bearer[_\\s-]?token)\\s+(?:ist|lautet?|is|:)\\s*)["']?[a-zA-Z0-9_\\-\\.]{12,}["']?`,"gi"),severity:85},{id:"ctx-connection-string",category:"secret",name:"Connection String with Credentials",pattern:/(?:postgresql|mysql|mongodb(?:\+srv)?|redis|mssql|jdbc:[a-z]+):\/\/[^:@\s]+:[^@\s]{4,}@[^\s"']+/gi,severity:90},{id:"ctx-env-secret",category:"secret",name:"Environment Variable Secret",pattern:/\b(?:SECRET|PRIVATE_KEY|ACCESS_KEY|AUTH_TOKEN|API_TOKEN|DATABASE_(?:PASSWORD|PASS)|DB_PASS(?:WORD)?|ENCRYPTION_KEY|SIGNING_KEY|JWT_SECRET|SESSION_SECRET|OAUTH_SECRET|WEBHOOK_SECRET|STRIPE_(?:SECRET|KEY)|SENDGRID_KEY|TWILIO_(?:TOKEN|SID))\s*=\s*["']?[^\s"']{4,}["']?/g,severity:90}],O=[Re,Pe,Be,Ne,He,...ze,...Ue,je,Ge,...Fe,Ke,We];function Ze(t){const e=t.filter(r=>r.start!==void 0&&r.end!==void 0),n=t.filter(r=>r.start===void 0||r.end===void 0);if(e.length<=1)return t;const a=r=>{const i=O.find(c=>c.id===r.ruleId);return((i==null?void 0:i.severity)??30)*(r.confidence??.8)},o=[...e].sort((r,i)=>{const c=a(i)-a(r);return c!==0?c:i.end-i.start-(r.end-r.start)}),s=[];for(const r of o)s.some(c=>r.start<c.end&&r.end>c.start)||s.push(r);return[...s,...n]}const Ye=.3,Ve=[/\b(?:z\.?\s?[Bb]\.?|zum\s+Beispiel|Beispiel|Beispieldaten|Muster(?:daten)?|Platzhalter|fiktiv|gefälscht|Testdaten?|Testwert)\b/i,/\b(?:e\.?\s?g\.?|for\s+example|example|sample|dummy|placeholder|fictional|fake|mock|test\s*data|test\s*value)\b/i,/\b(?:lorem|ipsum|foo|bar|baz|qux|quux|placeholder|noreply)\b/i],U=150;function Je(t,e,n){const a=Math.max(0,e-U),o=Math.min(t.length,n+U),s=t.slice(a,o);return Ve.some(r=>(r.lastIndex=0,r.test(s)))}function Xe(t,e=[],n=[]){const a=[];for(const l of O){const d=Qe(t,l);a.push(...d)}for(const l of e)try{const d=new RegExp(l.pattern,"gi");let p;for(;(p=d.exec(t))!==null;)a.push({category:l.category,ruleId:`custom-${l.id}`,matchedText:p[0],start:p.index,end:p.index+p[0].length,confidence:.8})}catch{}if(n.length>0){const l=t.toLowerCase();for(const d of n){const p=d.toLowerCase();let y=l.indexOf(p);for(;y!==-1;)a.push({category:"custom_keyword",ruleId:`keyword-${d}`,matchedText:t.slice(y,y+d.length),start:y,end:y+d.length,confidence:1}),y=l.indexOf(p,y+1)}}const o=Ze(et(a)),s=[...new Set(o.map(l=>l.category))],r=tt(o),i=r>=70?"block":r>=30?"warn":"allow",c=s.map(l=>`Detected ${l} (${o.filter(d=>d.category===l).length} match${o.filter(d=>d.category===l).length>1?"es":""})`);return{categories:s,matches:o,severityScore:r,recommendation:i,reasons:c}}function Qe(t,e){const n=[],a=new RegExp(e.pattern.source,e.pattern.flags);let o;for(;(o=a.exec(t))!==null;){const s=o[0],r=o.index,i=r+s.length;if(e.validate&&!e.validate(s))continue;const c=e.validate?.95:.8,l=Je(t,r,i)?c*Ye:c;n.push({category:e.category,ruleId:e.id,matchedText:s,start:r,end:i,confidence:l})}return n}function et(t){const e=new Set;return t.filter(n=>{const a=`${n.category}:${n.start}:${n.end}`;return e.has(a)?!1:(e.add(a),!0)})}function tt(t){if(t.length===0)return 0;const e=t.map(o=>{const s=O.find(c=>c.id===o.ruleId),r=(s==null?void 0:s.severity)??30,i=o.confidence??.8;return r*i}),n=Math.max(...e),a=Math.min((t.length-1)*5,20);return Math.min(Math.round(n+a),100)}const nt={email:"[E-MAIL]",phone:"[TELEFON]",iban:"[IBAN]",swift_bic:"[SWIFT/BIC]",credit_card:"[KREDITKARTE]",address:"[ADRESSE]",customer_id:"[KUNDEN-ID]",employee_id:"[MITARBEITER-ID]",secret:"[GEHEIMNIS]",hr_data:"[HR-DATEN]",custom_keyword:"[GESPERRT]"};function at(t,e){const n=e.filter(i=>i.start!==void 0&&i.end!==void 0);if(n.length===0)return t;const a={secret:10,credit_card:9,iban:8,swift_bic:8,hr_data:7,email:6,phone:5,address:4,employee_id:3,customer_id:2,custom_keyword:1},o=[...n].sort((i,c)=>{const l=c.end-c.start-(i.end-i.start);return l!==0?l:(a[c.category]??0)-(a[i.category]??0)}),s=[];for(const i of o)s.some(l=>i.start<l.end&&i.end>l.start)||s.push(i);s.sort((i,c)=>c.start-i.start);let r=t;for(const i of s){const c=nt[i.category]??"[GESPERRT]";r=r.slice(0,i.start)+c+r.slice(i.end)}return r}function ot(t,e,n){if(t.matches.length===0)return{finalAction:"allow",matchedPolicyIds:[],reasons:["No sensitive data detected"]};const a=e.filter(d=>d.enabled),o=[];for(const d of a)rt(d,t,n)&&o.push(d);if(o.length===0)return{finalAction:t.recommendation,matchedPolicyIds:[],reasons:t.reasons};const s=st(o),r=o.map(d=>d.id),i=o.find(d=>d.action===s),c=i==null?void 0:i.userMessage,l=o.map(d=>`Policy "${d.name}": ${d.action}`);return{finalAction:s,matchedPolicyIds:r,userMessage:c,reasons:l}}function rt(t,e,n){if(t.tools&&t.tools.length>0&&!t.tools.includes(n)||t.categories&&t.categories.length>0&&!e.categories.some(o=>t.categories.includes(o))||t.minSeverityScore!==void 0&&t.minSeverityScore!==null&&e.severityScore<t.minSeverityScore)return!1;if(t.customRuleIds&&t.customRuleIds.length>0){const a=e.matches.map(s=>s.ruleId);if(!t.customRuleIds.some(s=>a.includes(s)))return!1}return!0}function st(t){const e=t.map(n=>n.action);return e.includes("block")?"block":e.includes("warn")?"warn":"allow"}const Z={secret:95,credit_card:90,iban:85,swift_bic:80,hr_data:75,address:55,email:50,phone:45,employee_id:40,customer_id:35,custom_keyword:60},it={chatgpt:1,claude:1,gemini:1.05,perplexity:1.1},ct=[["credit_card","email",20],["iban","email",15],["secret","email",10],["hr_data","employee_id",10],["iban","swift_bic",5],["credit_card","address",10]];function lt(t,e){const n=[];let a=0;const o=t.categories.map(p=>Z[p]??30),s=o.length>0?Math.max(...o):0;if(s>0){const p=t.categories.find(y=>(Z[y]??30)===s);n.push({signal:"category_criticality",weight:s,description:`Highest-risk data type: ${p??"unknown"} (${s} pts)`}),a+=s}const r=t.matches.length;if(r>1){const p=Math.min((r-1)*5,25);n.push({signal:"volume",weight:p,description:`${r} sensitive items detected (+${p} pts)`}),a+=p}const i=new Set(t.categories);for(const[p,y,_]of ct)i.has(p)&&i.has(y)&&(n.push({signal:"category_correlation",weight:_,description:`Combination of ${p} + ${y} increases exfiltration risk (+${_} pts)`}),a+=_);const c=it[e]??1;if(c!==1){const p=Math.round(a*(c-1));p>0&&(n.push({signal:"destination_risk",weight:p,description:`Destination "${e}" has an elevated organisational risk weight (+${p} pts)`}),a=Math.round(a*c))}const l=Math.min(Math.round(a),100),d=dt(l);return{score:l,level:d,signals:n,recommendation:ut(d)}}function dt(t){return t>=80?"critical":t>=60?"high":t>=35?"medium":"low"}function ut(t){return t==="critical"||t==="high"?"block":t==="medium"?"warn":"allow"}function mt(t){return{...t,id:`replay-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,timestamp:new Date().toISOString()}}const pt={secret:"Credential / API Key Exposure",credit_card:"Payment Data Exposure",iban:"Banking Data Exposure",swift_bic:"Financial Routing Exposure",hr_data:"Employee Confidential Data Exposure",email:"Personal Identity Exposure",phone:"Direct Contact Exposure",address:"Physical Location Exposure",employee_id:"Internal Identifier Exposure",customer_id:"Customer Reference Exposure",custom_keyword:"Restricted Information Exposure"},ht={secret:"Could allow unauthorized API or system access",credit_card:"Could enable financial fraud or unauthorized transactions",iban:"Could enable unauthorized bank transfers or financial exfiltration",swift_bic:"Could expose international banking routing data",hr_data:"Could expose employee confidential records — GDPR/POPIA Art. 9",email:"Could expose personal identity information — GDPR/POPIA Art. 4",phone:"Could enable direct targeting or social engineering attacks",address:"Could allow physical tracking or enable identity theft",employee_id:"Could link to employee records or internal systems",customer_id:"Could be used to access or correlate customer data",custom_keyword:"Could expose organisation-restricted information"};function yt(t){const e=t.trim();if(e.length<=4)return"*".repeat(e.length);if(e.length<=8)return e.slice(0,2)+"*".repeat(e.length-2);const n=Math.min(e.length-5,14);return e.slice(0,3)+"*".repeat(n)+e.slice(-2)}function gt(t){const e=new Set,n=[];for(const a of t){const o=a.category,s=a.matchedText?`${o}:${a.matchedText}`:o;e.has(s)||(e.add(s),n.push({category:o,maskedValue:a.matchedText?yt(a.matchedText):`[${o.toUpperCase().replace(/_/g," ")}]`,exposureType:pt[o]??"Sensitive Data Exposure",possibleImpact:ht[o]??"Could expose sensitive information"}))}return n}class C{constructor(){this.observer=null,this.ctx=null,this.installed=!1,this.checking=!1,this.bypassing=!1,this.boundKeyHandler=null,this.boundClickHandler=null}setInputText(e){var a;const n=this.findInputElement();if(n)if(n instanceof HTMLTextAreaElement||n instanceof HTMLInputElement){const o=n instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,s=(a=Object.getOwnPropertyDescriptor(o,"value"))==null?void 0:a.set;s?s.call(n,e):n.value=e,n.dispatchEvent(new Event("input",{bubbles:!0})),n.dispatchEvent(new Event("change",{bubbles:!0}))}else n.isContentEditable&&(n.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e))}isSendButton(e){const n=this.findSendButton();return n!==null&&(n===e||n.contains(e)||e.contains(n))}installHooks(e){this.ctx=e,this.installed=!0,this.boundKeyHandler=a=>this.onKeyDown(a),this.boundClickHandler=a=>this.onClick(a),document.addEventListener("keydown",this.boundKeyHandler,{capture:!0}),document.addEventListener("click",this.boundClickHandler,{capture:!0});const n=this.findInputElement();n&&n.addEventListener("paste",()=>{var a;return(a=e.onPaste)==null?void 0:a.call(e)}),console.debug("[ScamShield] Hooks installed for adapter=%s input=%o sendBtn=%o",this.id,this.findInputElement(),this.findSendButton())}destroy(){var e;this.boundKeyHandler&&document.removeEventListener("keydown",this.boundKeyHandler,{capture:!0}),this.boundClickHandler&&document.removeEventListener("click",this.boundClickHandler,{capture:!0}),(e=this.observer)==null||e.disconnect(),this.observer=null,this.installed=!1,this.ctx=null}onKeyDown(e){var c;if(this.bypassing||this.checking||e.key!=="Enter"||e.shiftKey)return;const n=this.findInputElement();if(!n){console.debug("[ScamShield] Enter pressed but no input element found");return}const a=e.target,o=((c=e.composedPath)==null?void 0:c.call(e))??[],s=o[0]??a;if(!(n===a||n.contains(a)||n===s||n.contains(s)||o.some(l=>l instanceof HTMLElement?n===l||n.contains(l):!1))){console.debug("[ScamShield] Enter target not inside input. target=%o input=%o",a,n);return}const i=this.extractText(n);if(!i.trim()){console.debug("[ScamShield] Enter pressed but input is empty");return}console.debug("[ScamShield] Intercepted Enter — checking %d chars",i.length),e.preventDefault(),e.stopImmediatePropagation(),this.runCheck(i,()=>{this.bypassing=!0,n.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",code:"Enter",keyCode:13,which:13,bubbles:!0,cancelable:!0})),this.bypassing=!1})}onClick(e){var r;if(this.bypassing||this.checking)return;const a=(((r=e.composedPath)==null?void 0:r.call(e))??[e.target]).map(i=>i instanceof HTMLElement?i.closest("button"):null).find(i=>i!==null)??null;if(!a||!this.isSendButton(a))return;const o=this.findInputElement();if(!o){console.debug("[ScamShield] Send clicked but no input element found");return}const s=this.extractText(o);s.trim()&&(console.debug("[ScamShield] Intercepted Send click — checking %d chars",s.length),e.preventDefault(),e.stopImmediatePropagation(),this.runCheck(s,()=>{this.bypassing=!0,a.click(),this.bypassing=!1}))}async runCheck(e,n){if(!this.ctx||this.checking){console.debug("[ScamShield] runCheck skipped: ctx=%o checking=%o",!!this.ctx,this.checking);return}this.checking=!0;try{console.debug("[ScamShield] Running before-send check for %d chars",e.length);const a=await this.ctx.onBeforeSend(e);console.debug("[ScamShield] Before-send result:",a),a.allowed?(console.debug("[ScamShield] Check allowed, proceeding with send"),n()):console.debug("[ScamShield] Check blocked, showing overlay")}catch(a){console.error("[ScamShield] Check failed:",a),n()}finally{this.checking=!1}}}class ft extends C{constructor(){super(...arguments),this.id="chatgpt"}matches(e){try{const n=new URL(e).hostname;return n==="chatgpt.com"||n.endsWith(".chatgpt.com")||n==="chat.openai.com"||n.endsWith(".chat.openai.com")}catch{return!1}}findInputElement(){const e=document.querySelector("#prompt-textarea")??document.querySelector('[id="prompt-textarea"]')??document.querySelector('div[contenteditable="true"], div[contenteditable="plaintext-only"]')??document.querySelector("textarea");return e?console.debug("[ScamShield] ChatGPT input found:",e.tagName,e.id||e.className):console.debug("[ScamShield] ChatGPT input NOT found"),e}findSendButton(){const e=document.querySelector('[data-testid="send-button"]')??document.querySelector('button[data-testid="send-button"]')??document.querySelector('button[aria-label*="Send"]')??document.querySelector('button[aria-label*="send"]')??document.querySelector('button[aria-label*="Senden"]')??document.querySelector('form button[type="button"]:not([aria-label*="Voice"]):not([aria-label*="Attach"])')??document.querySelector('form button:not([aria-label*="Voice"]):not([aria-label*="voice"]):not([aria-label*="Attach"]):not([aria-label*="attach"])[class*="btn"]')??document.querySelector('form button[type="submit"]')??document.querySelector("form button:last-of-type");if(e)console.debug("[ScamShield] ChatGPT send button found:",{tagName:e.tagName,ariaLabel:e.getAttribute("aria-label"),className:e.className});else{console.debug("[ScamShield] ChatGPT send button NOT found - checking DOM...");const n=document.querySelectorAll("form button");console.debug(`[ScamShield] Found ${n.length} buttons in forms:`,Array.from(n).map(a=>({ariaLabel:a.getAttribute("aria-label"),type:a.getAttribute("type"),className:a.className.substring(0,50)})))}return e}extractText(e){return e instanceof HTMLTextAreaElement?e.value:e.innerText||e.textContent||""}setInputText(e){var a;const n=this.findInputElement();if(n)if(n instanceof HTMLTextAreaElement){const o=(a=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value"))==null?void 0:a.set;o?o.call(n,e):n.value=e,n.dispatchEvent(new Event("input",{bubbles:!0})),n.dispatchEvent(new Event("change",{bubbles:!0}))}else n.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e)}}class bt extends C{constructor(){super(...arguments),this.id="claude"}matches(e){try{const n=new URL(e).hostname;return n==="claude.ai"||n.endsWith(".claude.ai")}catch{return!1}}findInputElement(){return document.querySelector(".ProseMirror[contenteditable='true']")??document.querySelector(".ProseMirror")??document.querySelector('[contenteditable="true"]')??document.querySelector("textarea")}findSendButton(){return document.querySelector('button[aria-label="Send Message"]')??document.querySelector('button[aria-label="Send message"]')??document.querySelector('[data-testid="send-button"]')??document.querySelector('button[aria-label*="Send"]')??document.querySelector('fieldset button[type="button"]:last-of-type')??document.querySelector('form button[type="submit"]')}isSendButton(e){return!!((e.getAttribute("aria-label")??"").toLowerCase().includes("send")||e.matches('[data-testid="send-button"]')||e.closest("fieldset")&&e.matches("button:last-of-type"))}extractText(e){return e instanceof HTMLTextAreaElement?e.value:e.innerText||e.textContent||""}setInputText(e){var a;const n=this.findInputElement();if(n)if(n instanceof HTMLTextAreaElement){const o=(a=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value"))==null?void 0:a.set;o?o.call(n,e):n.value=e,n.dispatchEvent(new Event("input",{bubbles:!0}))}else n.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e)}}class vt extends C{constructor(){super(...arguments),this.id="gemini"}matches(e){try{const n=new URL(e).hostname;return n==="gemini.google.com"||n.endsWith(".gemini.google.com")}catch{return!1}}findInputElement(){return document.querySelector("rich-textarea")??document.querySelector("rich-textarea [contenteditable]")??document.querySelector(".ql-editor[contenteditable]")??document.querySelector('[contenteditable="true"]')??document.querySelector("textarea")}findSendButton(){var e;return document.querySelector('button[aria-label="Send message"]')??document.querySelector('button[aria-label="Senden"]')??document.querySelector('button[data-mat-icon-name="send"]')??((e=document.querySelector('[data-mat-icon-name="send"]'))==null?void 0:e.closest("button"))??document.querySelector("button.send-button")??null}isSendButton(e){return!!((e.getAttribute("aria-label")??"").toLowerCase().includes("send")||(e.getAttribute("mattooltip")??"").toLowerCase().includes("send")||e.querySelector('[data-mat-icon-name="send"]'))}extractText(e){const n=e.shadowRoot;if(n){const o=n.querySelector("[contenteditable]");if(o)return o.innerText||o.textContent||""}const a=e.querySelector("[contenteditable]");return a?a.innerText||a.textContent||"":e instanceof HTMLTextAreaElement?e.value:e.innerText||e.textContent||""}setInputText(e){var s;const n=this.findInputElement();if(!n)return;const a=n.shadowRoot,o=(a==null?void 0:a.querySelector("[contenteditable]"))??n.querySelector("[contenteditable]")??n;if(o instanceof HTMLTextAreaElement){const r=(s=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value"))==null?void 0:s.set;r?r.call(o,e):o.value=e,o.dispatchEvent(new Event("input",{bubbles:!0}))}else o.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e)}}class _t extends C{constructor(){super(...arguments),this.id="perplexity"}matches(e){try{const n=new URL(e).hostname;return n==="perplexity.ai"||n.endsWith(".perplexity.ai")}catch{return!1}}findInputElement(){return document.querySelector("textarea")??document.querySelector('[contenteditable="true"]')}findSendButton(){var e;return document.querySelector('button[aria-label="Submit"]')??document.querySelector('button[aria-label="Send"]')??document.querySelector("textarea + button")??((e=document.querySelector('button svg[data-icon="arrow-right"]'))==null?void 0:e.closest("button"))??null}extractText(e){return e instanceof HTMLTextAreaElement?e.value:e.innerText||e.textContent||""}setInputText(e){var a;const n=this.findInputElement();if(n)if(n instanceof HTMLTextAreaElement){const o=(a=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value"))==null?void 0:a.set;o?o.call(n,e):n.value=e,n.dispatchEvent(new Event("input",{bubbles:!0})),n.dispatchEvent(new Event("change",{bubbles:!0}))}else n.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e)}}const I={urgency:["verify now","account suspended","action required","limited time","your account will be blocked","immediate action","urgent","urgently","expires soon","act now","respond immediately","within 24 hours","last chance","final notice","account locked","security alert","suspicious activity","unusual activity","unauthorized access","verify your account","confirm your identity","your account has been","click here to restore","sign in to verify","failure to comply","risk of suspension","pending action"],credentialHarvesting:["enter your password","confirm your password","confirm your identity","update your banking details","security verification","re-enter your credentials","verify your login","confirm your login","update payment information","re-verify your account","enter your pin","enter your card details","enter your card number","enter your cvv","enter your social security","enter your national id","identity verification required","account verification required"],financialScam:["tax refund","tax rebate","payment failed","claim your reward","unusual transaction","claim your refund","prize winner","you have won","lottery winner","inheritance claim","unclaimed funds","pending payment","release your funds","processing fee required","advance fee","wire transfer required","gift card payment","bitcoin payment required","crypto payment"],deliveryScam:["package on hold","delivery failed","parcel awaiting","customs fee required","delivery fee","reschedule delivery","failed delivery attempt","package requires action","your parcel has been"],supportScam:["your computer is infected","call microsoft support","windows virus detected","technical support","click to remove virus","your device is compromised","immediate computer repair"]},D={suspiciousPaths:["/login","/signin","/sign-in","/sign_in","/secure-login","/verify","/verify-account","/account-verify","/confirm","/confirm-account","/account-confirm","/reset-password","/password-reset","/account-suspended","/suspended","/update-payment","/payment-update","/banking/login","/bank-login","/secure","/security-check","/identity-verify","/id-verify","/recover","/account-recovery","/unlock-account"],redirectParams:["redirect","redirect_url","redirectUrl","return_url","returnUrl","next","goto","redir","url","target","continue","forward"],knownBrands:["paypal","google","gmail","microsoft","outlook","apple","icloud","amazon","chase","wellsfargo","bankofamerica","facebook","instagram","netflix","fnb","sars","capitec","absa","standardbank","nedbank","irs","hmrc","dhl","fedex","ups","ebay","dropbox","linkedin","twitter","whatsapp"]},kt={paypal:{officialDomains:["paypal.com","paypal.co.uk","paypal.com.au"],keywords:["paypal","pay pal"]},google:{officialDomains:["google.com","gmail.com","accounts.google.com"],keywords:["google","gmail","google account"]},microsoft:{officialDomains:["microsoft.com","live.com","outlook.com","hotmail.com","microsoftonline.com"],keywords:["microsoft","outlook","office 365","microsoft 365","windows"]},apple:{officialDomains:["apple.com","icloud.com"],keywords:["apple","icloud","apple id","itunes"]},amazon:{officialDomains:["amazon.com","amazon.co.uk","amazon.de","amazon.co.za"],keywords:["amazon","amazon prime","aws","amazon web services"]},chase:{officialDomains:["chase.com"],keywords:["chase","chase bank","jpmorgan"]},wellsfargo:{officialDomains:["wellsfargo.com"],keywords:["wells fargo","wellsfargo"]},bankofamerica:{officialDomains:["bankofamerica.com"],keywords:["bank of america","bankofamerica"]},facebook:{officialDomains:["facebook.com","fb.com","meta.com"],keywords:["facebook","fb","meta"]},instagram:{officialDomains:["instagram.com"],keywords:["instagram","instagram account"]},netflix:{officialDomains:["netflix.com"],keywords:["netflix","netflix account"]},fnb:{officialDomains:["fnb.co.za"],keywords:["fnb","first national bank","online banking","fnb bank"]},sars:{officialDomains:["sars.gov.za"],keywords:["sars","tax refund","efiling","south african revenue","tax return"]},capitec:{officialDomains:["capitecbank.co.za"],keywords:["capitec","capitec bank","banking app"]},absa:{officialDomains:["absa.co.za"],keywords:["absa","absa bank","absa banking"]},standardbank:{officialDomains:["standardbank.co.za"],keywords:["standard bank","standardbank"]},nedbank:{officialDomains:["nedbank.co.za"],keywords:["nedbank","ned bank"]},irs:{officialDomains:["irs.gov"],keywords:["irs","internal revenue","tax refund","federal tax"]},hmrc:{officialDomains:["hmrc.gov.uk"],keywords:["hmrc","tax refund","self assessment","national insurance"]},dhl:{officialDomains:["dhl.com","dhl.co.za"],keywords:["dhl","dhl delivery","dhl package"]},fedex:{officialDomains:["fedex.com"],keywords:["fedex","fedex delivery","fedex package"]},ups:{officialDomains:["ups.com"],keywords:["ups","ups delivery","united parcel"]}},wt=[...I.urgency,...I.credentialHarvesting,...I.financialScam,...I.deliveryScam,...I.supportScam];function Y(t,e){const n=`${t} ${e}`.toLowerCase();return wt.filter(a=>n.includes(a.toLowerCase()))}const xt=kt;function V(t,e,n){const a=`${e} ${t}`.toLowerCase(),o=n.toLowerCase();for(const[s,r]of Object.entries(xt)){if(r.officialDomains.some(l=>o===l||o.endsWith(`.${l}`)))continue;if(r.keywords.some(l=>a.includes(l.toLowerCase())))return s}return null}const J=D.knownBrands,St=D.suspiciousPaths,Et=D.redirectParams;function At(t,e){const n=t.length,a=e.length,o=Array.from({length:n+1},(s,r)=>Array.from({length:a+1},(i,c)=>r===0?c:c===0?r:0));for(let s=1;s<=n;s++)for(let r=1;r<=a;r++)o[s][r]=t[s-1]===e[r-1]?o[s-1][r-1]:1+Math.min(o[s-1][r-1],o[s-1][r],o[s][r-1]);return o[n][a]}function Ct(t){const e=t.split(".");if(e.length>=3){const n=`${e[e.length-2]}.${e[e.length-1]}`;if(["co.uk","com.au","co.za","org.uk","gov.uk","gov.za","gov.au"].includes(n))return e[e.length-3]??""}return e[e.length-2]??""}const Tt=/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/;function X(t){let e;try{e=new URL(t)}catch{return{isHttpOnly:!0,typoSquatTarget:null,typoSquatDistance:99,hasSuspiciousPath:!1,isIPAddress:!1,hasSubdomainOfBrand:!1,hasRedirectParam:!1,hasAtSymbol:t.includes("@")}}const n=e.hostname.toLowerCase(),a=e.protocol,o=e.pathname.toLowerCase(),s=e.search.toLowerCase(),r=a==="http:",i=Tt.test(n),c=Ct(n);let l=null,d=99;if(!i&&c)for(const v of J){if(c===v)continue;const A=At(c,v);A<=2&&A<d&&(d=A,l=v)}const p=St.some(v=>o===v||o.startsWith(v+"/")),y=Et.some(v=>s.includes(`${v}=`)),_=e.href.includes("@"),g=n.split("."),b=!i&&g.length>2&&J.some(v=>g.slice(0,-2).some(K=>K.includes(v))&&!(c===v));return{isHttpOnly:r,typoSquatTarget:l,typoSquatDistance:d,hasSuspiciousPath:p,isIPAddress:i,hasSubdomainOfBrand:b,hasRedirectParam:y,hasAtSymbol:_}}function It(t,e){switch(t){case"dangerous":return"credential_theft";case"suspicious":return e?"credential_theft":"suspicious_link";default:return"safe"}}async function R(t,e){try{const n=await e(t);return!n||!n.is_phishing?null:{score:Math.round(n.risk_score*100),label:It(n.risk_level,n.is_phishing),confidence:n.confidence,explanation:n.explanation?[n.explanation]:[]}}catch{return null}}async function Q(t){try{const e=await chrome.runtime.sendMessage({type:"ML_PREDICT",url:t});return(e==null?void 0:e.result)??null}catch{return null}}const Lt=`
.scamshield-email-banner {
  all: initial;
  display: block !important;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif !important;
  margin: 8px 0 12px 0 !important;
  border-radius: 10px !important;
  overflow: hidden !important;
  box-shadow: 0 2px 12px rgba(0,0,0,0.18) !important;
  animation: scamshield-slide-in 0.28s cubic-bezier(0.22,1,0.36,1) !important;
}
@keyframes scamshield-slide-in {
  from { opacity: 0; transform: translateY(-8px); }
  to   { opacity: 1; transform: translateY(0); }
}
.scamshield-email-banner--high,
.scamshield-email-banner--critical {
  border: 1.5px solid #f87171 !important;
  background: #1a0a0a !important;
}
.scamshield-email-banner--medium {
  border: 1.5px solid #fb923c !important;
  background: #1a0f06 !important;
}
.scamshield-email-banner-header {
  display: flex !important;
  align-items: center !important;
  gap: 10px !important;
  padding: 10px 14px !important;
  background: rgba(255,255,255,0.04) !important;
}
.scamshield-email-banner-icon {
  font-size: 18px !important;
  flex-shrink: 0 !important;
}
.scamshield-email-banner-title {
  flex: 1 !important;
  font-size: 13px !important;
  font-weight: 600 !important;
  color: #f87171 !important;
  letter-spacing: 0.01em !important;
}
.scamshield-email-banner-score {
  font-size: 11px !important;
  color: rgba(255,255,255,0.55) !important;
  white-space: nowrap !important;
}
.scamshield-email-banner-dismiss {
  all: unset !important;
  cursor: pointer !important;
  font-size: 18px !important;
  color: rgba(255,255,255,0.4) !important;
  line-height: 1 !important;
  padding: 2px 4px !important;
  border-radius: 4px !important;
  transition: color 0.15s !important;
}
.scamshield-email-banner-dismiss:hover {
  color: rgba(255,255,255,0.8) !important;
}
.scamshield-email-banner-reasons {
  padding: 8px 14px 10px 42px !important;
  border-top: 1px solid rgba(255,255,255,0.06) !important;
}
.scamshield-email-banner-reasons ul {
  all: unset !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 4px !important;
  list-style: none !important;
}
.scamshield-email-banner-reasons li {
  font-size: 12px !important;
  color: rgba(255,255,255,0.72) !important;
  display: flex !important;
  align-items: flex-start !important;
  gap: 6px !important;
}
.scamshield-email-banner-reasons li::before {
  content: "›" !important;
  color: #f87171 !important;
  font-weight: bold !important;
  flex-shrink: 0 !important;
}
.scamshield-email-banner-footer {
  padding: 6px 14px 10px 14px !important;
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
  justify-content: flex-end !important;
}
.scamshield-email-banner-footer-label {
  font-size: 11px !important;
  color: rgba(255,255,255,0.35) !important;
}

/* ── Link warning popup ── */
.scamshield-link-warning-backdrop {
  all: initial !important;
  position: fixed !important;
  inset: 0 !important;
  z-index: 2147483647 !important;
  background: rgba(0,0,0,0.75) !important;
  backdrop-filter: blur(8px) !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif !important;
  animation: scamshield-fade 0.18s ease-out !important;
}
@keyframes scamshield-fade {
  from { opacity: 0; } to { opacity: 1; }
}
.scamshield-link-warning-card {
  background: #0d0d15 !important;
  border: 1.5px solid #f87171 !important;
  border-radius: 16px !important;
  padding: 24px !important;
  max-width: 420px !important;
  width: calc(100% - 32px) !important;
  box-shadow: 0 8px 40px rgba(0,0,0,0.6) !important;
  animation: scamshield-slide-in 0.28s cubic-bezier(0.22,1,0.36,1) !important;
}
.scamshield-link-warning-title {
  font-size: 16px !important;
  font-weight: 700 !important;
  color: #f87171 !important;
  margin-bottom: 10px !important;
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
}
.scamshield-link-warning-url {
  font-size: 11px !important;
  color: rgba(255,255,255,0.45) !important;
  word-break: break-all !important;
  margin-bottom: 12px !important;
  font-family: monospace !important;
  background: rgba(255,255,255,0.05) !important;
  padding: 6px 10px !important;
  border-radius: 6px !important;
}
.scamshield-link-warning-reasons {
  margin-bottom: 16px !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 6px !important;
}
.scamshield-link-warning-reason {
  font-size: 12px !important;
  color: rgba(255,255,255,0.72) !important;
  display: flex !important;
  gap: 8px !important;
  align-items: flex-start !important;
}
.scamshield-link-warning-reason-dot {
  width: 5px !important;
  height: 5px !important;
  background: #f87171 !important;
  border-radius: 50% !important;
  margin-top: 5px !important;
  flex-shrink: 0 !important;
}
.scamshield-link-warning-actions {
  display: flex !important;
  gap: 10px !important;
  justify-content: flex-end !important;
}
.scamshield-link-warning-btn {
  all: unset !important;
  cursor: pointer !important;
  padding: 8px 18px !important;
  border-radius: 8px !important;
  font-size: 13px !important;
  font-weight: 600 !important;
  transition: opacity 0.15s !important;
}
.scamshield-link-warning-btn:hover { opacity: 0.85 !important; }
.scamshield-link-warning-btn--back {
  background: #f87171 !important;
  color: #fff !important;
}
.scamshield-link-warning-btn--proceed {
  color: rgba(255,255,255,0.4) !important;
  border: 1px solid rgba(255,255,255,0.12) !important;
}
`,ee="scamshield-email-styles";function te(){if(document.getElementById(ee))return;const t=document.createElement("style");t.id=ee,t.textContent=Lt,document.head.appendChild(t)}const ne="data-scamshield-scanned",Rt="scamshield-email-banner-";let Pt=0;function Bt(){var r,i;const t=document.querySelector(".hP")??document.querySelector("h2.hP")??document.querySelector("[data-legacy-thread-id] h2"),e=((r=t==null?void 0:t.innerText)==null?void 0:r.trim())??"",n=document.querySelector(".ii.gt .a3s.aiL")??document.querySelector(".ii.gt")??document.querySelector(".a3s.aiL");if(!n)return null;const a=((i=n.innerText)==null?void 0:i.slice(0,2e3))??"",o=n.querySelectorAll("a[href]"),s=Array.from(o).map(c=>c.href).filter(c=>c.startsWith("http"));return{subject:e,body:a,links:s}}function Mt(t,e,n,a){var l;te();const o=`${Rt}${++Pt}`,s=e>=70?"critical":e>=45?"high":"medium",r=a.slice(0,4).map(d=>`<li>${P(d)}</li>`).join(""),i=n==="credential_theft"?"Credential Theft Attempt":n==="scam_form"?"Scam / Impersonation Email":n==="suspicious_link"?"Suspicious Link Detected":n==="data_leakage"?"Sensitive Data at Risk":"Potential Scam Detected",c=document.createElement("div");c.id=o,c.className=`scamshield-email-banner scamshield-email-banner--${s}`,c.setAttribute("role","alert"),c.innerHTML=`
    <div class="scamshield-email-banner-header">
      <span class="scamshield-email-banner-icon">🛡️</span>
      <span class="scamshield-email-banner-title">ScamShield — ${P(i)}</span>
      <span class="scamshield-email-banner-score">Risk: ${e}/100</span>
      <button class="scamshield-email-banner-dismiss" aria-label="Dismiss ScamShield warning" data-banner-id="${o}">✕</button>
    </div>
    <div class="scamshield-email-banner-reasons">
      <ul>${r}</ul>
    </div>
    <div class="scamshield-email-banner-footer">
      <span class="scamshield-email-banner-footer-label">ScamShield AI Email Protection</span>
    </div>
  `,(l=c.querySelector(".scamshield-email-banner-dismiss"))==null||l.addEventListener("click",()=>{c.remove()}),t.insertAdjacentElement("beforebegin",c)}function $t(t,e){return te(),new Promise(n=>{var s,r;const a=document.createElement("div");a.className="scamshield-link-warning-backdrop",a.setAttribute("role","dialog"),a.setAttribute("aria-modal","true");const o=e.slice(0,5).map(i=>`<div class="scamshield-link-warning-reason">
            <span class="scamshield-link-warning-reason-dot"></span>
            <span>${P(i)}</span>
          </div>`).join("");a.innerHTML=`
      <div class="scamshield-link-warning-card">
        <div class="scamshield-link-warning-title">
          🛡️ ScamShield — Suspicious Link
        </div>
        <div class="scamshield-link-warning-url">${P(t.slice(0,120))}${t.length>120?"…":""}</div>
        <div class="scamshield-link-warning-reasons">${o}</div>
        <div class="scamshield-link-warning-actions">
          <button class="scamshield-link-warning-btn scamshield-link-warning-btn--proceed">Proceed Anyway</button>
          <button class="scamshield-link-warning-btn scamshield-link-warning-btn--back">Go Back (Recommended)</button>
        </div>
      </div>
    `,(s=a.querySelector(".scamshield-link-warning-btn--back"))==null||s.addEventListener("click",()=>{a.remove(),n(!1)}),(r=a.querySelector(".scamshield-link-warning-btn--proceed"))==null||r.addEventListener("click",()=>{a.remove(),n(!0)}),a.addEventListener("click",i=>{i.target===a&&(a.remove(),n(!1))}),document.body.appendChild(a)})}function P(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}class Nt extends C{constructor(){super(...arguments),this.id="gmail",this.isEmailAdapter=!0,this.readingObserver=null,this.linkHandler=null}matches(e){try{return new URL(e).hostname==="mail.google.com"}catch{return!1}}findInputElement(){return document.querySelector('div[aria-label="Message Body"][contenteditable="true"]')??document.querySelector('div[g_editable="true"]')??document.querySelector(".Am.Al.editable")??document.querySelector('[contenteditable="true"][class*="Am"]')??null}findSendButton(){return document.querySelector('div[data-tooltip*="Send"]')??document.querySelector('[aria-label*="Send"][role="button"]')??document.querySelector('[data-tooltip="Send ⌘Enter"]')??document.querySelector('[data-tooltip="Send"]')??document.querySelector(".T-I.J-J5-Ji.aoO")??null}extractText(e){return e.innerText??e.textContent??""}setInputText(e){const n=this.findInputElement();n&&(n.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e))}installHooks(e){super.installHooks(e);const n=()=>{var o;return(o=e.onPaste)==null?void 0:o.call(e)},a=this.findInputElement();a&&a.addEventListener("paste",n),this.startReadingScanner(),this.installLinkInterceptor()}destroy(){var e;super.destroy(),(e=this.readingObserver)==null||e.disconnect(),this.readingObserver=null,this.linkHandler&&(document.removeEventListener("click",this.linkHandler,{capture:!0}),this.linkHandler=null)}startReadingScanner(){this.tryScanOpenEmail(),this.readingObserver=new MutationObserver(()=>{this.tryScanOpenEmail()}),this.readingObserver.observe(document.body,{subtree:!0,childList:!0})}tryScanOpenEmail(){this.tryScanOpenEmailAsync()}async tryScanOpenEmailAsync(){const e=document.querySelector(".ii.gt .a3s.aiL")??document.querySelector(".ii.gt");if(!e||e.hasAttribute(ne))return;e.setAttribute(ne,"1");const n=Bt();if(!n)return;const{subject:a,body:o,links:s}=n;if(!a&&!o)return;const r=window.location.hostname,i=Y(a,o),c=V(o,a,r),l=[];i.length>0&&l.push(`Urgency language detected: "${i[0]}"`),c&&l.push(`Email mentions '${c}' — check the sender's actual domain`);const d=s.slice(0,5);if(d.length===0)return;const y=(await Promise.all(d.map(g=>R(g,Q)))).reduce((g,b)=>b?g?b.score>g.score?b:g:b:g,null);if(!y||y.score<=30)return;const _=document.querySelector(".adn.ads")??document.querySelector(".nH.if")??e.parentElement??e;Mt(_,y.score,y.label,[...l,...y.explanation.slice(0,2)])}installLinkInterceptor(){this.linkHandler=async e=>{const a=e.target.closest("a[href]");if(!a)return;const o=a.href;if(!o||!o.startsWith("http")||!(a.closest(".ii.gt")!==null||a.closest(".a3s")!==null||a.closest("[data-message-id]")!==null))return;const r=X(o);if(!(r.isHttpOnly||r.typoSquatTarget!==null&&r.typoSquatDistance<=2||r.isIPAddress||r.hasSubdomainOfBrand||r.hasAtSymbol||r.hasSuspiciousPath))return;e.preventDefault(),e.stopImmediatePropagation();const c=await R(o,Q);if(!c){window.open(o,"_blank","noopener,noreferrer");return}await $t(o,c.explanation)&&window.open(o,"_blank","noopener,noreferrer")},document.addEventListener("click",this.linkHandler,{capture:!0})}}async function ae(t){try{const e=await chrome.runtime.sendMessage({type:"ML_PREDICT",url:t});return(e==null?void 0:e.result)??null}catch{return null}}const Ot=`
.scamshield-owa-banner {
  all: initial;
  display: block !important;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif !important;
  margin: 0 0 12px 0 !important;
  border-radius: 10px !important;
  overflow: hidden !important;
  box-shadow: 0 2px 12px rgba(0,0,0,0.18) !important;
  animation: ss-owa-slide 0.28s cubic-bezier(0.22,1,0.36,1) !important;
}
@keyframes ss-owa-slide {
  from { opacity: 0; transform: translateY(-8px); }
  to   { opacity: 1; transform: translateY(0); }
}
.scamshield-owa-banner--high, .scamshield-owa-banner--critical {
  border: 1.5px solid #f87171 !important;
  background: #1a0a0a !important;
}
.scamshield-owa-banner--medium {
  border: 1.5px solid #fb923c !important;
  background: #1a0f06 !important;
}
.scamshield-owa-banner-header {
  display: flex !important;
  align-items: center !important;
  gap: 10px !important;
  padding: 10px 14px !important;
  background: rgba(255,255,255,0.04) !important;
}
.scamshield-owa-banner-icon { font-size: 18px !important; flex-shrink: 0 !important; }
.scamshield-owa-banner-title {
  flex: 1 !important;
  font-size: 13px !important;
  font-weight: 600 !important;
  color: #f87171 !important;
}
.scamshield-owa-banner-score {
  font-size: 11px !important;
  color: rgba(255,255,255,0.55) !important;
}
.scamshield-owa-banner-dismiss {
  all: unset !important;
  cursor: pointer !important;
  font-size: 18px !important;
  color: rgba(255,255,255,0.4) !important;
  padding: 2px 4px !important;
  border-radius: 4px !important;
}
.scamshield-owa-banner-dismiss:hover { color: rgba(255,255,255,0.8) !important; }
.scamshield-owa-banner-reasons {
  padding: 8px 14px 10px 42px !important;
  border-top: 1px solid rgba(255,255,255,0.06) !important;
}
.scamshield-owa-banner-reasons ul {
  all: unset !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 4px !important;
  list-style: none !important;
}
.scamshield-owa-banner-reasons li {
  font-size: 12px !important;
  color: rgba(255,255,255,0.72) !important;
  display: flex !important;
  align-items: flex-start !important;
  gap: 6px !important;
}
.scamshield-owa-banner-reasons li::before {
  content: "›" !important;
  color: #f87171 !important;
  font-weight: bold !important;
  flex-shrink: 0 !important;
}
.scamshield-owa-banner-footer {
  padding: 6px 14px 10px 14px !important;
  text-align: right !important;
  font-size: 11px !important;
  color: rgba(255,255,255,0.3) !important;
}

/* ── Outlook link warning ── */
.scamshield-owa-link-backdrop {
  all: initial !important;
  position: fixed !important;
  inset: 0 !important;
  z-index: 2147483647 !important;
  background: rgba(0,0,0,0.75) !important;
  backdrop-filter: blur(8px) !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif !important;
}
.scamshield-owa-link-card {
  background: #0d0d15 !important;
  border: 1.5px solid #f87171 !important;
  border-radius: 16px !important;
  padding: 24px !important;
  max-width: 420px !important;
  width: calc(100% - 32px) !important;
  box-shadow: 0 8px 40px rgba(0,0,0,0.6) !important;
}
.scamshield-owa-link-title {
  font-size: 16px !important;
  font-weight: 700 !important;
  color: #f87171 !important;
  margin-bottom: 10px !important;
}
.scamshield-owa-link-url {
  font-size: 11px !important;
  color: rgba(255,255,255,0.45) !important;
  word-break: break-all !important;
  margin-bottom: 12px !important;
  font-family: monospace !important;
  background: rgba(255,255,255,0.05) !important;
  padding: 6px 10px !important;
  border-radius: 6px !important;
}
.scamshield-owa-link-reasons { margin-bottom: 16px !important; }
.scamshield-owa-link-reason {
  font-size: 12px !important;
  color: rgba(255,255,255,0.72) !important;
  margin-bottom: 6px !important;
  padding-left: 12px !important;
  position: relative !important;
}
.scamshield-owa-link-reason::before {
  content: "›" !important;
  position: absolute !important;
  left: 0 !important;
  color: #f87171 !important;
}
.scamshield-owa-link-actions {
  display: flex !important;
  gap: 10px !important;
  justify-content: flex-end !important;
}
.scamshield-owa-link-btn {
  all: unset !important;
  cursor: pointer !important;
  padding: 8px 18px !important;
  border-radius: 8px !important;
  font-size: 13px !important;
  font-weight: 600 !important;
}
.scamshield-owa-link-btn--back { background: #f87171 !important; color: #fff !important; }
.scamshield-owa-link-btn--proceed {
  color: rgba(255,255,255,0.4) !important;
  border: 1px solid rgba(255,255,255,0.12) !important;
}
`,oe="scamshield-owa-styles";function re(){if(document.getElementById(oe))return;const t=document.createElement("style");t.id=oe,t.textContent=Ot,document.head.appendChild(t)}function B(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}const se="data-scamshield-owa-scanned";let Dt=0;function qt(){var s,r;const t=document.querySelector('[aria-label*="Subject"]')??document.querySelector('div[data-unique-id="subject"]')??document.querySelector(".allowTextSelection.customScrollBar h1")??document.querySelector("div[class*='subject']"),e=((s=t==null?void 0:t.innerText)==null?void 0:s.trim())??"",n=document.querySelector('[aria-label="Message body"]')??document.querySelector(".customScrollBar .ReadingPaneContents")??document.querySelector('[data-unique-id="MessageContent"]')??document.querySelector(".allowTextSelection")??null;if(!n)return null;const a=((r=n.innerText)==null?void 0:r.slice(0,2e3))??"",o=Array.from(n.querySelectorAll("a[href]")).map(i=>i.href).filter(i=>i.startsWith("http"));return{subject:e,body:a,links:o}}function Ht(t,e,n,a){var l;re();const o=`scamshield-owa-banner-${++Dt}`,s=e>=70?"critical":e>=45?"high":"medium",r=n==="credential_theft"?"Credential Theft Attempt":n==="scam_form"?"Scam / Impersonation Email":n==="suspicious_link"?"Suspicious Link Detected":"Potential Scam Detected",i=a.slice(0,4).map(d=>`<li>${B(d)}</li>`).join(""),c=document.createElement("div");c.id=o,c.className=`scamshield-owa-banner scamshield-owa-banner--${s}`,c.setAttribute("role","alert"),c.innerHTML=`
    <div class="scamshield-owa-banner-header">
      <span class="scamshield-owa-banner-icon">🛡️</span>
      <span class="scamshield-owa-banner-title">ScamShield — ${B(r)}</span>
      <span class="scamshield-owa-banner-score">Risk: ${e}/100</span>
      <button class="scamshield-owa-banner-dismiss" aria-label="Dismiss" data-id="${o}">✕</button>
    </div>
    <div class="scamshield-owa-banner-reasons"><ul>${i}</ul></div>
    <div class="scamshield-owa-banner-footer">ScamShield AI Email Protection</div>
  `,(l=c.querySelector(".scamshield-owa-banner-dismiss"))==null||l.addEventListener("click",()=>{c.remove()}),t.insertAdjacentElement("beforebegin",c)}function zt(t,e){return re(),new Promise(n=>{var s,r;const a=document.createElement("div");a.className="scamshield-owa-link-backdrop",a.setAttribute("role","dialog"),a.setAttribute("aria-modal","true");const o=e.slice(0,5).map(i=>`<div class="scamshield-owa-link-reason">${B(i)}</div>`).join("");a.innerHTML=`
      <div class="scamshield-owa-link-card">
        <div class="scamshield-owa-link-title">🛡️ ScamShield — Suspicious Link</div>
        <div class="scamshield-owa-link-url">${B(t.slice(0,120))}${t.length>120?"…":""}</div>
        <div class="scamshield-owa-link-reasons">${o}</div>
        <div class="scamshield-owa-link-actions">
          <button class="scamshield-owa-link-btn scamshield-owa-link-btn--proceed">Proceed Anyway</button>
          <button class="scamshield-owa-link-btn scamshield-owa-link-btn--back">Go Back (Recommended)</button>
        </div>
      </div>
    `,(s=a.querySelector(".scamshield-owa-link-btn--back"))==null||s.addEventListener("click",()=>{a.remove(),n(!1)}),(r=a.querySelector(".scamshield-owa-link-btn--proceed"))==null||r.addEventListener("click",()=>{a.remove(),n(!0)}),a.addEventListener("click",i=>{i.target===a&&(a.remove(),n(!1))}),document.body.appendChild(a)})}class jt extends C{constructor(){super(...arguments),this.id="outlook",this.isEmailAdapter=!0,this.readingObserver=null,this.linkHandler=null}matches(e){try{const n=new URL(e).hostname;return n==="outlook.live.com"||n==="outlook.office.com"||n==="outlook.office365.com"||n.endsWith(".outlook.live.com")||n.endsWith(".outlook.office.com")||n.endsWith(".outlook.office365.com")}catch{return!1}}findInputElement(){return document.querySelector('div[aria-label="Message body"][contenteditable="true"]')??document.querySelector('div[aria-label="Message Body"][contenteditable="true"]')??document.querySelector('[contenteditable="true"][class*="dFCbN"]')??document.querySelector('.ms-TextField-field[contenteditable="true"]')??null}findSendButton(){var e;return document.querySelector('button[aria-label*="Send"]')??document.querySelector('button[title*="Send"]')??((e=document.querySelector('[data-icon-name="Send"]'))==null?void 0:e.closest("button"))??document.querySelector('[aria-label="Send (Ctrl+Enter)"]')??null}extractText(e){return e.innerText??e.textContent??""}setInputText(e){const n=this.findInputElement();n&&(n.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e))}installHooks(e){super.installHooks(e);const n=()=>{var o;return(o=e.onPaste)==null?void 0:o.call(e)},a=this.findInputElement();a&&a.addEventListener("paste",n),this.startReadingScanner(),this.installLinkInterceptor()}destroy(){var e;super.destroy(),(e=this.readingObserver)==null||e.disconnect(),this.readingObserver=null,this.linkHandler&&(document.removeEventListener("click",this.linkHandler,{capture:!0}),this.linkHandler=null)}startReadingScanner(){this.tryScanOpenEmail(),this.readingObserver=new MutationObserver(()=>{this.tryScanOpenEmail()}),this.readingObserver.observe(document.body,{subtree:!0,childList:!0})}tryScanOpenEmail(){this.tryScanOpenEmailAsync()}async tryScanOpenEmailAsync(){const e=document.querySelector('[aria-label="Message body"]')??document.querySelector(".ReadingPaneContents")??document.querySelector('[data-unique-id="MessageContent"]');if(!e||e.hasAttribute(se))return;e.setAttribute(se,"1");const n=qt();if(!n)return;const{subject:a,body:o,links:s}=n;if(!a&&!o)return;const r=window.location.hostname,i=Y(a,o),c=V(o,a,r),l=[];i.length>0&&l.push(`Urgency language: "${i[0]}"`),c&&l.push(`Email mentions '${c}' — verify the sender domain`);const d=s.slice(0,5);if(d.length===0)return;const y=(await Promise.all(d.map(g=>R(g,ae)))).reduce((g,b)=>b?g?b.score>g.score?b:g:b:g,null);if(!y||y.score<=30)return;const _=document.querySelector(".ms-ScrollablePane--contentContainer")??e.parentElement??e;Ht(_,y.score,y.label,[...l,...y.explanation.slice(0,2)])}installLinkInterceptor(){this.linkHandler=async e=>{const a=e.target.closest("a[href]");if(!a)return;const o=a.href;if(!o||!o.startsWith("http")||!(a.closest('[aria-label="Message body"]')!==null||a.closest(".ReadingPaneContents")!==null||a.closest('[data-unique-id="MessageContent"]')!==null))return;const r=X(o);if(!(r.isHttpOnly||r.typoSquatTarget!==null&&r.typoSquatDistance<=2||r.isIPAddress||r.hasSubdomainOfBrand||r.hasAtSymbol||r.hasSuspiciousPath))return;e.preventDefault(),e.stopImmediatePropagation();const c=await R(o,ae);if(!c){window.open(o,"_blank","noopener,noreferrer");return}await zt(o,c.explanation)&&window.open(o,"_blank","noopener,noreferrer")},document.addEventListener("click",this.linkHandler,{capture:!0})}}const Gt=[new ft,new bt,new vt,new _t,new Nt,new jt];function Ft(t){return Gt.find(e=>e.matches(t))??null}const Kt=Object.fromEntries(Object.entries({ext_name:{message:"ScamShield"},ext_description:{message:"Detect and prevent sensitive data from being sent to external AI tools"},header_subtitle:{message:"Data Protection"},theme_toggle_title:{message:"Switch theme"},tab_activity:{message:"Activity"},tab_prompts:{message:"Prompt Library"},status_checking:{message:"Checking…"},status_connected:{message:"Connected & Protected"},status_disconnected:{message:"Not connected — default settings"},badge_active:{message:"Active"},badge_na:{message:"N/A"},badge_company:{message:"Company"},section_today:{message:"Today's Activity"},stat_detected:{message:"Detected"},stat_blocked:{message:"Blocked"},stat_override:{message:"Override"},section_current_page:{message:"Current Page"},info_ai_tool:{message:"AI Tool"},info_protection:{message:"Protection"},current_tool_none:{message:"No AI tool"},section_recent:{message:"Recent Detections"},empty_no_detections:{message:"No detections yet."},empty_session_clean:{message:"Your session is clean."},action_blocked:{message:"Blocked"},action_override:{message:"Override"},action_warning:{message:"Warning"},section_connect:{message:"Optional: Connect enterprise dashboard"},input_url_placeholder:{message:"Dashboard URL (e.g. http://localhost:3000)"},input_token_placeholder:{message:"Auth Token"},btn_connect:{message:"Connect"},connect_standalone_hint:{message:"Not required in standalone mode — the extension works without a dashboard."},btn_open_dashboard:{message:"Open Dashboard"},section_company_library:{message:"Company Library"},section_my_prompts:{message:"My Prompts"},btn_new:{message:"New"},prompt_form_new:{message:"New Prompt"},prompt_form_edit:{message:"Edit Prompt"},prompt_title_placeholder:{message:"Title (e.g. 'Code Review Checklist')"},prompt_content_placeholder:{message:"Prompt text…"},btn_save:{message:"Save"},btn_cancel:{message:"Cancel"},btn_use:{message:"Use"},btn_edit_title:{message:"Edit"},btn_delete_title:{message:"Delete"},prompts_empty_line1:{message:"No personal prompts saved yet."},prompts_empty_line2:{message:"Click <strong>New</strong> to create your first prompt."},footer_tagline:{message:"Privacy-first AI Governance"},category_email:{message:"Email address"},category_phone:{message:"Phone number"},category_iban:{message:"IBAN"},category_swift_bic:{message:"SWIFT/BIC code"},category_credit_card:{message:"Credit card"},category_address:{message:"Postal address"},category_customer_id:{message:"Customer / order ID"},category_employee_id:{message:"Employee ID"},category_secret:{message:"Secret / API key"},category_hr_data:{message:"HR data"},category_custom_keyword:{message:"Restricted keyword"},category_email_risk:{message:"Email addresses are personal data under GDPR Art. 4 and must not be transmitted to external AI services without a legal basis."},category_email_action:{message:"Replace the address with a neutral phrase such as 'the user concerned' or 'colleague XY' — no real mail address."},category_phone_risk:{message:"Phone numbers allow direct identification of individuals and are subject to data protection rules."},category_phone_action:{message:"Remove the number or replace it with '[phone number]'. Describe the matter without a concrete sequence of digits."},category_iban_risk:{message:"IBAN numbers are highly sensitive banking data. Unauthorised disclosure can have civil and criminal consequences."},category_iban_action:{message:"Remove the IBAN completely. Use 'the account of the person concerned' without any account number instead."},category_swift_bic_risk:{message:"SWIFT/BIC codes identify banks in international wire transfers and can expose sensitive financial routing information."},category_swift_bic_action:{message:"Remove the SWIFT/BIC code. Refer to the bank or transfer route without including the concrete identifier."},category_credit_card_risk:{message:"Credit card data is subject to PCI-DSS compliance obligations. Transmitting it to external services is prohibited."},category_credit_card_action:{message:"Remove the card number. Describe the issue with 'the payment method' without any concrete digits."},category_address_risk:{message:"Postal addresses allow physical localisation of individuals and are protected data under GDPR."},category_address_action:{message:"Replace the address with 'customer address' or 'shipping address' — without street, ZIP, or city."},category_customer_id_risk:{message:"Customer and order numbers can be used to identify individuals or link data sets."},category_customer_id_action:{message:"Pseudonymise the ID (e.g. 'customer A', 'order #XYZ') or describe the case without a real reference number."},category_employee_id_risk:{message:"Employee numbers are internal identifiers and must not be shared with external services."},category_employee_id_action:{message:"Replace the number with a role description such as 'the employee concerned' or 'colleague from team X'."},category_secret_risk:{message:"API keys, passwords, and tokens grant access to systems. A compromise can lead to serious security incidents."},category_secret_action:{message:"Remove the secret immediately and rotate it in your system. Describe the issue without any concrete credentials."},category_hr_data_risk:{message:"Salary data, social security numbers, and other HR information are particularly sensitive data under GDPR Art. 9."},category_hr_data_action:{message:"Replace concrete HR data with generic descriptions ('salary range', 'person concerned') without real values."},category_custom_keyword_risk:{message:"This term has been classified as confidential by your organisation's compliance policies."},category_custom_keyword_action:{message:"Remove or rephrase the flagged term in line with your internal communication policies."},category_unknown:{message:"Sensitive data"},category_unknown_risk:{message:"This content was flagged as potentially sensitive by the compliance policy."},category_unknown_action:{message:"Review the flagged content and remove or rephrase any sensitive information before sending."},overlay_title_blocked:{message:"Transmission blocked"},overlay_title_warning:{message:"Sensitive data detected"},overlay_risk_critical:{message:"Critical risk"},overlay_risk_high:{message:"High risk"},overlay_risk_medium:{message:"Medium risk"},overlay_risk_low:{message:"Low risk"},overlay_risk_signals_label:{message:"Risk signals"},overlay_risk_score_title:{message:"Composite risk score"},overlay_default_block_message:{message:"This message contains restricted data and cannot be sent under your organisation's compliance policies."},overlay_default_warn_message:{message:"Your message contains potentially sensitive information. Please review it carefully before continuing."},overlay_why_blocked:{message:"Why was this blocked?"},overlay_section_detected_data:{message:"Detected data"},overlay_recommendation_label:{message:"Recommendation"},overlay_triggered_policies:{message:"Triggered policies"},overlay_redact_section_label:{message:"Cleaned version"},overlay_redact_hint:{message:"Sensitive parts have been replaced with placeholders. You can still adjust the text before sending."},overlay_redact_textarea_aria:{message:"Cleaned text"},overlay_btn_anonymize:{message:"Anonymise text"},overlay_btn_send_redacted:{message:"Send cleaned"},overlay_btn_back:{message:"Back & edit"},overlay_btn_override_send:{message:"Override & send"},overlay_btn_send_anyway:{message:"Send anyway"},overlay_btn_leak_replay:{message:"View Leak Replay"},overlay_lr_title:{message:"Leak Replay"},overlay_lr_subtitle:{message:"What would have been transmitted"},overlay_lr_back:{message:"Back"},overlay_lr_blocked_status:{message:"Blocked before transmission"},overlay_lr_what_exposed:{message:"What would have been exposed"},overlay_lr_privacy_note:{message:"Raw values shown in memory only. Nothing is stored or sent."},overlay_block_only_notice:{message:"Policy enforced — override not permitted"}}).map(([t,e])=>[t,e.message]));function u(t,e){var o,s;const n=(o=globalThis.chrome)==null?void 0:o.i18n,a=(s=n==null?void 0:n.getMessage)==null?void 0:s.call(n,t,e);return a||(Kt[t]??t)}const Wt={email:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',phone:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.15 12 19.79 19.79 0 0 1 1.08 3.18 2 2 0 0 1 3.07 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21 16l.92.92z"/></svg>',iban:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',swift_bic:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/><path d="M6 15h12"/></svg>',credit_card:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',address:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>',customer_id:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/><path d="M16 12h.01M12 12h.01M8 12h.01"/></svg>',employee_id:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',secret:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>',hr_data:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',custom_keyword:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'},Ut='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',Zt={secret:"#ef4444",credit_card:"#f97316",iban:"#f97316",swift_bic:"#eab308",hr_data:"#a855f7",email:"#3b82f6",phone:"#3b82f6",address:"#6366f1",employee_id:"#14b8a6",customer_id:"#14b8a6",custom_keyword:"#6b7280"};let M=null;function x(t){const e=document.createElement("div");return e.textContent=t,e.innerHTML}function Yt(t,e){var s,r;$();const n=t.map(i=>`
      <div class="acc-lr-item" style="--cat-accent:${Zt[i.category]??"#6b7280"}">
        <div class="acc-lr-item-header">
          <span class="acc-lr-item-icon">${Wt[i.category]??Ut}</span>
          <span class="acc-lr-item-exposure">${x(i.exposureType)}</span>
        </div>
        <div class="acc-lr-item-value-row">
          <code class="acc-lr-item-value">${x(i.maskedValue)}</code>
          <span class="acc-lr-item-blocked-chip">
            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            Blocked
          </span>
        </div>
        <p class="acc-lr-item-impact">${x(i.possibleImpact)}</p>
      </div>`).join(""),a=document.createElement("div");a.id="acc-lr-modal",a.className="acc-lr-backdrop",e==="light"&&a.setAttribute("data-theme","light"),a.setAttribute("role","dialog"),a.setAttribute("aria-modal","true"),a.setAttribute("aria-labelledby","acc-lr-title"),a.innerHTML=`
    <div class="acc-lr-card">

      <div class="acc-lr-header">
        <div class="acc-lr-header-left">
          <div class="acc-lr-header-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
          </div>
          <div>
            <h2 class="acc-lr-title" id="acc-lr-title">${x(u("overlay_lr_title"))}</h2>
            <p class="acc-lr-subtitle">${x(u("overlay_lr_subtitle")||"What would have been sent")}</p>
          </div>
        </div>
        <button class="acc-lr-close" id="acc-lr-close" aria-label="Close">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div class="acc-lr-status-bar">
        <div class="acc-lr-status-chip">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          ${x(u("overlay_lr_blocked_status"))}
        </div>
        <span class="acc-lr-item-count">${t.length} ${t.length===1?"data type":"data types"} intercepted</span>
      </div>

      <div class="acc-lr-section-label">${x(u("overlay_lr_what_exposed"))}</div>

      <div class="acc-lr-items">
        ${n}
      </div>

      <div class="acc-lr-footer">
        <div class="acc-lr-privacy">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          ${x(u("overlay_lr_privacy_note"))}
        </div>
      </div>

    </div>`,document.body.appendChild(a),requestAnimationFrame(()=>{a.classList.add("is-visible")}),(s=document.getElementById("acc-lr-close"))==null||s.focus(),(r=document.getElementById("acc-lr-close"))==null||r.addEventListener("click",$),a.addEventListener("click",i=>{i.target===a&&$()});const o=i=>{i.key==="Escape"&&$()};M=o,document.addEventListener("keydown",o)}function $(){const t=document.getElementById("acc-lr-modal");t&&(t.classList.remove("is-visible"),t.addEventListener("transitionend",()=>t.remove(),{once:!0}),setTimeout(()=>t.remove(),300)),M&&(document.removeEventListener("keydown",M),M=null)}const ie=new Set(["email","phone","iban","swift_bic","credit_card","address","customer_id","employee_id","secret","hr_data","custom_keyword"]);function ce(t){return ie.has(t)?u(`category_${t}`):u("category_unknown")}function Vt(t){return ie.has(t)?{risk:u(`category_${t}_risk`),action:u(`category_${t}_action`)}:{risk:u("category_unknown_risk"),action:u("category_unknown_action")}}const le={email:`<svg class="acc-overlay-tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2"/>
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
  </svg>`,phone:`<svg class="acc-overlay-tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.15 12
      19.79 19.79 0 0 1 1.08 3.18 2 2 0 0 1 3.07 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7
      2.81a2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45
      c.907.339 1.85.573 2.81.7A2 2 0 0 1 21 16l.92.92z"/>
  </svg>`,iban:`<svg class="acc-overlay-tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <rect x="2" y="5" width="20" height="14" rx="2"/>
    <line x1="2" y1="10" x2="22" y2="10"/>
  </svg>`,swift_bic:`<svg class="acc-overlay-tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <rect x="2" y="5" width="20" height="14" rx="2"/>
    <line x1="2" y1="10" x2="22" y2="10"/>
    <path d="M6 15h12"/>
  </svg>`,credit_card:`<svg class="acc-overlay-tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <rect x="2" y="5" width="20" height="14" rx="2"/>
    <line x1="2" y1="10" x2="22" y2="10"/>
  </svg>`,address:`<svg class="acc-overlay-tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>`,customer_id:`<svg class="acc-overlay-tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M20 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/>
    <path d="M16 12h.01M12 12h.01M8 12h.01"/>
  </svg>`,employee_id:`<svg class="acc-overlay-tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>`,secret:`<svg class="acc-overlay-tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0
      0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4"/>
  </svg>`,hr_data:`<svg class="acc-overlay-tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>`,custom_keyword:`<svg class="acc-overlay-tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/>
    <line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>`},de=`<svg class="acc-overlay-tag-icon" viewBox="0 0 24 24" fill="none"
  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="12" cy="12" r="10"/>
  <line x1="12" y1="8" x2="12" y2="12"/>
  <line x1="12" y1="16" x2="12.01" y2="16"/>
</svg>`,Jt=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  <line x1="12" y1="8" x2="12" y2="13"/>
  <circle cx="12" cy="16.5" r="0.6" fill="currentColor" stroke="none"/>
</svg>`,Xt=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  <line x1="9.5" y1="9.5" x2="14.5" y2="14.5"/>
  <line x1="14.5" y1="9.5" x2="9.5" y2="14.5"/>
</svg>`,Qt=`<svg class="acc-overlay-footer-icon" viewBox="0 0 24 24" fill="none"
  stroke="currentColor" stroke-width="2" stroke-linecap="round"
  stroke-linejoin="round" aria-hidden="true">
  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
</svg>`,en=`<svg class="acc-overlay-reasons-chevron" viewBox="0 0 24 24" fill="none"
  stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
  <polyline points="6 9 12 15 18 9"/>
</svg>`,tn=`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
  style="flex-shrink:0;">
  <path d="m15 4-1 1"/>
  <path d="m14 9 2-2"/>
  <path d="M10.5 3.5 9 5"/>
  <path d="m3 3 18 18"/>
  <path d="m3 21 4.5-4.5"/>
  <path d="M4.5 9 6 7.5"/>
  <path d="M9 4.5 7.5 6"/>
  <path d="m15 15-6-6"/>
</svg>`;let N=null;const nn={critical:"overlay_risk_critical",high:"overlay_risk_high",medium:"overlay_risk_medium",low:"overlay_risk_low"},ue={category_criticality:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',volume:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',category_correlation:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',destination_risk:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'};function an(t){var we,xe,Se,Ee,Ae,Ce,Te,Ie;T();const e=t.action==="block",n=e?"block":"warn",a=u(e?"overlay_title_blocked":"overlay_title_warning"),o=t.riskLevel?nn[t.riskLevel]??"overlay_risk_critical":e?"overlay_risk_critical":"overlay_risk_high",s=u(o),r=t.riskScore!=null?`${s} · ${t.riskScore}/100`:s,i=t.userMessage??u(e?"overlay_default_block_message":"overlay_default_warn_message"),c=t.riskSignals&&t.riskSignals.length>0?`
    <div class="acc-overlay-risk-signals">
      <div class="acc-overlay-risk-signals-label">${h(u("overlay_risk_signals_label"))}</div>
      ${t.riskSignals.map(m=>`
          <div class="acc-overlay-risk-signal-row">
            <span class="acc-overlay-risk-signal-icon">${ue[m.signal]??ue.category_criticality}</span>
            <span class="acc-overlay-risk-signal-desc">${h(m.description)}</span>
            <span class="acc-overlay-risk-signal-pts">+${m.weight}</span>
          </div>`).join("")}
    </div>`:"",l=t.riskScore!=null?`
    <div class="acc-overlay-score-bar" title="${h(u("overlay_risk_score_title"))}">
      <div class="acc-overlay-score-bar-fill" style="width:${t.riskScore}%"></div>
    </div>`:"",d=l?`
    <div class="acc-overlay-section-label">${h(u("overlay_risk_score_label")||"Risk Assessment")}</div>
    ${l}`:"",p=t.categories.map(m=>{const f=le[m]??de,w=h(ce(m));return`<span class="acc-overlay-tag">${f}${w}</span>`}).join(""),y=t.categories.length?`
    <div class="acc-overlay-reasons">
      <button class="acc-overlay-reasons-toggle" aria-expanded="false" id="acc-reasons-toggle">
        ${h(u("overlay_why_blocked"))}
        ${en}
      </button>
      <div class="acc-overlay-reasons-body" id="acc-reasons-body">
        ${t.categories.map(m=>{const f=Vt(m),w=h(ce(m));return`
            <div class="acc-overlay-explanation">
              <div class="acc-overlay-explanation-header">
                ${le[m]??de}
                <span>${w}</span>
              </div>
              <p class="acc-overlay-explanation-risk">${h(f.risk)}</p>
              <div class="acc-overlay-explanation-action">
                <span class="acc-overlay-explanation-action-label">${h(u("overlay_recommendation_label"))}</span>
                ${h(f.action)}
              </div>
            </div>`}).join("")}
        ${c}
        ${t.reasons.length?`
          <div class="acc-overlay-policy-reasons">
            <span class="acc-overlay-policy-reasons-label">${h(u("overlay_triggered_policies"))}</span>
            <ul>${t.reasons.map(m=>`<li>${h(m)}</li>`).join("")}</ul>
          </div>`:""}
      </div>
    </div>`:"",_={safe:"✅",data_leakage:"💧",credential_theft:"🔑",scam_form:"🎣",suspicious_link:"🔗"},g=t.aiRisk&&t.aiRisk.label!=="safe"?`
    <div class="acc-overlay-ai-panel">
      <div class="acc-overlay-section-label">AI Analysis</div>
      <div class="acc-overlay-ai-row">
        <span class="acc-overlay-ai-icon">${_[t.aiRisk.label]??"⚠️"}</span>
        <span class="acc-overlay-ai-label">${h(t.aiRisk.label.replace(/_/g," "))}</span>
        <span class="acc-overlay-ai-score">${Math.round(t.aiRisk.score)}/100</span>
        <span class="acc-overlay-ai-confidence">(${Math.round(t.aiRisk.confidence*100)}% confidence)</span>
      </div>
      ${t.aiRisk.explanation.length>0?`<ul class="acc-overlay-ai-explanations">${t.aiRisk.explanation.map(m=>`<li>${h(m)}</li>`).join("")}</ul>`:""}
    </div>`:"",b=!!t.originalText&&!!((we=t.matches)!=null&&we.length),v=b?`
    <div class="acc-overlay-redact" id="acc-overlay-redact" style="display:none;">
      <div class="acc-overlay-section-label">${h(u("overlay_redact_section_label"))}</div>
      <p class="acc-overlay-redact-hint">
        ${h(u("overlay_redact_hint"))}
      </p>
      <textarea class="acc-overlay-redact-textarea" id="acc-overlay-redact-text" rows="5"
        aria-label="${h(u("overlay_redact_textarea_aria"))}"></textarea>
    </div>`:"",A=b?`
    <button class="acc-overlay-btn acc-overlay-btn--redact" id="acc-overlay-anonymize">
      ${tn}
      ${h(u("overlay_btn_anonymize"))}
    </button>
    <button class="acc-overlay-btn acc-overlay-btn--send-redacted" id="acc-overlay-send-redacted"
      style="display:none;">
      ${h(u("overlay_btn_send_redacted"))}
    </button>`:"",_e=t.leakPreview&&t.leakPreview.length>0?`<button class="acc-overlay-btn acc-overlay-btn--leak-replay" id="acc-overlay-leak-replay">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg>
        ${h(u("overlay_btn_leak_replay"))}
      </button>`:"",K=t.allowOverride!==!1,Ln=e?`
    ${A}
    <div class="acc-overlay-actions-row">
      <button class="acc-overlay-btn acc-overlay-btn--block" id="acc-overlay-back">
        ${h(u("overlay_btn_back"))}
      </button>
      ${K?`<button class="acc-overlay-btn acc-overlay-btn--override" id="acc-overlay-continue">
             ${h(u("overlay_btn_override_send"))}
           </button>`:`<div class="acc-overlay-block-only-notice">
             <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="9.5" y1="9.5" x2="14.5" y2="14.5"/><line x1="14.5" y1="9.5" x2="9.5" y2="14.5"/></svg>
             ${h(u("overlay_block_only_notice"))}
           </div>`}
    </div>`:`
    ${A}
    <div class="acc-overlay-actions-row">
      <button class="acc-overlay-btn acc-overlay-btn--secondary" id="acc-overlay-back">
        ${h(u("overlay_btn_back"))}
      </button>
      <button class="acc-overlay-btn acc-overlay-btn--warn" id="acc-overlay-continue">
        ${h(u("overlay_btn_send_anyway"))}
      </button>
    </div>`,k=document.createElement("div");k.id="acc-overlay",k.className="acc-overlay-backdrop",k.setAttribute("role","dialog"),k.setAttribute("aria-modal","true"),k.setAttribute("aria-labelledby","acc-overlay-title"),t.theme==="light"&&k.setAttribute("data-theme","light"),k.innerHTML=`
    <div class="acc-overlay-card acc-overlay-card--${n}">

      <div class="acc-overlay-bar"></div>

      <div class="acc-overlay-hero">
        <div class="acc-overlay-icon-wrap">
          <div class="acc-overlay-icon-glow"></div>
          <div class="acc-overlay-icon">${e?Xt:Jt}</div>
        </div>
        <div class="acc-overlay-risk">
          <span class="acc-overlay-risk-dot"></span>
          ${h(r)}
        </div>
        <h2 class="acc-overlay-title" id="acc-overlay-title">${h(a)}</h2>
        <p class="acc-overlay-message">${h(i)}</p>
      </div>

      <div class="acc-overlay-body">
        ${d}
        ${p?`
          <div class="acc-overlay-section-label">${h(u("overlay_section_detected_data"))}</div>
          <div class="acc-overlay-categories">${p}</div>
        `:""}
        ${y}
        ${g}
        ${v}
      </div>

      <div class="acc-overlay-actions">
        ${_e}
        ${Ln}
      </div>

      <div class="acc-overlay-footer">
        ${Qt}
        ScamShield
      </div>

    </div>`,document.body.appendChild(k),(xe=document.getElementById("acc-overlay-back"))==null||xe.focus(),(Se=document.getElementById("acc-reasons-toggle"))==null||Se.addEventListener("click",()=>{const m=document.getElementById("acc-reasons-toggle"),f=document.getElementById("acc-reasons-body"),w=m.getAttribute("aria-expanded")==="true";m.setAttribute("aria-expanded",String(!w)),f.classList.toggle("is-open",!w)}),(Ee=document.getElementById("acc-overlay-back"))==null||Ee.addEventListener("click",()=>{var m;T(),(m=t.onGoBack)==null||m.call(t)}),(Ae=document.getElementById("acc-overlay-continue"))==null||Ae.addEventListener("click",()=>{var m;T(),(m=t.onContinue)==null||m.call(t)}),b&&((Ce=document.getElementById("acc-overlay-anonymize"))==null||Ce.addEventListener("click",()=>{const m=at(t.originalText,t.matches),f=document.getElementById("acc-overlay-redact-text");f.value=m,document.getElementById("acc-overlay-redact").style.display="block",document.getElementById("acc-overlay-anonymize").style.display="none",document.getElementById("acc-overlay-send-redacted").style.display="flex",f.focus()}),(Te=document.getElementById("acc-overlay-send-redacted"))==null||Te.addEventListener("click",()=>{var w;const f=document.getElementById("acc-overlay-redact-text").value;T(),(w=t.onSendRedacted)==null||w.call(t,f)})),k.addEventListener("click",m=>{var f;m.target===k&&(T(),(f=t.onGoBack)==null||f.call(t))}),(Ie=document.getElementById("acc-overlay-leak-replay"))==null||Ie.addEventListener("click",()=>{var m;(m=t.leakPreview)!=null&&m.length&&Yt(t.leakPreview,t.theme)});const ke=m=>{var f;m.key==="Escape"&&(T(),(f=t.onGoBack)==null||f.call(t))};N=ke,document.addEventListener("keydown",ke)}function T(){var t;(t=document.getElementById("acc-overlay"))==null||t.remove(),N&&(document.removeEventListener("keydown",N),N=null)}function h(t){const e=document.createElement("div");return e.textContent=t,e.innerHTML}const on=["paypal","amazon","google","microsoft","apple","facebook","instagram","twitter","netflix","bank of america","wells fargo","chase","citibank","absa","fnb","nedbank","standard bank","capitec","discovery","sanlam","old mutual","sars","home affairs","dhl","fedex","ups","usps","post office"],rn=[/your account (has been|will be) (suspended|locked|closed|terminated)/i,/verify (your|account|identity|details) (immediately|now|urgently)/i,/unusual (activity|sign-?in|access) detected/i,/action required/i,/limited time/i,/expires? (in|within) \d+ (hours?|minutes?|days?)/i,/confirm (your|account|identity|details)/i,/security (alert|warning|notice)/i,/unauthori[sz]ed (access|activity|login)/i,/your (account|card|payment) (has been|was) (flagged|suspended|blocked)/i,/click here (immediately|now|urgently)/i,/update (your|billing|payment|account) (information|details)/i,/congratulations? you (have|'ve) (won|been selected)/i];function sn(t=1500){var s;const e=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode(r){const i=r.parentElement;if(!i)return NodeFilter.FILTER_REJECT;const c=getComputedStyle(i);return c.display==="none"||c.visibility==="hidden"||["SCRIPT","STYLE","NOSCRIPT"].includes(i.tagName)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}}),n=[];let a=0,o;for(;(o=e.nextNode())&&a<t;){const r=(s=o.textContent)==null?void 0:s.trim();r&&r.length>2&&(n.push(r),a+=r.length)}return n.join(" ").slice(0,t)}function cn(){const t=new Set;return document.querySelectorAll("label").forEach(e=>{var a;const n=(a=e.textContent)==null?void 0:a.trim();n&&t.add(n.toLowerCase())}),document.querySelectorAll("input[placeholder]").forEach(e=>{var a;const n=(a=e.placeholder)==null?void 0:a.trim();n&&t.add(n.toLowerCase())}),document.querySelectorAll("[aria-label]").forEach(e=>{var a;const n=(a=e.getAttribute("aria-label"))==null?void 0:a.trim();n&&t.add(n.toLowerCase())}),Array.from(t)}function ln(){return Array.from(new Set(Array.from(document.querySelectorAll("input")).map(t=>t.type||"text")))}function dn(){const t=[];return document.querySelectorAll("button, input[type='submit'], a[role='button']").forEach(e=>{var a,o;const n=((a=e.textContent)==null?void 0:a.trim())||((o=e.value)==null?void 0:o.trim());n&&n.length<80&&t.push(n)}),t.slice(0,20)}function un(){return Array.from(document.querySelectorAll("a[href]")).map(t=>t.href).filter(t=>t.startsWith("http")).slice(0,50)}function mn(t){const e=t.toLowerCase();return on.filter(n=>e.includes(n))}function pn(t){return rn.filter(e=>e.test(t)).map(e=>e.source)}function hn(){const t=["password","tel","email"],e=/ssn|social.?security|passport|id.?number|tax|cvv|credit|debit|card.?number|account.?number/i;for(const n of document.querySelectorAll("input"))if(t.includes(n.type)||e.test(n.name+" "+n.id+" "+n.placeholder))return!0;return!1}function yn(){const t=document.querySelectorAll("form");for(const e of t){const n=e.querySelector("input[type='password']"),a=e.querySelector("input[type='text'], input[type='email']");if(n&&a)return!0}return!1}function gn(){var n;const t=/credit.?card|debit.?card|card.?number|cvv|cvc|expiry|billing/i,e=((n=document.querySelector("form"))==null?void 0:n.textContent)||"";return t.test(e)}function fn(){var a;const t=sn(),e=window.location.href,n=window.location.hostname;return{url:e,hostname:n,title:document.title,textSnippet:t,formLabels:cn(),inputTypes:ln(),buttonTexts:dn(),linkHrefs:un(),detectedBrands:mn(t+" "+document.title),urgencyPhrases:pn(t),hasSensitiveInputs:hn(),hasPasswordField:!!document.querySelector("input[type='password']"),hasLoginForm:yn(),hasPaymentForm:gn(),metaDescription:((a=document.querySelector('meta[name="description"]'))==null?void 0:a.content)||"",collectedAt:Date.now()}}const me=new Set(["password","tel","ssn","cc-number"]),pe=/password|passwd|ssn|social.?security|cvv|cvc|card.?num|account/i;let q=Date.now(),he=!1;function bn(t){if(he)return;he=!0,document.addEventListener("submit",H,{capture:!0}),document.addEventListener("click",vn,{capture:!0}),document.addEventListener("paste",_n,{capture:!0}),new MutationObserver(()=>{}).observe(document.body,{childList:!0,subtree:!0})}async function H(t){const e=t.target;if(!e||e.tagName!=="FORM")return;const n={type:"form-submit",url:window.location.href,formData:kn(e),sensitiveFieldsPresent:wn(e),timeSincePageLoad:Date.now()-q};if(!n.sensitiveFieldsPresent)return;t.preventDefault(),t.stopImmediatePropagation(),xn();const a=await z(n);Sn(),a.shouldBlock?L(a,()=>{e.removeEventListener("submit",H),e.submit()}):a.shouldWarn?L(a,()=>{e.removeEventListener("submit",H),e.submit()}):e.submit()}async function vn(t){const e=t.composedPath().find(i=>i.tagName==="A");if(!e)return;const n=e.href;if(!n||!n.startsWith("http"))return;const a=window.location.origin,o=new URL(n).origin;if(a===o)return;const s={type:"link-click",url:window.location.href,targetUrl:n,sensitiveFieldsPresent:!1,timeSincePageLoad:Date.now()-q};t.preventDefault(),t.stopImmediatePropagation();const r=await z(s);r.shouldBlock?L(r,()=>window.location.assign(n)):r.shouldWarn?L(r,()=>window.location.assign(n)):window.location.assign(n)}function _n(t){const e=t.target;if(!e||!(me.has(e.type)||pe.test(e.name+" "+e.id)))return;const a={type:"paste",url:window.location.href,sensitiveFieldsPresent:!0,timeSincePageLoad:Date.now()-q};z(a).catch(()=>{})}function kn(t){const e={};for(const n of t.elements){const a=n,o=a.name||a.id||a.type;o&&(e[o]=a.type)}return e}function wn(t){for(const e of t.elements){const n=e;if(me.has(n.type)||pe.test(n.name+" "+n.id))return!0}return!1}async function z(t){return new Promise(e=>{chrome.runtime.sendMessage({type:"ASSESS_RISK",payload:t},n=>{chrome.runtime.lastError||!n?e({score:30,level:"low",reasons:[{code:"assessment-failed",label:"Could not complete security check",score:30}],shouldBlock:!1,shouldWarn:!0,attackType:null}):e(n)})})}function xn(t){const e=document.createElement("div");e.id="__scamshield_checking__",e.style.cssText=`
    position: fixed; top: 16px; right: 16px; z-index: 2147483647;
    background: #1a1a2e; color: #e0e0e0; padding: 12px 20px;
    border-radius: 8px; font-size: 14px; font-family: system-ui, sans-serif;
    box-shadow: 0 4px 20px rgba(0,0,0,0.4);
    display: flex; align-items: center; gap: 10px;
  `,e.innerHTML=`
    <span style="display:inline-block;width:16px;height:16px;border:2px solid #4fc3f7;
    border-top-color:transparent;border-radius:50%;animation:scamshield-spin 0.8s linear infinite"></span>
    ScamShield is checking this page…
  `;const n=document.createElement("style");n.textContent="@keyframes scamshield-spin{to{transform:rotate(360deg)}}",document.head.appendChild(n),document.body.appendChild(e)}function Sn(){var t;(t=document.getElementById("__scamshield_checking__"))==null||t.remove()}function L(t,e){var i,c,l;(i=document.getElementById("__scamshield_overlay__"))==null||i.remove();const a={critical:"#ef4444",high:"#f97316",medium:"#eab308",low:"#3b82f6",safe:"#22c55e"}[t.level]??"#f97316",o=t.attackType?`<span style="background:${a}22;color:${a};border:1px solid ${a}44;
       padding:2px 10px;border-radius:99px;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px">
       ${t.attackType}</span>`:"",s=t.reasons.slice(0,5).map(d=>`<li style="margin:6px 0;padding:8px 12px;background:#ffffff08;border-radius:6px;
               border-left:3px solid ${a}">
               <strong style="color:#f0f0f0;font-size:13px">${d.label}</strong>
             </li>`).join(""),r=document.createElement("div");r.id="__scamshield_overlay__",r.style.cssText=`
    position: fixed; inset: 0; z-index: 2147483647;
    background: rgba(0, 0, 0, 0.75); backdrop-filter: blur(4px);
    display: flex; align-items: center; justify-content: center;
    font-family: system-ui, -apple-system, sans-serif;
  `,r.innerHTML=`
    <div style="background:#0f0f23;color:#e0e0e0;border-radius:16px;
                border:1px solid ${a}44;box-shadow:0 0 0 1px ${a}22, 0 24px 64px rgba(0,0,0,0.6);
                max-width:480px;width:90%;padding:32px;position:relative">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
        <div style="width:44px;height:44px;border-radius:12px;background:${a}22;
                    display:flex;align-items:center;justify-content:center;flex-shrink:0">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${a}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
          </svg>
        </div>
        <div>
          <div style="font-size:18px;font-weight:700;color:#ffffff">
            ${t.level==="critical"?"⛔ Blocked":"⚠️ Scam Warning"}
          </div>
          <div style="font-size:13px;color:#9ca3af;margin-top:2px">
            Risk score: <strong style="color:${a}">${t.score}/100</strong>
            &nbsp;${o}
          </div>
        </div>
      </div>

      <p style="font-size:14px;color:#d1d5db;margin:0 0 16px">
        ScamShield detected the following threats on this page:
      </p>
      <ul style="list-style:none;padding:0;margin:0 0 24px">${s}</ul>

      <div style="display:flex;gap:12px">
        <button id="__ss_block__" style="flex:1;background:${a};color:#fff;
          border:none;border-radius:8px;padding:12px;font-size:14px;font-weight:600;
          cursor:pointer;transition:opacity 0.2s">
          ${t.shouldBlock?"Go Back to Safety":"Leave This Page"}
        </button>
        ${t.shouldBlock?"":`
        <button id="__ss_proceed__" style="flex:1;background:#ffffff14;color:#9ca3af;
          border:1px solid #ffffff20;border-radius:8px;padding:12px;font-size:14px;
          cursor:pointer;transition:background 0.2s">
          Proceed Anyway
        </button>`}
      </div>

      <p style="font-size:11px;color:#6b7280;margin:16px 0 0;text-align:center">
        ScamShield Guard — protecting you from online scams
      </p>
    </div>
  `,document.body.appendChild(r),(c=r.querySelector("#__ss_block__"))==null||c.addEventListener("click",()=>{r.remove(),history.back()}),(l=r.querySelector("#__ss_proceed__"))==null||l.addEventListener("click",()=>{r.remove(),e()})}const ye="0.3.0",En=3e3,ge={policies:[],customPatterns:[],settings:{storeRedactedPreview:!1,enabledTools:["chatgpt","claude","gemini","perplexity","gmail","outlook"]}};let S=null,E=null,j="dark",fe=!1;async function be(){const t=window.location.href,e=Ft(t);if(!e){ve();return}E=e,j=(await chrome.storage.local.get("theme")).theme==="light"?"light":"dark",S=await An(),In(e.id,window.location.hostname);const a={toolId:e.id,domain:window.location.hostname,onBeforeSend:o=>Cn(o,e.id),onPaste:()=>{}};e.installHooks(a),fe=!0,ve()}function ve(){try{const t=fn();chrome.runtime.sendMessage({type:"PAGE_CONTEXT",payload:t}).catch(()=>{}),bn((e,n)=>{(n.shouldWarn||n.shouldBlock)&&L(n,()=>{})})}catch(t){console.error("[ScamShield] Failed to initialize scam detection:",t)}}async function An(){const t=new Promise(n=>{chrome.runtime.sendMessage({type:"GET_CONFIG"},a=>{n((a==null?void 0:a.config)??ge)})}),e=new Promise(n=>{setTimeout(()=>n(ge),En)});return Promise.race([t,e])}async function Cn(t,e){if(!fe||!E)return{allowed:!0};const n=Xe(t,(S==null?void 0:S.customPatterns)??[],[]);if(n.matches.length===0)return{allowed:!0};const a=lt(n,e),o=ot(n,(S==null?void 0:S.policies)??[],e),s=Tn(o.finalAction,a.recommendation),r=gt(n.matches),i=new Set(["secret","credit_card","iban"]),c=!(a.level==="critical"&&n.categories.some(l=>i.has(l)));return s==="allow"?{allowed:!0}:new Promise(l=>{an({action:s,categories:n.categories,reasons:o.reasons,userMessage:o.userMessage,originalText:t,matches:n.matches,theme:j,riskScore:a.score,riskLevel:a.level,riskSignals:a.signals,leakPreview:r,allowOverride:c,aiRisk:void 0,onContinue:()=>{F(e,"allow_after_warning",n.categories,n.severityScore,o.matchedPolicyIds,a),G(e,n.categories,n.matches.length,t.length,a,o,"allow_after_warning"),l({allowed:!0,action:"warn",result:o})},onGoBack:()=>{const d=s==="block"?"block":"warn";F(e,d,n.categories,n.severityScore,o.matchedPolicyIds,a),G(e,n.categories,n.matches.length,t.length,a,o,d),l({allowed:!1,action:s,result:o})},onSendRedacted:d=>{E==null||E.setInputText(d),F(e,"allow_after_warning",n.categories,n.severityScore,o.matchedPolicyIds,a),G(e,n.categories,n.matches.length,t.length,a,o,"allow_after_warning"),l({allowed:!0,action:s,result:o})}})})}function Tn(t,e){return t==="block"||e==="block"?"block":t==="warn"||e==="warn"?"warn":"allow"}function In(t,e){chrome.runtime.sendMessage({type:"USAGE_EVENT",payload:{toolId:t,domain:e,timestamp:new Date().toISOString(),clientVersion:ye,browser:navigator.userAgent}})}function G(t,e,n,a,o,s,r){const i=mt({toolId:t,domain:window.location.hostname,categories:e,matchCount:n,originalTextLength:a,riskResult:o,policyResult:s,actionTaken:r});chrome.runtime.sendMessage({type:"REPLAY_RECORD",payload:i})}function F(t,e,n,a,o,s){chrome.runtime.sendMessage({type:"INCIDENT",payload:{toolId:t,domain:window.location.hostname,actionTaken:e,categories:n,severityScore:a,matchedPolicyIds:o,riskScore:s==null?void 0:s.score,riskLevel:s==null?void 0:s.level,timestamp:new Date().toISOString(),clientVersion:ye,browser:navigator.userAgent}})}chrome.runtime.onMessage.addListener((t,e,n)=>{if(t.type==="INSERT_PROMPT")return E?(E.setInputText(t.payload.content),n({success:!0})):n({success:!1,reason:"No active adapter"}),!0;if(t.type==="RISK_UPDATED"){t.payload;return}}),chrome.storage.onChanged.addListener((t,e)=>{e==="local"&&t.theme&&(j=t.theme.newValue==="light"?"light":"dark")}),document.readyState==="loading"?document.addEventListener("DOMContentLoaded",be):be()})();
