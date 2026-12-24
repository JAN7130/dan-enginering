// All editable site content. Everything here is proposed or sample copy until the company confirms it.
export const industries = [
  ['Manufacturing', 'Uptime, changeover and guarding on lines that cannot stop for long.'],
  ['Energy and utilities', 'Pressure, temperature and access, with outages planned months ahead.'],
  ['Construction and infrastructure', 'Structures, lifting and temporary works, coordinated with everyone else on site.'],
  ['Transport', 'Weight, fatigue and maintainability over a long service life.'],
  ['Water and process', 'Pumps, pipework and corrosion, in plant that runs day and night.'],
  ['Food and drink', 'Cleanable design, drainage and materials that suit washdown.'],
];

export const projects = [
  { img: 'bridge.jpg', title: 'Access footbridge', industry: 'Construction and infrastructure', text: 'A steel truss crossing delivered to site in three bolted sections.', problem: 'No crane access from one bank', answer: 'Sections launched from the other side', spec: [['Span', '24 m'], ['Structure', 'Warren truss'], ['Finish', 'Painted']], alt: 'Rendered steel truss footbridge' },
  { img: 'robot.jpg', title: 'Robot handling cell', industry: 'Manufacturing', text: 'A six-axis arm moving parts between a conveyor and a machine.', problem: 'Manual lifting set the pace of the line', answer: 'One cell serving both stations', spec: [['Axes', '6'], ['Payload', '20 kg'], ['Guarding', 'Fenced']], alt: 'Rendered industrial robot arm beside a conveyor' },
  { img: 'skid.jpg', title: 'Duty and standby pump skid', industry: 'Water and process', text: 'Two pumps, valves and pipework built and tested on one frame.', problem: 'A short shutdown to swap old plant', answer: 'Tested off site, connected at four flanges', spec: [['Pumps', '2'], ['Pipework', 'DN150'], ['Connections', '4']], alt: 'Rendered twin pump skid with blue pipework' },
];

export const parts = {
  nose: ['Inlet nose', 'Turns incoming air smoothly outward onto the first row of blades.', 'Aluminium, painted'],
  rotor1: ['First-stage rotor', '22 twisted blades. The twist keeps the air meeting each blade at a good angle from hub to tip, where the speed is much higher.', 'Forged aluminium'],
  stator: ['Stator', '16 fixed vanes that straighten the swirl left by the first rotor, so the second can do useful work.', 'Fabricated steel'],
  rotor2: ['Second-stage rotor', '28 blades add a second pressure rise. The count differs from the stator so blade passes do not line up and add to noise.', 'Forged aluminium'],
  casing: ['Casing', 'Holds a small, even gap around the blade tips. Shown with a cut-away for inspection.', 'Rolled and machined steel'],
  shaft: ['Shaft', 'Stepped so that each part slides on to its own seat and stops at a shoulder. The key carries torque.', 'Ground alloy steel'],
  bearing: ['Ball bearing', '13 balls in a cage between two hardened races. Carries the shaft and locates it lengthwise.', 'Bearing steel'],
  housing: ['Rear housing', 'Eight ribs take bearing load out to the bolted flange without adding much weight.', 'Cast iron'],
  bolts: ['Flange bolts', '16 hexagon-head bolts clamp the housing to the casing.', 'High-tensile steel'],
};

export const insights = [
  ['How tight should that tolerance be?', 'What each extra decimal place does to cost, and how to tell when it is worth paying for.', 'Design'],
  ['Reading a general arrangement drawing', 'A short guide for people who approve drawings but did not train as engineers.', 'Guides'],
  ['What to send with a quotation request', 'Six pieces of information that make a first price far more accurate.', 'Projects'],
];

// ISO 286 limits in micrometres for a 25 mm nominal diameter
export const fits = {
  slide: { name: 'Running fit', code: 'H7/g6', shaft: [-20, -7], text: 'The shaft always turns freely. Clearance is between 7 and 41 µm.' },
  locate: { name: 'Locating fit', code: 'H7/k6', shaft: [2, 15], text: 'It may be a hair loose or a hair tight: 19 µm clearance to 15 µm interference. Assembled with light taps.' },
  press: { name: 'Press fit', code: 'H7/p6', shaft: [22, 35], text: 'The shaft is always larger than the hole, by 1 to 35 µm. It is pressed in and stays put.' },
};
