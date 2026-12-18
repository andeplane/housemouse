import { prop, sink, hob, cream, bone, steel, ink, wood, coral, rose, plum, cocoa, teal, sage, mint, gold, ochre, blue } from './form'
import { bottle, carton, jar, lunchBox, packet } from './groceries'
import { fridge } from './layout'

const h = fridge.shelves, t = fridge.trays
export const cold = [
  prop('fridge','gronnsaker','Gulrot, purre og grønnsaker',4.196,7.97,h[0],hob,p=>{
    p.place(.063,.034,.028,q=>{
      q.turn(0xf5772e,0,0,0,[[0,0],[.011,.032],[.025,.172],[.021,.185],[0,.187]])
      for(let j=-1;j<=1;j++) q.cord(sage,.004,[[0,.182,0],[j*.013,.213,0]])
    },[.11,0,1.21])
    p.place(.081,.038,-.053,q=>{
      q.tin(mint,0,0,0,.022,.143)
      q.tin(sage,0,.12,0,.023,.137)
      q.tin(teal,0,.23,0,.023,.054)
    },[0,0,1.43])
    for(let i=0;i<4;i++) p.ball(i%2?sage:mint,.113+.038*Math.cos(i*1.57),.05,.038*Math.sin(i*1.57),.044,.046,.043)
  }),
  prop('fridge','sitroner','To sitroner i kjøleskuffen',4.092,8.153,h[1],hob,p=>{
    for (const x of [-.044,.044]) p.ball(0xffdc45,x,.031,0,.041,.031,.031,16)
  }),
  prop('fridge','kald-pakke','Smørpakke, tube og pålegg',4.197,7.973,h[2],hob,p=>{
    carton(p,-.071,0,.056,.119,.155,cream,ochre)
    p.place(.029,.024,.022,q=>{
      q.turn(bone,0,0,0,[[0,0],[.014,0],[.026,.04],[.027,.16],[.007,.211],[0,.215]])
      q.tin(blue,0,0,0,.015,.021)
      q.tin(blue,0,.056,0,.027,.045)
    },[-1.57,.11,0])
    lunchBox(p,.139,-.034,.137,.052,.185,plum,0xa18e95)
    packet(p,-.168,-.095,.095,.109,teal)
  }),
  prop('fridge','smor','Smør, ost og grønn minigryte på brett',4.201,7.983,h[3],hob,p=>{
    p.slab(cocoa,.06,0,0,.329,.014,.221,.016)
    p.place(.142,.014,0,q=>{
      lunchBox(q,0,0,.139,.077,.113,ochre,0xffea86)
      q.ball(coral,0,.037,.057,.044,.019,.002)
      q.slab(cream,0,.077,0,.081,.061,.092,.011)
    })
    p.place(-.02,.014,0,q=>{
      q.tin(teal,0,0,0,.065,.059)
      q.tin(teal,0,.057,0,.069,.011)
      q.ball(teal,0,.065,0,.067,.017,.067)
      q.ball(ink,0,.087,0,.013,.009,.013)
      for (const s of [-1,1]) q.loop(teal,s*.068,.049,0,.014,.022,.004,8)
    })
    lunchBox(p,-.172,0,.119,.09,.175,0xe39a86,cream)
    p.slab(0xf9ca72,-.172,.09,0,.093,.043,.144,.012)
  }),
  prop('fridge','egg','Rosa eggekartong, bær og fløte',4.167,7.996,h[4],hob,p=>{
    p.slab(rose,.166,.027,0,.122,.047,.194,.016)
    for(let i=0;i<6;i++) p.ball(0xcd7079,.136+.059*(i%2),.023,(Math.floor(i/2)-1)*.062,.028,.023,.029,8)
    p.slab(cream,.166,.074,0,.078,.002,.094)
    carton(p,-.104,.023,.062,.117,.068,0xe18155,cream)
    p.tin(bone,-.104,.117,.023,.018,.014)
    jar(p,-.195,0,.038,.12,0xcb9653,gold)
    p.slab(plum,.017,0,.003,.136,.043,.105,.017)
    for(let i=0;i<12;i++) p.ball(i%2?0x912443:plum,-.026+.028*(i%4),.047,-.03+.03*Math.floor(i/4),.014,.013,.014,8)
    p.slab(0xceb8bf,.017,.061,.003,.139,.004,.106)
    p.slab(ink,.017,.065,.003,.071,.001,.064)
  }),
  prop('fridge','kjolebokser','Åpne kurver og røde matbokser',4.209,7.992,h[5],hob,p=>{
    for(const x of [-.178,-.012]) {
      p.slab(mint,x,0,0,.15,.007,.264,.009)
      for (const s of [-1,1]) {
        p.slab(0xc9dddb,x+s*.072,.006,0,.006,.086,.259)
        p.slab(0xc9dddb,x,.006,s*.129,.146,.071,.006)
      }
      p.slab(cream,x,.021,.132,.088,.046,.001)
      p.slab(ink,x,.051,.133,.088,.015,.001)
    }
    p.place(-.178,.007,.018,q=>packet(q,0,0,.119,.141,coral,teal))
    for(let i=0;i<2;i++) p.place(.162,.082*i,0,q=>lunchBox(q,0,0,.153,.082,.19,0xa12d34,coral),[0,.085*i,0])
  }),
  prop('fridge','restemat','Gul og rød boks med rester',4.21,7.985,h[6],hob,p=>{
    for(let i=0;i<2;i++) p.place(.067,.063*i,.033,q=>{
      q.tin(i?ochre:coral,0,0,0,.087,.054,20)
      q.tin(i?gold:0xd13e34,0,.054,0,.091,.009,20)
    })
    p.ball(cream,-.148,.043,0,.061,.043,.083)
    p.slab(steel,-.148,.046,.077,.093,.002,.04)
    bottle(p,.191,-.099,.032,.154,coral,cream,bone)
  }),
  prop('fridge','flaskestativ','Liggende flasker i stativ',4.208,8.002,h[7],hob,p=>{
    for (const z of [-.078,.085]) {
      p.cord(steel,.0025,[[-.238,.002,z],[.238,.002,z]])
      for(let i=-2;i<=2;i++) {
        const x=i*.092
        p.cord(bone,.0025,[[x-.044,.044,z],[x,.004,z],[x+.044,.044,z]])
      }
    }
    for (const i of [-2,-1,2]) p.place(i*.092,.046,-.123,
      q=>bottle(q,0,0,.037,.254,i===2?0x94452f:0x91bcce,bone,i===2?gold:blue),[Math.PI/2,0,0])
  }),
]

// Door baskets face +X when shut. Attach the positioned roots to the same
// world pivot as the original integrated door before changing the hinge yaw.
export const balconies = [
  prop('door','dordrikke','Drikke i nedre dørhylle',3.953,7.994,t[0],sink,p=>{
    carton(p,-.167,0,.071,.201,.073,0xaf3b34,cream)
    bottle(p,-.068,0,.034,.231,0xa6c3c3,bone,cream)
    bottle(p,.036,0,.034,.219,0x583228,cream,ink)
    bottle(p,.139,0,.036,.242,0xbf7340,wood,ochre)
  }),
  prop('door','sennep','Sennep, ketchup og sauser',3.953,7.998,t[1],sink,p=>{
    bottle(p,-.167,0,.035,.192,0xc27629,gold,ink)
    jar(p,-.079,0,.038,.169,ochre,cocoa,cocoa)
    bottle(p,.023,0,.036,.223,0xbd3825,cream,bone,coral)
    bottle(p,.158,0,.032,.235,0x322535,ink,ink,steel)
  }),
  prop('door','dorsyltetoy','Småglass og dressinger',3.953,7.997,t[2],sink,p=>{
    bottle(p,-.178,0,.025,.162,0x7d3025,coral)
    bottle(p,-.111,0,.026,.147,0x456256,sage,blue)
    jar(p,-.042,0,.03,.093,0x7a8239,blue)
    bottle(p,.029,0,.028,.138,sage,mint,bone)
    for (const x of [.102,.175]) jar(p,x,0,.031,.127,0x962d31,gold,rose)
  }),
  prop('door','dorovre','Små påleggsglass og pakker',3.953,7.991,t[3],sink,p=>{
    lunchBox(p,-.13,0,.143,.038,.071,cream,bone)
    jar(p,.039,0,.035,.079,0xb24135,coral,cream)
    jar(p,.143,0,.037,.083,0x673221,ink,coral)
  }),
]
