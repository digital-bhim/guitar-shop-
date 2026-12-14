export type Product = {
  slug: string; name: string; brand: string; category: string; price: number;
  originalPrice?: number; rating: number; reviews: number; image: string;
  images: string[]; description: string; specs: string[]; popularity: number; newest: number;
};

const imgs = {
  acoustic: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=1200&q=85",
  acoustic2: "https://images.unsplash.com/photo-1525201548942-d8732f6617a0?auto=format&fit=crop&w=1200&q=85",
  classical: "https://images.unsplash.com/photo-1550985616-10810253b84d?auto=format&fit=crop&w=1200&q=85",
  electric: "https://images.unsplash.com/photo-1564186763535-ebb21ef5277f?auto=format&fit=crop&w=1200&q=85",
  electric2: "https://images.unsplash.com/photo-1550291652-6ea9114a47b1?auto=format&fit=crop&w=1200&q=85",
  bass: "https://images.unsplash.com/photo-1445985543470-41fba5c3144a?auto=format&fit=crop&w=1200&q=85",
  ukulele: "https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=1200&q=85",
  accessories: "https://images.unsplash.com/photo-1488376739361-ed24c9beb6d0?auto=format&fit=crop&w=1200&q=85",
};

const make = (p: Omit<Product, "images">): Product => ({ ...p, images: [p.image, imgs.acoustic2, imgs.electric] });

export const products: Product[] = [
  make({slug:"yamaha-f310",name:"Yamaha F310 Acoustic Guitar",brand:"Yamaha",category:"Acoustic Guitars",price:16500,originalPrice:18500,rating:4.8,reviews:42,image:imgs.acoustic,description:"A dependable, warm-sounding acoustic made for new players and everyday practice.",specs:["Spruce top","Meranti back & sides","Rosewood fingerboard","Natural gloss finish"],popularity:98,newest:6}),
  make({slug:"fender-cd-60",name:"Fender CD-60 Acoustic Guitar",brand:"Fender",category:"Acoustic Guitars",price:28000,rating:4.7,reviews:31,image:imgs.acoustic2,description:"Classic dreadnought tone with comfortable playability and a bold, balanced voice.",specs:["Laminated spruce top","Dreadnought body","Walnut fingerboard","Scalloped X bracing"],popularity:91,newest:5}),
  make({slug:"yamaha-c40",name:"Yamaha C40 Classical Guitar",brand:"Yamaha",category:"Classical Guitars",price:19500,rating:4.9,reviews:27,image:imgs.classical,description:"A welcoming nylon-string classical with a mellow voice and forgiving feel.",specs:["Spruce top","Nato neck","Nylon strings","Gloss finish"],popularity:89,newest:4}),
  make({slug:"squier-stratocaster",name:"Squier Stratocaster Electric Guitar",brand:"Squier",category:"Electric Guitars",price:45000,originalPrice:49000,rating:4.8,reviews:19,image:imgs.electric,description:"Iconic styling, versatile tones and an easy-playing neck for expressive musicians.",specs:["Poplar body","Three single-coil pickups","5-way switching","Synchronized tremolo"],popularity:96,newest:8}),
  make({slug:"cort-ad810",name:"Cort AD810 Acoustic Guitar",brand:"Cort",category:"Acoustic Guitars",price:22000,rating:4.6,reviews:23,image:imgs.acoustic,description:"Full-bodied acoustic character, clean construction and outstanding everyday value.",specs:["Spruce top","Mahogany back & sides","Dovetail neck joint","Open pore finish"],popularity:78,newest:3}),
  make({slug:"ibanez-grx",name:"Ibanez GRX Electric Guitar",brand:"Ibanez",category:"Electric Guitars",price:38000,originalPrice:42000,rating:4.7,reviews:18,image:imgs.electric2,description:"Fast, energetic and versatile—built for players exploring rock and modern styles.",specs:["Poplar body","Maple neck","H-S-H pickups","T106 tremolo bridge"],popularity:87,newest:7}),
  make({slug:"yamaha-trbx174",name:"Yamaha TRBX174 Bass Guitar",brand:"Yamaha",category:"Bass Guitars",price:39000,rating:4.8,reviews:16,image:imgs.bass,description:"A comfortable four-string bass with a focused low end and flexible pickup pairing.",specs:["Alder body","Maple neck","P/J pickup configuration","Vintage-style bridge"],popularity:82,newest:2}),
  make({slug:"mahalo-ukulele",name:"Mahalo Ukulele",brand:"Mahalo",category:"Ukuleles",price:5500,rating:4.5,reviews:38,image:imgs.ukulele,description:"Bright, joyful and portable—an approachable instrument for first chords and travel.",specs:["Soprano size","Sengon body","Mahogany neck","Geared tuners"],popularity:85,newest:1}),
  make({slug:"essential-guitar-kit",name:"Essential Guitar Accessory Kit",brand:"NGH",category:"Accessories",price:3500,rating:4.6,reviews:14,image:imgs.accessories,description:"The practical essentials every guitarist needs for practice, setup and care.",specs:["Padded strap","Clip-on tuner","Picks & capo","Polishing cloth"],popularity:71,newest:9}),
];

export const categories = [
  {name:"Acoustic Guitars",slug:"Acoustic Guitars",image:imgs.acoustic,desc:"Warm, natural tone for every story."},
  {name:"Electric Guitars",slug:"Electric Guitars",image:imgs.electric,desc:"Shape your sound and turn it up."},
  {name:"Classical Guitars",slug:"Classical Guitars",image:imgs.classical,desc:"Nylon-string comfort and elegance."},
  {name:"Bass Guitars",slug:"Bass Guitars",image:imgs.bass,desc:"Find the pulse behind the music."},
  {name:"Ukuleles",slug:"Ukuleles",image:imgs.ukulele,desc:"Small instrument, bright energy."},
  {name:"Accessories",slug:"Accessories",image:imgs.accessories,desc:"Everything you need to keep playing."},
];

export const formatNpr = (value: number) => `NPR ${value.toLocaleString("en-IN")}`;
