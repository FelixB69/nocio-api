import { CategoryColor } from '@/contexts/board/category/domain/types/category-color';
import { TicketStatus } from '@/contexts/board/ticket/domain/types/ticket-status';
import type { BudgetItemSnapshot } from '@/contexts/budget/domain/models/budget-item';
import { GuestStatus } from '@/contexts/guest/domain/types/guest-status';

const { TODO, IN_PROGRESS, DONE } = TicketStatus;
const { PENDING, ATTENDING, DECLINED } = GuestStatus;

export const SEED_WEDDING = {
  id: '00000000-0000-4000-8000-000000000001',
  invitationCode: '00000000-0000-4000-8000-000000000002',
};

export const SEED_CATEGORIES = [
  { name: 'Lieu', color: CategoryColor.GREEN },
  { name: 'Traiteur', color: CategoryColor.ORANGE },
  { name: 'Invités', color: CategoryColor.BLUE },
  { name: 'Tenues', color: CategoryColor.VIOLET },
  { name: 'Musique', color: CategoryColor.TEAL },
  { name: 'Décoration', color: CategoryColor.YELLOW },
  { name: 'Administratif', color: CategoryColor.GRAY },
];

interface SeedTicket {
  readonly id: string;
  readonly title: string;
  readonly description: string | null;
  readonly status: TicketStatus;
  readonly category: string | null;
}

export const SEED_TICKETS: SeedTicket[] = [
  {
    id: '00000000-0000-4000-8000-000000000101',
    title: 'Comparer les devis des traiteurs',
    description: 'Trois devis demandés, avec un menu végétarien et une option sans gluten.',
    status: TODO,
    category: 'Traiteur',
  },
  {
    id: '00000000-0000-4000-8000-000000000102',
    title: 'Envoyer les faire-part',
    description: 'À poster au moins trois mois avant la date.',
    status: TODO,
    category: 'Invités',
  },
  {
    id: '00000000-0000-4000-8000-000000000103',
    title: "Prendre rendez-vous pour l'essayage",
    description: null,
    status: TODO,
    category: 'Tenues',
  },
  {
    id: '00000000-0000-4000-8000-000000000104',
    title: 'Choisir les fleurs des tables',
    description: 'Voir ce qui est de saison avec la fleuriste.',
    status: TODO,
    category: 'Décoration',
  },
  {
    id: '00000000-0000-4000-8000-000000000105',
    title: 'Réfléchir à un plan B en cas de pluie',
    description: null,
    status: TODO,
    category: null,
  },
  {
    id: '00000000-0000-4000-8000-000000000106',
    title: 'Finaliser la liste des invités',
    description: 'Il manque les adresses côté cousins.',
    status: IN_PROGRESS,
    category: 'Invités',
  },
  {
    id: '00000000-0000-4000-8000-000000000107',
    title: 'Réunir les pièces du dossier de mairie',
    description: "Actes de naissance, justificatifs de domicile, pièces d'identité des témoins.",
    status: IN_PROGRESS,
    category: 'Administratif',
  },
  {
    id: '00000000-0000-4000-8000-000000000108',
    title: 'Réserver la salle',
    description: 'Acompte versé, contrat signé.',
    status: DONE,
    category: 'Lieu',
  },
  {
    id: '00000000-0000-4000-8000-000000000109',
    title: 'Rencontrer le groupe de musique',
    description: null,
    status: DONE,
    category: 'Musique',
  },
];

export const SEED_TABLES = [
  {
    id: '00000000-0000-4000-8000-000000000301',
    name: 'Mariés',
    seatCount: 10,
    isCoupleTable: true,
  },
  {
    id: '00000000-0000-4000-8000-000000000302',
    name: 'Roses',
    seatCount: 10,
    isCoupleTable: false,
  },
  { id: '00000000-0000-4000-8000-000000000303', name: 'Lilas', seatCount: 8, isCoupleTable: false },
];

export const SEED_BUDGET_ITEMS: Omit<
  BudgetItemSnapshot,
  'weddingId' | 'createdAt' | 'updatedAt'
>[] = [
  {
    id: '00000000-0000-4000-8000-000000000401',
    name: 'Salle',
    estimateInCents: 400_000,
    quotes: [
      {
        id: '00000000-0000-4000-8000-000000000501',
        vendorName: 'Domaine des Tilleuls',
        fixedPriceInCents: 420_000,
        pricePerPersonInCents: 0,
      },
    ],
    selectedQuoteId: '00000000-0000-4000-8000-000000000501',
  },
  {
    id: '00000000-0000-4000-8000-000000000402',
    name: 'Traiteur',
    estimateInCents: 100_000,
    quotes: [
      {
        id: '00000000-0000-4000-8000-000000000502',
        vendorName: 'Maison Perrin',
        fixedPriceInCents: 50_000,
        pricePerPersonInCents: 8_500,
      },
      {
        id: '00000000-0000-4000-8000-000000000503',
        vendorName: 'Les Halles',
        fixedPriceInCents: 0,
        pricePerPersonInCents: 9_250,
      },
    ],
    selectedQuoteId: null,
  },
  {
    id: '00000000-0000-4000-8000-000000000403',
    name: 'Photo',
    estimateInCents: 180_000,
    quotes: [],
    selectedQuoteId: null,
  },
  {
    id: '00000000-0000-4000-8000-000000000404',
    name: 'Musique',
    estimateInCents: null,
    quotes: [],
    selectedQuoteId: null,
  },
];

interface SeedGuestGroup {
  readonly id: string;
  readonly name: string;
  readonly guests: { readonly name: string; readonly status: GuestStatus }[];
}

export const SEED_GUEST_GROUPS: SeedGuestGroup[] = [
  {
    id: '00000000-0000-4000-8000-000000000201',
    name: 'Les grands-parents',
    guests: [
      { name: 'Mamie Jo', status: ATTENDING },
      { name: 'Papi Henri', status: ATTENDING },
    ],
  },
  {
    id: '00000000-0000-4000-8000-000000000202',
    name: 'Tonton Michel',
    guests: [{ name: 'Tonton Michel', status: ATTENDING }],
  },
  {
    id: '00000000-0000-4000-8000-000000000203',
    name: 'Les voisins',
    guests: [
      { name: 'Samir', status: PENDING },
      { name: 'Chloé', status: PENDING },
    ],
  },
  {
    id: '00000000-0000-4000-8000-000000000204',
    name: 'Les cousins',
    guests: [
      { name: 'Inès', status: ATTENDING },
      { name: 'Paul', status: DECLINED },
      { name: 'Agathe', status: ATTENDING },
    ],
  },
  {
    id: '00000000-0000-4000-8000-000000000205',
    name: 'Cousine Margaux',
    guests: [{ name: 'Cousine Margaux', status: PENDING }],
  },
  {
    id: '00000000-0000-4000-8000-000000000206',
    name: 'Lucien',
    guests: [{ name: 'Lucien', status: DECLINED }],
  },
];
