const $=s=>document.querySelector(s), article=$('article'), mask=$('#mask')
const paths=[
'M3 10L12 2L21 10V21H15V15H9V21H3Z',
'M2 5H22V9A3 3 0 0 0 22 15V19H2V15A3 3 0 0 0 2 9ZM14 8V10M14 14V16',
'M5 21a3 3 0 1 0 0-6a3 3 0 1 0 0 6M19 21a3 3 0 1 0 0-6a3 3 0 1 0 0 6M5 13V9H12V13H5L3 15M7 17H14L17 11L15 4H12M16 6H19',
'M12 2A10 10 0 1 0 12.01 2ZM7 17L10 10L17 7L14 14Z',
'M12 3a4.5 4.5 0 1 0 .01 0M3 22C3 12 21 12 21 22',
'M12 22S4 15 4 9A8 8 0 0 1 20 9Q20 15 12 22ZM12 6A3 3 0 1 0 12.01 6',
'M3 13V11A9 9 0 0 1 21 11V16Q21 22 13 22M3 11H7V18H5Q3 18 3 16ZM21 11H17V18H21',
'M10 2A8 8 0 1 0 10.01 2M16 16L22 22',
'M15 4L7 12L15 20',
'M3 7H12M17 7H21M3 17H7M12 17H21M14 4a3 3 0 1 0 .01 0M10 14a3 3 0 1 0 .01 0',
'M4 12L10 18L21 6',
'M3 4H21V17H10L5 21V17H3Z',
'M3 3H6L9 16H20L22 7H7M11 20h.1M19 20h.1',
'M5 3H19V21L16 19L12 21L8 19L5 21ZM9 8H15M9 13H15'
]
paths.push('M4 3H9L11 8L8 11Q10 15 14 16L17 13L22 15V20Q21 23 15 21Q3 17 3 5Z','M9 9H21V21H9ZM5 15H3V3H15V5','M3 3H9V9H3ZM15 3H21V9H15ZM3 15H9V21H3ZM15 15H17V17H15ZM20 20H21V21H20Z','M3 21L4 16A9.5 9.5 0 1 1 8 20ZM9 8Q8 14 16 15')
const icon=i=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path fill-rule="evenodd" d="${paths[i]}"/></svg>`
const btn=(label,a,c='')=>`<button class="${c}" onclick="${a}">${label}</button>`
const cell=v=>String(v).startsWith('<')?v:'<span>'+v+'</span>'
const row=(a,b)=>`<div class="row">${cell(a)}${cell(b)}</div>`, box=v=>`<div class="box">${v}</div>`
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const tabs=['首页','团购','外卖','本地服务','我的']
const cats=['二手车买卖','二手易货','招工找工','华人租房','酒店预订','接送机','翻译陪同','装修对接','全部服务']
const zones=['全部区域','海滨区','中心区','城南区']
const items=[
['丰田兰德酷路泽','2022年 · 3万公里','$32,000',0,1,'海岸车行','白色越野车，自动挡，保养记录齐全。看车时间请与车行确认。'],
['海景两居室出租','两室一厅 · 家具齐全','$500/月',3,1,'滨海置业','临海公寓，独立厨房，拎包入住。月租 500 美元，押一付一。'],
['招聘中文翻译','全职 · 包食宿','$1,500/月',2,2,'远洋贸易','协助日常商务沟通与文件翻译，有中英口译经验者优先。'],
['微单相机换镜头','九成新 · 同城交换','仅交换',1,3,'南城数码','含电池与原装充电器，希望交换同卡口广角镜头，支持当面检查。'],
['海湾假日酒店','含双早 · 近海滩','$68/晚',4,1,'海湾假日酒店','双人房，提供早餐与接机咨询，请提前联系确认空房。'],
['机场接送服务','七座商务车 · 提前预约','$25/次',5,2,'安心出行','机场往返市区，行李较多请提前说明。'],
['商务翻译陪同','中文 · 英语 · 索马里语','面议',6,2,'远洋翻译','商务会议、日常陪同、文件翻译，按实际服务时长报价。'],
['室内装修对接','住宅商铺 · 免费量房','面议',7,3,'南城装饰','提供房屋翻新、店面设计及施工服务。'],
['招牌牛肉面','慢炖牛腩 · 手工拉面',8,-1,-1,'海岸小馆','牛腩、手工面、青菜与香菜，现点现做。',-1],
['鲜虾炒饭','精选鲜虾 · 粒粒分明',9,-1,-1,'海岸小馆','鲜虾、鸡蛋、青豆与香米。',4],
['香煎锅贴','鲜肉馅 · 8只',6,-1,-1,'海岸小馆','现煎锅贴，配香醋。',3],
['芒果冰茶','鲜切芒果 · 500ml',4,-1,-1,'海岸小馆','鲜芒果和茉莉绿茶。',2],
['干炒牛河','大火快炒 · 锅气十足',10,-1,-1,'海岸小馆','牛肉、河粉、豆芽与韭黄。',5],
['脆皮烧鸭饭','招牌烧味 · 配时蔬',12,-1,-1,'海岸小馆','脆皮烧鸭、时令蔬菜与香米饭。',6],
['招牌烤鸡双人餐','双人享用 · 到店核销',22,-2,-1,'海岸小馆','香烤全鸡一只、拍黄瓜一份、米饭两份、芒果冰茶两杯。',0,32],
['家常小聚四人餐','四人享用 · 到店核销',46,-2,-1,'南洋食府','招牌鸡、麻婆豆腐、炒时蔬、红烧牛肉、米饭四份。',1,62],
['鸳鸯火锅双人餐','双人享用 · 到店核销',29,-2,-1,'小巷火锅','鸳鸯锅底、精选牛肉、鲜虾、时蔬和面条。',7,39],
['夏日果茶双杯','两杯任选 · 到店核销',6,-2,-1,'海岸小馆','两杯鲜果茶，糖度及冰量到店自选。',2,8]
]
const ids=items.map((_,i)=>i), services=ids.slice(0,8), foods=ids.slice(8,14), deals=ids.slice(14)
function pic(x,y,w,h,src='home',ratio=w/h){
 const W=src=='food'?1254:852,H=src=='food'?1254:1846
 if(w/h>ratio){x+=(w-h*ratio)/2;w=h*ratio}else{y+=(h-w/ratio)/2;h=w/ratio}
 return `<span class="pic" style="aspect-ratio:${ratio}"><i style="background-image:url(assets/${src}.png);width:${100*W/w}%;height:${100*H/h}%;left:${-100*x/w}%;top:${-100*y/h}%"></i></span>`
}
const food=(n,r=1)=>pic(n%3*418+4,[4,405,800][Math.floor(n/3)],410,[394,386,446][Math.floor(n/3)],'food',r)
function photo(i,r=1.64){
 if(i<4)return pic(21,[905,1118,1328,1526][i],322,173,'local',r)
 if(i==4)return pic(466,270,370,324,'home',r)
 if(i<8)return tile(i)
 if(i==8)return pic(20,1353,396,251,'home',r)
 return food(items[i][7],r)
}
function tile(i){
 if(i==7)return pic(426,586,198,102,'local',1.74)
 let n=i==8?7:i
 return pic([12,223,435,647][n%4],n<4?623:810,192,113,'home',1.69)
}
function size(v){let [w,h]=v.split(',');document.documentElement.style.setProperty('--w',w);document.documentElement.style.setProperty('--h',h)}
$('#status').innerHTML='9:41<svg viewBox="0 0 78 16"><path d="M0 15V11H4V15ZM6 15V8H10V15ZM12 15V5H16V15ZM18 15V2H22V15ZM27 5Q37 -4 47 5L45 7Q37 0 29 7ZM31 9Q37 3 43 9L41 11Q37 7 33 11ZM34 12Q37 9 40 12L37 15Z"/><rect x="52" y="2" width="23" height="12" rx="3" fill="none" stroke="#222"/><rect x="54" y="4" width="19" height="8" rx="1"/><path d="M76 6h2v4h-2z"/></svg>'
let page='home',tab=0,stack=[],id=0,cat=-1,zone=0,sorting=0,filter=0,q='',slide=0,cart={},orders=[],pay=0,kind=0,addr=0,timer
function toast(t){clearTimeout(timer);$('#toast').textContent=t;timer=setTimeout(()=>$('#toast').textContent='',1900)}
function closeSheet(){mask.hidden=true}
function sheet(title,v){$('#sheet').innerHTML=row('<h2>'+title+'</h2>',btn('×','closeSheet()'))+v;mask.hidden=false;$('#sheet').scrollTop=0}
mask.onclick=e=>{if(e.target==mask)closeSheet()}
function options(names,fn,sel=-1,ic=-1){return names.map((n,i)=>btn((ic>=0?icon(fn=='channel'?[14,15,16,17,6][i]:fn=='personal'?[1,12,5,6][i]:ic):'')+'<span>'+n+'</span>'+(sel==i?icon(10):'›'),fn+'('+i+')','option'+(i==sel?' active':''))).join('')}
function reset(){cat=-1;zone=sorting=filter=0;q=''}
function root(i){kind=0;stack=[];tab=i;page=['home','deals','food','local','mine'][i];reset();render()}
function openPage(p,n=id){stack.push({page,id,q,scroll:article.scrollTop});page=p;id=n;render()}
function back(){if(!mask.hidden)return closeSheet();let last=stack.pop();if(!last)return root(0);({page,id,q}=last);render(last.scroll)}
document.onkeydown=e=>{if(e.key=='Escape')back()}
function grid(home=false,all=false){
 return '<div class="grid">'+(all?[0,1,2,3,4,5,6,7]:home?[0,1,2,3,4,5,6,8]:[0,1,2,3,5,6,7,8]).map(i=>btn(tile(i)+cats[i],'choose('+i+')',i===cat?'active':'')).join('')+'</div>'
}
function choose(i){
 if(i==8)return sheet('全部服务',grid(false,true)+btn('查看所有本地服务','root(3)','green wide'))
 if(tab==3&&cat==i)return root(3)
 reset();cat=i;stack=[];page='local';tab=3;render()
}
function searchForm(){return `<form class="search" onsubmit="search(event)">${icon(7)}<input aria-label="搜索" placeholder="${tab==3?'搜索车辆、房源、工作和服务':'搜索美食、商家、本地服务'}" value="${esc(q)}"><button class="green">搜索</button></form>`}
function search(e){e.preventDefault();let t=$('input').value.trim();if(tab==3){reset();q=t;render();showList()}else{if(page!='results')openPage('results');q=t;render()}}
function match(i){let x=items[i];return [x[0],x[1],x[5],x[6],cats[x[3]]||(i>=14?'团购':'外卖')].join('').toLowerCase().includes(q.toLowerCase())}
function price(i){let p=items[i][2];return `<b class="price ${isNaN(parseInt(String(p).replace('$','')))?'teal':''}">${typeof p=='number'?'$'+p:p}</b>`}
function cards(arr){return '<div class="cards">'+arr.map(i=>btn(photo(i,1.54)+row('<b>'+items[i][0].replace('出租','')+'</b>',price(i)),"openPage('detail',"+i+")",'card')).join('')+'</div>'}
function banner(){
 const banners=[pic(15,270,824,330),'<h2>双人烤鸡餐<br>$22</h2>'+food(0,1.23),'<h2>海景两居室<br>$500/月</h2>'+photo(1,1.23)]
 return '<div class="banner">'+btn(banners[slide],['root(3)',"openPage('detail',14)","openPage('detail',1)"][slide],slide?'promo':'')+'<div class="dots">'+banners.map((_,i)=>btn('<i></i>','slide='+i+';render()',slide==i?'on':'')).join('')+'</div></div>'
}
function home(){return searchForm()+banner()+grid(true)+'<div class="pair">'+btn(pic(11,1011,409,235),'root(1)')+btn(pic(427,1012,414,236),'root(2)')+'</div><div class="bar"><h2>精选推荐</h2>'+btn('更多 〉',"openPage('results')")+'</div>'+cards([8,1,0,2,3,9])}
function serviceLine(i){
 let x=items[i],a="openPage('detail',"+i+")"
 return '<div class="line">'+btn(photo(i,1.8),a,'thumb')+'<div class="info">'+btn('<h3>'+x[0]+'</h3><div class="sub">'+x[1]+'</div>',a)+row(price(i),btn('联系商家','contact('+i+')','outline'))+'</div></div>'
}
function showList(){article.scrollTop=$('.filter').offsetTop-article.offsetTop}
function setFilter(n){filter=n;render();showList()}
function setZone(n){zone=n;render();showList()}
function local(){
 let arr=services.filter(i=>match(i)&&(cat<0||items[i][3]==cat)&&(!zone||items[i][4]==zone)&&(!filter||filter==(items[i][2].startsWith('$')?1:2)))
 if(sorting)arr.reverse()
 let extra=[cats[cat],q&&esc(q),zone&&zones[zone],filter&&['','标价商品','面议或交换'][filter]].filter(Boolean).join(' · ')
 return searchForm()+'<div class="local">'+pic(0,259,852,132,'local')+'<h1>本地服务</h1></div>'+grid()+'<div class="filter">'+['推荐','最新上架'].map((n,i)=>btn(n,'sorting='+i+';render(article.scrollTop)',sorting==i?'active':'')).join('')+btn('区域 ﹀',"sheet('选择区域',options(zones,'setZone',zone))",zone?'active':'')+btn('筛选 '+icon(9),"sheet('价格类型',options(['全部','标价商品','面议或交换'],'setFilter',filter))",filter?'active':'')+'</div>'+(extra?box(row(extra,btn('清除','root(3)','teal'))):'')+(arr.map(serviceLine).join('')||empty('暂无匹配服务','root(3)'))
}
function empty(title,a){return '<div class="empty">'+title+'<br><br>'+btn('查看全部',a,'pill')+'</div>'}
function contact(i){contactId=i;sheet(items[i][5],options(['拨打电话','复制微信号','微信二维码','WhatsApp 联系','平台客服'],'channel',-1,11)+'<p class="sub">演示商家 · 不会发起真实联系</p>')}
function channel(i){
 if(i==4)return help()
 if(i==1){if(!navigator.clipboard)return toast('演示微信号 DEMO_SERVICE_01');navigator.clipboard.writeText('DEMO_SERVICE_01').then(()=>toast('已复制演示微信号'),()=>toast('演示微信号 DEMO_SERVICE_01'));return}
 const qr='<div style="width:38cqw;margin:4cqw auto;display:grid;grid-template-columns:repeat(19,1fr)">'+Array.from({length:361},(_,j)=>{let x=j%19,y=Math.floor(j/19),k=x>11&&y>11?8:Math.max(Math.abs(Math.min(x,18-x)-3),Math.abs(Math.min(y,18-y)-3));return '<i style="aspect-ratio:1;background:'+((k<5?k==3||k<2:Math.sin(j*43)>0)?'#173c35':'white')+'"></i>'}).join('')+'</div>'
 sheet(['拨打电话','','微信二维码','WhatsApp 联系'][i],'<div class="center">'+(i==2?qr:'<h2>+252 ••• •• 018</h2>')+'<p class="sub">'+(i==2?'示例图案，无法扫码':'原型预览，不会连接真实号码')+'</p></div>'+btn('返回联系方式','contact('+contactId+')','green wide'))
}
let contactId=0
function help(){sheet('平台客服','<p class="sub">常见问题 · 模拟客服</p>'+options(['如何联系商家？','如何支付订单？','如何查看我的订单？'],'faq'))}
function faq(i){sheet('平台客服',box(['在本地服务中选择商品，点击「联系商家」查看可用渠道。','外卖结算可选择微信支付或线下美元支付。当前为模拟体验。','打开「我的」查看订单和到店券。'][i])+btn('其他问题','help()','green wide'))}
const step=i=>'<div class="step">'+(cart[i]?btn('−','delta('+i+',-1)')+'<b>'+cart[i]+'</b>':'')+btn('+','delta('+i+',1)')+'</div>'
const basket=()=>foods.filter(i=>cart[i]), total=()=>basket().reduce((t,i)=>t+cart[i]*items[i][2],0)
function delta(i,n){cart[i]=(cart[i]||0)+n;let opened=!mask.hidden;render(article.scrollTop);if(opened&&total())bag()}
function bag(){if(!total())return toast('购物车还是空的');sheet('购物车',basket().map(i=>'<div class="option"><span>'+items[i][0]+'　$'+items[i][2]*cart[i]+'</span>'+step(i)+'</div>').join('')+btn('去结算 · $'+total(),'checkout(-1)','wide green')+btn('清空购物车','cart={};render(article.scrollTop)','wide pill'))}
function shopLine(i){
 let x=items[i],a="openPage('detail',"+i+")"
 return '<div class="line">'+btn(photo(i,1.42),a,'thumb')+'<div class="info">'+btn('<h3>'+x[0]+'</h3><div class="sub">'+x[1]+'</div>',a)+row(price(i)+(i>=14?' <del>$'+x[8]+'</del>':''),i>=14?btn('抢购',a,'orange'):step(i))+'</div></div>'
}
function hero(n,title){return '<div class="hero">'+food(n,3.45)+'<h1>'+title+'</h1></div>'}
function chips(names){return '<div class="chips">'+names.map((n,i)=>btn(n,'kind='+i+';render()','pill '+(i==kind?'active':''))).join('')+'</div>'}
function shop(group){
 let arr=group?deals:foods
 if(kind==1)arr=arr.filter(i=>group?i==14||i==16:[8,9,12,13].includes(i))
 if(kind==2)arr=arr.filter(i=>group?i==15:i==10)
 if(kind==3)arr=arr.filter(i=>i==(group?17:11))
 return hero(group?1:5,group?'美食团购':'海岸小馆 · 外卖')+'<div class="bar"><h3>'+(group?'到店享优惠':'商家配送 · 配送费 $2')+'</h3>'+btn(group?'我的团购券 ›':'查看购物车 ›',group?"openPage('coupons')":'bag()','teal')+'</div>'+chips(group?['全部套餐','双人餐','多人餐','饮品']:['全部','主食','小吃','饮品'])+arr.map(shopLine).join('')
}
function detail(){
 let x=items[id],svc=id<8,group=id>=14
 return photo(id,1.45)+box(row(price(id),'<small>'+(svc?cats[x[3]]:group?'到店核销':'商家配送')+'</small>')+'<h1>'+x[0]+'</h1><p>'+x[1]+'</p>')+box('<h3>'+icon(5)+' '+x[5]+'</h3><small>索马里南部 · '+(zones[x[4]]||'海滨区')+'</small>')+box('<h3>'+(svc?'服务详情':group?'套餐内容':'菜品介绍')+'</h3>'+x[6]+'<p class="sub">'+(svc?'请与商家确认详情，线下交易请注意安全。':group?'购买后 30 天内到店出示团购券，未使用可退。':'商家配送 · 预计 30–45 分钟送达')+'</p>')
}
function checkout(i){memo='';pay=0;openPage('checkout',i)}
function payment(i){pay=i;render(article.scrollTop)}
function address(i){addr=i;render(article.scrollTop)}
const addresses=['海滨区 · 海湾公寓 201','中心区 · 阳光大厦 302']
const sum=()=>id<0?total()+2:items[id][2]
function confirmPage(){
 let group=id>=14
 return box(group?'<h2>到店消费</h2>'+items[id][5]+' · 海滨区':btn('配送至　'+addresses[addr]+' 〉',"sheet('选择演示地址',options(addresses,'address',addr))",'teal')+'<p>商家配送 · 预计 30–45 分钟送达</p>')+box((group?[id]:basket()).map(i=>row(items[i][0]+' × '+(group?1:cart[i]),'$'+items[i][2]*(group?1:cart[i]))).join('')+(group?'':row('配送费','$2'))+row('<b>合计</b>','<b class="price">$'+sum()+'</b>'))+box('<h3>付款方式</h3>'+options(group?['微信支付']:['微信支付','线下支付（美元）'],'payment',pay))+box('<textarea aria-label="订单备注" placeholder="备注（选填）" oninput="memo=this.value">'+esc(memo)+'</textarea><p class="sub">仅供预览，不会支付或提交真实订单。</p>')
}
let memo=''
function submit(){
 orders.unshift({lines:(id<0?basket():[id]).map(i=>[i,id<0?cart[i]:1]),name:id<0?'海岸小馆 · 外卖':items[id][0],amount:sum(),dest:id<0?addresses[addr]:items[id][5],status:id<0?(pay?'待线下收款':'商家待接单'):'待到店消费',coupon:id>=14,memo,pay})
 if(id<0)cart={}
 memo='';root(4);openPage('order',0);toast('模拟下单成功')
}
function mine(){return box('<div class="row"><h1>'+icon(4)+'　生活圈体验用户</h1><small>预览账号</small></div><p>索马里南部</p>')+box(row('<h2>我的订单</h2>',btn('全部订单 ›',"openPage('orders')",'teal'))+options(['我的团购券','购物车　'+basket().reduce((a,i)=>a+cart[i],0)+' 件','收货地址','平台客服'],'personal',-1,13))+orderList(false,true)+'<p class="sub center">演示数据仅在本次预览中保留</p>'}
function personal(i){if(!i)openPage('coupons');if(i==1)bag();if(i==2)sheet('选择演示地址',options(addresses,'address',addr));if(i==3)help()}
function orderList(coupon,short=false){
 let html=orders.map((o,i)=>coupon&&!o.coupon?'':box(btn(row('<b>'+o.name+'</b>','<span class="teal">'+o.status+' ›</span>')+'<p>$'+o.amount+' · '+o.dest+'</p>',"openPage('order',"+i+")",'order'))).join('')
 return html||(short?'':empty(coupon?'还没有团购券':'还没有订单',coupon?'root(1)':'root(2)'))
}
function order(){
 let o=orders[id]
 return box('<div class="center">'+icon(10)+'<h2>'+o.status+'</h2><small>模拟订单 · 无真实交易</small></div>')+box('<h3>'+o.name+'</h3>'+o.dest)+box(o.lines.map(([i,count])=>row(items[i][0]+' × '+count,'$'+items[i][2]*count)).join('')+(o.coupon?'':row('配送费','$2'))+'<hr>'+row(o.pay?'线下美元支付':'微信支付（模拟）','$'+o.amount)+(o.memo?'<p>备注：'+esc(o.memo)+'</p>':''))+(o.coupon?box('<div class="center">到店出示 · 演示券码<h1>DEMO 000'+(orders.length-id)+'</h1>仅作展示，无法核销</div>'):'')+btn('返回首页','root(0)','green wide')
}
function bottom(){
 if(page=='detail'&&id<8)return btn('联系商家','contact('+id+')','green wide')
 if(page=='detail'&&id>=14)return '<div class="action">'+price(id)+btn('立即购买','checkout('+id+')','orange')+'</div>'
 if(page=='food'||page=='detail'||(page=='results'&&total()))return '<div class="action">'+btn(icon(12)+'　$'+total(),'bag()')+(page=='detail'?step(id):'<small>另收配送费 $2</small>')+'<button class="green" '+(total()?'':'disabled')+' onclick="checkout(-1)">去结算</button></div>'
 if(page=='checkout')return '<div class="action"><b class="price">$'+sum()+'</b>'+btn(pay?'模拟提交订单':'模拟支付','submit()','green')+'</div>'
 return ''
}
function render(scroll=0){
 clearTimeout(timer);$('#toast').textContent=''
 closeSheet()
 const sub=stack.length,titles={detail:id<8?'服务详情':id>=14?'套餐详情':'菜品详情',checkout:'确认订单',results:'搜索发现',orders:'全部订单',coupons:'我的团购券',order:'订单详情'}
 $('header').innerHTML=(sub?btn(icon(8)+' '+titles[page],'back()'):btn(icon(5)+' 索马里南部 ﹀',"sheet('当前服务范围',box('索马里南部 · 演示区域')+btn('查看本地服务','root(3)','wide green'))"))+btn(icon(6)+' 客服','help()','help')+'<span class="cap">•••<i></i>◉</span>'
 article.innerHTML=({home,local,mine,detail,checkout:confirmPage,deals:()=>shop(true),food:()=>shop(false),results:()=>searchForm()+ids.filter(match).map(i=>i<8?serviceLine(i):shopLine(i)).join('')+(ids.some(match)?'':empty('没有匹配的结果',"q='';render()")),orders:()=>orderList(false),coupons:()=>orderList(true),order})[page]()
 $('footer').innerHTML=bottom()+(!sub?'<nav>'+tabs.map((n,i)=>btn(icon(i)+n,'root('+i+')',tab==i?'active':'')).join('')+'</nav>':'')
 article.scrollTop=scroll
}
let start=0
article.addEventListener('touchstart',e=>{start=e.target.closest('.banner')?e.touches[0].clientX:0},{passive:true})
article.addEventListener('touchend',e=>{if(start&&Math.abs(start-e.changedTouches[0].clientX)>40){slide=(slide+(start>e.changedTouches[0].clientX?1:2))%3;render()}start=0})
render()

// Expose callbacks used by inline event attributes.
Object.assign(window,{size,choose,search,setFilter,setZone,contact,channel,faq,delta,checkout,payment,address,submit,personal})
