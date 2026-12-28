const $ = id => document.getElementById(id);
const events = [
  [
    ["06:30","自驾出发","提前取车、加油；早餐可打包，车上休息。"],
    ["09:15","抵达崇礼 / 太舞","车程仅供参考，预留冬季路况与休息时间。"],
    ["10:00","取雪具，开始滑雪","先熟悉初级道，确认雪票和装备尺码。"],
    ["12:30","午餐与休息","补充水分，下午按体力安排滑行。"],
    ["16:30","结束滑雪，办理入住","具体收场时间以雪场公告为准。"],
    ["18:30","晚餐 / 温泉","可选择石锅菜或蒸饺；温泉视预约情况安排。"]
  ],
  [
    ["08:00","早餐与退房","寄存行李，确认停车与雪具安排。"],
    ["09:00","第二天滑雪","热身后选择适合自己的雪道。"],
    ["12:00","午餐","休息后再继续滑雪。"],
    ["15:30","结束滑雪","归还雪具，整理行李。"],
    ["17:30","晚餐","可选牛骨头等当地餐食。"],
    ["19:00","自驾返程","预计约 21:15 后抵达，视路况调整。"]
  ]
];
events.forEach((list, index) => {
  $(index ? "day2" : "day1").innerHTML = list.map(([time,title,desc]) =>
    '<div class="event"><time>'+time+'</time><div><strong>'+title+'</strong><p>'+desc+'</p></div></div>'
  ).join("");
});
const hotels = [
  ["太舞小镇太舞酒店",899,"太舞镇内 · 方便滑雪与逛小镇"],
  ["太舞小镇鹰巢酒店",638,"太舞镇内 · 榻榻米双床房"],
  ["崇礼翠云山智选假日酒店",749,"翠云山 · 前往太舞需驾车"],
  ["全季酒店（崇礼裕兴路店）",853,"崇礼城区 · 核对停车条件"],
  ["张家口汤印温泉假日酒店",1218,"富龙雪场店 · 原报价含温泉"]
];
let people = 4, selected = 2;
const hotelPrices = hotels.map(h => h[1]);
const hotelPhotos = [
  ["assets/taiwu-hotel.jpg","https://hotels.ctrip.com/hotels/6981625.html"],
  ["assets/eagle-hotel.jpg","https://hotels.ctrip.com/hotels/15227993.html"],
  ["assets/cuiyun-room.webp","https://hk.trip.com/hotels/zhangjiakou-hotel-detail-81150362/holiday-inn-express-chongli-by-ihg/photo.html"],
  ["assets/ji-hotel.jpg","https://ca.trip.com/hotels/zhangjiakou-hotel-detail-85457942/ji-hotel/"],
  ["assets/tangyin-hotel.jpg","https://tw.trip.com/hotels/zhangjiakou-hotel-detail-1547422/zhangjiakou-tangyin-hot-spring-holiday-hotel/"]
];
const money = n => "¥" + Math.round(n).toLocaleString("zh-CN");
function renderHotels(){
  $("hotels").innerHTML = hotels.map(([name,price,desc],i) =>
    '<article class="hotel-card"><button class="hotel-photo" data-photo="'+hotelPhotos[i][0]+'" data-source="'+hotelPhotos[i][1]+'" data-title="'+name+'"><img src="'+hotelPhotos[i][0]+'" alt="'+name+'参考照片" loading="lazy"></button><button class="hotel '+(i===selected?'selected':'')+'" aria-pressed="'+(i===selected)+'" data-index="'+i+'"><span class="chosen">'+(i===selected?'● 当前选择':'○ 选择住宿')+'</span><strong>'+name+'</strong><span class="price">'+(hotelPrices[i]===null?'待询价':money(hotelPrices[i])+' <small>/ 间晚</small>')+'</span><small>'+desc+'</small></button></article>'
  ).join("");
  $("hotels").querySelectorAll(".hotel").forEach(b => b.addEventListener("click", () => {
    selected = Number(b.dataset.index);
    $("custom-price").value = hotelPrices[selected] ?? "";
    renderHotels(); calculate();
  }));
}
const number = id => Math.max(0,Math.min(Number($(id).max)||100000,Number($(id).value)||0));
function calculate(){
  $("people").textContent = people;
  $("minus").disabled = people <= 1; $("plus").disabled = people >= 8;
  const rooms = Math.ceil(people / Number($("occupancy").value));
  const price = hotelPrices[selected];
  if(price === null){
    $("amount").textContent = "待填写房价"; $("status").textContent = "请填写所选酒店的每间每晚价格";
    $("bar").innerHTML = ""; $("breakdown").innerHTML = ""; $("total").textContent = ""; return;
  }
  const items = [
    ["雪票",number("ticket"),"#245e80"],["雪具",number("gear"),"#69a0bd"],
    ["住宿",price*rooms/people,"#f47b43"],["交通",(number("car")+number("insurance")+number("fuel")+number("toll"))/people,"#a2b9c6"],
    ["餐饮",number("food"),"#79a690"],["温泉",$("hotspring").checked ? 158 : 0,"#8e82ac"]
  ];
  const sum = items.reduce((s,x)=>s+x[1],0);
  $("amount").textContent = money(sum);
  $("status").textContent = sum>2000 ? "超出目标 "+money(sum-2000)+" / 人" : "低于目标 "+money(2000-sum)+" / 人";
  $("status").classList.toggle("over",sum>2000);
  $("bar").innerHTML = items.filter(x=>x[1]>0).map(x=>'<span style="width:'+(x[1]/sum*100)+'%;background:'+x[2]+'"></span>').join("");
  $("breakdown").innerHTML = items.map(x=>'<span><span><i style="background:'+x[2]+'"></i>'+x[0]+'</span>'+money(x[1])+'</span>').join("");
  $("total").textContent = "全组约 "+money(sum*people)+" · "+rooms+" 间房 · 1 辆车";
}
$("minus").onclick=()=>{people=Math.max(1,people-1);calculate()};
$("plus").onclick=()=>{people=Math.min(8,people+1);calculate()};
["occupancy","food","gear","ticket","car","insurance","fuel","toll","hotspring"].forEach(id=>$(id).addEventListener("input",calculate));
$("custom-price").addEventListener("input",()=>{
  hotelPrices[selected] = $("custom-price").value === "" ? null : number("custom-price");
  renderHotels(); calculate();
});
const packing = [
  ["coat","保暖羽绒服"],["layers","保暖内衣与换洗衣物"],["wash","洗漱用品"],
  ["swim","泳衣与拖鞋（泡温泉用）"],["gloves","保暖手套"],["id","身份证与驾照"],
  ["charge","充电器与充电宝"],["care","防晒霜与润唇膏"],["water","水杯与能量零食"]
];
const bookings = [
  ["12 月 28 日","确定交通与住宿",[["car","确定订车"],["hotel","确定订酒店"]]],
  ["12 月 29 日","确认装备与雪票",[["rental","确定租赁内容"],["ticket","预订雪票"]]]
];
let prepared = {};
try {
  const saved = localStorage.getItem("chongli-preparation");
  if(saved) prepared = JSON.parse(saved) || {};
  else {
    const old = JSON.parse(localStorage.getItem("chongli-packing") || "[]");
    const oldKeys = ["coat","layers","wash","swim",null,null,"id","charge","care","water"];
    if(Array.isArray(old)) old.forEach(i=>{if(oldKeys[i]) prepared["pack-"+oldKeys[i]]=true});
  }
} catch { prepared={}; }
function renderChecks(){
  const row = (key,name)=>'<label class="'+(prepared[key]?'done':'')+'"><input type="checkbox" data-key="'+key+'" '+(prepared[key]?'checked':'')+'>'+name+'</label>';
  $("checks").innerHTML=packing.map(([key,name])=>row("pack-"+key,name)).join("");
  $("bookings").innerHTML=bookings.map(([date,title,items])=>
    '<div class="booking-day"><div class="booking-date">'+date+'</div><strong>'+title+'</strong><div class="booking-checks">'+items.map(([key,name])=>row("book-"+key,name)).join("")+'</div></div>'
  ).join("");
  const keys = [...packing.map(([key])=>"pack-"+key),...bookings.flatMap(([, ,items])=>items.map(([key])=>"book-"+key))];
  $("progress").textContent=keys.filter(key=>prepared[key]).length+" / "+keys.length+" 已完成";
  document.querySelectorAll(".prep-grid input").forEach(el=>el.onchange=()=>{
    prepared[el.dataset.key]=el.checked;
    saveChecks(); renderChecks();
  });
}
function saveChecks(){try{localStorage.setItem("chongli-preparation",JSON.stringify(prepared))}catch{}}
$("reset").onclick=()=>{prepared={};saveChecks();renderChecks()};
$("custom-price").value=hotelPrices[selected];
renderHotels(); calculate(); renderChecks();
const restaurants = [
  ["石味先·石锅菜","石锅鸡蛋","assets/stone-eggs.jpg","https://www.yuejiaxmz.com/news/view/661765","菜品参考图"],
  ["晓麦穗大馅蒸饺","虾仁蒸饺","assets/xiaomaisui.jpeg","https://www.d-arts.cn/article/article_info/key/MTIwNzM0ODUwOTWEqYVosXa4cw.html","店内空间"],
  ["永氏倒回皮牛骨头","牛骨头","assets/beef-bones.jpg","https://jingyan.baidu.com/article/4d58d541dae49adcd5e9c05a.html","菜品参考图"]
];
$("restaurants").innerHTML = restaurants.map(([name,dish,src,source,caption]) =>
  '<article class="restaurant panel"><button class="restaurant-photo" data-photo="'+src+'" data-source="'+source+'" data-title="'+name+' · '+caption+'"><img src="'+src+'" alt="'+name+' '+caption+'" loading="lazy"></button><div class="restaurant-info"><h3>'+name+'</h3><p>推荐尝试 · '+dish+'</p><small>'+caption+'</small></div></article>'
).join("");
const viewer = $("photo-viewer");
document.addEventListener("click",event=>{
  const button = event.target.closest("[data-photo]");
  if(!button) return;
  $("photo-title").textContent=button.dataset.title;
  $("viewer-image").src=button.dataset.photo;
  $("viewer-image").alt=button.dataset.title;
  $("photo-source").href=button.dataset.source;
  $("viewer-scroll").classList.remove("zoomed");
  $("zoom-photo").textContent="放大";
  viewer.showModal();
});
$("zoom-photo").onclick=()=>{
  const zoomed=$("viewer-scroll").classList.toggle("zoomed");
  $("zoom-photo").textContent=zoomed?"适应窗口":"放大";
};
$("close-photo").onclick=()=>viewer.close();
viewer.addEventListener("click",event=>{if(event.target===viewer)viewer.close()});
