import catalog from "./catalog.json";
export const image = (name: string) => "/images/" + name + ".webp";
export const whats =
  "https://chat.whatsapp.com/DAM4cB8bhlqF3pcNU7YLRl?s=cl&p=i&iam=2";
export const settings = {
  name: "Soul & Co.",
  slogan: "Uma casa com alma.",
  logo: "",
  instagram: "",
  whatsapp: whats,
  ivory: "#F7F4ED",
  sand: "#D8C6AD",
  blue: "#A8BEC5",
  olive: "#929B83",
  ink: "#665F50",
  white: "#FFFFFF",
  auto: false,
  seoTitle: "Soul & Co. | Home & Living",
  seoDescription:
    "Curadoria de decoração, design e mobiliário. Descubra peças para uma casa com alma.",
  shareImage: image("woven"),
  searchConsole: "",
  ga: "",
  pixel: "",
  essence:
    "Acreditamos que uma casa vai muito além de paredes e objetos.\n\nEla guarda histórias, traduz sentimentos e revela a essência de quem nela vive.\n\nA Soul & Co. nasceu para inspirar novas formas de viver, reunindo peças que valorizam a beleza da simplicidade, o aconchego e a personalidade de cada ambiente.\n\nNossa curadoria conecta você a descobertas especiais, selecionadas para transformar pequenos detalhes em grandes sensações.",
  footer:
    "A Soul & Co. realiza uma curadoria independente de produtos. Podemos receber comissões por compras realizadas através dos nossos links de afiliados, sem custo adicional para você. As compras são realizadas diretamente nos marketplaces parceiros.",
  clubTitle: "Uma casa com alma começa nos pequenos detalhes.",
  clubText:
    "Faça parte de uma comunidade dedicada a quem aprecia decoração, design, leveza e aconchego.\n\nReceba uma curadoria especial de peças, inspirações e oportunidades para transformar seu lar com elegância e personalidade.",
  clubImage: image("coral-white"),
};
export const popup = {
  enabled: true,
  title: "Faça parte do nosso universo.",
  description:
    "Descubra uma curadoria especial de decoração, design e aconchego. Receba inspirações, novidades e oportunidades selecionadas diretamente no seu WhatsApp.",
  image: image("woven"),
  button: "Explore o Catálogo de Produtos",
  link: whats,
  delay: 30,
  frequency: "session",
};
export const collections = [
  {
    id: "mar",
    url: "https://collshp.com/j5afxtabarato/category/4528357?view=storefront",
    slug: "refugios-a-beira-mar",
    name: "Refúgios à Beira-Mar",
    style: "Coastal Living · Mediterrâneo",
    description:
      "A leveza do litoral, todos os dias. Uma curadoria inspirada no azul do oceano, nas texturas naturais e na serenidade da vida à beira-mar.",
    image: image("hero"),
    color: "#A8BEC5",
  },
  {
    id: "natural",
    url: "https://collshp.com/j5afxtabarato/category/4528456?view=storefront",
    slug: "alma-natural",
    name: "Alma Natural",
    style: "Organic Modern · Japandi",
    description:
      "A beleza da simplicidade. Formas orgânicas, texturas naturais e tons acolhedores que celebram a harmonia entre a natureza e o lar.",
    image: image("tables"),
    color: "#929B83",
  },
  {
    id: "luz",
    url: "https://collshp.com/j5afxtabarato/category/4528515?view=storefront",
    slug: "luz-e-alma",
    name: "Luz & Alma",
    style: "Iluminação artesanal · Boho Natural",
    description:
      "Tramas naturais, formas orgânicas e luzes acolhedoras que transformam ambientes em refúgios de serenidade.",
    image: image("pendentes-luz-e-alma"),
    color: "#D8C6AD",
  },
  {id:"terra",slug:"fragmentos-da-terra",name:"Fragmentos da Terra",style:"Ágata natural",description:"Porta-copos, bandejas e apoios que revelam os veios e as cores de cada pedra.",image:image("7870"),color:"#A8BEC5",url:""},
  {id:"bandejas",slug:"formas-da-natureza",name:"Formas da Natureza",style:"Bandejas de madeira",description:"Bandejas de contornos orgânicos para compor a mesa, o aparador e os pequenos rituais da casa.",image:image("7876"),color:"#D8C6AD",url:""},
  {id:"formas",slug:"formas-da-alma",name:"Formas da Alma",style:"Esculturas e objetos",description:"Gestos, encontros e figuras da natureza em esculturas para estantes e aparadores.",image:image("7891"),color:"#929B83",url:""},
].map((x, i) => ({
  ...x,
  published: true,
  featured: true,
  layout: "grid",
  order: i + 1,
  button: "EXPLORE A COLEÇÃO",
  seoTitle: "",
  seoDescription: "",
  shareImage: "",
}));
export const products = [
  [
    "prints",
    "mar",
    "Tríptico do litoral",
    "Três quadros com paisagens à beira-mar.",
  ],
  [
    "coral-white",
    "mar",
    "Coral marfim",
    "Escultura decorativa de coral branco.",
  ],
  ["coral-blue", "mar", "Coral azul", "Forma orgânica inspirada no oceano."],
  [
    "tables",
    "natural",
    "Mesas de apoio orgânicas",
    "Duas mesas de madeira com alturas complementares.",
  ],
  [
    "woven",
    "mar",
    "Tramas de parede",
    "Composição de fibras naturais trançadas.",
  ],
].map(([id, parent, name, alt], i) => ({
  id,
  parent,
  name,
  alt,
  image: image(id),
  photos: "",
  video: "",
  description: "",
  order: i + 1,
  published: true,
}));
export const banners = [
  {
    id: "main",
    image: image("woven"),
    mobile: image("woven"),
    caption: "Tramas naturais",
    subcaption: "Fibras e texturas",
    title: "Uma casa com alma.",
    subtitle: "Pequenos detalhes. Grandes sensações.",
    description:
      "Descubra uma curadoria de peças que transformam espaços em lugares especiais.",
    button: "EXPLORE NOSSAS COLEÇÕES",
    link: "/#colecoes",
    overlay: true,
    order: 1,
    published: true,
  },
  {
    id: "coastal",
    image: image("triptico-kombi"),
    mobile: image("triptico-kombi"),
    caption: "Refúgios à Beira-Mar",
    subcaption: "Editorial litorâneo",
    title: "Refúgios à Beira-Mar",
    description: "",
    subtitle: "",
    button: "Conheça a coleção",
    link: "/colecoes/refugios-a-beira-mar",
    overlay: false,
    order: 2,
    published: true,
  },
  {
    id: "wood",
    image: image("tables"),
    mobile: image("tables"),
    caption: "Alma Natural",
    subcaption: "Madeira e formas orgânicas",
    title: "A beleza da simplicidade.",
    subtitle: "Madeira, textura e acolhimento.",
    description: collections[1].description,
    button: "CONHEÇA A COLEÇÃO",
    link: "/colecoes/alma-natural",
    overlay: true,
    order: 3,
    published: true,
  },
];
export const seed = {
  collections,
  collection_products: [...catalog.map(({photo, ...item}, i) => ({...item, image:image(photo), alt:item.description, photos:item.id === "SC-0001" ? image("7829") : "", video:"", published:true, order:i+1})), ...products.map(p => ({...p,order:p.order+100}))],
  collection_media: [],
  banners,
  site_settings: [{ id: "site", ...settings }],
  popup_settings: [{ id: "popup", ...popup }],
};
export const slugOK = (s: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
export function safeURL(s: string, kind = "link") {
  if (!s) return true;
  if (kind !== "shop" && /^\/(?!\/)[^\\\s]*$/.test(s)) return true;
  try {
    const u = new URL(s);
    return (
      u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      (kind !== "shop" || u.hostname === "collshp.com" ||
        ["shopee.com.br", "shope.ee", "shopee.com", "s.shopee.com.br"].some(
          (h) => u.hostname === h || u.hostname.endsWith("." + h),
        ))
    );
  } catch {
    return false;
  }
}
