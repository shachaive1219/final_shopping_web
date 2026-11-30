import type { Game, TierInfo, TierKey } from '../types/store';

const assetPath = (path: string) =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;

export const TIERS: Record<TierKey, TierInfo> = {
  BRONZE: {
    name: 'BRONZE',
    rate: 0.02,
    minSpend: 0,
    minSpendLabel: '신규 ~ 15만 원 미만',
    desc: '결제 금액의 2% 포인트 적립 및 기본 CDN 다운로드 서버 지원',
  },
  SILVER: {
    name: 'SILVER',
    rate: 0.04,
    minSpend: 150000,
    minSpendLabel: '누적 15만 원 이상',
    desc: '결제 금액의 4% 포인트 적립 및 주말 추가 보너스 혜택',
  },
  GOLD: {
    name: 'GOLD',
    rate: 0.07,
    minSpend: 400000,
    minSpendLabel: '누적 40만 원 이상',
    desc: '결제 금액의 7% 포인트 적립 및 신작 사전 다운로드 우선권',
  },
  VIP: {
    name: 'VIP',
    rate: 0.1,
    minSpend: 800000,
    minSpendLabel: '누적 80만 원 이상',
    desc: '결제 금액의 10% 최고 적립 및 전용 기가비트 고속 다운로드',
  },
};

export const TIER_ORDER: TierKey[] = ['BRONZE', 'SILVER', 'GOLD', 'VIP'];

export const GAMES: Game[] = [
  {
    id: 1,
    title: 'Grand Theft Auto VI',
    genre: '오픈월드 액션',
    platforms: ['PS5', 'XBOX'],
    price: 89800,
    size: '148.5 GB',
    releaseYear: '2026',
    developer: 'Rockstar Games',
    edition: '디지털 스탠다드 에디션',
    tagline: '바이스 시티와 레오니다 주를 가로지르는 압도적 오픈월드 서사',
    description:
      '바이스 시티와 레오니다 주를 무대로 펼쳐지는 압도적 스케일의 오픈월드 범죄 서사극. 결제 즉시 디지털 코드 발급 및 다운로드가 시작됩니다.',
    cardImg: assetPath('assets/aistudio/card_gta6_18e4cf7c.jpg'),
    heroImg: assetPath('assets/aistudio/hero_gta6_f473d9e0.jpg'),
    heroKicker: 'Blockbuster · PS5 / Xbox Series X|S',
    heroDescription:
      '바이스 시티와 레오니다 주를 무대로 펼쳐지는 압도적 스케일의 오픈월드 범죄 서사극. 결제 즉시 디지털 코드 발급 및 다운로드가 시작됩니다.',
  },
  {
    id: 2,
    title: 'God of War: Laufey',
    genre: '신화 액션 RPG',
    platforms: ['PS5'],
    price: 79800,
    size: '94.2 GB',
    releaseYear: '2026',
    developer: 'Santa Monica Studio',
    edition: 'PS5 디지털 에디션',
    tagline: '요툰하임의 마지막 수호자 라우페이가 밝히는 북유럽 신화의 기원',
    description:
      '요툰하임의 마지막 수호자 라우페이의 숨겨진 여정. 북유럽 신화의 기원을 밝히는 시네마틱 액션 어드벤처를 4K HDR로 경험하세요.',
    cardImg: assetPath('assets/aistudio/god_of_war_laufey_c3042cd0.jpg'),
    heroImg: assetPath('assets/aistudio/hero_gow_laufey_2a5ab933.jpg'),
    heroKicker: 'PlayStation Exclusive · 4K HDR',
    heroDescription:
      '요툰하임의 마지막 수호자 라우페이의 숨겨진 여정. 북유럽 신화의 기원을 밝히는 시네마틱 액션 어드벤처.',
  },
  {
    id: 3,
    title: 'Ghost of Yotei',
    genre: '사무라이 어드벤처',
    platforms: ['PS5'],
    price: 79800,
    size: '86.0 GB',
    releaseYear: '2025',
    developer: 'Sucker Punch Productions',
    edition: 'PS5 디지털 에디션',
    tagline: '설원 위 요테이 산을 배경으로 시작되는 새로운 망령 아츠의 서사',
    description:
      '설원 위의 요테이 산을 배경으로 새로운 망령 아츠의 복수가 시작된다. 듀얼센스 햅틱 피드백과 초고속 SSD 로딩에 완벽 대응합니다.',
    cardImg: assetPath('assets/aistudio/card_ghost_yotei_8f305362.jpg'),
    heroImg: assetPath('assets/aistudio/hero_ghost_yotei_4c1b6b2b.jpg'),
    heroKicker: 'Next-Gen Action · PlayStation 5',
    heroDescription:
      '설원 위의 요테이 산을 배경으로 새로운 망령 아츠의 복수가 시작된다. 듀얼센스 햅틱 및 초고속 SSD 완벽 대응.',
  },
  {
    id: 4,
    title: 'Forza Horizon 6',
    genre: '오픈월드 레이싱',
    platforms: ['XBOX'],
    price: 74800,
    size: '112.4 GB',
    releaseYear: '2026',
    developer: 'Playground Games',
    edition: 'Xbox Series X|S 디지털 에디션',
    tagline: '후지산과 도쿄 스카이라인을 질주하는 사계절 오픈월드 페스티벌',
    description:
      '후지산과 도쿄 스카이라인을 가로지르는 사계절 오픈월드 페스티벌 레이싱. 120FPS 퍼포먼스 모드를 지금 바로 플레이하세요.',
    cardImg: assetPath('assets/aistudio/forhorizon_35d92085.jpg'),
    heroImg: assetPath('assets/aistudio/hero_forza6_1a7ec9a3.jpg'),
    heroKicker: 'Xbox Series X|S Optimized · 120FPS',
    heroDescription:
      '후지산과 도쿄 스카이라인을 가로지르는 사계절 오픈월드 페스티벌 레이싱. 120FPS 퍼포먼스 모드를 즉시 플레이하세요.',
  },
  {
    id: 5,
    title: "Marvel's Spider-Man 2",
    genre: '히어로 액션',
    platforms: ['PS5'],
    price: 74800,
    size: '82.1 GB',
    releaseYear: '2024',
    developer: 'Insomniac Games',
    edition: '디지털 스탠다드 에디션',
    tagline: '심비오트의 위협에 맞서는 피터 파커와 마일즈 모랄레스의 협공',
    description:
      '피터 파커와 마일즈 모랄레스가 심비오트 위협에 맞서 뉴욕을 지킨다. 웹 윙 활공과 초고속 이동을 지금 바로 경험하세요.',
    cardImg: assetPath('assets/aistudio/spiderman2_37067107.jpg'),
    heroImg: assetPath('assets/aistudio/hero_spiderman2_2185996b.jpg'),
    heroKicker: 'PlayStation Exclusive · Symbiote Edition',
    heroDescription:
      '피터 파커와 마일즈 모랄레스가 심비오트 위협에 맞서 뉴욕을 지킨다. 웹 윙 활공과 초고속 이동을 지금 바로 경험하세요.',
  },
  {
    id: 6,
    title: 'Elden Ring',
    genre: '다크 판타지 RPG',
    platforms: ['PS5', 'XBOX'],
    price: 69800,
    size: '74.8 GB',
    releaseYear: '2024',
    developer: 'FromSoftware',
    edition: '디지털 스탠다드 에디션',
    tagline: '틈새의 땅에서 엘데의 왕을 향한 방대한 다크 판타지 여정',
    description:
      '방대한 심리스 필드와 치밀한 던전이 어우러진 다크 판타지 액션 RPG. PS5 및 Xbox Series X|S 디지털 리딤 코드를 즉시 발급받을 수 있습니다.',
    cardImg: assetPath('assets/aistudio/elden_ring_0cfb44d0.jpg'),
  },
];

export const HERO_GAMES = GAMES.filter((g) => Boolean(g.heroImg));

export function calculateTier(totalSpent: number): TierKey {
  if (totalSpent >= TIERS.VIP.minSpend) return 'VIP';
  if (totalSpent >= TIERS.GOLD.minSpend) return 'GOLD';
  if (totalSpent >= TIERS.SILVER.minSpend) return 'SILVER';
  return 'BRONZE';
}
