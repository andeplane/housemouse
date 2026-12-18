import { model, Parts, cloth, enamel, tau } from './mesh'

const fur = 0xfff8e9, black = 0x25202a, gold = 0xeabe5c

export const crown = model(() => {
  const p = new Parts(), trim = new Parts()
  // Velvet cap with a recessed lining and six soft folds under the bands.
  for (const inside of [false,true]) {
    p.rings(inside ? 0x701c30 : 0xaf1d36, 12, 36, (i,a) => {
      const t = (inside ? 11-i : i) * 1.567/11
      const r = (.102 - (inside ? .012 : 0) + .004*Math.sin(3*a)**2)*Math.cos(t)
      return [r*Math.cos(a), .027 + (inside ? .101 : .116)*Math.sin(t), r*Math.sin(a)]
    })
  }
  p.turn(fur,[[0,.087],[0,.101],[.005,.108],[.029,.109],[.038,.105],[.04,.092],[0,.087]],undefined,32)
  for(let i=0;i<17;i++) {
    const a = i*tau/17
    p.oval(black,[.108*Math.sin(a),.019+.005*Math.sin(4*a),.108*Math.cos(a)],
      [.006,.009,.002],8,[0,a,.35*Math.sin(a*7)])
  }
  trim.rings(gold,7,72,(i,a)=>{
    const peak = ((1-Math.cos(6*a))/2)**3
    const t = [0,.02,.95,1,1,.03,0][i]
    const r = .105 + t*(.006+.012*peak) - (i>3 ? .004 : 0)
    return [r*Math.cos(a),.031+t*(.044+.066*peak),r*Math.sin(a)]
  })
  for(let i=0;i<6;i++){
    const a = tau*i/6
    trim.oval(gold,[.121*Math.sin(a),.146,.121*Math.cos(a)],[.013,.013,.013],12)
    trim.rings(gold,16,8,(j,b)=>{
      const u = j*Math.PI/30
      const r = .104*Math.cos(u)+.002*Math.cos(b)
      const dx = -.008*Math.sin(b)
      return [r*Math.sin(a)+dx*Math.cos(a),.027+.118*Math.sin(u)+.002*Math.cos(b),
        r*Math.cos(a)-dx*Math.sin(a)]
    })
  }
  trim.oval(gold,[0,.15,0],[.012,.012,.012],12)
  return p.group(cloth).add(trim.mesh(enamel))
})

export const frame = model(() => {
  const p = new Parts(), navy = 0x222c54
  p.box(0xc7b597,[0,.088,-.007],[.216,.176,.006],.003)
  for(const s of [-1,1]) {
    p.box(navy,[s*.092,.089,0],[.034,.178,.02],.007)
    p.box(navy,[0,.089+s*.073,0],[.214,.032,.021],.006)
  }
  p.oval(navy,[0,.173,0],[.1,.023,.011],24)
  for(let i=0;i<60;i++){
    const x = .09*Math.sin(i*37)
    p.bead(fur,[x,(i%2 ? .016 : .171)+.009*Math.cos(i*17),.011],i%9 ? .0008 : .002)
  }
  // Orbit badge and shooting star.
  p.oval(0x354e94,[-.075,.168,.011],[.03,.03,.006],20)
  p.cord(fur,Array.from({length:16},(_,i): [number,number,number] => {
    const a = tau*i/16
    return [-.075+.021*Math.cos(a),.168+.014*Math.cos(a)+.009*Math.sin(a),.0175]
  }),.0009,20,true)
  p.cord(0xdc543c,[[-.102,.154,.019],[-.071,.167,.019],[-.042,.19,.019]],.0016)
  p.bead(fur,[-.076,.168,.02],.004)
  for (let i=0;i<7;i++) {
    p.box(i%2 ? 0xc67e54 : 0xa05c42,[.095,.042+i*.016,.019],[.017,.0018,.002],0,[0,0,i%2 ? .88 : -.88])
  }
  for (const y of [.055,.11,.133]) p.box(black,[.105,y,.025],[.01,.005,.002])
  // Astronaut, shuttle, orbital station and launch tower.
  p.box(fur,[-.093,.091,.019],[.029,.051,.017],.003)
  p.oval(fur,[-.089,.092,.029],[.017,.024,.014],14)
  p.oval(fur,[-.088,.127,.029],[.016,.017,.016],14)
  p.oval(0xaebdcb,[-.085,.129,.04],[.012,.011,.006],12)
  for(const s of [-1,1]){
    p.cord(fur,[[-.088+s*.007,.076,.028],[-.086+s*.01,.056,.03],[-.087+s*.01,.029,.03]],.007)
    p.cord(fur,[[-.088+s*.011,.104,.029],[-.088+s*.02,.094,.03],[-.088+s*.029,.085,.033]],.006)
    p.oval(black,[-.088+s*.029,.085,.033],[.006,.007,.006])
    p.oval(fur,[-.086+s*.01,.028,.034],[.007,.006,.01])
    for(let i=0;i<3;i++) p.bead(i ? black : 0xbd3429,[-.086+s*.004,.098-i*.006,.043],.0024)
    p.box(0x67759a,[.065+s*.014,.168,.019],[.021,.012,.004],.001,[0,0,.3])
  }
  p.box(fur,[.065,.168,.02],[.006,.03,.005],.002,[0,0,.3])
  p.box(0xb36749,[.095,.095,.014],[.008,.123,.008])
  p.oval(fur,[.105,.094,.018],[.007,.068,.008])
  p.print(fur,[.018,.023,.018],[[-.016,0],[.02,-.015],[.018,-.004],[.023,.018]], [0,0,-.27])
  p.oval(fur,[.019,.023,.02],[.028,.006,.004],12,[0,0,-.27])
  p.oval(black,[.003,.027,.023],[.004,.003,.002])
  return p.group()
})

export const owl = model(() => {
  const p = new Parts()
  p.oval(0x9eb998,[0,.143,0],[.142,.143,.113],22)
  for(const s of [-1,1]){
    p.oval(0x528276,[s*.13,.128,0],[.035,.089,.043],12,[0,0,.21*s])
    p.oval(0x9eb998,[s*.079,.243,0],[.032,.065,.036],12,[0,0,-s*.55])
    p.oval(gold,[s*.043,.016,.04],[.034,.016,.042])
    p.oval(fur,[s*.052,.175,.096],[.056,.065,.021],16)
    p.oval(black,[s*.052,.175,.116],[.016,.023,.007],12)
    p.oval(fur,[s*.052-.004,.182,.123],[.004,.004,.002])
  }
  p.oval(gold,[0,.139,.118],[.017,.022,.021])
  return p.group(cloth)
})

export const plant = model(() => {
  const p = new Parts()
  p.turn(0xc58b5b,[[0,.001],[0,.051],[.003,.053],[.097,.072],[.103,.067],[.098,.001]])
  for(let i=0;i<9;i++){
    const a = i*tau/9
    p.oval(i%3 ? 0x487766 : 0x96b666,[.037*Math.sin(a),.148+.017*Math.sin(i*13),.037*Math.cos(a)],
      [.023,.061,.013],10,[.71*Math.cos(a),0,-.71*Math.sin(a)])
  }
  return p.group()
})
