/** Cabinet edges use depth = -Z. Heights mark the top of each support surface. */
export const wallUnits = {
  crockery:     {d:[5.67,6.201],  shelves:[1.538], hinge:'left'},
  oils:        {d:[6.201,6.732], shelves:[1.538,1.89,2.12], hinge:'left'},
  electronics: {d:[6.732,7.263], shelves:[1.538,1.744,1.966,2.138], hinge:'right'},
  containers:   {d:[7.263,7.794], shelves:[1.538,1.833,2.109], hinge:'left'},
  coffee:       {d:[7.794,8.325], shelves:[1.538,1.787,2.029,2.197], hinge:'right'},
} as const

export const baseUnits = {
  food:       {d:[6.97,7.685], x:[2.32,2.875], shelves:[.14,.52,.73], fronts:2, slide:.45},
  appliances:  {d:[7.685,8.325],x:[2.32,2.875], shelves:[.14,.58], fronts:1, slide:0},
  cutlery:   {d:[5.67,6.18],  x:[3.905,4.46], shelves:[.14,.394,.647], fronts:3, slide:-.45},
  paper:     {d:[6.18,6.71],  x:[3.905,4.46], shelves:[.14,.394,.647], fronts:3, slide:-.45},
  pots:    {d:[7.32,7.678], x:[3.905,4.46], shelves:[.14,.394,.647], fronts:3, slide:-.45},
} as const

export const fridge = {
  d:[7.715,8.276], x:[4.014,4.415],
  shelves:[.16,.407,.652,.925,1.168,1.385,1.649,1.867],
  trays:[.68,1.017,1.339,1.76],
  hinge:[3.852,0,-8.291], openYaw:-Math.PI/2,
} as const

export type Zone = keyof typeof wallUnits | keyof typeof baseUnits |
  'fridge' | 'door' | 'sinkCounter' | 'hobCounter' | 'hood' | 'shelving'
