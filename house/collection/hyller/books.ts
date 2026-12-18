import { enamel, model, Parts } from './mesh'

const covers = [0x234e74,0xe6c35d,0xfff0df,0x335870,0xcb4a34,0xdd8081,0x903635,
  0xfff3dd,0x58699a,0x323565,0xb54238,0x712834,0xefe6b8,0x2e313b,0x282739,0xdd6435,0xfff0dd,0xe5ba55]

export function books(n:number) {
  return model(() => {
    const p = new Parts()
    for(let i=0;i<n;i++){
      const x = (i-(n-1)/2)*.024
      const w = .018+.004*(i%2)
      const h = .235+.035*Math.sin(i*1.8)-.003*i
      const d = .172+.019*Math.cos(i*2)
      const c = covers[i]
      const tilt = i >= 13 ? -.015 * (i-12) : 0
      p.place([x,Math.abs(Math.sin(tilt))*w/2,0],[0,0,tilt], () => {
        p.box(0xffebc8,[0,h/2,0],[w-.003,h-.006,d-.005])
        for(const s of [-1,1]) p.box(c,[s*(w-.0016)/2,h/2,0],[.0016,h,d])
        p.box(c,[0,h/2,d/2],[w,h,.012],.004)
        const foil = [2,7,12,16,17].includes(i) ? 0x443751 : 0xffdc87
        for(const y of [.08,.89]) p.box(foil,[0,h*y,d/2+.006],[w*.74,.002,.001])
        for(let j=0;j<5;j++) p.box(foil,[0,h*(.28+j*.097),d/2+.006],[.004,.012-.002*(j%3),.001])
        p.bead(foil,[0,h*.79,d/2+.006],.004)
      })
    }
    return p.group()
  })
}

export const thinBooks = model(() => {
  const p = new Parts()
  for(let i=0;i<2;i++){
    p.box(0xc63d29,[0,.006+i*.012,0],[.174,.012,.19],.002)
    p.box(0xffedcb,[0,.006+i*.012,.095],[.116,.004,.001])
  }
  p.box(0xfee8bb,[0,.024,0],[.164,.001,.18])
  for(let i=0;i<4;i++) p.oval(covers[i],[.04*Math.cos(i*2),.025,.04*Math.sin(i*2)],[.024,.001,.025])
  return p.group()
})

export const bottle = model(() => {
  const p = new Parts()
  p.turn(0x96959b,[[0,.0001],[0,.035],[.003,.039],[.14,.039],[.156,.035],[.169,.026],
    [.188,.026],[.189,.03],[.196,.03],[.197,.024],[.178,.024],[.178,.0001]])
  for(let i=0;i<180;i++) {
    const a = i*2.4
    p.bead(i%3 ? 0xdedbdd : 0xffe1ac,[.039*Math.cos(a),.01+i*.00073,.039*Math.sin(a)],.0015)
  }
  return p.group(enamel)
})
