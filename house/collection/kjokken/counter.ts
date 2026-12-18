import { prop, hob, cream, bone, cocoa, ink, gold, steel, wood, coral, blue, mint, teal, plum, ochre } from './form'
import { jar, bottle, bowl } from './groceries'
import { knife } from './utensils'

export const counter = [
  prop('hobCounter','sleiver','Krukke med tresleiver',4.363,7.377,.915,hob,p=>{
    p.turn(cream,0,0,0,[[0,0],[.049,0],[.054,.009],[.054,.147],[.049,.147],[.049,.009],[0,.009]],22)
    for(let i=0;i<4;i++) p.place((i-1.5)*.012,.011,.016*(i%2?1:-1),q=>{
      const c=[wood,cocoa,wood,0xcdbbdd][i]
      q.tin(c,0,0,0,.005,.201,10)
      if(i===2) q.slab(c,0,.196,0,.036,.061,.008)
      else q.ball(c,0,.219,0,.018,.037,.007)
    },[i%2?.2:-.22,0,(1.5-i)*.075])
    p.cord(gold,.003,[[0,.116,-.054],[0,.168,-.055],[0,.17,.054],[0,.113,.056]])
  }),
  prop('hobCounter','salt','Olje, salt og pepper på brett',4.197,7.375,.915,hob,p=>{
    p.slab(cream,0,0,0,.102,.012,.144,.009)
    p.place(0,.012,-.036,q=>bottle(q,0,0,.028,.219,0xc9c875,cream,blue,blue))
    for(const s of [-1,1]) p.place(s*.024,.012,.038,q=>jar(q,0,0,.021,.104,s===1?bone:ink,steel,cream))
    p.loop(coral,0,.014,.002,.022,.022,.002)
  }),
  prop('hobCounter','grytekluter','Grytekluter med julemotiv',4.001,7.381,.915,hob,p=>{
    for(let i=0;i<2;i++) p.place(0,i*.01,0,q=>{
      q.slab(coral,0,0,0,.127,.009,.155,.015)
      q.slab(cream,0,.002,0,.124,.008,.152,.015)
      q.loop(cream,.057,.005,-.074,.01,.016,.002)
      q.ball(ink,0,.01,0,.024,.001,.03)
      q.ball(bone,0,.011,.009,.022,.001,.023)
      q.ball(wood,0,.013,-.005,.009,.002,.008)
      q.ball(coral,0,.012,-.026,.025,.001,.017)
      q.ball(cream,.019,.013,-.042,.008,.002,.008)
    },[0,.07*i,0])
  }),
  prop('hobCounter','papirholder','Kjøkkenrull på svart stativ',4.334,6.565,.915,hob,p=>{
    p.loop(ink,0,.004,0,.075,.075,.004)
    p.slab(ink,0,.001,0,.147,.005,.007)
    p.cord(ink,.003,[[-.011,.003,0],[-.011,.32,0],[0,.336,0],[.011,.32,0],[.011,.003,0]])
    p.turn(bone,0,.006,0,[[.016,0],[.042,0],[.042,.225],[.016,.225],[.016,0]],24)
    p.loop(wood,0,.231,0,.016,.016,.0016)
    p.slab(cream,.02,.008,.04,.039,.222,.002)
  }),
  prop('hobCounter','hjerte','Hjertefjøl med liten kniv',4.106,6.518,.915,hob,p=>{
    for(const k of [-1,1]) p.tin(wood,k*.045,0,-.034,.057,.015,22)
    p.place(0,0,.011,q=>q.slab(wood,0,0,0,.145,.015,.145,.018),[0,Math.PI/4,0])
    p.place(0,.015,-.004,q=>knife(q),[0,-.32,0],[.62,.64,.58])
  }),
  prop('hobCounter','brodfjol','Brødfjøl med riller',4.135,6.126,.915,hob,p=>{
    p.slab(cocoa,0,0,0,.343,.012,.263,.026)
    for(let i=-7;i<=7;i++) p.slab(i%2?wood:0xf5cb92,0,.011,i*.017,.345-.0012*i*i,.013,.014,.005)
  }),
  prop('hobCounter','kniv','Brødkniv',4.133,6.202,.939,hob-.29,p=>knife(p)),
  prop('hobCounter','ostehovel','Ostehøvel og smørkniv',4.134,6.068,.939,hob-.1,p=>{
    p.slab(wood,-.033,0,.047,.022,.016,.116,.01)
    p.slab(steel,-.033,.005,-.019,.016,.005,.056)
    p.slab(steel,-.033,.005,-.063,.063,.005,.063,.014)
    p.slab(ink,-.033,.01,-.051,.046,.0008,.005)
    p.slab(bone,.031,0,0,.017,.008,.161,.007)
    p.slab(bone,.035,0,-.05,.026,.008,.068,.011)
  }),
  prop('hobCounter','brod','Brødskiver i pose',4.357,6.288,.915,hob,p=>{
    for(let i=-3;i<=3;i++) {
      p.slab(0xc47c45,i*.016,0,0,.015,.094,.106,.006)
      p.slab(cream,i*.016,.005,0,.0155,.084,.092,.005)
    }
    p.cord(mint,.002,[[0,0,.054],[0,.092,.054],[0,.096,0],[0,.092,-.054],[0,0,-.054]])
    p.loop(cream,0,.104,0,.02,.012,.003)
  }),
  prop('hobCounter','pepperkakeformer','Skål med utstikkere og rød kopp',4.286,5.812,.915,hob,p=>{
    bowl(p,0,0,.091,.071,cream)
    for(let j=0;j<4;j++) p.place(.036*Math.sin(j*1.57),.044,.036*Math.cos(j*1.57),q=>{
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5
        q.place(.019*Math.sin(a),0,.019*Math.cos(a),r=>r.slab(steel,0,0,0,.018,.033,.001),[0,a+(i%2?.68:-.68),0])
      }
    },[.36,j,.19])
    p.place(.01,0,.144,q=>bowl(q,0,0,.039,.064,plum))
  }),
  prop('hobCounter','gront-lokk','Liten boks med grønt lokk',4.386,5.952,.915,hob,p=>jar(p,0,0,.03,.103,cream,teal)),
]

export const hood = [
  prop('hood','krydder','Krydderglass på ventilatoren',4.034,7.026,1.734,hob,p=>{
    for(let i=0;i<8;i++) for(let j=0;j<2;j++) {
      const c=[cocoa,0x965029,0x924534,0xcb5731,0x806442,0xb98b63,ochre,0x6d633d][(i+3*j)%8]
      jar(p,(i-3.5)*.062,(j-.5)*.067,.026,.119-.014*((i+j)%3),c,i%3?ink:teal,ink)
    }
  }),
  prop('hood','krydderkurv','Rillet kurv med småposer',4.128,7.349,1.734,hob,p=>{
    p.turn(steel,0,0,0,[[0,0],[.041,0],[.056,.081],[.052,.081],[.039,.003],[0,.003]],18)
    for(let i=0;i<18;i++) p.place(0,0,0,q=>q.cord(ink,.0012,[[.041,0,0],[.056,.081,0]]),[0,i*Math.PI/9,0])
    for(let i=-2;i<=2;i++) p.place(0,.006,i*.012,q=>q.slab(cream,0,0,0,.063,.107,.006),[.09*i,0,.05*i])
  }),
  prop('hood','vitaminer','Vitaminbokser',4.136,6.693,1.734,hob,p=>{
    jar(p,0,.04,.034,.106,teal,steel,bone)
    jar(p,0,-.043,.038,.121,cream,blue,ochre)
  }),
  prop('hood','huskeliste','Huskeliste med magnetpenn',4.132,7.021,1.919,hob,p=>{
    p.slab(cream,0,0,0,.098,.19,.002)
    for(let i=0;i<7;i++) p.slab(i===6?coral:steel,-.008,.025+i*.022,.001,.061+i%3*.008,.002,.001)
    p.slab(ink,0,.082,.006,.136,.009,.009)
    p.slab(steel,.054,.082,.006,.03,.01,.01)
  }),
]
