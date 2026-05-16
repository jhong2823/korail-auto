export type Station = {
  code: string;
  name: string;
  aliases: string[];
  popular: boolean;
};

export const stations: Station[] = [
  { code: "SEOUL", name: "서울", aliases: ["Seoul", "서울역"], popular: true },
  { code: "YONGSAN", name: "용산", aliases: ["Yongsan", "용산역"], popular: true },
  { code: "GWANGMYEONG", name: "광명", aliases: ["Gwangmyeong", "광명역"], popular: true },
  { code: "DAEJEON", name: "대전", aliases: ["Daejeon", "대전역"], popular: true },
  { code: "DONGDAEGU", name: "동대구", aliases: ["Dongdaegu", "동대구역"], popular: true },
  { code: "BUSAN", name: "부산", aliases: ["Busan", "부산역"], popular: true },
  { code: "GWANGJU_SONGJEONG", name: "광주송정", aliases: ["Gwangju Songjeong", "광주송정역"], popular: true },
  { code: "MOKPO", name: "목포", aliases: ["Mokpo", "목포역"], popular: false },
  { code: "GANGNEUNG", name: "강릉", aliases: ["Gangneung", "강릉역"], popular: false },
];
