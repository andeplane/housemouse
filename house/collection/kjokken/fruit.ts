import { prop, hob, type Form, cream, cocoa, ink, ochre, coral, sage, mint, teal, gold, wood, plum } from './form'
import { bottle, bowl } from './groceries'

function citrus(p: Form,lemon=false) {
  const r=lemon?.033:.034
  p.ball(lemon?0xffe234:0xff9524,0,.03,0,r,.03,lemon?.044:r,20)
  if (lemon) for (const s of [-1,1]) p.ball(ochre,0,.03,s*.042,.008,.007,.009)
  p.ball(0xd57e24,0,.059,0,.008,.0018,.008)
  for(let i=0;i<5;i++) p.place(0,.061,0,q=>q.ball(0x657741,0,0,.003,.002,.0015,.004,8),[0,i*1.257,0])
  p.ball(0x815229,0,.062,0,.0023,.003,.0023)
  p.ball(0xffdb80,-.011,.052,lemon?.022:.019,.003,.002,.0025,8)
}

export const fruit = [
  prop('hobCounter','fruktfat','Fruktfat med klementiner, kiwi og sukkererter',4.202,7.554,.915,hob,p=>{
    bowl(p,0,0,.111,.067,cream)
    p.loop(mint,0,.065,0,.109,.109,.003,16)
    for (let i=0;i<6;i++) {
      const a=i*Math.PI/3
      p.place(.067*Math.sin(a),.031,.067*Math.cos(a),q=>citrus(q))
    }
    p.place(0,.011,0,q=>citrus(q))
    p.ball(0xad7945,.04,.108,.017,.031,.029,.039,16)
    p.ball(cocoa,.04,.108,.055,.008,.007,.002)
    p.place(.037,.094,-.054,q=>{
      q.slab(0x80ac66,0,0,0,.086,.009,.052,.008)
      for (let i=0;i<3;i++) {
        q.ball(0xadc755,0,.009,.014*(i-1),.041,.007,.008)
        for (let k=-2;k<=2;k++) q.ball(0xbdd763,.013*k,.014,.014*(i-1),.006,.004,.005,8)
      }
      q.slab(teal,0,.018,-.018,.049,.001,.019)
      q.slab(cream,0,.019,-.018,.026,.0005,.002)
    },[.24,.24,-.18])
  }),
  prop('hobCounter','klementin','Klementin',4.15,7.581,1.006,hob,p=>citrus(p)),
  prop('hobCounter','sitron','Sitron',4.24,7.607,1.006,hob,p=>citrus(p,true)),
  prop('hobCounter','paprika','Spisspaprika og tomater i kurv',3.981,7.57,.915,hob,p=>{
    p.slab(sage,0,0,0,.154,.011,.19,.018)
    for (const side of [-1,1]) {
      p.slab(mint,side*.074,.01,0,.007,.025,.177)
      p.slab(mint,0,.01,side*.09,.147,.025,.007)
      p.place(.03*side,.036,-.062,q=>{
        q.turn(side<0?0xc83234:coral,0,0,0,[[0,0],[.018,.002],[.026,.015],[.024,.063],[.015,.11],[.004,.148],[0,.152]],16,.9)
        q.cord(teal,.006,[[0,.008,0],[.003,-.012,0],[.009,-.019,0]])
        q.cord(0xff9262,.0016,[[.014,.023,-.02],[.014,.059,-.018],[.01,.087,-.016]])
      },[1.57,side*.06,0])
      for(let i=-1;i<2;i++) p.ball(i?0xd73d32:0xb8292c,side*.054,.028,i*.049,.017,.017,.017)
    }
  }),
  prop('hobCounter','saft','Tre mørke flasker ved frukten',4.387,7.55,.915,hob,p=>{
    bottle(p,-.069,0,.032,.272,0x302434,ink,ink,gold)
    bottle(p,0,0,.031,.253,plum,mint,teal,coral)
    bottle(p,.069,0,.032,.283,0x3b2933,ink,ink,wood)
  }),
]
