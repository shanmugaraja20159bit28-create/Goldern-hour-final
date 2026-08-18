import { FirstAidGuide, Hospital, IncidentState } from '../types';

export const INITIAL_INCIDENT: IncidentState = {
  id: 'GS-1024',
  incidentId: 'GS-1024',
  timestamp: '10:42 AM',
  locationName: 'NH-44 & Main Street Junction, Madurai',
  location: 'NH-44 & Main Street Junction, Madurai',
  coordinates: { lat: 9.9252, lng: 78.1198 },
  injuredCount: '2',
  victims: '2',
  hasUnconscious: true,
  unconscious: true,
  hasHeavyBleeding: true,
  heavyBleeding: true,
  sceneStatus: 'traffic',
  sceneSafety: 'traffic',
  priority: 'High',
  status: 'alert_sent',
};

export const FIRST_AID_GUIDES: Record<string, FirstAidGuide> = {
  'HEAVY BLEEDING': {
    id: 'guide-bleeding',
    name: 'Heavy Bleeding',
    category: 'HEAVY BLEEDING',
    icon: 'water_drop',
    subtitle: 'Immediate action is required to prevent excessive blood loss.',
    steps: [
      {
        stepNumber: 1,
        icon: 'front_hand',
        title: 'Apply Pressure',
        description:
          'Press hard directly on the wound with a clean cloth, sterile dressing, or your hands if nothing else is available.',
      },
      {
        stepNumber: 2,
        icon: 'personal_injury',
        title: 'Secure Bandage',
        description:
          'Wrap a bandage tightly over the dressing to maintain pressure. Do not remove the initial dressing if blood seeps through; add more on top.',
      },
      {
        stepNumber: 3,
        icon: 'airline_seat_flat',
        title: 'Lay Patient Down',
        description:
          'Help the person lie down. If possible, elevate their legs or the bleeding part to reduce blood flow and prevent shock.',
      },
      {
        stepNumber: 4,
        icon: 'phone_in_talk',
        title: 'Keep Pressing & Wait',
        description:
          'Do not let go of the pressure. Wait for emergency services to arrive. Keep the person calm and warm.',
        isCritical: true,
      },
    ],
  },
  CPR: {
    id: 'guide-cpr',
    name: 'Cardiopulmonary Resuscitation (CPR)',
    category: 'CPR',
    icon: 'cardiology',
    subtitle: 'Hands-only CPR can double or triple chances of survival.',
    steps: [
      {
        stepNumber: 1,
        icon: 'accessibility',
        title: 'Check Responsiveness',
        description:
          'Tap shoulders firmly and shout "Are you OK?". Look for normal chest rise or breathing sounds.',
      },
      {
        stepNumber: 2,
        icon: 'call',
        title: 'Call 112 / 911',
        description:
          'Instruct a specific bystander to call Emergency 112 immediately and fetch an AED if available in the building.',
      },
      {
        stepNumber: 3,
        icon: 'favorite',
        title: '30 Chest Compressions',
        description:
          'Place hands in center of chest. Push hard and fast (5-6 cm deep) at 100-120 beats per minute (to the beat of "Stayin Alive").',
        isCritical: true,
      },
      {
        stepNumber: 4,
        icon: 'air',
        title: '2 Rescue Breaths (If Trained)',
        description:
          'Tilt head back, lift chin, pinch nose, and deliver 2 gentle breaths. If untrained, continue continuous chest compressions.',
      },
    ],
  },
  UNCONSCIOUS: {
    id: 'guide-unconscious',
    name: 'Unconscious / Fainting',
    category: 'UNCONSCIOUS',
    icon: 'airline_seat_flat',
    subtitle: 'Keep airway open and prevent choking during emergency response.',
    steps: [
      {
        stepNumber: 1,
        icon: 'airline_seat_flat_angled',
        title: 'Recovery Position',
        description:
          'If breathing normally, roll the person onto their side. Bend top knee to stabilize position and prevent rolling.',
      },
      {
        stepNumber: 2,
        icon: 'hearing',
        title: 'Clear Airway',
        description:
          'Tilt head gently backward to keep airway open. Check mouth for vomit, food, or dentures blocking breathing.',
      },
      {
        stepNumber: 3,
        icon: 'block',
        title: 'DO NOT Give Food/Water',
        description:
          'Never feed liquids or medicines to an unconscious person as this can cause fatal airway aspiration.',
        isCritical: true,
      },
      {
        stepNumber: 4,
        icon: 'timelapse',
        title: 'Monitor Breathing',
        description:
          'Continuously observe chest rise every 30 seconds until the medical response unit arrives.',
      },
    ],
  },
  FRACTURE: {
    id: 'guide-fracture',
    name: 'Bone Fracture / Dislocation',
    category: 'FRACTURE',
    icon: 'format_h4',
    subtitle: 'Immobilize injured limbs to prevent nerve and vessel damage.',
    steps: [
      {
        stepNumber: 1,
        icon: 'pan_tool',
        title: 'Immobilize the Limb',
        description:
          'Keep the injured area completely still. Support above and below the fracture site with rolled towels or splints.',
      },
      {
        stepNumber: 2,
        icon: 'ac_unit',
        title: 'Apply Cold Compress',
        description:
          'Apply an ice pack wrapped in a clean cloth for 15-20 minutes to reduce swelling and ease intense pain.',
      },
      {
        stepNumber: 3,
        icon: 'do_not_disturb',
        title: 'Do Not Realign Bone',
        description:
          'Never attempt to push protruding bone fragments back or straighten crooked joints manually.',
        isCritical: true,
      },
      {
        stepNumber: 4,
        icon: 'medical_services',
        title: 'Treat for Shock',
        description:
          'Keep the person warm with a blanket or jacket and reassure them until transport arrives.',
      },
    ],
  },
  BURNS: {
    id: 'guide-burns',
    name: 'Thermal & Chemical Burns',
    category: 'BURNS',
    icon: 'local_fire_department',
    subtitle: 'Immediate cooling prevents deeper tissue thermal destruction.',
    steps: [
      {
        stepNumber: 1,
        icon: 'water',
        title: 'Cool with Cool Running Water',
        description:
          'Hold burned area under cool running tap water for at least 20 minutes. Never use ice or icy water.',
      },
      {
        stepNumber: 2,
        icon: 'remove_circle_outline',
        title: 'Remove Constrictive Items',
        description:
          'Carefully remove rings, watches, and tight clothing around the burn before swelling begins. Do not peel stuck clothes.',
      },
      {
        stepNumber: 3,
        icon: 'layers',
        title: 'Cover Loosely',
        description:
          'Cover the burn loosely with clean plastic cling wrap or sterile non-adherent dressing.',
      },
      {
        stepNumber: 4,
        icon: 'dangerous',
        title: 'Do Not Break Blisters',
        description:
          'Never pop blisters or apply toothpastes/oils/ointments to open burns as this leads to severe infections.',
        isCritical: true,
      },
    ],
  },
};

export const NEARBY_HOSPITALS: Hospital[] = [
  {
    id: 'hosp-1',
    name: 'Government Rajaji Hospital (GRH)',
    type: 'Level 1 Government Trauma Center',
    distance: '1.8 km',
    timeAway: '4 mins',
    address: 'Panagal Rd, Alwarpuram, Madurai, Tamil Nadu 625020',
    phone: '+91 452 253 2535',
    emergencyBeds: 24,
    icuAvailable: true,
    specialties: ['24/7 Trauma Care', 'Blood Bank', 'Emergency Neurosurgery', 'CT/MRI'],
  },
  {
    id: 'hosp-2',
    name: 'Meenakshi Mission Hospital & Research Centre',
    type: 'Super Specialty Emergency Center',
    distance: '3.4 km',
    timeAway: '7 mins',
    address: 'Lake Area, Melur Main Road, Madurai 625107',
    phone: '+91 452 426 3000',
    emergencyBeds: 18,
    icuAvailable: true,
    specialties: ['Cardiology Trauma', 'Burn Center', 'Ortho Trauma', 'Pediatric ICU'],
  },
  {
    id: 'hosp-3',
    name: 'Apollo Speciality Hospitals Madurai',
    type: 'NABH Accredited Trauma & Critical Care',
    distance: '4.1 km',
    timeAway: '9 mins',
    address: 'KK Nagar, Madurai, Tamil Nadu 625020',
    phone: '+91 452 258 0880',
    emergencyBeds: 14,
    icuAvailable: true,
    specialties: ['Advanced Life Support', 'Vascular Surgery', 'Stroke Protocol'],
  },
];

export const GOOD_SAMARITAN_RIGHTS = [
  {
    title: 'Legal Protection (MV Act Sec 134A)',
    desc: 'You are legally protected from civil or criminal liability for any injury or death resulting from your good-faith assistance to accident victims.',
    icon: 'verified_user',
  },
  {
    title: 'No Mandatory Police Interrogation',
    desc: 'Bystanders who help or transport victims cannot be detained, pressured, or forced to reveal their identity or act as witnesses unless done voluntarily.',
    icon: 'gavel',
  },
  {
    title: 'Immediate Hospital Admission',
    desc: 'Hospitals cannot demand advance payments or delay treatment for victims brought by Good Samaritans. Emergency stabilization is legally mandated.',
    icon: 'local_hospital',
  },
  {
    title: 'Govt. Cash Rewards & Recognition',
    desc: 'The Ministry of Road Transport and Highways (MoRTH) offers ₹5,000 cash reward and national commendation for saving lives during the Golden Hour.',
    icon: 'military_tech',
  },
];

export const EMERGENCY_CONTACTS = [
  { name: 'National Emergency Helpline', number: '112', type: 'All-in-One' },
  { name: 'Ambulance & Medical Trauma', number: '108', type: 'Medical' },
  { name: 'Police Control Room', number: '100', type: 'Police' },
  { name: 'Fire & Rescue Services', number: '101', type: 'Fire' },
  { name: 'National Highway Emergency (NHAI)', number: '1033', type: 'Highway' },
  { name: 'Disaster Management Support', number: '1070', type: 'Disaster' },
];
