export type CharacterId = 'doctor' | 'receptionist' | 'riya' | 'patient_m' | 'waiting_elder';

export interface CharacterDesign {
  id: CharacterId;
  name: string;
  gender: 'female' | 'male';
  skinColor: string;
  skinShadow: string;
  cheekColor: string;
  hairColor: string;
  hairStyle: 'doctorSaltPepper' | 'receptionistBun' | 'wavyBob' | 'shortStubble' | 'elderHair';
  topColor: string;
  topAccent: string;
  bottomColor: string;
  shoeColor: string;
  hasGlasses?: boolean;
  isDoctor?: boolean;
  shoulderHalf: number;
}

export const CHARACTER_DESIGNS: Record<CharacterId, CharacterDesign> = {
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
    isDoctor: true,
    shoulderHalf: 46,
  },
  receptionist: {
    id: 'receptionist',
    name: 'Neha',
    gender: 'female',
    skinColor: '#E5AE87',
    skinShadow: '#CE9268',
    cheekColor: '#F08B82',
    hairColor: '#1F1E26',
    hairStyle: 'receptionistBun',
    topColor: '#0D9488',
    topAccent: '#CCFBF1',
    bottomColor: '#1E293B',
    shoeColor: '#334155',
    shoulderHalf: 35,
  },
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
    shoulderHalf: 35,
  },
  patient_m: {
    id: 'patient_m',
    name: 'Rohit',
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
    shoulderHalf: 42,
  },
  waiting_elder: {
    id: 'waiting_elder',
    name: 'Meera',
    gender: 'female',
    skinColor: '#CE8E66',
    skinShadow: '#B5754E',
    cheekColor: '#E3827A',
    hairColor: '#374151',
    hairStyle: 'elderHair',
    topColor: '#E5A335',
    topAccent: '#FFF4DA',
    bottomColor: '#7C2D12',
    shoeColor: '#78350F',
    hasGlasses: true,
    shoulderHalf: 36,
  },
};
