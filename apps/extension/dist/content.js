(function(){"use strict";const K=new Set(["example.com","example.org","example.net","example.edu","test.com","test.de","test.org","test.net"]);function _e(n){const e=n.indexOf("@");if(e===-1)return!1;const t=n.slice(0,e).toLowerCase(),a=n.slice(e+1).toLowerCase();if(t==="test"||K.has(a))return!1;for(const o of K)if(a.endsWith(`.${o}`))return!1;return!0}const ke={id:"email-address",category:"email",name:"Email Address",pattern:/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,severity:40,validate:_e},we={id:"phone-number",category:"phone",name:"Phone Number",pattern:/(?:\+?\d{1,3}[\s.-]?)?\(?\d{2,4}\)?[\s.-]?\d{3,4}[\s.-]?\d{3,4}/g,severity:30},xe={id:"iban",category:"iban",name:"IBAN",pattern:/\b[A-Z]{2}\d{2}[\s]?[\dA-Z]{4}[\s]?(?:[\dA-Z]{4}[\s]?){1,7}[\dA-Z]{1,4}\b/g,severity:70},Se=new Set(["AD","AE","AF","AG","AI","AL","AM","AO","AQ","AR","AS","AT","AU","AW","AX","AZ","BA","BB","BD","BE","BF","BG","BH","BI","BJ","BL","BM","BN","BO","BQ","BR","BS","BT","BV","BW","BY","BZ","CA","CC","CD","CF","CG","CH","CI","CK","CL","CM","CN","CO","CR","CU","CV","CW","CX","CY","CZ","DE","DJ","DK","DM","DO","DZ","EC","EE","EG","EH","ER","ES","ET","FI","FJ","FK","FM","FO","FR","GA","GB","GD","GE","GF","GG","GH","GI","GL","GM","GN","GP","GQ","GR","GS","GT","GU","GW","GY","HK","HM","HN","HR","HT","HU","ID","IE","IL","IM","IN","IO","IQ","IR","IS","IT","JE","JM","JO","JP","KE","KG","KH","KI","KM","KN","KP","KR","KW","KY","KZ","LA","LB","LC","LI","LK","LR","LS","LT","LU","LV","LY","MA","MC","MD","ME","MF","MG","MH","MK","ML","MM","MN","MO","MP","MQ","MR","MS","MT","MU","MV","MW","MX","MY","MZ","NA","NC","NE","NF","NG","NI","NL","NO","NP","NR","NU","NZ","OM","PA","PE","PF","PG","PH","PK","PL","PM","PN","PR","PS","PT","PW","PY","QA","RE","RO","RS","RU","RW","SA","SB","SC","SD","SE","SG","SH","SI","SJ","SK","SL","SM","SN","SO","SR","SS","ST","SV","SX","SY","SZ","TC","TD","TF","TG","TH","TJ","TK","TL","TM","TN","TO","TR","TT","TV","TW","TZ","UA","UG","UM","US","UY","UZ","VA","VC","VE","VG","VI","VN","VU","WF","WS","YE","YT","ZA","ZM","ZW"]);function Ee(n){return Se.has(n.slice(4,6))}const Ae={id:"swift-bic",category:"swift_bic",name:"SWIFT/BIC Code",pattern:/\b[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}(?:[A-Z0-9]{3})?\b/g,severity:70,validate:Ee};function Ce(n){const e=n.replace(/\D/g,"");if(e.length<13||e.length>19)return!1;let t=0,a=!1;for(let o=e.length-1;o>=0;o--){let r=parseInt(e[o],10);a&&(r*=2,r>9&&(r-=9)),t+=r,a=!a}return t%10===0}const Ie=new Set(["4111111111111111","4242424242424242","4000056655665556","4000000000000002","5555555555554444","5200828282828210","5105105105105100","2223003122003222","378282246310005","371449635398431","6011111111111117","6011000990139424","3530111333300000","3566002020360505","6304000000000000"]);function Te(n){const e=n.replace(/\D/g,"");return Ie.has(e)?!1:Ce(n)}const Le={id:"credit-card",category:"credit_card",name:"Credit Card Number",pattern:/\b(?:\d{4}[\s-]?){3}\d{1,4}\b/g,severity:80,validate:Te},Re=[{id:"secret-api-key-generic",category:"secret",name:"Generic API Key",pattern:/(?:api[_-]?key|apikey|api[_-]?secret|api[_-]?token)\s*[:=]\s*["']?([a-zA-Z0-9_\-]{16,})["']?/gi,severity:90},{id:"secret-aws-key",category:"secret",name:"AWS Access Key",pattern:/\b(?:AKIA|ABIA|ACCA|ASIA)[0-9A-Z]{16}\b/g,severity:95},{id:"secret-bearer-token",category:"secret",name:"Bearer Token",pattern:/Bearer\s+[a-zA-Z0-9_\-.]{20,}/g,severity:85},{id:"secret-private-key",category:"secret",name:"Private Key",pattern:/-----BEGIN\s(?:RSA\s)?PRIVATE\sKEY-----/g,severity:95},{id:"secret-password",category:"secret",name:"Password Assignment",pattern:/(?:password|passwd|pwd)\s*[:=]\s*["']?([^\s"']{8,})["']?/gi,severity:80},{id:"secret-jwt",category:"secret",name:"JWT Token",pattern:/\beyJhbGci[A-Za-z0-9_-]*\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g,severity:85}],Pe={id:"postal-address",category:"address",name:"Postal Address",pattern:/\b\d{1,5}\s+[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s.'-]{2,40},?\s*\d{4,5}\s+[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s-]{2,30}\b/g,severity:50},Be={id:"postal-address-de",category:"address",name:"German Postal Address",pattern:/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s.'-]{2,40}\s+\d{1,5}[a-zA-Z]?,?\s*\d{5}\s+[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s-]{2,30}/g,severity:50},Me=[{id:"hr-salary",category:"hr_data",name:"Salary Information",pattern:/(?:salary|gehalt|compensation|vergütung|lohn)\s*[:=]?\s*[\d.,]+\s*(?:€|EUR|USD|\$|k)?/gi,severity:60},{id:"hr-ssn",category:"hr_data",name:"Social Security / Tax ID",pattern:/(?:sozialversicherungsnummer|steuer-?id|tax\s*id|ssn|sv-?nummer)\s*[:=]?\s*[\d\s/-]{6,}/gi,severity:75}],De={id:"employee-id",category:"employee_id",name:"Employee Identifier",pattern:/(?:employee[_\s-]?id|mitarbeiter[_\s-]?nr|personal[_\s-]?nummer)\s*[:=]?\s*[A-Z0-9-]{3,}/gi,severity:40},$e={id:"customer-id",category:"customer_id",name:"Customer / Order ID",pattern:/(?:customer[_\s-]?id|kunden[_\s-]?nr|order[_\s-]?id|bestell[_\s-]?nr|ticket[_\s-]?id)\s*[:=]?\s*[A-Z0-9-]{3,}/gi,severity:35},Oe=[{id:"ctx-password-de",category:"secret",name:"Passwort (natürliche Sprache, DE)",pattern:new RegExp(`(?<=(?:mein\\s+passwort|das\\s+passwort|passwort\\s+lautet?|passwort\\s+ist)\\s+)["']?\\S{6,}["']?`,"gi"),severity:80},{id:"ctx-password-en",category:"secret",name:"Password (natural language, EN)",pattern:new RegExp(`(?<=(?:my\\s+password|the\\s+password|password\\s+is|login\\s+password\\s+is)\\s+)["']?\\S{6,}["']?`,"gi"),severity:80},{id:"ctx-api-key-de",category:"secret",name:"API-Schlüssel (natürliche Sprache, DE)",pattern:new RegExp(`(?<=(?:(?:mein|der|unser)\\s+)?api[_\\s-]?(?:key|schlüssel|token)\\s+(?:ist|lautet?|:)\\s*)["']?[a-zA-Z0-9_\\-\\.]{8,}["']?`,"gi"),severity:85},{id:"ctx-api-key-en",category:"secret",name:"API Key (natural language, EN)",pattern:new RegExp(`(?<=(?:my|the|our)\\s+api[_\\s-]?(?:key|token)\\s+(?:is|:)\\s*)["']?[a-zA-Z0-9_\\-\\.]{8,}["']?`,"gi"),severity:85},{id:"ctx-token-natural",category:"secret",name:"Token (natürliche Sprache)",pattern:new RegExp(`(?<=(?:(?:mein|der|the|my)\\s+)?(?:access[_\\s-]?token|auth[_\\s-]?token|bearer[_\\s-]?token)\\s+(?:ist|lautet?|is|:)\\s*)["']?[a-zA-Z0-9_\\-\\.]{12,}["']?`,"gi"),severity:85},{id:"ctx-connection-string",category:"secret",name:"Connection String with Credentials",pattern:/(?:postgresql|mysql|mongodb(?:\+srv)?|redis|mssql|jdbc:[a-z]+):\/\/[^:@\s]+:[^@\s]{4,}@[^\s"']+/gi,severity:90},{id:"ctx-env-secret",category:"secret",name:"Environment Variable Secret",pattern:/\b(?:SECRET|PRIVATE_KEY|ACCESS_KEY|AUTH_TOKEN|API_TOKEN|DATABASE_(?:PASSWORD|PASS)|DB_PASS(?:WORD)?|ENCRYPTION_KEY|SIGNING_KEY|JWT_SECRET|SESSION_SECRET|OAUTH_SECRET|WEBHOOK_SECRET|STRIPE_(?:SECRET|KEY)|SENDGRID_KEY|TWILIO_(?:TOKEN|SID))\s*=\s*["']?[^\s"']{4,}["']?/g,severity:90}],N=[ke,we,xe,Ae,Le,...Re,...Oe,Pe,Be,...Me,De,$e];function qe(n){const e=n.filter(s=>s.start!==void 0&&s.end!==void 0),t=n.filter(s=>s.start===void 0||s.end===void 0);if(e.length<=1)return n;const a=s=>{const i=N.find(c=>c.id===s.ruleId);return((i==null?void 0:i.severity)??30)*(s.confidence??.8)},o=[...e].sort((s,i)=>{const c=a(i)-a(s);return c!==0?c:i.end-i.start-(s.end-s.start)}),r=[];for(const s of o)r.some(c=>s.start<c.end&&s.end>c.start)||r.push(s);return[...r,...t]}const Ne=.3,He=[/\b(?:z\.?\s?[Bb]\.?|zum\s+Beispiel|Beispiel|Beispieldaten|Muster(?:daten)?|Platzhalter|fiktiv|gefälscht|Testdaten?|Testwert)\b/i,/\b(?:e\.?\s?g\.?|for\s+example|example|sample|dummy|placeholder|fictional|fake|mock|test\s*data|test\s*value)\b/i,/\b(?:lorem|ipsum|foo|bar|baz|qux|quux|placeholder|noreply)\b/i],W=150;function ze(n,e,t){const a=Math.max(0,e-W),o=Math.min(n.length,t+W),r=n.slice(a,o);return He.some(s=>(s.lastIndex=0,s.test(r)))}function je(n,e=[],t=[]){const a=[];for(const l of N){const d=Ge(n,l);a.push(...d)}for(const l of e)try{const d=new RegExp(l.pattern,"gi");let m;for(;(m=d.exec(n))!==null;)a.push({category:l.category,ruleId:`custom-${l.id}`,matchedText:m[0],start:m.index,end:m.index+m[0].length,confidence:.8})}catch{}if(t.length>0){const l=n.toLowerCase();for(const d of t){const m=d.toLowerCase();let g=l.indexOf(m);for(;g!==-1;)a.push({category:"custom_keyword",ruleId:`keyword-${d}`,matchedText:n.slice(g,g+d.length),start:g,end:g+d.length,confidence:1}),g=l.indexOf(m,g+1)}}const o=qe(Ue(a)),r=[...new Set(o.map(l=>l.category))],s=Ke(o),i=s>=70?"block":s>=30?"warn":"allow",c=r.map(l=>`Detected ${l} (${o.filter(d=>d.category===l).length} match${o.filter(d=>d.category===l).length>1?"es":""})`);return{categories:r,matches:o,severityScore:s,recommendation:i,reasons:c}}function Ge(n,e){const t=[],a=new RegExp(e.pattern.source,e.pattern.flags);let o;for(;(o=a.exec(n))!==null;){const r=o[0],s=o.index,i=s+r.length;if(e.validate&&!e.validate(r))continue;const c=e.validate?.95:.8,l=ze(n,s,i)?c*Ne:c;t.push({category:e.category,ruleId:e.id,matchedText:r,start:s,end:i,confidence:l})}return t}function Ue(n){const e=new Set;return n.filter(t=>{const a=`${t.category}:${t.start}:${t.end}`;return e.has(a)?!1:(e.add(a),!0)})}function Ke(n){if(n.length===0)return 0;const e=n.map(o=>{const r=N.find(c=>c.id===o.ruleId),s=(r==null?void 0:r.severity)??30,i=o.confidence??.8;return s*i}),t=Math.max(...e),a=Math.min((n.length-1)*5,20);return Math.min(Math.round(t+a),100)}const We={email:"[E-MAIL]",phone:"[TELEFON]",iban:"[IBAN]",swift_bic:"[SWIFT/BIC]",credit_card:"[KREDITKARTE]",address:"[ADRESSE]",customer_id:"[KUNDEN-ID]",employee_id:"[MITARBEITER-ID]",secret:"[GEHEIMNIS]",hr_data:"[HR-DATEN]",custom_keyword:"[GESPERRT]"};function Fe(n,e){const t=e.filter(i=>i.start!==void 0&&i.end!==void 0);if(t.length===0)return n;const a={secret:10,credit_card:9,iban:8,swift_bic:8,hr_data:7,email:6,phone:5,address:4,employee_id:3,customer_id:2,custom_keyword:1},o=[...t].sort((i,c)=>{const l=c.end-c.start-(i.end-i.start);return l!==0?l:(a[c.category]??0)-(a[i.category]??0)}),r=[];for(const i of o)r.some(l=>i.start<l.end&&i.end>l.start)||r.push(i);r.sort((i,c)=>c.start-i.start);let s=n;for(const i of r){const c=We[i.category]??"[GESPERRT]";s=s.slice(0,i.start)+c+s.slice(i.end)}return s}function Ze(n,e,t){if(n.matches.length===0)return{finalAction:"allow",matchedPolicyIds:[],reasons:["No sensitive data detected"]};const a=e.filter(d=>d.enabled),o=[];for(const d of a)Ye(d,n,t)&&o.push(d);if(o.length===0)return{finalAction:n.recommendation,matchedPolicyIds:[],reasons:n.reasons};const r=Ve(o),s=o.map(d=>d.id),i=o.find(d=>d.action===r),c=i==null?void 0:i.userMessage,l=o.map(d=>`Policy "${d.name}": ${d.action}`);return{finalAction:r,matchedPolicyIds:s,userMessage:c,reasons:l}}function Ye(n,e,t){if(n.tools&&n.tools.length>0&&!n.tools.includes(t)||n.categories&&n.categories.length>0&&!e.categories.some(o=>n.categories.includes(o))||n.minSeverityScore!==void 0&&n.minSeverityScore!==null&&e.severityScore<n.minSeverityScore)return!1;if(n.customRuleIds&&n.customRuleIds.length>0){const a=e.matches.map(r=>r.ruleId);if(!n.customRuleIds.some(r=>a.includes(r)))return!1}return!0}function Ve(n){const e=n.map(t=>t.action);return e.includes("block")?"block":e.includes("warn")?"warn":"allow"}const F={secret:95,credit_card:90,iban:85,swift_bic:80,hr_data:75,address:55,email:50,phone:45,employee_id:40,customer_id:35,custom_keyword:60},Je={chatgpt:1,claude:1,gemini:1.05,perplexity:1.1},Xe=[["credit_card","email",20],["iban","email",15],["secret","email",10],["hr_data","employee_id",10],["iban","swift_bic",5],["credit_card","address",10]];function Qe(n,e){const t=[];let a=0;const o=n.categories.map(m=>F[m]??30),r=o.length>0?Math.max(...o):0;if(r>0){const m=n.categories.find(g=>(F[g]??30)===r);t.push({signal:"category_criticality",weight:r,description:`Highest-risk data type: ${m??"unknown"} (${r} pts)`}),a+=r}const s=n.matches.length;if(s>1){const m=Math.min((s-1)*5,25);t.push({signal:"volume",weight:m,description:`${s} sensitive items detected (+${m} pts)`}),a+=m}const i=new Set(n.categories);for(const[m,g,v]of Xe)i.has(m)&&i.has(g)&&(t.push({signal:"category_correlation",weight:v,description:`Combination of ${m} + ${g} increases exfiltration risk (+${v} pts)`}),a+=v);const c=Je[e]??1;if(c!==1){const m=Math.round(a*(c-1));m>0&&(t.push({signal:"destination_risk",weight:m,description:`Destination "${e}" has an elevated organisational risk weight (+${m} pts)`}),a=Math.round(a*c))}const l=Math.min(Math.round(a),100),d=et(l);return{score:l,level:d,signals:t,recommendation:tt(d)}}function et(n){return n>=80?"critical":n>=60?"high":n>=35?"medium":"low"}function tt(n){return n==="critical"||n==="high"?"block":n==="medium"?"warn":"allow"}function nt(n){return{...n,id:`replay-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,timestamp:new Date().toISOString()}}const at={secret:"Credential / API Key Exposure",credit_card:"Payment Data Exposure",iban:"Banking Data Exposure",swift_bic:"Financial Routing Exposure",hr_data:"Employee Confidential Data Exposure",email:"Personal Identity Exposure",phone:"Direct Contact Exposure",address:"Physical Location Exposure",employee_id:"Internal Identifier Exposure",customer_id:"Customer Reference Exposure",custom_keyword:"Restricted Information Exposure"},ot={secret:"Could allow unauthorized API or system access",credit_card:"Could enable financial fraud or unauthorized transactions",iban:"Could enable unauthorized bank transfers or financial exfiltration",swift_bic:"Could expose international banking routing data",hr_data:"Could expose employee confidential records — GDPR/POPIA Art. 9",email:"Could expose personal identity information — GDPR/POPIA Art. 4",phone:"Could enable direct targeting or social engineering attacks",address:"Could allow physical tracking or enable identity theft",employee_id:"Could link to employee records or internal systems",customer_id:"Could be used to access or correlate customer data",custom_keyword:"Could expose organisation-restricted information"};function st(n){const e=n.trim();if(e.length<=4)return"*".repeat(e.length);if(e.length<=8)return e.slice(0,2)+"*".repeat(e.length-2);const t=Math.min(e.length-5,14);return e.slice(0,3)+"*".repeat(t)+e.slice(-2)}function rt(n){const e=new Set,t=[];for(const a of n){const o=a.category,r=a.matchedText?`${o}:${a.matchedText}`:o;e.has(r)||(e.add(r),t.push({category:o,maskedValue:a.matchedText?st(a.matchedText):`[${o.toUpperCase().replace(/_/g," ")}]`,exposureType:at[o]??"Sensitive Data Exposure",possibleImpact:ot[o]??"Could expose sensitive information"}))}return t}const T={urgency:["verify now","account suspended","action required","limited time","your account will be blocked","immediate action","urgent","urgently","expires soon","act now","respond immediately","within 24 hours","last chance","final notice","account locked","security alert","suspicious activity","unusual activity","unauthorized access","verify your account","confirm your identity","your account has been","click here to restore","sign in to verify","failure to comply","risk of suspension","pending action"],credentialHarvesting:["enter your password","confirm your password","confirm your identity","update your banking details","security verification","re-enter your credentials","verify your login","confirm your login","update payment information","re-verify your account","enter your pin","enter your card details","enter your card number","enter your cvv","enter your social security","enter your national id","identity verification required","account verification required"],financialScam:["tax refund","tax rebate","payment failed","claim your reward","unusual transaction","claim your refund","prize winner","you have won","lottery winner","inheritance claim","unclaimed funds","pending payment","release your funds","processing fee required","advance fee","wire transfer required","gift card payment","bitcoin payment required","crypto payment"],deliveryScam:["package on hold","delivery failed","parcel awaiting","customs fee required","delivery fee","reschedule delivery","failed delivery attempt","package requires action","your parcel has been"],supportScam:["your computer is infected","call microsoft support","windows virus detected","technical support","click to remove virus","your device is compromised","immediate computer repair"]},L={sensitiveFormLabels:["password","passcode","pin","secret","card number","card no","credit card","debit card","cvv","cvc","expiry","expiration","ssn","social security","national id","id number","national insurance","tax id","taxpayer","bank account","account number","routing number","sort code","iban","swift","token","api key","access key","private key","secret key","username","user name","login","email address","date of birth","mother's maiden","security question","recovery code","2fa code","otp","verification code","one-time"],knownSafeDestinations:["chatgpt.com","chat.openai.com","claude.ai","gemini.google.com","perplexity.ai","www.perplexity.ai","bard.google.com","copilot.microsoft.com","bing.com"],suspiciousPaths:["/login","/signin","/sign-in","/sign_in","/secure-login","/verify","/verify-account","/account-verify","/confirm","/confirm-account","/account-confirm","/reset-password","/password-reset","/account-suspended","/suspended","/update-payment","/payment-update","/banking/login","/bank-login","/secure","/security-check","/identity-verify","/id-verify","/recover","/account-recovery","/unlock-account"],redirectParams:["redirect","redirect_url","redirectUrl","return_url","returnUrl","next","goto","redir","url","target","continue","forward"],knownBrands:["paypal","google","gmail","microsoft","outlook","apple","icloud","amazon","chase","wellsfargo","bankofamerica","facebook","instagram","netflix","fnb","sars","capitec","absa","standardbank","nedbank","irs","hmrc","dhl","fedex","ups","ebay","dropbox","linkedin","twitter","whatsapp"]},it={paypal:{officialDomains:["paypal.com","paypal.co.uk","paypal.com.au"],keywords:["paypal","pay pal"]},google:{officialDomains:["google.com","gmail.com","accounts.google.com"],keywords:["google","gmail","google account"]},microsoft:{officialDomains:["microsoft.com","live.com","outlook.com","hotmail.com","microsoftonline.com"],keywords:["microsoft","outlook","office 365","microsoft 365","windows"]},apple:{officialDomains:["apple.com","icloud.com"],keywords:["apple","icloud","apple id","itunes"]},amazon:{officialDomains:["amazon.com","amazon.co.uk","amazon.de","amazon.co.za"],keywords:["amazon","amazon prime","aws","amazon web services"]},chase:{officialDomains:["chase.com"],keywords:["chase","chase bank","jpmorgan"]},wellsfargo:{officialDomains:["wellsfargo.com"],keywords:["wells fargo","wellsfargo"]},bankofamerica:{officialDomains:["bankofamerica.com"],keywords:["bank of america","bankofamerica"]},facebook:{officialDomains:["facebook.com","fb.com","meta.com"],keywords:["facebook","fb","meta"]},instagram:{officialDomains:["instagram.com"],keywords:["instagram","instagram account"]},netflix:{officialDomains:["netflix.com"],keywords:["netflix","netflix account"]},fnb:{officialDomains:["fnb.co.za"],keywords:["fnb","first national bank","online banking","fnb bank"]},sars:{officialDomains:["sars.gov.za"],keywords:["sars","tax refund","efiling","south african revenue","tax return"]},capitec:{officialDomains:["capitecbank.co.za"],keywords:["capitec","capitec bank","banking app"]},absa:{officialDomains:["absa.co.za"],keywords:["absa","absa bank","absa banking"]},standardbank:{officialDomains:["standardbank.co.za"],keywords:["standard bank","standardbank"]},nedbank:{officialDomains:["nedbank.co.za"],keywords:["nedbank","ned bank"]},irs:{officialDomains:["irs.gov"],keywords:["irs","internal revenue","tax refund","federal tax"]},hmrc:{officialDomains:["hmrc.gov.uk"],keywords:["hmrc","tax refund","self assessment","national insurance"]},dhl:{officialDomains:["dhl.com","dhl.co.za"],keywords:["dhl","dhl delivery","dhl package"]},fedex:{officialDomains:["fedex.com"],keywords:["fedex","fedex delivery","fedex package"]},ups:{officialDomains:["ups.com"],keywords:["ups","ups delivery","united parcel"]}},ct=[...T.urgency,...T.credentialHarvesting,...T.financialScam,...T.deliveryScam,...T.supportScam];function H(n,e){const t=`${n} ${e}`.toLowerCase();return ct.filter(a=>t.includes(a.toLowerCase()))}const lt=it;function z(n,e,t){const a=`${e} ${n}`.toLowerCase(),o=t.toLowerCase();for(const[r,s]of Object.entries(lt)){if(s.officialDomains.some(l=>o===l||o.endsWith(`.${l}`)))continue;if(s.keywords.some(l=>a.includes(l.toLowerCase())))return r}return null}const dt=L.sensitiveFormLabels;function mt(n){const e=n.join(" ").toLowerCase();return dt.some(t=>e.includes(t.toLowerCase()))}const ut=L.knownSafeDestinations;function pt(n){try{const e=new URL(n).hostname.toLowerCase();return ut.some(t=>e===t||e.endsWith(`.${t}`))}catch{return!1}}const Z=L.knownBrands,ht=L.suspiciousPaths,gt=L.redirectParams;function yt(n,e){const t=n.length,a=e.length,o=Array.from({length:t+1},(r,s)=>Array.from({length:a+1},(i,c)=>s===0?c:c===0?s:0));for(let r=1;r<=t;r++)for(let s=1;s<=a;s++)o[r][s]=n[r-1]===e[s-1]?o[r-1][s-1]:1+Math.min(o[r-1][s-1],o[r-1][s],o[r][s-1]);return o[t][a]}function ft(n){const e=n.split(".");if(e.length>=3){const t=`${e[e.length-2]}.${e[e.length-1]}`;if(["co.uk","com.au","co.za","org.uk","gov.uk","gov.za","gov.au"].includes(t))return e[e.length-3]??""}return e[e.length-2]??""}const bt=/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/;function R(n){let e;try{e=new URL(n)}catch{return{isHttpOnly:!0,typoSquatTarget:null,typoSquatDistance:99,hasSuspiciousPath:!1,isIPAddress:!1,hasSubdomainOfBrand:!1,hasRedirectParam:!1,hasAtSymbol:n.includes("@")}}const t=e.hostname.toLowerCase(),a=e.protocol,o=e.pathname.toLowerCase(),r=e.search.toLowerCase(),s=a==="http:",i=bt.test(t),c=ft(t);let l=null,d=99;if(!i&&c)for(const f of Z){if(c===f)continue;const I=yt(c,f);I<=2&&I<d&&(d=I,l=f)}const m=ht.some(f=>o===f||o.startsWith(f+"/")),g=gt.some(f=>r.includes(`${f}=`)),v=e.href.includes("@"),y=t.split("."),k=!i&&y.length>2&&Z.some(f=>y.slice(0,-2).some(_=>_.includes(f))&&!(c===f));return{isHttpOnly:s,typoSquatTarget:l,typoSquatDistance:d,hasSuspiciousPath:m,isIPAddress:i,hasSubdomainOfBrand:k,hasRedirectParam:g,hasAtSymbol:v}}const vt=new Set(["secret","credit_card","iban"]);function _t(n){const e=pt(n.destinationUrl),t=R(n.destinationUrl);let a="";try{a=new URL(n.destinationUrl).hostname}catch{a=n.destinationUrl}const o=H(n.pageTitle??"",n.pageTextSnippet??""),r=z(n.pageTextSnippet??"",n.pageTitle??"",a);return{isKnownSafeDestination:e,isUnknownDestination:!e,isHttpOnly:t.isHttpOnly,isIPAddress:t.isIPAddress,typoSquatTarget:t.typoSquatTarget,typoSquatScore:t.typoSquatDistance,hasSuspiciousPath:t.hasSuspiciousPath,hasSubdomainOfBrand:t.hasSubdomainOfBrand,hasRedirectParam:t.hasRedirectParam,hasAtSymbol:t.hasAtSymbol,urgencyPhrases:o,hasUrgencyWords:o.length>0,hasBrandImpersonation:r,formLabelsAreSensitive:mt(n.formLabels??[]),pastedSensitiveData:n.behaviorSignals.pastedSensitiveData===!0,fastSubmit:n.behaviorSignals.fastSubmit===!0,hasHighCriticalityCategories:n.detectedCategories.some(s=>vt.has(s)),categoryCount:n.detectedCategories.length,matchVolume:n.matchCount,userActionIsFormSubmit:n.userAction==="form_submit",userActionIsLinkClick:n.userAction==="link_click",userActionIsPromptSend:n.userAction==="prompt_send"}}function P(n){const e={safe:0,data_leakage:0,credential_theft:0,scam_form:0,suspicious_link:0},t=[],a=_t(n);a.isKnownSafeDestination&&(e.safe+=30),a.isUnknownDestination&&(e.data_leakage+=20,a.isKnownSafeDestination||t.push("Destination is not a recognised safe service")),a.isHttpOnly&&(e.scam_form+=25,e.suspicious_link+=25,t.push("Connection uses HTTP without encryption — a serious warning sign")),a.typoSquatTarget!==null&&a.typoSquatScore<=2&&(e.credential_theft+=30,e.scam_form+=30,t.push(`Domain closely resembles '${a.typoSquatTarget}' (possible typo-squatting, edit distance: ${a.typoSquatScore})`)),a.hasUrgencyWords&&(e.scam_form+=20,t.push(`Urgency language detected: "${a.urgencyPhrases[0]}"`),a.urgencyPhrases.length>1&&t.push(`${a.urgencyPhrases.length-1} additional urgency phrase(s) found`)),a.hasBrandImpersonation!==null&&(e.credential_theft+=35,t.push(`Page mentions '${a.hasBrandImpersonation}' but the domain is not the official site`)),a.formLabelsAreSensitive&&(e.credential_theft+=25,t.push("Form collects sensitive credentials (password, card number, ID, or similar)")),a.pastedSensitiveData&&(e.data_leakage+=15,t.push("Sensitive data was pasted rather than typed — possible clipboard exfiltration")),a.fastSubmit&&(e.scam_form+=20,t.push("Form submitted unusually quickly after page load — possible automated scam")),a.hasHighCriticalityCategories&&(e.data_leakage+=20,t.push("High-criticality data detected (API key, credit card, or IBAN)")),a.categoryCount>=3&&(e.data_leakage+=15,t.push(`${a.categoryCount} sensitive data categories detected simultaneously`)),a.matchVolume>=5&&(e.data_leakage+=10,t.push(`High volume of sensitive items found (${a.matchVolume} matches)`)),a.userActionIsLinkClick&&a.typoSquatTarget!==null&&a.typoSquatScore<=2&&(e.suspicious_link+=35,t.push(`Suspicious link clicked — destination may impersonate '${a.typoSquatTarget}'`)),a.hasSuspiciousPath&&(e.suspicious_link+=20,e.credential_theft+=15,t.push("URL path matches phishing patterns (e.g. /login, /verify, /confirm)")),a.isIPAddress&&(e.suspicious_link+=30,e.scam_form+=20,t.push("Destination is a bare IP address — not typical of legitimate services")),a.hasSubdomainOfBrand&&(e.suspicious_link+=25,e.credential_theft+=20,t.push("URL abuses a known brand name in its subdomain (e.g. paypal.evil.com)")),a.hasRedirectParam&&(e.suspicious_link+=15,t.push("URL contains a redirect parameter — common in phishing links")),a.hasAtSymbol&&(e.suspicious_link+=40,t.push("URL contains '@' — a known technique to disguise the real destination"));const o=Object.entries(e).sort((m,g)=>g[1]-m[1]),[r,s]=o[0],i=o[1][1],c=s===0?"safe":r,l=Math.min(100,Math.max(0,s)),d=s===0||i===0?1:Math.min(1,s/(s+i));return t.length===0&&t.push("No significant risk signals detected"),{score:l,label:c,confidence:Math.round(d*100)/100,explanation:t}}class A{constructor(){this.observer=null,this.ctx=null,this.installed=!1,this.checking=!1,this.bypassing=!1,this.boundKeyHandler=null,this.boundClickHandler=null}setInputText(e){var a;const t=this.findInputElement();if(t)if(t instanceof HTMLTextAreaElement||t instanceof HTMLInputElement){const o=t instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,r=(a=Object.getOwnPropertyDescriptor(o,"value"))==null?void 0:a.set;r?r.call(t,e):t.value=e,t.dispatchEvent(new Event("input",{bubbles:!0})),t.dispatchEvent(new Event("change",{bubbles:!0}))}else t.isContentEditable&&(t.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e))}isSendButton(e){const t=this.findSendButton();return t!==null&&(t===e||t.contains(e)||e.contains(t))}installHooks(e){this.ctx=e,this.installed=!0,this.boundKeyHandler=a=>this.onKeyDown(a),this.boundClickHandler=a=>this.onClick(a),document.addEventListener("keydown",this.boundKeyHandler,{capture:!0}),document.addEventListener("click",this.boundClickHandler,{capture:!0});const t=this.findInputElement();t&&t.addEventListener("paste",()=>{var a;return(a=e.onPaste)==null?void 0:a.call(e)}),console.debug("[ScamShield] Hooks installed for adapter=%s input=%o sendBtn=%o",this.id,this.findInputElement(),this.findSendButton())}destroy(){var e;this.boundKeyHandler&&document.removeEventListener("keydown",this.boundKeyHandler,{capture:!0}),this.boundClickHandler&&document.removeEventListener("click",this.boundClickHandler,{capture:!0}),(e=this.observer)==null||e.disconnect(),this.observer=null,this.installed=!1,this.ctx=null}onKeyDown(e){if(this.bypassing||this.checking||e.key!=="Enter"||e.shiftKey)return;const t=this.findInputElement();if(!t){console.debug("[ScamShield] Enter pressed but no input element found");return}const a=e.target;if(!t.contains(a)&&t!==a){console.debug("[ScamShield] Enter target not inside input. target=%o input=%o",a,t);return}const o=this.extractText(t);o.trim()&&(console.debug("[ScamShield] Intercepted Enter — checking %d chars",o.length),e.preventDefault(),e.stopImmediatePropagation(),this.runCheck(o,()=>{this.bypassing=!0,t.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",code:"Enter",keyCode:13,which:13,bubbles:!0,cancelable:!0})),this.bypassing=!1}))}onClick(e){if(this.bypassing||this.checking)return;const t=e.target.closest("button");if(!t||!this.isSendButton(t))return;const a=this.findInputElement();if(!a){console.debug("[ScamShield] Send clicked but no input element found");return}const o=this.extractText(a);o.trim()&&(console.debug("[ScamShield] Intercepted Send click — checking %d chars",o.length),e.preventDefault(),e.stopImmediatePropagation(),this.runCheck(o,()=>{this.bypassing=!0,t.click(),this.bypassing=!1}))}async runCheck(e,t){if(!(!this.ctx||this.checking)){this.checking=!0;try{(await this.ctx.onBeforeSend(e)).allowed&&t()}catch(a){console.error("[ScamShield] Check failed:",a),t()}finally{this.checking=!1}}}}class kt extends A{constructor(){super(...arguments),this.id="chatgpt"}matches(e){try{const t=new URL(e).hostname;return t==="chatgpt.com"||t.endsWith(".chatgpt.com")||t==="chat.openai.com"||t.endsWith(".chat.openai.com")}catch{return!1}}findInputElement(){return document.querySelector("#prompt-textarea")??document.querySelector('[id="prompt-textarea"]')??document.querySelector('div[contenteditable="true"], div[contenteditable="plaintext-only"]')??document.querySelector("textarea")}findSendButton(){return document.querySelector('[data-testid="send-button"]')??document.querySelector('button[data-testid="send-button"]')??document.querySelector('button[aria-label*="Send"]')??document.querySelector('button[aria-label*="send"]')??document.querySelector('button[aria-label*="Senden"]')??document.querySelector('form button:not([aria-label*="Voice"]):not([aria-label*="voice"]):not([aria-label*="Attach"]):not([aria-label*="attach"])[class*="btn"]')??document.querySelector('form button[type="submit"]')??document.querySelector("form button:last-of-type")}extractText(e){return e instanceof HTMLTextAreaElement?e.value:e.innerText||e.textContent||""}setInputText(e){var a;const t=this.findInputElement();if(t)if(t instanceof HTMLTextAreaElement){const o=(a=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value"))==null?void 0:a.set;o?o.call(t,e):t.value=e,t.dispatchEvent(new Event("input",{bubbles:!0})),t.dispatchEvent(new Event("change",{bubbles:!0}))}else t.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e)}}class wt extends A{constructor(){super(...arguments),this.id="claude"}matches(e){try{const t=new URL(e).hostname;return t==="claude.ai"||t.endsWith(".claude.ai")}catch{return!1}}findInputElement(){return document.querySelector(".ProseMirror[contenteditable='true']")??document.querySelector(".ProseMirror")??document.querySelector('[contenteditable="true"]')??document.querySelector("textarea")}findSendButton(){return document.querySelector('button[aria-label="Send Message"]')??document.querySelector('button[aria-label="Send message"]')??document.querySelector('button[aria-label*="Send"]')??document.querySelector('fieldset button[type="button"]:last-of-type')??document.querySelector('form button[type="submit"]')??document.querySelector('[data-testid="send-button"]')}isSendButton(e){const t=e.getAttribute("aria-label")??"";if(/send/i.test(t)||e.matches('[data-testid="send-button"]'))return!0;const a=e.closest("fieldset")!==null,o=e.matches("fieldset button[type='button']:last-of-type");return!!(a&&o)}extractText(e){return e instanceof HTMLTextAreaElement?e.value:e.innerText||e.textContent||""}setInputText(e){var a;const t=this.findInputElement();if(t)if(t instanceof HTMLTextAreaElement){const o=(a=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value"))==null?void 0:a.set;o?o.call(t,e):t.value=e,t.dispatchEvent(new Event("input",{bubbles:!0}))}else t.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e)}}class xt extends A{constructor(){super(...arguments),this.id="gemini"}matches(e){try{const t=new URL(e).hostname;return t==="gemini.google.com"||t.endsWith(".gemini.google.com")}catch{return!1}}findInputElement(){return document.querySelector(".ql-editor")??document.querySelector('[contenteditable="true"]')??document.querySelector("rich-textarea .textarea")??document.querySelector("textarea")}findSendButton(){var e;return document.querySelector('button[aria-label="Send message"]')??document.querySelector("button.send-button")??((e=document.querySelector('[data-mat-icon-name="send"]'))==null?void 0:e.closest("button"))??null}extractText(e){return e instanceof HTMLTextAreaElement?e.value:e.innerText||e.textContent||""}setInputText(e){var a;const t=this.findInputElement();if(t)if(t instanceof HTMLTextAreaElement){const o=(a=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value"))==null?void 0:a.set;o?o.call(t,e):t.value=e,t.dispatchEvent(new Event("input",{bubbles:!0}))}else t.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e)}}class St extends A{constructor(){super(...arguments),this.id="perplexity"}matches(e){try{const t=new URL(e).hostname;return t==="perplexity.ai"||t.endsWith(".perplexity.ai")}catch{return!1}}findInputElement(){return document.querySelector("textarea")??document.querySelector('[contenteditable="true"]')}findSendButton(){var e;return document.querySelector('button[aria-label="Submit"]')??document.querySelector('button[aria-label="Send"]')??document.querySelector("textarea + button")??((e=document.querySelector('button svg[data-icon="arrow-right"]'))==null?void 0:e.closest("button"))??null}extractText(e){return e instanceof HTMLTextAreaElement?e.value:e.innerText||e.textContent||""}setInputText(e){var a;const t=this.findInputElement();if(t)if(t instanceof HTMLTextAreaElement){const o=(a=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value"))==null?void 0:a.set;o?o.call(t,e):t.value=e,t.dispatchEvent(new Event("input",{bubbles:!0})),t.dispatchEvent(new Event("change",{bubbles:!0}))}else t.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e)}}const Et=`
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
`,Y="scamshield-email-styles";function V(){if(document.getElementById(Y))return;const n=document.createElement("style");n.id=Y,n.textContent=Et,document.head.appendChild(n)}const J="data-scamshield-scanned",At="scamshield-email-banner-";let Ct=0;function It(){var s,i;const n=document.querySelector(".hP")??document.querySelector("h2.hP")??document.querySelector("[data-legacy-thread-id] h2"),e=((s=n==null?void 0:n.innerText)==null?void 0:s.trim())??"",t=document.querySelector(".ii.gt .a3s.aiL")??document.querySelector(".ii.gt")??document.querySelector(".a3s.aiL");if(!t)return null;const a=((i=t.innerText)==null?void 0:i.slice(0,2e3))??"",o=t.querySelectorAll("a[href]"),r=Array.from(o).map(c=>c.href).filter(c=>c.startsWith("http"));return{subject:e,body:a,links:r}}function Tt(n,e,t,a){var l;V();const o=`${At}${++Ct}`,r=e>=70?"critical":e>=45?"high":"medium",s=a.slice(0,4).map(d=>`<li>${B(d)}</li>`).join(""),i=t==="credential_theft"?"Credential Theft Attempt":t==="scam_form"?"Scam / Impersonation Email":t==="suspicious_link"?"Suspicious Link Detected":t==="data_leakage"?"Sensitive Data at Risk":"Potential Scam Detected",c=document.createElement("div");c.id=o,c.className=`scamshield-email-banner scamshield-email-banner--${r}`,c.setAttribute("role","alert"),c.innerHTML=`
    <div class="scamshield-email-banner-header">
      <span class="scamshield-email-banner-icon">🛡️</span>
      <span class="scamshield-email-banner-title">ScamShield — ${B(i)}</span>
      <span class="scamshield-email-banner-score">Risk: ${e}/100</span>
      <button class="scamshield-email-banner-dismiss" aria-label="Dismiss ScamShield warning" data-banner-id="${o}">✕</button>
    </div>
    <div class="scamshield-email-banner-reasons">
      <ul>${s}</ul>
    </div>
    <div class="scamshield-email-banner-footer">
      <span class="scamshield-email-banner-footer-label">ScamShield AI Email Protection</span>
    </div>
  `,(l=c.querySelector(".scamshield-email-banner-dismiss"))==null||l.addEventListener("click",()=>{c.remove()}),n.insertAdjacentElement("beforebegin",c)}function Lt(n,e){return V(),new Promise(t=>{var r,s;const a=document.createElement("div");a.className="scamshield-link-warning-backdrop",a.setAttribute("role","dialog"),a.setAttribute("aria-modal","true");const o=e.slice(0,5).map(i=>`<div class="scamshield-link-warning-reason">
            <span class="scamshield-link-warning-reason-dot"></span>
            <span>${B(i)}</span>
          </div>`).join("");a.innerHTML=`
      <div class="scamshield-link-warning-card">
        <div class="scamshield-link-warning-title">
          🛡️ ScamShield — Suspicious Link
        </div>
        <div class="scamshield-link-warning-url">${B(n.slice(0,120))}${n.length>120?"…":""}</div>
        <div class="scamshield-link-warning-reasons">${o}</div>
        <div class="scamshield-link-warning-actions">
          <button class="scamshield-link-warning-btn scamshield-link-warning-btn--proceed">Proceed Anyway</button>
          <button class="scamshield-link-warning-btn scamshield-link-warning-btn--back">Go Back (Recommended)</button>
        </div>
      </div>
    `,(r=a.querySelector(".scamshield-link-warning-btn--back"))==null||r.addEventListener("click",()=>{a.remove(),t(!1)}),(s=a.querySelector(".scamshield-link-warning-btn--proceed"))==null||s.addEventListener("click",()=>{a.remove(),t(!0)}),a.addEventListener("click",i=>{i.target===a&&(a.remove(),t(!1))}),document.body.appendChild(a)})}function B(n){return n.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}class Rt extends A{constructor(){super(...arguments),this.id="gmail",this.isEmailAdapter=!0,this.readingObserver=null,this.linkHandler=null}matches(e){try{return new URL(e).hostname==="mail.google.com"}catch{return!1}}findInputElement(){return document.querySelector('div[aria-label="Message Body"][contenteditable="true"]')??document.querySelector('div[g_editable="true"]')??document.querySelector(".Am.Al.editable")??document.querySelector('[contenteditable="true"][class*="Am"]')??null}findSendButton(){return document.querySelector('div[data-tooltip*="Send"]')??document.querySelector('[aria-label*="Send"][role="button"]')??document.querySelector('[data-tooltip="Send ⌘Enter"]')??document.querySelector('[data-tooltip="Send"]')??document.querySelector(".T-I.J-J5-Ji.aoO")??null}extractText(e){return e.innerText??e.textContent??""}setInputText(e){const t=this.findInputElement();t&&(t.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e))}installHooks(e){super.installHooks(e);const t=()=>{var o;return(o=e.onPaste)==null?void 0:o.call(e)},a=this.findInputElement();a&&a.addEventListener("paste",t),this.startReadingScanner(),this.installLinkInterceptor()}destroy(){var e;super.destroy(),(e=this.readingObserver)==null||e.disconnect(),this.readingObserver=null,this.linkHandler&&(document.removeEventListener("click",this.linkHandler,{capture:!0}),this.linkHandler=null)}startReadingScanner(){this.tryScanOpenEmail(),this.readingObserver=new MutationObserver(()=>{this.tryScanOpenEmail()}),this.readingObserver.observe(document.body,{subtree:!0,childList:!0})}tryScanOpenEmail(){const e=document.querySelector(".ii.gt .a3s.aiL")??document.querySelector(".ii.gt");if(!e||e.hasAttribute(J))return;e.setAttribute(J,"1");const t=It();if(!t)return;const{subject:a,body:o,links:r}=t;if(!a&&!o)return;const s=window.location.hostname,i=H(a,o),c=z(o,a,s),l=[];for(const v of r.slice(0,20))try{const y=R(v);(y.isHttpOnly||y.typoSquatTarget!==null&&y.typoSquatDistance<=2||y.isIPAddress||y.hasSubdomainOfBrand||y.hasAtSymbol)&&l.push(v)}catch{}const d=[];if(i.length>0&&d.push(`Urgency language detected: "${i[0]}"`),c&&d.push(`Email mentions '${c}' — check the sender's actual domain`),l.length>0&&d.push(`${l.length} suspicious link(s) detected in this email`),d.length===0)return;const m=P({destinationUrl:l[0]??`https://${s}`,pageTitle:a,pageTextSnippet:o.slice(0,500),formLabels:[],detectedCategories:[],matchCount:0,userAction:"link_click",behaviorSignals:{}});if(m.score<=30&&d.length<2)return;const g=document.querySelector(".adn.ads")??document.querySelector(".nH.if")??e.parentElement??e;Tt(g,m.score,m.label,[...d,...m.explanation.slice(0,2)])}installLinkInterceptor(){this.linkHandler=async e=>{const a=e.target.closest("a[href]");if(!a)return;const o=a.href;if(!o||!o.startsWith("http")||!(a.closest(".ii.gt")!==null||a.closest(".a3s")!==null||a.closest("[data-message-id]")!==null))return;const s=R(o);if(!(s.isHttpOnly||s.typoSquatTarget!==null&&s.typoSquatDistance<=2||s.isIPAddress||s.hasSubdomainOfBrand||s.hasAtSymbol||s.hasSuspiciousPath))return;e.preventDefault(),e.stopImmediatePropagation();const c=P({destinationUrl:o,pageTitle:document.title,pageTextSnippet:"",formLabels:[],detectedCategories:[],matchCount:0,userAction:"link_click",behaviorSignals:{}});await Lt(o,c.explanation)&&window.open(o,"_blank","noopener,noreferrer")},document.addEventListener("click",this.linkHandler,{capture:!0})}}const Pt=`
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
`,X="scamshield-owa-styles";function Q(){if(document.getElementById(X))return;const n=document.createElement("style");n.id=X,n.textContent=Pt,document.head.appendChild(n)}function M(n){return n.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}const ee="data-scamshield-owa-scanned";let Bt=0;function Mt(){var r,s;const n=document.querySelector('[aria-label*="Subject"]')??document.querySelector('div[data-unique-id="subject"]')??document.querySelector(".allowTextSelection.customScrollBar h1")??document.querySelector("div[class*='subject']"),e=((r=n==null?void 0:n.innerText)==null?void 0:r.trim())??"",t=document.querySelector('[aria-label="Message body"]')??document.querySelector(".customScrollBar .ReadingPaneContents")??document.querySelector('[data-unique-id="MessageContent"]')??document.querySelector(".allowTextSelection")??null;if(!t)return null;const a=((s=t.innerText)==null?void 0:s.slice(0,2e3))??"",o=Array.from(t.querySelectorAll("a[href]")).map(i=>i.href).filter(i=>i.startsWith("http"));return{subject:e,body:a,links:o}}function Dt(n,e,t,a){var l;Q();const o=`scamshield-owa-banner-${++Bt}`,r=e>=70?"critical":e>=45?"high":"medium",s=t==="credential_theft"?"Credential Theft Attempt":t==="scam_form"?"Scam / Impersonation Email":t==="suspicious_link"?"Suspicious Link Detected":"Potential Scam Detected",i=a.slice(0,4).map(d=>`<li>${M(d)}</li>`).join(""),c=document.createElement("div");c.id=o,c.className=`scamshield-owa-banner scamshield-owa-banner--${r}`,c.setAttribute("role","alert"),c.innerHTML=`
    <div class="scamshield-owa-banner-header">
      <span class="scamshield-owa-banner-icon">🛡️</span>
      <span class="scamshield-owa-banner-title">ScamShield — ${M(s)}</span>
      <span class="scamshield-owa-banner-score">Risk: ${e}/100</span>
      <button class="scamshield-owa-banner-dismiss" aria-label="Dismiss" data-id="${o}">✕</button>
    </div>
    <div class="scamshield-owa-banner-reasons"><ul>${i}</ul></div>
    <div class="scamshield-owa-banner-footer">ScamShield AI Email Protection</div>
  `,(l=c.querySelector(".scamshield-owa-banner-dismiss"))==null||l.addEventListener("click",()=>{c.remove()}),n.insertAdjacentElement("beforebegin",c)}function $t(n,e){return Q(),new Promise(t=>{var r,s;const a=document.createElement("div");a.className="scamshield-owa-link-backdrop",a.setAttribute("role","dialog"),a.setAttribute("aria-modal","true");const o=e.slice(0,5).map(i=>`<div class="scamshield-owa-link-reason">${M(i)}</div>`).join("");a.innerHTML=`
      <div class="scamshield-owa-link-card">
        <div class="scamshield-owa-link-title">🛡️ ScamShield — Suspicious Link</div>
        <div class="scamshield-owa-link-url">${M(n.slice(0,120))}${n.length>120?"…":""}</div>
        <div class="scamshield-owa-link-reasons">${o}</div>
        <div class="scamshield-owa-link-actions">
          <button class="scamshield-owa-link-btn scamshield-owa-link-btn--proceed">Proceed Anyway</button>
          <button class="scamshield-owa-link-btn scamshield-owa-link-btn--back">Go Back (Recommended)</button>
        </div>
      </div>
    `,(r=a.querySelector(".scamshield-owa-link-btn--back"))==null||r.addEventListener("click",()=>{a.remove(),t(!1)}),(s=a.querySelector(".scamshield-owa-link-btn--proceed"))==null||s.addEventListener("click",()=>{a.remove(),t(!0)}),a.addEventListener("click",i=>{i.target===a&&(a.remove(),t(!1))}),document.body.appendChild(a)})}class Ot extends A{constructor(){super(...arguments),this.id="outlook",this.isEmailAdapter=!0,this.readingObserver=null,this.linkHandler=null}matches(e){try{const t=new URL(e).hostname;return t==="outlook.live.com"||t==="outlook.office.com"||t==="outlook.office365.com"||t.endsWith(".outlook.live.com")||t.endsWith(".outlook.office.com")||t.endsWith(".outlook.office365.com")}catch{return!1}}findInputElement(){return document.querySelector('div[aria-label="Message body"][contenteditable="true"]')??document.querySelector('div[aria-label="Message Body"][contenteditable="true"]')??document.querySelector('[contenteditable="true"][class*="dFCbN"]')??document.querySelector('.ms-TextField-field[contenteditable="true"]')??null}findSendButton(){var e;return document.querySelector('button[aria-label*="Send"]')??document.querySelector('button[title*="Send"]')??((e=document.querySelector('[data-icon-name="Send"]'))==null?void 0:e.closest("button"))??document.querySelector('[aria-label="Send (Ctrl+Enter)"]')??null}extractText(e){return e.innerText??e.textContent??""}setInputText(e){const t=this.findInputElement();t&&(t.focus(),document.execCommand("selectAll",!1,void 0),document.execCommand("insertText",!1,e))}installHooks(e){super.installHooks(e);const t=()=>{var o;return(o=e.onPaste)==null?void 0:o.call(e)},a=this.findInputElement();a&&a.addEventListener("paste",t),this.startReadingScanner(),this.installLinkInterceptor()}destroy(){var e;super.destroy(),(e=this.readingObserver)==null||e.disconnect(),this.readingObserver=null,this.linkHandler&&(document.removeEventListener("click",this.linkHandler,{capture:!0}),this.linkHandler=null)}startReadingScanner(){this.tryScanOpenEmail(),this.readingObserver=new MutationObserver(()=>{this.tryScanOpenEmail()}),this.readingObserver.observe(document.body,{subtree:!0,childList:!0})}tryScanOpenEmail(){const e=document.querySelector('[aria-label="Message body"]')??document.querySelector(".ReadingPaneContents")??document.querySelector('[data-unique-id="MessageContent"]');if(!e||e.hasAttribute(ee))return;e.setAttribute(ee,"1");const t=Mt();if(!t)return;const{subject:a,body:o,links:r}=t;if(!a&&!o)return;const s=window.location.hostname,i=H(a,o),c=z(o,a,s),l=[];for(const v of r.slice(0,20))try{const y=R(v);(y.isHttpOnly||y.typoSquatTarget!==null&&y.typoSquatDistance<=2||y.isIPAddress||y.hasSubdomainOfBrand||y.hasAtSymbol)&&l.push(v)}catch{}const d=[];if(i.length>0&&d.push(`Urgency language: "${i[0]}"`),c&&d.push(`Email mentions '${c}' — verify the sender domain`),l.length>0&&d.push(`${l.length} suspicious link(s) found in this email`),d.length===0)return;const m=P({destinationUrl:l[0]??`https://${s}`,pageTitle:a,pageTextSnippet:o.slice(0,500),formLabels:[],detectedCategories:[],matchCount:0,userAction:"link_click",behaviorSignals:{}});if(m.score<=30&&d.length<2)return;const g=document.querySelector(".ms-ScrollablePane--contentContainer")??e.parentElement??e;Dt(g,m.score,m.label,[...d,...m.explanation.slice(0,2)])}installLinkInterceptor(){this.linkHandler=async e=>{const a=e.target.closest("a[href]");if(!a)return;const o=a.href;if(!o||!o.startsWith("http")||!(a.closest('[aria-label="Message body"]')!==null||a.closest(".ReadingPaneContents")!==null||a.closest('[data-unique-id="MessageContent"]')!==null))return;const s=R(o);if(!(s.isHttpOnly||s.typoSquatTarget!==null&&s.typoSquatDistance<=2||s.isIPAddress||s.hasSubdomainOfBrand||s.hasAtSymbol||s.hasSuspiciousPath))return;e.preventDefault(),e.stopImmediatePropagation();const c=P({destinationUrl:o,pageTitle:document.title,pageTextSnippet:"",formLabels:[],detectedCategories:[],matchCount:0,userAction:"link_click",behaviorSignals:{}});await $t(o,c.explanation)&&window.open(o,"_blank","noopener,noreferrer")},document.addEventListener("click",this.linkHandler,{capture:!0})}}const qt=[new kt,new wt,new xt,new St,new Rt,new Ot];function Nt(n){return qt.find(e=>e.matches(n))??null}const Ht=Object.fromEntries(Object.entries({ext_name:{message:"ScamShield"},ext_description:{message:"Detect and prevent sensitive data from being sent to external AI tools"},header_subtitle:{message:"Data Protection"},theme_toggle_title:{message:"Switch theme"},tab_activity:{message:"Activity"},tab_prompts:{message:"Prompt Library"},status_checking:{message:"Checking…"},status_connected:{message:"Connected & Protected"},status_disconnected:{message:"Not connected — default settings"},badge_active:{message:"Active"},badge_na:{message:"N/A"},badge_company:{message:"Company"},section_today:{message:"Today's Activity"},stat_detected:{message:"Detected"},stat_blocked:{message:"Blocked"},stat_override:{message:"Override"},section_current_page:{message:"Current Page"},info_ai_tool:{message:"AI Tool"},info_protection:{message:"Protection"},current_tool_none:{message:"No AI tool"},section_recent:{message:"Recent Detections"},empty_no_detections:{message:"No detections yet."},empty_session_clean:{message:"Your session is clean."},action_blocked:{message:"Blocked"},action_override:{message:"Override"},action_warning:{message:"Warning"},section_connect:{message:"Optional: Connect enterprise dashboard"},input_url_placeholder:{message:"Dashboard URL (e.g. http://localhost:3000)"},input_token_placeholder:{message:"Auth Token"},btn_connect:{message:"Connect"},connect_standalone_hint:{message:"Not required in standalone mode — the extension works without a dashboard."},btn_open_dashboard:{message:"Open Dashboard"},section_company_library:{message:"Company Library"},section_my_prompts:{message:"My Prompts"},btn_new:{message:"New"},prompt_form_new:{message:"New Prompt"},prompt_form_edit:{message:"Edit Prompt"},prompt_title_placeholder:{message:"Title (e.g. 'Code Review Checklist')"},prompt_content_placeholder:{message:"Prompt text…"},btn_save:{message:"Save"},btn_cancel:{message:"Cancel"},btn_use:{message:"Use"},btn_edit_title:{message:"Edit"},btn_delete_title:{message:"Delete"},prompts_empty_line1:{message:"No personal prompts saved yet."},prompts_empty_line2:{message:"Click <strong>New</strong> to create your first prompt."},footer_tagline:{message:"Privacy-first AI Governance"},category_email:{message:"Email address"},category_phone:{message:"Phone number"},category_iban:{message:"IBAN"},category_swift_bic:{message:"SWIFT/BIC code"},category_credit_card:{message:"Credit card"},category_address:{message:"Postal address"},category_customer_id:{message:"Customer / order ID"},category_employee_id:{message:"Employee ID"},category_secret:{message:"Secret / API key"},category_hr_data:{message:"HR data"},category_custom_keyword:{message:"Restricted keyword"},category_email_risk:{message:"Email addresses are personal data under GDPR Art. 4 and must not be transmitted to external AI services without a legal basis."},category_email_action:{message:"Replace the address with a neutral phrase such as 'the user concerned' or 'colleague XY' — no real mail address."},category_phone_risk:{message:"Phone numbers allow direct identification of individuals and are subject to data protection rules."},category_phone_action:{message:"Remove the number or replace it with '[phone number]'. Describe the matter without a concrete sequence of digits."},category_iban_risk:{message:"IBAN numbers are highly sensitive banking data. Unauthorised disclosure can have civil and criminal consequences."},category_iban_action:{message:"Remove the IBAN completely. Use 'the account of the person concerned' without any account number instead."},category_swift_bic_risk:{message:"SWIFT/BIC codes identify banks in international wire transfers and can expose sensitive financial routing information."},category_swift_bic_action:{message:"Remove the SWIFT/BIC code. Refer to the bank or transfer route without including the concrete identifier."},category_credit_card_risk:{message:"Credit card data is subject to PCI-DSS compliance obligations. Transmitting it to external services is prohibited."},category_credit_card_action:{message:"Remove the card number. Describe the issue with 'the payment method' without any concrete digits."},category_address_risk:{message:"Postal addresses allow physical localisation of individuals and are protected data under GDPR."},category_address_action:{message:"Replace the address with 'customer address' or 'shipping address' — without street, ZIP, or city."},category_customer_id_risk:{message:"Customer and order numbers can be used to identify individuals or link data sets."},category_customer_id_action:{message:"Pseudonymise the ID (e.g. 'customer A', 'order #XYZ') or describe the case without a real reference number."},category_employee_id_risk:{message:"Employee numbers are internal identifiers and must not be shared with external services."},category_employee_id_action:{message:"Replace the number with a role description such as 'the employee concerned' or 'colleague from team X'."},category_secret_risk:{message:"API keys, passwords, and tokens grant access to systems. A compromise can lead to serious security incidents."},category_secret_action:{message:"Remove the secret immediately and rotate it in your system. Describe the issue without any concrete credentials."},category_hr_data_risk:{message:"Salary data, social security numbers, and other HR information are particularly sensitive data under GDPR Art. 9."},category_hr_data_action:{message:"Replace concrete HR data with generic descriptions ('salary range', 'person concerned') without real values."},category_custom_keyword_risk:{message:"This term has been classified as confidential by your organisation's compliance policies."},category_custom_keyword_action:{message:"Remove or rephrase the flagged term in line with your internal communication policies."},category_unknown:{message:"Sensitive data"},category_unknown_risk:{message:"This content was flagged as potentially sensitive by the compliance policy."},category_unknown_action:{message:"Review the flagged content and remove or rephrase any sensitive information before sending."},overlay_title_blocked:{message:"Transmission blocked"},overlay_title_warning:{message:"Sensitive data detected"},overlay_risk_critical:{message:"Critical risk"},overlay_risk_high:{message:"High risk"},overlay_risk_medium:{message:"Medium risk"},overlay_risk_low:{message:"Low risk"},overlay_risk_signals_label:{message:"Risk signals"},overlay_risk_score_title:{message:"Composite risk score"},overlay_default_block_message:{message:"This message contains restricted data and cannot be sent under your organisation's compliance policies."},overlay_default_warn_message:{message:"Your message contains potentially sensitive information. Please review it carefully before continuing."},overlay_why_blocked:{message:"Why was this blocked?"},overlay_section_detected_data:{message:"Detected data"},overlay_recommendation_label:{message:"Recommendation"},overlay_triggered_policies:{message:"Triggered policies"},overlay_redact_section_label:{message:"Cleaned version"},overlay_redact_hint:{message:"Sensitive parts have been replaced with placeholders. You can still adjust the text before sending."},overlay_redact_textarea_aria:{message:"Cleaned text"},overlay_btn_anonymize:{message:"Anonymise text"},overlay_btn_send_redacted:{message:"Send cleaned"},overlay_btn_back:{message:"Back & edit"},overlay_btn_override_send:{message:"Override & send"},overlay_btn_send_anyway:{message:"Send anyway"},overlay_btn_leak_replay:{message:"View Leak Replay"},overlay_lr_title:{message:"Leak Replay"},overlay_lr_subtitle:{message:"What would have been transmitted"},overlay_lr_back:{message:"Back"},overlay_lr_blocked_status:{message:"Blocked before transmission"},overlay_lr_what_exposed:{message:"What would have been exposed"},overlay_lr_privacy_note:{message:"Raw values shown in memory only. Nothing is stored or sent."},overlay_block_only_notice:{message:"Policy enforced — override not permitted"}}).map(([n,e])=>[n,e.message]));function u(n,e){var o,r;const t=(o=globalThis.chrome)==null?void 0:o.i18n,a=(r=t==null?void 0:t.getMessage)==null?void 0:r.call(t,n,e);return a||(Ht[n]??n)}const zt={email:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',phone:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.15 12 19.79 19.79 0 0 1 1.08 3.18 2 2 0 0 1 3.07 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21 16l.92.92z"/></svg>',iban:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',swift_bic:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/><path d="M6 15h12"/></svg>',credit_card:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',address:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>',customer_id:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/><path d="M16 12h.01M12 12h.01M8 12h.01"/></svg>',employee_id:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',secret:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>',hr_data:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',custom_keyword:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'},jt='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',Gt={secret:"#ef4444",credit_card:"#f97316",iban:"#f97316",swift_bic:"#eab308",hr_data:"#a855f7",email:"#3b82f6",phone:"#3b82f6",address:"#6366f1",employee_id:"#14b8a6",customer_id:"#14b8a6",custom_keyword:"#6b7280"};let D=null;function x(n){const e=document.createElement("div");return e.textContent=n,e.innerHTML}function Ut(n,e){var r,s;$();const t=n.map(i=>`
      <div class="acc-lr-item" style="--cat-accent:${Gt[i.category]??"#6b7280"}">
        <div class="acc-lr-item-header">
          <span class="acc-lr-item-icon">${zt[i.category]??jt}</span>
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
        <span class="acc-lr-item-count">${n.length} ${n.length===1?"data type":"data types"} intercepted</span>
      </div>

      <div class="acc-lr-section-label">${x(u("overlay_lr_what_exposed"))}</div>

      <div class="acc-lr-items">
        ${t}
      </div>

      <div class="acc-lr-footer">
        <div class="acc-lr-privacy">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          ${x(u("overlay_lr_privacy_note"))}
        </div>
      </div>

    </div>`,document.body.appendChild(a),requestAnimationFrame(()=>{a.classList.add("is-visible")}),(r=document.getElementById("acc-lr-close"))==null||r.focus(),(s=document.getElementById("acc-lr-close"))==null||s.addEventListener("click",$),a.addEventListener("click",i=>{i.target===a&&$()});const o=i=>{i.key==="Escape"&&$()};D=o,document.addEventListener("keydown",o)}function $(){const n=document.getElementById("acc-lr-modal");n&&(n.classList.remove("is-visible"),n.addEventListener("transitionend",()=>n.remove(),{once:!0}),setTimeout(()=>n.remove(),300)),D&&(document.removeEventListener("keydown",D),D=null)}const te=new Set(["email","phone","iban","swift_bic","credit_card","address","customer_id","employee_id","secret","hr_data","custom_keyword"]);function ne(n){return te.has(n)?u(`category_${n}`):u("category_unknown")}function Kt(n){return te.has(n)?{risk:u(`category_${n}_risk`),action:u(`category_${n}_action`)}:{risk:u("category_unknown_risk"),action:u("category_unknown_action")}}const ae={email:`<svg class="acc-overlay-tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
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
  </svg>`},oe=`<svg class="acc-overlay-tag-icon" viewBox="0 0 24 24" fill="none"
  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="12" cy="12" r="10"/>
  <line x1="12" y1="8" x2="12" y2="12"/>
  <line x1="12" y1="16" x2="12.01" y2="16"/>
</svg>`,Wt=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  <line x1="12" y1="8" x2="12" y2="13"/>
  <circle cx="12" cy="16.5" r="0.6" fill="currentColor" stroke="none"/>
</svg>`,Ft=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  <line x1="9.5" y1="9.5" x2="14.5" y2="14.5"/>
  <line x1="14.5" y1="9.5" x2="9.5" y2="14.5"/>
</svg>`,Zt=`<svg class="acc-overlay-footer-icon" viewBox="0 0 24 24" fill="none"
  stroke="currentColor" stroke-width="2" stroke-linecap="round"
  stroke-linejoin="round" aria-hidden="true">
  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
</svg>`,Yt=`<svg class="acc-overlay-reasons-chevron" viewBox="0 0 24 24" fill="none"
  stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
  <polyline points="6 9 12 15 18 9"/>
</svg>`,Vt=`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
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
</svg>`;let O=null;const Jt={critical:"overlay_risk_critical",high:"overlay_risk_high",medium:"overlay_risk_medium",low:"overlay_risk_low"},se={category_criticality:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',volume:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',category_correlation:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',destination_risk:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'};function Xt(n){var ue,pe,he,ge,ye,fe,be,ve;C();const e=n.action==="block",t=e?"block":"warn",a=u(e?"overlay_title_blocked":"overlay_title_warning"),o=n.riskLevel?Jt[n.riskLevel]??"overlay_risk_critical":e?"overlay_risk_critical":"overlay_risk_high",r=u(o),s=n.riskScore!=null?`${r} · ${n.riskScore}/100`:r,i=n.userMessage??u(e?"overlay_default_block_message":"overlay_default_warn_message"),c=n.riskSignals&&n.riskSignals.length>0?`
    <div class="acc-overlay-risk-signals">
      <div class="acc-overlay-risk-signals-label">${h(u("overlay_risk_signals_label"))}</div>
      ${n.riskSignals.map(p=>`
          <div class="acc-overlay-risk-signal-row">
            <span class="acc-overlay-risk-signal-icon">${se[p.signal]??se.category_criticality}</span>
            <span class="acc-overlay-risk-signal-desc">${h(p.description)}</span>
            <span class="acc-overlay-risk-signal-pts">+${p.weight}</span>
          </div>`).join("")}
    </div>`:"";n.riskScore!=null&&`${h(u("overlay_risk_score_title"))}${n.riskScore}`;const l=n.categories.map(p=>{const b=ae[p]??oe,w=h(ne(p));return`<span class="acc-overlay-tag">${b}${w}</span>`}).join(""),d=n.categories.length?`
    <div class="acc-overlay-reasons">
      <button class="acc-overlay-reasons-toggle" aria-expanded="false" id="acc-reasons-toggle">
        ${h(u("overlay_why_blocked"))}
        ${Yt}
      </button>
      <div class="acc-overlay-reasons-body" id="acc-reasons-body">
        ${n.categories.map(p=>{const b=Kt(p),w=h(ne(p));return`
            <div class="acc-overlay-explanation">
              <div class="acc-overlay-explanation-header">
                ${ae[p]??oe}
                <span>${w}</span>
              </div>
              <p class="acc-overlay-explanation-risk">${h(b.risk)}</p>
              <div class="acc-overlay-explanation-action">
                <span class="acc-overlay-explanation-action-label">${h(u("overlay_recommendation_label"))}</span>
                ${h(b.action)}
              </div>
            </div>`}).join("")}
        ${c}
        ${n.reasons.length?`
          <div class="acc-overlay-policy-reasons">
            <span class="acc-overlay-policy-reasons-label">${h(u("overlay_triggered_policies"))}</span>
            <ul>${n.reasons.map(p=>`<li>${h(p)}</li>`).join("")}</ul>
          </div>`:""}
      </div>
    </div>`:"",m={safe:"✅",data_leakage:"💧",credential_theft:"🔑",scam_form:"🎣",suspicious_link:"🔗"},g=n.aiRisk&&n.aiRisk.label!=="safe"?`
    <div class="acc-overlay-ai-panel">
      <div class="acc-overlay-section-label">AI Analysis</div>
      <div class="acc-overlay-ai-row">
        <span class="acc-overlay-ai-icon">${m[n.aiRisk.label]??"⚠️"}</span>
        <span class="acc-overlay-ai-label">${h(n.aiRisk.label.replace(/_/g," "))}</span>
        <span class="acc-overlay-ai-score">${Math.round(n.aiRisk.score)}/100</span>
        <span class="acc-overlay-ai-confidence">(${Math.round(n.aiRisk.confidence*100)}% confidence)</span>
      </div>
      ${n.aiRisk.explanation.length>0?`<ul class="acc-overlay-ai-explanations">${n.aiRisk.explanation.map(p=>`<li>${h(p)}</li>`).join("")}</ul>`:""}
    </div>`:"",v=!!n.originalText&&!!((ue=n.matches)!=null&&ue.length),y=v?`
    <div class="acc-overlay-redact" id="acc-overlay-redact" style="display:none;">
      <div class="acc-overlay-section-label">${h(u("overlay_redact_section_label"))}</div>
      <p class="acc-overlay-redact-hint">
        ${h(u("overlay_redact_hint"))}
      </p>
      <textarea class="acc-overlay-redact-textarea" id="acc-overlay-redact-text" rows="5"
        aria-label="${h(u("overlay_redact_textarea_aria"))}"></textarea>
    </div>`:"",k=v?`
    <button class="acc-overlay-btn acc-overlay-btn--redact" id="acc-overlay-anonymize">
      ${Vt}
      ${h(u("overlay_btn_anonymize"))}
    </button>
    <button class="acc-overlay-btn acc-overlay-btn--send-redacted" id="acc-overlay-send-redacted"
      style="display:none;">
      ${h(u("overlay_btn_send_redacted"))}
    </button>`:"",f=n.leakPreview&&n.leakPreview.length>0?`<button class="acc-overlay-btn acc-overlay-btn--leak-replay" id="acc-overlay-leak-replay">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg>
        ${h(u("overlay_btn_leak_replay"))}
      </button>`:"",I=n.allowOverride!==!1,de=e?`
    ${k}
    <div class="acc-overlay-actions-row">
      <button class="acc-overlay-btn acc-overlay-btn--block" id="acc-overlay-back">
        ${h(u("overlay_btn_back"))}
      </button>
      ${I?`<button class="acc-overlay-btn acc-overlay-btn--override" id="acc-overlay-continue">
             ${h(u("overlay_btn_override_send"))}
           </button>`:`<div class="acc-overlay-block-only-notice">
             <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="9.5" y1="9.5" x2="14.5" y2="14.5"/><line x1="14.5" y1="9.5" x2="9.5" y2="14.5"/></svg>
             ${h(u("overlay_block_only_notice"))}
           </div>`}
    </div>`:`
    ${k}
    <div class="acc-overlay-actions-row">
      <button class="acc-overlay-btn acc-overlay-btn--secondary" id="acc-overlay-back">
        ${h(u("overlay_btn_back"))}
      </button>
      <button class="acc-overlay-btn acc-overlay-btn--warn" id="acc-overlay-continue">
        ${h(u("overlay_btn_send_anyway"))}
      </button>
    </div>`,_=document.createElement("div");_.id="acc-overlay",_.className="acc-overlay-backdrop",_.setAttribute("role","dialog"),_.setAttribute("aria-modal","true"),_.setAttribute("aria-labelledby","acc-overlay-title"),n.theme==="light"&&_.setAttribute("data-theme","light"),_.innerHTML=`
    <div class="acc-overlay-card acc-overlay-card--${t}">

      <div class="acc-overlay-bar"></div>

      <div class="acc-overlay-hero">
        <div class="acc-overlay-icon-wrap">
          <div class="acc-overlay-icon-glow"></div>
          <div class="acc-overlay-icon">${e?Ft:Wt}</div>
        </div>
        <div class="acc-overlay-risk">
          <span class="acc-overlay-risk-dot"></span>
          ${h(s)}
        </div>
        <h2 class="acc-overlay-title" id="acc-overlay-title">${h(a)}</h2>
        <p class="acc-overlay-message">${h(i)}</p>
      </div>

      <div class="acc-overlay-body">
        ${scoreSectionHtml}
        ${l?`
          <div class="acc-overlay-section-label">${h(u("overlay_section_detected_data"))}</div>
          <div class="acc-overlay-categories">${l}</div>
        `:""}
        ${d}
        ${g}
        ${y}
      </div>

      <div class="acc-overlay-actions">
        ${f}
        ${de}
      </div>

      <div class="acc-overlay-footer">
        ${Zt}
        ScamShield
      </div>

    </div>`,document.body.appendChild(_),(pe=document.getElementById("acc-overlay-back"))==null||pe.focus(),(he=document.getElementById("acc-reasons-toggle"))==null||he.addEventListener("click",()=>{const p=document.getElementById("acc-reasons-toggle"),b=document.getElementById("acc-reasons-body"),w=p.getAttribute("aria-expanded")==="true";p.setAttribute("aria-expanded",String(!w)),b.classList.toggle("is-open",!w)}),(ge=document.getElementById("acc-overlay-back"))==null||ge.addEventListener("click",()=>{var p;C(),(p=n.onGoBack)==null||p.call(n)}),(ye=document.getElementById("acc-overlay-continue"))==null||ye.addEventListener("click",()=>{var p;C(),(p=n.onContinue)==null||p.call(n)}),v&&((fe=document.getElementById("acc-overlay-anonymize"))==null||fe.addEventListener("click",()=>{const p=Fe(n.originalText,n.matches),b=document.getElementById("acc-overlay-redact-text");b.value=p,document.getElementById("acc-overlay-redact").style.display="block",document.getElementById("acc-overlay-anonymize").style.display="none",document.getElementById("acc-overlay-send-redacted").style.display="flex",b.focus()}),(be=document.getElementById("acc-overlay-send-redacted"))==null||be.addEventListener("click",()=>{var w;const b=document.getElementById("acc-overlay-redact-text").value;C(),(w=n.onSendRedacted)==null||w.call(n,b)})),_.addEventListener("click",p=>{var b;p.target===_&&(C(),(b=n.onGoBack)==null||b.call(n))}),(ve=document.getElementById("acc-overlay-leak-replay"))==null||ve.addEventListener("click",()=>{var p;(p=n.leakPreview)!=null&&p.length&&Ut(n.leakPreview,n.theme)});const me=p=>{var b;p.key==="Escape"&&(C(),(b=n.onGoBack)==null||b.call(n))};O=me,document.addEventListener("keydown",me)}function C(){var n;(n=document.getElementById("acc-overlay"))==null||n.remove(),O&&(document.removeEventListener("keydown",O),O=null)}function h(n){const e=document.createElement("div");return e.textContent=n,e.innerHTML}const re="0.3.0",Qt=3e3,ie={policies:[],customPatterns:[],settings:{storeRedactedPreview:!1,enabledTools:["chatgpt","claude","gemini","perplexity","gmail","outlook"]}};let S=null,E=null,j="dark",ce=!1;const en=Date.now();let q=!1;function tn(){var a;const n=document.title??"",e=(((a=document.body)==null?void 0:a.innerText)??"").slice(0,500),t=Array.from(document.querySelectorAll("label")).map(o=>o.innerText.trim().toLowerCase()).filter(o=>o.length>0&&o.length<100);return{pageTitle:n,pageTextSnippet:e,formLabels:t}}async function le(){const n=window.location.href,e=Nt(n);if(!e)return;E=e,j=(await chrome.storage.local.get("theme")).theme==="light"?"light":"dark",S=await nn(),sn(e.id,window.location.hostname);const a={toolId:e.id,domain:window.location.hostname,onBeforeSend:o=>an(o,e.id),onPaste:()=>{q=!0}};e.installHooks(a),ce=!0}async function nn(){const n=new Promise(t=>{chrome.runtime.sendMessage({type:"GET_CONFIG"},a=>{t((a==null?void 0:a.config)??ie)})}),e=new Promise(t=>{setTimeout(()=>t(ie),Qt)});return Promise.race([n,e])}async function an(n,e){if(!ce||!E)return{allowed:!0};const t=je(n,(S==null?void 0:S.customPatterns)??[],[]);if(t.matches.length===0)return q=!1,{allowed:!0};const{pageTitle:a,pageTextSnippet:o,formLabels:r}=tn(),s=Date.now()-en<3e3,i={destinationUrl:window.location.href,pageTitle:a,pageTextSnippet:o,formLabels:r,detectedCategories:t.categories,matchCount:t.matches.length,userAction:"prompt_send",behaviorSignals:{pastedSensitiveData:q,fastSubmit:s}},c=P(i);q=!1;const l=Qe(t,e),d=Ze(t,(S==null?void 0:S.policies)??[],e),m=on(d.finalAction,l.recommendation),g=rt(t.matches),v=new Set(["secret","credit_card","iban"]),y=!(l.level==="critical"&&t.categories.some(k=>v.has(k)));return m==="allow"?{allowed:!0}:new Promise(k=>{Xt({action:m,categories:t.categories,reasons:d.reasons,userMessage:d.userMessage,originalText:n,matches:t.matches,theme:j,riskScore:l.score,riskLevel:l.level,riskSignals:l.signals,leakPreview:g,allowOverride:y,aiRisk:c,onContinue:()=>{U(e,"allow_after_warning",t.categories,t.severityScore,d.matchedPolicyIds,l),G(e,t.categories,t.matches.length,n.length,l,d,"allow_after_warning"),k({allowed:!0,action:"warn",result:d})},onGoBack:()=>{const f=m==="block"?"block":"warn";U(e,f,t.categories,t.severityScore,d.matchedPolicyIds,l),G(e,t.categories,t.matches.length,n.length,l,d,f),k({allowed:!1,action:m,result:d})},onSendRedacted:f=>{E==null||E.setInputText(f),U(e,"allow_after_warning",t.categories,t.severityScore,d.matchedPolicyIds,l),G(e,t.categories,t.matches.length,n.length,l,d,"allow_after_warning"),k({allowed:!0,action:m,result:d})}})})}function on(n,e){return n==="block"||e==="block"?"block":n==="warn"||e==="warn"?"warn":"allow"}function sn(n,e){chrome.runtime.sendMessage({type:"USAGE_EVENT",payload:{toolId:n,domain:e,timestamp:new Date().toISOString(),clientVersion:re,browser:navigator.userAgent}})}function G(n,e,t,a,o,r,s){const i=nt({toolId:n,domain:window.location.hostname,categories:e,matchCount:t,originalTextLength:a,riskResult:o,policyResult:r,actionTaken:s});chrome.runtime.sendMessage({type:"REPLAY_RECORD",payload:i})}function U(n,e,t,a,o,r){chrome.runtime.sendMessage({type:"INCIDENT",payload:{toolId:n,domain:window.location.hostname,actionTaken:e,categories:t,severityScore:a,matchedPolicyIds:o,riskScore:r==null?void 0:r.score,riskLevel:r==null?void 0:r.level,timestamp:new Date().toISOString(),clientVersion:re,browser:navigator.userAgent}})}chrome.runtime.onMessage.addListener((n,e,t)=>{if(n.type==="INSERT_PROMPT")return E?(E.setInputText(n.payload.content),t({success:!0})):t({success:!1,reason:"No active adapter"}),!0}),chrome.storage.onChanged.addListener((n,e)=>{e==="local"&&n.theme&&(j=n.theme.newValue==="light"?"light":"dark")}),document.readyState==="loading"?document.addEventListener("DOMContentLoaded",le):le()})();
