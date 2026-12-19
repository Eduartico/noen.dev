// The hangar: one picture per vehicle and paint, assets/garage/<id>-<paint>.webp (2560 wide) and -1280.webp.
// `scaled` = shrunk to fit the hangar. `pick` names the choice when it is not a paint.
export const garage = [
  { id: 'atte', name: 'AT-TE', paints: [['republic', 'Republic'], ['104th', '104th Wolfpack']] },
  { id: 'atot', name: 'AT-OT', paints: [['republic', 'Republic']] },
  { id: 'spha', name: 'SPHA-T', scaled: true, paints: [['tan', 'Tan'], ['tan-a', 'Light tan'], ['grey', 'Grey']] },
  { id: 'utat', name: 'UT-AT', paints: [['republic', 'Republic']] },
  { id: 'jugg', name: 'Juggernaut', scaled: true, paints: [['republic', 'Republic']] },
  { id: 'atap', name: 'AT-AP', paints: [['republic', 'Republic']] },
  { id: 'tx130', name: 'TX-130', paints: [['332nd', '332nd'], ['14th', '14th Panda'], ['plain', 'Plain']] },
  { id: 'av7', name: 'AV-7', paints: [['republic', 'Republic']] },
  { id: 'isp', name: 'ISP speeder', paints: [['republic', 'Republic']] },
  { id: 'atrt', name: 'AT-RT', paints: [['332nd', '332nd'], ['212th', '212th'], ['212th-geo', '212th Geonosis'], ['327th', '327th'], ['501st', '501st'], ['ryloth', 'Ryloth'], ['blank', 'Blank']] },
  { id: 'barc', name: 'BARC speeder', paints: [['default', 'Republic'], ['red', 'Red'], ['blank', 'Blank']] },
  { id: 'aat', name: 'AAT', pick: 'Version', paints: [['standard', 'Standard'], ['heavy', 'Heavy']] },
  { id: 'laat', name: 'LAAT/i', paints: [['republic', 'Republic'], ['plo', 'Plo\'s Bros'], ['guard', 'Coruscant Guard'], ['muun', 'Muunilinst 10'], ['cream', 'Cream']] },
  { id: 'laatc', name: 'LAAT/c', scaled: true, paints: [['republic', 'Republic']] },
  { id: 'nu', name: 'Nu-class shuttle', paints: [['republic', 'Republic']] },
  { id: 'z95', name: 'Z-95', paints: [['republic', 'Republic']] },
  { id: 'ywing', name: 'Y-wing', paints: [['yellow', 'Yellow'], ['republic', 'Republic']] },
  { id: 'arc170', name: 'ARC-170', paints: [['republic', 'Republic']] },
];
