import { prop, sink, cream, bone, ink, steel, gold, wood, cocoa, coral, mint, ochre, teal } from './form'
import { carton, bowl, mug, scoop } from './groceries'
import { baseUnits } from './layout'

const [floor,shelf] = baseUnits.appliances.shelves
const enamel = 0x34353f, glass = 0x80969c
export const machines = [
  prop('appliances','kjokkenmaskin','Kremhvit kjøkkenmaskin',2.578,8.189,floor,sink,p=>{
    p.slab(cream,0,0,0,.193,.035,.329,.053)
    p.slab(steel,0,.032,.043,.145,.013,.149,.065)
    p.slab(cream,0,.025,-.107,.101,.24,.096,.036)
    p.slab(cream,0,.249,-.029,.128,.094,.257,.055)
    p.ball(cream,0,.295,.088,.064,.046,.045,18)
    p.slab(steel,0,.269,-.03,.129,.013,.257,.052)
    p.ball(steel,0,.299,.13,.026,.024,.008)
    p.ball(ink,0,.299,.138,.013,.012,.003)
    p.tin(steel,0,.231,.045,.039,.02)
    p.tin(ink,0,.196,.045,.011,.035)
    p.place(0,.044,.046,q=>bowl(q,0,0,.098,.134,steel))
    p.loop(bone,0,.177,.046,.095,.095,.003)
    for(let i=0;i<4;i++) p.place(0,.196,.045,q=>{
      q.cord(steel,.002,[[-.008,0,0],[-.044,-.035,0],[0,-.09,0],[.044,-.035,0],[.008,0,0]])
    },[0,i*.785,0])
  }),
  prop('appliances','blender','Blender med håndtak',2.463,7.984,floor,sink,p=>{
    p.slab(ink,0,0,0,.157,.116,.151,.029)
    p.slab(steel,0,.067,.074,.115,.037,.008)
    for(let i=-1;i<=1;i++) p.ball(i?enamel:coral,.032*i,.085,.081,.01,.01,.006)
    p.turn(glass,0,.116,0,[[0,0],[.046,0],[.052,.021],[.073,.206],[.072,.217],[0,.217]],12)
    for(let i=0;i<5;i++) p.slab(bone,-.006,.17+i*.026,.059+i*.003,.027,.002,.003)
    p.tin(ink,0,.328,0,.075,.022)
    p.tin(steel,0,.35,0,.026,.015)
    p.cord(glass,.009,[[.066,.31,0],[.097,.297,0],[.097,.203,0],[.058,.177,0]])
  }),
  prop('appliances','vaffeljern','Svart sammenlagt jern',2.746,7.977,floor,sink+.045,p=>{
    for (const z of [-.024,.024]) p.slab(enamel,0,0,z,.198,.208,.044,.021)
    p.slab(steel,0,.034,0,.201,.019,.036)
    p.cord(ink,.013,[[-.075,.196,0],[-.065,.244,0],[.065,.244,0],[.075,.196,0]])
    p.ball(coral,-.019,.165,.047,.008,.008,.002)
    p.ball(mint,.019,.165,.047,.008,.008,.002)
  }),
  prop('appliances','frokost','Kornblanding og kakao',2.674,7.799,floor,sink,p=>{
    carton(p,-.034,0,.062,.236,.211,ochre,cocoa)
    carton(p,.034,0,.056,.209,.171,cream,coral)
  }),
  prop('appliances','maskindeler','Sitruspresse, hakker og maskindeler',2.585,7.999,shelf,sink,p=>{
    p.tin(glass,-.223,0,.034,.059,.017)
    p.turn(cream,-.223,.017,.034,[[.036,0],[.033,.021],[.019,.05],[0,.057]],10)
    for(let i=0;i<8;i++) p.place(-.223,.016,.034,q=>q.cord(steel,.002,[[.035,0,0],[.026,.033,0],[.011,.052,0]]),[0,.785*i,0])
    p.tin(glass,-.101,0,.041,.052,.097)
    for (const y of [0,.09]) p.tin(coral,-.101,y,.041,.055,.014)
    p.tin(bone,-.101,.103,.041,.054,.015)
    p.tin(steel,-.105,0,-.088,.065,.151)
    p.tin(ink,-.105,.151,-.088,.071,.02)
    for(let i=0;i<2;i++) p.place(.026+.082*i,.041,.12,q=>{
      q.tin(ink,0,0,0,.037,.061)
      q.tin(steel,0,.06,0,.023,.104)
      q.tin(enamel,0,.16,0,.034,.053)
      q.loop(bone,0,0,0,.031,.031,.002)
    },[-Math.PI/2,0,0])
    p.slab(0x697e92,.224,0,-.011,.113,.203,.146,.018)
    p.slab(steel,.224,.06,.063,.067,.105,.007)
    for(let i=0;i<3;i++) p.slab(ink,.224,.083+i*.025,.067,.038,.005,.003)
  }),
]

export const coffeeMachines = [
  prop('sinkCounter','kakebokser','Julebokser med gullkant',2.482,7.242,.915,sink,p=>{
    for(let i=0;i<2;i++) {
      const r=.106-.018*i, y=.083*i
      p.tin(bone,0,y,0,r,.077,24)
      p.tin(cream,0,y+.071,0,r+.003,.012,24)
      p.loop(gold,0,y+.071,0,r+.003,r+.003,.0017)
      for(let j=0;j<10;j++) p.place(0,y,0,q=>{
        q.turn(j%2?teal:coral,0,.024,r,[[.009,0],[0,.023]],8,.25)
        q.ball(gold,0,.049,r,.0024)
      },[0,j*.628,0])
    }
    p.slab(0xeeb3ad,0,.166,0,.136,.024,.093,.012)
    p.slab(bone,0,.19,0,.137,.002,.032)
  }),
  prop('sinkCounter','kaffeboks','Kaffeboks og måleskje',2.445,7.449,.915,sink,p=>{
    p.tin(cocoa,0,0,0,.063,.147)
    p.tin(wood,0,.147,0,.067,.01)
    scoop(p,-.045,-.006,.157)
  }),
  prop('sinkCounter','trakter','Kaffetrakter og kanne',2.534,7.675,.915,sink,p=>{
    p.slab(ink,0,0,0,.255,.029,.272,.018)
    p.slab(enamel,0,.026,-.088,.226,.265,.08,.027)
    p.tin(steel,.078,.027,0,.04,.307,20)
    p.tin(bone,.078,.333,0,.041,.005)
    p.slab(enamel,-.028,.306,-.035,.175,.021,.208,.01)
    p.turn(steel,-.049,.205,.046,[[.041,0],[.076,.068],[.079,.11],[0,.11]],20)
    p.tin(bone,-.049,.311,.046,.081,.012)
    p.tin(ink,-.049,.192,.046,.013,.014)
    p.turn(glass,-.049,.029,.046,[[0,0],[.071,0],[.078,.021],[.074,.079],[.052,.114],[0,.12]],20)
    p.tin(cocoa,-.049,.054,.046,.078,.043,20)
    p.tin(ink,-.049,.144,.046,.061,.017)
    p.cord(ink,.01,[[-.10,.146,.056],[-.148,.134,.056],[-.148,.077,.056],[-.118,.065,.056]])
    p.ball(coral,.085,.015,.137,.011,.006,.003)
  }),
  prop('sinkCounter','skummer','Melkeskummer',2.482,7.902,.915,sink,p=>{
    p.tin(cream,0,0,0,.053,.156,20)
    p.tin(steel,0,.152,0,.054,.01)
    p.tin(bone,0,.161,0,.052,.008)
    p.tin(ink,0,.169,0,.012,.004)
    p.cord(steel,.008,[[-.048,.144,0],[-.083,.13,0],[-.078,.067,0],[-.045,.052,0]])
    p.ball(ink,0,.126,.053,.008,.008,.003)
  }),
  prop('sinkCounter','kapselmaskin','Hvit kapselmaskin',2.519,8.069,.915,sink,p=>{
    p.slab(enamel,0,0,0,.14,.032,.291,.024)
    p.slab(cream,0,.029,-.056,.147,.245,.173,.04)
    p.slab(bone,0,.16,.033,.146,.121,.167,.033)
    p.slab(ink,0,.164,.114,.104,.092,.02,.009)
    p.slab(steel,0,.262,.022,.029,.024,.189,.009)
    p.tin(steel,0,.134,.104,.016,.034)
    p.tin(ink,0,.126,.104,.007,.012)
    p.tin(steel,0,.032,.091,.057,.008)
    for(let i=-2;i<3;i++) p.slab(ink,.017*i,.04,.091,.005,.001,.075)
    p.ball(mint,0,.231,.125,.011,.011,.002)
  }),
  prop('sinkCounter','kapsler','Skål med kaffekapsler',2.495,8.216,.915,sink,p=>{
    bowl(p,0,0,.059,.052,0xd3e2df)
    for(let i=0;i<4;i++) p.place(.024*Math.sin(i*1.57),.023,.024*Math.cos(i*1.57),q=>{
      q.tin(i%2?cocoa:gold,0,0,0,.015,.028,10)
      q.tin(steel,0,.028,0,.018,.002,10)
    },[.38*i,0,.18])
  }),
  prop('sinkCounter','julekrus','Julekrus på kaffebenken',2.789,7.974,.915,sink,p=>{
    mug(p,-.07,0,.043,.093,bone,true)
    mug(p,.06,0,.042,.088,cream,true)
    p.ball(coral,-.07,.036,.038,.009,.009,.003)
  }),
  prop('sinkCounter','melk','Rød melkekartong',2.449,6.224,.915,sink,p=>{
    carton(p,0,0,.072,.194,.072,coral,cream)
    for(const s of [-1,1]) p.place(0,.193,s*.033,q=>q.slab(coral,0,0,0,.072,.047,.005),[-s*.78,0,0])
    p.slab(bone,0,.225,0,.07,.009,.005)
    p.place(.013,.211,.017,q=>q.tin(bone,0,0,0,.012,.01),[.78,0,0])
  }),
]
