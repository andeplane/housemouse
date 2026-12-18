import { plush } from './form'

const leaf = 0xb4cb51, jade = 0x518968, sky = 0x819bb9, denim = 0x385988
const ink = 0x263240

// Tiny figure with a rounded silhouette.
export const makeWindowFigure = plush('Den lille vindusfiguren', (fur, trim) => {
  fur.oval(sky, [0, .086, 0], [.027, .036, .021], undefined, 18)
  fur.oval(denim, [0, .059, 0], [.028, .019, .021])
  for (const s of [-1, 1]) {
    fur.oval(denim, [s*.016, .035, 0], [.014,.029,.018], [0,0,.1*s], 16)
    fur.oval(0xc88245, [s*.018, .009, .005], [.014,.009,.02])
    fur.oval(leaf, [s*.032,.081,.001], [.009,.022,.01], [-.12,0,s*.28])
    fur.oval(sky, [s*.025,.101,0], [.012,.014,.012], [0,0,s*.31])
    trim.cord(denim, .003, [[s*.015,.068,.015],[s*.014,.095,.018],[s*.014,.113,.007],[s*.014,.109,-.011],[s*.015,.063,-.016]], 10)
    trim.oval(0xffcc5d, [s*.014,.084,.021], [.002,.002,.001], undefined, 8)
  }
  fur.oval(denim, [0,.072,.016], [.019,.017,.006])
  fur.oval(leaf, [0,.135,.002], [.029,.032,.028], undefined, 22)
  fur.oval(jade, [0,.154,-.002], [.031,.021,.03], undefined, 20)
  fur.oval(0x428062, [0,.147,.02], [.03,.005,.018], [-.12,0,0], 18)
  for (const s of [-1, 1]) {
    trim.oval(ink, [s*.01,.138,.028], [.003,.004,.002], undefined, 12)
    trim.oval(0xfff6d8, [s*.01-.001,.139,.03], [.001,.001,.0005], undefined, 8)
  }
  fur.oval(0xa3bb41, [0,.132,.029], [.006,.004,.004])
  trim.cord(ink, .0013, [[-.009,.127,.027],[0,.124,.028],[.009,.127,.027]])
})
