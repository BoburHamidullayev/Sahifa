/**
 * DEMO CATALOG — realistic sample data used when Supabase is not configured.
 * Titles and authors are real works; prices, stock, ISBNs, ratings and
 * publisher assignments are illustrative demo values, not real listings.
 * `supabase/seed.sql` contains the same data for the database.
 */
import type { Author, Book, BookVariant, Category, Publisher } from "@/types";

export const categories: Category[] = [
  { id: "c-badiiy", slug: "badiiy-adabiyot", name: "Badiiy adabiyot", tone: "#7A3B2E", description: "Oʻzbek va jahon nasrining durdonalari — romanlar, qissalar va hikoyalar. Har bir sahifada yangi olam." },
  { id: "c-biznes", slug: "biznes-va-marketing", name: "Biznes va marketing", tone: "#2F4A3A", description: "Tadbirkorlik, moliya, boshqaruv va marketing boʻyicha amaliy kitoblar — gʻoyadan daromadgacha." },
  { id: "c-psixologiya", slug: "psixologiya", name: "Psixologiya va rivojlanish", tone: "#4B3F6B", description: "Odatlar, fikrlash, munosabatlar va ichki xotirjamlik haqida — oʻzingizni yaxshiroq tanish uchun." },
  { id: "c-tarix", slug: "tarix-va-biografiya", name: "Tarix va biografiya", tone: "#6B4A1F", description: "Buyuk shaxslar hayoti, sivilizatsiyalar va Turkiston tarixi — oʻtmishdan saboq." },
  { id: "c-ilmiy", slug: "talim-va-ilm-fan", name: "Taʼlim va ilm-fan", tone: "#1F4E5F", description: "Koinot, inson tanasi, matematika va tabiat — qiziquvchan aqllar uchun ilmiy-ommabop asarlar." },
  { id: "c-bolalar", slug: "bolalar-adabiyoti", name: "Bolalar adabiyoti", tone: "#B4562F", description: "Ertaklar, sarguzashtlar va ilk kitoblar — farzandingizda mutolaa mehrini uygʻotadi." },
  { id: "c-diniy", slug: "diniy-adabiyot", name: "Diniy adabiyot", tone: "#3D5A4A", description: "Hadis, axloq va maʼnaviyatga oid asarlar — ishonchli nashrlarda." },
  { id: "c-texno", slug: "texnologiya-va-dasturlash", name: "Texnologiya va dasturlash", tone: "#22303C", description: "Dasturlash, toza kod, algoritmlar va raqamli kasblar — dasturchilar va oʻquvchilar uchun." },
  { id: "c-sheriyat", slug: "sheriyat", name: "Sheʼriyat", tone: "#5E2F45", description: "Mumtoz va zamonaviy sheʼriyat — soʻz sanʼatining eng nozik namunalari." },
];

export const publishers: Publisher[] = [
  { id: "p-sharq", name: "Sharq nashriyoti", city: "Toshkent" },
  { id: "p-ggulom", name: "Gʻafur Gʻulom nomidagi NMIU", city: "Toshkent" },
  { id: "p-yangiasr", name: "Yangi asr avlodi", city: "Toshkent" },
  { id: "p-sahifa", name: "Sahifa Press", city: "Toshkent" },
  { id: "p-hilol", name: "Hilol-Nashr", city: "Toshkent" },
  { id: "p-oqituvchi", name: "Oʻqituvchi NMIU", city: "Toshkent" },
];

export const authors: Author[] = [
  { id: "a-qodiriy", slug: "abdulla-qodiriy", name: "Abdulla Qodiriy", country: "Oʻzbekiston", born: "1894", bio: "Oʻzbek romanchiligining asoschisi. “Oʻtkan kunlar” va “Mehrobdan chayon” romanlari bilan milliy adabiyotda yangi davrni boshlab bergan adib." },
  { id: "a-cholpon", slug: "cholpon", name: "Choʻlpon", country: "Oʻzbekiston", born: "1897", bio: "Shoir, dramaturg va nosir. Sheʼriyatda yangi ohang, nasrda esa “Kecha va kunduz” romani bilan mashhur." },
  { id: "a-qahhor", slug: "abdulla-qahhor", name: "Abdulla Qahhor", country: "Oʻzbekiston", born: "1907", bio: "Hikoya ustasi. Ixcham, oʻtkir va kinoyali uslubi bilan oʻzbek nasrining eng yorqin vakillaridan." },
  { id: "a-hoshimov", slug: "otkir-hoshimov", name: "Oʻtkir Hoshimov", country: "Oʻzbekiston", born: "1941", bio: "Xalq yozuvchisi. Ona, oila va insoniylik mavzusidagi samimiy asarlari bilan bir necha avlod kitobxonlarining sevimli adibi." },
  { id: "a-said", slug: "said-ahmad", name: "Said Ahmad", country: "Oʻzbekiston", born: "1920", bio: "Hajviya va roman ustasi. “Ufq” trilogiyasi va “Kelinlar qoʻzgʻoloni” komediyasi muallifi." },
  { id: "a-ggulom", slug: "gafur-gulom", name: "Gʻafur Gʻulom", country: "Oʻzbekiston", born: "1903", bio: "Shoir va yozuvchi. “Shum bola” qissasi oʻzbek adabiyotining eng sevimli sarguzasht asarlaridan biri." },
  { id: "a-tohtaboyev", slug: "xudoyberdi-toxtaboyev", name: "Xudoyberdi Toʻxtaboyev", country: "Oʻzbekiston", born: "1932", bio: "Bolalar adabiyotining yirik vakili. “Sariq devni minib” romani koʻplab tillarga tarjima qilingan." },
  { id: "a-navoiy", slug: "alisher-navoiy", name: "Alisher Navoiy", country: "Temuriylar davri", born: "1441", bio: "Buyuk mutafakkir shoir, turkiy adabiyotning choʻqqisi. “Xamsa” va “Xazoyin ul-maoniy” muallifi." },
  { id: "a-bobur", slug: "zahiriddin-muhammad-bobur", name: "Zahiriddin Muhammad Bobur", country: "Temuriylar davri", born: "1483", bio: "Shoh, sarkarda va shoir. “Boburnoma” — jahon memuar adabiyotining nodir namunasi." },
  { id: "a-coelho", slug: "paulo-coelho", name: "Paulo Koelo", country: "Braziliya", born: "1947", bio: "Braziliyalik yozuvchi. “Alkimyogar” romani dunyoning eng koʻp tarjima qilingan kitoblaridan biri." },
  { id: "a-exupery", slug: "antoine-de-saint-exupery", name: "Antuan de Sent-Ekzyuperi", country: "Fransiya", born: "1900", bio: "Fransuz yozuvchisi va uchuvchi. “Kichkina shahzoda” ertak-qissasi barcha yoshdagilar uchun yozilgan." },
  { id: "a-tolstoy", slug: "lev-tolstoy", name: "Lev Tolstoy", country: "Rossiya", born: "1828", bio: "Rus adabiyotining buyuk vakili. “Urush va tinchlik”, “Anna Karenina” romanlari muallifi." },
  { id: "a-dostoyevskiy", slug: "fyodor-dostoyevskiy", name: "Fyodor Dostoyevskiy", country: "Rossiya", born: "1821", bio: "Psixologik romanning ustasi. “Jinoyat va jazo”, “Aka-uka Karamazovlar” asarlari muallifi." },
  { id: "a-clear", slug: "james-clear", name: "Jeyms Klir", country: "AQSH", born: "1986", bio: "Odatlar va qaror qabul qilish boʻyicha yozuvchi. “Atom odatlar” kitobi millionlab nusxada sotilgan." },
  { id: "a-kiyosaki", slug: "robert-kiyosaki", name: "Robert Kiyosaki", country: "AQSH", born: "1947", bio: "Tadbirkor va investor. Moliyaviy savodxonlikka bagʻishlangan “Boy ota, kambagʻal ota” kitobi muallifi." },
  { id: "a-carnegie", slug: "dale-carnegie", name: "Deyl Karnegi", country: "AQSH", born: "1888", bio: "Muloqot va notiqlik sanʼati boʻyicha klassik kitoblar muallifi." },
  { id: "a-frankl", slug: "viktor-frankl", name: "Viktor Frankl", country: "Avstriya", born: "1905", bio: "Psixiatr, logoterapiya asoschisi. Kontslagerdan omon qolgan olim." },
  { id: "a-harari", slug: "yuval-noah-harari", name: "Yuval Noy Harari", country: "Isroil", born: "1976", bio: "Tarixchi. “Sapiens” va “Homo Deus” kitoblari bilan dunyoga tanilgan." },
  { id: "a-kahneman", slug: "daniel-kahneman", name: "Daniel Kaneman", country: "AQSH", born: "1934", bio: "Psixolog, iqtisodiyot boʻyicha Nobel mukofoti sovrindori." },
  { id: "a-hawking", slug: "stephen-hawking", name: "Stiven Xoking", country: "Buyuk Britaniya", born: "1942", bio: "Nazariy fizik va kosmolog, ilmiy-ommabop asarlar muallifi." },
  { id: "a-martin", slug: "robert-c-martin", name: "Robert C. Martin", country: "AQSH", born: "1952", bio: "“Uncle Bob” nomi bilan tanilgan dasturchi, toza kod tamoyillari muallifi." },
  { id: "a-haverbeke", slug: "marijn-haverbeke", name: "Marijn Haverbeke", country: "Niderlandiya", born: "1983", bio: "Dasturchi, CodeMirror va ProseMirror loyihalari muallifi." },
  { id: "a-isaacson", slug: "walter-isaacson", name: "Uolter Ayzekson", country: "AQSH", born: "1952", bio: "Jurnalist va biograf. Stiv Jobs, Eynshteyn va Leonardo da Vinchi haqida kitoblar yozgan." },
  { id: "a-nawawi", slug: "imom-navaviy", name: "Imom Navaviy", country: "Shom", born: "1233", bio: "Mashhur muhaddis va faqih. “Riyozus solihin” va “Qirq hadis” toʻplamlari muallifi." },
  { id: "a-hunt", slug: "andrew-hunt-david-thomas", name: "Endryu Xant, Deyvid Tomas", country: "AQSH", bio: "Dasturchilar va mualliflar, “The Pragmatic Programmer” kitobi va Agile manifesti hammualliflari." },
  { id: "a-ries", slug: "al-ries-jack-trout", name: "El Rays, Jek Traut", country: "AQSH", bio: "Marketing strategiyasi boʻyicha mutaxassislar, “pozitsiyalash” tushunchasi mualliflari." },
  { id: "a-xalq", slug: "xalq-ogzaki-ijodi", name: "Xalq ogʻzaki ijodi", country: "Oʻzbekiston", bio: "Avloddan avlodga oʻtib kelayotgan oʻzbek xalq ertaklari, dostonlari va maqollari." },
  { id: "a-sahifa", slug: "sahifa-tahririyati", name: "Sahifa tahririyati", country: "Oʻzbekiston", bio: "Sahifa Press nashriyotining oʻquv va amaliy qoʻllanmalar tayyorlovchi mualliflar jamoasi (demo)." },
  { id: "a-vohidov", slug: "erkin-vohidov", name: "Erkin Vohidov", country: "Oʻzbekiston", born: "1936", bio: "Oʻzbekiston xalq shoiri. “Ruhlar isyoni” dostoni va “Oʻzbegim” qasidasi muallifi." },
];

// ---------- helpers ----------

/** Builds a valid ISBN-13 under the Uzbekistan registration group (9943). Demo values. */
function isbn(n: number): string {
  const body = `9789943${String(n).padStart(5, "0")}`;
  const digits = body.split("").map(Number);
  const sum = digits.reduce((s, d, i) => s + d * (i % 2 === 0 ? 1 : 3), 0);
  const check = (10 - (sum % 10)) % 10;
  return `978-9943-${body.slice(7, 9)}-${body.slice(9, 12)}-${check}`;
}

type Spec = {
  slug: string;
  title: string;
  subtitle?: string;
  author: string;
  publisher: string;
  cats: string[];
  desc: string;
  lang?: "uz" | "ru" | "en";
  pages: number;
  year: number;
  tone: [string, string];
  style: Book["coverStyle"];
  hard?: [price: number, compare?: number, stock?: number];
  soft?: [price: number, compare?: number, stock?: number];
  pdf?: [price: number, compare?: number];
  epub?: [price: number, compare?: number];
  rating: number;
  rc: number;
  rank: number;
  created: string;
  tags?: string[];
  excerpt?: string;
};

function mk(s: Spec, i: number): Book {
  const id = `b-${s.slug}`;
  const variants: BookVariant[] = [];
  if (s.hard) variants.push({ id: `${id}-hard`, format: "physical", label: "Qattiq muqova", price: s.hard[0], compareAtPrice: s.hard[1], stock: s.hard[2] ?? 24 });
  if (s.soft) variants.push({ id: `${id}-soft`, format: "physical", label: "Yumshoq muqova", price: s.soft[0], compareAtPrice: s.soft[1], stock: s.soft[2] ?? 30 });
  if (s.epub) variants.push({ id: `${id}-epub`, format: "digital", fileType: "epub", label: "EPUB", price: s.epub[0], compareAtPrice: s.epub[1], stock: 9999 });
  if (s.pdf) variants.push({ id: `${id}-pdf`, format: "digital", fileType: "pdf", label: "PDF", price: s.pdf[0], compareAtPrice: s.pdf[1], stock: 9999 });
  return {
    id,
    slug: s.slug,
    title: s.title,
    subtitle: s.subtitle,
    authorId: s.author,
    publisherId: s.publisher,
    categoryIds: s.cats,
    description: s.desc,
    language: s.lang ?? "uz",
    pages: s.pages,
    year: s.year,
    isbn: isbn(1201 + i * 37),
    coverTone: s.tone,
    coverStyle: s.style,
    variants,
    rating: s.rating,
    ratingCount: s.rc,
    salesRank: s.rank,
    createdAt: s.created,
    tags: s.tags ?? [],
    previewExcerpt: s.excerpt,
  };
}

const specs: Spec[] = [
  { slug: "otkan-kunlar", title: "Oʻtkan kunlar", author: "a-qodiriy", publisher: "p-sharq", cats: ["c-badiiy"], pages: 416, year: 2023, tone: ["#6E2B22", "#F3E6CF"], style: "classic", hard: [89000, undefined, 42], epub: [35000], rating: 4.9, rc: 1284, rank: 1, created: "2025-02-10", tags: ["klassika", "roman"],
    desc: "Otabek va Kumushning fojiaviy muhabbati orqali XIX asr Turkistonining ijtimoiy hayoti, urf-odatlari va siyosiy kurashlari jonli tasvirlangan. Oʻzbek adabiyotidagi ilk roman bugun ham har bir kitobxon javonining toʻrida turadi.",
    excerpt: "Toshkentning Kuduk-boshi mahallasida, katta koʻchaning ikki tarafida kichik-kichik doʻkonlar bor edi. Kuz oqshomi, quyosh botib borar, mahalla bolalari hali ham koʻchada oʻynashardi…" },
  { slug: "mehrobdan-chayon", title: "Mehrobdan chayon", author: "a-qodiriy", publisher: "p-sharq", cats: ["c-badiiy"], pages: 352, year: 2022, tone: ["#2E3B2F", "#E9D9B4"], style: "classic", hard: [79000, 92000, 18], epub: [32000], rating: 4.8, rc: 642, rank: 9, created: "2024-11-02", tags: ["klassika", "roman"],
    desc: "Qoʻqon xonligi saroyidagi fitnalar, Anvar va Raʼnoning sevgisi hamda hokimiyat va ikkiyuzlamachilik haqidagi roman. Qodiriyning oʻtkir kinoyasi va boy tili bilan yozilgan durdona." },
  { slug: "kecha-va-kunduz", title: "Kecha va kunduz", author: "a-cholpon", publisher: "p-ggulom", cats: ["c-badiiy"], pages: 320, year: 2023, tone: ["#1E2A3A", "#D8C7A0"], style: "modern", hard: [85000, undefined, 15], pdf: [30000], rating: 4.8, rc: 511, rank: 12, created: "2025-01-15", tags: ["klassika"],
    desc: "Zebining taqdiri misolida mustamlaka davri ayolining fojiasi, jamiyatdagi zulm va erk orzusi aks etgan roman. Choʻlponning sheʼriy nasri har bir jumlaga alohida ohang beradi." },
  { slug: "dunyoning-ishlari", title: "Dunyoning ishlari", author: "a-hoshimov", publisher: "p-sharq", cats: ["c-badiiy"], pages: 224, year: 2024, tone: ["#B6845A", "#2A1D14"], style: "minimal", soft: [59000, 69000, 60], epub: [25000], rating: 4.9, rc: 2140, rank: 2, created: "2025-03-01", tags: ["ona", "qissa"],
    desc: "Ona haqidagi eng samimiy kitoblardan biri. Kichik hikoyalardan tarkib topgan bu qissa har bir kitobxonni oʻz onasini eslashga, uning qadriga yetishga undaydi.",
    excerpt: "Onam meni maktabga birinchi marta olib borgan kunni hech unutolmayman. U kuni ertalab oyim yangi koʻylagimni dazmollab, boshimni silab qoʻydi…" },
  { slug: "ikki-eshik-orasi", title: "Ikki eshik orasi", author: "a-hoshimov", publisher: "p-sharq", cats: ["c-badiiy"], pages: 512, year: 2023, tone: ["#3C2F2F", "#EADBC8"], style: "classic", hard: [98000, undefined, 20], epub: [38000], rating: 4.8, rc: 980, rank: 6, created: "2024-09-20", tags: ["roman"],
    desc: "Urush va undan keyingi yillar, bir necha avlod taqdiri bir necha qahramon tilidan hikoya qilinadi. Hayot va oʻlim, sadoqat va xiyonat oraligʻidagi inson qalbi haqida roman." },
  { slug: "sarob", title: "Sarob", author: "a-qahhor", publisher: "p-ggulom", cats: ["c-badiiy"], pages: 288, year: 2022, tone: ["#C9A66B", "#1F1A14"], style: "bold", soft: [62000], rating: 4.6, rc: 301, rank: 22, created: "2024-06-11", tags: ["roman"],
    desc: "Shuhratparastlik va vijdon oʻrtasida qolgan Saidiyning hayoti. Abdulla Qahhorning yagona yirik romani — psixologik chuqurligi bilan bugun ham dolzarb." },
  { slug: "ufq", title: "Ufq", subtitle: "Trilogiya", author: "a-said", publisher: "p-ggulom", cats: ["c-badiiy"], pages: 640, year: 2021, tone: ["#2D4A5A", "#F0E2C3"], style: "modern", hard: [115000, 135000, 9], rating: 4.7, rc: 276, rank: 25, created: "2024-04-05", tags: ["trilogiya"],
    desc: "Urush yillarida qishloq hayoti, mehnat va sabr haqida keng koʻlamli trilogiya. Said Ahmadning iliq yumori va yorqin xarakterlari bilan." },
  { slug: "shum-bola", title: "Shum bola", author: "a-ggulom", publisher: "p-yangiasr", cats: ["c-badiiy", "c-bolalar"], pages: 176, year: 2024, tone: ["#E0A43A", "#2B1B0E"], style: "bold", soft: [45000, undefined, 80], epub: [19000], rating: 4.9, rc: 1530, rank: 4, created: "2025-04-18", tags: ["sarguzasht", "yumor"],
    desc: "Shoʻx va topqir bolaning sarguzashtlari — kulgi, qiziqarli voqealar va eski Toshkent manzaralari. Ota-ona va farzand birga oʻqiydigan kitob." },
  { slug: "sariq-devni-minib", title: "Sariq devni minib", author: "a-tohtaboyev", publisher: "p-yangiasr", cats: ["c-bolalar"], pages: 256, year: 2024, tone: ["#F2C14E", "#1B2A41"], style: "bold", hard: [69000, 79000, 35], rating: 4.8, rc: 890, rank: 8, created: "2025-05-02", tags: ["sarguzasht"],
    desc: "Hoshimjonning sehrli qalpoqcha topib olgani va undan keyingi kulgili sarguzashtlari. Dangasalik va yolgʻonning oqibatlari haqida quvnoq roman." },
  { slug: "kichkina-shahzoda", title: "Kichkina shahzoda", author: "a-exupery", publisher: "p-yangiasr", cats: ["c-bolalar", "c-badiiy"], pages: 112, year: 2024, tone: ["#1F3B6B", "#F6D77B"], style: "minimal", hard: [55000, undefined, 50], epub: [18000], pdf: [18000], rating: 4.9, rc: 1720, rank: 3, created: "2025-06-10", tags: ["ertak", "jahon klassikasi"],
    desc: "Kichik sayyoradan kelgan shahzodaning hikoyasi — doʻstlik, mehr va kattalar unutgan oddiy haqiqatlar haqida. Har yoshda boshqacha oʻqiladigan kitob.",
    excerpt: "Mana mening sirim, u juda oddiy: faqat yurak bilan qaragandagina aniq koʻrish mumkin. Eng muhim narsani koʻz bilan koʻrib boʻlmaydi…" },
  { slug: "alkimyogar", title: "Alkimyogar", author: "a-coelho", publisher: "p-yangiasr", cats: ["c-badiiy"], lang: "uz", pages: 192, year: 2023, tone: ["#D9A441", "#3A2412"], style: "modern", soft: [65000, 75000, 45], epub: [28000], rating: 4.7, rc: 1105, rank: 5, created: "2024-12-12", tags: ["jahon adabiyoti"],
    desc: "Andalusiyalik choʻpon Santyagoning xazina izlab Misrga qilgan sayohati. Orzu ortidan borish va taqdir belgilarini oʻqish haqidagi falsafiy ertak." },
  { slug: "jinoyat-va-jazo", title: "Jinoyat va jazo", author: "a-dostoyevskiy", publisher: "p-sharq", cats: ["c-badiiy"], pages: 608, year: 2022, tone: ["#2B2B2B", "#C8B28A"], style: "classic", hard: [109000, undefined, 12], epub: [35000], rating: 4.8, rc: 432, rank: 18, created: "2024-03-08", tags: ["jahon klassikasi"],
    desc: "Talaba Raskolnikovning jinoyati va uning ruhiy azoblari. Axloq, gunoh va najot haqidagi jahon adabiyotining eng buyuk psixologik romanlaridan biri." },
  { slug: "anna-karenina", title: "Anna Karenina", author: "a-tolstoy", publisher: "p-sharq", cats: ["c-badiiy"], lang: "ru", pages: 864, year: 2021, tone: ["#5A1E2B", "#EBD8C0"], style: "classic", hard: [135000, 155000, 7], rating: 4.7, rc: 288, rank: 30, created: "2023-10-01", tags: ["jahon klassikasi"],
    desc: "Rus jamiyatida muhabbat, oila va ijtimoiy qoidalar toʻqnashuvi. Tolstoyning eng mashhur romanlaridan biri — rus tilidagi nashr." },
  { slug: "atom-odatlar", title: "Atom odatlar", subtitle: "Kichik oʻzgarishlar — ulkan natijalar", author: "a-clear", publisher: "p-sahifa", cats: ["c-psixologiya"], pages: 320, year: 2024, tone: ["#F4EDE1", "#1A1A1A"], style: "minimal", soft: [99000, 119000, 70], epub: [45000], pdf: [45000], rating: 4.9, rc: 2650, rank: 1, created: "2025-08-01", tags: ["odatlar", "bestseller"],
    desc: "Yaxshi odatlarni qanday shakllantirish va yomonlaridan qanday qutulish mumkin? Jeyms Klir ilmiy asoslangan, amaliy tizimni sodda tilda tushuntiradi: har kuni 1% yaxshilanish.",
    excerpt: "Odatlar — oʻz-oʻzini rivojlantirishning murakkab foizlari. Pul murakkab foiz bilan koʻpaygani kabi, odatlaringiz natijasi ham takrorlangan sari koʻpayib boradi…" },
  { slug: "boy-ota-kambagal-ota", title: "Boy ota, kambagʻal ota", author: "a-kiyosaki", publisher: "p-sahifa", cats: ["c-biznes"], pages: 288, year: 2023, tone: ["#5B2C83", "#F2D16B"], style: "bold", soft: [85000, 99000, 55], epub: [39000], rating: 4.6, rc: 1840, rank: 7, created: "2024-08-14", tags: ["moliya"],
    desc: "Boylar farzandlariga pul haqida nimani oʻrgatadi? Aktiv va passiv farqi, moliyaviy savodxonlik va pul siz uchun ishlashi haqida klassik kitob." },
  { slug: "dost-orttirish-sanati", title: "Doʻst orttirish va odamlarga taʼsir oʻtkazish sanʼati", author: "a-carnegie", publisher: "p-sahifa", cats: ["c-psixologiya", "c-biznes"], pages: 304, year: 2023, tone: ["#C0392B", "#FBF3E6"], style: "bold", soft: [75000, undefined, 40], epub: [32000], rating: 4.6, rc: 970, rank: 14, created: "2024-07-19", tags: ["muloqot"],
    desc: "Muloqot sanʼati boʻyicha eng mashhur qoʻllanma. Odamlar bilan til topishish, ishontirish va yetakchilik tamoyillari — hayotiy misollar bilan." },
  { slug: "hayot-mazmunini-izlab", title: "Hayot mazmunini izlab", author: "a-frankl", publisher: "p-sahifa", cats: ["c-psixologiya"], pages: 176, year: 2024, tone: ["#1E1E1E", "#E8C07D"], style: "minimal", soft: [69000, undefined, 25], epub: [29000], rating: 4.9, rc: 760, rank: 11, created: "2025-07-07", tags: ["maʼno", "logoterapiya"],
    desc: "Kontslager dahshatlaridan omon qolgan psixiatrning insonni har qanday sharoitda ham yashashga undaydigan kuch — maʼno haqidagi mulohazalari." },
  { slug: "tez-va-sekin-fikrlash", title: "Tez va sekin fikrlash", author: "a-kahneman", publisher: "p-sahifa", cats: ["c-psixologiya", "c-ilmiy"], pages: 512, year: 2024, tone: ["#E6E1D8", "#20323F"], style: "minimal", hard: [129000, 149000, 14], epub: [55000], rating: 4.7, rc: 412, rank: 16, created: "2025-09-15", tags: ["qaror qabul qilish"],
    desc: "Miyamizdagi ikki tizim — tezkor, hissiy “1-tizim” va sekin, mantiqiy “2-tizim” qaror qabul qilishimizga qanday taʼsir qiladi? Nobel sovrindorining asosiy asari." },
  { slug: "sapiens", title: "Sapiens", subtitle: "Insoniyatning qisqacha tarixi", author: "a-harari", publisher: "p-sahifa", cats: ["c-tarix", "c-ilmiy"], pages: 512, year: 2023, tone: ["#E5D3B3", "#8A2D1E"], style: "modern", hard: [139000, 159000, 22], epub: [55000], pdf: [55000], rating: 4.8, rc: 1990, rank: 3, created: "2025-01-28", tags: ["tarix", "bestseller"],
    desc: "Ovchi-termachilardan sunʼiy intellektgacha — Homo sapiens qanday qilib sayyoramizni egallab oldi? Tarix, biologiya va iqtisodiyotni birlashtirgan hayratlanarli hikoya." },
  { slug: "boburnoma", title: "Boburnoma", author: "a-bobur", publisher: "p-sharq", cats: ["c-tarix"], pages: 456, year: 2022, tone: ["#3E2B1A", "#D9B26F"], style: "classic", hard: [119000, undefined, 16], pdf: [40000], rating: 4.9, rc: 602, rank: 10, created: "2024-05-21", tags: ["memuar", "temuriylar"],
    desc: "Zahiriddin Muhammad Boburning oʻz hayoti, yurishlari, Fargʻona, Samarqand, Kobul va Hindiston haqidagi xotiralari. Tarixiy manba va badiiy durdona." },
  { slug: "stiv-jobs", title: "Stiv Jobs", author: "a-isaacson", publisher: "p-sahifa", cats: ["c-tarix", "c-biznes", "c-texno"], pages: 656, year: 2024, tone: ["#FFFFFF", "#111111"], style: "minimal", hard: [159000, undefined, 10], epub: [59000], rating: 4.7, rc: 540, rank: 20, created: "2025-10-03", tags: ["biografiya"],
    desc: "Apple asoschisining rasmiy biografiyasi. Yuzdan ortiq suhbat asosida yozilgan — ijodkorlik, qatʼiyat va mukammallikka intilish haqida." },
  { slug: "vaqtning-qisqacha-tarixi", title: "Vaqtning qisqacha tarixi", author: "a-hawking", publisher: "p-oqituvchi", cats: ["c-ilmiy"], pages: 256, year: 2023, tone: ["#0F1B2D", "#9EC5E8"], style: "modern", soft: [79000, 89000, 30], epub: [33000], rating: 4.7, rc: 488, rank: 19, created: "2025-02-27", tags: ["koinot", "fizika"],
    desc: "Katta portlashdan qora tuynuklargacha — koinot qanday paydo boʻlgan va qayoqqa ketmoqda? Murakkab fizika oddiy til bilan." },
  { slug: "toza-kod", title: "Toza kod", subtitle: "Clean Code", author: "a-martin", publisher: "p-sahifa", cats: ["c-texno"], pages: 464, year: 2024, tone: ["#1D2B36", "#7FD1AE"], style: "modern", soft: [149000, 169000, 18], epub: [69000], pdf: [69000], rating: 4.8, rc: 356, rank: 13, created: "2025-08-22", tags: ["dasturlash"],
    desc: "Oʻqilishi oson, qoʻllab-quvvatlanadigan kod yozish tamoyillari: nomlash, funksiyalar, testlar va refaktoring. Har bir dasturchi uchun majburiy kitob." },
  { slug: "eloquent-javascript", title: "Eloquent JavaScript", author: "a-haverbeke", publisher: "p-sahifa", cats: ["c-texno"], lang: "en", pages: 472, year: 2024, tone: ["#F7DF4C", "#1E1E1E"], style: "bold", pdf: [49000], epub: [49000], rating: 4.6, rc: 210, rank: 28, created: "2025-11-12", tags: ["javascript", "raqamli"],
    desc: "JavaScript tilini noldan chuqur darajagacha oʻrgatadigan zamonaviy qoʻllanma — mashqlar va loyihalar bilan. Ingliz tilidagi raqamli nashr." },
  { slug: "python-dasturlash-asoslari", title: "Python: dasturlash asoslari", author: "a-sahifa", publisher: "p-oqituvchi", cats: ["c-texno", "c-ilmiy"], pages: 280, year: 2025, tone: ["#2B5B84", "#FFD43B"], style: "bold", soft: [89000, undefined, 26], pdf: [39000], rating: 4.5, rc: 98, rank: 31, created: "2025-11-28", tags: ["python", "yangi"],
    desc: "Dasturlashni endi boshlayotganlar uchun amaliy qoʻllanma: oʻzgaruvchilar, sikllar, funksiyalar, fayllar va kichik loyihalar." },
  { slug: "riyozus-solihin", title: "Riyozus solihin", author: "a-nawawi", publisher: "p-hilol", cats: ["c-diniy"], pages: 720, year: 2023, tone: ["#1F4A3A", "#D8C08A"], style: "classic", hard: [145000, undefined, 20], rating: 4.9, rc: 410, rank: 15, created: "2024-10-10", tags: ["hadis"],
    desc: "Imom Navaviyning axloq, odob va ibodatga oid hadislar toʻplami. Izohlari bilan oʻzbek tilidagi nashr." },
  { slug: "qirq-hadis", title: "Qirq hadis", author: "a-nawawi", publisher: "p-hilol", cats: ["c-diniy"], pages: 160, year: 2024, tone: ["#E9E2D0", "#2F4A3A"], style: "minimal", soft: [39000, 45000, 60], epub: [15000], rating: 4.9, rc: 350, rank: 21, created: "2025-03-19", tags: ["hadis"],
    desc: "Islom taʼlimotining asosiy tamoyillarini qamrab olgan qirq ikki hadis va ularning sharhi — ixcham, qulay nashr." },
  { slug: "xamsa-saylanma", title: "Xamsa", subtitle: "Saylanma", author: "a-navoiy", publisher: "p-ggulom", cats: ["c-sheriyat", "c-badiiy"], pages: 544, year: 2021, tone: ["#4A1E3A", "#E6C77A"], style: "classic", hard: [129000, undefined, 8], rating: 4.9, rc: 220, rank: 26, created: "2023-12-01", tags: ["mumtoz"],
    desc: "Navoiyning beshta dostonidan saylanma — “Hayrat ul-abror”, “Farhod va Shirin”, “Layli va Majnun”, “Sabʼai sayyor”, “Saddi Iskandariy”. Nasriy bayon bilan." },
  { slug: "ruhlar-isyoni", title: "Ruhlar isyoni", author: "a-vohidov", publisher: "p-ggulom", cats: ["c-sheriyat"], pages: 192, year: 2023, tone: ["#2A2A3C", "#E7B76A"], style: "modern", soft: [49000, undefined, 30], epub: [20000], rating: 4.8, rc: 180, rank: 33, created: "2024-02-14", tags: ["doston"],
    desc: "Erkin Vohidovning hind shoiri Nazrul Islom hayotiga bagʻishlangan mashhur dostoni va tanlangan sheʼrlari." },
  { slug: "kelinlar-qozgoloni", title: "Kelinlar qoʻzgʻoloni", author: "a-said", publisher: "p-ggulom", cats: ["c-badiiy"], pages: 128, year: 2024, tone: ["#E7A6A1", "#3B1E1E"], style: "bold", soft: [42000, 49000, 40], rating: 4.7, rc: 330, rank: 24, created: "2025-05-30", tags: ["komediya"],
    desc: "Farmonbibi va uning kelinlari haqidagi mashhur komediya — oilaviy munosabatlar haqida yumor bilan." },
  { slug: "ogri-hikoyalar", title: "Oʻgʻri", subtitle: "Tanlangan hikoyalar", author: "a-qahhor", publisher: "p-ggulom", cats: ["c-badiiy"], pages: 240, year: 2024, tone: ["#D6CFC2", "#2B2B2B"], style: "minimal", soft: [52000, undefined, 0], epub: [22000], rating: 4.7, rc: 150, rank: 35, created: "2025-06-25", tags: ["hikoyalar"],
    desc: "“Oʻgʻri”, “Bemor”, “Anor” va boshqa hikoyalar — Abdulla Qahhorning qisqa, ammo chuqur maʼnoli novellalaridan saylanma." },
  { slug: "homo-deus", title: "Homo Deus", subtitle: "Ertangi kunning qisqacha tarixi", author: "a-harari", publisher: "p-sahifa", cats: ["c-ilmiy", "c-tarix"], pages: 464, year: 2025, tone: ["#0E0E0E", "#E94F37"], style: "bold", hard: [145000, undefined, 15], epub: [55000], rating: 4.6, rc: 120, rank: 23, created: "2025-12-01", tags: ["kelajak", "yangi"],
    desc: "Ochlik, vabo va urushni yengib oʻtgan insoniyat endi nimaga intiladi? Texnologiya, maʼlumotlar va oʻlmaslik orzusi haqidagi mulohazalar." },
  { slug: "pragmatik-dasturchi", title: "Pragmatik dasturchi", author: "a-hunt", publisher: "p-sahifa", cats: ["c-texno"], pages: 352, year: 2025, tone: ["#ECE7DE", "#B23A2B"], style: "minimal", pdf: [59000, 79000], epub: [59000, 79000], rating: 4.7, rc: 76, rank: 32, created: "2025-12-05", tags: ["karyera", "raqamli"],
    desc: "Dasturchilik hunari haqida amaliy maslahatlar: avtomatlashtirish, masʼuliyat, oʻrganish va professional oʻsish." },
  { slug: "ertaklar-olami", title: "Ertaklar olami", subtitle: "Oʻzbek xalq ertaklari", author: "a-xalq", publisher: "p-yangiasr", cats: ["c-bolalar"], pages: 144, year: 2025, tone: ["#2F7A6B", "#FCE9B8"], style: "bold", hard: [72000, 85000, 28], rating: 4.8, rc: 64, rank: 29, created: "2025-11-20", tags: ["ertak", "yangi"],
    desc: "“Zumrad va Qimmat”, “Uch ogʻa-ini botirlar” va boshqa sevimli xalq ertaklari — rangli illyustratsiyalar bilan." },
  { slug: "marketing-asoslari", title: "Marketing: 22 qatʼiy qonun", author: "a-ries", publisher: "p-sahifa", cats: ["c-biznes"], pages: 160, year: 2025, tone: ["#111111", "#F5B700"], style: "bold", soft: [69000, undefined, 33], epub: [29000], rating: 4.4, rc: 88, rank: 27, created: "2025-12-08", tags: ["marketing", "yangi"],
    desc: "Brend, pozitsiyalash va bozorni egallash qoidalari — qisqa boblarda, misollar bilan." },
];

export const books: Book[] = specs.map(mk);

export const promoCodes = [
  { code: "KITOB10", description: "Barcha kitoblarga 10% chegirma", type: "percent", value: 10, active: true },
  { code: "YANGI20", description: "200 000 soʻmdan ortiq xaridlarga 20% chegirma", type: "percent", value: 20, minSubtotal: 200000, active: true },
  { code: "BEPUL", description: "Bepul yetkazib berish", type: "free_delivery", value: 0, active: true },
  { code: "SAHIFA25K", description: "250 000 soʻmdan ortiq xaridga 25 000 soʻm chegirma", type: "fixed", value: 25000, minSubtotal: 250000, active: true },
] as const;
