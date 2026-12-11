export type CharacterId = 'riya' | 'priya' | 'jiya' | 'bill' | 'doctor';

export interface CharacterDesign {
  id: CharacterId;
  name: string;
  gender: 'female' | 'male';
  skinColor: string;
  skinShadow: string;
  cheekColor: string;
  hairColor: string;
  hairStyle: 'wavyBob' | 'highBun' | 'ponytailGlasses' | 'shortStubble' | 'doctorSaltPepper';
  topColor: string;
  topAccent: string;
  bottomColor: string;
  shoeColor: string;
  identityColor: string;
  hasGlasses?: boolean;
  hasEarrings?: boolean;
  isDoctor?: boolean;
  shoulderWidth: number;
}

export const CHARACTER_DESIGNS: Record<CharacterId, CharacterDesign> = {
  riya: {
    id: 'riya',
    name: 'Riya',
    gender: 'female',
    skinColor: '#EBB48C',
    skinShadow: '#D89B71',
    cheekColor: '#F38B82',
    hairColor: '#2B1D18',
    hairStyle: 'wavyBob',
    topColor: '#F1685A',
    topAccent: '#FFDCD6',
    bottomColor: '#31497A',
    shoeColor: '#F8FAFC',
    identityColor: '#F1685A',
    hasEarrings: true,
    shoulderWidth: 84,
  },
  priya: {
    id: 'priya',
    name: 'Priya',
    gender: 'female',
    skinColor: '#DDA076',
    skinShadow: '#C7865B',
    cheekColor: '#EC867C',
    hairColor: '#191B24',
    hairStyle: 'highBun',
    topColor: '#E5A335',
    topAccent: '#FFF4DA',
    bottomColor: '#1D6B75',
    shoeColor: '#8B5A3C',
    identityColor: '#E5A335',
    hasEarrings: true,
    shoulderWidth: 86,
  },
  jiya: {
    id: 'jiya',
    name: 'Jiya',
    gender: 'female',
    skinColor: '#CB8B63',
    skinShadow: '#B3734C',
    cheekColor: '#E47B73',
    hairColor: '#31201A',
    hairStyle: 'ponytailGlasses',
    topColor: '#7C5CBA',
    topAccent: '#EDE6FA',
    bottomColor: '#2E3A4D',
    shoeColor: '#3B4252',
    identityColor: '#7C5CBA',
    hasGlasses: true,
    shoulderWidth: 84,
  },
  bill: {
    id: 'bill',
    name: 'Arjun',
    gender: 'male',
    skinColor: '#D29268',
    skinShadow: '#BA7950',
    cheekColor: '#DC7D70',
    hairColor: '#1C222B',
    hairStyle: 'shortStubble',
    topColor: '#268CAE',
    topAccent: '#185A73',
    bottomColor: '#C4A57B',
    shoeColor: '#334155',
    identityColor: '#268CAE',
    shoulderWidth: 102,
  },
  doctor: {
    id: 'doctor',
    name: 'Dr. Sharma',
    gender: 'male',
    skinColor: '#D6986E',
    skinShadow: '#BE7F56',
    cheekColor: '#DC8377',
    hairColor: '#242A34',
    hairStyle: 'doctorSaltPepper',
    topColor: '#FFFFFF',
    topAccent: '#38BDF8',
    bottomColor: '#1E3A5F',
    shoeColor: '#1E293B',
    identityColor: '#0072BC',
    isDoctor: true,
    shoulderWidth: 108,
  },
};
