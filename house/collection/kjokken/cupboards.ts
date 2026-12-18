import { prop, sink, bone, cream, ink, steel, gold, ochre, cocoa, blue, coral, mint, plum, sage, rose, wood, teal } from './form'
import { bottle, bowl, carton, jar, lunchBox, moka, mug, packet } from './groceries'
import { wallUnits } from './layout'

const [low,mid,top] = wallUnits.oils.shelves
const electronics = wallUnits.electronics.shelves
const boxes = wallUnits.containers.shelves
const coffee = wallUnits.coffee.shelves

export const pantry = [
  prop('oils','oljer','Oljer og sauser på bakerste rad',2.418,6.46,low,sink,p=>{
    const glass = [0x3f4726,0x8db057,0x553634,0xf1c058,0x473339]
    for (let i=0;i<5;i++) {
      bottle(p,(i-2)*.088,-.04,.036,[.31,.28,.26,.305,.275][i],glass[i],i%2?cream:mint,i===4?gold:ink)
    }
    bottle(p,-.158,.044,.034,.249,0x805239,ink,gold)
    bottle(p,-.064,.044,.03,.203,0x728d3e,cream,sage)
    bottle(p,.041,.044,.037,.228,0x76392b,wood,bone)
    p.cord(steel,.002,[[.023,.204,.049],[.005,.179,.056],[.041,.17,.074],[.075,.18,.057],[.06,.204,.049]])
    p.tin(coral,.041,.205,.044,.021,.005)
  }),
  prop('oils','eddik','Epleeddik',2.565,6.304,low,sink,p=>bottle(p,0,0,.045,.25,0xa4884c,cream,bone,coral)),
  prop('oils','balsamico','To flasker balsamicokrem',2.568,6.468,low,sink,p=>{
    bottle(p,-.042,0,.036,.23,0x463435,blue,blue,cream)
    bottle(p,.043,0,.034,.209,0x532e27,cream,ink,plum)
  }),
  prop('oils','chiliolje','Chiliolje med frø',2.569,6.625,low,sink,p=>{
    bottle(p,0,0,.035,.253,0x913123,bone,gold,ink)
    for (let i=0;i<13;i++) {
      const a=i*2.4
      p.ball(i%2?ochre:coral,.035*Math.sin(a),.013+.005*(i%4),.035*Math.cos(a),.0022,.003,.0022,8)
    }
  }),
  prop('oils','buljong','Kalvefond, grønnsaksbuljong og sauser',2.535,6.408,mid,sink,p=>{
    bottle(p,-.127,0,.032,.164,0x3c372a,sage,gold)
    bottle(p,-.044,.02,.04,.185,0x432d22,0x82afdb,gold,blue)
    jar(p,.045,.003,.038,.106,0x4c3b28,teal,sage)
    jar(p,.133,.008,.04,.098,0x95513b,ink,rose)
  }),
  prop('oils','taco','Rød pose tacokrydder',2.523,6.64,mid,sink-.82,p=>packet(p,0,0,.094,.144,coral,ochre)),
  prop('oils','reservefat','Ekstra fat og skjærefjøler',2.477,6.467,top,sink,p=>{
    for (let i=0;i<6;i++) {
      const r = i<4?.116:.092
      p.turn(i===5?coral:bone,-.069,.014*i,0,[[0,0],[r*.56,0],[r*.92,.014],[r,.022],
        [r,.026],[r*.92,.023],[r*.54,.007],[0,.007]],20,.84)
    }
    for (let i=0;i<3;i++) p.place(.105+.034*i,.098,0,q=>{
      if (i===0) q.tin(wood,0,0,0,.096,.014,24)
      else q.slab(i===1?wood:0xbe804e,0,0,0,.19,.017,.17,.023)
    },[0,0,Math.PI/2-.045*i])
  }),
]

export const gadgets = [
  prop('electronics','ladeboks','Boks med ladere og kabler',2.479,6.99,electronics[0],sink,p=>{
    p.slab(0xf1d1bd,0,0,0,.286,.082,.211,.026)
    p.slab(0xc6907e,0,.081,0,.267,.003,.192,.026)
    p.slab(ink,0,.081,-.047,.21,.059,.071,.012)
    p.place(0,.108,.01,q=>{
      q.slab(steel,0,0,0,.23,.015,.104)
      q.slab(cream,-.068,.015,0,.078,.025,.065,.009)
      for (const x of [-.084,-.054]) q.tin(bone,x,.04,0,.012,.013)
    },[0,0,.23])
    for (let i=0;i<4;i++) p.place(.07,.096+i*.007,.059,q=>q.loop(bone,0,0,0,.054,.028,.0025),[.22*i,.15*i,0])
    p.cord(bone,.0022,[[.103,.106,.067],[.125,.104,.091],[.097,.074,.114],[.086,.047,.114]])
    p.slab(bone,.086,.037,.114,.013,.015,.006)
  }),
  prop('electronics','notater','Hefter, blyanter og pennestativ',2.494,6.991,electronics[1],sink,p=>{
    for (let i=0;i<4;i++) {
      const x=-.17+i*.031,h=[.177,.191,.171,.134][i]
      p.place(x,0,0,q=>{
        q.slab([plum,cream,bone,ink][i],0,0,0,.028,h,.144)
        q.slab(cream,0,.003,-.001,.023,h-.005,.139)
        q.slab(gold,0,.65*h,.072,.019,.004,.002)
      },[0,0,.1])
    }
    p.turn(steel,.06,0,0,[[0,0],[.041,0],[.055,.096],[.052,.096],[.038,.005],[0,.005]],10)
    for (let i=0;i<5;i++) {
      const x=.021+i*.018,h=.144+.022*Math.sin(i*4)
      p.place(x,.054,.014*Math.sin(i*2),q=>{
        q.tin([ochre,teal,0xff9743,blue,wood][i],0,0,0,i===2?.01:.005,h-.043,8)
        q.tin(gold,0,h-.054,0,.0056,.004,8)
      },[.11,0,.24-.135*i])
    }
    p.slab(cream,.165,0,.015,.055,.091,.153)
    p.slab(sage,.165,.092,.015,.057,.004,.154)
  }),
  prop('electronics','ledning','Kveil med ledning og plugg',2.479,6.899,electronics[2],sink,p=>{
    p.slab(wood,0,0,0,.149,.035,.116)
    for (let i=0;i<6;i++) p.place(0,.043+.004*i,0,q=>q.loop(i%2?cocoa:ink,0,0,0,.067,.042,.0027),[i*.052,i*.105,0])
    p.cord(ink,.0026,[[.051,.04,.021],[.024,.045,.064],[-.061,.005,.087]])
    p.slab(ink,-.066,0,.087,.019,.009,.011)
    p.slab(steel,-.077,.002,.087,.007,.005,.009)
    p.slab(bone,.068,.034,-.014,.052,.056,.05,.014)
  }),
  prop('electronics','sensor','Hvit enhet og originalesker',2.497,6.988,electronics[3],sink,p=>{
    p.tin(bone,-.145,0,0,.039,.152,20)
    p.slab(steel,-.145,.039,.039,.005,.089,.002)
    p.tin(steel,-.145,0,0,.04,.011)
    carton(p,-.008,0,.133,.124,.089,bone,ink)
    carton(p,.123,0,.102,.153,.074,cream,cocoa)
    p.ball(steel,.123,.08,.042,.026,.026,.004)
  }),
]

export const containers = [
  prop('containers','matbokser','Matbokser, flasker og lokk',2.48,7.52,boxes[0],sink,p=>{
    for (let i=0;i<4;i++) p.place(-.164,.052*i,-.046,q=>lunchBox(q,0,0,.115,.052,.126,[rose,teal,blue,sage][i],mint))
    for (let i=0;i<3;i++) p.place(.023,.068*i,0,q=>{
      q.tin([0x9994ba,cream,0x77caca][i],0,0,0,.094-.01*i,.061)
      q.tin(i===0?0x64658d:mint,0,.06,0,.098-.01*i,.008)
    })
    bottle(p,-.172,.066,.033,.24,0x9fb5bb,bone,steel)
    bottle(p,-.097,.082,.031,.164,mint,cream,bone)
    jar(p,.172,.039,.041,.136,mint,steel)
    lunchBox(p,.163,-.066,.107,.085,.094,0xec9159,blue)
  }),
  prop('containers','baking','Bakebolle, målebeger og termoser',2.478,7.535,boxes[1],sink,p=>{
    bowl(p,-.077,0,.114,.125,0xabc3a8)
    p.place(-.077,.086,0,q=>bowl(q,0,0,.078,.067,ink))
    p.place(-.209,.086,0,q=>q.tin(steel,0,0,0,.086,.006),[0,0,-1.29])
    bottle(p,.096,-.045,.034,.196,ink,blue,bone)
    p.tin(steel,.181,0,-.049,.038,.219)
    p.tin(ink,.181,.166,-.049,.039,.006)
    mug(p,.148,.063,.048,.09,bone)
  }),
  prop('containers','bakeformer','Kakeformer og stoffpose',2.469,7.487,boxes[2],sink,p=>{
    bowl(p,-.089,0,.113,.074,steel)
    p.tin(ink,-.089,.071,0,.095,.068)
    p.loop(steel,-.089,.14,0,.094,.094,.002)
    p.tin(cream,.13,0,0,.069,.103)
    p.ball(cream,.13,.1,0,.069,.05,.069)
    p.loop(wood,.13,.132,0,.05,.05,.003)
    p.cord(wood,.002,[[.108,.132,.045],[.11,.105,.07],[.079,.022,.083]])
  }),
]

export const coffeeShelf = [
  prop('coffee','te','Te, kakao og kaffekapsler',2.481,8.054,coffee[0],sink,p=>{
    for(let i=0;i<3;i++) p.place(-.177,.036*i,.021,q=>carton(q,0,0,.082,.036,.218,ink,i%2?ochre:wood))
    carton(p,-.063,-.045,.096,.19,.113,0xa53a32,cream)
    carton(p,.052,-.052,.084,.161,.111,teal,mint)
    carton(p,.163,-.031,.114,.149,.129,0xb27587,bone)
    carton(p,.079,.078,.085,.132,.097,0x154d40,rose)
    packet(p,-.033,.075,.09,.062,sage)
  }),
  prop('coffee','kaffekopper','Kaffekopper og mokkakanne',2.483,8.048,coffee[1],sink,p=>{
    for (let i=0;i<4;i++) for (let j=0;j<2;j++) p.place(-.184+.096*i,.08*j,.036,
      q=>mug(q,0,0,.035,.08,[ink,0xa2bed7,cream,bone][i],i===3))
    moka(p,.186,-.055,.18)
    p.tin(steel,.072,0,-.057,.043,.147)
    p.tin(ink,.072,.147,-.057,.046,.009)
    p.tin(steel,.072,.156,-.057,.003,.021)
    p.ball(ink,.072,.18,-.057,.009)
  }),
  prop('coffee','godteboks','Gul godteboks og smågodtposer',2.454,8.048,coffee[2],sink,p=>{
    p.tin(ochre,-.025,0,0,.083,.061,24)
    p.tin(gold,-.025,.06,0,.085,.005,24)
    p.tin(ochre,-.025,.065,0,.085,.016,24)
    for (let i=0;i<5;i++) p.ball([coral,teal,blue,cocoa,plum][i],-.061+i*.018,.081,.028,.008,.003,.008,8)
    packet(p,-.162,0,.086,.122,coral,ochre)
    p.slab(steel,.147,0,0,.141,.061,.139,.013)
    for (let i=0;i<3;i++) p.place(.105+i*.043,.061,.015*(i%2),q=>packet(q,0,0,.041,.061,[rose,cream,blue][i]))
  }),
  prop('coffee','tyggegummi','Tyggegummi og små kopper',2.47,8.022,coffee[3],sink,p=>{
    jar(p,-.149,0,.032,.091,cream,bone,steel)
    jar(p,-.072,0,.033,.097,blue,bone,blue)
    packet(p,.032,0,.118,.083,ink,ochre)
    for(let i=0;i<2;i++) p.place(.153,.061*i,0,q=>mug(q,0,0,.033,.061,mint))
  }),
]
