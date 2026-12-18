import { prop, sink, bone, cream, steel, ochre, cocoa, blue, coral, plum, sage, rose, wood, teal, ink, mint, gold } from './form'
import { bottle, can, carton, jar, packet, bowl } from './groceries'
import { baseUnits } from './layout'

const [lower, middle, upper] = baseUnits.food.shelves
export const groceries = [
  prop('food','mel','Mel, sukker og gryn',2.514,7.168,lower,sink,p=>{
    const colors = [wood,blue,cream,coral,ochre,bone]
    for (let i=0;i<6;i++) {
      const x=(i%3-1)*.095,z=i<3?-.06:.057
      if (i===0 || i===2) carton(p,x,z,.087,.212,.104,colors[i],cocoa)
      else packet(p,x,z,.103,.224-.018*i,colors[i],i%2?cream:coral)
    }
    p.place(0,0,.16,q=>packet(q,0,0,.167,.146,ochre,cocoa))
  }),
  prop('food','bakevarer','Bakevarer, småposer og sukkerskål',2.597,7.486,lower,sink,p=>{
    for(let i=0;i<3;i++) carton(p,-.091+.093*i,-.128,.082,.151,.103,[bone,wood,cream][i],coral)
    jar(p,.093,.004,.048,.169,wood,coral)
    for(let i=0;i<3;i++) packet(p,-.09,.01+i*.065,.112,.174-.012*i,[rose,plum,coral][i],cream)
    bowl(p,.071,.131,.071,.072,cream)
    p.tin(bone,.071,.049,.131,.054,.009)
    p.cord(steel,.003,[[.07,.059,.131],[.036,.127,.119],[.026,.161,.115]])
    p.ball(steel,.07,.06,.131,.014,.004,.021)
  }),
  prop('food','hermetikk','Hermetikk, syltetøy og glass',2.579,7.461,middle,sink,p=>{
    for (let row=0;row<4;row++) for (let i=0;i<4;i++) {
      const x=(i-1.5)*.094,z=(row-1.5)*.111
      const j=i+row*4, c=[0xb5392e,0x882449,cocoa,0xce7830][(j+row)%4]
      if (j%3===0) can(p,x,z,.039,.107+.012*(j%2),c)
      else if(j===7) bottle(p,x,z,.031,.171,cocoa,ink,gold)
      else {
        const checked=j===5||j===10
        const h=.112+.016*(j%4)
        jar(p,x,z,.039,h,c,checked?cream:[sage,ochre,ink,bone][i],cream)
        if (checked) for(let k=0;k<8;k++) p.place(x,h,z,q=>q.slab(coral,0,0,.031,.014,.001,.016),[0,k*Math.PI/4,0])
      }
    }
  }),
  prop('food','pasta','Makaroni, poser og poseklype',2.577,7.138,middle,sink,p=>{
    carton(p,-.05,-.139,.111,.165,.107,0x9d3022,cream)
    carton(p,.061,-.163,.089,.159,.079,sage,bone)
    packet(p,-.06,.012,.11,.138,ochre)
    packet(p,.06,-.026,.102,.14,cream,teal)
    packet(p,.027,.126,.148,.143,0xb53270)
    p.slab(ochre,.027,.139,.126,.104,.018,.022)
    p.loop(ochre,.027,.158,.126,.014,.011,.003)
  }),
  prop('food','poser','Fryseposer i åpnede esker',2.739,7.379,upper,sink,p=>{
    for (const side of [-1,1]) {
      const c=side===1?rose:teal,z=.064*side
      p.slab(cream,0,0,z,.397,.009,.111)
      for(const k of [-1,1]) {
        p.slab(k===1?c:bone,k*.168,.008,z,.061,.056,.111)
        p.slab(c,0,.006,z+k*.054,.303,.048,.004)
      }
      p.place(0,.032,z,q=>q.tin(c,0,-.145,0,.025,.29),[0,0,Math.PI/2])
      p.place(0,.056,z,q=>{
        q.slab(c,0,0,0,.221,.002,.064)
        for(let i=-2;i<=2;i++) q.slab(cream,i*.039,.002,0,.003,.0007,.06)
      },[.17,.112*side,0])
    }
  }),
  prop('food','ruller','Ruller og romdelt skuffeinnsats',2.481,7.193,upper,sink,p=>{
    p.slab(mint,0,0,0,.352,.006,.204)
    for(let i=0;i<=4;i++) p.slab(cream,(i-2)*.086,.004,0,.004,.062,.201)
    for(let i=0;i<4;i++) p.place((i-1.5)*.086,.036,0,q=>{
      q.tin([ochre,sage,plum,bone][i],0,-.095,0,.03,.19)
      q.tin(wood,0,.094,0,.016,.002)
    },[Math.PI/2,0,0])
  }),
  prop('food','strikkboks','Boks med strikker',2.489,7.454,upper,sink,p=>{
    p.tin(0x98acb2,0,0,0,.047,.039)
    p.tin(cocoa,0,.039,0,.044,.001)
    p.loop(cream,0,.04,0,.046,.046,.002)
    for(let i=0;i<10;i++) p.place(.004*Math.sin(i),.043+.002*i,0,
      q=>q.loop([gold,wood,ochre,cream][i%4],0,0,0,.037,.021,.00155,9),[.18,i*1.777,.15])
  }),
  prop('food','strikk','Løs strikk',2.558,7.58,upper,sink+.32,p=>{
    p.cord(0xe8a645,.002,[[-.04,.003,.001],[-.028,.006,-.017],[.015,.002,-.018],
      [.038,.003,-.005],[.025,.003,.018],[.003,.002,.014],[-.021,.002,.019]],true,9)
  }),
  prop('food','pose','Brettet grønn pose',2.424,7.581,upper,sink,p=>{
    for(let i=0;i<4;i++) p.slab(i%2?0xa7ca69:0xcde89f,0,.005*i,0,.091,.006,.094,.008)
    p.loop(sage,-.02,.014,.046,.014,.016,.002)
    p.loop(sage,.02,.014,.046,.014,.016,.002)
  }),
]
