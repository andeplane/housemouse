import { type Form, prop, hob, ink, steel, cream, bone, wood, cocoa, coral, gold, blue, mint, teal, ochre } from './form'
import { bowl } from './groceries'
import { baseUnits } from './layout'

export function knife(p: Form,handle=ink) {
  p.slab(handle,0,0,.072,.023,.013,.116,.009)
  for(let i=0;i<3;i++) p.ball(steel,0,.013,.041+i*.032,.003,.0007,.003,8)
  p.slab(steel,0,.003,.013,.026,.007,.012)
  p.slab(steel,.003,.004,-.041,.034,.004,.102,.006)
  p.place(-.002,.006,-.087,q=>{
    q.turn(steel,0,0,0,[[.015,0],[.013,.022],[.009,.04],[.001,.068],[0,.069]],10,.12)
  },[-Math.PI/2,0,0])
  p.cord(bone,.0008,[[.019,.006,.004],[.019,.006,-.071],[.013,.006,-.1],[-.002,.006,-.154]])
}

function pot(p: Form,r: number,h: number,c: number,long=false) {
  p.turn(c,0,0,0,[[0,0],[r*.82,0],[r*.94,.007],[r,h-.006],[r,h],[0,h]],20)
  p.loop(steel,0,h,0,r,r,.003)
  p.turn(c===ink?0x4b4851:steel,0,h,0,[[r*.98,0],[r*.84,.008],[r*.42,.015],[0,.016]],20)
  p.loop(cream,0,h+.003,0,r*.923,r*.923,.0013)
  if (long) {
    p.tin(steel,0,h+.014,0,.014,.018)
    p.tin(ink,0,h+.031,0,.021,.009)
    p.slab(ink,0,h*.59,r+.059,.031,.017,.136,.011)
    p.slab(coral,0,h*.59+.017,r+.024,.011,.003,.024)
    p.loop(steel,0,h*.59+.009,r+.131,.012,.014,.003)
  } else {
    p.cord(steel,.005,[[-.027,h+.014,0],[-.02,h+.032,0],[.02,h+.032,0],[.027,h+.014,0]])
    for(const k of [-1,1]) p.cord(steel,.005,[[k*r*.94,h*.8,-.026],[k*(r+.021),h*.82,-.019],
      [k*(r+.021),h*.82,.019],[k*r*.94,h*.8,.026]])
  }
}

function spoon(p: Form,x: number,y: number,z: number,fork: boolean) {
  p.slab(steel,x,y,z+.032,.012,.004,.13,.005)
  p.ball(steel,x,y+.002,z+.087,.009,.0027,.018,8)
  if (fork) {
    p.slab(steel,x,y,z-.036,.025,.004,.026,.006)
    for(let i=-1.5;i<2;i++) p.slab(steel,x+.007*i,y,z-.064,.0036,.003,.038)
  } else {
    p.ball(steel,x,y+.004,z-.053,.019,.006,.031,12)
    p.ball(0x8896a5,x,y+.008,z-.053,.015,.003,.024,10)
  }
}

const [low,mid,high] = baseUnits.pots.shelves
export const cookware = [
  prop('pots','kjele','To kjeler med lokk',4.314,7.5,low,hob,p=>{
    p.place(-.083,0,0,q=>pot(q,.053,.106,ink))
    p.place(.072,0,0,q=>pot(q,.063,.119,steel))
  }),
  prop('pots','panne','Stekepanne med glasslokk',4.08,7.542,low,hob,p=>pot(p,.092,.065,ink,true)),
  prop('pots','liten-gryte','Liten stålgryte',4.128,7.389,low,hob,p=>{
    bowl(p,0,0,.043,.052,steel)
    p.cord(steel,.003,[[-.009,.045,.041],[-.009,.044,.145],[.009,.044,.145],[.009,.045,.041]])
  }),
  prop('pots','stor-gryte','Stor gryte med stållokk',4.315,7.501,mid,hob,p=>pot(p,.114,.136,steel)),
  prop('pots','former','Ildfaste former, kurver og kjøkkenvekt',4.05,7.497,mid,hob,p=>{
    for(let i=0;i<2;i++) {
      const x=-.067,z=-.017,w=.145-i*.04,d=.152-i*.041,y=.031*i
      p.slab(cream,x,y,z,w,.006,d,.016)
      for(const k of [-1,1]) {
        p.slab(bone,x+k*w*.48,y,z,.006,.042,d)
        p.slab(bone,x,y,z+k*d*.48,w,.042,.006)
      }
      for(let j=-3;j<=3;j++) p.slab(mint,x+j*.012,y+.006,z,.004,.001,d-.024)
    }
    for(let i=0;i<3;i++) p.place(.076,.022*i,0,q=>bowl(q,0,0,.068-.009*i,.059,i===1?cream:bone))
    p.slab(mint,-.066,0,.091,.13,.016,.051,.006)
    p.slab(ink,-.066,.016,.091,.046,.001,.022)
    p.ball(teal,-.02,.017,.093,.005,.001,.005)
  }),
  prop('pots','kniver','Kokkekniver og liten skrellekniv',4.105,7.39,high,hob,p=>{
    p.place(.024,0,0,q=>knife(q))
    p.place(-.021,0,.036,q=>knife(q,steel),[0,0,0],[.8,.8,.66])
  }),
  prop('pots','saks','Kjøkkensaks',4.086,7.473,high,hob,p=>{
    for(const k of [-1,1]){
      p.loop(ink,k*.017,.006,.062,.014,.031,.005)
      p.place(k*.005,.003+.002*k,0,q=>q.slab(steel,0,0,-.023,.008,.003,.133),[0,-k*.12,0])
    }
    p.tin(gold,0,.006,.007,.006,.003)
  }),
  prop('pots','pizzahjul','Pizzahjul',4.09,7.552,high,hob,p=>{
    p.tin(steel,0,0,-.055,.04,.004,24)
    p.loop(bone,0,.002,-.055,.04,.04,.001)
    p.slab(steel,0,.005,-.025,.011,.004,.076)
    p.tin(cream,0,.01,-.055,.006,.003)
    p.slab(ink,0,0,.063,.021,.016,.107,.008)
    p.loop(steel,0,.006,.127,.009,.012,.003)
  }),
  prop('pots','visp','Visp og kjøkkentang',4.098,7.629,high,hob,p=>{
    for(const k of [-1,1]) p.slab(coral,k*.024,0,0,.013,.01,.216,.006)
    p.slab(ink,0,.001,.05,.021,.015,.118,.009)
    for(let i=0;i<4;i++) p.place(0,.021,0,q=>{
      q.cord(steel,.0017,[[0,0,.006],[-.024,0,-.079],[0,0,-.101],[.024,0,-.079],[0,0,.006]])
    },[0,0,.785*i])
  }),
  prop('pots','moser','Potetmoser, øse og hullsleiv',4.342,7.499,high,hob,p=>{
    p.slab(ink,.056,0,.023,.141,.023,.023,.01)
    for (const k of [-1,1]) p.cord(steel,.003,[[-.012,.013,.023],[-.046,.013,.023+k*.04],[-.123,.013,.023+k*.04]])
    for(let j=-3;j<=3;j++) p.slab(steel,-.091+j*.01,.011,.023,.004,.005,.081)
    p.ball(steel,-.082,.024,-.063,.038,.019,.038)
    for(let j=0;j<7;j++) p.ball(ink,-.082+.021*Math.cos(.9*j),.041,-.063+.021*Math.sin(.9*j),.003,.001,.003,8)
    p.slab(steel,.027,.013,-.063,.191,.012,.014)
    p.slab(cocoa,.092,.012,-.063,.087,.022,.024)
  }),
]

const paper = baseUnits.paper.shelves
export const drawers = [
  prop('paper','bakepapir','Bakepapir og folie',4.251,6.443,paper[0],hob,p=>{
    for(let i=0;i<5;i++){
      const x=(i-2)*.083
      p.slab([teal,mint,blue,ochre,bone][i],x,0,0,.074,.064,.341)
      p.slab(cream,x,.064,0,.049,.001,.204)
      for(let j=-3;j<=3;j++) p.slab(cocoa,x,.065,.022*j,.032,.001,.004)
    }
  }),
  prop('paper','brett','Hvitt brett',3.991,6.445,paper[0],hob,p=>{
    p.slab(bone,0,0,0,.308,.01,.118,.018)
    for(const k of [-1,1]) p.slab(cream,0,.008,k*.056,.306,.015,.006)
  }),
  prop('paper','underlag','Korkunderlag og kuler av filt',4.153,6.447,paper[1],hob,p=>{
    for(let i=0;i<2;i++) {
      p.slab(i?wood:0xc68957,.029*i,.014*i,.102,.216,.014,.147,.022)
      p.tin(cocoa,.087+.029*i,.014*i+.014,.153,.008,.001)
    }
    for(let j=0;j<3;j++) for(let i=0;i<6+6*j;i++){
      const a=Math.PI*2*i/(6+6*j),r=.03*(j+1)
      p.ball(i%3?ink:0x514952,r*Math.sin(a),.016,-.095+r*Math.cos(a),.016,.016,.016,8)
    }
  }),
  prop('cutlery','bestikk','Bestikkskuff med gafler, skjeer og kniver',4.183,5.925,baseUnits.cutlery.shelves[2],hob,p=>{
    p.slab(wood,0,0,0,.442,.009,.47,.015)
    for (const s of [-1,1]) p.slab(wood,s*.216,.009,0,.009,.052,.462)
    for (const z of [-.23,-.012,.23]) p.slab(wood,0,.009,z,.439,.052,.008)
    for (const x of [-.074,.074]) p.slab(wood,x,.009,.106,.008,.052,.23)
    for(let j=-1.5;j<=1.5;j++) p.slab(wood,.086*j,.009,-.119,.007,.052,.211)
    for(let i=0;i<6;i++){
      const x=(i%3-1)*.04,y=.01+Math.floor(i/3)*.011
      spoon(p,-.146+x,y,.105,true)
      spoon(p,x,y,.105,false)
      p.place(.146+x,y,.104,q=>knife(q,cream),[0,0,0],[.88,.72,.72])
    }
    for(let i=-2;i<=2;i++) for(let j=0;j<3;j++){
      p.place(.086*i+.014*(j-1),.01+.008*j,-.113,q=>spoon(q,0,0,0,i%2===0),[0,-.06*j,0],[.75,.74,.73])
    }
  }),
]
