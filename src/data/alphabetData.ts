export interface AlphabetWord {
  word: string;
  emoji: string;
  meaningUz?: string;
  meaningRu?: string;
}

export interface AlphabetItem {
  order: number;
  upper: string;
  lower: string;
  pronunciation: string;
  category: 'vowel' | 'consonant' | 'sign';
  isUpdated?: boolean;
  legacyForm?: string;
  words: AlphabetWord[];
}

// Takomillashtirilgan o'zbek alifbosi (29 ta belgi — rasmdagi tartib bo'yicha)
export const UZBEK_ALPHABET: AlphabetItem[] = [
  {
    order: 1,
    upper: 'A',
    lower: 'a',
    pronunciation: 'a',
    category: 'vowel',
    words: [
      { word: 'Anor', emoji: '🍎', meaningRu: 'Гранат' },
      { word: 'Ari', emoji: '🐝', meaningRu: 'Пчела' },
      { word: 'Ayiq', emoji: '🐻', meaningRu: 'Медведь' },
    ],
  },
  {
    order: 2,
    upper: 'B',
    lower: 'b',
    pronunciation: 'be',
    category: 'consonant',
    words: [
      { word: 'Baliq', emoji: '🐟', meaningRu: 'Рыба' },
      { word: 'Barg', emoji: '🍃', meaningRu: 'Лист' },
      { word: 'Bola', emoji: '🧒', meaningRu: 'Ребёнок' },
    ],
  },
  {
    order: 3,
    upper: 'D',
    lower: 'd',
    pronunciation: 'de',
    category: 'consonant',
    words: [
      { word: 'Daraxt', emoji: '🌳', meaningRu: 'Дерево' },
      { word: 'Daftar', emoji: '📓', meaningRu: 'Тетрадь' },
      { word: 'Delfin', emoji: '🐬', meaningRu: 'Дельфин' },
    ],
  },
  {
    order: 4,
    upper: 'E',
    lower: 'e',
    pronunciation: 'e',
    category: 'vowel',
    words: [
      { word: 'Ertak', emoji: '📖', meaningRu: 'Сказка' },
      { word: 'Echki', emoji: '🐐', meaningRu: 'Коза' },
      { word: 'Eshik', emoji: '🚪', meaningRu: 'Дверь' },
    ],
  },
  {
    order: 5,
    upper: 'F',
    lower: 'f',
    pronunciation: 'fe',
    category: 'consonant',
    words: [
      { word: 'Fil', emoji: '🐘', meaningRu: 'Слон' },
      { word: 'Fasl', emoji: '🍂', meaningRu: 'Время года' },
      { word: 'Fonar', emoji: '🔦', meaningRu: 'Фонарик' },
    ],
  },
  {
    order: 6,
    upper: 'G',
    lower: 'g',
    pronunciation: 'ge',
    category: 'consonant',
    words: [
      { word: 'Gul', emoji: '🌸', meaningRu: 'Цветок' },
      { word: 'Gilos', emoji: '🍒', meaningRu: 'Черешня' },
      { word: 'Gitara', emoji: '🎸', meaningRu: 'Гитара' },
    ],
  },
  {
    order: 7,
    upper: 'Ğ',
    lower: 'ğ',
    pronunciation: 'ğe',
    category: 'consonant',
    isUpdated: true,
    legacyForm: 'G‘ g‘',
    words: [
      { word: 'Ğoz', emoji: '🦢', meaningRu: 'Гусь' },
      { word: 'Ğisht', emoji: '🧱', meaningRu: 'Кирпич' },
      { word: 'Ğildirak', emoji: '🛞', meaningRu: 'Колесо' },
    ],
  },
  {
    order: 8,
    upper: 'H',
    lower: 'h',
    pronunciation: 'he',
    category: 'consonant',
    words: [
      { word: 'Havo', emoji: '🌤️', meaningRu: 'Воздух' },
      { word: 'Handalak', emoji: '🍈', meaningRu: 'Дынька' },
      { word: 'Hayvon', emoji: '🐾', meaningRu: 'Животное' },
    ],
  },
  {
    order: 9,
    upper: 'I',
    lower: 'i',
    pronunciation: 'i',
    category: 'vowel',
    words: [
      { word: 'It', emoji: '🐶', meaningRu: 'Собака' },
      { word: 'Ilon', emoji: '🐍', meaningRu: 'Змея' },
      { word: 'Igna', emoji: '🪡', meaningRu: 'Игла' },
    ],
  },
  {
    order: 10,
    upper: 'J',
    lower: 'j',
    pronunciation: 'je',
    category: 'consonant',
    words: [
      { word: 'Jirafa', emoji: '🦒', meaningRu: 'Жираф' },
      { word: 'Jo‘ja', emoji: '🐥', meaningRu: 'Цыплёнок' },
      { word: 'Javob', emoji: '✅', meaningRu: 'Ответ' },
    ],
  },
  {
    order: 11,
    upper: 'K',
    lower: 'k',
    pronunciation: 'ke',
    category: 'consonant',
    words: [
      { word: 'Kitob', emoji: '📘', meaningRu: 'Книга' },
      { word: 'Kapalak', emoji: '🦋', meaningRu: 'Бабочка' },
      { word: 'Koptok', emoji: '⚽', meaningRu: 'Мяч' },
    ],
  },
  {
    order: 12,
    upper: 'L',
    lower: 'l',
    pronunciation: 'le',
    category: 'consonant',
    words: [
      { word: 'Lola', emoji: '🌷', meaningRu: 'Тюльпан' },
      { word: 'Limon', emoji: '🍋', meaningRu: 'Лимон' },
      { word: 'Laylak', emoji: '🦩', meaningRu: 'Аист' },
    ],
  },
  {
    order: 13,
    upper: 'M',
    lower: 'm',
    pronunciation: 'me',
    category: 'consonant',
    words: [
      { word: 'Mushuk', emoji: '🐱', meaningRu: 'Кошка' },
      { word: 'Maktab', emoji: '🏫', meaningRu: 'Школа' },
      { word: 'Maymun', emoji: '🐒', meaningRu: 'Обезьяна' },
    ],
  },
  {
    order: 14,
    upper: 'N',
    lower: 'n',
    pronunciation: 'ne',
    category: 'consonant',
    words: [
      { word: 'Non', emoji: '🍞', meaningRu: 'Хлеб' },
      { word: 'Nok', emoji: '🍐', meaningRu: 'Груша' },
      { word: 'Nur', emoji: '✨', meaningRu: 'Луч' },
    ],
  },
  {
    order: 15,
    upper: 'O',
    lower: 'o',
    pronunciation: 'o',
    category: 'vowel',
    words: [
      { word: 'Olma', emoji: '🍏', meaningRu: 'Яблоко' },
      { word: 'Oy', emoji: '🌙', meaningRu: 'Луна' },
      { word: 'Olov', emoji: '🔥', meaningRu: 'Огонь' },
    ],
  },
  {
    order: 16,
    upper: 'Ö',
    lower: 'ö',
    pronunciation: 'ö',
    category: 'vowel',
    isUpdated: true,
    legacyForm: 'O‘ o‘',
    words: [
      { word: 'Ördak', emoji: '🦆', meaningRu: 'Утка' },
      { word: 'Örmon', emoji: '🌲', meaningRu: 'Лес' },
      { word: 'Öquvçi', emoji: '🎒', meaningRu: 'Ученик' },
    ],
  },
  {
    order: 17,
    upper: 'P',
    lower: 'p',
    pronunciation: 'pe',
    category: 'consonant',
    words: [
      { word: 'Panda', emoji: '🐼', meaningRu: 'Панда' },
      { word: 'Piyola', emoji: '🍵', meaningRu: 'Пиала' },
      { word: 'Poyezd', emoji: '🚆', meaningRu: 'Поезд' },
    ],
  },
  {
    order: 18,
    upper: 'Q',
    lower: 'q',
    pronunciation: 'qe',
    category: 'consonant',
    words: [
      { word: 'Quyosh', emoji: '🌞', meaningRu: 'Солнце' },
      { word: 'Qalam', emoji: '✏️', meaningRu: 'Карандаш' },
      { word: 'Quyon', emoji: '🐰', meaningRu: 'Заяц' },
    ],
  },
  {
    order: 19,
    upper: 'R',
    lower: 'r',
    pronunciation: 're',
    category: 'consonant',
    words: [
      { word: 'Rasm', emoji: '🎨', meaningRu: 'Рисунок' },
      { word: 'Robot', emoji: '🤖', meaningRu: 'Робот' },
      { word: 'Raketa', emoji: '🚀', meaningRu: 'Ракета' },
    ],
  },
  {
    order: 20,
    upper: 'S',
    lower: 's',
    pronunciation: 'se',
    category: 'consonant',
    words: [
      { word: 'Sabzi', emoji: '🥕', meaningRu: 'Морковь' },
      { word: 'Soat', emoji: '⏰', meaningRu: 'Часы' },
      { word: 'Suv', emoji: '💧', meaningRu: 'Вода' },
    ],
  },
  {
    order: 21,
    upper: 'Ş',
    lower: 'ş',
    pronunciation: 'şe',
    category: 'consonant',
    isUpdated: true,
    legacyForm: 'Sh sh',
    words: [
      { word: 'Şer', emoji: '🦁', meaningRu: 'Лев' },
      { word: 'Şaftoli', emoji: '🍑', meaningRu: 'Персик' },
      { word: 'Şar', emoji: '🎈', meaningRu: 'Шарик' },
    ],
  },
  {
    order: 22,
    upper: 'Ç',
    lower: 'ç',
    pronunciation: 'çe',
    category: 'consonant',
    isUpdated: true,
    legacyForm: 'Ch ch',
    words: [
      { word: 'Çumoli', emoji: '🐜', meaningRu: 'Муравей' },
      { word: 'Çiroq', emoji: '💡', meaningRu: 'Лампа' },
      { word: 'Çoynak', emoji: '🫖', meaningRu: 'Чайник' },
    ],
  },
  {
    order: 23,
    upper: 'T',
    lower: 't',
    pronunciation: 'te',
    category: 'consonant',
    words: [
      { word: 'Toshbaqa', emoji: '🐢', meaningRu: 'Черепаха' },
      { word: 'Tog‘', emoji: '⛰️', meaningRu: 'Гора' },
      { word: 'Taroq', emoji: '💇', meaningRu: 'Расчёска' },
    ],
  },
  {
    order: 24,
    upper: 'U',
    lower: 'u',
    pronunciation: 'u',
    category: 'vowel',
    words: [
      { word: 'Uzum', emoji: '🍇', meaningRu: 'Виноград' },
      { word: 'Uy', emoji: '🏠', meaningRu: 'Дом' },
      { word: 'Uchoq', emoji: '✈️', meaningRu: 'Самолёт' },
    ],
  },
  {
    order: 25,
    upper: 'V',
    lower: 'v',
    pronunciation: 've',
    category: 'consonant',
    words: [
      { word: 'Velosiped', emoji: '🚲', meaningRu: 'Велосипед' },
      { word: 'Vatan', emoji: '🇺🇿', meaningRu: 'Родина' },
      { word: 'Varrak', emoji: '🪁', meaningRu: 'Воздушный змей' },
    ],
  },
  {
    order: 26,
    upper: 'X',
    lower: 'x',
    pronunciation: 'xe',
    category: 'consonant',
    words: [
      { word: 'Xat', emoji: '✉️', meaningRu: 'Письмо' },
      { word: 'Xo‘roz', emoji: '🐓', meaningRu: 'Петух' },
      { word: 'Xarita', emoji: '🗺️', meaningRu: 'Карта' },
    ],
  },
  {
    order: 27,
    upper: 'Y',
    lower: 'y',
    pronunciation: 'ye',
    category: 'consonant',
    words: [
      { word: 'Yulduz', emoji: '⭐', meaningRu: 'Звезда' },
      { word: 'Yer', emoji: '🌍', meaningRu: 'Земля' },
      { word: 'Yomg‘ir', emoji: '🌧️', meaningRu: 'Дождь' },
    ],
  },
  {
    order: 28,
    upper: 'Z',
    lower: 'z',
    pronunciation: 'ze',
    category: 'consonant',
    words: [
      { word: 'Zebra', emoji: '🦓', meaningRu: 'Зебра' },
      { word: 'Zina', emoji: '🪜', meaningRu: 'Лестница' },
      { word: 'Zirak', emoji: '💎', meaningRu: 'Серьга' },
    ],
  },
  {
    order: 29,
    upper: '’',
    lower: '’',
    pronunciation: 'Tutuq belgisi',
    category: 'sign',
    words: [
      { word: 'Ma’no', emoji: '💡', meaningRu: 'Смысл' },
      { word: 'San’at', emoji: '🎭', meaningRu: 'Искусство' },
      { word: 'Qal’a', emoji: '🏰', meaningRu: 'Крепость' },
    ],
  },
];

// Rus alifbosi (qo'shimcha til uchun)
export const RUSSIAN_ALPHABET: AlphabetItem[] = [
  { order: 1, upper: 'А', lower: 'а', pronunciation: 'а', category: 'vowel', words: [{ word: 'Арбуз', emoji: '🍉', meaningUz: 'Tarvuz' }, { word: 'Аист', emoji: '🦩', meaningUz: 'Laylak' }] },
  { order: 2, upper: 'Б', lower: 'б', pronunciation: 'бэ', category: 'consonant', words: [{ word: 'Банан', emoji: '🍌', meaningUz: 'Banan' }, { word: 'Белка', emoji: '🐿️', meaningUz: 'Olmaxon' }] },
  { order: 3, upper: 'В', lower: 'в', pronunciation: 'вэ', category: 'consonant', words: [{ word: 'Волк', emoji: '🐺', meaningUz: 'Bo‘ri' }, { word: 'Вода', emoji: '💧', meaningUz: 'Suv' }] },
  { order: 4, upper: 'Г', lower: 'г', pronunciation: 'гэ', category: 'consonant', words: [{ word: 'Груша', emoji: '🍐', meaningUz: 'Nok' }, { word: 'Гриб', emoji: '🍄', meaningUz: 'Qo‘ziqorin' }] },
  { order: 5, upper: 'Д', lower: 'д', pronunciation: 'дэ', category: 'consonant', words: [{ word: 'Дом', emoji: '🏠', meaningUz: 'Uy' }, { word: 'Дерево', emoji: '🌳', meaningUz: 'Daraxt' }] },
  { order: 6, upper: 'Е', lower: 'е', pronunciation: 'е', category: 'vowel', words: [{ word: 'Енот', emoji: '🦝', meaningUz: 'Yenot' }, { word: 'Ель', emoji: '🌲', meaningUz: 'Archa' }] },
  { order: 7, upper: 'Ё', lower: 'ё', pronunciation: 'ё', category: 'vowel', words: [{ word: 'Ёжик', emoji: '🦔', meaningUz: 'Tipratikan' }, { word: 'Ёлка', emoji: '🎄', meaningUz: 'Archa' }] },
  { order: 8, upper: 'Ж', lower: 'ж', pronunciation: 'жэ', category: 'consonant', words: [{ word: 'Жираф', emoji: '🦒', meaningUz: 'Jirafa' }, { word: 'Жук', emoji: '🪲', meaningUz: 'Qo‘ng‘iz' }] },
  { order: 9, upper: 'З', lower: 'з', pronunciation: 'зэ', category: 'consonant', words: [{ word: 'Зебра', emoji: '🦓', meaningUz: 'Zebra' }, { word: 'Звезда', emoji: '⭐', meaningUz: 'Yulduz' }] },
  { order: 10, upper: 'И', lower: 'и', pronunciation: 'и', category: 'vowel', words: [{ word: 'Игрушка', emoji: '🧸', meaningUz: 'O‘yinchoq' }, { word: 'Игла', emoji: '🪡', meaningUz: 'Igna' }] },
  { order: 11, upper: 'Й', lower: 'й', pronunciation: 'и краткое', category: 'consonant', words: [{ word: 'Йогурт', emoji: '🥛', meaningUz: 'Yogurt' }] },
  { order: 12, upper: 'К', lower: 'к', pronunciation: 'ка', category: 'consonant', words: [{ word: 'Кот', emoji: '🐱', meaningUz: 'Mushuk' }, { word: 'Книга', emoji: '📘', meaningUz: 'Kitob' }] },
  { order: 13, upper: 'Л', lower: 'л', pronunciation: 'эл', category: 'consonant', words: [{ word: 'Лев', emoji: '🦁', meaningUz: 'Sher' }, { word: 'Лимон', emoji: '🍋', meaningUz: 'Limon' }] },
  { order: 14, upper: 'М', lower: 'м', pronunciation: 'эм', category: 'consonant', words: [{ word: 'Медведь', emoji: '🐻', meaningUz: 'Ayiq' }, { word: 'Мяч', emoji: '⚽', meaningUz: 'Koptok' }] },
  { order: 15, upper: 'Н', lower: 'н', pronunciation: 'эн', category: 'consonant', words: [{ word: 'Носорог', emoji: '🦏', meaningUz: 'Karkidon' }, { word: 'Небо', emoji: '☁️', meaningUz: 'Osmon' }] },
  { order: 16, upper: 'О', lower: 'о', pronunciation: 'о', category: 'vowel', words: [{ word: 'Обезьяна', emoji: '🐒', meaningUz: 'Maymun' }, { word: 'Облако', emoji: '☁️', meaningUz: 'Bulut' }] },
  { order: 17, upper: 'П', lower: 'п', pronunciation: 'пэ', category: 'consonant', words: [{ word: 'Панда', emoji: '🐼', meaningUz: 'Panda' }, { word: 'Пчела', emoji: '🐝', meaningUz: 'Ari' }] },
  { order: 18, upper: 'Р', lower: 'р', pronunciation: 'эр', category: 'consonant', words: [{ word: 'Ракета', emoji: '🚀', meaningUz: 'Raketa' }, { word: 'Рыба', emoji: '🐟', meaningUz: 'Baliq' }] },
  { order: 19, upper: 'С', lower: 'с', pronunciation: 'эс', category: 'consonant', words: [{ word: 'Солнце', emoji: '🌞', meaningUz: 'Quyosh' }, { word: 'Слон', emoji: '🐘', meaningUz: 'Fil' }] },
  { order: 20, upper: 'Т', lower: 'т', pronunciation: 'тэ', category: 'consonant', words: [{ word: 'Тигр', emoji: '🐯', meaningUz: 'Yo‘lbars' }, { word: 'Торт', emoji: '🎂', meaningUz: 'Tort' }] },
  { order: 21, upper: 'У', lower: 'у', pronunciation: 'у', category: 'vowel', words: [{ word: 'Утка', emoji: '🦆', meaningUz: 'O‘rdak' }, { word: 'Улитка', emoji: '🐌', meaningUz: 'Shilliqqurt' }] },
  { order: 22, upper: 'Ф', lower: 'ф', pronunciation: 'эф', category: 'consonant', words: [{ word: 'Флаг', emoji: '🏳️', meaningUz: 'Bayroq' }, { word: 'Фонарь', emoji: '🔦', meaningUz: 'Fonar' }] },
  { order: 23, upper: 'Х', lower: 'х', pronunciation: 'ха', category: 'consonant', words: [{ word: 'Хлеб', emoji: '🍞', meaningUz: 'Non' }, { word: 'Хомяк', emoji: '🐹', meaningUz: 'Og‘maxon' }] },
  { order: 24, upper: 'Ц', lower: 'ц', pronunciation: 'цэ', category: 'consonant', words: [{ word: 'Цветок', emoji: '🌸', meaningUz: 'Gul' }, { word: 'Цыплёнок', emoji: '🐥', meaningUz: 'Jo‘ja' }] },
  { order: 25, upper: 'Ч', lower: 'ч', pronunciation: 'че', category: 'consonant', words: [{ word: 'Часы', emoji: '⏰', meaningUz: 'Soat' }, { word: 'Черепаха', emoji: '🐢', meaningUz: 'Toshbaqa' }] },
  { order: 26, upper: 'Ш', lower: 'ш', pronunciation: 'ша', category: 'consonant', words: [{ word: 'Шар', emoji: '🎈', meaningUz: 'Shar' }, { word: 'Школа', emoji: '🏫', meaningUz: 'Maktab' }] },
  { order: 27, upper: 'Щ', lower: 'щ', pronunciation: 'ща', category: 'consonant', words: [{ word: 'Щенок', emoji: '🐶', meaningUz: 'Kuchukcha' }] },
  { order: 28, upper: 'Ъ', lower: 'ъ', pronunciation: 'твёрдый знак', category: 'sign', words: [{ word: 'Объявление', emoji: '📢', meaningUz: 'E’lon' }] },
  { order: 29, upper: 'Ы', lower: 'ы', pronunciation: 'ы', category: 'vowel', words: [{ word: 'Сыр', emoji: '🧀', meaningUz: 'Pishloq' }] },
  { order: 30, upper: 'Ь', lower: 'ь', pronunciation: 'мягкий знак', category: 'sign', words: [{ word: 'Тетрадь', emoji: '📓', meaningUz: 'Daftar' }] },
  { order: 31, upper: 'Э', lower: 'э', pronunciation: 'э', category: 'vowel', words: [{ word: 'Экран', emoji: '🖥️', meaningUz: 'Ekran' }] },
  { order: 32, upper: 'Ю', lower: 'ю', pronunciation: 'ю', category: 'vowel', words: [{ word: 'Юла', emoji: '🪀', meaningUz: 'Pirildoq' }] },
  { order: 33, upper: 'Я', lower: 'я', pronunciation: 'я', category: 'vowel', words: [{ word: 'Яблоко', emoji: '🍎', meaningUz: 'Olma' }, { word: 'Якорь', emoji: '⚓', meaningUz: 'Langar' }] },
];
