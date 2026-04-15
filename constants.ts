
import { Category, GradeLevel } from './types';

export const CATEGORIES: Category[] = [
  { id: 'home', name: '가정/가구', icon: '🏠', description: '집안에서의 편리함을 위한 아이디어' },
  { id: 'electronics', name: '전자기기', icon: '💻', description: '기술과 디지털 기기를 활용한 아이디어' },
  { id: 'living', name: '생활/안전', icon: '🛡️', description: '일상의 안전과 불편함을 해결하는 아이디어' },
  { id: 'school', name: '학교/교육', icon: '🏫', description: '공부와 학교 생활을 돕는 아이디어' },
  { id: 'dining', name: '식사/주방', icon: '🍽️', description: '먹고 마시는 즐거움을 더하는 아이디어' },
  { id: 'clothing', name: '의류/패션', icon: '👕', description: '입고 꾸미는 것의 가치를 높이는 아이디어' },
  { id: 'transport', name: '교통/이동', icon: '🚲', description: '이동의 효율성과 안전을 위한 아이디어' },
  { id: 'environment', name: '환경/에너지', icon: '🌿', description: '지구를 지키는 지속가능한 아이디어' },
  { id: 'leisure', name: '취미/여가', icon: '🎨', description: '즐거운 활동을 더 즐겁게 만드는 아이디어' },
  { id: 'health', name: '헬스/건강', icon: '🩺', description: '건강한 몸과 마음을 지키는 아이디어' },
  { id: 'animals', name: '반려동물', icon: '🐕', description: '동물 친구들과의 행복한 삶을 위한 아이디어' },
  { id: 'plants', name: '식물/정원', icon: '🌻', description: '반려식물과 자연을 가꾸는 아이디어' },
  { id: 'senior', name: '노인/복지', icon: '👵', description: '할머니, 할아버지를 돕는 따뜻한 아이디어' },
  { id: 'camping', name: '캠핑/야외', icon: '⛺', description: '캠핑과 아웃도어 활동을 편리하게 하는 아이디어' },
  { id: 'hygiene', name: '위생/청결', icon: '🧼', description: '깨끗하고 위생적인 생활을 위한 아이디어' },
  { id: 'sleep', name: '수면/휴식', icon: '💤', description: '꿀잠과 편안한 휴식을 돕는 아이디어' },
  { id: 'travel', name: '여행/관광', icon: '✈️', description: '여행을 더 설레고 편리하게 만드는 아이디어' },
  { id: 'disaster', name: '재난/구호', icon: '🆘', description: '위험한 상황에서 사람을 구하는 아이디어' },
  { id: 'sports', name: '스포츠/운동', icon: '⚽', description: '운동 실력을 키우고 부상을 방지하는 아이디어' },
  { id: 'space', name: '우주/과학', icon: '🚀', description: '미래 과학과 우주 탐사를 위한 아이디어' },
];

export const GRADE_LEVELS: { value: GradeLevel; label: string }[] = [
  { value: 'ELEMENTARY_LOW', label: '초등학교 (저학년)' },
  { value: 'ELEMENTARY_HIGH', label: '초등학교 (고학년)' },
  { value: 'MIDDLE', label: '중학교' },
  { value: 'HIGH', label: '고등학교' },
];

export const MAX_CATEGORIES = 3;
