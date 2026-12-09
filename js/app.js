(()=>{"use strict";
const factions=[{id:"loyalists",name:"Лоялисты",color:"#c5a15d"},{id:"last_legion",name:"Последний Легион",color:"#a64e4e"},{id:"revolutionary_army",name:"Революционная армия",color:"#d17b45"},{id:"neutrals",name:"Нейтралы",color:"#87928a"},{id:"iron_fangs",name:"Железные клыки",color:"#9b8b68"},{id:"blood_hounds",name:"Кровавые Псы",color:"#a9443e"},{id:"ash_ravens",name:"Пепельные Вороны",color:"#777b83"},{id:"khorne",name:"Кхорниты",color:"#a83232"},{id:"nurgle",name:"Нургулиты",color:"#71864b"},{id:"slaanesh",name:"Слаанешиты",color:"#b56b9b"},{id:"tzeentch",name:"Тзинчисты",color:"#477db5"},{id:"genestealers",name:"Генокрады",color:"#6f9b83"}];
let cityZoom={x:0,y:0,w:900,h:570},blueprintZoom={x:0,y:0,w:1000,h:700};
function enableWheelZoom(svg,state,baseW,baseH){
 if(svg.dataset.wheelZoom==="1")return;
 svg.dataset.wheelZoom="1";
 svg.addEventListener("wheel",e=>{
  e.preventDefault();
  const r=svg.getBoundingClientRect(),z=state,oldW=z.w,oldH=z.h;
  const factor=e.deltaY<0?.85:1.18,newW=Math.max(baseW*.25,Math.min(baseW*3.5,oldW*factor)),newH=newW*baseH/baseW;
  const px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
  const ax=z.x+px*oldW,ay=z.y+py*oldH;
  z.x=ax-px*newW;z.y=ay-py*newH;z.w=newW;z.h=newH;
  svg.setAttribute("viewBox",z.x+" "+z.y+" "+z.w+" "+z.h);
 },{passive:false});
 svg.addEventListener("pointerdown",e=>{
  if(e.button!==0||e.target.closest(".sector-group,.blueprint-object"))return;
  state.pan={pointerId:e.pointerId,x:e.clientX,y:e.clientY,startX:state.x,startY:state.y};
  svg.setPointerCapture(e.pointerId);e.preventDefault();
 });
 svg.addEventListener("pointermove",e=>{
  const p=state.pan;if(!p||p.pointerId!==e.pointerId)return;
  const r=svg.getBoundingClientRect();
  state.x=p.startX-(e.clientX-p.x)*state.w/r.width;
  state.y=p.startY-(e.clientY-p.y)*state.h/r.height;
  svg.setAttribute("viewBox",state.x+" "+state.y+" "+state.w+" "+state.h);
 });
 const stopPan=e=>{if(state.pan&&state.pan.pointerId===e.pointerId)state.pan=null;};
 svg.addEventListener("pointerup",stopPan);svg.addEventListener("pointercancel",stopPan);
}
const tiers=[
{name:"Губернаторский шпиль",kind:"01 // ВЕРШИНА ВЛАСТИ",desc:"Единственный верховный ярус улья: резиденция губернатора, тронный зал и сердце управления.",count:1,groups:["Верховная резиденция"],names:["Дворец губернатора"]},
{name:"Высшие дворянские шпили",kind:"02 // ВЫСШАЯ АРИСТОКРАТИЯ",desc:"Закрытые владения древних домов, личные гарнизоны и дворцовые сады.",count:4,groups:["Дом Август","Дом Вальд","Дом Мортис","Дом Солар"],names:["Резиденция","Семейный храм","Личный бастион","Сады и галереи"]},
{name:"Нижние дворянские ярусы",kind:"03 // МЛАДШАЯ АРИСТОКРАТИЯ",desc:"Поместья младших ветвей домов, чиновничьи дворцы и привилегированные анклавы.",count:8,groups:["Квартал старых домов","Квартал новых домов","Чиновничий анклав","Дворцовая стража"],names:["Особняк","Гостевой дворец","Казначейство","Часовня","Архив рода","Плац гарнизона","Зимний сад","Вокс-павильон"]},
{name:"Верхние кварталы богатых горожан",kind:"04 // СОСТОЯТЕЛЬНЫЕ ГРАЖДАНЕ",desc:"Особняки торговых династий, банки, элитные рынки и частные клиники.",count:12,groups:["Золотая миля","Квартал торговых домов","Банковский округ","Элитные террасы"],names:["Особняк купца","Банк улья","Торговая галерея","Частная клиника","Ресторанный двор","Гостиница","Вокс-станция","Клуб патрициев","Склад ценностей","Усадьба","Аукционный зал","Частный док"]},
{name:"Средние кварталы богатых горожан",kind:"05 // ГОРОДСКАЯ ЭЛИТА",desc:"Многоквартирные башни, мастерские, рынки и кварталы зажиточных специалистов.",count:18,groups:["Северные террасы","Южные террасы","Ремесленный квартал","Рынки и склады","Транспортный узел","Квартал медиков"],names:["Жилой блок","Мастерская механикума","Аптека","Рынок","Пекарня","Школа писцов","Вокс-узел","Станция маглев","Склад","Кафе","Медпункт","Библиотека","Храмовый двор","Кузница","Гостевой дом","Прачечная","Площадь","Казарма дозора"]},
{name:"Рабочие жилые ярусы",kind:"06 // РАБОЧИЙ УЛЕЙ",desc:"Плотные жилые массивы, коммунальные фабрики и бесконечные людские потоки.",count:26,groups:["Рабочий сектор А","Рабочий сектор Б","Рабочий сектор В","Рабочий сектор Г","Коммунальные блоки","Железнодорожный район"],names:["Рабочий блок","Общежитие","Столовая","Школа-цех","Малая фабрика","Ремонтная станция","Пункт Arbites","Рынок пайков","Насосная","Вокс-мачта","Прачечный комплекс","Площадь смены","Крематорий","Склад","Тоннель","Медпункт","Жилой двор","Мастерская","Трамвайное депо","Пекарня","Казарма","Топливный склад","Водоочистка","Храм Императора","Лифт-ярус","Пункт переработки"]},
{name:"Промышленные ярусы",kind:"07 // ИНДУСТРИАЛЬНЫЙ ПОЯС",desc:"Литейные, сборочные линии, реакторы и военные производственные комплексы.",count:38,groups:["Литейный пояс","Химический пояс","Машинные цеха","Энергетический район","Военные мануфакторумы","Грузовые доки","Утилизационный сектор"],names:["Литейная","Химзавод","Сборочный цех","Реактор","Турбинный зал","Кузница","Шахта","Грузовой док","Склад боеприпасов","Завод деталей","Котельная","Трубопроводный узел","Мусоросжигатель","Ремонтный ангар","Крановый двор","Станция погрузки","Технический архив","Механикум","Лаборатория","Казарма охраны","Топливный резервуар","Водоём","Рудный конвейер","Цех брони","Склад металла","Транспортная развязка","Пункт контроля","Электростанция","Вентиляционный узел","Станция очистки","Мастерская сервиторов","Промышленный храм","Узел связи","Станция охлаждения","Цех упаковки","Зона карантина","Док ремонта","Сортировочная"]},
{name:"Нижние технические ярусы",kind:"08 // ТЕХНОГЛУБИНА",desc:"Изношенная инфраструктура, старые шахты, токсичные резервуары и заброшенные цеха.",count:52,groups:["Старые шахты","Токсичные резервуары","Заброшенные цеха","Нижние доки","Технические тоннели","Реакторные колодцы","Сектора карантина","Сточные магистрали","Старые казармы"],names:["Шахтный ствол","Токсичный резервуар","Заброшенный цех","Нижний док","Сервисный тоннель","Реакторный колодец","Карантинный блок","Сточный коллектор","Старая казарма","Насосная станция","Склад отходов","Рудный двор","Вентиляционная шахта","Сломанный лифт","Подстанция","Мусорный пресс","Затопленный цех","Рельсовый узел","Колодец охлаждения","Склад химикатов","Техническая галерея","Станция фильтрации","Старый храм","Пункт охраны","Узел кабелей","Сборочный конвейер","Ремонтный док","Плавильный чан","Сепаратор","Склад топлива","Шламовый бассейн","Канализационный узел","Пункт переработки","Зона обвала","Старый генератор","Резервная магистраль","Сервиторная","Лаборатория отходов","Грузовая шахта","Тоннель эвакуации","Сектор мутаций","Склад руды","Котельная","Узел водоснабжения","Станция связи","Технический бункер","Площадка утилизации","Лифт-колодец","Склад деталей","Пункт дезактивации","Старый мост","Зона отчуждения"]},
{name:"Трущобы и теневые рынки",kind:"09 // БЕЗЗАКОНИЕ",desc:"Переполненные трущобы, банды, подпольные рынки и территории, куда редко спускаются патрули.",count:68,groups:["Гниющие трущобы","Чёрный рынок","Территория банд","Затопленные кварталы","Логова мутантов","Подпольные храмы","Брошенные станции","Кварталы контрабандистов","Свалочные поля","Тоннели беглых"],names:["Лачужный квартал","Чёрный рынок","Логово банды","Подпольный бар","Контрабандный склад","Затопленный двор","Гнездо мутантов","Брошенная станция","Тоннель беглых","Свалка","Тайная часовня","Клетка работорговцев","Пункт сбора дани","Подпольная арена","Нелегальная клиника","Склад краденого","Старый коллектор","Логово сектантов","Рынок имплантов","Укрытие беглецов","Трущобный двор","Сломанный лифт","Станция контрабанды","Канализационный мост","Пункт дозора","Нора сквоттеров","Тайный док","Склад пайков","Мастерская оружейника","Заброшенная часовня","Площадка казней","Рынок рабов","Подпольная кузница","Грязевой карьер","Сточная ферма","Логово охотников","Старый бункер","Тоннель контрабанды","Квартал изгнанников","Гнездо падальщиков","Склад химии","Ночной базар","Подпольный госпиталь","Укрытие банды","Зона пожара","Ржавый мост","Разбитый конвейер","Сборочный сквот","Старый лифт","Склад мутагенов","Тайный архив","Колодец","Тоннель забвения","Двор скитальцев","Пункт обмена","Свалочный храм","Сектор беглых","Нора ксеноса","Подпольный рынок","Трущобная площадь","Старый реактор","Кладбище машин","Зона обвала","Гнездо крыс","Тоннельный узел","Склад трофеев","Тайная база"]},
{name:"Подулье",kind:"10 // БЕЗДНА УЛЬЯ",desc:"Самые глубокие и забытые уровни: древние руины, логова хаоситов, банды и аномальные зоны.",count:88,groups:["Катакомбы","Древние руины","Логова хаоситов","Бездна банд","Затопленные глубины","Гнёзда ксеноса","Забытые машинные залы","Разломы","Чёрные тоннели","Мёртвые станции","Глубинные свалки"],names:["Катакомбы","Древние руины","Логово хаоситов","Крепость банды","Затопленный тоннель","Гнездо ксеноса","Машинный склеп","Аномальный разлом","Чёрный тоннель","Мёртвая станция","Глубинная свалка","Алтарь ереси","Склеп сервиторов","Потерянный док","Подземное озеро","Зона мутаций","Колодец без дна","Забытая шахта","Разрушенный бункер","Гнездо падальщиков","Костяной двор","Храм запретного культа","Старая магистраль","Руины до-имперской эпохи","Чёрный архив","Глубинный рынок","Логово охотников","Сектор тишины","Провал","Грибная чаща","Тоннель костей","Склеп машин","Заброшенный реактор","Зона варп-эхо","Гнездо демонов","Пещера контрабандистов","Двор изгнанников","Станция-призрак","Тронный зал культа","Склад реликвий","Кладбище поездов","Затопленная шахта","Подземная кузница","Пункт сбора культа","Лабиринт тоннелей","Разлом-17","Тихая бездна","Чёрная цистерна","Гнездо сквигов","Логово мутантов","Старый генератор","Крипта","Камера стазиса","Зона заражения","Улей в улье","Потерянный храм","Свалка бронетехники","Тоннель без света","Глубинная казарма","Культовый двор","Ниша архива","Подземный коллектор","Забытый лифт","Гнездо крыс","Руины бастиона","Трещина","Зона эха","Склад костей","Мёртвый квартал","Логово предателей","Часовня пепла","Тоннель изгнанных","Зал цепей","Колодец ржавчины","Глубинный док","Камера пыток","Пещера слепых","Сектор без имени","Старый узел связи","Затерянный двор","Гнездо теней","Могильник машин","Последняя станция","Нижняя бездна","Сердце Подулья"]}];
const counts=[1,4,8,12,18,26,24,24,24,24],groupCounts=[1,2,4,4,6,6,8,9,10,11];
const makeLevel=(d,i)=>{const groups=Array.from({length:groupCounts[i]},(_,g)=>d.groups[g%d.groups.length]);const territories=Array.from({length:counts[i]},(_,n)=>{const groupIndex=Math.min(groups.length-1,Math.floor(n*groups.length/counts[i]));const raw=d.names[n%d.names.length];return{id:"l"+(i+1)+"-s"+(n+1),name:(n>=d.names.length?raw+" "+(Math.floor(n/d.names.length)+1):raw),sublevel:groups[groupIndex],type:i<3?"Административный комплекс":i<6?"Жилой блок":i<8?"Промышленность":"Подземный комплекс",status:"neutral",owner:"neutrals",notes:""};});return{id:"level-"+(i+1),name:d.name,desc:d.desc,kind:d.kind,groups,territories};};
const initial={factions,levels:tiers.map(makeLevel)};
let state;try{state=JSON.parse(localStorage.getItem("hivewar-campaign-v2"))||JSON.parse(JSON.stringify(initial));if(state.levels?.length!==10)state=JSON.parse(JSON.stringify(initial));}catch{state=JSON.parse(JSON.stringify(initial));}
state.levels.slice(6).forEach(l=>{l.territories=l.territories.slice(0,24);});
state.factions=JSON.parse(JSON.stringify(factions));
state.levels.forEach((l,li)=>{
 l.territories.forEach((t,ti)=>{
  const prior=t.owner;
  if(prior==="bandits"){
   const gangs=["iron_fangs","blood_hounds","ash_ravens"];
   t.owner=gangs[(li*37+ti*13)%3];
  }else if(prior==="rebels"){
   t.owner=((li*31+ti)%2===0)?"last_legion":"revolutionary_army";
  }else if(prior==="chaosites"){
   const gods=["khorne","nurgle","slaanesh","tzeentch"];
   t.owner=gods[(li*17+ti)%4];
  }else if(!factions.some(f=>f.id===prior)){
   t.owner=li<5?"loyalists":li===9?(ti%2?"genestealers":"khorne"):"neutrals";
  }
 });
});
function seedPositions(l){
 const placed=[];
 const rand=k=>{const z=Math.sin((k+1)*127.1+l.id.length*31.7)*43758.5453;return z-Math.floor(z);};
 l.territories.forEach((t,i)=>{
  if(l.cityLayoutVersion<4||!Number.isFinite(t.x)||!Number.isFinite(t.y)){
   t.w=Math.round(104+rand(i+151)*34);t.h=Math.round(84+rand(i+211)*32);
   let x=20+rand(i+17)*760,y=20+rand(i+71)*450,tries=0;
   while(tries++<90&&placed.some(p=>Math.hypot(p.x-x,p.y-y)<112)){
    x=18+rand(i+17+tries*13)*770;y=18+rand(i+71+tries*19)*455;
   }
   t.x=Math.round(Math.max(8,Math.min(890-t.w,x)));
   t.y=Math.round(Math.max(8,Math.min(560-t.h,y)));
   t.shapeSeed=Math.floor(rand(i+313)*100000);
   placed.push({x:t.x+t.w/2,y:t.y+t.h/2});
  }else placed.push({x:t.x+(t.w||120)/2,y:t.y+(t.h||100)/2});
 });
 l.cityLayoutVersion=4;
}
state.levels.forEach(seedPositions);
function seedSectorMaps(){
 const plans=[
 [
 ["Дворец губернатора","building",["Тронный зал","Зал аудиенций","Личные покои","Галерея регалий"]],
 ["Императорская базилика","temple",["Главный неф","Реликварий","Капелла святых","Соборная крипта"]],
 ["Дворцовая гвардия","defense",["Зал караула","Оружейная палата","Кабинет капитана","Пост внутренней стражи"]],
 ["Сады шпиля","hab",["Террасы","Фонтаны","Оранжерея","Павильон отдыха"]],
 ["Государственная канцелярия","building",["Приёмная губернатора","Зал советников","Государственный архив","Кабинет печатей"]],
 ["Астропатическая башня","building",["Зал хора","Камера навигации","Узел дальней связи","Защищённая крипта"]]
 ],
 [
 ["Родовой дворец","building",["Большой зал","Галерея предков","Покои патриарха","Крыло наследников"]],
 ["Частная капелла","temple",["Алтарь дома","Ризница","Молельня","Склеп рода"]],
 ["Бастион гвардии","defense",["Казарма","Оружейная","Комната офицеров","КПП усадьбы"]],
 ["Зимний сад","hab",["Оранжерея","Фонтанный двор","Павильон","Служебная галерея"]],
 ["Родовой архив","building",["Генеалогический зал","Хранилище печатей","Кабинет сенешаля","Комната завещаний"]],
 ["Дворец вассалов","building",["Гостевые покои","Зал приёмов","Крыло прислуги","Столовая дома"]]
 ],
 [
 ["Особняк младшей ветви","building",["Приёмная семьи","Семейные покои","Комнаты наследников","Кабинет управляющего"]],
 ["Родовая часовня","temple",["Алтарь","Исповедальня","Ризница","Семейная крипта"]],
 ["Чиновничий караул","defense",["Пост","Казарма","Арсенал","Комната дежурного"]],
 ["Палата префекта","building",["Кабинет префекта","Зал заседаний","Архив дел","Приёмная просителей"]],
 ["Закрытый жилой двор","hab",["Апартаменты","Общая галерея","Внутренний сад","Комнаты слуг"]],
 ["Казначейский блок","building",["Кассовый зал","Хранилище","Счётная палата","Архив налогов"]]
 ],
 [
 ["Особняк патриция","hab",["Парадные комнаты","Слуги","Внутренний двор","Личные апартаменты"]],
 ["Частный банк","building",["Операционный зал","Хранилище вкладов","Архив счетов","Кабинет управляющего"]],
 ["Элитная клиника","building",["Приёмная","Палаты пациентов","Хирургический театр","Апотекарий"]],
 ["Приходской храм","temple",["Главный неф","Исповедальня","Ризница","Приют прихода"]],
 ["Гильдейская палата","building",["Зал собраний","Кабинеты мастеров","Архив договоров","Комната аудита"]],
 ["Крытая галерея","hab",["Пассаж","Зал отдыха","Служебные комнаты","Погрузочная рампа"]]
 ],
 [
 ["Доходная башня","hab",["Квартиры жильцов","Общая кухня","Прачечная","Чердак-кладовая"]],
 ["Ремесленная мануфактура","manufactory",["Мастерские","Склад сырья","Контора мастера","Участок ремонта"]],
 ["Общественная лечебница","building",["Регистратура","Общие палаты","Апотекарий","Перевязочная"]],
 ["Рабочий храм","temple",["Неф","Часовня","Ночлежный зал","Исповедальня"]],
 ["Школа ремесла","building",["Учебный класс","Мастерская учеников","Архив чертежей","Кабинет наставника"]],
 ["Общая столовая","hab",["Раздаточная","Обеденный зал","Кухонный блок","Моечная"]]
 ],
 [
 ["Переполненный рабочий блок","hab",["Ярусные нары","Общая кухня","Санитарная яма","Клетушки семей"]],
 ["Цех тяжёлой смены","manufactory",["Грохочущий конвейер","Инструментальная","Склад пайков","Комната смены"]],
 ["Пункт пайкового довольствия","building",["Очередной загон","Окно выдачи","Учётная будка","Запасной амбар"]],
 ["Закопчённая часовня","temple",["Потемневший алтарь","Исповедальня","Ночлежный неф","Келья служителя"]],
 ["Участок надзора","defense",["Кабинет надзирателя","Камеры задержанных","Комната допросов","Пост досмотра"]],
 ["Общежитие смены","hab",["Сбитые нары","Умывальня","Котельная","Сушильный отсек"]]
 ],
 [
 ["Литейный комплекс","manufactory",["Плавильный зал","Формовочный цех","Шлаковый канал","Крановая галерея"]],
 ["Изношенная электростанция","generator",["Турбинный зал","Реакторный отсек","Пульт управления","Кабельный коллектор"]],
 ["Химический завод","manufactory",["Реакторный блок","Ёмкости реагентов","Фильтрационная","Отсек токсичных отходов"]],
 ["Военный складской бастион","defense",["Арсенал","Погрузочная","Караул","Бронированное хранилище"]],
 ["Мануфакторум сборки","manufactory",["Сборочная линия","Контроль брака","Склад деталей","Ремонтный пост"]],
 ["Промышленный отстойник","water",["Осадочный бассейн","Насосная","Фильтры","Канал сброса"]]
 ],
 [
 ["Разрушенный цех","manufactory",["Обвалившийся пролёт","Ржавый конвейер","Склад лома","Заваленный проход"]],
 ["Сгоревший генераторный узел","generator",["Сломанная турбина","Ручной пульт","Кабельная шахта","Коптильная камера"]],
 ["Токсичный отстойник","water",["Ядовитая жижа","Фильтровальная будка","Сточный канал","Зона химического ожога"]],
 ["Лачужный техблок","hab",["Клетушки из жести","Общая жаровня","Грязный водосбор","Протекающая крыша"]],
 ["Свалочный сортировщик","building",["Гора металлолома","Пресс отходов","Гнездо падальщиков","Яма опасного мусора"]],
 ["Пост ржавой стражи","defense",["Баррикада","Караульная нора","Трофейная оружейная","Клетка пленников"]]
 ],
 [
 ["Трущобный лабиринт","hab",["Клетушки из жести","Общий очаг","Гнилой двор","Норы под настилом"]],
 ["Чёрный рынок контрабанды","market",["Тайные прилавки","Склад краденого","Комната менял","Тоннель контрабандистов"]],
 ["Логово банды","defense",["Зал главаря","Караульная нора","Пыточная","Тайник оружия"]],
 ["Нелегальная клиника","building",["Грязная операционная","Клетки пациентов","Склад стимуляторов","Яма заражённых отходов"]],
 ["Осквернённая часовня","temple",["Алтарь ереси","Кельи культистов","Яма жертв","Подземная крипта"]],
 ["Канализационная ферма","water",["Сточные грядки","Отстойная яма","Насосная","Гнездо паразитов"]]
 ],
 [
 ["Глубинный чёрный рынок","market",["Торговля запретными реликвиями","Клетки пленников","Тайный склад","Лаз контрабандистов"]],
 ["Крепость глубинной банды","defense",["Зал воеводы","Костяной караул","Пыточные камеры","Арсенал трофеев"]],
 ["Логово культа Хаоса","temple",["Алтарь мутаций","Кровавый неф","Крипта пророка","Камера призыва"]],
 ["Гнездо генокрадов","hab",["Маточный улей","Инкубационные норы","Зал кормления","Тоннель засады"]],
 ["Могильник машин","manufactory",["Склеп сервиторов","Разобранные автоматы","Ржавый пресс","Яма машинного лома"]],
 ["Чёрная цистерна","water",["Заражённый водоём","Труба сброса","Тоннель утечки","Гнездо водяных тварей"]]
 ]
 ];
 const adjectives=[
 ["Имперский","Парадный","Губернаторский","Золотой","Высокий","Священный"],
 ["Родовой","Гербовый","Наследный","Мраморный","Закрытый","Почётный"],
 ["Чиновничий","Префекторский","Казначейский","Усадебный","Столичный","Охраняемый"],
 ["Патрицианский","Гильдейский","Частный","Благоустроенный","Доходный","Привилегированный"],
 ["Жилой","Ремесленный","Общественный","Приходской","Рабочий","Квартальный"],
 ["Переполненный","Закопчённый","Надзорный","Пайковый","Сменный","Изношенный"],
 ["Промышленный","Литейный","Химический","Энергетический","Военный","Технический"],
 ["Разрушенный","Ржавый","Затопленный","Обвалившийся","Брошенный","Токсичный"],
 ["Нищий","Подпольный","Бандитский","Гнилой","Заражённый","Беспризорный"],
 ["Глубинный","Мутантский","Еретический","Ксеносский","Костяной","Забытый"]
 ];
 state.levels.forEach((l,li)=>l.territories.forEach((t,ti)=>{
  const layout=plans[li]||plans[9],seed=(li+1)*100003+(ti+1)*7919;
  const rnd=k=>{const z=Math.sin(seed+k*17.17)*43758.5453;return z-Math.floor(z);};
  const order=layout.map((_,i)=>i).sort((a,b)=>rnd(a+301)-rnd(b+301));
  const placed=[];
  t.mapObjects=[];
  order.forEach((idx,n)=>{
   const [base,type,inner]=layout[idx],w=Math.round((112+rnd(idx+40)*78)*(li>=7?.82:li>=5?.9:1)),h=Math.round((58+rnd(idx+80)*72)*(li>=7?.82:li>=5?.9:1));
   let x=100+rnd(idx+120)*800,y=90+rnd(idx+160)*520,tries=0;
   while(tries++<60&&placed.some(p=>Math.hypot(p.x-x,p.y-y)<Math.min(145,(p.w+w)*.52))){x=65+rnd(idx+120+tries*7)*870;y=55+rnd(idx+160+tries*11)*590;}
   placed.push({x,y,w,h});
   const adj=adjectives[li][(ti+idx)%adjectives[li].length];
   const sectorTag=(t.name||("Сектор "+(ti+1))).replace(/^Сектор\s*/i,"");
   const uniqueName=adj+" "+base;
   t.mapObjects.push({id:"tier"+li+"-"+ti+"-"+idx,type,name:uniqueName,x:Math.round(x),y:Math.round(y),w,h,size:Math.round(11+rnd(idx+220)*15),rotation:Math.round((rnd(idx+260)-.5)*24),shapeSeed:Math.floor(rnd(idx+300)*100000),autoGenerated:true,innerSectors:inner.map((v,n)=>({id:"inner-tier"+li+"-"+ti+"-"+idx+"-"+n,name:v}))});
  });
  t.cityBlueprintVersion=6;
 }));
}

seedSectorMaps();
if(state.levels.some(l=>l.territories.some(t=>t.cityBlueprintVersion===6)))localStorage.setItem('hivewar-campaign-v2',JSON.stringify(state));

let active=state.levels[0].id,selected=null,drag=null,lastSectorClick=null;const $=id=>document.getElementById(id),lvl=()=>state.levels.find(l=>l.id===active),sector=()=>lvl().territories.find(t=>t.id===selected),faction=id=>state.factions.find(f=>f.id===id),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function save(){localStorage.setItem("hivewar-campaign-v2",JSON.stringify(state));}
function log(s){const p=document.createElement("p");p.className="log-entry";p.innerHTML="<time>"+new Date().toLocaleString("ru-RU")+"</time>"+esc(s);$("activityLog").prepend(p);while($("activityLog").children.length>15)$("activityLog").lastChild.remove();}
function stats(){const all=state.levels.flatMap(l=>l.territories);$("totalCount").textContent=all.length;$("heldCount").textContent=all.filter(t=>t.status==="held").length;$("contestedCount").textContent=all.filter(t=>t.status==="contested").length;const rank=state.factions.map(f=>({name:f.name,n:all.filter(t=>t.owner===f.id&&t.status==="held").length})).sort((a,b)=>b.n-a.n);$("dominantFaction").textContent=rank[0]?.n?rank[0].name:"НИЧЬЯ";}
function nav(){$("levelNav").innerHTML=state.levels.map((l,i)=>'<button class="level-btn '+(l.id===active?"active":"")+'" data-level="'+esc(l.id)+'"><span class="level-number">'+String(i+1).padStart(2,"0")+'</span><span>'+esc(l.name)+'<small>'+l.groups.length+' ПОДУРОВНЕЙ · '+l.territories.length+' СЕКТОРОВ</small></span></button>').join("");$("levelNav").querySelectorAll("[data-level]").forEach(b=>b.onclick=()=>{active=b.dataset.level;selected=null;render();});}
function factionsUI(){$("factionLegend").innerHTML=state.factions.map(f=>'<div class="faction-item"><i class="faction-color" style="background:'+esc(f.color)+'"></i>'+esc(f.name)+'</div>').join("");$("territoryOwner").innerHTML=state.factions.map(f=>'<option value="'+esc(f.id)+'">'+esc(f.name)+'</option>').join("");}
function sectorPoints(w,h,t){
 const seed=(t.shapeSeed||0)+String(t.id).split("").reduce((a,c)=>a+c.charCodeAt(0),0);
 const jitter=(k,scale)=>{const v=Math.sin((seed+k*17.31)*12.9898)*43758.5453;return (v-Math.floor(v))*scale-scale/2;};
 return [[.08,.02],[.48,.0],[.91,.07],[1,.36],[.94,.83],[.67,1],[.22,.94],[.0,.58]].map((p,i)=>(p[0]*w+jitter(i,Math.min(15,w*.1))).toFixed(1)+","+(p[1]*h+jitter(i+9,Math.min(13,h*.1))).toFixed(1)).join(" ");
}
function map(){
 const l=lvl(),total=l.territories.length,cols=total===1?1:total<=4?2:total<=8?4:6,rows=Math.ceil(total/cols),cw=840/cols,ch=490/rows;
 $("levelKicker").textContent=l.kind;$("levelTitle").textContent=l.name;$("levelDescription").textContent=l.desc+" Подуровней: "+l.groups.length+".";$("mapSectorCount").textContent=total+" СЕКТОРОВ / "+l.groups.length+" ПОДУРОВНЕЙ";
 let s='<defs><pattern id="citygrain" width="31" height="27" patternUnits="userSpaceOnUse"><path d="M2 3h10v7H2zM18 15h9v8h-9z" fill="#b9b8a0" fill-opacity=".09" stroke="#c6c2a8" stroke-opacity=".13"/></pattern></defs><rect width="900" height="570" fill="#222b27"/><rect width="900" height="570" fill="url(#citygrain)"/><g fill="none" stroke-linecap="round"><path d="M-20 110L170 145 315 95 480 150 650 105 920 160 M-20 390L150 350 330 405 520 350 720 405 920 350 M115 -20L155 120 110 275 185 430 150 600 M390 -20L355 130 420 270 370 430 430 600 M690 -20L650 140 725 285 670 430 735 600" stroke="#080f0d" stroke-width="31"/><path d="M-20 110L170 145 315 95 480 150 650 105 920 160 M-20 390L150 350 330 405 520 350 720 405 920 350 M115 -20L155 120 110 275 185 430 150 600 M390 -20L355 130 420 270 370 430 430 600 M690 -20L650 140 725 285 670 430 735 600" stroke="#a49e83" stroke-opacity=".3" stroke-width="2"/><path d="M20 250L220 225 310 255 510 220 790 250 M30 500L250 470 470 500 690 470 880 500 M270 10L250 160 280 300 255 440 280 560 M560 0L540 160 575 300 550 460 580 570" stroke="#090f0d" stroke-width="15"/></g>';
 l.territories.forEach(t=>{const w=t.w||Math.min(132,cw-12),h=t.h||Math.min(112,ch-12),f=faction(t.owner),fill=f?f.color:"#87928a",font=total>20?8:total>12?9:10,pts=sectorPoints(w,h,t),label=t.name.length>21?t.name.slice(0,19)+"…":t.name;
 s+='<g class="sector-group" data-id="'+esc(t.id)+'" transform="translate('+t.x+' '+t.y+')"><polygon class="territory'+(t.id===selected?" selected":"")+'" points="'+pts+'" fill="'+fill+'" fill-opacity=".88"/><text class="territory-label" style="font-size:'+font+'px" x="'+(w/2)+'" y="'+(h/2-2)+'">'+esc(label)+'</text><text class="territory-sub" x="'+(w/2)+'" y="'+(h/2+13)+'">'+esc(t.sublevel)+'</text>'+(t.status==="contested"?'<circle cx="'+(w-10)+'" cy="12" r="4" fill="#e2a35a"/>':"")+'<rect class="sector-resize sector-resize-corner" x="'+(w-12)+'" y="'+(h-12)+'" width="12" height="12"/><rect class="sector-resize sector-resize-x" x="'+(w-9)+'" y="'+(h/2-11)+'" width="18" height="22"/><rect class="sector-resize sector-resize-y" x="'+(w/2-11)+'" y="'+(h-9)+'" width="22" height="18"/>'+"</g>";});
 const citySvg=$("cityMap");citySvg.setAttribute("viewBox",cityZoom.x+" "+cityZoom.y+" "+cityZoom.w+" "+cityZoom.h);citySvg.innerHTML=s;const svg=citySvg;enableWheelZoom(svg,cityZoom,900,570);
 svg.querySelectorAll(".sector-group").forEach(g=>g.addEventListener("pointerdown",e=>{if(e.button!==0)return;const id=g.dataset.id,now=Date.now();if(lastSectorClick&&lastSectorClick.id===id&&now-lastSectorClick.time<420){lastSectorClick=null;openSectorMap(id);return;}lastSectorClick={id,time:now};const t=l.territories.find(x=>x.id===id);selected=t.id;editor();drag={id:t.id,startX:e.clientX,startY:e.clientY,lastX:0,lastY:0,startW:t.w||Math.min(132,cw-12),startH:t.h||Math.min(112,ch-12),startSectorX:t.x,startSectorY:t.y,group:g,moved:false,resizing:e.target.classList.contains("sector-resize"),resizeAxis:e.target.classList.contains("sector-resize-x")?"x":e.target.classList.contains("sector-resize-y")?"y":"both"};svg.setPointerCapture(e.pointerId);}));
 svg.onpointermove=e=>{if(!drag)return;const r=svg.getBoundingClientRect(),dx=(e.clientX-drag.startX)*900/r.width,dy=(e.clientY-drag.startY)*570/r.height;if(Math.abs(dx)+Math.abs(dy)>3)drag.moved=true;drag.lastX=dx;drag.lastY=dy;const t=l.territories.find(x=>x.id===drag.id);if(drag.resizing){const w=Math.max(55,Math.min(700,drag.startW+(drag.resizeAxis==="y"?0:dx))),h=Math.max(55,Math.min(500,drag.startH+(drag.resizeAxis==="x"?0:dy)));drag.group.querySelector(".territory").setAttribute("points",sectorPoints(w,h,t));drag.group.querySelector(".sector-resize-corner").setAttribute("x",w-12);drag.group.querySelector(".sector-resize-corner").setAttribute("y",h-12);drag.group.querySelector(".sector-resize-x").setAttribute("x",w-9);drag.group.querySelector(".sector-resize-x").setAttribute("y",h/2-11);drag.group.querySelector(".sector-resize-y").setAttribute("x",w/2-11);drag.group.querySelector(".sector-resize-y").setAttribute("y",h-9);drag.group.querySelector(".territory-label").setAttribute("x",w/2);drag.group.querySelector(".territory-label").setAttribute("y",h/2-2);drag.group.querySelector(".territory-sub").setAttribute("x",w/2);drag.group.querySelector(".territory-sub").setAttribute("y",h/2+13);}else drag.group.setAttribute("transform","translate("+(t.x+dx)+" "+(t.y+dy)+")");};
 svg.onpointerup=()=>{if(!drag)return;const t=l.territories.find(x=>x.id===drag.id);if(drag.moved){lastSectorClick=null;if(drag.resizing){if(drag.resizeAxis!=="y")t.w=Math.max(55,Math.min(700,drag.startW+(drag.resizeAxis==="y"?0:drag.lastX)));if(drag.resizeAxis!=="x")t.h=Math.max(55,Math.min(500,drag.startH+(drag.resizeAxis==="x"?0:drag.lastY)));log("Размер сектора изменён: "+t.name);}else{t.x=Math.max(0,Math.min(890-drag.startW,drag.startSectorX+drag.lastX));t.y=Math.max(0,Math.min(560-drag.startH,drag.startSectorY+drag.lastY));log("Сектор перемещён: "+t.name);}save();}drag=null;map();};svg.onpointercancel=()=>{drag=null;map();};
}

let mapModal=null,activeObjectTool="select",selectedMapObject=null,objectDrag=null;
const objectTypes={building:["Здание","▦","#c8c8a8"],manufactory:["Мануфакторум","⚙","#c18b55"],temple:["Храм","✠","#d4bd78"],road:["Дорога","━","#a3aaa0"],hab:["Жилой блок","▤","#8ca99a"],market:["Рынок","¤","#bca16c"],defense:["Оборона","◆","#b96d60"],water:["Водоём","≈","#6f9eae"],generator:["Генератор","ϟ","#d2a65b"],barracks:["Казармы","▥","#a87970"],wall:["Стена","▰","#87928a"],landing:["Посадочная площадка","⊕","#8a9eb0"]};
function ensureModal(){if(mapModal)return;const w=document.createElement("div");w.id="sectorMapModal";w.className="sector-modal";w.innerHTML='<div class="sector-modal-window"><header class="sector-modal-head"><div><p class="eyebrow">TACTICAL DETAIL // SECTOR BLUEPRINT</p><h2 id="sectorMapTitle">КАРТА СЕКТОРА</h2><p id="sectorMapSubtitle" class="map-description"></p></div><button id="closeSectorMap" class="btn">ЗАКРЫТЬ ✕</button></header><div class="sector-editor-layout"><aside class="sector-tools"><div class="eyebrow">ИНСТРУМЕНТЫ КАРТЫ</div><div id="sectorToolList" class="sector-tool-list"></div><p class="sector-tool-hint">Выбери инструмент и щёлкни по карте для размещения. Перетаскивай объекты мышью.</p><label class="field-label">НАЗВАНИЕ ОБЪЕКТА</label><input id="mapObjectName" class="field-input" placeholder="Название"><button id="renameMapObject" class="btn btn-small">ПЕРЕИМЕНОВАТЬ</button><div class="inner-sector-tools"><label class="field-label">СЕКТОРЫ ВНУТРИ ОБЪЕКТА</label><input id="innerSectorName" class="field-input" placeholder="Название внутреннего сектора"><button id="addInnerSector" class="btn btn-small">+ ДОБАВИТЬ СЕКТОР</button><div id="innerSectorList" class="inner-sector-list"></div></div><button id="deleteMapObject" class="btn btn-danger-quiet">УДАЛИТЬ ОБЪЕКТ</button></aside><div class="sector-blueprint-wrap"><div class="blueprint-meta"><span>ТАКТИЧЕСКИЙ ПЛАН</span><span id="blueprintObjectCount">ОБЪЕКТОВ: 0</span></div><svg id="sectorBlueprint" viewBox="0 0 1000 700"></svg><div class="blueprint-help">ЛКМ — разместить · Перетаскивание — переместить · Двойной клик по сектору — открыть план</div></div></div></div>';document.body.appendChild(w);mapModal=w;$("closeSectorMap").onclick=()=>w.classList.remove("open");w.onclick=e=>{if(e.target===w)w.classList.remove("open");};$("sectorToolList").innerHTML='<button class="sector-tool active" data-tool="select">↖ Выбор</button>'+Object.entries(objectTypes).map(([k,v])=>'<button class="sector-tool" data-tool="'+k+'">'+v[1]+' '+v[0]+'</button>').join("");w.querySelectorAll("[data-tool]").forEach(b=>b.onclick=()=>{activeObjectTool=b.dataset.tool;w.querySelectorAll("[data-tool]").forEach(x=>x.classList.toggle("active",x===b));});$("renameMapObject").onclick=()=>{const o=sector()?.mapObjects?.find(x=>x.id===selectedMapObject);if(!o)return;o.name=$("mapObjectName").value.trim()||o.name;save();drawBlueprint();};$("deleteMapObject").onclick=()=>{const t=sector();if(!t||!selectedMapObject)return;t.mapObjects=t.mapObjects.filter(o=>o.id!==selectedMapObject);selectedMapObject=null;save();drawBlueprint();};$("addInnerSector").onclick=()=>{const o=sector()?.mapObjects?.find(x=>x.id===selectedMapObject);const name=$("innerSectorName").value.trim();if(!o||!name)return;o.innerSectors=o.innerSectors||[];o.innerSectors.push({id:"inner-"+Date.now().toString(36),name});$("innerSectorName").value="";save();drawBlueprint();};}
function openSectorMap(id){selected=id;const t=sector();if(!t)return;ensureModal();t.mapObjects=t.mapObjects||[];selectedMapObject=null;$("sectorMapTitle").textContent=t.name.toUpperCase();$("sectorMapSubtitle").textContent=t.sublevel+" · "+t.type;mapModal.classList.add("open");drawBlueprint();}
function objectFootprint(w,h,o){
 const seed=(o.shapeSeed||0)+String(o.id||"").split("").reduce((a,c)=>a+c.charCodeAt(0),0);
 const rnd=k=>{const z=Math.sin((seed+k*19.17)*12.9898)*43758.5453;return z-Math.floor(z);};
 const pts=[[.08,.12],[.42,.02],[.91,.09],[.98,.43],[.88,.88],[.56,.98],[.12,.91],[.01,.55]];
 return pts.map((p,i)=>(p[0]*w-w/2+(rnd(i)-.5)*Math.min(14,w*.1)).toFixed(1)+","+(p[1]*h-h/2+(rnd(i+13)-.5)*Math.min(12,h*.1)).toFixed(1)).join(" ");
}
function drawBlueprint(){
 const t=sector();if(!t)return;const svg=$("sectorBlueprint");svg.setAttribute("viewBox",blueprintZoom.x+" "+blueprintZoom.y+" "+blueprintZoom.w+" "+blueprintZoom.h);enableWheelZoom(svg,blueprintZoom,1000,700);let s='<defs><pattern id="bpblocks" width="72" height="64" patternUnits="userSpaceOnUse"><path d="M5 5h24v18H5zM39 7h27v12H39zM12 34h17v24H12zM39 30h27v27H39z" fill="#a5a18b" fill-opacity=".14" stroke="#c2b99b" stroke-opacity=".2"/></pattern></defs><rect width="1000" height="700" fill="#202925"/><rect width="1000" height="700" fill="url(#bpblocks)"/><g fill="none" stroke-linecap="round"><path d="M-30 130L180 160 330 110 510 175 730 125 1030 180 M-30 470L180 420 380 485 590 420 820 470 1030 415 M140 -30L190 160 130 330 205 510 160 730 M470 -30L420 160 500 330 430 520 485 730 M790 -30L735 170 820 340 750 520 810 730" stroke="#080f0d" stroke-width="42"/><path d="M-30 130L180 160 330 110 510 175 730 125 1030 180 M-30 470L180 420 380 485 590 420 820 470 1030 415 M140 -30L190 160 130 330 205 510 160 730 M470 -30L420 160 500 330 430 520 485 730 M790 -30L735 170 820 340 750 520 810 730" stroke="#a89f83" stroke-opacity=".32" stroke-width="2"/></g>';
 (t.mapObjects||[]).forEach(o=>{
  const v=objectTypes[o.type]||objectTypes.building,sel=o.id===selectedMapObject,w=o.w||68,h=o.h||50;
  if(o.type==="road"){
   s+='<g class="blueprint-object" data-oid="'+o.id+'" transform="translate('+o.x+' '+o.y+')"><path class="object-shape" d="M-'+(o.w||65)+' 0H'+(o.w||65)+'" stroke="'+v[2]+'" stroke-width="'+(o.size||18)+'" stroke-linecap="round"/><path d="M-'+(o.w||65)+' 0H'+(o.w||65)+'" stroke="#eee" stroke-opacity=".3" stroke-width="2" stroke-dasharray="8 8"/>'+(sel?'<rect class="object-resize object-resize-x" x="'+((o.w||65)-11)+'" y="-11" width="22" height="22"/><rect class="object-resize object-resize-y" x="-11" y="-11" width="22" height="22"/>':"")+'</g>';
  }else{
   s+='<g class="blueprint-object" data-oid="'+o.id+'" transform="translate('+o.x+' '+o.y+')"><polygon class="object-shape" points="'+objectFootprint(w,h,o)+'" fill="'+v[2]+'" fill-opacity=".25" stroke="'+v[2]+'" stroke-width="'+(sel?3:1.5)+'"/><text x="0" y="6" text-anchor="middle" fill="'+v[2]+'" font-size="21">'+v[1]+'</text><text x="0" y="'+(h/2+14)+'" text-anchor="middle" fill="#e1e7dd" font-size="11">'+esc((o.name||v[0]).split(" — ")[0].slice(0,22))+'</text>'+ (o.innerSectors||[]).map((x,i)=>'<text class="inner-sector-label" x="0" y="'+(-h/2+16+i*13)+'" text-anchor="middle" fill="#d6ddcf" font-size="9">'+esc(x.name.split(" · ")[0].slice(0,28))+'</text>').join("")+(sel?'<rect class="object-selection" x="'+(-w/2-4)+'" y="'+(-h/2-4)+'" width="'+(w+8)+'" height="'+(h+8)+'" fill="none" stroke="#e6c77e" stroke-dasharray="4 3"/><rect class="object-resize object-resize-corner" x="'+(w/2-11)+'" y="'+(h/2-11)+'" width="22" height="22"/><rect class="object-resize object-resize-x" x="'+(w/2-10)+'" y="-11" width="20" height="22"/><rect class="object-resize object-resize-y" x="-11" y="'+(h/2-10)+'" width="22" height="20"/>':"")+'</g>';
  }
 });
 svg.innerHTML=s;$("blueprintObjectCount").textContent="ОБЪЕКТОВ: "+(t.mapObjects||[]).length;const selectedObject=(t.mapObjects||[]).find(o=>o.id===selectedMapObject);$("innerSectorList").innerHTML=selectedObject?(selectedObject.innerSectors||[]).map((x,i)=>'<div class="inner-sector-row"><span>'+esc(x.name)+'</span><button type="button" class="inner-sector-remove" data-inner-sector="'+i+'">×</button></div>').join(""):"";$("innerSectorList").querySelectorAll("[data-inner-sector]").forEach(b=>b.onclick=()=>{const o=sector()?.mapObjects?.find(x=>x.id===selectedMapObject);if(!o)return;o.innerSectors.splice(Number(b.dataset.innerSector),1);save();drawBlueprint();});
 svg.querySelectorAll(".blueprint-object").forEach(g=>g.addEventListener("pointerdown",e=>{
  e.stopPropagation();const o=t.mapObjects.find(x=>x.id===g.dataset.oid);selectedMapObject=o.id;$("mapObjectName").value=o.name||objectTypes[o.type][0];
  const resizing=e.target.classList.contains("object-resize"),resizeAxis=e.target.classList.contains("object-resize-x")?"x":e.target.classList.contains("object-resize-y")?"y":"both";objectDrag={id:o.id,x:e.clientX,y:e.clientY,resizing,resizeAxis,startW:o.w|| (o.type==="road"?65:68),startH:o.h||50,startSize:o.size||18};svg.setPointerCapture(e.pointerId);drawBlueprint();
 }));
 svg.onpointermove=e=>{
  if(!objectDrag)return;const o=t.mapObjects.find(x=>x.id===objectDrag.id),r=svg.getBoundingClientRect();if(!o)return;
  const dx=(e.clientX-objectDrag.x)*1000/r.width,dy=(e.clientY-objectDrag.y)*700/r.height;
  if(objectDrag.resizing){
   if(o.type==="road"){if(objectDrag.resizeAxis!=="y")o.w=Math.max(25,Math.min(300,o.w+dx));if(objectDrag.resizeAxis!=="x")o.size=Math.max(5,Math.min(70,o.size+dy));const g=svg.querySelector('[data-oid="'+o.id+'"]');if(g){const line=g.querySelector(".object-shape");line.setAttribute("d","M-"+o.w+" 0H"+o.w);line.setAttribute("stroke-width",o.size);g.querySelector(".object-resize").setAttribute("x",o.w-7);}}
   else{o.w=Math.max(28,Math.min(420,o.w+(objectDrag.resizeAxis==="y"?0:dx)));o.h=Math.max(24,Math.min(320,o.h+(objectDrag.resizeAxis==="x"?0:dy)));const g=svg.querySelector('[data-oid="'+o.id+'"]');if(g){const shape=g.querySelector(".object-shape"),sel=g.querySelector(".object-selection"),handle=g.querySelector(".object-resize-corner"),label=g.querySelectorAll("text")[1];shape.setAttribute("points",objectFootprint(o.w,o.h,o));sel.setAttribute("x",-o.w/2-4);sel.setAttribute("y",-o.h/2-4);sel.setAttribute("width",o.w+8);sel.setAttribute("height",o.h+8);handle.setAttribute("x",o.w/2-7);handle.setAttribute("y",o.h/2-7);g.querySelector(".object-resize-x").setAttribute("x",o.w/2-4);g.querySelector(".object-resize-y").setAttribute("y",o.h/2-4);label.setAttribute("y",o.h/2+14);}}
  }else{o.x=Math.max(30,Math.min(970,o.x+dx));o.y=Math.max(30,Math.min(670,o.y+dy));const g=svg.querySelector('[data-oid="'+o.id+'"]');if(g)g.setAttribute("transform","translate("+o.x+" "+o.y+")");}
  objectDrag.x=e.clientX;objectDrag.y=e.clientY;
 };
 svg.onpointerup=()=>{if(objectDrag){save();objectDrag=null;drawBlueprint();}};
 svg.onpointercancel=()=>{if(objectDrag){objectDrag=null;drawBlueprint();}};
 svg.onclick=e=>{if(activeObjectTool==="select"||e.target.closest(".blueprint-object"))return;const r=svg.getBoundingClientRect(),x=(e.clientX-r.left)*1000/r.width,y=(e.clientY-r.top)*700/r.height,v=objectTypes[activeObjectTool];if(!v)return;const o={id:"obj-"+Date.now().toString(36),type:activeObjectTool,name:v[0],x,y,size:18,w:activeObjectTool==="road"?65:68,h:50};t.mapObjects.push(o);selectedMapObject=o.id;activeObjectTool="select";mapModal.querySelectorAll("[data-tool]").forEach(b=>b.classList.toggle("active",b.dataset.tool==="select"));save();drawBlueprint();};
}
function editor(){const t=sector();$("emptyDetail").hidden=!!t;$("territoryEditor").hidden=!t;if(!t)return;$("territoryCode").textContent="GRID // "+t.id.toUpperCase()+" · "+t.sublevel;$("territoryName").value=t.name;$("territoryType").value=t.type;$("territoryOwner").value=t.owner||"neutrals";$("territoryNotes").value=t.notes||"";}
function render(){nav();factionsUI();map();editor();stats();}
$("territoryOwner").addEventListener("change",()=>{const t=sector();if(!t)return;t.owner=$("territoryOwner").value;save();map();stats();log(t.name+": фракция изменена на "+(faction(t.owner)?.name||"—"));});
$("saveTerritoryBtn").onclick=()=>{const t=sector();if(!t)return;t.name=$("territoryName").value.trim()||t.name;t.type=$("territoryType").value;t.owner=$("territoryOwner").value;t.notes=$("territoryNotes").value;save();log(t.name+": назначена фракция "+(faction(t.owner)?.name||"—")+" / "+t.status);render();};
$("deleteTerritoryBtn").onclick=()=>{const t=sector();if(!t||!confirm("Удалить сектор «"+t.name+"»?"))return;lvl().territories=lvl().territories.filter(x=>x.id!==selected);log("Сектор удалён: "+t.name);selected=null;save();render();};
$("addTerritoryBtn").onclick=()=>{const name=prompt("Название нового сектора:","Новый сектор");if(!name?.trim())return;const l=lvl(),id=l.id+"-s"+Date.now().toString(36),group=prompt("К какому подуровню отнести сектор?\n"+l.groups.join("\n"),l.groups[0])||l.groups[0];const n=l.territories.length,cols=n===1?1:n<=4?2:n<=8?4:6,cw=840/cols,ch=490/Math.ceil(n/cols);l.territories.push({id,name:name.trim(),sublevel:l.groups.includes(group)?group:l.groups[0],type:"Инфраструктура",status:"neutral",owner:"neutrals",notes:"",x:30+(n%cols)*cw,y:35+Math.floor(n/cols)*ch});selected=id;save();log("Добавлен сектор: "+name);render();};
$("addFactionBtn").onclick=()=>alert("Фракции кампании: Лоялисты, Последний Легион, Революционная армия, Нейтралы, Бандиты, Кхорниты, Нургулиты, Слаанешиты, Тзинчисты и Генокрады.");
$("exportBtn").onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="hivewar-campaign.json";a.click();URL.revokeObjectURL(url);};
render();
})();