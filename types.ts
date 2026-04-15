
export interface Category {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface Keyword {
  name: string;
  description: string;
}

export interface InventionIdea {
  id: string;
  title: string;
  concept: string;      // 핵심 컨셉 및 목적
  principles: string;   // 적용 과학 원리
  mechanism: string;    // 시스템 메커니즘
  keyword: string;
  imageUrl?: string;
}

export type GradeLevel = 'ELEMENTARY_LOW' | 'ELEMENTARY_HIGH' | 'MIDDLE' | 'HIGH';

export type AppStep = 'CATEGORY' | 'KEYWORDS' | 'IDEA_DETAIL' | 'SAVED';
