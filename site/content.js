// Editable site content. Everything here is proposed or sample copy until the company confirms it.
export const industries = [
  ['Homes and apartments', 'Many small rooms, each with water, waste, heating and power, and a buyer waiting for the keys.'],
  ['Offices and shops', 'Fit-out dates tied to leases, often with neighbours trading next door.'],
  ['Schools and public buildings', 'Term dates that cannot move, and high standards for safety and access.'],
  ['Water, power and drainage', 'Trenches, diversions and live services, planned so that supplies stay on.'],
  ['Roads and bridges', 'Traffic management, short closures and work in all weathers.'],
  ['Refurbishment', 'Old buildings that do not match their drawings, and often people still inside.'],
];

export const projects = [
  { img: 'apartments.jpg', title: 'Five-storey apartment building', industry: 'Homes and apartments', text: 'New building managed from groundworks to handover on a tight town site.', problem: 'No room to store materials on site', answer: 'Deliveries timed to the hour and lifted straight to the floor', spec: [['Storeys', '5'], ['Programme', '52 weeks'], ['Frame', 'Steel']], alt: 'Apartment building under construction with a tower crane and scaffolding' },
  { img: 'trench.jpg', title: 'Shared services trench', industry: 'Water, power and drainage', text: 'Drain, water main and power ducts laid together in one open trench.', problem: 'Three trades needed the same ground', answer: 'One trench, a set order, inspected before backfill', spec: [['Services', '3'], ['Drain', '100 mm'], ['Excavations', '1']], alt: 'Open trench with a grey drain, blue water pipe and orange power ducts' },
  { img: 'firstfix.jpg', title: 'First-fix pipes and wiring', industry: 'Homes and apartments', text: 'Plumbing and electrical first fix run floor by floor behind the frame.', problem: 'Trades getting in each other\'s way', answer: 'Each floor handed from plumber to electrician on a set day', spec: [['Floors', '5'], ['Trades', '2'], ['Inspections', 'Every floor']], alt: 'Close view of blue water pipes and orange cables inside a steel-framed building' },
  { img: 'bridge.jpg', title: 'Access footbridge', industry: 'Roads and bridges', text: 'A steel crossing brought to site in three bolted sections.', problem: 'No crane access from one bank', answer: 'Sections launched from the other side', spec: [['Span', '24 m'], ['Structure', 'Warren truss'], ['Finish', 'Painted']], alt: 'Steel truss footbridge' },
];

// The 52-week sample build. at = pin position, show = week to jump to, cam = yaw, pitch, distance, target x, target y
export const WEEKS = 52;
export const buildStages = {
  ground: { name: 'Groundworks', from: 0, to: 9, show: 9, at: [-3.5, -.4, 2.6], cam: [-.35, .42, 14, -1, .1], text: 'The trench is dug and the services go in one at a time: the drain first, then the water main, then the power ducts.', checks: ['Existing services located before digging', 'Drain fall checked and tested', 'Trench inspected before backfill'] },
  base: { name: 'Foundations', from: 7, to: 12, show: 12, at: [2.2, .2, .4], cam: [-.6, .5, 17, -.4, .4], text: 'Concrete pads take the load of each column. The ground slab ties them together and seals in the pipes below.', checks: ['Ground checked against the investigation report', 'Pipe positions checked before the pour', 'Concrete deliveries booked and tested'] },
  frame: { name: 'Frame and floors', from: 12, to: 28, show: 26, at: [-3.6, 4.5, .3], cam: [-.55, .24, 23, 0, 2.5], text: 'The crane lifts columns, beams and floors one storey at a time. This is the critical path: a lost week here moves the finish.', checks: ['Lifting plan agreed', 'Columns plumb before the next floor', 'Edge protection up before anyone follows'] },
  pipes: { name: 'Plumbing first fix', from: 23, to: 35, show: 34, layer: 'pipes', at: [-2.6, 2.6, .05], cam: [-.3, .1, 16, -.8, 2.5], text: 'Waste stacks and water risers climb through the building, then branch out to each room while the walls are still open.', checks: ['Holes through floors agreed with the frame team', 'Pressure test before boarding over', 'Photographs taken of hidden pipework'] },
  wires: { name: 'Wiring first fix', from: 26, to: 38, show: 37, layer: 'wires', at: [-.3, 3.6, .05], cam: [-.25, .1, 16, -.4, 2.5], text: 'Cables follow one floor behind the plumbers. They run along trays at ceiling level and drop to each socket and switch.', checks: ['Socket and light positions signed off', 'Cables kept clear of pipes', 'Circuits labelled and tested'] },
  walls: { name: 'Walls and windows', from: 35, to: 47, show: 45, at: [1.6, 1.6, .6], cam: [-.5, .2, 23, 0, 2.4], text: 'The outside closes up from the ground. Once a floor is weathertight, inside finishes can start on it.', checks: ['First-fix inspection passed on that floor', 'Windows ordered early enough', 'Weathertight date agreed with finishing trades'] },
  hand: { name: 'Handover', from: 47, to: 52, show: 52, at: [-2.2, 5.6, -2], cam: [.5, .26, 25, 0, 2.2], text: 'The crane and scaffold leave, the outside is finished and the last snags are closed. Then the keys and records change hands.', checks: ['Snag list closed', 'Test certificates and manuals complete', 'Client shown how everything works'] },
};

export const insights = [
  ['Why pipes go in before cables', 'The order of trades on a floor, and what happens when it goes wrong.', 'Site'],
  ['How to read a building programme', 'A short guide to bars, links and the critical path for people paying for the work.', 'Planning'],
  ['What to send with a quotation request', 'Six pieces of information that make a first price far more accurate.', 'Projects'],
];

// Drain gradients. Minimum falls for a 100 mm foul drain are from Approved Document H, Table 6 (England).
export const falls = {
  steep: { name: '1 in 40', n: 40, text: 'Drops 250 mm over 10 m. The flattest recommended for a 100 mm foul drain with a low flow, under 1 litre a second.' },
  right: { name: '1 in 80', n: 80, text: 'Drops 125 mm over 10 m. The flattest recommended for a 100 mm foul drain with a higher flow and at least one toilet connected.' },
  flat: { name: '1 in 200', n: 200, text: 'Drops only 50 mm over 10 m. Too flat for a 100 mm foul drain: water runs off, solids stay behind and the drain blocks. Dig it up and relay it.' },
};
