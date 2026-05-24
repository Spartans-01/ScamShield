<<<<<<< Updated upstream
(function(){"use strict";const Y=new Set(["example.com","example.org","example.net","example.edu","test.com","test.de","test.org","test.net"]);function Te(n){const e=n.indexOf("@");if(e===-1)return!1;const t=n.slice(0,e).toLowerCase(),a=n.slice(e+1).toLowerCase();if(t==="test"||Y.has(a))return!1;for(const o of Y)if(a.endsWith(`.${o}`))return!1;return!0}const Ie={id:"email-address",category:"email",name:"Email Address",pattern:/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,severity:40,validate:Te},Le={id:"phone-number",category:"phone",name:"Phone Number",pattern:/(?:\+?\d{1,3}[\s.-]?)?\(?\d{2,4}\)?[\s.-]?\d{3,4}[\s.-]?\d{3,4}/g,severity:30},Re={id:"iban",category:"iban",name:"IBAN",pattern:/\b[A-Z]{2}\d{2}[\s]?[\dA-Z]{4}[\s]?(?:[\dA-Z]{4}[\s]?){1,7}[\dA-Z]{1,4}\b/g,severity:70},Pe=new Set(["AD","AE","AF","AG","AI","AL","AM","AO","AQ","AR","AS","AT","AU","AW","AX","AZ","BA","BB","BD","BE","BF","BG","BH","BI","BJ","BL","BM","BN","BO","BQ","BR","BS","BT","BV","BW","BY","BZ","CA","CC","CD","CF","CG","CH","CI","CK","CL","CM","CN","CO","CR","CU","CV","CW","CX","CY","CZ","DE","DJ","DK","DM","DO","DZ","EC","EE","EG","EH","ER","ES","ET","FI","FJ","FK","FM","FO","FR","GA","GB","GD","GE","GF","GG","GH","GI","GL","GM","GN","GP","GQ","GR","GS","GT","GU","GW","GY","HK","HM","HN","HR","HT","HU","ID","IE","IL","IM","IN","IO","IQ","IR","IS","IT","JE","JM","JO","JP","KE","KG","KH","KI","KM","KN","KP","KR","KW","KY","KZ","LA","LB","LC","LI","LK","LR","LS","LT","LU","LV","LY","MA","MC","MD","ME","MF","MG","MH","MK","ML","MM","MN","MO","MP","MQ","MR","MS","MT","MU","MV","MW","MX","MY","MZ","NA","NC","NE","NF","NG","NI","NL","NO","NP","NR","NU","NZ","OM","PA","PE","PF","PG","PH","PK","PL","PM","PN","PR","PS","PT","PW","PY","QA","RE","RO","RS","RU","RW","SA","SB","SC","SD","SE","SG","SH","SI","SJ","SK","SL","SM","SN","SO","SR","SS","ST","SV","SX","SY","SZ","TC","TD","TF","TG","TH","TJ","TK","TL","TM","TN","TO","TR","TT","TV","TW","TZ","UA","UG","UM","US","UY","UZ","VA","VC","VE","VG","VI","VN","VU","WF","WS","YE","YT","ZA","ZM","ZW"]);function Be(n){return Pe.has(n.slice(4,6))}const Me={id:"swift-bic",category:"swift_bic",name:"SWIFT/BIC Code",pattern:/\b[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}(?:[A-Z0-9]{3})?\b/g,severity:70,validate:Be};function $e(n){const e=n.replace(/\D/g,"");if(e.length<13||e.length>19)return!1;let t=0,a=!1;for(let o=e.length-1;o>=0;o--){let i=parseInt(e[o],10);a&&(i*=2,i>9&&(i-=9)),t+=i,a=!a}return t%10===0}const De=new Set(["4111111111111111","4242424242424242","4000056655665556","4000000000000002","5555555555554444","5200828282828210","5105105105105100","2223003122003222","378282246310005","371449635398431","6011111111111117","6011000990139424","3530111333300000","3566002020360505","6304000000000000"]);function Oe(n){const e=n.replace(/\D/g,"");return De.has(e)?!1:$e(n)}const Ne={id:"credit-card",category:"credit_card",name:"Credit Card Number",pattern:/\b(?:\d{4}[\s-]?){3}\d{1,4}\b/g,severity:80,validate:Oe},qe=[{id:"secret-api-key-generic",category:"secret",name:"Generic API Key",pattern:/(?:api[_-]?key|apikey|api[_-]?secret|api[_-]?token)\s*[:=]\s*["']?([a-zA-Z0-9_\-]{16,})["']?/gi,severity:90},{id:"secret-aws-key",category:"secret",name:"AWS Access Key",pattern:/\b(?:AKIA|ABIA|ACCA|ASIA)[0-9A-Z]{16}\b/g,severity:95},{id:"secret-bearer-token",category:"secret",name:"Bearer Token",pattern:/Bearer\s+[a-zA-Z0-9_\-.]{20,}/g,severity:85},{id:"secret-private-key",category:"secret",name:"Private Key",pattern:/-----BEGIN\s(?:RSA\s)?PRIVATE\sKEY-----/g,severity:95},{id:"secret-password",category:"secret",name:"Password Assignment",pattern:/(?:password|passwd|pwd)\s*[:=]\s*["']?([^\s"']{8,})["']?/gi,severity:80},{id:"secret-jwt",category:"secret",name:"JWT Token",pattern:/\beyJhbGci[A-Za-z0-9_-]*\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g,severity:85}],He={id:"postal-address",category:"address",name:"Postal Address",pattern:/\b\d{1,5}\s+[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s.'-]{2,40},?\s*\d{4,5}\s+[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s-]{2,30}\b/g,severity:50},ze={id:"postal-address-de",category:"address",name:"German Postal Address",pattern:/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s.'-]{2,40}\s+\d{1,5}[a-zA-Z]?,?\s*\d{5}\s+[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s-]{2,30}/g,severity:50},je=[{id:"hr-salary",category:"hr_data",name:"Salary Information",pattern:/(?:salary|gehalt|compensation|vergütung|lohn)\s*[:=]?\s*[\d.,]+\s*(?:€|EUR|USD|\$|k)?/gi,severity:60},{id:"hr-ssn",category:"hr_data",name:"Social Security / Tax ID",pattern:/(?:sozialversicherungsnummer|steuer-?id|tax\s*id|ssn|sv-?nummer)\s*[:=]?\s*[\d\s/-]{6,}/gi,severity:75}],Ue={id:"employee-id",category:"employee_id",name:"Employee Identifier",pattern:/(?:employee[_\s-]?id|mitarbeiter[_\s-]?nr|personal[_\s-]?nummer)\s*[:=]?\s*[A-Z0-9-]{3,}/gi,severity:40},Fe={id:"customer-id",category:"customer_id",name:"Customer / Order ID",pattern:/(?:customer[_\s-]?id|kunden[_\s-]?nr|order[_\s-]?id|bestell[_\s-]?nr|ticket[_\s-]?id)\s*[:=]?\s*[A-Z0-9-]{3,}/gi,severity:35},Ge=[{id:"ctx-password-de",category:"secret",name:"Passwort (natürliche Sprache, DE)",pattern:new RegExp(`(?<=(?:mein\\s+passwort|das\\s+passwort|passwort\\s+lautet?|passwort\\s+ist)\\s+)["']?\\S{6,}["']?`,"gi"),severity:80},{id:"ctx-password-en",category:"secret",name:"Password (natural language, EN)",pattern:new RegExp(`(?<=(?:my\\s+password|the\\s+password|password\\s+is|login\\s+password\\s+is)\\s+)["']?\\S{6,}["']?`,"gi"),severity:80},{id:"ctx-api-key-de",category:"secret",name:"API-Schlüssel (natürliche Sprache, DE)",pattern:new RegExp(`(?<=(?:(?:mein|der|unser)\\s+)?api[_\\s-]?(?:key|schlüssel|token)\\s+(?:ist|lautet?|:)\\s*)["']?[a-zA-Z0-9_\\-\\.]{8,}["']?`,"gi"),severity:85},{id:"ctx-api-key-en",category:"secret",name:"API Key (natural language, EN)",pattern:new RegExp(`(?<=(?:my|the|our)\\s+api[_\\s-]?(?:key|token)\\s+(?:is|:)\\s*)["']?[a-zA-Z0-9_\\-\\.]{8,}["']?`,"gi"),severity:85},{id:"ctx-token-natural",category:"secret",name:"Token (natürliche Sprache)",pattern:new RegExp(`(?<=(?:(?:mein|der|the|my)\\s+)?(?:access[_\\s-]?token|auth[_\\s-]?token|bearer[_\\s-]?token)\\s+(?:ist|lautet?|is|:)\\s*)["']?[a-zA-Z0-9_\\-\\.]{12,}["']?`,"gi"),severity:85},{id:"ctx-connection-string",category:"secret",name:"Connection String with Credentials",pattern:/(?:postgresql|mysql|mongodb(?:\+srv)?|redis|mssql|jdbc:[a-z]+):\/\/[^:@\s]+:[^@\s]{4,}@[^\s"']+/gi,severity:90},{id:"ctx-env-secret",category:"secret",name:"Environment Variable Secret",pattern:/\b(?:SECRET|PRIVATE_KEY|ACCESS_KEY|AUTH_TOKEN|API_TOKEN|DATABASE_(?:PASSWORD|PASS)|DB_PASS(?:WORD)?|ENCRYPTION_KEY|SIGNING_KEY|JWT_SECRET|SESSION_SECRET|OAUTH_SECRET|WEBHOOK_SECRET|STRIPE_(?:SECRET|KEY)|SENDGRID_KEY|TWILIO_(?:TOKEN|SID))\s*=\s*["']?[^\s"']{4,}["']?/g,severity:90}],H=[Ie,Le,Re,Me,Ne,...qe,...Ge,He,ze,...je,Ue,Fe];function Ke(n){const e=n.filter(s=>s.start!==void 0&&s.end!==void 0),t=n.filter(s=>s.start===void 0||s.end===void 0);if(e.length<=1)return n;const a=s=>{const r=H.find(c=>c.id===s.ruleId);return((r==null?void 0:r.severity)??30)*(s.confidence??.8)},o=[...e].sort((s,r)=>{const c=a(r)-a(s);return c!==0?c:r.end-r.start-(s.end-s.start)}),i=[];for(const s of o)i.some(c=>s.start<c.end&&s.end>c.start)||i.push(s);return[...i,...t]}const We=.3,Ze=[/\b(?:z\.?\s?[Bb]\.?|zum\s+Beispiel|Beispiel|Beispieldaten|Muster(?:daten)?|Platzhalter|fiktiv|gefälscht|Testdaten?|Testwert)\b/i,/\b(?:e\.?\s?g\.?|for\s+example|example|sample|dummy|placeholder|fictional|fake|mock|test\s*data|test\s*value)\b/i,/\b(?:lorem|ipsum|foo|bar|baz|qux|quux|placeholder|noreply)\b/i],V=150;function Ye(n,e,t){const a=Math.max(0,e-V),o=Math.min(n.length,t+V),i=n.slice(a,o);return Ze.some(s=>(s.lastIndex=0,s.test(i)))}function Ve(n,e=[],t=[]){const a=[];for(const l of H){const d=Je(n,l);a.push(...d)}for(const l of e)try{const d=new RegExp(l.pattern,"gi");let u;for(;(u=d.exec(n))!==null;)a.push({category:l.category,ruleId:`custom-${l.id}`,matchedText:u[0],start:u.index,end:u.index+u[0].length,confidence:.8})}catch{}if(t.length>0){const l=n.toLowerCase();for(const d of t){const u=d.toLowerCase();let g=l.indexOf(u);for(;g!==-1;)a.push({category:"custom_keyword",ruleId:`keyword-${d}`,matchedText:n.slice(g,g+d.length),start:g,end:g+d.length,confidence:1}),g=l.indexOf(u,g+1)}}const o=Ke(Xe(a)),i=[...new Set(o.map(l=>l.category))],s=Qe(o),r=s>=70?"block":s>=30?"warn":"allow",c=i.map(l=>`Detected ${l} (${o.filter(d=>d.category===l).length} match${o.filter(d=>d.category===l).length>1?"es":""})`);return{categories:i,matches:o,severityScore:s,recommendation:r,reasons:c}}function Je(n,e){const t=[],a=new RegExp(e.pattern.source,e.pattern.flags);let o;for(;(o=a.exec(n))!==null;){const i=o[0],s=o.index,r=s+i.length;if(e.validate&&!e.validate(i))continue;const c=e.validate?.95:.8,l=Ye(n,s,r)?c*We:c;t.push({category:e.category,ruleId:e.id,matchedText:i,start:s,end:r,confidence:l})}return t}function Xe(n){const e=new Set;return n.filter(t=>{const a=`${t.category}:${t.start}:${t.end}`;return e.has(a)?!1:(e.add(a),!0)})}function Qe(n){if(n.length===0)return 0;const e=n.map(o=>{const i=H.find(c=>c.id===o.ruleId),s=(i==null?void 0:i.severity)??30,r=o.confidence??.8;return s*r}),t=Math.max(...e),a=Math.min((n.length-1)*5,20);return Math.min(Math.round(t+a),100)}const et={email:"[E-MAIL]",phone:"[TELEFON]",iban:"[IBAN]",swift_bic:"[SWIFT/BIC]",credit_card:"[KREDITKARTE]",address:"[ADRESSE]",customer_id:"[KUNDEN-ID]",employee_id:"[MITARBEITER-ID]",secret:"[GEHEIMNIS]",hr_data:"[HR-DATEN]",custom_keyword:"[GESPERRT]"};function tt(n,e){const t=e.filter(r=>r.start!==void 0&&r.end!==void 0);if(t.length===0)return n;const a={secret:10,credit_card:9,iban:8,swift_bic:8,hr_data:7,email:6,phone:5,address:4,employee_id:3,customer_id:2,custom_keyword:1},o=[...t].sort((r,c)=>{const l=c.end-c.start-(r.end-r.start);return l!==0?l:(a[c.category]??0)-(a[r.category]??0)}),i=[];for(const r of o)i.some(l=>r.start<l.end&&r.end>l.start)||i.push(r);i.sort((r,c)=>c.start-r.start);let s=n;for(const r of i){const c=et[r.category]??"[GESPERRT]";s=s.slice(0,r.start)+c+s.slice(r.end)}return s}function nt(n,e,t){if(n.matches.length===0)return{finalAction:"allow",matchedPolicyIds:[],reasons:["No sensitive data detected"]};const a=e.filter(d=>d.enabled),o=[];for(const d of a)at(d,n,t)&&o.push(d);if(o.length===0)return{finalAction:n.recommendation,matchedPolicyIds:[],reasons:n.reasons};const i=ot(o),s=o.map(d=>d.id),r=o.find(d=>d.action===i),c=r==null?void 0:r.userMessage,l=o.map(d=>`Policy "${d.name}": ${d.action}`);return{finalAction:i,matchedPolicyIds:s,userMessage:c,reasons:l}}function at(n,e,t){if(n.tools&&n.tools.length>0&&!n.tools.includes(t)||n.categories&&n.categories.length>0&&!e.categories.some(o=>n.categories.includes(o))||n.minSeverityScore!==void 0&&n.minSeverityScore!==null&&e.severityScore<n.minSeverityScore)return!1;if(n.customRuleIds&&n.customRuleIds.length>0){const a=e.matches.map(i=>i.ruleId);if(!n.customRuleIds.some(i=>a.includes(i)))return!1}return!0}function ot(n){const e=n.map(t=>t.action);return e.includes("block")?"block":e.includes("warn")?"warn":"allow"}const J={secret:95,credit_card:90,iban:85,swift_bic:80,hr_data:75,address:55,email:50,phone:45,employee_id:40,customer_id:35,custom_keyword:60},st={chatgpt:1,claude:1,gemini:1.05,perplexity:1.1},it=[["credit_card","email",20],["iban","email",15],["secret","email",10],["hr_data","employee_id",10],["iban","swift_bic",5],["credit_card","address",10]];function rt(n,e){const t=[];let a=0;const o=n.categories.map(u=>J[u]??30),i=o.length>0?Math.max(...o):0;if(i>0){const u=n.categories.find(g=>(J[g]??30)===i);t.push({signal:"category_criticality",weight:i,description:`Highest-risk data type: ${u??"unknown"} (${i} pts)`}),a+=i}const s=n.matches.length;if(s>1){const u=Math.min((s-1)*5,25);t.push({signal:"volume",weight:u,description:`${s} sensitive items detected (+${u} pts)`}),a+=u}const r=new Set(n.categories);for(const[u,g,v]of it)r.has(u)&&r.has(g)&&(t.push({signal:"category_correlation",weight:v,description:`Combination of ${u} + ${g} increases exfiltration risk (+${v} pts)`}),a+=v);const c=st[e]??1;if(c!==1){const u=Math.round(a*(c-1));u>0&&(t.push({signal:"destination_risk",weight:u,description:`Destination "${e}" has an elevated organisational risk weight (+${u} pts)`}),a=Math.round(a*c))}const l=Math.min(Math.round(a),100),d=ct(l);return{score:l,level:d,signals:t,recommendation:lt(d)}}function ct(n){return n>=80?"critical":n>=60?"high":n>=35?"medium":"low"}function lt(n){return n==="critical"||n==="high"?"block":n==="medium"?"warn":"allow"}function dt(n){return{...n,id:`replay-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,timestamp:new Date().toISOString()}}const ut={secret:"Credential / API Key Exposure",credit_card:"Payment Data Exposure",iban:"Banking Data Exposure",swift_bic:"Financial Routing Exposure",hr_data:"Employee Confidential Data Exposure",email:"Personal Identity Exposure",phone:"Direct Contact Exposure",address:"Physical Location Exposure",employee_id:"Internal Identifier Exposure",customer_id:"Customer Reference Exposure",custom_keyword:"Restricted Information Exposure"},mt={secret:"Could allow unauthorized API or system access",credit_card:"Could enable financial fraud or unauthorized transactions",iban:"Could enable unauthorized bank transfers or financial exfiltration",swift_bic:"Could expose international banking routing data",hr_data:"Could expose employee confidential records — GDPR/POPIA Art. 9",email:"Could expose personal identity information — GDPR/POPIA Art. 4",phone:"Could enable direct targeting or social engineering attacks",address:"Could allow physical tracking or enable identity theft",employee_id:"Could link to employee records or internal systems",customer_id:"Could be used to access or correlate customer data",custom_keyword:"Could expose organisation-restricted information"};function pt(n){const e=n.trim();if(e.length<=4)return"*".repeat(e.length);if(e.length<=8)return e.slice(0,2)+"*".repeat(e.length-2);const t=Math.min(e.length-5,14);return e.slice(0,3)+"*".repeat(t)+e.slice(-2)}function ht(n){const e=new Set,t=[];for(const a of n){const o=a.category,i=a.matchedText?`${o}:${a.matchedText}`:o;e.has(i)||(e.add(i),t.push({category:o,maskedValue:a.matchedText?pt(a.matchedText):`[${o.toUpperCase().replace(/_/g," ")}]`,exposureType:ut[o]??"Sensitive Data Exposure",possibleImpact:mt[o]??"Could expose sensitive information"}))}return t}const I={urgency:["verify now","account suspended","action required","limited time","your account will be blocked","immediate action","urgent","urgently","expires soon","act now","respond immediately","within 24 hours","last chance","final notice","account locked","security alert","suspicious activity","unusual activity","unauthorized access","verify your account","confirm your identity","your account has been","click here to restore","sign in to verify","failure to comply","risk of suspension","pending action"],credentialHarvesting:["enter your password","confirm your password","confirm your identity","update your banking details","security verification","re-enter your credentials","verify your login","confirm your login","update payment information","re-verify your account","enter your pin","enter your card details","enter your card number","enter your cvv","enter your social security","enter your national id","identity verification required","account verification required"],financialScam:["tax refund","tax rebate","payment failed","claim your reward","unusual transaction","claim your refund","prize winner","you have won","lottery winner","inheritance claim","unclaimed funds","pending payment","release your funds","processing fee required","advance fee","wire transfer required","gift card payment","bitcoin payment required","crypto payment"],deliveryScam:["package on hold","delivery failed","parcel awaiting","customs fee required","delivery fee","reschedule delivery","failed delivery attempt","package requires action","your parcel has been"],supportScam:["your computer is infected","call microsoft support","windows virus detected","technical support","click to remove virus","your device is compromised","immediate computer repair"]},L={sensitiveFormLabels:["password","passcode","pin","secret","card number","card no","credit card","debit card","cvv","cvc","expiry","expiration","ssn","social security","national id","id number","national insurance","tax id","taxpayer","bank account","account number","routing number","sort code","iban","swift","token","api key","access key","private key","secret key","username","user name","login","email address","date of birth","mother's maiden","security question","recovery code","2fa code","otp","verification code","one-time"],knownSafeDestinations:["chatgpt.com","chat.openai.com","claude.ai","gemini.google.com","perplexity.ai","www.perplexity.ai","bard.google.com","copilot.microsoft.com","bing.com"],suspiciousPaths:["/login","/signin","/sign-in","/sign_in","/secure-login","/verify","/verify-account","/account-verify","/confirm","/confirm-account","/account-confirm","/reset-password","/password-reset","/account-suspended","/suspended","/update-payment","/payment-update","/banking/login","/bank-login","/secure","/security-check","/identity-verify","/id-verify","/recover","/account-recovery","/unlock-account"],redirectParams:["redirect","redirect_url","redirectUrl","return_url","returnUrl","next","goto","redir","url","target","continue","forward"],knownBrands:["paypal","google","gmail","microsoft","outlook","apple","icloud","amazon","chase","wellsfargo","bankofamerica","facebook","instagram","netflix","fnb","sars","capitec","absa","standardbank","nedbank","irs","hmrc","dhl","fedex","ups","ebay","dropbox","linkedin","twitter","whatsapp"]},gt={paypal:{officialDomains:["paypal.com","paypal.co.uk","paypal.com.au"],keywords:["paypal","pay pal"]},google:{officialDomains:["google.com","gmail.com","accounts.google.com"],keywords:["google","gmail","google account"]},microsoft:{officialDomains:["microsoft.com","live.com","outlook.com","hotmail.com","microsoftonline.com"],keywords:["microsoft","outlook","office 365","microsoft 365","windows"]},apple:{officialDomains:["apple.com","icloud.com"],keywords:["apple","icloud","apple id","itunes"]},amazon:{officialDomains:["amazon.com","amazon.co.uk","amazon.de","amazon.co.za"],keywords:["amazon","amazon prime","aws","amazon web services"]},chase:{officialDomains:["chase.com"],keywords:["chase","chase bank","jpmorgan"]},wellsfargo:{officialDomains:["wellsfargo.com"],keywords:["wells fargo","wellsfargo"]},bankofamerica:{officialDomains:["bankofamerica.com"],keywords:["bank of america","bankofamerica"]},facebook:{officialDomains:["facebook.com","fb.com","meta.com"],keywords:["facebook","fb","meta"]},instagram:{officialDomains:["instagram.com"],keywords:["instagram","instagram account"]},netflix:{officialDomains:["netflix.com"],keywords:["netflix","netflix account"]},fnb:{officialDomains:["fnb.co.za"],keywords:["fnb","first national bank","online banking","fnb bank"]},sars:{officialDomains:["sars.gov.za"],keywords:["sars","tax refund","efiling","south african revenue","tax return"]},capitec:{officialDomains:["capitecbank.co.za"],keywords:["capitec","capitec bank","banking app"]},absa:{officialDomains:["absa.co.za"],keywords:["absa","absa bank","absa banking"]},standardbank:{officialDomains:["standardbank.co.za"],keywords:["standard bank","standardbank"]},nedbank:{officialDomains:["nedbank.co.za"],keywords:["nedbank","ned bank"]},irs:{officialDomains:["irs.gov"],keywords:["irs","internal revenue","tax refund","federal tax"]},hmrc:{officialDomains:["hmrc.gov.uk"],keywords:["hmrc","tax refund","self assessment","national insurance"]},dhl:{officialDomains:["dhl.com","dhl.co.za"],keywords:["dhl","dhl delivery","dhl package"]},fedex:{officialDomains:["fedex.com"],keywords:["fedex","fedex delivery","fedex package"]},ups:{officialDomains:["ups.com"],keywords:["ups","ups delivery","united parcel"]}},yt=[...I.urgency,...I.credentialHarvesting,...I.financialScam,...I.deliveryScam,...I.supportScam];function z(n,e){const t=`${n} ${e}`.toLowerCase();return yt.filter(a=>t.includes(a.toLowerCase()))}const ft=gt;function j(n,e,t){const a=`${e} ${n}`.toLowerCase(),o=t.toLowerCase();for(const[i,s]of Object.entries(ft)){if(s.officialDomains.some(l=>o===l||o.endsWith(`.${l}`)))continue;if(s.keywords.some(l=>a.includes(l.toLowerCase())))return i}return null}const bt=L.sensitiveFormLabels;function vt(n){const e=n.join(" ").toLowerCase();return bt.some(t=>e.includes(t.toLowerCase()))}const _t=L.knownSafeDestinations;function kt(n){try{const e=new URL(n).hostname.toLowerCase();return _t.some(t=>e===t||e.endsWith(`.${t}`))}catch{return!1}}const X=L.knownBrands,wt=L.suspiciousPaths,xt=L.redirectParams;function St(n,e){const t=n.length,a=e.length,o=Array.from({length:t+1},(i,s)=>Array.from({length:a+1},(r,c)=>s===0?c:c===0?s:0));for(let i=1;i<=t;i++)for(let s=1;s<=a;s++)o[i][s]=n[i-1]===e[s-1]?o[i-1][s-1]:1+Math.min(o[i-1][s-1],o[i-1][s],o[i][s-1]);return o[t][a]}function Et(n){const e=n.split(".");if(e.length>=3){const t=`${e[e.length-2]}.${e[e.length-1]}`;if(["co.uk","com.au","co.za","org.uk","gov.uk","gov.za","gov.au"].includes(t))return e[e.length-3]??""}return e[e.length-2]??""}const At=/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/;function R(n){let e;try{e=new URL(n)}catch{return{isHttpOnly:!0,typoSquatTarget:null,typoSquatDistance:99,hasSuspiciousPath:!1,isIPAddress:!1,hasSubdomainOfBrand:!1,hasRedirectParam:!1,hasAtSymbol:n.includes("@")}}const t=e.hostname.toLowerCase(),a=e.protocol,o=e.pathname.toLowerCase(),i=e.search.toLowerCase(),s=a==="http:",r=At.test(t),c=Et(t);let l=null,d=99;if(!r&&c)for(const f of X){if(c===f)continue;const T=St(c,f);T<=2&&T<d&&(d=T,l=f)}const u=wt.some(f=>o===f||o.startsWith(f+"/")),g=xt.some(f=>i.includes(`${f}=`)),v=e.href.includes("@"),y=t.split("."),k=!r&&y.length>2&&X.some(f=>y.slice(0,-2).some(_=>_.includes(f))&&!(c===f));return{isHttpOnly:s,typoSquatTarget:l,typoSquatDistance:d,hasSuspiciousPath:u,isIPAddress:r,hasSubdomainOfBrand:k,hasRedirectParam:g,hasAtSymbol:v}}const Ct=new Set(["secret","credit_card","iban"]);function Tt(n){const e=kt(n.destinationUrl),t=R(n.destinationUrl);let a="";try{a=new URL(n.destinationUrl).hostname}catch{a=n.destinationUrl}const o=z(n.pageTitle??"",n.pageTextSnippet??""),i=j(n.pageTextSnippet??"",n.pageTitle??"",a);return{isKnownSafeDestination:e,isUnknownDestination:!e,isHttpOnly:t.isHttpOnly,isIPAddress:t.isIPAddress,typoSquatTarget:t.typoSquatTarget,typoSquatScore:t.typoSquatDistance,hasSuspiciousPath:t.hasSuspiciousPath,hasSubdomainOfBrand:t.hasSubdomainOfBrand,hasRedirectParam:t.hasRedirectParam,hasAtSymbol:t.hasAtSymbol,urgencyPhrases:o,hasUrgencyWords:o.length>0,hasBrandImpersonation:i,formLabelsAreSensitive:vt(n.formLabels??[]),pastedSensitiveData:n.behaviorSignals.pastedSensitiveData===!0,fastSubmit:n.behaviorSignals.fastSubmit===!0,hasHighCriticalityCategories:n.detectedCategories.some(s=>Ct.has(s)),categoryCount:n.detectedCategories.length,matchVolume:n.matchCount,userActionIsFormSubmit:n.userAction==="form_submit",userActionIsLinkClick:n.userAction==="link_click",userActionIsPromptSend:n.userAction==="prompt_send"}}function P(n){const e={safe:0,data_leakage:0,credential_theft:0,scam_form:0,suspicious_link:0},t=[],a=Tt(n);a.isKnownSafeDestination&&(e.safe+=30),a.isUnknownDestination&&(e.data_leakage+=20,a.isKnownSafeDestination||t.push("Destination is not a recognised safe service")),a.isHttpOnly&&(e.scam_form+=25,e.suspicious_link+=25,t.push("Connection uses HTTP without encryption — a serious warning sign")),a.typoSquatTarget!==null&&a.typoSquatScore<=2&&(e.credential_theft+=30,e.scam_form+=30,t.push(`Domain closely resembles '${a.typoSquatTarget}' (possible typo-squatting, edit distance: ${a.typoSquatScore})`)),a.hasUrgencyWords&&(e.scam_form+=20,t.push(`Urgency language detected: "${a.urgencyPhrases[0]}"`),a.urgencyPhrases.length>1&&t.push(`${a.urgencyPhrases.length-1} additional urgency phrase(s) found`)),a.hasBrandImpersonation!==null&&(e.credential_theft+=35,t.push(`Page mentions '${a.hasBrandImpersonation}' but the domain is not the official site`)),a.formLabelsAreSensitive&&(e.credential_theft+=25,t.push("Form collects sensitive credentials (password, card number, ID, or similar)")),a.pastedSensitiveData&&(e.data_leakage+=15,t.push("Sensitive data was pasted rather than typed — possible clipboard exfiltration")),a.fastSubmit&&(e.scam_form+=20,t.push("Form submitted unusually quickly after page load — possible automated scam")),a.hasHighCriticalityCategories&&(e.data_leakage+=20,t.push("High-criticality data detected (API key, credit card, or IBAN)")),a.categoryCount>=3&&(e.data_leakage+=15,t.push(`${a.categoryCount} sensitive data categories detected simultaneously`)),a.matchVolume>=5&&(e.data_leakage+=10,t.push(`High volume of sensitive items found (${a.matchVolume} matches)`)),a.userActionIsLinkClick&&a.typoSquatTarget!==null&&a.typoSquatScore<=2&&(e.suspicious_link+=35,t.push(`Suspicious link clicked — destination may impersonate '${a.typoSquatTarget}'`)),a.hasSuspiciousPath&&(e.suspicious_link+=20,e.credential_theft+=15,t.push("URL path matches phishing patterns (e.g. /login, /verify, /confirm)")),a.isIPAddress&&(e.suspicious_link+=30,e.scam_form+=20,t.push("Destination is a bare IP address — not typical of legitimate services")),a.hasSubdomainOfBrand&&(e.suspicious_link+=25,e.credential_theft+=20,t.push("URL abuses a known brand name in its subdomain (e.g. paypal.evil.com)")),a.hasRedirectParam&&(e.suspicious_link+=15,t.push("URL contains a redirect parameter — common in phishing links")),a.hasAtSymbol&&(e.suspicious_link+=40,t.push("URL contains '@' — a known technique to disguise the real destination"));const o=Object.entries(e).sort((u,g)=>g[1]-u[1]),[i,s]=o[0],r=o[1][1],c=s===0?"safe":i,l=Math.min(100,Math.max(0,s)),d=s===0||r===0?1:Math.min(1,s/(s+r));return t.length===0&&t.push("No significant risk signals detected"),{score:l,label:c,confidence:Math.round(d*100)/100,explanation:t}}class A{constructor(){this.observer=null,this.ctx=null,this.installed=!1,this.checking=!1,this.bypassing=!1,this.boundKeyHandler=null,this.boundClickHandler=null}setInputText(e){var a;const t=this.findInputElement();if(t)if(t instanceof HTMLTextAreaElement||t instanceof HTMLInputElement){const o=t instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,i=(a=Object.getOwnPropertyDescriptor(o,"value"))==null?void 0:a.set;i?i.call(t,e):t.value=e,t.dispatchEvent(new Event("input",{bubbles:!0})),t.dispatchEvent(new Event("change",{bubbles:!0}))}else t.isContentEditable&&(t.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e))}isSendButton(e){const t=this.findSendButton();return t!==null&&(t===e||t.contains(e)||e.contains(t))}installHooks(e){this.ctx=e,this.installed=!0,this.boundKeyHandler=a=>this.onKeyDown(a),this.boundClickHandler=a=>this.onClick(a),document.addEventListener("keydown",this.boundKeyHandler,{capture:!0}),document.addEventListener("click",this.boundClickHandler,{capture:!0});const t=this.findInputElement();t&&t.addEventListener("paste",()=>{var a;return(a=e.onPaste)==null?void 0:a.call(e)}),console.debug("[ScamShield] Hooks installed for adapter=%s input=%o sendBtn=%o",this.id,this.findInputElement(),this.findSendButton())}destroy(){var e;this.boundKeyHandler&&document.removeEventListener("keydown",this.boundKeyHandler,{capture:!0}),this.boundClickHandler&&document.removeEventListener("click",this.boundClickHandler,{capture:!0}),(e=this.observer)==null||e.disconnect(),this.observer=null,this.installed=!1,this.ctx=null}onKeyDown(e){if(this.bypassing||this.checking||e.key!=="Enter"||e.shiftKey)return;const t=this.findInputElement();if(!t){console.debug("[ScamShield] Enter pressed but no input element found");return}const a=e.target;if(!t.contains(a)&&t!==a){console.debug("[ScamShield] Enter target not inside input. target=%o input=%o",a,t);return}const o=this.extractText(t);o.trim()&&(console.debug("[ScamShield] Intercepted Enter — checking %d chars",o.length),e.preventDefault(),e.stopImmediatePropagation(),this.runCheck(o,()=>{this.bypassing=!0,t.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",code:"Enter",keyCode:13,which:13,bubbles:!0,cancelable:!0})),this.bypassing=!1}))}onClick(e){if(this.bypassing||this.checking)return;const t=e.target.closest("button");if(!t||!this.isSendButton(t))return;const a=this.findInputElement();if(!a){console.debug("[ScamShield] Send clicked but no input element found");return}const o=this.extractText(a);o.trim()&&(console.debug("[ScamShield] Intercepted Send click — checking %d chars",o.length),e.preventDefault(),e.stopImmediatePropagation(),this.runCheck(o,()=>{this.bypassing=!0,t.click(),this.bypassing=!1}))}async runCheck(e,t){if(!(!this.ctx||this.checking)){this.checking=!0;try{(await this.ctx.onBeforeSend(e)).allowed&&t()}catch(a){console.error("[ScamShield] Check failed:",a),t()}finally{this.checking=!1}}}}class It extends A{constructor(){super(...arguments),this.id="chatgpt"}matches(e){try{const t=new URL(e).hostname;return t==="chatgpt.com"||t.endsWith(".chatgpt.com")||t==="chat.openai.com"||t.endsWith(".chat.openai.com")}catch{return!1}}findInputElement(){return document.querySelector("#prompt-textarea")??document.querySelector('[id="prompt-textarea"]')??document.querySelector('div[contenteditable="true"], div[contenteditable="plaintext-only"]')??document.querySelector("textarea")}findSendButton(){return document.querySelector('[data-testid="send-button"]')??document.querySelector('button[data-testid="send-button"]')??document.querySelector('button[aria-label*="Send"]')??document.querySelector('button[aria-label*="send"]')??document.querySelector('button[aria-label*="Senden"]')??document.querySelector('form button:not([aria-label*="Voice"]):not([aria-label*="voice"]):not([aria-label*="Attach"]):not([aria-label*="attach"])[class*="btn"]')??document.querySelector('form button[type="submit"]')??document.querySelector("form button:last-of-type")}extractText(e){return e instanceof HTMLTextAreaElement?e.value:e.innerText||e.textContent||""}setInputText(e){var a;const t=this.findInputElement();if(t)if(t instanceof HTMLTextAreaElement){const o=(a=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value"))==null?void 0:a.set;o?o.call(t,e):t.value=e,t.dispatchEvent(new Event("input",{bubbles:!0})),t.dispatchEvent(new Event("change",{bubbles:!0}))}else t.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e)}}class Lt extends A{constructor(){super(...arguments),this.id="claude"}matches(e){try{const t=new URL(e).hostname;return t==="claude.ai"||t.endsWith(".claude.ai")}catch{return!1}}findInputElement(){return document.querySelector(".ProseMirror[contenteditable='true']")??document.querySelector(".ProseMirror")??document.querySelector('[contenteditable="true"]')??document.querySelector("textarea")}findSendButton(){return document.querySelector('button[aria-label="Send Message"]')??document.querySelector('button[aria-label="Send message"]')??document.querySelector('button[aria-label*="Send"]')??document.querySelector('fieldset button[type="button"]:last-of-type')??document.querySelector('form button[type="submit"]')??document.querySelector('[data-testid="send-button"]')}isSendButton(e){const t=e.getAttribute("aria-label")??"";if(/send/i.test(t)||e.matches('[data-testid="send-button"]'))return!0;const a=e.closest("fieldset")!==null,o=e.matches("fieldset button[type='button']:last-of-type");return!!(a&&o)}extractText(e){return e instanceof HTMLTextAreaElement?e.value:e.innerText||e.textContent||""}setInputText(e){var a;const t=this.findInputElement();if(t)if(t instanceof HTMLTextAreaElement){const o=(a=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value"))==null?void 0:a.set;o?o.call(t,e):t.value=e,t.dispatchEvent(new Event("input",{bubbles:!0}))}else t.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e)}}class Rt extends A{constructor(){super(...arguments),this.id="gemini"}matches(e){try{const t=new URL(e).hostname;return t==="gemini.google.com"||t.endsWith(".gemini.google.com")}catch{return!1}}findInputElement(){return document.querySelector(".ql-editor")??document.querySelector('[contenteditable="true"]')??document.querySelector("rich-textarea .textarea")??document.querySelector("textarea")}findSendButton(){var e;return document.querySelector('button[aria-label="Send message"]')??document.querySelector("button.send-button")??((e=document.querySelector('[data-mat-icon-name="send"]'))==null?void 0:e.closest("button"))??null}extractText(e){return e instanceof HTMLTextAreaElement?e.value:e.innerText||e.textContent||""}setInputText(e){var a;const t=this.findInputElement();if(t)if(t instanceof HTMLTextAreaElement){const o=(a=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value"))==null?void 0:a.set;o?o.call(t,e):t.value=e,t.dispatchEvent(new Event("input",{bubbles:!0}))}else t.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e)}}class Pt extends A{constructor(){super(...arguments),this.id="perplexity"}matches(e){try{const t=new URL(e).hostname;return t==="perplexity.ai"||t.endsWith(".perplexity.ai")}catch{return!1}}findInputElement(){return document.querySelector("textarea")??document.querySelector('[contenteditable="true"]')}findSendButton(){var e;return document.querySelector('button[aria-label="Submit"]')??document.querySelector('button[aria-label="Send"]')??document.querySelector("textarea + button")??((e=document.querySelector('button svg[data-icon="arrow-right"]'))==null?void 0:e.closest("button"))??null}extractText(e){return e instanceof HTMLTextAreaElement?e.value:e.innerText||e.textContent||""}setInputText(e){var a;const t=this.findInputElement();if(t)if(t instanceof HTMLTextAreaElement){const o=(a=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value"))==null?void 0:a.set;o?o.call(t,e):t.value=e,t.dispatchEvent(new Event("input",{bubbles:!0})),t.dispatchEvent(new Event("change",{bubbles:!0}))}else t.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e)}}const Bt=`
=======
(function(){"use strict";const z=new Set(["example.com","example.org","example.net","example.edu","test.com","test.de","test.org","test.net"]);function ke(t){const e=t.indexOf("@");if(e===-1)return!1;const n=t.slice(0,e).toLowerCase(),a=t.slice(e+1).toLowerCase();if(n==="test"||z.has(a))return!1;for(const o of z)if(a.endsWith(`.${o}`))return!1;return!0}const we={id:"email-address",category:"email",name:"Email Address",pattern:/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,severity:40,validate:ke},xe={id:"phone-number",category:"phone",name:"Phone Number",pattern:/(?:\+?\d{1,3}[\s.-]?)?\(?\d{2,4}\)?[\s.-]?\d{3,4}[\s.-]?\d{3,4}/g,severity:30},Se={id:"iban",category:"iban",name:"IBAN",pattern:/\b[A-Z]{2}\d{2}[\s]?[\dA-Z]{4}[\s]?(?:[\dA-Z]{4}[\s]?){1,7}[\dA-Z]{1,4}\b/g,severity:70},Ee=new Set(["AD","AE","AF","AG","AI","AL","AM","AO","AQ","AR","AS","AT","AU","AW","AX","AZ","BA","BB","BD","BE","BF","BG","BH","BI","BJ","BL","BM","BN","BO","BQ","BR","BS","BT","BV","BW","BY","BZ","CA","CC","CD","CF","CG","CH","CI","CK","CL","CM","CN","CO","CR","CU","CV","CW","CX","CY","CZ","DE","DJ","DK","DM","DO","DZ","EC","EE","EG","EH","ER","ES","ET","FI","FJ","FK","FM","FO","FR","GA","GB","GD","GE","GF","GG","GH","GI","GL","GM","GN","GP","GQ","GR","GS","GT","GU","GW","GY","HK","HM","HN","HR","HT","HU","ID","IE","IL","IM","IN","IO","IQ","IR","IS","IT","JE","JM","JO","JP","KE","KG","KH","KI","KM","KN","KP","KR","KW","KY","KZ","LA","LB","LC","LI","LK","LR","LS","LT","LU","LV","LY","MA","MC","MD","ME","MF","MG","MH","MK","ML","MM","MN","MO","MP","MQ","MR","MS","MT","MU","MV","MW","MX","MY","MZ","NA","NC","NE","NF","NG","NI","NL","NO","NP","NR","NU","NZ","OM","PA","PE","PF","PG","PH","PK","PL","PM","PN","PR","PS","PT","PW","PY","QA","RE","RO","RS","RU","RW","SA","SB","SC","SD","SE","SG","SH","SI","SJ","SK","SL","SM","SN","SO","SR","SS","ST","SV","SX","SY","SZ","TC","TD","TF","TG","TH","TJ","TK","TL","TM","TN","TO","TR","TT","TV","TW","TZ","UA","UG","UM","US","UY","UZ","VA","VC","VE","VG","VI","VN","VU","WF","WS","YE","YT","ZA","ZM","ZW"]);function Ae(t){return Ee.has(t.slice(4,6))}const Ce={id:"swift-bic",category:"swift_bic",name:"SWIFT/BIC Code",pattern:/\b[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}(?:[A-Z0-9]{3})?\b/g,severity:70,validate:Ae};function Ie(t){const e=t.replace(/\D/g,"");if(e.length<13||e.length>19)return!1;let n=0,a=!1;for(let o=e.length-1;o>=0;o--){let r=parseInt(e[o],10);a&&(r*=2,r>9&&(r-=9)),n+=r,a=!a}return n%10===0}const Te=new Set(["4111111111111111","4242424242424242","4000056655665556","4000000000000002","5555555555554444","5200828282828210","5105105105105100","2223003122003222","378282246310005","371449635398431","6011111111111117","6011000990139424","3530111333300000","3566002020360505","6304000000000000"]);function Le(t){const e=t.replace(/\D/g,"");return Te.has(e)?!1:Ie(t)}const Re={id:"credit-card",category:"credit_card",name:"Credit Card Number",pattern:/\b(?:\d{4}[\s-]?){3}\d{1,4}\b/g,severity:80,validate:Le},Me=[{id:"secret-api-key-generic",category:"secret",name:"Generic API Key",pattern:/(?:api[_-]?key|apikey|api[_-]?secret|api[_-]?token)\s*[:=]\s*["']?([a-zA-Z0-9_\-]{16,})["']?/gi,severity:90},{id:"secret-aws-key",category:"secret",name:"AWS Access Key",pattern:/\b(?:AKIA|ABIA|ACCA|ASIA)[0-9A-Z]{16}\b/g,severity:95},{id:"secret-bearer-token",category:"secret",name:"Bearer Token",pattern:/Bearer\s+[a-zA-Z0-9_\-.]{20,}/g,severity:85},{id:"secret-private-key",category:"secret",name:"Private Key",pattern:/-----BEGIN\s(?:RSA\s)?PRIVATE\sKEY-----/g,severity:95},{id:"secret-password",category:"secret",name:"Password Assignment",pattern:/(?:password|passwd|pwd)\s*[:=]\s*["']?([^\s"']{8,})["']?/gi,severity:80},{id:"secret-jwt",category:"secret",name:"JWT Token",pattern:/\beyJhbGci[A-Za-z0-9_-]*\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g,severity:85}],Be={id:"postal-address",category:"address",name:"Postal Address",pattern:/\b\d{1,5}\s+[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s.'-]{2,40},?\s*\d{4,5}\s+[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s-]{2,30}\b/g,severity:50},Pe={id:"postal-address-de",category:"address",name:"German Postal Address",pattern:/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s.'-]{2,40}\s+\d{1,5}[a-zA-Z]?,?\s*\d{5}\s+[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s-]{2,30}/g,severity:50},Oe=[{id:"hr-salary",category:"hr_data",name:"Salary Information",pattern:/(?:salary|gehalt|compensation|vergütung|lohn)\s*[:=]?\s*[\d.,]+\s*(?:€|EUR|USD|\$|k)?/gi,severity:60},{id:"hr-ssn",category:"hr_data",name:"Social Security / Tax ID",pattern:/(?:sozialversicherungsnummer|steuer-?id|tax\s*id|ssn|sv-?nummer)\s*[:=]?\s*[\d\s/-]{6,}/gi,severity:75}],$e={id:"employee-id",category:"employee_id",name:"Employee Identifier",pattern:/(?:employee[_\s-]?id|mitarbeiter[_\s-]?nr|personal[_\s-]?nummer)\s*[:=]?\s*[A-Z0-9-]{3,}/gi,severity:40},De={id:"customer-id",category:"customer_id",name:"Customer / Order ID",pattern:/(?:customer[_\s-]?id|kunden[_\s-]?nr|order[_\s-]?id|bestell[_\s-]?nr|ticket[_\s-]?id)\s*[:=]?\s*[A-Z0-9-]{3,}/gi,severity:35},qe=[{id:"ctx-password-de",category:"secret",name:"Passwort (natürliche Sprache, DE)",pattern:new RegExp(`(?<=(?:mein\\s+passwort|das\\s+passwort|passwort\\s+lautet?|passwort\\s+ist)\\s+)["']?\\S{6,}["']?`,"gi"),severity:80},{id:"ctx-password-en",category:"secret",name:"Password (natural language, EN)",pattern:new RegExp(`(?<=(?:my\\s+password|the\\s+password|password\\s+is|login\\s+password\\s+is)\\s+)["']?\\S{6,}["']?`,"gi"),severity:80},{id:"ctx-api-key-de",category:"secret",name:"API-Schlüssel (natürliche Sprache, DE)",pattern:new RegExp(`(?<=(?:(?:mein|der|unser)\\s+)?api[_\\s-]?(?:key|schlüssel|token)\\s+(?:ist|lautet?|:)\\s*)["']?[a-zA-Z0-9_\\-\\.]{8,}["']?`,"gi"),severity:85},{id:"ctx-api-key-en",category:"secret",name:"API Key (natural language, EN)",pattern:new RegExp(`(?<=(?:my|the|our)\\s+api[_\\s-]?(?:key|token)\\s+(?:is|:)\\s*)["']?[a-zA-Z0-9_\\-\\.]{8,}["']?`,"gi"),severity:85},{id:"ctx-token-natural",category:"secret",name:"Token (natürliche Sprache)",pattern:new RegExp(`(?<=(?:(?:mein|der|the|my)\\s+)?(?:access[_\\s-]?token|auth[_\\s-]?token|bearer[_\\s-]?token)\\s+(?:ist|lautet?|is|:)\\s*)["']?[a-zA-Z0-9_\\-\\.]{12,}["']?`,"gi"),severity:85},{id:"ctx-connection-string",category:"secret",name:"Connection String with Credentials",pattern:/(?:postgresql|mysql|mongodb(?:\+srv)?|redis|mssql|jdbc:[a-z]+):\/\/[^:@\s]+:[^@\s]{4,}@[^\s"']+/gi,severity:90},{id:"ctx-env-secret",category:"secret",name:"Environment Variable Secret",pattern:/\b(?:SECRET|PRIVATE_KEY|ACCESS_KEY|AUTH_TOKEN|API_TOKEN|DATABASE_(?:PASSWORD|PASS)|DB_PASS(?:WORD)?|ENCRYPTION_KEY|SIGNING_KEY|JWT_SECRET|SESSION_SECRET|OAUTH_SECRET|WEBHOOK_SECRET|STRIPE_(?:SECRET|KEY)|SENDGRID_KEY|TWILIO_(?:TOKEN|SID))\s*=\s*["']?[^\s"']{4,}["']?/g,severity:90}],$=[we,xe,Se,Ce,Re,...Me,...qe,Be,Pe,...Oe,$e,De];function Ne(t){const e=t.filter(s=>s.start!==void 0&&s.end!==void 0),n=t.filter(s=>s.start===void 0||s.end===void 0);if(e.length<=1)return t;const a=s=>{const i=$.find(c=>c.id===s.ruleId);return((i==null?void 0:i.severity)??30)*(s.confidence??.8)},o=[...e].sort((s,i)=>{const c=a(i)-a(s);return c!==0?c:i.end-i.start-(s.end-s.start)}),r=[];for(const s of o)r.some(c=>s.start<c.end&&s.end>c.start)||r.push(s);return[...r,...n]}const He=.3,ze=[/\b(?:z\.?\s?[Bb]\.?|zum\s+Beispiel|Beispiel|Beispieldaten|Muster(?:daten)?|Platzhalter|fiktiv|gefälscht|Testdaten?|Testwert)\b/i,/\b(?:e\.?\s?g\.?|for\s+example|example|sample|dummy|placeholder|fictional|fake|mock|test\s*data|test\s*value)\b/i,/\b(?:lorem|ipsum|foo|bar|baz|qux|quux|placeholder|noreply)\b/i],j=150;function je(t,e,n){const a=Math.max(0,e-j),o=Math.min(t.length,n+j),r=t.slice(a,o);return ze.some(s=>(s.lastIndex=0,s.test(r)))}function Ge(t,e=[],n=[]){const a=[];for(const l of $){const d=Ke(t,l);a.push(...d)}for(const l of e)try{const d=new RegExp(l.pattern,"gi");let p;for(;(p=d.exec(t))!==null;)a.push({category:l.category,ruleId:`custom-${l.id}`,matchedText:p[0],start:p.index,end:p.index+p[0].length,confidence:.8})}catch{}if(n.length>0){const l=t.toLowerCase();for(const d of n){const p=d.toLowerCase();let h=l.indexOf(p);for(;h!==-1;)a.push({category:"custom_keyword",ruleId:`keyword-${d}`,matchedText:t.slice(h,h+d.length),start:h,end:h+d.length,confidence:1}),h=l.indexOf(p,h+1)}}const o=Ne(Ue(a)),r=[...new Set(o.map(l=>l.category))],s=We(o),i=s>=70?"block":s>=30?"warn":"allow",c=r.map(l=>`Detected ${l} (${o.filter(d=>d.category===l).length} match${o.filter(d=>d.category===l).length>1?"es":""})`);return{categories:r,matches:o,severityScore:s,recommendation:i,reasons:c}}function Ke(t,e){const n=[],a=new RegExp(e.pattern.source,e.pattern.flags);let o;for(;(o=a.exec(t))!==null;){const r=o[0],s=o.index,i=s+r.length;if(e.validate&&!e.validate(r))continue;const c=e.validate?.95:.8,l=je(t,s,i)?c*He:c;n.push({category:e.category,ruleId:e.id,matchedText:r,start:s,end:i,confidence:l})}return n}function Ue(t){const e=new Set;return t.filter(n=>{const a=`${n.category}:${n.start}:${n.end}`;return e.has(a)?!1:(e.add(a),!0)})}function We(t){if(t.length===0)return 0;const e=t.map(o=>{const r=$.find(c=>c.id===o.ruleId),s=(r==null?void 0:r.severity)??30,i=o.confidence??.8;return s*i}),n=Math.max(...e),a=Math.min((t.length-1)*5,20);return Math.min(Math.round(n+a),100)}const Ze={email:"[E-MAIL]",phone:"[TELEFON]",iban:"[IBAN]",swift_bic:"[SWIFT/BIC]",credit_card:"[KREDITKARTE]",address:"[ADRESSE]",customer_id:"[KUNDEN-ID]",employee_id:"[MITARBEITER-ID]",secret:"[GEHEIMNIS]",hr_data:"[HR-DATEN]",custom_keyword:"[GESPERRT]"};function Fe(t,e){const n=e.filter(i=>i.start!==void 0&&i.end!==void 0);if(n.length===0)return t;const a={secret:10,credit_card:9,iban:8,swift_bic:8,hr_data:7,email:6,phone:5,address:4,employee_id:3,customer_id:2,custom_keyword:1},o=[...n].sort((i,c)=>{const l=c.end-c.start-(i.end-i.start);return l!==0?l:(a[c.category]??0)-(a[i.category]??0)}),r=[];for(const i of o)r.some(l=>i.start<l.end&&i.end>l.start)||r.push(i);r.sort((i,c)=>c.start-i.start);let s=t;for(const i of r){const c=Ze[i.category]??"[GESPERRT]";s=s.slice(0,i.start)+c+s.slice(i.end)}return s}function Ye(t,e,n){if(t.matches.length===0)return{finalAction:"allow",matchedPolicyIds:[],reasons:["No sensitive data detected"]};const a=e.filter(d=>d.enabled),o=[];for(const d of a)Ve(d,t,n)&&o.push(d);if(o.length===0)return{finalAction:t.recommendation,matchedPolicyIds:[],reasons:t.reasons};const r=Je(o),s=o.map(d=>d.id),i=o.find(d=>d.action===r),c=i==null?void 0:i.userMessage,l=o.map(d=>`Policy "${d.name}": ${d.action}`);return{finalAction:r,matchedPolicyIds:s,userMessage:c,reasons:l}}function Ve(t,e,n){if(t.tools&&t.tools.length>0&&!t.tools.includes(n)||t.categories&&t.categories.length>0&&!e.categories.some(o=>t.categories.includes(o))||t.minSeverityScore!==void 0&&t.minSeverityScore!==null&&e.severityScore<t.minSeverityScore)return!1;if(t.customRuleIds&&t.customRuleIds.length>0){const a=e.matches.map(r=>r.ruleId);if(!t.customRuleIds.some(r=>a.includes(r)))return!1}return!0}function Je(t){const e=t.map(n=>n.action);return e.includes("block")?"block":e.includes("warn")?"warn":"allow"}const G={secret:95,credit_card:90,iban:85,swift_bic:80,hr_data:75,address:55,email:50,phone:45,employee_id:40,customer_id:35,custom_keyword:60},Xe={chatgpt:1,claude:1,gemini:1.05,perplexity:1.1},Qe=[["credit_card","email",20],["iban","email",15],["secret","email",10],["hr_data","employee_id",10],["iban","swift_bic",5],["credit_card","address",10]];function et(t,e){const n=[];let a=0;const o=t.categories.map(p=>G[p]??30),r=o.length>0?Math.max(...o):0;if(r>0){const p=t.categories.find(h=>(G[h]??30)===r);n.push({signal:"category_criticality",weight:r,description:`Highest-risk data type: ${p??"unknown"} (${r} pts)`}),a+=r}const s=t.matches.length;if(s>1){const p=Math.min((s-1)*5,25);n.push({signal:"volume",weight:p,description:`${s} sensitive items detected (+${p} pts)`}),a+=p}const i=new Set(t.categories);for(const[p,h,v]of Qe)i.has(p)&&i.has(h)&&(n.push({signal:"category_correlation",weight:v,description:`Combination of ${p} + ${h} increases exfiltration risk (+${v} pts)`}),a+=v);const c=Xe[e]??1;if(c!==1){const p=Math.round(a*(c-1));p>0&&(n.push({signal:"destination_risk",weight:p,description:`Destination "${e}" has an elevated organisational risk weight (+${p} pts)`}),a=Math.round(a*c))}const l=Math.min(Math.round(a),100),d=tt(l);return{score:l,level:d,signals:n,recommendation:nt(d)}}function tt(t){return t>=80?"critical":t>=60?"high":t>=35?"medium":"low"}function nt(t){return t==="critical"||t==="high"?"block":t==="medium"?"warn":"allow"}function at(t){return{...t,id:`replay-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,timestamp:new Date().toISOString()}}const ot={secret:"Credential / API Key Exposure",credit_card:"Payment Data Exposure",iban:"Banking Data Exposure",swift_bic:"Financial Routing Exposure",hr_data:"Employee Confidential Data Exposure",email:"Personal Identity Exposure",phone:"Direct Contact Exposure",address:"Physical Location Exposure",employee_id:"Internal Identifier Exposure",customer_id:"Customer Reference Exposure",custom_keyword:"Restricted Information Exposure"},rt={secret:"Could allow unauthorized API or system access",credit_card:"Could enable financial fraud or unauthorized transactions",iban:"Could enable unauthorized bank transfers or financial exfiltration",swift_bic:"Could expose international banking routing data",hr_data:"Could expose employee confidential records — GDPR/POPIA Art. 9",email:"Could expose personal identity information — GDPR/POPIA Art. 4",phone:"Could enable direct targeting or social engineering attacks",address:"Could allow physical tracking or enable identity theft",employee_id:"Could link to employee records or internal systems",customer_id:"Could be used to access or correlate customer data",custom_keyword:"Could expose organisation-restricted information"};function st(t){const e=t.trim();if(e.length<=4)return"*".repeat(e.length);if(e.length<=8)return e.slice(0,2)+"*".repeat(e.length-2);const n=Math.min(e.length-5,14);return e.slice(0,3)+"*".repeat(n)+e.slice(-2)}function it(t){const e=new Set,n=[];for(const a of t){const o=a.category,r=a.matchedText?`${o}:${a.matchedText}`:o;e.has(r)||(e.add(r),n.push({category:o,maskedValue:a.matchedText?st(a.matchedText):`[${o.toUpperCase().replace(/_/g," ")}]`,exposureType:ot[o]??"Sensitive Data Exposure",possibleImpact:rt[o]??"Could expose sensitive information"}))}return n}class A{constructor(){this.observer=null,this.ctx=null,this.installed=!1,this.checking=!1,this.bypassing=!1,this.boundKeyHandler=null,this.boundClickHandler=null}setInputText(e){var a;const n=this.findInputElement();if(n)if(n instanceof HTMLTextAreaElement||n instanceof HTMLInputElement){const o=n instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,r=(a=Object.getOwnPropertyDescriptor(o,"value"))==null?void 0:a.set;r?r.call(n,e):n.value=e,n.dispatchEvent(new Event("input",{bubbles:!0})),n.dispatchEvent(new Event("change",{bubbles:!0}))}else n.isContentEditable&&(n.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e))}isSendButton(e){const n=this.findSendButton();return n!==null&&(n===e||n.contains(e)||e.contains(n))}installHooks(e){this.ctx=e,this.installed=!0,this.boundKeyHandler=a=>this.onKeyDown(a),this.boundClickHandler=a=>this.onClick(a),document.addEventListener("keydown",this.boundKeyHandler,{capture:!0}),document.addEventListener("click",this.boundClickHandler,{capture:!0});const n=this.findInputElement();n&&n.addEventListener("paste",()=>{var a;return(a=e.onPaste)==null?void 0:a.call(e)}),console.debug("[ScamShield] Hooks installed for adapter=%s input=%o sendBtn=%o",this.id,this.findInputElement(),this.findSendButton())}destroy(){var e;this.boundKeyHandler&&document.removeEventListener("keydown",this.boundKeyHandler,{capture:!0}),this.boundClickHandler&&document.removeEventListener("click",this.boundClickHandler,{capture:!0}),(e=this.observer)==null||e.disconnect(),this.observer=null,this.installed=!1,this.ctx=null}onKeyDown(e){var i;if(this.bypassing||this.checking||e.key!=="Enter"||e.shiftKey)return;const n=this.findInputElement();if(!n){console.debug("[ScamShield] Enter pressed but no input element found");return}const a=e.target,o=((i=e.composedPath)==null?void 0:i.call(e)[0])??a;if(!(n===a||n.contains(a)||n===o||n.contains(o))){console.debug("[ScamShield] Enter target not inside input. target=%o input=%o",a,n);return}const s=this.extractText(n);s.trim()&&(console.debug("[ScamShield] Intercepted Enter — checking %d chars",s.length),e.preventDefault(),e.stopImmediatePropagation(),this.runCheck(s,()=>{this.bypassing=!0,n.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",code:"Enter",keyCode:13,which:13,bubbles:!0,cancelable:!0})),this.bypassing=!1}))}onClick(e){var s;if(this.bypassing||this.checking)return;const a=(((s=e.composedPath)==null?void 0:s.call(e))??[e.target]).map(i=>i instanceof HTMLElement?i.closest("button"):null).find(i=>i!==null)??null;if(!a||!this.isSendButton(a))return;const o=this.findInputElement();if(!o){console.debug("[ScamShield] Send clicked but no input element found");return}const r=this.extractText(o);r.trim()&&(console.debug("[ScamShield] Intercepted Send click — checking %d chars",r.length),e.preventDefault(),e.stopImmediatePropagation(),this.runCheck(r,()=>{this.bypassing=!0,a.click(),this.bypassing=!1}))}async runCheck(e,n){if(!(!this.ctx||this.checking)){this.checking=!0;try{(await this.ctx.onBeforeSend(e)).allowed&&n()}catch(a){console.error("[ScamShield] Check failed:",a),n()}finally{this.checking=!1}}}}class ct extends A{constructor(){super(...arguments),this.id="chatgpt"}matches(e){try{const n=new URL(e).hostname;return n==="chatgpt.com"||n.endsWith(".chatgpt.com")||n==="chat.openai.com"||n.endsWith(".chat.openai.com")}catch{return!1}}findInputElement(){return document.querySelector("#prompt-textarea")??document.querySelector('[id="prompt-textarea"]')??document.querySelector('div[contenteditable="true"], div[contenteditable="plaintext-only"]')??document.querySelector("textarea")}findSendButton(){return document.querySelector('[data-testid="send-button"]')??document.querySelector('button[data-testid="send-button"]')??document.querySelector('button[aria-label*="Send"]')??document.querySelector('button[aria-label*="send"]')??document.querySelector('button[aria-label*="Senden"]')??document.querySelector('form button:not([aria-label*="Voice"]):not([aria-label*="voice"]):not([aria-label*="Attach"]):not([aria-label*="attach"])[class*="btn"]')??document.querySelector('form button[type="submit"]')??document.querySelector("form button:last-of-type")}extractText(e){return e instanceof HTMLTextAreaElement?e.value:e.innerText||e.textContent||""}setInputText(e){var a;const n=this.findInputElement();if(n)if(n instanceof HTMLTextAreaElement){const o=(a=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value"))==null?void 0:a.set;o?o.call(n,e):n.value=e,n.dispatchEvent(new Event("input",{bubbles:!0})),n.dispatchEvent(new Event("change",{bubbles:!0}))}else n.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e)}}class lt extends A{constructor(){super(...arguments),this.id="claude"}matches(e){try{const n=new URL(e).hostname;return n==="claude.ai"||n.endsWith(".claude.ai")}catch{return!1}}findInputElement(){return document.querySelector(".ProseMirror[contenteditable='true']")??document.querySelector(".ProseMirror")??document.querySelector('[contenteditable="true"]')??document.querySelector("textarea")}findSendButton(){return document.querySelector('button[aria-label="Send Message"]')??document.querySelector('button[aria-label="Send message"]')??document.querySelector('[data-testid="send-button"]')??document.querySelector('button[aria-label*="Send"]')??document.querySelector('fieldset button[type="button"]:last-of-type')??document.querySelector('form button[type="submit"]')}isSendButton(e){return!!((e.getAttribute("aria-label")??"").toLowerCase().includes("send")||e.matches('[data-testid="send-button"]')||e.closest("fieldset")&&e.matches("button:last-of-type"))}extractText(e){return e instanceof HTMLTextAreaElement?e.value:e.innerText||e.textContent||""}setInputText(e){var a;const n=this.findInputElement();if(n)if(n instanceof HTMLTextAreaElement){const o=(a=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value"))==null?void 0:a.set;o?o.call(n,e):n.value=e,n.dispatchEvent(new Event("input",{bubbles:!0}))}else n.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e)}}class dt extends A{constructor(){super(...arguments),this.id="gemini"}matches(e){try{const n=new URL(e).hostname;return n==="gemini.google.com"||n.endsWith(".gemini.google.com")}catch{return!1}}findInputElement(){return document.querySelector("rich-textarea")??document.querySelector("rich-textarea [contenteditable]")??document.querySelector(".ql-editor[contenteditable]")??document.querySelector('[contenteditable="true"]')??document.querySelector("textarea")}findSendButton(){var e;return document.querySelector('button[aria-label="Send message"]')??document.querySelector('button[aria-label="Senden"]')??document.querySelector('button[data-mat-icon-name="send"]')??((e=document.querySelector('[data-mat-icon-name="send"]'))==null?void 0:e.closest("button"))??document.querySelector("button.send-button")??null}isSendButton(e){return!!((e.getAttribute("aria-label")??"").toLowerCase().includes("send")||(e.getAttribute("mattooltip")??"").toLowerCase().includes("send")||e.querySelector('[data-mat-icon-name="send"]'))}extractText(e){const n=e.shadowRoot;if(n){const o=n.querySelector("[contenteditable]");if(o)return o.innerText||o.textContent||""}const a=e.querySelector("[contenteditable]");return a?a.innerText||a.textContent||"":e instanceof HTMLTextAreaElement?e.value:e.innerText||e.textContent||""}setInputText(e){var r;const n=this.findInputElement();if(!n)return;const a=n.shadowRoot,o=(a==null?void 0:a.querySelector("[contenteditable]"))??n.querySelector("[contenteditable]")??n;if(o instanceof HTMLTextAreaElement){const s=(r=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value"))==null?void 0:r.set;s?s.call(o,e):o.value=e,o.dispatchEvent(new Event("input",{bubbles:!0}))}else o.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e)}}class mt extends A{constructor(){super(...arguments),this.id="perplexity"}matches(e){try{const n=new URL(e).hostname;return n==="perplexity.ai"||n.endsWith(".perplexity.ai")}catch{return!1}}findInputElement(){return document.querySelector("textarea")??document.querySelector('[contenteditable="true"]')}findSendButton(){var e;return document.querySelector('button[aria-label="Submit"]')??document.querySelector('button[aria-label="Send"]')??document.querySelector("textarea + button")??((e=document.querySelector('button svg[data-icon="arrow-right"]'))==null?void 0:e.closest("button"))??null}extractText(e){return e instanceof HTMLTextAreaElement?e.value:e.innerText||e.textContent||""}setInputText(e){var a;const n=this.findInputElement();if(n)if(n instanceof HTMLTextAreaElement){const o=(a=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value"))==null?void 0:a.set;o?o.call(n,e):n.value=e,n.dispatchEvent(new Event("input",{bubbles:!0})),n.dispatchEvent(new Event("change",{bubbles:!0}))}else n.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e)}}const T={urgency:["verify now","account suspended","action required","limited time","your account will be blocked","immediate action","urgent","urgently","expires soon","act now","respond immediately","within 24 hours","last chance","final notice","account locked","security alert","suspicious activity","unusual activity","unauthorized access","verify your account","confirm your identity","your account has been","click here to restore","sign in to verify","failure to comply","risk of suspension","pending action"],credentialHarvesting:["enter your password","confirm your password","confirm your identity","update your banking details","security verification","re-enter your credentials","verify your login","confirm your login","update payment information","re-verify your account","enter your pin","enter your card details","enter your card number","enter your cvv","enter your social security","enter your national id","identity verification required","account verification required"],financialScam:["tax refund","tax rebate","payment failed","claim your reward","unusual transaction","claim your refund","prize winner","you have won","lottery winner","inheritance claim","unclaimed funds","pending payment","release your funds","processing fee required","advance fee","wire transfer required","gift card payment","bitcoin payment required","crypto payment"],deliveryScam:["package on hold","delivery failed","parcel awaiting","customs fee required","delivery fee","reschedule delivery","failed delivery attempt","package requires action","your parcel has been"],supportScam:["your computer is infected","call microsoft support","windows virus detected","technical support","click to remove virus","your device is compromised","immediate computer repair"]},D={suspiciousPaths:["/login","/signin","/sign-in","/sign_in","/secure-login","/verify","/verify-account","/account-verify","/confirm","/confirm-account","/account-confirm","/reset-password","/password-reset","/account-suspended","/suspended","/update-payment","/payment-update","/banking/login","/bank-login","/secure","/security-check","/identity-verify","/id-verify","/recover","/account-recovery","/unlock-account"],redirectParams:["redirect","redirect_url","redirectUrl","return_url","returnUrl","next","goto","redir","url","target","continue","forward"],knownBrands:["paypal","google","gmail","microsoft","outlook","apple","icloud","amazon","chase","wellsfargo","bankofamerica","facebook","instagram","netflix","fnb","sars","capitec","absa","standardbank","nedbank","irs","hmrc","dhl","fedex","ups","ebay","dropbox","linkedin","twitter","whatsapp"]},ut={paypal:{officialDomains:["paypal.com","paypal.co.uk","paypal.com.au"],keywords:["paypal","pay pal"]},google:{officialDomains:["google.com","gmail.com","accounts.google.com"],keywords:["google","gmail","google account"]},microsoft:{officialDomains:["microsoft.com","live.com","outlook.com","hotmail.com","microsoftonline.com"],keywords:["microsoft","outlook","office 365","microsoft 365","windows"]},apple:{officialDomains:["apple.com","icloud.com"],keywords:["apple","icloud","apple id","itunes"]},amazon:{officialDomains:["amazon.com","amazon.co.uk","amazon.de","amazon.co.za"],keywords:["amazon","amazon prime","aws","amazon web services"]},chase:{officialDomains:["chase.com"],keywords:["chase","chase bank","jpmorgan"]},wellsfargo:{officialDomains:["wellsfargo.com"],keywords:["wells fargo","wellsfargo"]},bankofamerica:{officialDomains:["bankofamerica.com"],keywords:["bank of america","bankofamerica"]},facebook:{officialDomains:["facebook.com","fb.com","meta.com"],keywords:["facebook","fb","meta"]},instagram:{officialDomains:["instagram.com"],keywords:["instagram","instagram account"]},netflix:{officialDomains:["netflix.com"],keywords:["netflix","netflix account"]},fnb:{officialDomains:["fnb.co.za"],keywords:["fnb","first national bank","online banking","fnb bank"]},sars:{officialDomains:["sars.gov.za"],keywords:["sars","tax refund","efiling","south african revenue","tax return"]},capitec:{officialDomains:["capitecbank.co.za"],keywords:["capitec","capitec bank","banking app"]},absa:{officialDomains:["absa.co.za"],keywords:["absa","absa bank","absa banking"]},standardbank:{officialDomains:["standardbank.co.za"],keywords:["standard bank","standardbank"]},nedbank:{officialDomains:["nedbank.co.za"],keywords:["nedbank","ned bank"]},irs:{officialDomains:["irs.gov"],keywords:["irs","internal revenue","tax refund","federal tax"]},hmrc:{officialDomains:["hmrc.gov.uk"],keywords:["hmrc","tax refund","self assessment","national insurance"]},dhl:{officialDomains:["dhl.com","dhl.co.za"],keywords:["dhl","dhl delivery","dhl package"]},fedex:{officialDomains:["fedex.com"],keywords:["fedex","fedex delivery","fedex package"]},ups:{officialDomains:["ups.com"],keywords:["ups","ups delivery","united parcel"]}},pt=[...T.urgency,...T.credentialHarvesting,...T.financialScam,...T.deliveryScam,...T.supportScam];function K(t,e){const n=`${t} ${e}`.toLowerCase();return pt.filter(a=>n.includes(a.toLowerCase()))}const yt=ut;function U(t,e,n){const a=`${e} ${t}`.toLowerCase(),o=n.toLowerCase();for(const[r,s]of Object.entries(yt)){if(s.officialDomains.some(l=>o===l||o.endsWith(`.${l}`)))continue;if(s.keywords.some(l=>a.includes(l.toLowerCase())))return r}return null}const W=D.knownBrands,ht=D.suspiciousPaths,gt=D.redirectParams;function ft(t,e){const n=t.length,a=e.length,o=Array.from({length:n+1},(r,s)=>Array.from({length:a+1},(i,c)=>s===0?c:c===0?s:0));for(let r=1;r<=n;r++)for(let s=1;s<=a;s++)o[r][s]=t[r-1]===e[s-1]?o[r-1][s-1]:1+Math.min(o[r-1][s-1],o[r-1][s],o[r][s-1]);return o[n][a]}function bt(t){const e=t.split(".");if(e.length>=3){const n=`${e[e.length-2]}.${e[e.length-1]}`;if(["co.uk","com.au","co.za","org.uk","gov.uk","gov.za","gov.au"].includes(n))return e[e.length-3]??""}return e[e.length-2]??""}const vt=/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/;function Z(t){let e;try{e=new URL(t)}catch{return{isHttpOnly:!0,typoSquatTarget:null,typoSquatDistance:99,hasSuspiciousPath:!1,isIPAddress:!1,hasSubdomainOfBrand:!1,hasRedirectParam:!1,hasAtSymbol:t.includes("@")}}const n=e.hostname.toLowerCase(),a=e.protocol,o=e.pathname.toLowerCase(),r=e.search.toLowerCase(),s=a==="http:",i=vt.test(n),c=bt(n);let l=null,d=99;if(!i&&c)for(const _ of W){if(c===_)continue;const I=ft(c,_);I<=2&&I<d&&(d=I,l=_)}const p=ht.some(_=>o===_||o.startsWith(_+"/")),h=gt.some(_=>r.includes(`${_}=`)),v=e.href.includes("@"),g=n.split("."),b=!i&&g.length>2&&W.some(_=>g.slice(0,-2).some(k=>k.includes(_))&&!(c===_));return{isHttpOnly:s,typoSquatTarget:l,typoSquatDistance:d,hasSuspiciousPath:p,isIPAddress:i,hasSubdomainOfBrand:b,hasRedirectParam:h,hasAtSymbol:v}}function _t(t,e){switch(t){case"dangerous":return"credential_theft";case"suspicious":return e?"credential_theft":"suspicious_link";default:return"safe"}}async function L(t,e){try{const n=await e(t);return!n||!n.is_phishing?null:{score:Math.round(n.risk_score*100),label:_t(n.risk_level,n.is_phishing),confidence:n.confidence,explanation:n.explanation?[n.explanation]:[]}}catch{return null}}async function F(t){try{const e=await chrome.runtime.sendMessage({type:"ML_PREDICT",url:t});return(e==null?void 0:e.result)??null}catch{return null}}const kt=`
>>>>>>> Stashed changes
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
<<<<<<< Updated upstream
`,Q="scamshield-email-styles";function ee(){if(document.getElementById(Q))return;const n=document.createElement("style");n.id=Q,n.textContent=Bt,document.head.appendChild(n)}const te="data-scamshield-scanned",Mt="scamshield-email-banner-";let $t=0;function Dt(){var s,r;const n=document.querySelector(".hP")??document.querySelector("h2.hP")??document.querySelector("[data-legacy-thread-id] h2"),e=((s=n==null?void 0:n.innerText)==null?void 0:s.trim())??"",t=document.querySelector(".ii.gt .a3s.aiL")??document.querySelector(".ii.gt")??document.querySelector(".a3s.aiL");if(!t)return null;const a=((r=t.innerText)==null?void 0:r.slice(0,2e3))??"",o=t.querySelectorAll("a[href]"),i=Array.from(o).map(c=>c.href).filter(c=>c.startsWith("http"));return{subject:e,body:a,links:i}}function Ot(n,e,t,a){var l;ee();const o=`${Mt}${++$t}`,i=e>=70?"critical":e>=45?"high":"medium",s=a.slice(0,4).map(d=>`<li>${M(d)}</li>`).join(""),r=t==="credential_theft"?"Credential Theft Attempt":t==="scam_form"?"Scam / Impersonation Email":t==="suspicious_link"?"Suspicious Link Detected":t==="data_leakage"?"Sensitive Data at Risk":"Potential Scam Detected",c=document.createElement("div");c.id=o,c.className=`scamshield-email-banner scamshield-email-banner--${i}`,c.setAttribute("role","alert"),c.innerHTML=`
    <div class="scamshield-email-banner-header">
      <span class="scamshield-email-banner-icon">🛡️</span>
      <span class="scamshield-email-banner-title">ScamShield — ${M(r)}</span>
=======
`,Y="scamshield-email-styles";function V(){if(document.getElementById(Y))return;const t=document.createElement("style");t.id=Y,t.textContent=kt,document.head.appendChild(t)}const J="data-scamshield-scanned",wt="scamshield-email-banner-";let xt=0;function St(){var s,i;const t=document.querySelector(".hP")??document.querySelector("h2.hP")??document.querySelector("[data-legacy-thread-id] h2"),e=((s=t==null?void 0:t.innerText)==null?void 0:s.trim())??"",n=document.querySelector(".ii.gt .a3s.aiL")??document.querySelector(".ii.gt")??document.querySelector(".a3s.aiL");if(!n)return null;const a=((i=n.innerText)==null?void 0:i.slice(0,2e3))??"",o=n.querySelectorAll("a[href]"),r=Array.from(o).map(c=>c.href).filter(c=>c.startsWith("http"));return{subject:e,body:a,links:r}}function Et(t,e,n,a){var l;V();const o=`${wt}${++xt}`,r=e>=70?"critical":e>=45?"high":"medium",s=a.slice(0,4).map(d=>`<li>${R(d)}</li>`).join(""),i=n==="credential_theft"?"Credential Theft Attempt":n==="scam_form"?"Scam / Impersonation Email":n==="suspicious_link"?"Suspicious Link Detected":n==="data_leakage"?"Sensitive Data at Risk":"Potential Scam Detected",c=document.createElement("div");c.id=o,c.className=`scamshield-email-banner scamshield-email-banner--${r}`,c.setAttribute("role","alert"),c.innerHTML=`
    <div class="scamshield-email-banner-header">
      <span class="scamshield-email-banner-icon">🛡️</span>
      <span class="scamshield-email-banner-title">ScamShield — ${R(i)}</span>
>>>>>>> Stashed changes
      <span class="scamshield-email-banner-score">Risk: ${e}/100</span>
      <button class="scamshield-email-banner-dismiss" aria-label="Dismiss ScamShield warning" data-banner-id="${o}">✕</button>
    </div>
    <div class="scamshield-email-banner-reasons">
      <ul>${s}</ul>
    </div>
    <div class="scamshield-email-banner-footer">
      <span class="scamshield-email-banner-footer-label">ScamShield AI Email Protection</span>
    </div>
<<<<<<< Updated upstream
  `,(l=c.querySelector(".scamshield-email-banner-dismiss"))==null||l.addEventListener("click",()=>{c.remove()}),n.insertAdjacentElement("beforebegin",c)}function Nt(n,e){return ee(),new Promise(t=>{var i,s;const a=document.createElement("div");a.className="scamshield-link-warning-backdrop",a.setAttribute("role","dialog"),a.setAttribute("aria-modal","true");const o=e.slice(0,5).map(r=>`<div class="scamshield-link-warning-reason">
            <span class="scamshield-link-warning-reason-dot"></span>
            <span>${M(r)}</span>
=======
  `,(l=c.querySelector(".scamshield-email-banner-dismiss"))==null||l.addEventListener("click",()=>{c.remove()}),t.insertAdjacentElement("beforebegin",c)}function At(t,e){return V(),new Promise(n=>{var r,s;const a=document.createElement("div");a.className="scamshield-link-warning-backdrop",a.setAttribute("role","dialog"),a.setAttribute("aria-modal","true");const o=e.slice(0,5).map(i=>`<div class="scamshield-link-warning-reason">
            <span class="scamshield-link-warning-reason-dot"></span>
            <span>${R(i)}</span>
>>>>>>> Stashed changes
          </div>`).join("");a.innerHTML=`
      <div class="scamshield-link-warning-card">
        <div class="scamshield-link-warning-title">
          🛡️ ScamShield — Suspicious Link
        </div>
<<<<<<< Updated upstream
        <div class="scamshield-link-warning-url">${M(n.slice(0,120))}${n.length>120?"…":""}</div>
=======
        <div class="scamshield-link-warning-url">${R(t.slice(0,120))}${t.length>120?"…":""}</div>
>>>>>>> Stashed changes
        <div class="scamshield-link-warning-reasons">${o}</div>
        <div class="scamshield-link-warning-actions">
          <button class="scamshield-link-warning-btn scamshield-link-warning-btn--proceed">Proceed Anyway</button>
          <button class="scamshield-link-warning-btn scamshield-link-warning-btn--back">Go Back (Recommended)</button>
        </div>
      </div>
<<<<<<< Updated upstream
    `,(i=a.querySelector(".scamshield-link-warning-btn--back"))==null||i.addEventListener("click",()=>{a.remove(),t(!1)}),(s=a.querySelector(".scamshield-link-warning-btn--proceed"))==null||s.addEventListener("click",()=>{a.remove(),t(!0)}),a.addEventListener("click",r=>{r.target===a&&(a.remove(),t(!1))}),document.body.appendChild(a)})}function M(n){return n.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}class qt extends A{constructor(){super(...arguments),this.id="gmail",this.isEmailAdapter=!0,this.readingObserver=null,this.linkHandler=null}matches(e){try{return new URL(e).hostname==="mail.google.com"}catch{return!1}}findInputElement(){return document.querySelector('div[aria-label="Message Body"][contenteditable="true"]')??document.querySelector('div[g_editable="true"]')??document.querySelector(".Am.Al.editable")??document.querySelector('[contenteditable="true"][class*="Am"]')??null}findSendButton(){return document.querySelector('div[data-tooltip*="Send"]')??document.querySelector('[aria-label*="Send"][role="button"]')??document.querySelector('[data-tooltip="Send ⌘Enter"]')??document.querySelector('[data-tooltip="Send"]')??document.querySelector(".T-I.J-J5-Ji.aoO")??null}extractText(e){return e.innerText??e.textContent??""}setInputText(e){const t=this.findInputElement();t&&(t.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e))}installHooks(e){super.installHooks(e);const t=()=>{var o;return(o=e.onPaste)==null?void 0:o.call(e)},a=this.findInputElement();a&&a.addEventListener("paste",t),this.startReadingScanner(),this.installLinkInterceptor()}destroy(){var e;super.destroy(),(e=this.readingObserver)==null||e.disconnect(),this.readingObserver=null,this.linkHandler&&(document.removeEventListener("click",this.linkHandler,{capture:!0}),this.linkHandler=null)}startReadingScanner(){this.tryScanOpenEmail(),this.readingObserver=new MutationObserver(()=>{this.tryScanOpenEmail()}),this.readingObserver.observe(document.body,{subtree:!0,childList:!0})}tryScanOpenEmail(){const e=document.querySelector(".ii.gt .a3s.aiL")??document.querySelector(".ii.gt");if(!e||e.hasAttribute(te))return;e.setAttribute(te,"1");const t=Dt();if(!t)return;const{subject:a,body:o,links:i}=t;if(!a&&!o)return;const s=window.location.hostname,r=z(a,o),c=j(o,a,s),l=[];for(const v of i.slice(0,20))try{const y=R(v);(y.isHttpOnly||y.typoSquatTarget!==null&&y.typoSquatDistance<=2||y.isIPAddress||y.hasSubdomainOfBrand||y.hasAtSymbol)&&l.push(v)}catch{}const d=[];if(r.length>0&&d.push(`Urgency language detected: "${r[0]}"`),c&&d.push(`Email mentions '${c}' — check the sender's actual domain`),l.length>0&&d.push(`${l.length} suspicious link(s) detected in this email`),d.length===0)return;const u=P({destinationUrl:l[0]??`https://${s}`,pageTitle:a,pageTextSnippet:o.slice(0,500),formLabels:[],detectedCategories:[],matchCount:0,userAction:"link_click",behaviorSignals:{}});if(u.score<=30&&d.length<2)return;const g=document.querySelector(".adn.ads")??document.querySelector(".nH.if")??e.parentElement??e;Ot(g,u.score,u.label,[...d,...u.explanation.slice(0,2)])}installLinkInterceptor(){this.linkHandler=async e=>{const a=e.target.closest("a[href]");if(!a)return;const o=a.href;if(!o||!o.startsWith("http")||!(a.closest(".ii.gt")!==null||a.closest(".a3s")!==null||a.closest("[data-message-id]")!==null))return;const s=R(o);if(!(s.isHttpOnly||s.typoSquatTarget!==null&&s.typoSquatDistance<=2||s.isIPAddress||s.hasSubdomainOfBrand||s.hasAtSymbol||s.hasSuspiciousPath))return;e.preventDefault(),e.stopImmediatePropagation();const c=P({destinationUrl:o,pageTitle:document.title,pageTextSnippet:"",formLabels:[],detectedCategories:[],matchCount:0,userAction:"link_click",behaviorSignals:{}});await Nt(o,c.explanation)&&window.open(o,"_blank","noopener,noreferrer")},document.addEventListener("click",this.linkHandler,{capture:!0})}}const Ht=`
=======
    `,(r=a.querySelector(".scamshield-link-warning-btn--back"))==null||r.addEventListener("click",()=>{a.remove(),n(!1)}),(s=a.querySelector(".scamshield-link-warning-btn--proceed"))==null||s.addEventListener("click",()=>{a.remove(),n(!0)}),a.addEventListener("click",i=>{i.target===a&&(a.remove(),n(!1))}),document.body.appendChild(a)})}function R(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}class Ct extends A{constructor(){super(...arguments),this.id="gmail",this.isEmailAdapter=!0,this.readingObserver=null,this.linkHandler=null}matches(e){try{return new URL(e).hostname==="mail.google.com"}catch{return!1}}findInputElement(){return document.querySelector('div[aria-label="Message Body"][contenteditable="true"]')??document.querySelector('div[g_editable="true"]')??document.querySelector(".Am.Al.editable")??document.querySelector('[contenteditable="true"][class*="Am"]')??null}findSendButton(){return document.querySelector('div[data-tooltip*="Send"]')??document.querySelector('[aria-label*="Send"][role="button"]')??document.querySelector('[data-tooltip="Send ⌘Enter"]')??document.querySelector('[data-tooltip="Send"]')??document.querySelector(".T-I.J-J5-Ji.aoO")??null}extractText(e){return e.innerText??e.textContent??""}setInputText(e){const n=this.findInputElement();n&&(n.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e))}installHooks(e){super.installHooks(e);const n=()=>{var o;return(o=e.onPaste)==null?void 0:o.call(e)},a=this.findInputElement();a&&a.addEventListener("paste",n),this.startReadingScanner(),this.installLinkInterceptor()}destroy(){var e;super.destroy(),(e=this.readingObserver)==null||e.disconnect(),this.readingObserver=null,this.linkHandler&&(document.removeEventListener("click",this.linkHandler,{capture:!0}),this.linkHandler=null)}startReadingScanner(){this.tryScanOpenEmail(),this.readingObserver=new MutationObserver(()=>{this.tryScanOpenEmail()}),this.readingObserver.observe(document.body,{subtree:!0,childList:!0})}tryScanOpenEmail(){this.tryScanOpenEmailAsync()}async tryScanOpenEmailAsync(){const e=document.querySelector(".ii.gt .a3s.aiL")??document.querySelector(".ii.gt");if(!e||e.hasAttribute(J))return;e.setAttribute(J,"1");const n=St();if(!n)return;const{subject:a,body:o,links:r}=n;if(!a&&!o)return;const s=window.location.hostname,i=K(a,o),c=U(o,a,s),l=[];i.length>0&&l.push(`Urgency language detected: "${i[0]}"`),c&&l.push(`Email mentions '${c}' — check the sender's actual domain`);const d=r.slice(0,5);if(d.length===0)return;const h=(await Promise.all(d.map(g=>L(g,F)))).reduce((g,b)=>b?g?b.score>g.score?b:g:b:g,null);if(!h||h.score<=30)return;const v=document.querySelector(".adn.ads")??document.querySelector(".nH.if")??e.parentElement??e;Et(v,h.score,h.label,[...l,...h.explanation.slice(0,2)])}installLinkInterceptor(){this.linkHandler=async e=>{const a=e.target.closest("a[href]");if(!a)return;const o=a.href;if(!o||!o.startsWith("http")||!(a.closest(".ii.gt")!==null||a.closest(".a3s")!==null||a.closest("[data-message-id]")!==null))return;const s=Z(o);if(!(s.isHttpOnly||s.typoSquatTarget!==null&&s.typoSquatDistance<=2||s.isIPAddress||s.hasSubdomainOfBrand||s.hasAtSymbol||s.hasSuspiciousPath))return;e.preventDefault(),e.stopImmediatePropagation();const c=await L(o,F);if(!c){window.open(o,"_blank","noopener,noreferrer");return}await At(o,c.explanation)&&window.open(o,"_blank","noopener,noreferrer")},document.addEventListener("click",this.linkHandler,{capture:!0})}}async function X(t){try{const e=await chrome.runtime.sendMessage({type:"ML_PREDICT",url:t});return(e==null?void 0:e.result)??null}catch{return null}}const It=`
>>>>>>> Stashed changes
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
<<<<<<< Updated upstream
`,ne="scamshield-owa-styles";function ae(){if(document.getElementById(ne))return;const n=document.createElement("style");n.id=ne,n.textContent=Ht,document.head.appendChild(n)}function $(n){return n.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}const oe="data-scamshield-owa-scanned";let zt=0;function jt(){var i,s;const n=document.querySelector('[aria-label*="Subject"]')??document.querySelector('div[data-unique-id="subject"]')??document.querySelector(".allowTextSelection.customScrollBar h1")??document.querySelector("div[class*='subject']"),e=((i=n==null?void 0:n.innerText)==null?void 0:i.trim())??"",t=document.querySelector('[aria-label="Message body"]')??document.querySelector(".customScrollBar .ReadingPaneContents")??document.querySelector('[data-unique-id="MessageContent"]')??document.querySelector(".allowTextSelection")??null;if(!t)return null;const a=((s=t.innerText)==null?void 0:s.slice(0,2e3))??"",o=Array.from(t.querySelectorAll("a[href]")).map(r=>r.href).filter(r=>r.startsWith("http"));return{subject:e,body:a,links:o}}function Ut(n,e,t,a){var l;ae();const o=`scamshield-owa-banner-${++zt}`,i=e>=70?"critical":e>=45?"high":"medium",s=t==="credential_theft"?"Credential Theft Attempt":t==="scam_form"?"Scam / Impersonation Email":t==="suspicious_link"?"Suspicious Link Detected":"Potential Scam Detected",r=a.slice(0,4).map(d=>`<li>${$(d)}</li>`).join(""),c=document.createElement("div");c.id=o,c.className=`scamshield-owa-banner scamshield-owa-banner--${i}`,c.setAttribute("role","alert"),c.innerHTML=`
=======
`,Q="scamshield-owa-styles";function ee(){if(document.getElementById(Q))return;const t=document.createElement("style");t.id=Q,t.textContent=It,document.head.appendChild(t)}function M(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}const te="data-scamshield-owa-scanned";let Tt=0;function Lt(){var r,s;const t=document.querySelector('[aria-label*="Subject"]')??document.querySelector('div[data-unique-id="subject"]')??document.querySelector(".allowTextSelection.customScrollBar h1")??document.querySelector("div[class*='subject']"),e=((r=t==null?void 0:t.innerText)==null?void 0:r.trim())??"",n=document.querySelector('[aria-label="Message body"]')??document.querySelector(".customScrollBar .ReadingPaneContents")??document.querySelector('[data-unique-id="MessageContent"]')??document.querySelector(".allowTextSelection")??null;if(!n)return null;const a=((s=n.innerText)==null?void 0:s.slice(0,2e3))??"",o=Array.from(n.querySelectorAll("a[href]")).map(i=>i.href).filter(i=>i.startsWith("http"));return{subject:e,body:a,links:o}}function Rt(t,e,n,a){var l;ee();const o=`scamshield-owa-banner-${++Tt}`,r=e>=70?"critical":e>=45?"high":"medium",s=n==="credential_theft"?"Credential Theft Attempt":n==="scam_form"?"Scam / Impersonation Email":n==="suspicious_link"?"Suspicious Link Detected":"Potential Scam Detected",i=a.slice(0,4).map(d=>`<li>${M(d)}</li>`).join(""),c=document.createElement("div");c.id=o,c.className=`scamshield-owa-banner scamshield-owa-banner--${r}`,c.setAttribute("role","alert"),c.innerHTML=`
>>>>>>> Stashed changes
    <div class="scamshield-owa-banner-header">
      <span class="scamshield-owa-banner-icon">🛡️</span>
      <span class="scamshield-owa-banner-title">ScamShield — ${$(s)}</span>
      <span class="scamshield-owa-banner-score">Risk: ${e}/100</span>
      <button class="scamshield-owa-banner-dismiss" aria-label="Dismiss" data-id="${o}">✕</button>
    </div>
    <div class="scamshield-owa-banner-reasons"><ul>${r}</ul></div>
    <div class="scamshield-owa-banner-footer">ScamShield AI Email Protection</div>
<<<<<<< Updated upstream
  `,(l=c.querySelector(".scamshield-owa-banner-dismiss"))==null||l.addEventListener("click",()=>{c.remove()}),n.insertAdjacentElement("beforebegin",c)}function Ft(n,e){return ae(),new Promise(t=>{var i,s;const a=document.createElement("div");a.className="scamshield-owa-link-backdrop",a.setAttribute("role","dialog"),a.setAttribute("aria-modal","true");const o=e.slice(0,5).map(r=>`<div class="scamshield-owa-link-reason">${$(r)}</div>`).join("");a.innerHTML=`
      <div class="scamshield-owa-link-card">
        <div class="scamshield-owa-link-title">🛡️ ScamShield — Suspicious Link</div>
        <div class="scamshield-owa-link-url">${$(n.slice(0,120))}${n.length>120?"…":""}</div>
=======
  `,(l=c.querySelector(".scamshield-owa-banner-dismiss"))==null||l.addEventListener("click",()=>{c.remove()}),t.insertAdjacentElement("beforebegin",c)}function Mt(t,e){return ee(),new Promise(n=>{var r,s;const a=document.createElement("div");a.className="scamshield-owa-link-backdrop",a.setAttribute("role","dialog"),a.setAttribute("aria-modal","true");const o=e.slice(0,5).map(i=>`<div class="scamshield-owa-link-reason">${M(i)}</div>`).join("");a.innerHTML=`
      <div class="scamshield-owa-link-card">
        <div class="scamshield-owa-link-title">🛡️ ScamShield — Suspicious Link</div>
        <div class="scamshield-owa-link-url">${M(t.slice(0,120))}${t.length>120?"…":""}</div>
>>>>>>> Stashed changes
        <div class="scamshield-owa-link-reasons">${o}</div>
        <div class="scamshield-owa-link-actions">
          <button class="scamshield-owa-link-btn scamshield-owa-link-btn--proceed">Proceed Anyway</button>
          <button class="scamshield-owa-link-btn scamshield-owa-link-btn--back">Go Back (Recommended)</button>
        </div>
      </div>
<<<<<<< Updated upstream
    `,(i=a.querySelector(".scamshield-owa-link-btn--back"))==null||i.addEventListener("click",()=>{a.remove(),t(!1)}),(s=a.querySelector(".scamshield-owa-link-btn--proceed"))==null||s.addEventListener("click",()=>{a.remove(),t(!0)}),a.addEventListener("click",r=>{r.target===a&&(a.remove(),t(!1))}),document.body.appendChild(a)})}class Gt extends A{constructor(){super(...arguments),this.id="outlook",this.isEmailAdapter=!0,this.readingObserver=null,this.linkHandler=null}matches(e){try{const t=new URL(e).hostname;return t==="outlook.live.com"||t==="outlook.office.com"||t==="outlook.office365.com"||t.endsWith(".outlook.live.com")||t.endsWith(".outlook.office.com")||t.endsWith(".outlook.office365.com")}catch{return!1}}findInputElement(){return document.querySelector('div[aria-label="Message body"][contenteditable="true"]')??document.querySelector('div[aria-label="Message Body"][contenteditable="true"]')??document.querySelector('[contenteditable="true"][class*="dFCbN"]')??document.querySelector('.ms-TextField-field[contenteditable="true"]')??null}findSendButton(){var e;return document.querySelector('button[aria-label*="Send"]')??document.querySelector('button[title*="Send"]')??((e=document.querySelector('[data-icon-name="Send"]'))==null?void 0:e.closest("button"))??document.querySelector('[aria-label="Send (Ctrl+Enter)"]')??null}extractText(e){return e.innerText??e.textContent??""}setInputText(e){const t=this.findInputElement();t&&(t.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e))}installHooks(e){super.installHooks(e);const t=()=>{var o;return(o=e.onPaste)==null?void 0:o.call(e)},a=this.findInputElement();a&&a.addEventListener("paste",t),this.startReadingScanner(),this.installLinkInterceptor()}destroy(){var e;super.destroy(),(e=this.readingObserver)==null||e.disconnect(),this.readingObserver=null,this.linkHandler&&(document.removeEventListener("click",this.linkHandler,{capture:!0}),this.linkHandler=null)}startReadingScanner(){this.tryScanOpenEmail(),this.readingObserver=new MutationObserver(()=>{this.tryScanOpenEmail()}),this.readingObserver.observe(document.body,{subtree:!0,childList:!0})}tryScanOpenEmail(){const e=document.querySelector('[aria-label="Message body"]')??document.querySelector(".ReadingPaneContents")??document.querySelector('[data-unique-id="MessageContent"]');if(!e||e.hasAttribute(oe))return;e.setAttribute(oe,"1");const t=jt();if(!t)return;const{subject:a,body:o,links:i}=t;if(!a&&!o)return;const s=window.location.hostname,r=z(a,o),c=j(o,a,s),l=[];for(const v of i.slice(0,20))try{const y=R(v);(y.isHttpOnly||y.typoSquatTarget!==null&&y.typoSquatDistance<=2||y.isIPAddress||y.hasSubdomainOfBrand||y.hasAtSymbol)&&l.push(v)}catch{}const d=[];if(r.length>0&&d.push(`Urgency language: "${r[0]}"`),c&&d.push(`Email mentions '${c}' — verify the sender domain`),l.length>0&&d.push(`${l.length} suspicious link(s) found in this email`),d.length===0)return;const u=P({destinationUrl:l[0]??`https://${s}`,pageTitle:a,pageTextSnippet:o.slice(0,500),formLabels:[],detectedCategories:[],matchCount:0,userAction:"link_click",behaviorSignals:{}});if(u.score<=30&&d.length<2)return;const g=document.querySelector(".ms-ScrollablePane--contentContainer")??e.parentElement??e;Ut(g,u.score,u.label,[...d,...u.explanation.slice(0,2)])}installLinkInterceptor(){this.linkHandler=async e=>{const a=e.target.closest("a[href]");if(!a)return;const o=a.href;if(!o||!o.startsWith("http")||!(a.closest('[aria-label="Message body"]')!==null||a.closest(".ReadingPaneContents")!==null||a.closest('[data-unique-id="MessageContent"]')!==null))return;const s=R(o);if(!(s.isHttpOnly||s.typoSquatTarget!==null&&s.typoSquatDistance<=2||s.isIPAddress||s.hasSubdomainOfBrand||s.hasAtSymbol||s.hasSuspiciousPath))return;e.preventDefault(),e.stopImmediatePropagation();const c=P({destinationUrl:o,pageTitle:document.title,pageTextSnippet:"",formLabels:[],detectedCategories:[],matchCount:0,userAction:"link_click",behaviorSignals:{}});await Ft(o,c.explanation)&&window.open(o,"_blank","noopener,noreferrer")},document.addEventListener("click",this.linkHandler,{capture:!0})}}const Kt=[new It,new Lt,new Rt,new Pt,new qt,new Gt];function Wt(n){return Kt.find(e=>e.matches(n))??null}const Zt=Object.fromEntries(Object.entries({ext_name:{message:"ScamShield"},ext_description:{message:"Detect and prevent sensitive data from being sent to external AI tools"},header_subtitle:{message:"Data Protection"},theme_toggle_title:{message:"Switch theme"},tab_activity:{message:"Activity"},tab_prompts:{message:"Prompt Library"},status_checking:{message:"Checking…"},status_connected:{message:"Connected & Protected"},status_disconnected:{message:"Not connected — default settings"},badge_active:{message:"Active"},badge_na:{message:"N/A"},badge_company:{message:"Company"},section_today:{message:"Today's Activity"},stat_detected:{message:"Detected"},stat_blocked:{message:"Blocked"},stat_override:{message:"Override"},section_current_page:{message:"Current Page"},info_ai_tool:{message:"AI Tool"},info_protection:{message:"Protection"},current_tool_none:{message:"No AI tool"},section_recent:{message:"Recent Detections"},empty_no_detections:{message:"No detections yet."},empty_session_clean:{message:"Your session is clean."},action_blocked:{message:"Blocked"},action_override:{message:"Override"},action_warning:{message:"Warning"},section_connect:{message:"Optional: Connect enterprise dashboard"},input_url_placeholder:{message:"Dashboard URL (e.g. http://localhost:3000)"},input_token_placeholder:{message:"Auth Token"},btn_connect:{message:"Connect"},connect_standalone_hint:{message:"Not required in standalone mode — the extension works without a dashboard."},btn_open_dashboard:{message:"Open Dashboard"},section_company_library:{message:"Company Library"},section_my_prompts:{message:"My Prompts"},btn_new:{message:"New"},prompt_form_new:{message:"New Prompt"},prompt_form_edit:{message:"Edit Prompt"},prompt_title_placeholder:{message:"Title (e.g. 'Code Review Checklist')"},prompt_content_placeholder:{message:"Prompt text…"},btn_save:{message:"Save"},btn_cancel:{message:"Cancel"},btn_use:{message:"Use"},btn_edit_title:{message:"Edit"},btn_delete_title:{message:"Delete"},prompts_empty_line1:{message:"No personal prompts saved yet."},prompts_empty_line2:{message:"Click <strong>New</strong> to create your first prompt."},footer_tagline:{message:"Privacy-first AI Governance"},category_email:{message:"Email address"},category_phone:{message:"Phone number"},category_iban:{message:"IBAN"},category_swift_bic:{message:"SWIFT/BIC code"},category_credit_card:{message:"Credit card"},category_address:{message:"Postal address"},category_customer_id:{message:"Customer / order ID"},category_employee_id:{message:"Employee ID"},category_secret:{message:"Secret / API key"},category_hr_data:{message:"HR data"},category_custom_keyword:{message:"Restricted keyword"},category_email_risk:{message:"Email addresses are personal data under GDPR Art. 4 and must not be transmitted to external AI services without a legal basis."},category_email_action:{message:"Replace the address with a neutral phrase such as 'the user concerned' or 'colleague XY' — no real mail address."},category_phone_risk:{message:"Phone numbers allow direct identification of individuals and are subject to data protection rules."},category_phone_action:{message:"Remove the number or replace it with '[phone number]'. Describe the matter without a concrete sequence of digits."},category_iban_risk:{message:"IBAN numbers are highly sensitive banking data. Unauthorised disclosure can have civil and criminal consequences."},category_iban_action:{message:"Remove the IBAN completely. Use 'the account of the person concerned' without any account number instead."},category_swift_bic_risk:{message:"SWIFT/BIC codes identify banks in international wire transfers and can expose sensitive financial routing information."},category_swift_bic_action:{message:"Remove the SWIFT/BIC code. Refer to the bank or transfer route without including the concrete identifier."},category_credit_card_risk:{message:"Credit card data is subject to PCI-DSS compliance obligations. Transmitting it to external services is prohibited."},category_credit_card_action:{message:"Remove the card number. Describe the issue with 'the payment method' without any concrete digits."},category_address_risk:{message:"Postal addresses allow physical localisation of individuals and are protected data under GDPR."},category_address_action:{message:"Replace the address with 'customer address' or 'shipping address' — without street, ZIP, or city."},category_customer_id_risk:{message:"Customer and order numbers can be used to identify individuals or link data sets."},category_customer_id_action:{message:"Pseudonymise the ID (e.g. 'customer A', 'order #XYZ') or describe the case without a real reference number."},category_employee_id_risk:{message:"Employee numbers are internal identifiers and must not be shared with external services."},category_employee_id_action:{message:"Replace the number with a role description such as 'the employee concerned' or 'colleague from team X'."},category_secret_risk:{message:"API keys, passwords, and tokens grant access to systems. A compromise can lead to serious security incidents."},category_secret_action:{message:"Remove the secret immediately and rotate it in your system. Describe the issue without any concrete credentials."},category_hr_data_risk:{message:"Salary data, social security numbers, and other HR information are particularly sensitive data under GDPR Art. 9."},category_hr_data_action:{message:"Replace concrete HR data with generic descriptions ('salary range', 'person concerned') without real values."},category_custom_keyword_risk:{message:"This term has been classified as confidential by your organisation's compliance policies."},category_custom_keyword_action:{message:"Remove or rephrase the flagged term in line with your internal communication policies."},category_unknown:{message:"Sensitive data"},category_unknown_risk:{message:"This content was flagged as potentially sensitive by the compliance policy."},category_unknown_action:{message:"Review the flagged content and remove or rephrase any sensitive information before sending."},overlay_title_blocked:{message:"Transmission blocked"},overlay_title_warning:{message:"Sensitive data detected"},overlay_risk_critical:{message:"Critical risk"},overlay_risk_high:{message:"High risk"},overlay_risk_medium:{message:"Medium risk"},overlay_risk_low:{message:"Low risk"},overlay_risk_signals_label:{message:"Risk signals"},overlay_risk_score_title:{message:"Composite risk score"},overlay_default_block_message:{message:"This message contains restricted data and cannot be sent under your organisation's compliance policies."},overlay_default_warn_message:{message:"Your message contains potentially sensitive information. Please review it carefully before continuing."},overlay_why_blocked:{message:"Why was this blocked?"},overlay_section_detected_data:{message:"Detected data"},overlay_recommendation_label:{message:"Recommendation"},overlay_triggered_policies:{message:"Triggered policies"},overlay_redact_section_label:{message:"Cleaned version"},overlay_redact_hint:{message:"Sensitive parts have been replaced with placeholders. You can still adjust the text before sending."},overlay_redact_textarea_aria:{message:"Cleaned text"},overlay_btn_anonymize:{message:"Anonymise text"},overlay_btn_send_redacted:{message:"Send cleaned"},overlay_btn_back:{message:"Back & edit"},overlay_btn_override_send:{message:"Override & send"},overlay_btn_send_anyway:{message:"Send anyway"},overlay_btn_leak_replay:{message:"View Leak Replay"},overlay_lr_title:{message:"Leak Replay"},overlay_lr_subtitle:{message:"What would have been transmitted"},overlay_lr_back:{message:"Back"},overlay_lr_blocked_status:{message:"Blocked before transmission"},overlay_lr_what_exposed:{message:"What would have been exposed"},overlay_lr_privacy_note:{message:"Raw values shown in memory only. Nothing is stored or sent."},overlay_block_only_notice:{message:"Policy enforced — override not permitted"}}).map(([n,e])=>[n,e.message]));function m(n,e){var o,i;const t=(o=globalThis.chrome)==null?void 0:o.i18n,a=(i=t==null?void 0:t.getMessage)==null?void 0:i.call(t,n,e);return a||(Zt[n]??n)}const Yt={email:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',phone:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.15 12 19.79 19.79 0 0 1 1.08 3.18 2 2 0 0 1 3.07 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21 16l.92.92z"/></svg>',iban:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',swift_bic:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/><path d="M6 15h12"/></svg>',credit_card:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',address:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>',customer_id:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/><path d="M16 12h.01M12 12h.01M8 12h.01"/></svg>',employee_id:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',secret:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>',hr_data:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',custom_keyword:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'},Vt='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',Jt={secret:"#ef4444",credit_card:"#f97316",iban:"#f97316",swift_bic:"#eab308",hr_data:"#a855f7",email:"#3b82f6",phone:"#3b82f6",address:"#6366f1",employee_id:"#14b8a6",customer_id:"#14b8a6",custom_keyword:"#6b7280"};let D=null;function x(n){const e=document.createElement("div");return e.textContent=n,e.innerHTML}function Xt(n,e){var i,s;O();const t=n.map(r=>`
      <div class="acc-lr-item" style="--cat-accent:${Jt[r.category]??"#6b7280"}">
        <div class="acc-lr-item-header">
          <span class="acc-lr-item-icon">${Yt[r.category]??Vt}</span>
          <span class="acc-lr-item-exposure">${x(r.exposureType)}</span>
=======
    `,(r=a.querySelector(".scamshield-owa-link-btn--back"))==null||r.addEventListener("click",()=>{a.remove(),n(!1)}),(s=a.querySelector(".scamshield-owa-link-btn--proceed"))==null||s.addEventListener("click",()=>{a.remove(),n(!0)}),a.addEventListener("click",i=>{i.target===a&&(a.remove(),n(!1))}),document.body.appendChild(a)})}class Bt extends A{constructor(){super(...arguments),this.id="outlook",this.isEmailAdapter=!0,this.readingObserver=null,this.linkHandler=null}matches(e){try{const n=new URL(e).hostname;return n==="outlook.live.com"||n==="outlook.office.com"||n==="outlook.office365.com"||n.endsWith(".outlook.live.com")||n.endsWith(".outlook.office.com")||n.endsWith(".outlook.office365.com")}catch{return!1}}findInputElement(){return document.querySelector('div[aria-label="Message body"][contenteditable="true"]')??document.querySelector('div[aria-label="Message Body"][contenteditable="true"]')??document.querySelector('[contenteditable="true"][class*="dFCbN"]')??document.querySelector('.ms-TextField-field[contenteditable="true"]')??null}findSendButton(){var e;return document.querySelector('button[aria-label*="Send"]')??document.querySelector('button[title*="Send"]')??((e=document.querySelector('[data-icon-name="Send"]'))==null?void 0:e.closest("button"))??document.querySelector('[aria-label="Send (Ctrl+Enter)"]')??null}extractText(e){return e.innerText??e.textContent??""}setInputText(e){const n=this.findInputElement();n&&(n.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e))}installHooks(e){super.installHooks(e);const n=()=>{var o;return(o=e.onPaste)==null?void 0:o.call(e)},a=this.findInputElement();a&&a.addEventListener("paste",n),this.startReadingScanner(),this.installLinkInterceptor()}destroy(){var e;super.destroy(),(e=this.readingObserver)==null||e.disconnect(),this.readingObserver=null,this.linkHandler&&(document.removeEventListener("click",this.linkHandler,{capture:!0}),this.linkHandler=null)}startReadingScanner(){this.tryScanOpenEmail(),this.readingObserver=new MutationObserver(()=>{this.tryScanOpenEmail()}),this.readingObserver.observe(document.body,{subtree:!0,childList:!0})}tryScanOpenEmail(){this.tryScanOpenEmailAsync()}async tryScanOpenEmailAsync(){const e=document.querySelector('[aria-label="Message body"]')??document.querySelector(".ReadingPaneContents")??document.querySelector('[data-unique-id="MessageContent"]');if(!e||e.hasAttribute(te))return;e.setAttribute(te,"1");const n=Lt();if(!n)return;const{subject:a,body:o,links:r}=n;if(!a&&!o)return;const s=window.location.hostname,i=K(a,o),c=U(o,a,s),l=[];i.length>0&&l.push(`Urgency language: "${i[0]}"`),c&&l.push(`Email mentions '${c}' — verify the sender domain`);const d=r.slice(0,5);if(d.length===0)return;const h=(await Promise.all(d.map(g=>L(g,X)))).reduce((g,b)=>b?g?b.score>g.score?b:g:b:g,null);if(!h||h.score<=30)return;const v=document.querySelector(".ms-ScrollablePane--contentContainer")??e.parentElement??e;Rt(v,h.score,h.label,[...l,...h.explanation.slice(0,2)])}installLinkInterceptor(){this.linkHandler=async e=>{const a=e.target.closest("a[href]");if(!a)return;const o=a.href;if(!o||!o.startsWith("http")||!(a.closest('[aria-label="Message body"]')!==null||a.closest(".ReadingPaneContents")!==null||a.closest('[data-unique-id="MessageContent"]')!==null))return;const s=Z(o);if(!(s.isHttpOnly||s.typoSquatTarget!==null&&s.typoSquatDistance<=2||s.isIPAddress||s.hasSubdomainOfBrand||s.hasAtSymbol||s.hasSuspiciousPath))return;e.preventDefault(),e.stopImmediatePropagation();const c=await L(o,X);if(!c){window.open(o,"_blank","noopener,noreferrer");return}await Mt(o,c.explanation)&&window.open(o,"_blank","noopener,noreferrer")},document.addEventListener("click",this.linkHandler,{capture:!0})}}const Pt=[new ct,new lt,new dt,new mt,new Ct,new Bt];function Ot(t){return Pt.find(e=>e.matches(t))??null}const $t=Object.fromEntries(Object.entries({ext_name:{message:"ScamShield"},ext_description:{message:"Detect and prevent sensitive data from being sent to external AI tools"},header_subtitle:{message:"Data Protection"},theme_toggle_title:{message:"Switch theme"},tab_activity:{message:"Activity"},tab_prompts:{message:"Prompt Library"},status_checking:{message:"Checking…"},status_connected:{message:"Connected & Protected"},status_disconnected:{message:"Not connected — default settings"},badge_active:{message:"Active"},badge_na:{message:"N/A"},badge_company:{message:"Company"},section_today:{message:"Today's Activity"},stat_detected:{message:"Detected"},stat_blocked:{message:"Blocked"},stat_override:{message:"Override"},section_current_page:{message:"Current Page"},info_ai_tool:{message:"AI Tool"},info_protection:{message:"Protection"},current_tool_none:{message:"No AI tool"},section_recent:{message:"Recent Detections"},empty_no_detections:{message:"No detections yet."},empty_session_clean:{message:"Your session is clean."},action_blocked:{message:"Blocked"},action_override:{message:"Override"},action_warning:{message:"Warning"},section_connect:{message:"Optional: Connect enterprise dashboard"},input_url_placeholder:{message:"Dashboard URL (e.g. http://localhost:3000)"},input_token_placeholder:{message:"Auth Token"},btn_connect:{message:"Connect"},connect_standalone_hint:{message:"Not required in standalone mode — the extension works without a dashboard."},btn_open_dashboard:{message:"Open Dashboard"},section_company_library:{message:"Company Library"},section_my_prompts:{message:"My Prompts"},btn_new:{message:"New"},prompt_form_new:{message:"New Prompt"},prompt_form_edit:{message:"Edit Prompt"},prompt_title_placeholder:{message:"Title (e.g. 'Code Review Checklist')"},prompt_content_placeholder:{message:"Prompt text…"},btn_save:{message:"Save"},btn_cancel:{message:"Cancel"},btn_use:{message:"Use"},btn_edit_title:{message:"Edit"},btn_delete_title:{message:"Delete"},prompts_empty_line1:{message:"No personal prompts saved yet."},prompts_empty_line2:{message:"Click <strong>New</strong> to create your first prompt."},footer_tagline:{message:"Privacy-first AI Governance"},category_email:{message:"Email address"},category_phone:{message:"Phone number"},category_iban:{message:"IBAN"},category_swift_bic:{message:"SWIFT/BIC code"},category_credit_card:{message:"Credit card"},category_address:{message:"Postal address"},category_customer_id:{message:"Customer / order ID"},category_employee_id:{message:"Employee ID"},category_secret:{message:"Secret / API key"},category_hr_data:{message:"HR data"},category_custom_keyword:{message:"Restricted keyword"},category_email_risk:{message:"Email addresses are personal data under GDPR Art. 4 and must not be transmitted to external AI services without a legal basis."},category_email_action:{message:"Replace the address with a neutral phrase such as 'the user concerned' or 'colleague XY' — no real mail address."},category_phone_risk:{message:"Phone numbers allow direct identification of individuals and are subject to data protection rules."},category_phone_action:{message:"Remove the number or replace it with '[phone number]'. Describe the matter without a concrete sequence of digits."},category_iban_risk:{message:"IBAN numbers are highly sensitive banking data. Unauthorised disclosure can have civil and criminal consequences."},category_iban_action:{message:"Remove the IBAN completely. Use 'the account of the person concerned' without any account number instead."},category_swift_bic_risk:{message:"SWIFT/BIC codes identify banks in international wire transfers and can expose sensitive financial routing information."},category_swift_bic_action:{message:"Remove the SWIFT/BIC code. Refer to the bank or transfer route without including the concrete identifier."},category_credit_card_risk:{message:"Credit card data is subject to PCI-DSS compliance obligations. Transmitting it to external services is prohibited."},category_credit_card_action:{message:"Remove the card number. Describe the issue with 'the payment method' without any concrete digits."},category_address_risk:{message:"Postal addresses allow physical localisation of individuals and are protected data under GDPR."},category_address_action:{message:"Replace the address with 'customer address' or 'shipping address' — without street, ZIP, or city."},category_customer_id_risk:{message:"Customer and order numbers can be used to identify individuals or link data sets."},category_customer_id_action:{message:"Pseudonymise the ID (e.g. 'customer A', 'order #XYZ') or describe the case without a real reference number."},category_employee_id_risk:{message:"Employee numbers are internal identifiers and must not be shared with external services."},category_employee_id_action:{message:"Replace the number with a role description such as 'the employee concerned' or 'colleague from team X'."},category_secret_risk:{message:"API keys, passwords, and tokens grant access to systems. A compromise can lead to serious security incidents."},category_secret_action:{message:"Remove the secret immediately and rotate it in your system. Describe the issue without any concrete credentials."},category_hr_data_risk:{message:"Salary data, social security numbers, and other HR information are particularly sensitive data under GDPR Art. 9."},category_hr_data_action:{message:"Replace concrete HR data with generic descriptions ('salary range', 'person concerned') without real values."},category_custom_keyword_risk:{message:"This term has been classified as confidential by your organisation's compliance policies."},category_custom_keyword_action:{message:"Remove or rephrase the flagged term in line with your internal communication policies."},category_unknown:{message:"Sensitive data"},category_unknown_risk:{message:"This content was flagged as potentially sensitive by the compliance policy."},category_unknown_action:{message:"Review the flagged content and remove or rephrase any sensitive information before sending."},overlay_title_blocked:{message:"Transmission blocked"},overlay_title_warning:{message:"Sensitive data detected"},overlay_risk_critical:{message:"Critical risk"},overlay_risk_high:{message:"High risk"},overlay_risk_medium:{message:"Medium risk"},overlay_risk_low:{message:"Low risk"},overlay_risk_signals_label:{message:"Risk signals"},overlay_risk_score_title:{message:"Composite risk score"},overlay_default_block_message:{message:"This message contains restricted data and cannot be sent under your organisation's compliance policies."},overlay_default_warn_message:{message:"Your message contains potentially sensitive information. Please review it carefully before continuing."},overlay_why_blocked:{message:"Why was this blocked?"},overlay_section_detected_data:{message:"Detected data"},overlay_recommendation_label:{message:"Recommendation"},overlay_triggered_policies:{message:"Triggered policies"},overlay_redact_section_label:{message:"Cleaned version"},overlay_redact_hint:{message:"Sensitive parts have been replaced with placeholders. You can still adjust the text before sending."},overlay_redact_textarea_aria:{message:"Cleaned text"},overlay_btn_anonymize:{message:"Anonymise text"},overlay_btn_send_redacted:{message:"Send cleaned"},overlay_btn_back:{message:"Back & edit"},overlay_btn_override_send:{message:"Override & send"},overlay_btn_send_anyway:{message:"Send anyway"},overlay_btn_leak_replay:{message:"View Leak Replay"},overlay_lr_title:{message:"Leak Replay"},overlay_lr_subtitle:{message:"What would have been transmitted"},overlay_lr_back:{message:"Back"},overlay_lr_blocked_status:{message:"Blocked before transmission"},overlay_lr_what_exposed:{message:"What would have been exposed"},overlay_lr_privacy_note:{message:"Raw values shown in memory only. Nothing is stored or sent."},overlay_block_only_notice:{message:"Policy enforced — override not permitted"}}).map(([t,e])=>[t,e.message]));function m(t,e){var o,r;const n=(o=globalThis.chrome)==null?void 0:o.i18n,a=(r=n==null?void 0:n.getMessage)==null?void 0:r.call(n,t,e);return a||($t[t]??t)}const Dt={email:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',phone:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.15 12 19.79 19.79 0 0 1 1.08 3.18 2 2 0 0 1 3.07 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21 16l.92.92z"/></svg>',iban:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',swift_bic:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/><path d="M6 15h12"/></svg>',credit_card:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',address:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>',customer_id:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/><path d="M16 12h.01M12 12h.01M8 12h.01"/></svg>',employee_id:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',secret:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>',hr_data:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',custom_keyword:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'},qt='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',Nt={secret:"#ef4444",credit_card:"#f97316",iban:"#f97316",swift_bic:"#eab308",hr_data:"#a855f7",email:"#3b82f6",phone:"#3b82f6",address:"#6366f1",employee_id:"#14b8a6",customer_id:"#14b8a6",custom_keyword:"#6b7280"};let B=null;function x(t){const e=document.createElement("div");return e.textContent=t,e.innerHTML}function Ht(t,e){var r,s;P();const n=t.map(i=>`
      <div class="acc-lr-item" style="--cat-accent:${Nt[i.category]??"#6b7280"}">
        <div class="acc-lr-item-header">
          <span class="acc-lr-item-icon">${Dt[i.category]??qt}</span>
          <span class="acc-lr-item-exposure">${x(i.exposureType)}</span>
>>>>>>> Stashed changes
        </div>
        <div class="acc-lr-item-value-row">
          <code class="acc-lr-item-value">${x(r.maskedValue)}</code>
          <span class="acc-lr-item-blocked-chip">
            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            Blocked
          </span>
        </div>
        <p class="acc-lr-item-impact">${x(r.possibleImpact)}</p>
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
            <h2 class="acc-lr-title" id="acc-lr-title">${x(m("overlay_lr_title"))}</h2>
            <p class="acc-lr-subtitle">${x(m("overlay_lr_subtitle")||"What would have been sent")}</p>
          </div>
        </div>
        <button class="acc-lr-close" id="acc-lr-close" aria-label="Close">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div class="acc-lr-status-bar">
        <div class="acc-lr-status-chip">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          ${x(m("overlay_lr_blocked_status"))}
        </div>
        <span class="acc-lr-item-count">${t.length} ${t.length===1?"data type":"data types"} intercepted</span>
      </div>

      <div class="acc-lr-section-label">${x(m("overlay_lr_what_exposed"))}</div>

      <div class="acc-lr-items">
        ${n}
      </div>

      <div class="acc-lr-footer">
        <div class="acc-lr-privacy">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          ${x(m("overlay_lr_privacy_note"))}
        </div>
      </div>

<<<<<<< Updated upstream
    </div>`,document.body.appendChild(a),requestAnimationFrame(()=>{a.classList.add("is-visible")}),(i=document.getElementById("acc-lr-close"))==null||i.focus(),(s=document.getElementById("acc-lr-close"))==null||s.addEventListener("click",O),a.addEventListener("click",r=>{r.target===a&&O()});const o=r=>{r.key==="Escape"&&O()};D=o,document.addEventListener("keydown",o)}function O(){const n=document.getElementById("acc-lr-modal");n&&(n.classList.remove("is-visible"),n.addEventListener("transitionend",()=>n.remove(),{once:!0}),setTimeout(()=>n.remove(),300)),D&&(document.removeEventListener("keydown",D),D=null)}const se=new Set(["email","phone","iban","swift_bic","credit_card","address","customer_id","employee_id","secret","hr_data","custom_keyword"]);function ie(n){return se.has(n)?m(`category_${n}`):m("category_unknown")}function Qt(n){return se.has(n)?{risk:m(`category_${n}_risk`),action:m(`category_${n}_action`)}:{risk:m("category_unknown_risk"),action:m("category_unknown_action")}}const re={email:`<svg class="acc-overlay-tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
=======
    </div>`,document.body.appendChild(a),requestAnimationFrame(()=>{a.classList.add("is-visible")}),(r=document.getElementById("acc-lr-close"))==null||r.focus(),(s=document.getElementById("acc-lr-close"))==null||s.addEventListener("click",P),a.addEventListener("click",i=>{i.target===a&&P()});const o=i=>{i.key==="Escape"&&P()};B=o,document.addEventListener("keydown",o)}function P(){const t=document.getElementById("acc-lr-modal");t&&(t.classList.remove("is-visible"),t.addEventListener("transitionend",()=>t.remove(),{once:!0}),setTimeout(()=>t.remove(),300)),B&&(document.removeEventListener("keydown",B),B=null)}const ne=new Set(["email","phone","iban","swift_bic","credit_card","address","customer_id","employee_id","secret","hr_data","custom_keyword"]);function ae(t){return ne.has(t)?m(`category_${t}`):m("category_unknown")}function zt(t){return ne.has(t)?{risk:m(`category_${t}_risk`),action:m(`category_${t}_action`)}:{risk:m("category_unknown_risk"),action:m("category_unknown_action")}}const oe={email:`<svg class="acc-overlay-tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
>>>>>>> Stashed changes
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
<<<<<<< Updated upstream
  </svg>`},ce=`<svg class="acc-overlay-tag-icon" viewBox="0 0 24 24" fill="none"
=======
  </svg>`},re=`<svg class="acc-overlay-tag-icon" viewBox="0 0 24 24" fill="none"
>>>>>>> Stashed changes
  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="12" cy="12" r="10"/>
  <line x1="12" y1="8" x2="12" y2="12"/>
  <line x1="12" y1="16" x2="12.01" y2="16"/>
<<<<<<< Updated upstream
</svg>`,en=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
=======
</svg>`,jt=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
>>>>>>> Stashed changes
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  <line x1="12" y1="8" x2="12" y2="13"/>
  <circle cx="12" cy="16.5" r="0.6" fill="currentColor" stroke="none"/>
<<<<<<< Updated upstream
</svg>`,tn=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
=======
</svg>`,Gt=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
>>>>>>> Stashed changes
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  <line x1="9.5" y1="9.5" x2="14.5" y2="14.5"/>
  <line x1="14.5" y1="9.5" x2="9.5" y2="14.5"/>
<<<<<<< Updated upstream
</svg>`,nn=`<svg class="acc-overlay-footer-icon" viewBox="0 0 24 24" fill="none"
  stroke="currentColor" stroke-width="2" stroke-linecap="round"
  stroke-linejoin="round" aria-hidden="true">
  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
</svg>`,an=`<svg class="acc-overlay-reasons-chevron" viewBox="0 0 24 24" fill="none"
  stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
  <polyline points="6 9 12 15 18 9"/>
</svg>`,on=`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
=======
</svg>`,Kt=`<svg class="acc-overlay-footer-icon" viewBox="0 0 24 24" fill="none"
  stroke="currentColor" stroke-width="2" stroke-linecap="round"
  stroke-linejoin="round" aria-hidden="true">
  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
</svg>`,Ut=`<svg class="acc-overlay-reasons-chevron" viewBox="0 0 24 24" fill="none"
  stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
  <polyline points="6 9 12 15 18 9"/>
</svg>`,Wt=`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
>>>>>>> Stashed changes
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
<<<<<<< Updated upstream
</svg>`;let N=null;const sn={critical:"overlay_risk_critical",high:"overlay_risk_high",medium:"overlay_risk_medium",low:"overlay_risk_low"},le={category_criticality:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',volume:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',category_correlation:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',destination_risk:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'};function rn(n){var _e,ke,we,xe,Se,Ee,Ae,Ce;C();const e=n.action==="block",t=e?"block":"warn",a=m(e?"overlay_title_blocked":"overlay_title_warning"),o=n.riskLevel?sn[n.riskLevel]??"overlay_risk_critical":e?"overlay_risk_critical":"overlay_risk_high",i=m(o),s=n.riskScore!=null?`${i} · ${n.riskScore}/100`:i,r=n.userMessage??m(e?"overlay_default_block_message":"overlay_default_warn_message"),c=n.riskSignals&&n.riskSignals.length>0?`
    <div class="acc-overlay-risk-signals">
      <div class="acc-overlay-risk-signals-label">${h(m("overlay_risk_signals_label"))}</div>
      ${n.riskSignals.map(p=>`
          <div class="acc-overlay-risk-signal-row">
            <span class="acc-overlay-risk-signal-icon">${le[p.signal]??le.category_criticality}</span>
            <span class="acc-overlay-risk-signal-desc">${h(p.description)}</span>
            <span class="acc-overlay-risk-signal-pts">+${p.weight}</span>
          </div>`).join("")}
    </div>`:"";n.riskScore!=null&&`${h(m("overlay_risk_score_title"))}${n.riskScore}`;const l=n.categories.map(p=>{const b=re[p]??ce,w=h(ie(p));return`<span class="acc-overlay-tag">${b}${w}</span>`}).join(""),d=n.categories.length?`
    <div class="acc-overlay-reasons">
      <button class="acc-overlay-reasons-toggle" aria-expanded="false" id="acc-reasons-toggle">
        ${h(m("overlay_why_blocked"))}
        ${an}
      </button>
      <div class="acc-overlay-reasons-body" id="acc-reasons-body">
        ${n.categories.map(p=>{const b=Qt(p),w=h(ie(p));return`
            <div class="acc-overlay-explanation">
              <div class="acc-overlay-explanation-header">
                ${re[p]??ce}
=======
</svg>`;let O=null;const Zt={critical:"overlay_risk_critical",high:"overlay_risk_high",medium:"overlay_risk_medium",low:"overlay_risk_low"},se={category_criticality:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',volume:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',category_correlation:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',destination_risk:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'};function Ft(t){var pe,ye,he,ge,fe,be,ve,_e;C();const e=t.action==="block",n=e?"block":"warn",a=m(e?"overlay_title_blocked":"overlay_title_warning"),o=t.riskLevel?Zt[t.riskLevel]??"overlay_risk_critical":e?"overlay_risk_critical":"overlay_risk_high",r=m(o),s=t.riskScore!=null?`${r} · ${t.riskScore}/100`:r,i=t.userMessage??m(e?"overlay_default_block_message":"overlay_default_warn_message"),c=t.riskSignals&&t.riskSignals.length>0?`
    <div class="acc-overlay-risk-signals">
      <div class="acc-overlay-risk-signals-label">${y(m("overlay_risk_signals_label"))}</div>
      ${t.riskSignals.map(u=>`
          <div class="acc-overlay-risk-signal-row">
            <span class="acc-overlay-risk-signal-icon">${se[u.signal]??se.category_criticality}</span>
            <span class="acc-overlay-risk-signal-desc">${y(u.description)}</span>
            <span class="acc-overlay-risk-signal-pts">+${u.weight}</span>
          </div>`).join("")}
    </div>`:"";t.riskScore!=null&&`${y(m("overlay_risk_score_title"))}${t.riskScore}`;const l=t.categories.map(u=>{const f=oe[u]??re,w=y(ae(u));return`<span class="acc-overlay-tag">${f}${w}</span>`}).join(""),d=t.categories.length?`
    <div class="acc-overlay-reasons">
      <button class="acc-overlay-reasons-toggle" aria-expanded="false" id="acc-reasons-toggle">
        ${y(m("overlay_why_blocked"))}
        ${Ut}
      </button>
      <div class="acc-overlay-reasons-body" id="acc-reasons-body">
        ${t.categories.map(u=>{const f=zt(u),w=y(ae(u));return`
            <div class="acc-overlay-explanation">
              <div class="acc-overlay-explanation-header">
                ${oe[u]??re}
>>>>>>> Stashed changes
                <span>${w}</span>
              </div>
              <p class="acc-overlay-explanation-risk">${y(f.risk)}</p>
              <div class="acc-overlay-explanation-action">
<<<<<<< Updated upstream
                <span class="acc-overlay-explanation-action-label">${h(m("overlay_recommendation_label"))}</span>
                ${h(b.action)}
=======
                <span class="acc-overlay-explanation-action-label">${y(m("overlay_recommendation_label"))}</span>
                ${y(f.action)}
>>>>>>> Stashed changes
              </div>
            </div>`}).join("")}
        ${c}
        ${t.reasons.length?`
          <div class="acc-overlay-policy-reasons">
<<<<<<< Updated upstream
            <span class="acc-overlay-policy-reasons-label">${h(m("overlay_triggered_policies"))}</span>
            <ul>${n.reasons.map(p=>`<li>${h(p)}</li>`).join("")}</ul>
          </div>`:""}
      </div>
    </div>`:"",u={safe:"✅",data_leakage:"💧",credential_theft:"🔑",scam_form:"🎣",suspicious_link:"🔗"},g=n.aiRisk&&n.aiRisk.label!=="safe"?`
    <div class="acc-overlay-ai-panel">
      <div class="acc-overlay-section-label">AI Analysis</div>
      <div class="acc-overlay-ai-row">
        <span class="acc-overlay-ai-icon">${u[n.aiRisk.label]??"⚠️"}</span>
        <span class="acc-overlay-ai-label">${h(n.aiRisk.label.replace(/_/g," "))}</span>
        <span class="acc-overlay-ai-score">${Math.round(n.aiRisk.score)}/100</span>
        <span class="acc-overlay-ai-confidence">(${Math.round(n.aiRisk.confidence*100)}% confidence)</span>
      </div>
      ${n.aiRisk.explanation.length>0?`<ul class="acc-overlay-ai-explanations">${n.aiRisk.explanation.map(p=>`<li>${h(p)}</li>`).join("")}</ul>`:""}
    </div>`:"",v=!!n.originalText&&!!((_e=n.matches)!=null&&_e.length),y=v?`
    <div class="acc-overlay-redact" id="acc-overlay-redact" style="display:none;">
      <div class="acc-overlay-section-label">${h(m("overlay_redact_section_label"))}</div>
      <p class="acc-overlay-redact-hint">
        ${h(m("overlay_redact_hint"))}
      </p>
      <textarea class="acc-overlay-redact-textarea" id="acc-overlay-redact-text" rows="5"
        aria-label="${h(m("overlay_redact_textarea_aria"))}"></textarea>
    </div>`:"",k=v?`
    <button class="acc-overlay-btn acc-overlay-btn--redact" id="acc-overlay-anonymize">
      ${on}
      ${h(m("overlay_btn_anonymize"))}
    </button>
    <button class="acc-overlay-btn acc-overlay-btn--send-redacted" id="acc-overlay-send-redacted"
      style="display:none;">
      ${h(m("overlay_btn_send_redacted"))}
    </button>`:"",f=n.leakPreview&&n.leakPreview.length>0?`<button class="acc-overlay-btn acc-overlay-btn--leak-replay" id="acc-overlay-leak-replay">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg>
        ${h(m("overlay_btn_leak_replay"))}
      </button>`:"",T=n.allowOverride!==!1,be=e?`
    ${k}
    <div class="acc-overlay-actions-row">
      <button class="acc-overlay-btn acc-overlay-btn--block" id="acc-overlay-back">
        ${h(m("overlay_btn_back"))}
      </button>
      ${T?`<button class="acc-overlay-btn acc-overlay-btn--override" id="acc-overlay-continue">
             ${h(m("overlay_btn_override_send"))}
           </button>`:`<div class="acc-overlay-block-only-notice">
             <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="9.5" y1="9.5" x2="14.5" y2="14.5"/><line x1="14.5" y1="9.5" x2="9.5" y2="14.5"/></svg>
             ${h(m("overlay_block_only_notice"))}
=======
            <span class="acc-overlay-policy-reasons-label">${y(m("overlay_triggered_policies"))}</span>
            <ul>${t.reasons.map(u=>`<li>${y(u)}</li>`).join("")}</ul>
          </div>`:""}
      </div>
    </div>`:"",p={safe:"✅",data_leakage:"💧",credential_theft:"🔑",scam_form:"🎣",suspicious_link:"🔗"},h=t.aiRisk&&t.aiRisk.label!=="safe"?`
    <div class="acc-overlay-ai-panel">
      <div class="acc-overlay-section-label">AI Analysis</div>
      <div class="acc-overlay-ai-row">
        <span class="acc-overlay-ai-icon">${p[t.aiRisk.label]??"⚠️"}</span>
        <span class="acc-overlay-ai-label">${y(t.aiRisk.label.replace(/_/g," "))}</span>
        <span class="acc-overlay-ai-score">${Math.round(t.aiRisk.score)}/100</span>
        <span class="acc-overlay-ai-confidence">(${Math.round(t.aiRisk.confidence*100)}% confidence)</span>
      </div>
      ${t.aiRisk.explanation.length>0?`<ul class="acc-overlay-ai-explanations">${t.aiRisk.explanation.map(u=>`<li>${y(u)}</li>`).join("")}</ul>`:""}
    </div>`:"",v=!!t.originalText&&!!((pe=t.matches)!=null&&pe.length),g=v?`
    <div class="acc-overlay-redact" id="acc-overlay-redact" style="display:none;">
      <div class="acc-overlay-section-label">${y(m("overlay_redact_section_label"))}</div>
      <p class="acc-overlay-redact-hint">
        ${y(m("overlay_redact_hint"))}
      </p>
      <textarea class="acc-overlay-redact-textarea" id="acc-overlay-redact-text" rows="5"
        aria-label="${y(m("overlay_redact_textarea_aria"))}"></textarea>
    </div>`:"",b=v?`
    <button class="acc-overlay-btn acc-overlay-btn--redact" id="acc-overlay-anonymize">
      ${Wt}
      ${y(m("overlay_btn_anonymize"))}
    </button>
    <button class="acc-overlay-btn acc-overlay-btn--send-redacted" id="acc-overlay-send-redacted"
      style="display:none;">
      ${y(m("overlay_btn_send_redacted"))}
    </button>`:"",_=t.leakPreview&&t.leakPreview.length>0?`<button class="acc-overlay-btn acc-overlay-btn--leak-replay" id="acc-overlay-leak-replay">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg>
        ${y(m("overlay_btn_leak_replay"))}
      </button>`:"",I=t.allowOverride!==!1,me=e?`
    ${b}
    <div class="acc-overlay-actions-row">
      <button class="acc-overlay-btn acc-overlay-btn--block" id="acc-overlay-back">
        ${y(m("overlay_btn_back"))}
      </button>
      ${I?`<button class="acc-overlay-btn acc-overlay-btn--override" id="acc-overlay-continue">
             ${y(m("overlay_btn_override_send"))}
           </button>`:`<div class="acc-overlay-block-only-notice">
             <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="9.5" y1="9.5" x2="14.5" y2="14.5"/><line x1="14.5" y1="9.5" x2="9.5" y2="14.5"/></svg>
             ${y(m("overlay_block_only_notice"))}
>>>>>>> Stashed changes
           </div>`}
    </div>`:`
    ${b}
    <div class="acc-overlay-actions-row">
      <button class="acc-overlay-btn acc-overlay-btn--secondary" id="acc-overlay-back">
<<<<<<< Updated upstream
        ${h(m("overlay_btn_back"))}
      </button>
      <button class="acc-overlay-btn acc-overlay-btn--warn" id="acc-overlay-continue">
        ${h(m("overlay_btn_send_anyway"))}
=======
        ${y(m("overlay_btn_back"))}
      </button>
      <button class="acc-overlay-btn acc-overlay-btn--warn" id="acc-overlay-continue">
        ${y(m("overlay_btn_send_anyway"))}
>>>>>>> Stashed changes
      </button>
    </div>`,k=document.createElement("div");k.id="acc-overlay",k.className="acc-overlay-backdrop",k.setAttribute("role","dialog"),k.setAttribute("aria-modal","true"),k.setAttribute("aria-labelledby","acc-overlay-title"),t.theme==="light"&&k.setAttribute("data-theme","light"),k.innerHTML=`
    <div class="acc-overlay-card acc-overlay-card--${n}">

      <div class="acc-overlay-bar"></div>

      <div class="acc-overlay-hero">
        <div class="acc-overlay-icon-wrap">
          <div class="acc-overlay-icon-glow"></div>
<<<<<<< Updated upstream
          <div class="acc-overlay-icon">${e?tn:en}</div>
=======
          <div class="acc-overlay-icon">${e?Gt:jt}</div>
>>>>>>> Stashed changes
        </div>
        <div class="acc-overlay-risk">
          <span class="acc-overlay-risk-dot"></span>
          ${y(s)}
        </div>
<<<<<<< Updated upstream
        <h2 class="acc-overlay-title" id="acc-overlay-title">${h(a)}</h2>
        <p class="acc-overlay-message">${h(r)}</p>
=======
        <h2 class="acc-overlay-title" id="acc-overlay-title">${y(a)}</h2>
        <p class="acc-overlay-message">${y(i)}</p>
>>>>>>> Stashed changes
      </div>

      <div class="acc-overlay-body">
        ${scoreSectionHtml}
        ${l?`
<<<<<<< Updated upstream
          <div class="acc-overlay-section-label">${h(m("overlay_section_detected_data"))}</div>
=======
          <div class="acc-overlay-section-label">${y(m("overlay_section_detected_data"))}</div>
>>>>>>> Stashed changes
          <div class="acc-overlay-categories">${l}</div>
        `:""}
        ${d}
        ${h}
        ${g}
      </div>

      <div class="acc-overlay-actions">
<<<<<<< Updated upstream
        ${f}
        ${be}
      </div>

      <div class="acc-overlay-footer">
        ${nn}
        ScamShield
      </div>

    </div>`,document.body.appendChild(_),(ke=document.getElementById("acc-overlay-back"))==null||ke.focus(),(we=document.getElementById("acc-reasons-toggle"))==null||we.addEventListener("click",()=>{const p=document.getElementById("acc-reasons-toggle"),b=document.getElementById("acc-reasons-body"),w=p.getAttribute("aria-expanded")==="true";p.setAttribute("aria-expanded",String(!w)),b.classList.toggle("is-open",!w)}),(xe=document.getElementById("acc-overlay-back"))==null||xe.addEventListener("click",()=>{var p;C(),(p=n.onGoBack)==null||p.call(n)}),(Se=document.getElementById("acc-overlay-continue"))==null||Se.addEventListener("click",()=>{var p;C(),(p=n.onContinue)==null||p.call(n)}),v&&((Ee=document.getElementById("acc-overlay-anonymize"))==null||Ee.addEventListener("click",()=>{const p=tt(n.originalText,n.matches),b=document.getElementById("acc-overlay-redact-text");b.value=p,document.getElementById("acc-overlay-redact").style.display="block",document.getElementById("acc-overlay-anonymize").style.display="none",document.getElementById("acc-overlay-send-redacted").style.display="flex",b.focus()}),(Ae=document.getElementById("acc-overlay-send-redacted"))==null||Ae.addEventListener("click",()=>{var w;const b=document.getElementById("acc-overlay-redact-text").value;C(),(w=n.onSendRedacted)==null||w.call(n,b)})),_.addEventListener("click",p=>{var b;p.target===_&&(C(),(b=n.onGoBack)==null||b.call(n))}),(Ce=document.getElementById("acc-overlay-leak-replay"))==null||Ce.addEventListener("click",()=>{var p;(p=n.leakPreview)!=null&&p.length&&Xt(n.leakPreview,n.theme)});const ve=p=>{var b;p.key==="Escape"&&(C(),(b=n.onGoBack)==null||b.call(n))};N=ve,document.addEventListener("keydown",ve)}function C(){var n;(n=document.getElementById("acc-overlay"))==null||n.remove(),N&&(document.removeEventListener("keydown",N),N=null)}function h(n){const e=document.createElement("div");return e.textContent=n,e.innerHTML}const cn=["paypal","amazon","google","microsoft","apple","facebook","instagram","twitter","netflix","bank of america","wells fargo","chase","citibank","absa","fnb","nedbank","standard bank","capitec","discovery","sanlam","old mutual","sars","home affairs","dhl","fedex","ups","usps","post office"],ln=[/your account (has been|will be) (suspended|locked|closed|terminated)/i,/verify (your|account|identity|details) (immediately|now|urgently)/i,/unusual (activity|sign-?in|access) detected/i,/action required/i,/limited time/i,/expires? (in|within) \d+ (hours?|minutes?|days?)/i,/confirm (your|account|identity|details)/i,/security (alert|warning|notice)/i,/unauthori[sz]ed (access|activity|login)/i,/your (account|card|payment) (has been|was) (flagged|suspended|blocked)/i,/click here (immediately|now|urgently)/i,/update (your|billing|payment|account) (information|details)/i,/congratulations? you (have|'ve) (won|been selected)/i];function dn(n=1500){var i;const e=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode(s){const r=s.parentElement;if(!r)return NodeFilter.FILTER_REJECT;const c=getComputedStyle(r);return c.display==="none"||c.visibility==="hidden"||["SCRIPT","STYLE","NOSCRIPT"].includes(r.tagName)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}}),t=[];let a=0,o;for(;(o=e.nextNode())&&a<n;){const s=(i=o.textContent)==null?void 0:i.trim();s&&s.length>2&&(t.push(s),a+=s.length)}return t.join(" ").slice(0,n)}function un(){const n=new Set;return document.querySelectorAll("label").forEach(e=>{var a;const t=(a=e.textContent)==null?void 0:a.trim();t&&n.add(t.toLowerCase())}),document.querySelectorAll("input[placeholder]").forEach(e=>{var a;const t=(a=e.placeholder)==null?void 0:a.trim();t&&n.add(t.toLowerCase())}),document.querySelectorAll("[aria-label]").forEach(e=>{var a;const t=(a=e.getAttribute("aria-label"))==null?void 0:a.trim();t&&n.add(t.toLowerCase())}),Array.from(n)}function mn(){return Array.from(new Set(Array.from(document.querySelectorAll("input")).map(n=>n.type||"text")))}function pn(){const n=[];return document.querySelectorAll("button, input[type='submit'], a[role='button']").forEach(e=>{var a,o;const t=((a=e.textContent)==null?void 0:a.trim())||((o=e.value)==null?void 0:o.trim());t&&t.length<80&&n.push(t)}),n.slice(0,20)}function hn(){return Array.from(document.querySelectorAll("a[href]")).map(n=>n.href).filter(n=>n.startsWith("http")).slice(0,50)}function gn(n){const e=n.toLowerCase();return cn.filter(t=>e.includes(t))}function yn(n){return ln.filter(e=>e.test(n)).map(e=>e.source)}function fn(){const n=["password","tel","email"],e=/ssn|social.?security|passport|id.?number|tax|cvv|credit|debit|card.?number|account.?number/i;for(const t of document.querySelectorAll("input"))if(n.includes(t.type)||e.test(t.name+" "+t.id+" "+t.placeholder))return!0;return!1}function bn(){const n=document.querySelectorAll("form");for(const e of n){const t=e.querySelector("input[type='password']"),a=e.querySelector("input[type='text'], input[type='email']");if(t&&a)return!0}return!1}function vn(){var t;const n=/credit.?card|debit.?card|card.?number|cvv|cvc|expiry|billing/i,e=((t=document.querySelector("form"))==null?void 0:t.textContent)||"";return n.test(e)}function _n(){var a;const n=dn(),e=window.location.href,t=window.location.hostname;return{url:e,hostname:t,title:document.title,textSnippet:n,formLabels:un(),inputTypes:mn(),buttonTexts:pn(),linkHrefs:hn(),detectedBrands:gn(n+" "+document.title),urgencyPhrases:yn(n),hasSensitiveInputs:fn(),hasPasswordField:!!document.querySelector("input[type='password']"),hasLoginForm:bn(),hasPaymentForm:vn(),metaDescription:((a=document.querySelector('meta[name="description"]'))==null?void 0:a.content)||"",collectedAt:Date.now()}}const de=new Set(["password","tel","ssn","cc-number"]),ue=/password|passwd|ssn|social.?security|cvv|cvc|card.?num|account/i;let U=Date.now(),me=!1;function kn(n){if(me)return;me=!0,document.addEventListener("submit",F,{capture:!0}),document.addEventListener("click",wn,{capture:!0}),document.addEventListener("paste",xn,{capture:!0}),new MutationObserver(()=>{}).observe(document.body,{childList:!0,subtree:!0})}async function F(n){const e=n.target;if(!e||e.tagName!=="FORM")return;const t={type:"form-submit",url:window.location.href,formData:Sn(e),sensitiveFieldsPresent:En(e),timeSincePageLoad:Date.now()-U};if(!t.sensitiveFieldsPresent)return;n.preventDefault(),n.stopImmediatePropagation(),An();const a=await G(t);Cn(),a.shouldBlock?B(a,()=>{e.removeEventListener("submit",F),e.submit()}):a.shouldWarn?B(a,()=>{e.removeEventListener("submit",F),e.submit()}):e.submit()}async function wn(n){const e=n.composedPath().find(r=>r.tagName==="A");if(!e)return;const t=e.href;if(!t||!t.startsWith("http"))return;const a=window.location.origin,o=new URL(t).origin;if(a===o)return;const i={type:"link-click",url:window.location.href,targetUrl:t,sensitiveFieldsPresent:!1,timeSincePageLoad:Date.now()-U};n.preventDefault(),n.stopImmediatePropagation();const s=await G(i);s.shouldBlock?B(s,()=>window.location.assign(t)):s.shouldWarn?B(s,()=>window.location.assign(t)):window.location.assign(t)}function xn(n){const e=n.target;if(!e||!(de.has(e.type)||ue.test(e.name+" "+e.id)))return;const a={type:"paste",url:window.location.href,sensitiveFieldsPresent:!0,timeSincePageLoad:Date.now()-U};G(a).catch(()=>{})}function Sn(n){const e={};for(const t of n.elements){const a=t,o=a.name||a.id||a.type;o&&(e[o]=a.type)}return e}function En(n){for(const e of n.elements){const t=e;if(de.has(t.type)||ue.test(t.name+" "+t.id))return!0}return!1}async function G(n){return new Promise(e=>{chrome.runtime.sendMessage({type:"ASSESS_RISK",payload:n},t=>{chrome.runtime.lastError||!t?e({score:30,level:"low",reasons:[{code:"assessment-failed",label:"Could not complete security check",score:30}],shouldBlock:!1,shouldWarn:!0,attackType:null}):e(t)})})}function An(n){const e=document.createElement("div");e.id="__scamshield_checking__",e.style.cssText=`
    position: fixed; top: 16px; right: 16px; z-index: 2147483647;
    background: #1a1a2e; color: #e0e0e0; padding: 12px 20px;
    border-radius: 8px; font-size: 14px; font-family: system-ui, sans-serif;
    box-shadow: 0 4px 20px rgba(0,0,0,0.4);
    display: flex; align-items: center; gap: 10px;
  `,e.innerHTML=`
    <span style="display:inline-block;width:16px;height:16px;border:2px solid #4fc3f7;
    border-top-color:transparent;border-radius:50%;animation:scamshield-spin 0.8s linear infinite"></span>
    ScamShield is checking this page…
  `;const t=document.createElement("style");t.textContent="@keyframes scamshield-spin{to{transform:rotate(360deg)}}",document.head.appendChild(t),document.body.appendChild(e)}function Cn(){var n;(n=document.getElementById("__scamshield_checking__"))==null||n.remove()}function B(n,e){var r,c,l;(r=document.getElementById("__scamshield_overlay__"))==null||r.remove();const a={critical:"#ef4444",high:"#f97316",medium:"#eab308",low:"#3b82f6",safe:"#22c55e"}[n.level]??"#f97316",o=n.attackType?`<span style="background:${a}22;color:${a};border:1px solid ${a}44;
       padding:2px 10px;border-radius:99px;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px">
       ${n.attackType}</span>`:"",i=n.reasons.slice(0,5).map(d=>`<li style="margin:6px 0;padding:8px 12px;background:#ffffff08;border-radius:6px;
               border-left:3px solid ${a}">
               <strong style="color:#f0f0f0;font-size:13px">${d.label}</strong>
             </li>`).join(""),s=document.createElement("div");s.id="__scamshield_overlay__",s.style.cssText=`
    position: fixed; inset: 0; z-index: 2147483647;
    background: rgba(0, 0, 0, 0.75); backdrop-filter: blur(4px);
    display: flex; align-items: center; justify-content: center;
    font-family: system-ui, -apple-system, sans-serif;
  `,s.innerHTML=`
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
            ${n.level==="critical"?"⛔ Blocked":"⚠️ Scam Warning"}
          </div>
          <div style="font-size:13px;color:#9ca3af;margin-top:2px">
            Risk score: <strong style="color:${a}">${n.score}/100</strong>
            &nbsp;${o}
          </div>
        </div>
      </div>

      <p style="font-size:14px;color:#d1d5db;margin:0 0 16px">
        ScamShield detected the following threats on this page:
      </p>
      <ul style="list-style:none;padding:0;margin:0 0 24px">${i}</ul>

      <div style="display:flex;gap:12px">
        <button id="__ss_block__" style="flex:1;background:${a};color:#fff;
          border:none;border-radius:8px;padding:12px;font-size:14px;font-weight:600;
          cursor:pointer;transition:opacity 0.2s">
          ${n.shouldBlock?"Go Back to Safety":"Leave This Page"}
        </button>
        ${n.shouldBlock?"":`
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
  `,document.body.appendChild(s),(c=s.querySelector("#__ss_block__"))==null||c.addEventListener("click",()=>{s.remove(),history.back()}),(l=s.querySelector("#__ss_proceed__"))==null||l.addEventListener("click",()=>{s.remove(),e()})}const pe="0.3.0",Tn=3e3,he={policies:[],customPatterns:[],settings:{storeRedactedPreview:!1,enabledTools:["chatgpt","claude","gemini","perplexity","gmail","outlook"]}};let S=null,E=null,K="dark",ge=!1;const In=Date.now();let q=!1;function Ln(){var a;const n=document.title??"",e=(((a=document.body)==null?void 0:a.innerText)??"").slice(0,500),t=Array.from(document.querySelectorAll("label")).map(o=>o.innerText.trim().toLowerCase()).filter(o=>o.length>0&&o.length<100);return{pageTitle:n,pageTextSnippet:e,formLabels:t}}async function ye(){const n=window.location.href,e=Wt(n);if(!e){fe();return}E=e,K=(await chrome.storage.local.get("theme")).theme==="light"?"light":"dark",S=await Rn(),Mn(e.id,window.location.hostname);const a={toolId:e.id,domain:window.location.hostname,onBeforeSend:o=>Pn(o,e.id),onPaste:()=>{q=!0}};e.installHooks(a),ge=!0,fe()}function fe(){try{const n=_n();chrome.runtime.sendMessage({type:"PAGE_CONTEXT",payload:n}).catch(()=>{}),kn((e,t)=>{(t.shouldWarn||t.shouldBlock)&&B(t,()=>{})})}catch(n){console.error("[ScamShield] Failed to initialize scam detection:",n)}}async function Rn(){const n=new Promise(t=>{chrome.runtime.sendMessage({type:"GET_CONFIG"},a=>{t((a==null?void 0:a.config)??he)})}),e=new Promise(t=>{setTimeout(()=>t(he),Tn)});return Promise.race([n,e])}async function Pn(n,e){if(!ge||!E)return{allowed:!0};const t=Ve(n,(S==null?void 0:S.customPatterns)??[],[]);if(t.matches.length===0)return q=!1,{allowed:!0};const{pageTitle:a,pageTextSnippet:o,formLabels:i}=Ln(),s=Date.now()-In<3e3,r={destinationUrl:window.location.href,pageTitle:a,pageTextSnippet:o,formLabels:i,detectedCategories:t.categories,matchCount:t.matches.length,userAction:"prompt_send",behaviorSignals:{pastedSensitiveData:q,fastSubmit:s}},c=P(r);q=!1;const l=rt(t,e),d=nt(t,(S==null?void 0:S.policies)??[],e),u=Bn(d.finalAction,l.recommendation),g=ht(t.matches),v=new Set(["secret","credit_card","iban"]),y=!(l.level==="critical"&&t.categories.some(k=>v.has(k)));return u==="allow"?{allowed:!0}:new Promise(k=>{rn({action:u,categories:t.categories,reasons:d.reasons,userMessage:d.userMessage,originalText:n,matches:t.matches,theme:K,riskScore:l.score,riskLevel:l.level,riskSignals:l.signals,leakPreview:g,allowOverride:y,aiRisk:c,onContinue:()=>{Z(e,"allow_after_warning",t.categories,t.severityScore,d.matchedPolicyIds,l),W(e,t.categories,t.matches.length,n.length,l,d,"allow_after_warning"),k({allowed:!0,action:"warn",result:d})},onGoBack:()=>{const f=u==="block"?"block":"warn";Z(e,f,t.categories,t.severityScore,d.matchedPolicyIds,l),W(e,t.categories,t.matches.length,n.length,l,d,f),k({allowed:!1,action:u,result:d})},onSendRedacted:f=>{E==null||E.setInputText(f),Z(e,"allow_after_warning",t.categories,t.severityScore,d.matchedPolicyIds,l),W(e,t.categories,t.matches.length,n.length,l,d,"allow_after_warning"),k({allowed:!0,action:u,result:d})}})})}function Bn(n,e){return n==="block"||e==="block"?"block":n==="warn"||e==="warn"?"warn":"allow"}function Mn(n,e){chrome.runtime.sendMessage({type:"USAGE_EVENT",payload:{toolId:n,domain:e,timestamp:new Date().toISOString(),clientVersion:pe,browser:navigator.userAgent}})}function W(n,e,t,a,o,i,s){const r=dt({toolId:n,domain:window.location.hostname,categories:e,matchCount:t,originalTextLength:a,riskResult:o,policyResult:i,actionTaken:s});chrome.runtime.sendMessage({type:"REPLAY_RECORD",payload:r})}function Z(n,e,t,a,o,i){chrome.runtime.sendMessage({type:"INCIDENT",payload:{toolId:n,domain:window.location.hostname,actionTaken:e,categories:t,severityScore:a,matchedPolicyIds:o,riskScore:i==null?void 0:i.score,riskLevel:i==null?void 0:i.level,timestamp:new Date().toISOString(),clientVersion:pe,browser:navigator.userAgent}})}chrome.runtime.onMessage.addListener((n,e,t)=>{if(n.type==="INSERT_PROMPT")return E?(E.setInputText(n.payload.content),t({success:!0})):t({success:!1,reason:"No active adapter"}),!0;if(n.type==="RISK_UPDATED"){n.payload;return}}),chrome.storage.onChanged.addListener((n,e)=>{e==="local"&&n.theme&&(K=n.theme.newValue==="light"?"light":"dark")}),document.readyState==="loading"?document.addEventListener("DOMContentLoaded",ye):ye()})();
=======
        ${_}
        ${me}
      </div>

      <div class="acc-overlay-footer">
        ${Kt}
        ScamShield
      </div>

    </div>`,document.body.appendChild(k),(ye=document.getElementById("acc-overlay-back"))==null||ye.focus(),(he=document.getElementById("acc-reasons-toggle"))==null||he.addEventListener("click",()=>{const u=document.getElementById("acc-reasons-toggle"),f=document.getElementById("acc-reasons-body"),w=u.getAttribute("aria-expanded")==="true";u.setAttribute("aria-expanded",String(!w)),f.classList.toggle("is-open",!w)}),(ge=document.getElementById("acc-overlay-back"))==null||ge.addEventListener("click",()=>{var u;C(),(u=t.onGoBack)==null||u.call(t)}),(fe=document.getElementById("acc-overlay-continue"))==null||fe.addEventListener("click",()=>{var u;C(),(u=t.onContinue)==null||u.call(t)}),v&&((be=document.getElementById("acc-overlay-anonymize"))==null||be.addEventListener("click",()=>{const u=Fe(t.originalText,t.matches),f=document.getElementById("acc-overlay-redact-text");f.value=u,document.getElementById("acc-overlay-redact").style.display="block",document.getElementById("acc-overlay-anonymize").style.display="none",document.getElementById("acc-overlay-send-redacted").style.display="flex",f.focus()}),(ve=document.getElementById("acc-overlay-send-redacted"))==null||ve.addEventListener("click",()=>{var w;const f=document.getElementById("acc-overlay-redact-text").value;C(),(w=t.onSendRedacted)==null||w.call(t,f)})),k.addEventListener("click",u=>{var f;u.target===k&&(C(),(f=t.onGoBack)==null||f.call(t))}),(_e=document.getElementById("acc-overlay-leak-replay"))==null||_e.addEventListener("click",()=>{var u;(u=t.leakPreview)!=null&&u.length&&Ht(t.leakPreview,t.theme)});const ue=u=>{var f;u.key==="Escape"&&(C(),(f=t.onGoBack)==null||f.call(t))};O=ue,document.addEventListener("keydown",ue)}function C(){var t;(t=document.getElementById("acc-overlay"))==null||t.remove(),O&&(document.removeEventListener("keydown",O),O=null)}function y(t){const e=document.createElement("div");return e.textContent=t,e.innerHTML}const ie="0.3.0",Yt=3e3,ce={policies:[],customPatterns:[],settings:{storeRedactedPreview:!1,enabledTools:["chatgpt","claude","gemini","perplexity","gmail","outlook"]}};let S=null,E=null,q="dark",le=!1;async function de(){const t=window.location.href,e=Ot(t);if(!e)return;E=e,q=(await chrome.storage.local.get("theme")).theme==="light"?"light":"dark",S=await Vt(),Qt(e.id,window.location.hostname);const a={toolId:e.id,domain:window.location.hostname,onBeforeSend:o=>Jt(o,e.id),onPaste:()=>{}};e.installHooks(a),le=!0}async function Vt(){const t=new Promise(n=>{chrome.runtime.sendMessage({type:"GET_CONFIG"},a=>{n((a==null?void 0:a.config)??ce)})}),e=new Promise(n=>{setTimeout(()=>n(ce),Yt)});return Promise.race([t,e])}async function Jt(t,e){if(!le||!E)return{allowed:!0};const n=Ge(t,(S==null?void 0:S.customPatterns)??[],[]);if(n.matches.length===0)return{allowed:!0};const a=et(n,e),o=Ye(n,(S==null?void 0:S.policies)??[],e),r=Xt(o.finalAction,a.recommendation),s=it(n.matches),i=new Set(["secret","credit_card","iban"]),c=!(a.level==="critical"&&n.categories.some(l=>i.has(l)));return r==="allow"?{allowed:!0}:new Promise(l=>{Ft({action:r,categories:n.categories,reasons:o.reasons,userMessage:o.userMessage,originalText:t,matches:n.matches,theme:q,riskScore:a.score,riskLevel:a.level,riskSignals:a.signals,leakPreview:s,allowOverride:c,aiRisk:void 0,onContinue:()=>{H(e,"allow_after_warning",n.categories,n.severityScore,o.matchedPolicyIds,a),N(e,n.categories,n.matches.length,t.length,a,o,"allow_after_warning"),l({allowed:!0,action:"warn",result:o})},onGoBack:()=>{const d=r==="block"?"block":"warn";H(e,d,n.categories,n.severityScore,o.matchedPolicyIds,a),N(e,n.categories,n.matches.length,t.length,a,o,d),l({allowed:!1,action:r,result:o})},onSendRedacted:d=>{E==null||E.setInputText(d),H(e,"allow_after_warning",n.categories,n.severityScore,o.matchedPolicyIds,a),N(e,n.categories,n.matches.length,t.length,a,o,"allow_after_warning"),l({allowed:!0,action:r,result:o})}})})}function Xt(t,e){return t==="block"||e==="block"?"block":t==="warn"||e==="warn"?"warn":"allow"}function Qt(t,e){chrome.runtime.sendMessage({type:"USAGE_EVENT",payload:{toolId:t,domain:e,timestamp:new Date().toISOString(),clientVersion:ie,browser:navigator.userAgent}})}function N(t,e,n,a,o,r,s){const i=at({toolId:t,domain:window.location.hostname,categories:e,matchCount:n,originalTextLength:a,riskResult:o,policyResult:r,actionTaken:s});chrome.runtime.sendMessage({type:"REPLAY_RECORD",payload:i})}function H(t,e,n,a,o,r){chrome.runtime.sendMessage({type:"INCIDENT",payload:{toolId:t,domain:window.location.hostname,actionTaken:e,categories:n,severityScore:a,matchedPolicyIds:o,riskScore:r==null?void 0:r.score,riskLevel:r==null?void 0:r.level,timestamp:new Date().toISOString(),clientVersion:ie,browser:navigator.userAgent}})}chrome.runtime.onMessage.addListener((t,e,n)=>{if(t.type==="INSERT_PROMPT")return E?(E.setInputText(t.payload.content),n({success:!0})):n({success:!1,reason:"No active adapter"}),!0}),chrome.storage.onChanged.addListener((t,e)=>{e==="local"&&t.theme&&(q=t.theme.newValue==="light"?"light":"dark")}),document.readyState==="loading"?document.addEventListener("DOMContentLoaded",de):de()})();
>>>>>>> Stashed changes
