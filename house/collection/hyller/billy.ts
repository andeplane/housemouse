import { model, Parts } from './mesh'

export const billy = model(() => {
  const p = new Parts(), white = 0xfffaed, milk = 0xf5efdf, steel = 0xbcb6ac
  p.box(milk, [0, 1.04, -.154], [.778, 1.93, .012])
  p.box(0xd9cdb6, [0, .03, .124], [.736, .06, .022], .002)
  for (const top of [.082, .356, .61, .926, 1.309, 1.591, 2.02]) {
    p.box(white, [0, top - .011, .002], [top === 2.02 ? .782 : .74, .022, .32], .002)
  }
  const wings = new Parts()
  for (const s of [-1, 1]) {
    p.box(white, [s * .38, .999, 0], [.02, 1.998, .32], .002)
    for (let i = 0; i < 58; i++) {
      const y = .11 + .032 * i
      for (const z of [-.1, .116]) p.bead(0xb9ae98, [s * .37, y, z], .0022)
    }
    // Both doors open ninety degrees.
    wings.box(milk, [s * .379, .486, .357], [.022,.817,.383], .003)
    for (const z of [.187, .527]) wings.box(white, [s * .395,.486,z], [.012,.816,.041], .002)
    for (const y of [.103,.869]) wings.box(white,[s * .395,y,.357],[.012,.051,.302],.002)
    for (const y of [.165,.806]) {
      wings.box(steel, [s * .364,y,.162], [.014,.036,.081], .003)
      wings.box(0x87837e, [s * .357,y,.169], [.012,.025,.031], .004)
    }
    wings.box(steel, [s * .409,.763,.524], [.018,.059,.012], .004)
  }
  const root = p.group()
  const doors = wings.group()
  doors.name='bookcase-doors'
  return root.add(doors)
})

export const boards: [number,number,number,number,number,number][] = [
  [-.39,.39,.075,2.005,-.16,-.148],
  [-.39,-.37,0,2,-.16,.16], [.37,.39,0,2,-.16,.16],
  [-.401,-.368,.077,.895,.165,.549], [.368,.401,.077,.895,.165,.549],
  [-.368,.368,0,.06,.113,.135],
]
for (const top of [.082, .356, .61, .926, 1.309, 1.591, 2.02]) {
  const width = top === 2.02 ? .391 : .37
  boards.push([-width,width,top-.022,top,-.16,.162])
}


// Closed version for the home scene.
export function closedBookcase(){
  const root=billy()
  const wings=root.getObjectByName('bookcase-doors')!
  wings.removeFromParent()
  const p=new Parts()
  for(const side of [-1,1]){
    const x=side*.194
    p.box(0xf5efdf,[x,.486,.175],[.383,.817,.022],.003)
    for(const edge of [-.168,.168])p.box(0xfffaed,[x+edge,.486,.19],[.041,.816,.012],.002)
    for(const y of [.103,.869])p.box(0xfffaed,[x,y,.19],[.302,.051,.012],.002)
    p.box(0xbcb6ac,[side*.028,.763,.204],[.013,.059,.019],.004)
  }
  const doors=p.group()
  doors.name='bookcase-doors'
  return root.add(doors)
}
