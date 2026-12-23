// All editable site content. Everything here is proposed or sample copy until the company confirms it.
const S = (d, extra = '') => `<svg viewBox="0 0 320 200" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">${d}<g class="hot">${extra}</g></svg>`;
const range = n => Array.from({ length: n }, (_, i) => i);

export const services = [
  ['Mechanical engineering', 'Machines, mechanisms, bearings and drives, sized by calculation and drawn for manufacture.', 'Layouts, load cases, detail drawings',
    S(`<circle cx="160" cy="100" r="82"/><circle cx="160" cy="100" r="62"/><circle cx="160" cy="100" r="30"/><circle cx="160" cy="100" r="17"/><path d="M60 100H260M160 5V195" stroke-dasharray="14 4 3 4" opacity=".6"/>`, range(9).map(i => `<circle cx="${160 + 46 * Math.cos(i * .698)}" cy="${100 + 46 * Math.sin(i * .698)}" r="13"/>`).join(''))],
  ['Electrical engineering', 'Power distribution, control panels and motor circuits, from single-line diagram to test sheet.', 'Schematics, panel layouts, cable schedules',
    S(`<path d="M30 30H290M70 30V60M160 30V60M250 30V60M70 90V118M160 90V118M250 90V118"/><path d="M70 90L58 62M160 90L148 62M250 90L238 62"/><path d="M62 118h16v26H62zM152 118h16v26h-16zM242 118h16v26h-16zM70 144v14M160 144v14M250 144v14"/>`, `<circle cx="70" cy="174" r="16"/><circle cx="160" cy="174" r="16"/><circle cx="250" cy="174" r="16"/><path d="M63 180v-11l7 8 7-8v11M153 180v-11l7 8 7-8v11M243 180v-11l7 8 7-8v11"/>`)],
  ['Civil and structural engineering', 'Steelwork, foundations and supports that carry plant, people and weather.', 'Structural models, connection design, general arrangements',
    S(`<path d="M20 140H300M50 70H270M20 140L50 70L80 140L110 70L140 140L160 70L180 140L210 70L240 140L270 70L300 140"/><path d="M12 158l8-18 8 18zM292 158l8-18 8 18zM5 164h30M285 164h30"/>`, `<path d="M160 18v44M153 50l7 13 7-13M20 185H300M20 179v12M300 179v12"/>`)],
  ['Industrial automation', 'Robot cells, conveyors and control logic for work that must be repeatable.', 'Cell layouts, control philosophy, safety functions',
    S(`<path d="M60 180h70v-16H60zM78 164l6-26h22l6 26"/><circle cx="95" cy="126" r="13"/><path d="M88 115L122 52l16 9-32 61"/><circle cx="132" cy="50" r="12"/><path d="M141 41l68 16-4 17-68-14"/><circle cx="212" cy="67" r="9"/><path d="M208 76v20M216 76v20M200 96h24M200 96v14M224 96v14"/><path d="M160 150h140M160 162h140"/>`, `<path d="M196 112h32v38h-32zM252 122h28v28h-28zM95 126A98 98 0 0 1 190 30" stroke-dasharray="4 5"/>`)],
  ['Manufacturing and fabrication', 'Machined, welded and formed parts, planned around the process that will make them.', 'Process plans, weld maps, inspection sheets',
    S(`<path d="M50 40h110v16h-44v88h44v16H50v-16h44V56H50z"/><path d="M190 160h90V60h-18v82h-72z"/>`, `<path d="M94 56l-14 0 14 14M116 56h14l-14 14M94 144H80l14-14M116 144h14l-14-14M262 142h-16l16-16"/><path d="M246 126l-30-46h-26"/>`)],
  ['CAD and 3D modelling', 'Parametric models that stay tied to their drawings as the design changes.', 'STEP and native models, drawing packs',
    S(`<path d="M160 24l78 44v66l-78 44-78-44V68z"/><path d="M160 112V178M160 112l78-44M160 112L82 68"/><ellipse cx="160" cy="68" rx="34" ry="19"/>`, `<path d="M254 72v66M248 72h12M248 138h12M76 146l72 41M72 152l7-11M145 193l7-11"/>`)],
  ['Product development', 'From a stated need to a prototype that can be tested and then made in quantity.', 'Concepts, prototypes, test reports',
    S(`<ellipse cx="160" cy="28" rx="46" ry="13"/><path d="M114 28v10c0 7 21 13 46 13s46-6 46-13V28"/><ellipse cx="160" cy="132" rx="56" ry="16"/><path d="M104 132v32c0 9 25 16 56 16s56-7 56-16v-32M160 51v16M160 100v16" />`, `<ellipse cx="160" cy="80" rx="38" ry="10"/><path d="M122 80v8c0 6 17 10 38 10s38-4 38-10v-8"/>`)],
  ['Engineering consultancy', 'Independent review of a design, a failure or a decision that is about to cost money.', 'Design reviews, failure reports, options papers',
    S(`<path d="M40 20V170H295"/><path d="M40 150C100 148 120 60 160 52S240 60 285 34"/><path d="M40 160C120 156 150 120 190 112S250 104 285 100" opacity=".55"/>`, `<path d="M160 52V170" stroke-dasharray="5 5"/><circle cx="160" cy="52" r="8"/>`)],
  ['Technical project management', 'One programme, one risk list and one person answering for both.', 'Programmes, risk registers, change control',
    S(`<path d="M30 20V180M95 20V180M160 20V180M225 20V180M290 20V180" opacity=".35"/><path d="M36 34h70v16H36zM86 66h84v16H86zM196 130h60v16h-60z"/><path d="M106 42h14v24M170 74h12v24M226 114h14v16"/>`, `<path d="M150 98h76v16h-76zM268 150l12 12-12 12-12-12z"/>`)],
  ['Maintenance and asset management', 'Condition checks and planned work that find wear before it finds you.', 'Asset registers, maintenance plans, condition data',
    S(`<path d="M20 100H300" opacity=".4"/><path d="M20 100${range(56).map(i => `L${20 + i * 3.6} ${(100 + (i % 2 ? 1 : -1) * (5 + i * .22)).toFixed(1)}`).join('')}"/>`, `<path d="M221 100${range(21).map(i => `L${221 + i * 3.8} ${(100 + (i % 2 ? 1 : -1) * (18 + i * 3)).toFixed(1)}`).join('')}"/><path d="M221 30V170" stroke-dasharray="5 5"/>`)],
];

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

export const process = [
  ['Brief', 'Agree what the thing must do, what limits it and how success is measured.', 'Signed-off requirements'],
  ['Concept', 'Compare a few real options on cost, risk and time, then choose one.', 'Options paper and layout'],
  ['Detail design', 'Calculate, model and draw until nothing is left to guess on the shop floor.', 'Model, drawings, parts list'],
  ['Build', 'Make, assemble and inspect against the drawing at each stage.', 'Inspection records'],
  ['Test', 'Prove it does what the brief said, with the client in the room.', 'Test certificates'],
  ['Handover', 'Install, train and pass over everything needed to run and maintain it.', 'Manuals and as-built drawings'],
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
