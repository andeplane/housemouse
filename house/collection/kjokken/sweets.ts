import { prop, sink, cream, gold, ochre, cocoa, plum, coral, bone } from './form'
import { wallUnits } from './layout'

const shelf = wallUnits.coffee.shelves[2]

// Leave space between the loose sweets and the tin for individual pickups.
export const sweets = [
  prop('coffee','fisk','Rød godterifisk',2.612,7.873,shelf,sink,p=>{
    const red = 0xde1837, ruby = 0xb50e32, light = 0xff634d
    // Tapered gummy body, forked tail, fluted fins and embossed scales.
    p.place(.005,.012,0,q=>{
      q.turn(red,0,0,0,[[0,-.019],[.004,-.018],[.009,-.014],[.011,-.008],[.0115,-.002],
        [.010,.005],[.006,.013],[.004,.018],[.002,.020],[0,.021]],20,.53)
    },[0,0,-Math.PI/2])
    for (const s of [-1,1]) {
      p.place(.027,.012+s*.004,0,q=>q.ball(red,0,0,0,.009,.0042,.003,16),[0,0,s*.55])
      p.cord(light,.00068,[[.021,.012,0],[.027,.012+s*.004,.0029],[.032,.012+s*.007,.0015]])
      p.place(.008,.012+s*.010,0,q=>q.ball(red,0,0,0,.006,.0028,.0027),[0,0,-s*.28])
      p.ball(ruby,-.006,.015,s*.0054,.0021,.0021,.00095)
      p.ball(cream,-.0065,.0156,s*.0063,.0007)
      p.cord(ruby,.00052,[[-.012,.01,s*.0028],[-.009,.0086,s*.0045],[-.007,.0098,s*.005]])
      p.cord(light,.00062,[[-.002,.019,s*.004],[0,.012,s*.0061],[-.002,.006,s*.0047]])
      for (let a=0; a<3; a++) for (let b=-1; b<=1; b++) {
        const x=.003+a*.004, y=.012+b*.0039, z=s*(.0061-.00036*a-.00056*Math.abs(b))
        p.cord(0xfb443e,.00045,[[x,y-.0017,z],[x+.0017,y,z],[x,y+.0017,z]])
      }
    }
    p.ball(0xffad88,-.005,.0218,.002,.0035,.00072,.00085)
  }),
  prop('coffee','drops','Surt drops',2.61,7.933,shelf,sink,p=>{
    p.ball(ochre,0,.011,0,.014,.011,.011,20)
    p.place(0,.011,0,q=>{
      for (const s of [-1,0,1]) q.loop(cream,0,s*.004,0,.011-.0004*Math.abs(s),.011-.0004*Math.abs(s),.00082)
    },[0,0,1.22])
    p.ball(bone,-.006,.019,.005,.003,.001,.001)
  }),
  prop('coffee','sjokoladeegg','Sjokoladeegg',2.602,8.007,shelf,sink,p=>{
    p.turn(coral,0,0,0,[[0,0],[.01,.001],[.018,.008],[.021,.018],[.021,.027]],24)
    p.turn(bone,0,0,0,[[.021,.026],[.020,.035],[.017,.044],[.012,.051],[.007,.055],[0,.056]],24)
    p.loop(0xffb982,0,.026,0,.021,.021,.0007,16)
    for (let i=-1;i<=1;i++) p.ball([0x69c5ea,coral,ochre][i+1],.009*i,.035,.019-.002*Math.abs(i),.004,.0047,.0016)
    p.ball(cream,-.008,.016,.019,.002,.003,.001)
  }),
  prop('coffee','sjokolade','Sjokolade i gullfolie',2.591,8.124,shelf,sink,p=>{
    p.slab(gold,0,0,0,.116,.002,.054)
    p.slab(0x51252b,0,.002,0,.114,.008,.052)
    for (let i=0;i<4;i++) for (const z of [-.0126,.0126]) {
      const x = (i-1.5)*.028
      p.slab(cocoa,x,.009,z,.026,.006,.023,.0035)
      p.slab(0x87422c,x,.014,z,.018,.0016,.015,.002)
      p.ball(cocoa,x,.0158,z,.005,.0009,.0027)
    }
    p.slab(plum,.035,0,0,.05,.018,.057,.004)
    p.slab(gold,.012,.001,0,.006,.0185,.057)
    p.ball(cream,.036,.018,0,.013,.0009,.017)
    p.ball(cocoa,.036,.019,0,.007,.001,.009)
  }),
]
