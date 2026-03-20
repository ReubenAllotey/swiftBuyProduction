(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))s(i);new MutationObserver(i=>{for(const d of i)if(d.type==="childList")for(const n of d.addedNodes)n.tagName==="LINK"&&n.rel==="modulepreload"&&s(n)}).observe(document,{childList:!0,subtree:!0});function a(i){const d={};return i.integrity&&(d.integrity=i.integrity),i.referrerPolicy&&(d.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?d.credentials="include":i.crossOrigin==="anonymous"?d.credentials="omit":d.credentials="same-origin",d}function s(i){if(i.ep)return;i.ep=!0;const d=a(i);fetch(i.href,d)}})();const q=[{id:"1",name:"Electronics",slug:"electronics",image:"https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800&h=600&fit=crop"},{id:"2",name:"Fashion",slug:"fashion",image:"https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&h=600&fit=crop"},{id:"3",name:"Home & Garden",slug:"home-garden",image:"https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?w=800&h=600&fit=crop"},{id:"4",name:"Sports & Outdoors",slug:"sports-outdoors",image:"https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&h=600&fit=crop"},{id:"5",name:"Books",slug:"books",image:"https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=800&h=600&fit=crop"},{id:"6",name:"Toys & Games",slug:"toys-games",image:"https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=800&h=600&fit=crop"}],S=[{id:"1",name:"Wireless Noise-Cancelling Headphones",description:"Premium over-ear headphones with active noise cancellation, 30-hour battery life, and spacious sound for work and travel.",price:299.99,originalPrice:349.99,category:"Electronics",brand:"AudioTech",rating:4.8,reviewCount:1234,images:["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=800&fit=crop","https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&h=800&fit=crop"],inStock:!0,tags:["bestseller","new"],colors:["Black","Silver","Blue"]},{id:"2",name:"Smart Watch Series 7",description:"A fitness-first smartwatch with GPS, heart-rate insights, notifications, and water resistance for everyday wear.",price:399.99,category:"Electronics",brand:"TechWear",rating:4.6,reviewCount:892,images:["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=800&fit=crop","https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&h=800&fit=crop"],inStock:!0,tags:["featured"],colors:["Black","Rose Gold","Space Gray"]},{id:"3",name:"4K Ultra HD Camera",description:"A mirrorless camera with a 24.2 MP sensor, 4K capture, fast autofocus, and a flexible everyday kit lens.",price:1299.99,originalPrice:1499.99,category:"Electronics",brand:"PhotoPro",rating:4.9,reviewCount:567,images:["https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&h=800&fit=crop","https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800&h=800&fit=crop"],inStock:!0,tags:["bestseller"]},{id:"4",name:"Bluetooth Speaker Pro",description:"A rugged waterproof speaker with 360-degree sound, deep bass, and all-day battery life for outdoor sessions.",price:149.99,category:"Electronics",brand:"SoundWave",rating:4.5,reviewCount:2103,images:["https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&h=800&fit=crop","https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&h=800&fit=crop"],inStock:!0,colors:["Red","Blue","Black","Green"]},{id:"5",name:"Premium Leather Jacket",description:"A genuine leather jacket with a timeless silhouette, polished hardware, and a comfortable inner lining.",price:249.99,originalPrice:299.99,category:"Fashion",brand:"StyleCo",rating:4.7,reviewCount:445,images:["https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&h=800&fit=crop","https://images.unsplash.com/photo-1520975867597-0af37a22e31e?w=800&h=800&fit=crop"],inStock:!0,tags:["new"],sizes:["S","M","L","XL"],colors:["Black","Brown"]},{id:"6",name:"Designer Sunglasses",description:"Polarized sunglasses with UV400 protection, lightweight frames, and a classic everyday shape.",price:179.99,category:"Fashion",brand:"VisionLux",rating:4.4,reviewCount:678,images:["https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&h=800&fit=crop","https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&h=800&fit=crop"],inStock:!0,colors:["Black","Tortoise","Gold"]},{id:"7",name:"Classic Canvas Sneakers",description:"Comfortable low-top sneakers with a durable canvas upper and cushioned sole for daily wear.",price:79.99,category:"Fashion",brand:"UrbanStep",rating:4.3,reviewCount:1567,images:["https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&h=800&fit=crop","https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&h=800&fit=crop"],inStock:!0,tags:["bestseller"],sizes:["6","7","8","9","10","11"],colors:["White","Black","Red","Navy"]},{id:"8",name:"Wool Blend Coat",description:"A structured wool-blend coat with a clean button front, warm feel, and easy day-to-night styling.",price:199.99,originalPrice:259.99,category:"Fashion",brand:"WinterWear",rating:4.6,reviewCount:334,images:["https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=800&h=800&fit=crop","https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&h=800&fit=crop"],inStock:!0,sizes:["S","M","L","XL"],colors:["Camel","Gray","Navy"]},{id:"9",name:"Modern Table Lamp",description:"A minimalist LED lamp with adjustable brightness, touch controls, and a built-in USB charging port.",price:89.99,category:"Home & Garden",brand:"LightHouse",rating:4.5,reviewCount:892,images:["https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&h=800&fit=crop","https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=800&h=800&fit=crop"],inStock:!0,tags:["featured"],colors:["White","Black","Wood"]},{id:"10",name:"Ceramic Plant Pot Set",description:"A handcrafted set of three ceramic pots with drainage, bamboo trays, and a clean indoor look.",price:45.99,category:"Home & Garden",brand:"GreenSpace",rating:4.7,reviewCount:1245,images:["https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=800&h=800&fit=crop","https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=800&h=800&fit=crop"],inStock:!0,tags:["bestseller"]},{id:"11",name:"Premium Throw Pillow",description:"A soft velvet accent pillow with hypoallergenic fill and a machine-washable cover for easy upkeep.",price:34.99,category:"Home & Garden",brand:"CozyHome",rating:4.4,reviewCount:567,images:["https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800&h=800&fit=crop","https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&h=800&fit=crop"],inStock:!0,colors:["Navy","Gray","Blush","Mustard"]},{id:"12",name:"Bamboo Cutting Board Set",description:"Three eco-friendly bamboo boards with juice grooves, handles, and long-lasting kitchen utility.",price:49.99,category:"Home & Garden",brand:"EcoKitchen",rating:4.8,reviewCount:789,images:["https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&h=800&fit=crop","https://images.unsplash.com/photo-1565183928294-7d22f6c78a41?w=800&h=800&fit=crop"],inStock:!0,tags:["new"]},{id:"13",name:"Yoga Mat Pro",description:"An extra-thick non-slip exercise mat made from eco-friendly TPE, complete with a carrying strap.",price:59.99,originalPrice:79.99,category:"Sports & Outdoors",brand:"FitLife",rating:4.6,reviewCount:1456,images:["https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800&h=800&fit=crop","https://images.unsplash.com/photo-1592432678016-e910b452bdc1?w=800&h=800&fit=crop"],inStock:!0,tags:["bestseller"],colors:["Purple","Blue","Pink","Black"]},{id:"14",name:"Camping Tent - 4 Person",description:"A weather-ready family tent with easy setup, UV protection, airflow windows, and generous floor space.",price:189.99,category:"Sports & Outdoors",brand:"AdventureGear",rating:4.5,reviewCount:634,images:["https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?w=800&h=800&fit=crop","https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800&h=800&fit=crop"],inStock:!0,colors:["Green","Blue"]},{id:"15",name:"Stainless Steel Water Bottle",description:"A double-wall insulated bottle that keeps drinks cold for 24 hours and hot for 12 hours.",price:29.99,category:"Sports & Outdoors",brand:"HydroMax",rating:4.7,reviewCount:2234,images:["https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&h=800&fit=crop","https://images.unsplash.com/photo-1523362628745-0c100150b504?w=800&h=800&fit=crop"],inStock:!0,tags:["featured"],colors:["Black","White","Blue","Pink","Green"]},{id:"16",name:"Adjustable Dumbbells Set",description:"Space-saving dumbbells with quick dial adjustments, a storage tray, and a full at-home strength range.",price:349.99,originalPrice:399.99,category:"Sports & Outdoors",brand:"PowerFit",rating:4.9,reviewCount:456,images:["https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&h=800&fit=crop","https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=800&h=800&fit=crop"],inStock:!0,tags:["bestseller"]},{id:"17",name:"The Art of Programming",description:"A modern software guide that covers algorithms, patterns, data structures, and practical engineering habits.",price:49.99,category:"Books",brand:"TechBooks",rating:4.8,reviewCount:1123,images:["https://images.unsplash.com/photo-1532012197267-da84d127e765?w=800&h=800&fit=crop","https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=800&h=800&fit=crop"],inStock:!0,tags:["bestseller"]},{id:"18",name:"Mindfulness for Beginners",description:"An approachable introduction to meditation, stress reduction, and daily mindfulness habits.",price:24.99,category:"Books",brand:"WellnessPress",rating:4.5,reviewCount:889,images:["https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&h=800&fit=crop","https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=800&fit=crop"],inStock:!0},{id:"19",name:"Cookbook: World Flavors",description:"A richly photographed cookbook packed with more than 200 globally inspired recipes and kitchen guidance.",price:39.99,originalPrice:49.99,category:"Books",brand:"CulinaryArts",rating:4.7,reviewCount:567,images:["https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800&h=800&fit=crop","https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=800&h=800&fit=crop"],inStock:!0,tags:["new"]},{id:"20",name:"Science Fiction Collection",description:"A boxed set of award-winning science fiction novels spanning space opera, cyberpunk, and dystopian worlds.",price:69.99,category:"Books",brand:"Epic Tales",rating:4.9,reviewCount:345,images:["https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800&h=800&fit=crop","https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800&h=800&fit=crop"],inStock:!0,tags:["featured"]},{id:"21",name:"Building Blocks Set - 1000 Pieces",description:"A creative block set with specialty parts, wheels, windows, and plenty of room for imaginative builds.",price:59.99,category:"Toys & Games",brand:"BuildMaster",rating:4.6,reviewCount:1678,images:["https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=800&h=800&fit=crop","https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=800&h=800&fit=crop"],inStock:!0,tags:["bestseller"]},{id:"22",name:"Strategy Board Game",description:"A family-friendly strategy game with rich artwork, deep choices, and a satisfying 60 to 90 minute playtime.",price:44.99,category:"Toys & Games",brand:"GameNight",rating:4.8,reviewCount:892,images:["https://images.unsplash.com/photo-1606167668584-78701c57f13d?w=800&h=800&fit=crop","https://images.unsplash.com/photo-1632501641765-e568d28b0015?w=800&h=800&fit=crop"],inStock:!0,tags:["featured"]},{id:"23",name:"Remote Control Race Car",description:"A fast rechargeable RC car with 2.4 GHz control, sharp handling, and a playful weekend-ready design.",price:79.99,originalPrice:99.99,category:"Toys & Games",brand:"SpeedToy",rating:4.4,reviewCount:567,images:["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=800&fit=crop","https://images.unsplash.com/photo-1552820728-8b83bb6b773f?w=800&h=800&fit=crop"],inStock:!0,colors:["Red","Blue"]},{id:"24",name:"Puzzle - 1000 Piece Landscape",description:"A premium jigsaw puzzle featuring scenic photography, sturdy pieces, and a full-size reference poster.",price:24.99,category:"Toys & Games",brand:"PuzzlePro",rating:4.5,reviewCount:1234,images:["https://images.unsplash.com/photo-1587731556938-38755b4803a6?w=800&h=800&fit=crop","https://images.unsplash.com/photo-1543107677-9d77fe40d4cd?w=800&h=800&fit=crop"],inStock:!0}],_=[{eyebrow:"Flash deals live now",title:"Next-level electronics for everyday momentum",copy:"Shop premium gear, audio, wearables, and work-from-anywhere essentials with limited-time savings.",cta:"Shop electronics",secondaryCta:"Browse all products",ctaPath:"/products?category=electronics",secondaryPath:"/products",image:"https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=1600&h=900&fit=crop",accent:"electric"},{eyebrow:"New collection 2026",title:"Fresh fashion built for the modern routine",copy:"From premium outerwear to everyday sneakers, discover confident pieces with comfort-first details.",cta:"Explore fashion",secondaryCta:"See lookbook",ctaPath:"/products?category=fashion",secondaryPath:"/about",image:"https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&h=900&fit=crop",accent:"violet"},{eyebrow:"Home refresh",title:"Calm spaces, better routines, brighter rooms",copy:"Bring warmth to your setup with practical home goods, clean lines, and small details that feel considered.",cta:"Shop home",secondaryCta:"See story",ctaPath:"/products?category=home-garden",secondaryPath:"/about",image:"https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1600&h=900&fit=crop",accent:"cyan"}],ue=[{icon:"truck",title:"Free shipping",detail:"On orders over $50"},{icon:"shield",title:"Secure payments",detail:"Encrypted checkout flow"},{icon:"rotate",title:"Easy returns",detail:"30-day hassle-free window"},{icon:"sparkles",title:"Smart discovery",detail:"Curated picks across every page"}],he=[{question:"What payment methods do you accept?",answer:"We accept major credit cards, PayPal, Apple Pay, and other standard digital checkout options in this demo storefront."},{question:"How long does shipping take?",answer:"Standard shipping usually takes 5 to 7 business days. Express delivery options can arrive in 2 to 3 business days."},{question:"What is your return policy?",answer:"Most items can be returned within 30 days if they are unused and in their original packaging."},{question:"Do you ship internationally?",answer:"Yes. Delivery windows and costs vary by location, but the storefront is set up to represent a global-friendly catalog."},{question:"How can I track my order?",answer:"You will see new orders in the order history area after checkout, and customers typically receive tracking updates by email."},{question:"Can I cancel or edit an order?",answer:"Orders can usually be updated shortly after purchase. For this demo, order updates are mocked and shown as standard support guidance."}],me=[{icon:"mail",title:"Email us",info:"support@swiftbuy.com",detail:"Expect a reply within one business day."},{icon:"phone",title:"Call us",info:"1-800-SWIFTBUY",detail:"Monday to Friday, 9 AM to 6 PM EST."},{icon:"mapPin",title:"Visit us",info:"123 Commerce Street, New York, NY 10001",detail:"Come by for brand and partner meetings."}],ge=["AudioTech","TechWear","PhotoPro","StyleCo","FitLife","GameNight"],fe=[{id:"12345",date:"2026-02-15",status:"Delivered",total:299.99,itemsCount:3,items:[]},{id:"12346",date:"2026-02-28",status:"Shipped",total:149.99,itemsCount:1,items:[]},{id:"12347",date:"2026-03-01",status:"Processing",total:89.99,itemsCount:2,items:[]}];function l(e){return String(e).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function u(e){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(e)}function ve(e){return new Intl.DateTimeFormat("en-US",{month:"short",day:"numeric",year:"numeric"}).format(new Date(e))}function Q(e){return e.toLowerCase().replaceAll("&","and").replace(/\s+/g,"-")}function be(e){try{const t=new URL(e,window.location.origin);return t.origin===window.location.origin?`${t.pathname}${t.search}`:null}catch{return null}}new Map(q.map(e=>[e.slug,e]));const T=new Map(S.map(e=>[e.id,e]));function j(e){var t,a;return((t=e.tags)!=null&&t.includes("featured")?2:0)+((a=e.tags)!=null&&a.includes("bestseller")?1:0)}function ye(e){return S.filter(a=>{var s;return(s=a.tags)==null?void 0:s.includes("featured")}).slice(0,e)}function we(e){return S.filter(a=>{var s;return(s=a.tags)==null?void 0:s.includes("bestseller")}).slice(0,e)}function $e(e){return S.filter(a=>{var s;return(s=a.tags)==null?void 0:s.includes("new")}).slice(0,e)}function ke(e,t=4){const a=T.get(e);return a?S.filter(s=>s.category===a.category&&s.id!==e).slice(0,t):[]}function Se({searchTerm:e,selectedCategories:t,selectedBrands:a,minPrice:s,maxPrice:i,minRating:d}){return S.filter(n=>!(e&&!`${n.name} ${n.description} ${n.category} ${n.brand}`.toLowerCase().includes(e.toLowerCase())||t.length&&!t.includes(Q(n.category))||a.length&&!a.includes(n.brand)||n.price<s||n.price>i||d>0&&n.rating<d))}function Pe(e,t){const a=[...e];switch(t){case"price-low":a.sort((s,i)=>s.price-i.price);break;case"price-high":a.sort((s,i)=>i.price-s.price);break;case"newest":a.sort((s,i)=>{var d,n;return+!!((d=i.tags)!=null&&d.includes("new"))-+!!((n=s.tags)!=null&&n.includes("new"))});break;case"popularity":a.sort((s,i)=>i.reviewCount-s.reviewCount);break;case"rating":a.sort((s,i)=>i.rating-s.rating);break;default:a.sort((s,i)=>j(i)-j(s));break}return a}const Ce={arrowRight:'<path d="M5 12h14"></path><path d="m13 5 7 7-7 7"></path>',bag:'<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"></path><path d="M3 6h18"></path><path d="M16 10a4 4 0 0 1-8 0"></path>',check:'<path d="M20 6 9 17l-5-5"></path>',chevronDown:'<path d="m6 9 6 6 6-6"></path>',chevronLeft:'<path d="m15 18-6-6 6-6"></path>',chevronRight:'<path d="m9 18 6-6-6-6"></path>',clock:'<circle cx="12" cy="12" r="9"></circle><path d="M12 7v6l4 2"></path>',creditCard:'<rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M3 10h18"></path>',filter:'<path d="M22 4H2"></path><path d="M19 12H5"></path><path d="M15 20H9"></path>',grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"></rect><rect x="14" y="3" width="7" height="7" rx="1.5"></rect><rect x="3" y="14" width="7" height="7" rx="1.5"></rect><rect x="14" y="14" width="7" height="7" rx="1.5"></rect>',heart:'<path d="m12 20-1.2-1.1C5.3 13.9 2 10.9 2 7.3A4.3 4.3 0 0 1 6.3 3C8.3 3 10 4 11 5.5 12 4 13.7 3 15.7 3A4.3 4.3 0 0 1 20 7.3c0 3.6-3.3 6.6-8.8 11.6Z"></path>',home:'<path d="M3 11.5 12 4l9 7.5"></path><path d="M5 10.5V20h14v-9.5"></path>',leaf:'<path d="M11 20c5.5 0 9-4.5 9-10V4h-6c-5.5 0-9 4.5-9 10v6h6Z"></path><path d="M9 15c1.5-2.5 4.5-4.5 8-6"></path>',list:'<path d="M8 6h13"></path><path d="M8 12h13"></path><path d="M8 18h13"></path><path d="M3 6h.01"></path><path d="M3 12h.01"></path><path d="M3 18h.01"></path>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="m3 7 9 6 9-6"></path>',mapPin:'<path d="M12 21s-6-5.7-6-11a6 6 0 1 1 12 0c0 5.3-6 11-6 11Z"></path><circle cx="12" cy="10" r="2.5"></circle>',minus:'<path d="M5 12h14"></path>',moon:'<path d="M12 3a7 7 0 1 0 9 9A9 9 0 1 1 12 3Z"></path>',package:'<path d="m3 7 9-4 9 4-9 4-9-4Z"></path><path d="M3 7v10l9 4 9-4V7"></path><path d="M12 11v10"></path>',phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.3 19.3 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.7l.5 3a2 2 0 0 1-.6 1.8l-1.2 1.2a16 16 0 0 0 6.6 6.6l1.2-1.2a2 2 0 0 1 1.8-.6l3 .5A2 2 0 0 1 22 16.9Z"></path>',plus:'<path d="M12 5v14"></path><path d="M5 12h14"></path>',rotate:'<path d="M3 2v6h6"></path><path d="M21 12a9 9 0 0 0-15.5-6L3 8"></path><path d="M21 22v-6h-6"></path><path d="M3 12a9 9 0 0 0 15.5 6L21 16"></path>',search:'<circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path>',send:'<path d="m22 2-7 20-4-9-9-4 20-7Z"></path><path d="M22 2 11 13"></path>',shield:'<path d="m12 3 7 3v5c0 5-3.4 9.7-7 11-3.6-1.3-7-6-7-11V6l7-3Z"></path>',sparkles:'<path d="m12 3 1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3Z"></path><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"></path><path d="m5 15 .8 2.2L8 18l-2.2.8L5 21l-.8-2.2L2 18l2.2-.8L5 15Z"></path>',star:'<path d="m12 2.5 3 6.2 6.9 1-5 4.8 1.2 6.8L12 18l-6.1 3.3 1.2-6.8-5-4.8 6.9-1 3-6.2Z"></path>',sun:'<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2.5"></path><path d="M12 19.5V22"></path><path d="m4.9 4.9 1.8 1.8"></path><path d="m17.3 17.3 1.8 1.8"></path><path d="M2 12h2.5"></path><path d="M19.5 12H22"></path><path d="m4.9 19.1 1.8-1.8"></path><path d="m17.3 6.7 1.8-1.8"></path>',trash:'<path d="M3 6h18"></path><path d="M8 6V4h8v2"></path><path d="M6 6l1 14h10l1-14"></path><path d="M10 10v6"></path><path d="M14 10v6"></path>',truck:'<path d="M10 17h4"></path><path d="M14 17h3l3-3v-4h-6V6H2v11h3"></path><circle cx="7.5" cy="17.5" r="2.5"></circle><circle cx="17.5" cy="17.5" r="2.5"></circle>',user:'<path d="M20 21a8 8 0 0 0-16 0"></path><circle cx="12" cy="7" r="4"></circle>',x:'<path d="m18 6-12 12"></path><path d="m6 6 12 12"></path>',zap:'<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"></path>'};function r(e,t="icon"){return`<svg viewBox="0 0 24 24" class="${t}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${Ce[e]||""}</svg>`}const P={theme:"swiftbuy-theme",cart:"swiftbuy-cart",wishlist:"swiftbuy-wishlist",user:"swiftbuy-user",orders:"swiftbuy-orders",seller:"swiftbuy-seller",listingView:"swiftbuy-listing-view"},J=new Set(S.map(e=>e.id));function C(e,t){try{const a=window.localStorage.getItem(e);return a?JSON.parse(a):t}catch{return t}}function _e(e,t){window.localStorage.setItem(e,JSON.stringify(t))}function R(){return{step:1,shipping:{fullName:"",email:"",phone:"",addressLine1:"",addressLine2:"",city:"",state:"",zipCode:"",country:"United States"},paymentMethod:"card",card:{cardNumber:"",cardName:"",expiry:"",cvv:""}}}function D(){return{ownerEmail:"",products:[],ordersReceived:0,earnings:0}}const c={theme:C(P.theme,"dark"),cart:xe(C(P.cart,[])),wishlist:Me(C(P.wishlist,[])),user:C(P.user,null),orders:C(P.orders,fe),seller:Ae(C(P.seller,D())),listingView:C(P.listingView,"grid")},o={mobileSearchOpen:!1,mobileFilterOpen:!1,promoCode:"",heroIndex:0,heroTimer:null,countdownTimer:null,revealObserver:null,flashSaleEndsAt:Date.now()+780*60*1e3,checkout:R(),lastOrderId:null};function xe(e){return Array.isArray(e)?e.filter(t=>t&&J.has(t.productId)):[]}function Me(e){return Array.isArray(e)?e.filter(t=>typeof t=="string"&&J.has(t)):[]}function Ae(e){const t=D();return!e||typeof e!="object"?t:{ownerEmail:typeof e.ownerEmail=="string"?e.ownerEmail:"",products:Array.isArray(e.products)?e.products:[],ordersReceived:Number(e.ordersReceived)||0,earnings:Number(e.earnings)||0}}function w(e,t){_e(P[e],t)}function X(){document.documentElement.dataset.theme=c.theme,document.documentElement.style.colorScheme=c.theme}function Le(){c.theme=c.theme==="dark"?"light":"dark",w("theme",c.theme),X()}function H(e){return`${e.productId}::${e.selectedColor||""}::${e.selectedSize||""}`}function I(){return c.cart.map(e=>{const t=T.get(e.productId);return t?{...e,product:t,key:H(e),lineTotal:t.price*e.quantity}:null}).filter(Boolean)}function ee(){return c.cart.reduce((e,t)=>e+t.quantity,0)}function z(){return I().reduce((e,t)=>e+t.lineTotal,0)}function te(e,t=1,a="",s=""){const i=c.cart.find(d=>d.productId===e&&(d.selectedColor||"")===a&&(d.selectedSize||"")===s);i?i.quantity+=t:c.cart.push({productId:e,quantity:t,selectedColor:a,selectedSize:s}),w("cart",c.cart)}function qe(e,t){const a=c.cart.find(s=>H(s)===e);if(a){if(a.quantity+=t,a.quantity<=0){ae(e);return}w("cart",c.cart)}}function ae(e){c.cart=c.cart.filter(t=>H(t)!==e),w("cart",c.cart)}function se(){c.cart=[],w("cart",c.cart)}function Te(e){c.wishlist.includes(e)?c.wishlist=c.wishlist.filter(t=>t!==e):c.wishlist=[...c.wishlist,e],w("wishlist",c.wishlist)}function Be(){w("orders",c.orders)}function Ie(){w("seller",c.seller)}function O(){w("user",c.user)}function Ee(){w("listingView",c.listingView)}function Fe(e,t){return`
    <div class="app-shell">
      <div class="app-bg app-bg--one"></div>
      <div class="app-bg app-bg--two"></div>
      ${e==="home"?"":'<div class="promo-bar">Flash deals up to 70% off. Free shipping on orders over $50.</div>'}
      ${Ne(e)}
      <main class="page-content">${t}</main>
      ${Oe()}
      ${Re(e)}
    </div>
  `}function Ne(e){const a=new URLSearchParams(window.location.search).get("search")||"",s=ee(),i=c.wishlist.length,d=e==="profile";return`
    <header class="site-header">
      <div class="container header-bar">
        <a href="/" class="brand brand--header">
          <span class="brand-mark">${r("zap","icon brand-icon")}</span>
          <span class="brand-word">Swift<span>Buy</span></span>
        </a>
        <nav class="desktop-nav" aria-label="Primary">
          ${B("/","Home",e==="home")}
          ${B("/products","Products",e==="products"||e==="product")}
          ${B("/about","About",e==="about")}
          ${B("/contact","Contact",e==="contact")}
          <details class="category-menu">
            <summary>
              <span>Categories</span>
              ${r("chevronDown","icon tiny-icon")}
            </summary>
            <div class="category-menu__panel">
              ${q.map(n=>`<a href="/products?category=${n.slug}" class="category-menu__link">${l(n.name)}</a>`).join("")}
            </div>
          </details>
        </nav>
        <form class="header-search desktop-only" data-form="header-search">
          <label class="header-search__field">
            ${r("search","icon search-icon")}
            <input
              type="search"
              name="search"
              value="${l(a)}"
              placeholder="Search..."
              aria-label="Search products"
            />
          </label>
          <button type="submit" class="header-search__submit">Search</button>
        </form>
        <div class="header-actions">
          <button type="button" class="icon-button mobile-only" data-action="toggle-mobile-search" aria-label="Toggle search">
            ${r(o.mobileSearchOpen?"x":"search")}
          </button>
          <button
            type="button"
            class="icon-button ${c.theme==="dark"?"is-active":""}"
            data-action="toggle-theme"
            aria-label="Toggle dark mode"
          >
            ${r("moon")}
          </button>
          <a href="/wishlist" class="icon-button desktop-only ${e==="wishlist"?"is-active":""}" aria-label="Wishlist">
            ${r("heart")}
            ${i>0?`<span class="badge badge--danger">${i>99?"99+":i}</span>`:""}
          </a>
          <a href="/cart" class="icon-button desktop-only ${e==="cart"?"is-active":""}" aria-label="Cart">
            ${r("bag")}
            ${s>0?`<span class="badge badge--primary">${s>99?"99+":s}</span>`:""}
          </a>
          <a
            href="/profile"
            class="header-profile-button ${d?"is-active":""}"
            aria-label="Profile"
            title="Profile"
          >
            ${r("user")}
          </a>
        </div>
      </div>
      <div class="container mobile-search ${o.mobileSearchOpen?"is-open":""}">
        <form class="header-search" data-form="header-search">
          <label class="header-search__field">
            ${r("search","icon search-icon")}
            <input
              type="search"
              name="search"
              value="${l(a)}"
              placeholder="Search..."
              aria-label="Search products"
            />
          </label>
          <button type="submit" class="header-search__submit">Search</button>
        </form>
      </div>
    </header>
  `}function Oe(){const e=new Date().getFullYear();return`
    <footer class="site-footer">
      <div class="container footer-grid">
        <div class="footer-brand">
          <a href="/" class="brand brand--footer">
            <span class="brand-mark">${r("zap","icon brand-icon")}</span>
            <span class="brand-word">Swift<span>Buy</span></span>
          </a>
          <p class="footer-copy">
            Shopping at the speed of life with curated discovery, fast checkout, and a polished mobile-first experience.
          </p>
          <div class="footer-points">
            <p>${r("mapPin","icon inline-icon")} 123 Commerce Street, Suite 100, New York, NY 10001</p>
            <p>${r("phone","icon inline-icon")} 1-800-SWIFTBUY</p>
            <p>${r("mail","icon inline-icon")} support@swiftbuy.com</p>
          </div>
        </div>
        <div>
          <h3>Quick links</h3>
          <ul class="footer-links">
            <li><a href="/about">About us</a></li>
            <li><a href="/contact">Contact</a></li>
            <li><a href="/faq">FAQ</a></li>
            <li><a href="/products">Shop all</a></li>
            <li><a href="/order-history">Track orders</a></li>
          </ul>
        </div>
        <div>
          <h3>Support</h3>
          <ul class="footer-links">
            <li><a href="/faq">Shipping information</a></li>
            <li><a href="/faq">Returns and exchanges</a></li>
            <li><a href="/faq">Privacy policy</a></li>
            <li><a href="/faq">Terms and conditions</a></li>
            <li><a href="/profile">My account</a></li>
          </ul>
        </div>
        <div>
          <h3>Stay in the loop</h3>
          <p class="footer-copy">
            Get new drops, flash deals, and product picks straight to your inbox.
          </p>
          ${re("footer")}
          <div class="social-strip">
            <span>Twitter</span>
            <span>Instagram</span>
            <span>YouTube</span>
          </div>
        </div>
      </div>
      <div class="container footer-bottom">
        <p>&copy; ${e} SwiftBuy Inc. All rights reserved.</p>
        <div class="payment-strip">
          <span>Visa</span>
          <span>Mastercard</span>
          <span>PayPal</span>
          <span>Apple Pay</span>
        </div>
      </div>
    </footer>
  `}function Re(e){const t=ee(),a=c.wishlist.length;return`
    <nav class="bottom-nav" aria-label="Mobile">
      ${A("/","Home","home",e==="home")}
      ${A("/products","Browse","search",e==="products"||e==="product")}
      ${A("/cart","Cart","bag",e==="cart",t)}
      ${A("/wishlist","Wishlist","heart",e==="wishlist",a)}
      ${A("/profile","Profile","user",e==="profile")}
    </nav>
  `}function A(e,t,a,s,i=0){return`
    <a href="${e}" class="bottom-nav__link ${s?"is-active":""}">
      <span class="bottom-nav__icon">
        ${r(a)}
        ${i>0?`<span class="badge badge--${a==="heart"?"danger":"primary"}">${i>99?"99+":i}</span>`:""}
      </span>
      <span>${t}</span>
    </a>
  `}function B(e,t,a){return`<a href="${e}" class="nav-link ${a?"is-active":""}">${t}</a>`}function De(){return`
    <section class="hero" data-hero>
      ${_.map((e,t)=>`
            <article class="hero-slide ${t===o.heroIndex?"is-active":""}" data-hero-slide="${t}">
              <img src="${e.image}" alt="${l(e.title)}" />
              <div class="hero-slide__overlay hero-slide__overlay--${e.accent}"></div>
              <div class="hero-slide__content">
                <p class="hero-eyebrow">${l(e.eyebrow)}</p>
                <h1>${l(e.title)}</h1>
                <p>${l(e.copy)}</p>
                <div class="hero-actions">
                  <a href="${e.ctaPath}" class="button button--light">${l(e.cta)}</a>
                  <a href="${e.secondaryPath}" class="button button--ghost-light">${l(e.secondaryCta)}</a>
                </div>
              </div>
            </article>
          `).join("")}
      <button type="button" class="hero-arrow hero-arrow--prev" data-action="hero-prev" aria-label="Previous slide">
        ${r("chevronLeft")}
      </button>
      <button type="button" class="hero-arrow hero-arrow--next" data-action="hero-next" aria-label="Next slide">
        ${r("chevronRight")}
      </button>
      <div class="hero-dots">
        ${_.map((e,t)=>`
              <button
                type="button"
                class="hero-dot ${t===o.heroIndex?"is-active":""}"
                data-action="hero-dot"
                data-index="${t}"
                aria-label="Go to slide ${t+1}"
              ></button>
            `).join("")}
      </div>
    </section>
  `}function L(e,t,a,s){return`
    <div class="section-heading">
      <div>
        <p class="section-kicker">${l(e)}</p>
        <h2 class="section-title">${l(t)}</h2>
      </div>
      <a href="${a}" class="section-link">${l(s)} ${r("arrowRight","icon tiny-icon")}</a>
    </div>
  `}function ie(e){const t=Math.round(e);return`
    <span class="stars" aria-label="${e} out of 5 stars">
      ${Array.from({length:5},(a,s)=>`<span class="star ${s<t?"is-filled":""}">${r("star","icon star-icon")}</span>`).join("")}
    </span>
  `}function x(e,t={}){return`
    <div class="product-grid ${(t.view||"grid")==="list"?"product-grid--list":""}">
      ${e.map(s=>He(s)).join("")}
    </div>
  `}function He(e){var s,i;const t=c.wishlist.includes(e.id),a=e.originalPrice?Math.round((e.originalPrice-e.price)/e.originalPrice*100):0;return`
    <article class="product-card">
      <div class="product-card__media">
        <a href="/product/${e.id}" class="product-card__media-link">
          <img src="${e.images[0]}" alt="${l(e.name)}" class="product-card__image product-card__image--primary" />
          <img src="${e.images[1]||e.images[0]}" alt="${l(e.name)}" class="product-card__image product-card__image--secondary" />
        </a>
        <div class="product-card__badges">
          ${(s=e.tags)!=null&&s.includes("new")?'<span class="pill pill--success">New</span>':""}
          ${(i=e.tags)!=null&&i.includes("bestseller")?'<span class="pill pill--warning">Hot</span>':""}
          ${a>0?`<span class="pill pill--danger">-${a}%</span>`:""}
        </div>
        <button
          type="button"
          class="wishlist-button ${t?"is-active":""}"
          data-action="toggle-wishlist"
          data-product-id="${e.id}"
          aria-label="${t?"Remove from wishlist":"Add to wishlist"}"
        >
          ${r("heart")}
        </button>
      </div>
      <div class="product-card__body">
        <p class="product-meta">${l(e.category)} / ${l(e.brand)}</p>
        <a href="/product/${e.id}" class="product-card__title">${l(e.name)}</a>
        <div class="rating-row">
          ${ie(e.rating)}
          <span>${e.reviewCount.toLocaleString()} reviews</span>
        </div>
        <div class="price-row">
          <strong>${u(e.price)}</strong>
          ${e.originalPrice?`<span>${u(e.originalPrice)}</span>`:""}
        </div>
        <div class="product-card__actions">
          <a href="/product/${e.id}" class="button button--ghost">Details</a>
          <button
            type="button"
            class="button button--primary"
            data-action="add-to-cart"
            data-product-id="${e.id}"
          >
            ${r("bag","icon tiny-icon")} Add to cart
          </button>
        </div>
      </div>
    </article>
  `}function ze(e,t){if(t<=1)return"";const a=[];for(let s=1;s<=t;s+=1)s===1||s===t||s>=e-1&&s<=e+1?a.push(`
        <button
          type="button"
          class="${s===e?"is-active":""}"
          data-action="change-page"
          data-page="${s}"
        >
          ${s}
        </button>
      `):(s===e-2||s===e+2)&&a.push('<span class="pagination-gap">...</span>');return`
    <nav class="pagination" aria-label="Pagination">
      <button type="button" data-action="change-page" data-page="${Math.max(1,e-1)}" ${e===1?"disabled":""}>Previous</button>
      ${a.join("")}
      <button type="button" data-action="change-page" data-page="${Math.min(t,e+1)}" ${e===t?"disabled":""}>Next</button>
    </nav>
  `}function oe({selectedCategories:e,selectedBrands:t,minPrice:a,maxPrice:s,minRating:i,brands:d}){return`
    <form data-filter-form>
      <div class="filter-group">
        <h3>Categories</h3>
        ${q.map(n=>`
              <label class="check-row">
                <input type="checkbox" name="category" value="${n.slug}" ${e.includes(n.slug)?"checked":""} />
                <span>${l(n.name)}</span>
              </label>
            `).join("")}
      </div>
      <div class="filter-group">
        <h3>Price range</h3>
        <div class="range-grid">
          <label>
            <span>Minimum</span>
            <input type="range" min="0" max="2000" step="10" name="minPrice" value="${a}" />
            <strong data-price-label="min">${u(a)}</strong>
          </label>
          <label>
            <span>Maximum</span>
            <input type="range" min="0" max="2000" step="10" name="maxPrice" value="${s}" />
            <strong data-price-label="max">${u(s)}</strong>
          </label>
        </div>
      </div>
      <div class="filter-group">
        <h3>Brands</h3>
        <div class="filter-scroll">
          ${d.map(n=>`
                <label class="check-row">
                  <input type="checkbox" name="brand" value="${n}" ${t.includes(n)?"checked":""} />
                  <span>${l(n)}</span>
                </label>
              `).join("")}
        </div>
      </div>
      <div class="filter-group">
        <h3>Minimum rating</h3>
        ${[4,3,2,1,0].map(n=>`
              <label class="check-row">
                <input type="radio" name="rating" value="${n}" ${i===n?"checked":""} />
                <span>${n===0?"All ratings":`${n}+ stars`}</span>
              </label>
            `).join("")}
      </div>
    </form>
  `}function Ue(e){return`
    <section class="filter-panel">
      <div class="filter-panel__header">
        <h2>${r("filter","icon tiny-icon")} Filters</h2>
        <button type="button" class="link-button" data-action="clear-filters">Clear all</button>
      </div>
      ${oe(e)}
    </section>
  `}function We(e){return`
    <div class="drawer ${o.mobileFilterOpen?"is-open":""}">
      <div class="drawer__backdrop" data-action="close-filters"></div>
      <div class="drawer__panel">
        <div class="drawer__header">
          <h2>Filters</h2>
          <button type="button" class="icon-button" data-action="close-filters" aria-label="Close filters">
            ${r("x")}
          </button>
        </div>
        ${oe(e)}
      </div>
    </div>
  `}function re(e){return`
    <form data-form="newsletter" data-scope="${e}" class="newsletter-form">
      <input type="email" name="email" placeholder="your@email.com" required />
      <button type="submit" class="button button--primary">Subscribe</button>
    </form>
  `}function je(){return`
    <div class="newsletter-panel">
      <div>
        <p class="section-kicker">${r("mail","icon tiny-icon")} Newsletter</p>
        <h2>Get early access to drops and deals</h2>
        <p>
          Sign up for weekly product edits, launch alerts, and thoughtful recommendations across the SwiftBuy catalog.
        </p>
      </div>
      ${re("home")}
    </div>
  `}function v(e,t,a,s,i="text",d=!1){return`
    <label class="form-field ${d?"form-field--wide":""}">
      <span>${e}${s?" *":""}</span>
      <input
        type="${i}"
        value="${l(a||"")}"
        ${s?"required":""}
        data-checkout-field="${t}"
      />
    </label>
  `}function Ge(e){return`
    <label class="sort-control">
      <span>Sort by</span>
      <select data-role="sort-products">
        ${[["featured","Featured"],["price-low","Price: low to high"],["price-high","Price: high to low"],["newest","Newest"],["popularity","Most popular"],["rating","Highest rated"]].map(([t,a])=>`<option value="${t}" ${e===t?"selected":""}>${a}</option>`).join("")}
      </select>
    </label>
  `}function Ve(){return[...new Set(S.map(e=>e.brand))].sort()}function Ye(){const e=ye(4),t=we(4),a=$e(4),s=S.filter(i=>i.originalPrice).slice(0,3);return`
    <section class="container section section--tight reveal">
      ${De()}
    </section>

    <section class="container section reveal">
      <div class="benefit-grid">
        ${ue.map(i=>`
              <article class="benefit-card">
                <span class="benefit-card__icon">${r(i.icon)}</span>
                <div>
                  <h3>${i.title}</h3>
                  <p>${i.detail}</p>
                </div>
              </article>
            `).join("")}
      </div>
    </section>

    <section class="container section reveal">
      <div class="spotlight-panel">
        <div class="section-heading section-heading--spread">
          <div>
            <p class="section-kicker">${r("zap","icon tiny-icon")} Flash sale</p>
            <h2 class="section-title">Today's hottest deals</h2>
          </div>
          <div class="countdown">
            <span>Ends in</span>
            <div class="countdown__track">
              <strong data-countdown="hours">13</strong>
              <span>:</span>
              <strong data-countdown="minutes">00</strong>
              <span>:</span>
              <strong data-countdown="seconds">00</strong>
            </div>
          </div>
        </div>
        <div class="flash-grid">
          ${s.map(i=>`
                <a href="/product/${i.id}" class="flash-card">
                  <img src="${i.images[0]}" alt="${l(i.name)}" />
                  <div>
                    <p class="eyebrow">${i.brand}</p>
                    <h3>${l(i.name)}</h3>
                    <div class="price-row">
                      <strong>${u(i.price)}</strong>
                      <span>${u(i.originalPrice)}</span>
                    </div>
                  </div>
                </a>
              `).join("")}
        </div>
        <div class="spotlight-panel__cta">
          <a href="/products" class="button button--primary">View all flash deals ${r("arrowRight","icon tiny-icon")}</a>
        </div>
      </div>
    </section>

    <section class="container section reveal">
      ${L("Explore","Shop by category","/products","All products")}
      <div class="category-grid">
        ${q.map(i=>`
              <a href="/products?category=${i.slug}" class="category-card">
                <img src="${i.image}" alt="${l(i.name)}" />
                <span>${l(i.name)}</span>
              </a>
            `).join("")}
      </div>
    </section>

    <section class="container section reveal">
      <div class="story-grid">
        <div class="story-media">
          <img
            src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200&h=900&fit=crop"
            alt="SwiftBuy storefront"
          />
          <div class="story-stats">
            <div><strong>2M+</strong><span>Happy shoppers</span></div>
            <div><strong>50K+</strong><span>Products</span></div>
            <div><strong>4.9</strong><span>App rating</span></div>
          </div>
        </div>
        <div class="story-copy">
          <p class="section-kicker">${r("zap","icon tiny-icon")} Our story</p>
          <h2 class="section-title">Shopping at the speed of life</h2>
          <p class="lead-copy">
            SwiftBuy blends curated discovery, premium design, and a fast mobile experience into one storefront you can browse from anywhere.
          </p>
          <ul class="feature-list">
            <li>${r("sparkles","icon tiny-icon")} AI-inspired product discovery</li>
            <li>${r("zap","icon tiny-icon")} Fast checkout in a few taps</li>
            <li>${r("leaf","icon tiny-icon")} Carbon-conscious shipping</li>
            <li>${r("star","icon tiny-icon")} Daily members-only offers</li>
          </ul>
          <a href="/about" class="button button--secondary">Our mission</a>
        </div>
      </div>
    </section>

    <section class="container section reveal">
      ${L("Handpicked","Featured products","/products","View all")}
      ${x(e)}
    </section>

    <section class="container section reveal">
      <div class="promo-panel promo-panel--image">
        <img
          src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1600&h=700&fit=crop"
          alt="Summer collection"
        />
        <div class="promo-panel__content">
          <span class="promo-chip">Limited time offer</span>
          <h2>Summer collection up to 70% off</h2>
          <p>Premium electronics, fashion, and statement essentials at standout prices.</p>
          <a href="/products?category=electronics" class="button button--light">Shop now</a>
        </div>
      </div>
    </section>

    <section class="container section reveal">
      ${L("Trending now","Bestsellers","/products?sort=popularity","See all")}
      ${x(t)}
    </section>

    <section class="container section reveal">
      ${L("Fresh drops","New arrivals","/products?sort=newest","See all")}
      ${x(a)}
    </section>

    <section class="container section reveal">
      ${je()}
    </section>

    <section class="container section reveal">
      <p class="brands-label">Trusted brands</p>
      <div class="brand-strip">
        ${ge.map(i=>`<span>${i}</span>`).join("")}
      </div>
    </section>

    <section class="container section section--bottom reveal">
      <div class="eco-banner">
        <div class="eco-banner__icon">${r("leaf")}</div>
        <div>
          <h3>SwiftBuy is carbon-neutral</h3>
          <p>Recyclable packaging, carbon-offset shipping, and a design system tuned for efficient browsing.</p>
        </div>
        <a href="/about">Learn more</a>
      </div>
    </section>
  `}function Ke(){return c.user?ce("You are already signed in.","/profile","Go to account"):`
    <section class="container section section--bottom">
      <div class="auth-shell">
        <div class="auth-card">
          <div class="auth-head">
            <span class="brand-mark brand-mark--large">${r("zap","icon brand-icon")}</span>
            <h1>Welcome back</h1>
            <p>Sign in to your SwiftBuy account.</p>
          </div>
          <form data-form="login" class="form-stack">
            <label class="form-field">
              <span>Email</span>
              <input type="email" name="email" required placeholder="you@example.com" />
            </label>
            <label class="form-field">
              <span>Password</span>
              <div class="password-field">
                <input id="login-password" type="password" name="password" required placeholder="Enter password" />
                <button type="button" class="ghost-button" data-action="toggle-password" data-target="login-password">Show</button>
              </div>
            </label>
            <button type="submit" class="button button--primary button--full">Sign in</button>
          </form>
          <p class="auth-switch">New to SwiftBuy? <a href="/register">Create an account</a></p>
        </div>
      </div>
    </section>
  `}function Ze(){return c.user?ce("You already have an active session.","/profile","Go to account"):`
    <section class="container section section--bottom">
      <div class="auth-shell">
        <div class="auth-card">
          <div class="auth-head">
            <h1>Create account</h1>
            <p>Join SwiftBuy and keep your cart, wishlist, and orders in one place.</p>
          </div>
          <form data-form="register" class="form-stack">
            <label class="form-field">
              <span>Full name</span>
              <input type="text" name="name" required placeholder="John Doe" />
            </label>
            <label class="form-field">
              <span>Email</span>
              <input type="email" name="email" required placeholder="you@example.com" />
            </label>
            <label class="form-field">
              <span>Password</span>
              <div class="password-field">
                <input id="register-password" type="password" name="password" required placeholder="Create password" />
                <button type="button" class="ghost-button" data-action="toggle-password" data-target="register-password">Show</button>
              </div>
            </label>
            <label class="form-field">
              <span>Confirm password</span>
              <input type="password" name="confirmPassword" required placeholder="Confirm password" />
            </label>
            <button type="submit" class="button button--primary button--full">Create account</button>
          </form>
          <p class="auth-switch">Already have an account? <a href="/login">Sign in</a></p>
        </div>
      </div>
    </section>
  `}function Qe(){const e=c.user||{name:"SwiftBuy Member",username:"swiftbuy.member",email:"member@swiftbuy.demo",phone:"Phone not added yet"},t=it(e),a=e.phone||"Phone not added yet",s=st(e.name||e.email||"SB"),i=c.orders.filter(f=>f.status!=="Delivered"&&f.status!=="Cancelled").length,d=c.orders.filter(f=>f.status==="Delivered").length,n=c.orders.filter(f=>f.status==="Cancelled").length,m=c.user&&c.seller.ownerEmail===c.user.email?c.seller:{products:[],ordersReceived:0,earnings:0},y=m.products.length>0,$=[{href:"/order-history",iconName:"package",title:"My Orders",meta:`${c.orders.length} tracked`,description:"Review deliveries, updates, and previous purchases."},{href:"/wishlist",iconName:"heart",title:"Wishlist",meta:`${c.wishlist.length} saved`,description:"Keep favorite products close and move them into the cart fast."},{action:"show-toast",message:"Your product reviews will appear here after your next rating.",iconName:"star",title:"Reviews",meta:"Feedback hub",description:"See your ratings, comments, and review history in one place."},{action:"show-toast",message:"Recently viewed products will appear here soon.",iconName:"clock",title:"Recently Viewed",meta:"Pick up where you left off",description:"Jump back into products you explored across the catalog."}],b=[{action:"show-toast",message:"Your product management tools will expand here next.",iconName:"bag",title:"My Products",meta:`${m.products.length} listed`,description:"Review what is live now and what still needs attention."},{action:"show-toast",message:"Orders received will appear here as soon as customers start buying.",iconName:"truck",title:"Orders Received",meta:`${m.ordersReceived} received`,description:"Track incoming orders and fulfillment progress from one place."},{action:"show-toast",message:"Earnings reporting will appear here once you make your first sale.",iconName:"creditCard",title:"Earnings",meta:u(m.earnings),description:"Follow your revenue, payouts, and overall store performance."},{href:"/add-product",iconName:"plus",title:"Manage Store",meta:"Add another listing",description:"Keep growing your catalog with fresh products and inventory updates."}];return`
    <section class="container section section--tight section--bottom">
      <div class="profile-shell">
        <div class="profile-card profile-card--identity">
          <div class="profile-identity">
            <div class="profile-avatar" aria-hidden="true">${l(s)}</div>
            <div class="profile-identity__copy">
              <p class="section-kicker">My account</p>
              <h1>${l(e.name)}</h1>
              <p class="profile-identity__username">@${l(t)}</p>
              <div class="profile-contact-list">
                <span>${l(e.email)}</span>
                <span>${l(a)}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            class="button button--ghost"
            data-action="show-toast"
            data-message="${l(c.user?"Profile editing is coming soon.":"Sign in to personalize this profile.")}"
          >
            Edit Profile
          </button>
        </div>

        <section class="profile-section">
          <div class="profile-section__head">
            <div>
              <h2>Buyer essentials</h2>
              <p>The shopping tools every SwiftBuy customer sees by default.</p>
            </div>
          </div>
          <div class="profile-tile-grid">
            ${$.map(f=>k(f)).join("")}
          </div>
        </section>

        ${y?`
              <section class="profile-section">
                <div class="profile-section__head">
                  <div>
                    <h2>Seller dashboard</h2>
                    <p>Your seller tools appear here after your first listing goes live.</p>
                  </div>
                </div>
                <div class="profile-tile-grid">
                  ${b.map(f=>k(f)).join("")}
                </div>
              </section>
            `:`
              <section class="profile-sell-card">
                <div>
                  <p class="section-kicker">Start selling</p>
                  <h2>List your product and earn money</h2>
                  <p>Publish your first listing to unlock products, seller orders, and earnings inside your profile.</p>
                </div>
                <div class="profile-sell-card__actions">
                  <a href="/add-product" class="button button--light">Sell a Product</a>
                  <span>Create product / Upload images / Publish</span>
                </div>
              </section>
            `}

        <section class="profile-section">
          <div class="profile-section__head">
            <div>
              <h2>Orders shortcut</h2>
              <p>Quick status snapshots so you can scan your recent activity fast.</p>
            </div>
          </div>
          <div class="profile-status-grid">
            <article class="profile-status-card">
              <span class="profile-status-card__icon">${r("clock")}</span>
              <strong>${i}</strong>
              <span>Pending Orders</span>
            </article>
            <article class="profile-status-card">
              <span class="profile-status-card__icon">${r("check")}</span>
              <strong>${d}</strong>
              <span>Delivered</span>
            </article>
            <article class="profile-status-card">
              <span class="profile-status-card__icon">${r("x")}</span>
              <strong>${n}</strong>
              <span>Cancelled</span>
            </article>
          </div>
        </section>

        <section class="profile-section">
          <div class="profile-section__head">
            <div>
              <h2>Account tools</h2>
              <p>Manage the details that support checkout, notifications, and your everyday account setup.</p>
            </div>
          </div>
          <div class="profile-tile-grid profile-tile-grid--three">
            ${k({action:"show-toast",message:"Address management is coming soon.",iconName:"mapPin",title:"Addresses",meta:"Saved locations",description:"Add delivery addresses and choose where orders should arrive."})}
            ${k({action:"show-toast",message:"Payment method management is coming soon.",iconName:"creditCard",title:"Payment Methods",meta:"Cards and mobile money",description:"Manage the ways you pay across checkout and repeat purchases."})}
            ${k({action:"show-toast",message:"Settings will be expanded soon.",iconName:"user",title:"Settings",meta:"Account and notifications",description:"Update preferences, privacy controls, and password-related settings."})}
          </div>
        </section>

        <section class="profile-section">
          <div class="profile-section__head">
            <div>
              <h2>Security</h2>
              <p>Extra account protection and visibility into where your account has been used.</p>
            </div>
          </div>
          <div class="profile-tile-grid profile-tile-grid--two">
            ${k({action:"show-toast",message:"Two-factor authentication setup is coming soon.",iconName:"shield",title:"Two-Factor Authentication",meta:"Extra protection",description:"Add another layer of security before anyone can sign in."})}
            ${k({action:"show-toast",message:"Login activity details are coming soon.",iconName:"clock",title:"Login Activity",meta:"Recent sessions",description:"Review recent account access and spot anything unusual quickly."})}
          </div>
        </section>

        <section class="profile-section">
          <div class="profile-section__head">
            <div>
              <h2>Support</h2>
              <p>Get help fast or sign out when you are finished.</p>
            </div>
          </div>
          <div class="profile-tile-grid profile-tile-grid--two">
            ${k({href:"/faq",iconName:"mail",title:"Help Center",meta:"FAQs and support",description:"Find answers to delivery, returns, payments, and account questions."})}
            ${k({action:"logout",iconName:"x",title:"Logout",meta:"End this session",description:"Sign out of SwiftBuy on this device when you are done.",tone:"danger"})}
          </div>
        </section>
      </div>
    </section>
  `}function Je(){return`
    <section class="container section section--bottom">
      <div class="page-hero">
        <p class="section-kicker">Seller tools</p>
        <h1>Add a product</h1>
        <p>
          Create a clean product listing with the details shoppers need most. This demo page is ready for a backend when you are.
        </p>
      </div>
      <div class="listing-layout">
        <div class="panel-card listing-card">
          <div class="panel-card__header">
            <div>
              <h2>Product details</h2>
              <p>Keep the title clear, add a strong image, and use a short description that highlights the value fast.</p>
            </div>
            <div class="listing-badge">
              ${r("package")}
              <span>New listing</span>
            </div>
          </div>
          <form data-form="add-product" class="form-grid listing-form">
            <label class="form-field form-field--wide">
              <span>Product name</span>
              <input type="text" name="name" required placeholder="Noise cancelling headphones" />
            </label>
            <label class="form-field">
              <span>Price</span>
              <input type="number" name="price" min="0.01" step="0.01" required placeholder="199.99" />
            </label>
            <label class="form-field">
              <span>Original price</span>
              <input type="number" name="originalPrice" min="0.01" step="0.01" placeholder="249.99" />
            </label>
            <label class="form-field">
              <span>Category</span>
              <select name="category" required>
                <option value="">Select a category</option>
                ${q.map(e=>`<option value="${l(e.name)}">${l(e.name)}</option>`).join("")}
              </select>
            </label>
            <label class="form-field">
              <span>Brand</span>
              <input type="text" name="brand" required placeholder="SwiftAudio" />
            </label>
            <label class="form-field">
              <span>Inventory status</span>
              <select name="inventoryStatus">
                <option value="In stock">In stock</option>
                <option value="Low stock">Low stock</option>
                <option value="Pre-order">Pre-order</option>
              </select>
            </label>
            <label class="form-field">
              <span>Image URL</span>
              <input type="url" name="imageUrl" placeholder="https://images.unsplash.com/..." />
            </label>
            <label class="form-field form-field--wide">
              <span>Short description</span>
              <textarea
                name="description"
                rows="6"
                required
                placeholder="Describe the fit, features, materials, and the reason customers will want this item."
              ></textarea>
            </label>
            <div class="button-row">
              <button type="submit" class="button button--primary">Publish product</button>
              <a href="/products" class="button button--ghost">Browse catalog</a>
            </div>
          </form>
        </div>
        <aside class="listing-sidebar">
          <div class="promo-panel promo-panel--solid listing-panel">
            <span class="promo-chip">Pro tip</span>
            <h2>Lead with the strongest value</h2>
            <p>
              Product titles that name the item, brand, and standout feature usually scan best in fast storefront layouts.
            </p>
          </div>
          <div class="panel-card listing-panel">
            <div class="panel-card__header">
              ${r("sparkles")}
              <div>
                <h2>Before you publish</h2>
                <p>Use this quick checklist to keep the page polished.</p>
              </div>
            </div>
            <div class="listing-checklist">
              <div class="listing-checklist__item">
                ${r("check","icon tiny-icon")}
                <span>Use a product name that is short and specific.</span>
              </div>
              <div class="listing-checklist__item">
                ${r("check","icon tiny-icon")}
                <span>Set a price that matches the brand positioning.</span>
              </div>
              <div class="listing-checklist__item">
                ${r("check","icon tiny-icon")}
                <span>Add an image that feels crisp and centered.</span>
              </div>
              <div class="listing-checklist__item">
                ${r("check","icon tiny-icon")}
                <span>Write a description that answers the first buyer questions.</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  `}function Xe(){return`
    <section class="container section section--tight">
      <div class="page-hero page-hero--center">
        <p class="section-kicker">About SwiftBuy</p>
        <h1>Built for modern shopping routines</h1>
        <p>
          SwiftBuy rethinks online retail with a fast interface, curated discovery, and a premium look that still feels practical on any screen.
        </p>
      </div>
      <div class="story-grid">
        <div class="story-copy">
          <h2 class="section-title">Our story</h2>
          <p class="lead-copy">
            We started with a simple idea: online shopping should feel more focused, less noisy, and faster to move through from inspiration to checkout.
          </p>
          <p>
            Today the storefront brings together trusted brands, thoughtful filters, and persistent cart and wishlist tools that make repeat browsing easier.
          </p>
        </div>
        <div class="story-media">
          <img src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&h=900&fit=crop" alt="SwiftBuy team" />
        </div>
      </div>
      <div class="stat-grid">
        <article class="stat-card"><strong>10M+</strong><span>Products browsed monthly</span></article>
        <article class="stat-card"><strong>5M+</strong><span>Customers served globally</span></article>
        <article class="stat-card"><strong>99%</strong><span>Customer satisfaction score</span></article>
        <article class="stat-card"><strong>24/7</strong><span>Support coverage</span></article>
      </div>
      <div class="promo-panel promo-panel--solid">
        <h2>Join the team</h2>
        <p>We are always looking for thoughtful builders, designers, and operators to shape the next version of SwiftBuy.</p>
        <a href="/contact" class="button button--light">Get in touch</a>
      </div>
    </section>
  `}function et(){return`
    <section class="container section section--tight">
      <div class="page-hero page-hero--center">
        <p class="section-kicker">Contact</p>
        <h1>We would love to hear from you</h1>
        <p>Reach out for product questions, partnerships, support, or feedback about the storefront experience.</p>
      </div>
      <div class="contact-grid">
        ${me.map(e=>`
              <article class="info-card">
                ${r(e.icon)}
                <h2>${e.title}</h2>
                <strong>${l(e.info)}</strong>
                <p>${l(e.detail)}</p>
              </article>
            `).join("")}
      </div>
      <div class="panel-card panel-card--narrow">
        <div class="panel-card__header">
          ${r("send")}
          <div>
            <h2>Send a message</h2>
            <p>We will get back to you as soon as we can.</p>
          </div>
        </div>
        <form data-form="contact" class="form-grid">
          <label class="form-field">
            <span>Name</span>
            <input type="text" name="name" required />
          </label>
          <label class="form-field">
            <span>Email</span>
            <input type="email" name="email" required />
          </label>
          <label class="form-field form-field--wide">
            <span>Subject</span>
            <input type="text" name="subject" required />
          </label>
          <label class="form-field form-field--wide">
            <span>Message</span>
            <textarea name="message" rows="6" required></textarea>
          </label>
          <button type="submit" class="button button--primary button--full">Send message</button>
        </form>
      </div>
    </section>
  `}function tt(){return`
    <section class="container section section--tight">
      <div class="page-hero page-hero--center">
        <p class="section-kicker">FAQ</p>
        <h1>Frequently asked questions</h1>
        <p>Answers to common questions about checkout, delivery, returns, and managing your account.</p>
      </div>
      <div class="faq-list">
        ${he.map(e=>`
              <details class="faq-item">
                <summary>
                  <span>${l(e.question)}</span>
                  ${r("chevronDown","icon tiny-icon")}
                </summary>
                <p>${l(e.answer)}</p>
              </details>
            `).join("")}
      </div>
      <div class="promo-panel promo-panel--subtle">
        <h2>Still need help?</h2>
        <p>Our support team can help with shipping questions, checkout problems, or account help.</p>
        <a href="/contact" class="button button--primary">Contact support</a>
      </div>
    </section>
  `}function at(){const e=c.orders.find(t=>t.id===o.lastOrderId)||c.orders[0];return`
    <section class="container section section--bottom">
      <div class="confirmation-card">
        <div class="confirmation-icon">${r("check")}</div>
        <p class="section-kicker">Order confirmed</p>
        <h1>Thank you for your purchase</h1>
        <p>Order #${e?e.id:"000000"} has been placed successfully.</p>
        <div class="confirmation-steps">
          <div><strong>1</strong><span>Confirmation email on the way</span></div>
          <div><strong>2</strong><span>Our team is preparing your items</span></div>
          <div><strong>3</strong><span>Tracking updates will appear in order history</span></div>
        </div>
        <div class="button-row">
          <a href="/order-history" class="button button--primary">View orders</a>
          <a href="/" class="button button--ghost">Continue shopping</a>
        </div>
      </div>
    </section>
  `}function ne(){return`
    <section class="container section section--bottom">
      <div class="empty-state">
        <div class="empty-state__icon">${r("zap")}</div>
        <h1>Page not found</h1>
        <p>The page you are looking for does not exist or may have moved.</p>
        <div class="button-row">
          <a href="/" class="button button--primary">Back to home</a>
          <button type="button" class="button button--ghost" data-action="go-back">Go back</button>
        </div>
      </div>
    </section>
  `}function ce(e,t,a){return`
    <section class="container section section--bottom">
      <div class="empty-state">
        <div class="empty-state__icon">${r("user")}</div>
        <h1>Account active</h1>
        <p>${e}</p>
        <a href="${t}" class="button button--primary">${a}</a>
      </div>
    </section>
  `}function k({href:e,action:t,message:a="",iconName:s,title:i,meta:d,description:n,tone:m="default"}){const y=`
    <span class="profile-tile__icon">${r(s)}</span>
    <div class="profile-tile__body">
      <h3>${l(i)}</h3>
      <strong>${l(d)}</strong>
      <p>${l(n)}</p>
    </div>
  `;return e?`
      <a href="${e}" class="profile-tile ${m==="danger"?"profile-tile--danger":""}">
        ${y}
      </a>
    `:`
    <button
      type="button"
      class="profile-tile ${m==="danger"?"profile-tile--danger":""}"
      ${t?`data-action="${t}"`:""}
      ${a?`data-message="${l(a)}"`:""}
    >
      ${y}
    </button>
  `}function st(e){const t=String(e).trim().split(/\s+/).filter(Boolean).slice(0,2);return t.length?t.map(a=>a.charAt(0).toUpperCase()).join(""):"SB"}function it(e){return e.username?e.username.replace(/^@+/,""):e.email?e.email.split("@")[0].toLowerCase():String(e.name||"swiftbuy").trim().toLowerCase().replace(/\s+/g,".")}function ot(){const e=new URLSearchParams(window.location.search),t=V(e,"category"),a=V(e,"brand"),s=e.get("search")||"",i=e.get("sort")||"featured",d=Number(e.get("minPrice")||0),n=Number(e.get("maxPrice")||2e3),m=Number(e.get("rating")||0),y=Math.max(1,Number(e.get("page")||1)),$=Ve(),b=Pe(Se({searchTerm:s,selectedCategories:t,selectedBrands:a,minPrice:d,maxPrice:n,minRating:m}),i),f=12,U=Math.max(1,Math.ceil(b.length/f)),E=Math.min(y,U),W=b.slice((E-1)*f,E*f),pe=s?`Results for "${s}"`:t.length===1?`${t[0].replaceAll("-"," ")} products`:"All products";return`
    <section class="container section section--tight">
      <div class="page-header">
        <h1>${l(pe)}</h1>
        <p>${b.length} products found</p>
      </div>
      <div class="catalog-layout">
        <aside class="filter-column desktop-only">
          ${Ue({selectedCategories:t,selectedBrands:a,minPrice:d,maxPrice:n,minRating:m,brands:$})}
        </aside>
        <div class="catalog-main">
          <div class="catalog-toolbar">
            <button type="button" class="button button--ghost mobile-only" data-action="open-filters">
              ${r("filter","icon tiny-icon")} Filters
            </button>
            ${Ge(i)}
            <div class="view-toggle desktop-only">
              <button type="button" class="${c.listingView==="grid"?"is-active":""}" data-action="set-listing-view" data-view="grid" aria-label="Grid view">
                ${r("grid")}
              </button>
              <button type="button" class="${c.listingView==="list"?"is-active":""}" data-action="set-listing-view" data-view="list" aria-label="List view">
                ${r("list")}
              </button>
            </div>
          </div>
          ${W.length?x(W,{view:c.listingView}):`
                <div class="empty-state">
                  <h2>No products found</h2>
                  <p>Try updating your filters, search terms, or sorting options.</p>
                  <button type="button" class="button button--primary" data-action="clear-filters">Clear filters</button>
                </div>
              `}
          ${b.length?ze(E,U):""}
        </div>
      </div>
    </section>
    ${We({selectedCategories:t,selectedBrands:a,minPrice:d,maxPrice:n,minRating:m,brands:$})}
  `}function rt(e){var a,s;const t=T.get(e);return t?`
    <section class="container section section--tight">
      <nav class="breadcrumbs" aria-label="Breadcrumb">
        <a href="/">Home</a>
        <span>/</span>
        <a href="/products">Products</a>
        <span>/</span>
        <a href="/products?category=${Q(t.category)}">${l(t.category)}</a>
        <span>/</span>
        <span>${l(t.name)}</span>
      </nav>
      <div class="detail-layout" data-product-detail data-product-id="${t.id}">
        <input type="hidden" data-detail-field="selectedColor" value="" />
        <input type="hidden" data-detail-field="selectedSize" value="" />
        <input type="hidden" data-detail-field="quantity" value="1" />
        <div class="detail-gallery">
          <div class="detail-image-frame">
            <img src="${t.images[0]}" alt="${l(t.name)}" class="detail-main-image" data-detail-main-image />
            ${t.originalPrice?`<span class="detail-discount">-${Math.round((t.originalPrice-t.price)/t.originalPrice*100)}%</span>`:""}
          </div>
          <div class="thumbnail-grid">
            ${t.images.map((i,d)=>`
                  <button
                    type="button"
                    class="thumbnail-button ${d===0?"is-active":""}"
                    data-action="select-detail-image"
                    data-image="${i}"
                  >
                    <img src="${i}" alt="${l(t.name)} image ${d+1}" />
                  </button>
                `).join("")}
          </div>
        </div>
        <div class="detail-panel">
          <p class="section-kicker">${l(t.brand)}</p>
          <h1>${l(t.name)}</h1>
          <div class="rating-row rating-row--large">
            ${ie(t.rating)}
            <span>${t.rating} / ${t.reviewCount.toLocaleString()} reviews</span>
          </div>
          <div class="detail-price">
            <strong>${u(t.price)}</strong>
            ${t.originalPrice?`<span>${u(t.originalPrice)}</span>`:""}
          </div>
          <p class="lead-copy">${l(t.description)}</p>

          ${(a=t.colors)!=null&&a.length?G("Color","selectedColor",t.colors):""}
          ${(s=t.sizes)!=null&&s.length?G("Size","selectedSize",t.sizes):""}

          <div class="variant-group">
            <div class="variant-group__label">
              <span>Quantity</span>
              <strong data-detail-quantity-label>1</strong>
            </div>
            <div class="quantity-control">
              <button type="button" data-action="change-detail-quantity" data-delta="-1" aria-label="Decrease quantity">${r("minus")}</button>
              <span data-detail-quantity>1</span>
              <button type="button" data-action="change-detail-quantity" data-delta="1" aria-label="Increase quantity">${r("plus")}</button>
            </div>
          </div>

          <div class="detail-actions">
            <button type="button" class="button button--primary" data-action="detail-add-to-cart">
              ${r("bag","icon tiny-icon")} Add to cart
            </button>
            <button type="button" class="button button--success" data-action="detail-buy-now">Buy now</button>
            <button type="button" class="icon-button detail-heart ${c.wishlist.includes(t.id)?"is-active":""}" data-action="toggle-wishlist" data-product-id="${t.id}" aria-label="Toggle wishlist">
              ${r("heart")}
            </button>
          </div>

          <div class="trust-list">
            <p>${r("truck","icon inline-icon")} Free shipping on orders over $50</p>
            <p>${r("shield","icon inline-icon")} One-year warranty included</p>
            <p>${r("rotate","icon inline-icon")} 30-day hassle-free returns</p>
          </div>
        </div>
      </div>
    </section>
    <section class="container section reveal">
      ${L("Recommended","You may also like","/products","Browse all")}
      ${x(ke(t.id,4))}
    </section>
  `:ne()}function G(e,t,a){return`
    <div class="variant-group">
      <div class="variant-group__label">
        <span>${e}</span>
        <strong data-detail-label="${t}">Select</strong>
      </div>
      <div class="variant-options">
        ${a.map(s=>`
              <button
                type="button"
                class="variant-button"
                data-action="select-detail-variant"
                data-field="${t}"
                data-value="${s}"
              >
                ${l(s)}
              </button>
            `).join("")}
      </div>
    </div>
  `}function V(e,t){const a=e.get(t);return a?a.split(",").filter(Boolean):[]}function nt(){const e=I();if(!e.length)return`
      <section class="container section section--bottom">
        <div class="empty-state">
          <div class="empty-state__icon">${r("bag")}</div>
          <h1>Your cart is empty</h1>
          <p>Looks like you have not added anything yet. Start exploring the catalog.</p>
          <a href="/products" class="button button--primary">Continue shopping</a>
        </div>
      </section>
    `;const t=z(),a=o.promoCode==="SAVE10"?t*.1:0,s=t>50?0:10,i=t*.08,d=t-a+s+i;return`
    <section class="container section section--tight">
      <div class="page-header page-header--spread">
        <div>
          <h1>Shopping cart</h1>
          <p>${e.length} line item${e.length===1?"":"s"}</p>
        </div>
        <button type="button" class="link-button link-button--danger" data-action="clear-cart">Clear cart</button>
      </div>
      <div class="cart-layout">
        <div class="cart-items">
          ${e.map(n=>`
                <article class="cart-card">
                  <a href="/product/${n.product.id}" class="cart-card__media">
                    <img src="${n.product.images[0]}" alt="${l(n.product.name)}" />
                  </a>
                  <div class="cart-card__body">
                    <div class="cart-card__head">
                      <div>
                        <a href="/product/${n.product.id}" class="cart-card__title">${l(n.product.name)}</a>
                        <p class="product-meta">${l(n.product.brand)}</p>
                      </div>
                      <button type="button" class="icon-button" data-action="remove-cart-item" data-cart-key="${encodeURIComponent(n.key)}" aria-label="Remove item">
                        ${r("trash")}
                      </button>
                    </div>
                    <div class="cart-card__meta">
                      ${n.selectedColor?`<span>Color: ${l(n.selectedColor)}</span>`:""}
                      ${n.selectedSize?`<span>Size: ${l(n.selectedSize)}</span>`:""}
                    </div>
                    <div class="cart-card__foot">
                      <div class="quantity-control quantity-control--small">
                        <button type="button" data-action="change-cart-quantity" data-cart-key="${encodeURIComponent(n.key)}" data-delta="-1" aria-label="Decrease quantity">${r("minus")}</button>
                        <span>${n.quantity}</span>
                        <button type="button" data-action="change-cart-quantity" data-cart-key="${encodeURIComponent(n.key)}" data-delta="1" aria-label="Increase quantity">${r("plus")}</button>
                      </div>
                      <div class="price-block">
                        <strong>${u(n.lineTotal)}</strong>
                        <span>${u(n.product.price)} each</span>
                      </div>
                    </div>
                  </div>
                </article>
              `).join("")}
        </div>
        <aside class="summary-card">
          <h2>Order summary</h2>
          <form class="promo-form" data-form="promo-code">
            <label>
              <span>Promo code</span>
              <div class="promo-form__row">
                <input type="text" name="promoCode" value="${l(o.promoCode)}" placeholder="Try SAVE10" />
                <button type="submit" class="button button--ghost">Apply</button>
              </div>
            </label>
          </form>
          <div class="summary-lines">
            <div><span>Subtotal</span><strong>${u(t)}</strong></div>
            ${a?`<div class="summary-lines__discount"><span>Discount</span><strong>-${u(a)}</strong></div>`:""}
            <div><span>Shipping</span><strong>${s===0?"Free":u(s)}</strong></div>
            <div><span>Tax</span><strong>${u(i)}</strong></div>
          </div>
          <div class="summary-total">
            <span>Total</span>
            <strong>${u(d)}</strong>
          </div>
          <button type="button" class="button button--primary button--full" data-action="go-checkout">
            Proceed to checkout
          </button>
          <a href="/products" class="summary-link">Continue shopping</a>
          ${t<50?`<p class="shipping-note">Add ${u(50-t)} more to unlock free shipping.</p>`:""}
        </aside>
      </div>
    </section>
  `}function ct(){const e=c.wishlist.map(t=>T.get(t)).filter(Boolean);return e.length?`
    <section class="container section section--tight">
      <div class="page-header">
        <h1>My wishlist</h1>
        <p>${e.length} saved item${e.length===1?"":"s"}</p>
      </div>
      ${x(e)}
    </section>
  `:`
      <section class="container section section--bottom">
        <div class="empty-state">
          <div class="empty-state__icon">${r("heart")}</div>
          <h1>Your wishlist is empty</h1>
          <p>Save products you love and come back to them later.</p>
          <a href="/products" class="button button--primary">Explore products</a>
        </div>
      </section>
    `}function lt(){const e=[...c.orders].sort((t,a)=>new Date(a.date)-new Date(t.date));return`
    <section class="container section section--tight">
      <div class="page-header">
        <h1>Order history</h1>
        <p>${e.length} order${e.length===1?"":"s"} on file</p>
      </div>
      <div class="order-list">
        ${e.map(t=>{var a,s;return`
              <article class="order-card">
                <div class="order-card__head">
                  <div>
                    <h2>Order #${t.id}</h2>
                    <p>Placed on ${ve(t.date)}</p>
                  </div>
                  <span class="status-pill status-pill--${t.status.toLowerCase()}">${t.status}</span>
                </div>
                <div class="order-card__foot">
                  <div>
                    <strong>${u(t.total)}</strong>
                    <p>${t.itemsCount||((a=t.items)==null?void 0:a.length)||0} item${(t.itemsCount||((s=t.items)==null?void 0:s.length)||0)===1?"":"s"}</p>
                  </div>
                  <button type="button" class="button button--ghost" data-action="view-order-details">View details</button>
                </div>
              </article>
            `}).join("")}
      </div>
    </section>
  `}function dt(){const e=I();if(!e.length)return`
      <section class="container section section--bottom">
        <div class="empty-state">
          <div class="empty-state__icon">${r("creditCard")}</div>
          <h1>Your cart is empty</h1>
          <p>Add products before starting checkout.</p>
          <a href="/products" class="button button--primary">Go shopping</a>
        </div>
      </section>
    `;const t=z(),a=10,s=t*.08,i=t+a+s;return`
    <section class="container section section--tight">
      <div class="checkout-steps">
        ${F(1,"Shipping")}
        ${F(2,"Payment")}
        ${F(3,"Review")}
      </div>
      <div class="checkout-layout">
        <div class="checkout-main">
          ${o.checkout.step===1?pt():o.checkout.step===2?ut():ht()}
        </div>
        <aside class="summary-card">
          <h2>Order summary</h2>
          <div class="summary-items">
            ${e.map(d=>`
                  <div class="summary-item">
                    <img src="${d.product.images[0]}" alt="${l(d.product.name)}" />
                    <div>
                      <strong>${l(d.product.name)}</strong>
                      <span>Qty ${d.quantity}</span>
                      <span>${u(d.lineTotal)}</span>
                    </div>
                  </div>
                `).join("")}
          </div>
          <div class="summary-lines">
            <div><span>Subtotal</span><strong>${u(t)}</strong></div>
            <div><span>Shipping</span><strong>${u(a)}</strong></div>
            <div><span>Tax</span><strong>${u(s)}</strong></div>
          </div>
          <div class="summary-total">
            <span>Total</span>
            <strong>${u(i)}</strong>
          </div>
        </aside>
      </div>
    </section>
  `}function F(e,t){const a=o.checkout.step>=e,s=o.checkout.step>e;return`
    <div class="checkout-step ${a?"is-active":""}">
      <span class="checkout-step__number">${s?r("check","icon tiny-icon"):e}</span>
      <span>${t}</span>
    </div>
  `}function pt(){const e=o.checkout.shipping;return`
    <section class="panel-card">
      <div class="panel-card__header">
        ${r("truck")}
        <div>
          <h2>Shipping information</h2>
          <p>Enter the delivery details for this order.</p>
        </div>
      </div>
      <form data-form="checkout-shipping" class="form-grid">
        ${v("Full name","shipping.fullName",e.fullName,!0)}
        ${v("Email","shipping.email",e.email,!0,"email")}
        ${v("Phone","shipping.phone",e.phone,!0,"tel")}
        ${v("Address line 1","shipping.addressLine1",e.addressLine1,!0,"text",!0)}
        ${v("Address line 2","shipping.addressLine2",e.addressLine2,!1,"text",!0)}
        ${v("City","shipping.city",e.city,!0)}
        ${v("State","shipping.state",e.state,!0)}
        ${v("ZIP code","shipping.zipCode",e.zipCode,!0)}
        ${v("Country","shipping.country",e.country,!0)}
        <button type="submit" class="button button--primary button--full">Continue to payment</button>
      </form>
    </section>
  `}function ut(){const e=o.checkout.card;return`
    <section class="panel-card">
      <div class="panel-card__header">
        ${r("creditCard")}
        <div>
          <h2>Payment method</h2>
          <p>Choose a method and complete the required billing details.</p>
        </div>
      </div>
      <form data-form="checkout-payment" class="form-grid">
        <label class="radio-card">
          <input type="radio" name="paymentMethod" value="card" ${o.checkout.paymentMethod==="card"?"checked":""} data-checkout-field="paymentMethod" />
          <span>${r("creditCard","icon tiny-icon")} Credit or debit card</span>
        </label>
        <label class="radio-card">
          <input type="radio" name="paymentMethod" value="paypal" ${o.checkout.paymentMethod==="paypal"?"checked":""} data-checkout-field="paymentMethod" />
          <span>PayPal</span>
        </label>
        ${o.checkout.paymentMethod==="card"?`
              ${v("Card number","card.cardNumber",e.cardNumber,!0,"text",!0)}
              ${v("Cardholder name","card.cardName",e.cardName,!0)}
              ${v("Expiry date","card.expiry",e.expiry,!0)}
              ${v("CVV","card.cvv",e.cvv,!0)}
            `:""}
        <div class="button-row button-row--split">
          <button type="button" class="button button--ghost" data-action="checkout-back">Back</button>
          <button type="submit" class="button button--primary">Review order</button>
        </div>
      </form>
    </section>
  `}function ht(){const e=o.checkout.shipping;return`
    <section class="panel-card">
      <div class="panel-card__header">
        ${r("check")}
        <div>
          <h2>Review your order</h2>
          <p>Confirm the shipping details and payment method before placing the order.</p>
        </div>
      </div>
      <div class="review-grid">
        <section>
          <h3>Shipping address</h3>
          <p>${l(e.fullName)}</p>
          <p>${l(e.addressLine1)}</p>
          ${e.addressLine2?`<p>${l(e.addressLine2)}</p>`:""}
          <p>${l(`${e.city}, ${e.state} ${e.zipCode}`)}</p>
          <p>${l(e.country)}</p>
          <p>${l(e.phone)}</p>
          <p>${l(e.email)}</p>
        </section>
        <section>
          <h3>Payment</h3>
          <p>${o.checkout.paymentMethod==="card"?`Card ending in ${l(o.checkout.card.cardNumber.slice(-4)||"0000")}`:"PayPal"}</p>
        </section>
      </div>
      <div class="button-row button-row--split">
        <button type="button" class="button button--ghost" data-action="checkout-back">Back</button>
        <button type="button" class="button button--success" data-action="place-order">Place order</button>
      </div>
    </section>
  `}const mt=document.querySelector("#app"),gt=document.querySelector("#toast-region");ft();function ft(){X(),document.addEventListener("click",yt),document.addEventListener("submit",wt),document.addEventListener("change",$t),document.addEventListener("input",kt),window.addEventListener("popstate",()=>{le(),h()}),h()}function vt(e){const t=[{name:"home",pattern:/^\/$/,title:"Home",render:()=>Ye()},{name:"products",pattern:/^\/products$/,title:"Products",render:()=>ot()},{name:"product",pattern:/^\/product\/([^/]+)$/,title:"Product Detail",render:([a])=>rt(a)},{name:"cart",pattern:/^\/cart$/,title:"Cart",render:()=>nt()},{name:"checkout",pattern:/^\/checkout$/,title:"Checkout",render:()=>dt()},{name:"order-confirmation",pattern:/^\/order-confirmation$/,title:"Order Confirmed",render:()=>at()},{name:"login",pattern:/^\/login$/,title:"Sign In",render:()=>Ke()},{name:"register",pattern:/^\/register$/,title:"Create Account",render:()=>Ze()},{name:"profile",pattern:/^\/profile$/,title:"My Account",render:()=>Qe()},{name:"add-product",pattern:/^\/add-product$/,title:"Add Product",render:()=>Je()},{name:"order-history",pattern:/^\/order-history$/,title:"Order History",render:()=>lt()},{name:"wishlist",pattern:/^\/wishlist$/,title:"Wishlist",render:()=>ct()},{name:"about",pattern:/^\/about$/,title:"About",render:()=>Xe()},{name:"contact",pattern:/^\/contact$/,title:"Contact",render:()=>et()},{name:"faq",pattern:/^\/faq$/,title:"FAQ",render:()=>tt()}];for(const a of t){const s=e.match(a.pattern);if(s)return{name:a.name,title:a.title,content:a.render(s.slice(1))}}return{name:"not-found",title:"Not Found",content:ne()}}function h(){bt();const e=vt(window.location.pathname);document.title=`${e.title} | SwiftBuy`,mt.innerHTML=Fe(e.name,e.content),Lt(),e.name==="home"&&(xt(),At())}function bt(){o.heroTimer&&(window.clearInterval(o.heroTimer),o.heroTimer=null),o.countdownTimer&&(window.clearInterval(o.countdownTimer),o.countdownTimer=null),o.revealObserver&&(o.revealObserver.disconnect(),o.revealObserver=null)}function le(){o.mobileSearchOpen=!1,o.mobileFilterOpen=!1,window.location.pathname!=="/checkout"&&(o.checkout=R())}function g(e,t={}){const{replace:a=!1,scroll:s=!0}=t,i=e||"/";`${window.location.pathname}${window.location.search}`!==i&&(window.history[a?"replaceState":"pushState"]({},"",i),le(),h()),s&&window.scrollTo({top:0,behavior:"smooth"})}function yt(e){const t=e.target.closest("[data-action]");if(t){e.preventDefault(),St(t);return}const a=e.target.closest("a[href]");if(!a)return;const s=a.getAttribute("href");if(!s||s.startsWith("#")||s.startsWith("mailto:")||s.startsWith("tel:")||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const i=be(a.href);i&&(e.preventDefault(),g(i))}function wt(e){const t=e.target;if(!(t instanceof HTMLFormElement)||!t.dataset.form)return;e.preventDefault();const a=new FormData(t);switch(t.dataset.form){case"header-search":{const s=String(a.get("search")||"").trim(),i=new URLSearchParams;s&&i.set("search",s),g(`/products${i.toString()?`?${i.toString()}`:""}`);return}case"newsletter":p("Thanks for joining the SwiftBuy newsletter.","success"),t.reset();return;case"promo-code":{const s=String(a.get("promoCode")||"").trim().toUpperCase();s?s==="SAVE10"?(o.promoCode=s,p("Promo code applied: 10% off.","success"),h()):p("That promo code is not valid in this demo.","error"):p("Enter a promo code to continue.","info");return}case"checkout-shipping":if(!Ct()){p("Please complete the required shipping fields.","error");return}o.checkout.step=2,h();return;case"checkout-payment":if(o.checkout.paymentMethod==="card"&&(!o.checkout.card.cardNumber||!o.checkout.card.cardName||!o.checkout.card.expiry||!o.checkout.card.cvv)){p("Complete all card details before continuing.","error");return}o.checkout.step=3,h();return;case"login":{const s=String(a.get("email")||"").trim(),i=String(a.get("password")||"");if(!s||!i){p("Please enter your email and password.","error");return}const d=s.split("@")[0].replace(/[._-]+/g," ").replace(/\b\w/g,n=>n.toUpperCase());c.user={name:d,email:s,username:s.split("@")[0].toLowerCase(),phone:""},O(),p("Welcome back to SwiftBuy.","success"),g("/profile");return}case"register":{const s=String(a.get("name")||"").trim(),i=String(a.get("email")||"").trim(),d=String(a.get("password")||""),n=String(a.get("confirmPassword")||"");!s||!i||!d||!n?p("Please complete all registration fields.","error"):d!==n?p("Passwords do not match.","error"):(c.user={name:s,email:i,username:i.split("@")[0].toLowerCase(),phone:""},O(),p("Account created successfully.","success"),g("/profile"));return}case"contact":p("Message sent. We will get back to you soon.","success"),t.reset();return;case"add-product":{if(!c.user){p("Sign in to list your first product.","info"),g("/login");return}const s=String(a.get("name")||"").trim(),i=Number(a.get("price")||0),d=Number(a.get("originalPrice")||0),n=String(a.get("category")||"").trim(),m=String(a.get("brand")||"").trim(),y=String(a.get("inventoryStatus")||"In stock").trim(),$=String(a.get("imageUrl")||"").trim(),b=String(a.get("description")||"").trim();if(!s||!n||!m||!b||i<=0){p("Please complete the required product details.","error");return}c.seller.ownerEmail&&c.seller.ownerEmail!==c.user.email&&(c.seller=D()),c.seller.ownerEmail=c.user.email,c.seller.products=[{id:`seller-${Date.now()}`,name:s,price:i,originalPrice:d>0?d:null,category:n,brand:m,inventoryStatus:y,imageUrl:$,description:b,createdAt:new Date().toISOString()},...c.seller.products],Ie(),p(`"${s}" is now live in your seller dashboard.`,"success"),t.reset(),g("/profile");return}default:return}}function $t(e){const t=e.target;if(!(t instanceof HTMLElement))return;const a=t.closest("[data-filter-form]");if(a instanceof HTMLFormElement){Pt(a);return}if(t instanceof HTMLSelectElement&&t.dataset.role==="sort-products"){const s=new URLSearchParams(window.location.search);s.set("sort",t.value),s.set("page","1"),g(`/products?${s.toString()}`,{scroll:!0});return}t instanceof HTMLInputElement&&t.dataset.checkoutField&&(de(t.dataset.checkoutField,t.value),t.dataset.checkoutField==="paymentMethod"&&h())}function kt(e){const t=e.target;if(!(t instanceof HTMLElement))return;if(t instanceof HTMLInputElement&&t.dataset.checkoutField){de(t.dataset.checkoutField,t.value);return}const a=t.closest("[data-filter-form]");if(a instanceof HTMLFormElement&&t instanceof HTMLInputElement){const s=t.name==="minPrice"?"min":t.name==="maxPrice"?"max":null;if(s){const i=a.querySelector(`[data-price-label="${s}"]`);i&&(i.textContent=new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(Number(t.value)))}}}function St(e){switch(e.dataset.action){case"toggle-theme":Le(),h();return;case"toggle-mobile-search":o.mobileSearchOpen=!o.mobileSearchOpen,h();return;case"hero-prev":o.heroIndex=(o.heroIndex-1+_.length)%_.length,M(),N();return;case"hero-next":o.heroIndex=(o.heroIndex+1)%_.length,M(),N();return;case"hero-dot":o.heroIndex=Number(e.dataset.index||0),M(),N();return;case"add-to-cart":te(e.dataset.productId),p("Added to cart.","success"),h();return;case"toggle-wishlist":Te(e.dataset.productId),p(c.wishlist.includes(e.dataset.productId)?"Saved to wishlist.":"Removed from wishlist.","info"),h();return;case"open-filters":o.mobileFilterOpen=!0,h();return;case"close-filters":o.mobileFilterOpen=!1,h();return;case"clear-filters":{const a=new URLSearchParams(window.location.search).get("search"),s=new URLSearchParams;a&&s.set("search",a),g(`/products${s.toString()?`?${s.toString()}`:""}`);return}case"set-listing-view":c.listingView=e.dataset.view==="list"?"list":"grid",Ee(),h();return;case"change-page":{const t=new URLSearchParams(window.location.search);t.set("page",e.dataset.page||"1"),g(`/products?${t.toString()}`);return}case"select-detail-image":{const t=e.closest("[data-product-detail]"),a=t==null?void 0:t.querySelector("[data-detail-main-image]");t==null||t.querySelectorAll("[data-action='select-detail-image']").forEach(s=>{s.classList.remove("is-active")}),e.classList.add("is-active"),a&&a.setAttribute("src",e.dataset.image||"");return}case"select-detail-variant":{const t=e.closest("[data-product-detail]"),a=e.dataset.field;t==null||t.querySelectorAll(`[data-action="select-detail-variant"][data-field="${a}"]`).forEach(d=>{d.classList.remove("is-active")}),e.classList.add("is-active");const s=t==null?void 0:t.querySelector(`[data-detail-field="${a}"]`),i=t==null?void 0:t.querySelector(`[data-detail-label="${a}"]`);s&&(s.value=e.dataset.value||""),i&&(i.textContent=e.dataset.value||"");return}case"change-detail-quantity":{const t=e.closest("[data-product-detail]"),a=t==null?void 0:t.querySelector('[data-detail-field="quantity"]');if(!a)return;const s=Math.max(1,Number(a.value||"1")+Number(e.dataset.delta||0));a.value=String(s),t.querySelector("[data-detail-quantity]").textContent=String(s),t.querySelector("[data-detail-quantity-label]").textContent=String(s);return}case"detail-add-to-cart":Y(!1);return;case"detail-buy-now":Y(!0);return;case"change-cart-quantity":qe(decodeURIComponent(e.dataset.cartKey||""),Number(e.dataset.delta||0)),h();return;case"remove-cart-item":ae(decodeURIComponent(e.dataset.cartKey||"")),p("Item removed from cart.","info"),h();return;case"clear-cart":window.confirm("Clear all items from the cart?")&&(se(),o.promoCode="",h());return;case"go-checkout":g("/checkout");return;case"checkout-back":o.checkout.step=Math.max(1,o.checkout.step-1),h();return;case"place-order":_t();return;case"toggle-password":{const t=document.getElementById(e.dataset.target||"");if(t instanceof HTMLInputElement){const a=t.type==="password";t.type=a?"text":"password",e.textContent=a?"Hide":"Show"}return}case"logout":c.user=null,O(),p("You have been logged out.","info"),g("/");return;case"show-toast":p(e.dataset.message||"This section is coming soon.","info");return;case"view-order-details":p("Order detail view is mocked in this demo.","info");return;case"go-back":window.history.back();return;default:return}}function Y(e){var n,m,y,$,b;const t=document.querySelector("[data-product-detail]");if(!t)return;const a=T.get(t.dataset.productId);if(!a)return;const s=((n=t.querySelector('[data-detail-field="selectedColor"]'))==null?void 0:n.value)||"",i=((m=t.querySelector('[data-detail-field="selectedSize"]'))==null?void 0:m.value)||"",d=Number(((y=t.querySelector('[data-detail-field="quantity"]'))==null?void 0:y.value)||"1");if(($=a.colors)!=null&&$.length&&!s){p("Please select a color before continuing.","error");return}if((b=a.sizes)!=null&&b.length&&!i){p("Please select a size before continuing.","error");return}te(a.id,d,s,i),p("Added to cart.","success"),e?g("/cart"):h()}function K(e,t,a){a.length?e.set(t,a.join(",")):e.delete(t)}function Pt(e){const t=new FormData(e),a=new URLSearchParams(window.location.search);K(a,"category",t.getAll("category").map(String)),K(a,"brand",t.getAll("brand").map(String));const s=Number(t.get("minPrice")||0),i=Number(t.get("maxPrice")||2e3),d=Number(t.get("rating")||0);s>0?a.set("minPrice",String(s)):a.delete("minPrice"),i<2e3?a.set("maxPrice",String(i)):a.delete("maxPrice"),d>0?a.set("rating",String(d)):a.delete("rating"),a.set("page","1"),g(`/products?${a.toString()}`,{scroll:!1})}function de(e,t){const[a,s]=e.split(".");s?o.checkout[a][s]=t:o.checkout[a]=t}function Ct(){const e=o.checkout.shipping;return[e.fullName,e.email,e.phone,e.addressLine1,e.city,e.state,e.zipCode,e.country].every(Boolean)}function _t(){const e=I();if(!e.length){p("Your cart is empty.","error"),g("/cart");return}const t=z(),a={id:String(Math.floor(1e5+Math.random()*9e5)),date:new Date().toISOString().slice(0,10),status:"Processing",total:t+10+t*.08,itemsCount:e.length,items:e.map(s=>({productId:s.product.id,quantity:s.quantity}))};c.orders=[a,...c.orders],o.lastOrderId=a.id,o.checkout=R(),o.promoCode="",se(),Be(),p("Order placed successfully.","success"),g("/order-confirmation")}function xt(){M(),o.heroTimer=window.setInterval(()=>{o.heroIndex=(o.heroIndex+1)%_.length,M()},5500)}function M(){document.querySelectorAll("[data-hero-slide]").forEach((e,t)=>{e.classList.toggle("is-active",t===o.heroIndex)}),document.querySelectorAll(".hero-dot").forEach((e,t)=>{e.classList.toggle("is-active",t===o.heroIndex)})}function N(){o.heroTimer&&window.clearInterval(o.heroTimer),o.heroTimer=window.setInterval(()=>{o.heroIndex=(o.heroIndex+1)%_.length,M()},5500)}function Mt(){Date.now()>=o.flashSaleEndsAt&&(o.flashSaleEndsAt=Date.now()+780*60*1e3);const e=Math.floor((o.flashSaleEndsAt-Date.now())/1e3);return{hours:String(Math.floor(e/3600)).padStart(2,"0"),minutes:String(Math.floor(e%3600/60)).padStart(2,"0"),seconds:String(e%60).padStart(2,"0")}}function At(){Z(),o.countdownTimer=window.setInterval(Z,1e3)}function Z(){const e=Mt(),t=document.querySelector('[data-countdown="hours"]'),a=document.querySelector('[data-countdown="minutes"]'),s=document.querySelector('[data-countdown="seconds"]');t&&(t.textContent=e.hours),a&&(a.textContent=e.minutes),s&&(s.textContent=e.seconds)}function Lt(){const e=document.querySelectorAll(".reveal");e.length&&(o.revealObserver=new IntersectionObserver(t=>{t.forEach(a=>{a.isIntersecting&&(a.target.classList.add("is-visible"),o.revealObserver.unobserve(a.target))})},{threshold:.15}),e.forEach(t=>o.revealObserver.observe(t)))}function p(e,t="info"){const a=document.createElement("div");a.className=`toast toast--${t}`,a.textContent=e,gt.appendChild(a),window.setTimeout(()=>a.classList.add("is-leaving"),2800),window.setTimeout(()=>a.remove(),3300)}
