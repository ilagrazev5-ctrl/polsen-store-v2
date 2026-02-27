export const CATEGORIES_BY_SECTION: Record<string, string[]> = {
  "Женское": [
    "новинки", 
    "новые бренды", 
    "обувь",
    "одежда",
    "парфюмерия", 
    "техника", 
    "макияж", 
    "уход"
  ],
  "Мужское": [
    "новинки",
    "новые бренды",
    "одежда",
    "обувь",
    "техника",
    "уход",
    "парфюмерия"
  ]
};

// For backward compatibility and admin panel
export const ALL_CATEGORIES = Array.from(new Set(Object.values(CATEGORIES_BY_SECTION).flat()));

export const BRAND_INFO = {
  name: "POLSEN",
  tagline: "Курируемый минимализм для современного человека",
  description: "Основанный на принципах архитектурной точности и превосходства текстиля, POLSEN предлагает тщательно отобранный ассортимент одежды и обуви премиум-класса. Мы верим в силу необходимого — вещей, которые выходят за рамки сезонов и определяют характер через качество и силуэт.",
};

export const TOP_NAV = ["Женское", "Мужское"];
export const MENU_TABS = ["каталог", "бренды", "акции", "магазины"];
export const SEARCH_SUGGESTIONS = ["Gucci", "Sporty Rich", "MSGM", "Diesel", "Premiata", "Купальники"];

