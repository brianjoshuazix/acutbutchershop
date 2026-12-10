export const blockCuts = {
  ribeye: {
    label: 'Ribeye', title: 'THE RIBEYE.', tag: 'BEEF · BUILT FOR THE GRILL',
    text: 'A marbled classic. Get a little closer to the texture, the cut, and the craft behind the counter.',
    note: 'A little patience. A lot of flavor.',
    features: ['Rich marbling', 'Hand-cut craft', 'Grill-night favorite'],
    points: [
      { label: 'THE MARBLING', text: 'Fine ribbons of fat run through the cut.', position: [-.7,.65,-.35] },
      { label: 'THE FAT EDGE', text: 'A thin rim follows the edge of the steak.', position: [.18,.55,.6] },
    ],
  },
  sausage: {
    label: 'Sausages', title: 'LINKED BY CRAFT.', tag: 'HOUSE-MADE · DAILY VARIETY',
    text: 'A closer look at a butcher’s counter favorite. Ask the shop which house-made links are in the case today.',
    note: 'Made here. Shared everywhere.',
    features: ['House-made variety', 'Fresh from the case', 'Ask for today’s links'],
    points: [
      { label: 'THE LINKS', text: 'A study of the classic curved sausage link.', position: [-.5,.55,-.25] },
      { label: 'THE CASING', text: 'The casing gives each link its shape.', position: [.35,.5,.5] },
    ],
  },
  sandwich: {
    label: 'Sandwich', title: 'STACKED WITH GOOD.', tag: 'LUNCH · A CUT ABOVE',
    text: 'A little lunch inspiration, layer by layer. Find the real sandwiches, ingredients, and prices on the shop’s menu.',
    note: 'Your lunch break. Upgraded.',
    features: ['Baguette inspiration', 'Layers worth a look', 'Meet the lunch menu'],
    points: [
      { label: 'BETWEEN BREAD', text: 'A baguette-style model inspired by the sandwich counter.', position: [-.65,1.6,-.1] },
      { label: 'THE LAYERS', text: 'Bread, sliced filling, cheese, and greens.', position: [.3,.8,.35] },
    ],
  },
};

export function getInitialCut() {
  const cut = new URLSearchParams(window.location.search).get('cut');
  return Object.hasOwn(blockCuts, cut) ? cut : 'ribeye';
}
