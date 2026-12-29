// The Pho Saigon menu. This is the only place to change dishes and prices.
//
// Each dish is one line:
//   price  - in dollars
//   en, vi, es, fr - its name in English, Vietnamese, Spanish and French
//   photo  - a picture from images/dishes/, without ".webp". Leave it out if there is none
//   about  - a short description, in the same four languages (optional)
//   tags   - any of: popular, vegetarian, glutenfree, spicy, seafood (optional). They follow the restaurant's own labels
//
// The menu page, the favorites, the cart, the search and the chat all read this list.

const MENU = [
  { id: "appetizers", tab: "starters", en: "Appetizers", vi: "Khai vị", es: "Entradas", fr: "Entrées", items: [
    { price: 7.50, en: "Fresh Spring Rolls", vi: "Gỏi cuốn tôm thịt", es: "Rollitos frescos de camarón y cerdo", fr: "Rouleaux de printemps crevette et porc", photo: "fresh-spring-rolls", tags: ["popular", "seafood"],
      about: ["Two rolls with fresh lettuce, shrimp, pork and rice noodles wrapped in rice paper. Served with peanut sauce.", "Hai cuốn với xà lách, tôm, thịt heo và bún cuốn bánh tráng. Chấm tương đậu phộng.", "Dos rollitos con lechuga, camarón, cerdo y fideos de arroz en papel de arroz. Con salsa de cacahuate.", "Deux rouleaux : laitue, crevettes, porc et vermicelles dans une galette de riz. Sauce cacahuète."] },
    { price: 7.50, en: "Shrimp Spring Roll", vi: "Gỏi cuốn tôm nướng", es: "Rollito fresco de camarón a la parrilla", fr: "Rouleau de printemps aux crevettes grillées", tags: ["glutenfree"],
      about: ["Fresh lettuce, charbroiled shrimp and rice noodles wrapped in rice paper, with peanut sauce.", "Xà lách, tôm nướng than và bún cuốn bánh tráng, chấm tương đậu phộng.", "Lechuga, camarón a la parrilla y fideos de arroz en papel de arroz, con salsa de cacahuate.", "Laitue, crevettes grillées et vermicelles dans une galette de riz, sauce cacahuète."] },
    { price: 7.50, en: "Chicken Spring Rolls", vi: "Gỏi cuốn gà", es: "Rollitos frescos de pollo", fr: "Rouleaux de printemps au poulet", photo: "chicken-spring-rolls",
      about: ["Two rolls with fresh lettuce, shredded chicken and noodles wrapped in rice paper. Served with peanut sauce.", "Hai cuốn với xà lách, gà xé và bún cuốn bánh tráng. Chấm tương đậu phộng.", "Dos rollitos con lechuga, pollo deshebrado y fideos en papel de arroz. Con salsa de cacahuate.", "Deux rouleaux : laitue, poulet effiloché et vermicelles. Sauce cacahuète."] },
    { price: 7.50, en: "BBQ Pork Spring Rolls", vi: "Gỏi cuốn xá xíu", es: "Rollitos frescos de cerdo BBQ", fr: "Rouleaux de printemps au porc laqué", photo: "chicken-spring-rolls",
      about: ["Two rolls with fresh lettuce, BBQ pork and noodles wrapped in rice paper. Served with peanut sauce.", "Hai cuốn với xà lách, xá xíu và bún cuốn bánh tráng. Chấm tương đậu phộng.", "Dos rollitos con lechuga, cerdo BBQ y fideos en papel de arroz. Con salsa de cacahuate.", "Deux rouleaux : laitue, porc laqué et vermicelles. Sauce cacahuète."] },
    { price: 7.50, en: "Vegetarian Spring Rolls", vi: "Gỏi cuốn chay", es: "Rollitos frescos vegetarianos", fr: "Rouleaux de printemps végétariens", photo: "vegetarian-spring-rolls", tags: ["vegetarian"],
      about: ["Two rolls with fresh lettuce, tofu and noodles wrapped in rice paper. Served with peanut sauce.", "Hai cuốn với xà lách, đậu hũ và bún cuốn bánh tráng. Chấm tương đậu phộng.", "Dos rollitos con lechuga, tofu y fideos en papel de arroz. Con salsa de cacahuate.", "Deux rouleaux : laitue, tofu et vermicelles. Sauce cacahuète."] },
    { price: 8.50, en: "Vietnamese Egg Rolls", vi: "Chả giò", es: "Rollitos fritos vietnamitas", fr: "Nems vietnamiens", photo: "egg-rolls", tags: ["seafood"],
      about: ["Four deep-fried rolls with shrimp, pork, onions and carrots. Served with fish sauce.", "Bốn cuốn chiên giòn với tôm, thịt heo, hành và cà rốt. Chấm nước mắm.", "Cuatro rollitos fritos con camarón, cerdo, cebolla y zanahoria. Con salsa de pescado.", "Quatre nems frits : crevettes, porc, oignon et carotte. Sauce de poisson."] },
    { price: 7.50, en: "Vegetarian Egg Rolls", vi: "Chả giò chay", es: "Rollitos fritos vegetarianos", fr: "Nems végétariens", photo: "egg-rolls", tags: ["vegetarian"],
      about: ["Four deep-fried rolls with fresh cabbage, carrots and celery. Served with sweet and sour sauce.", "Bốn cuốn chiên giòn với bắp cải, cà rốt và cần tây. Chấm sốt chua ngọt.", "Cuatro rollitos fritos con repollo, zanahoria y apio. Con salsa agridulce.", "Quatre nems frits : chou, carotte et céleri. Sauce aigre-douce."] },
    { price: 15.95, en: "Vietnamese Pancake", vi: "Bánh xèo", es: "Crepa vietnamita", fr: "Crêpe vietnamienne", photo: "vietnamese-pancake", tags: ["seafood"],
      about: ["Shrimp, pork and onions with bean sprouts.", "Tôm, thịt heo, hành và giá.", "Camarón, cerdo y cebolla con brotes de soja.", "Crevettes, porc et oignons avec germes de soja."] },
    { price: 16.95, en: "Vietnamese Steamed Rice Roll (Bánh Cuốn)", vi: "Bánh cuốn", es: "Rollo de arroz al vapor (bánh cuốn)", fr: "Raviolis de riz vapeur (bánh cuốn)", photo: "banh-cuon", tags: ["seafood"],
      about: ["Steamed rice rolls filled with seasoned ground pork, minced wood ear mushroom and shallot, served with fish sauce.", "Bánh cuốn nhân thịt heo bằm, nấm mèo và hành phi, ăn với nước mắm.", "Rollos de arroz al vapor rellenos de cerdo molido, hongo oreja de madera y chalota, con salsa de pescado.", "Galettes de riz vapeur farcies de porc haché, champignon noir et échalote, sauce de poisson."] },
    { price: 16.95, en: "Saigon Tray", vi: "Khay khai vị Sài Gòn", es: "Charola Saigón", fr: "Plateau Saïgon", photo: "saigon-tray", tags: ["seafood"],
      about: ["2 spring rolls, 2 egg rolls, 2 fried dumplings and 2 crab rangoon.", "2 gỏi cuốn, 2 chả giò, 2 bánh xếp chiên và 2 hoành thánh cua phô mai.", "2 rollitos frescos, 2 rollitos fritos, 2 empanaditas fritas y 2 crab rangoon.", "2 rouleaux de printemps, 2 nems, 2 raviolis frits et 2 crab rangoon."] },
    { price: 8.95, en: "Crab Rangoon", vi: "Hoành thánh cua phô mai", es: "Crab rangoon", fr: "Crab rangoon", photo: "crab-rangoon", tags: ["popular", "seafood"],
      about: ["Crab and cream cheese.", "Cua và phô mai kem.", "Cangrejo y queso crema.", "Crabe et fromage frais."] },
    { price: 9.95, en: "Fried Dumplings", vi: "Bánh xếp chiên", es: "Empanaditas de cerdo fritas", fr: "Raviolis frits", photo: "dumplings",
      about: ["Pork dumplings served with mixed soy sauce.", "Bánh xếp nhân thịt heo, chấm nước tương pha.", "Empanaditas de cerdo con salsa de soya preparada.", "Raviolis au porc, sauce soja maison."] },
    { price: 9.95, en: "Boiled Dumplings", vi: "Bánh xếp luộc", es: "Empanaditas de cerdo hervidas", fr: "Raviolis à l'eau", photo: "dumplings",
      about: ["Pork dumplings served with mixed soy sauce.", "Bánh xếp nhân thịt heo, chấm nước tương pha.", "Empanaditas de cerdo con salsa de soya preparada.", "Raviolis au porc, sauce soja maison."] },
    { price: 9.95, en: "Chicken Lemongrass", vi: "Gà nướng sả", es: "Pollo a la citronela", fr: "Poulet à la citronnelle", photo: "chicken-lemongrass",
      about: ["Charbroiled chicken with lemongrass.", "Gà nướng than ướp sả.", "Pollo a la parrilla con hierba limón.", "Poulet grillé à la citronnelle."] },
    { price: 9.95, en: "Tofu Lemongrass", vi: "Đậu hũ sả", es: "Tofu a la citronela", fr: "Tofu à la citronnelle", photo: "tofu-lemongrass",
      about: ["Tofu infused with the bright, citrusy flavor of lemongrass.", "Đậu hũ thấm vị sả thơm mát.", "Tofu con el sabor fresco y cítrico de la hierba limón.", "Tofu au parfum frais et citronné de la citronnelle."] },
    { price: 11.95, en: "Shrimp Fry", vi: "Tôm chiên bột", es: "Camarón tempura", fr: "Crevettes tempura", photo: "shrimp-fry", tags: ["seafood"],
      about: ["Deep-fried shrimp tempura served with sweet and sour sauce.", "Tôm lăn bột chiên giòn, chấm sốt chua ngọt.", "Camarones tempura fritos con salsa agridulce.", "Crevettes tempura frites, sauce aigre-douce."] },
    { price: 13.95, en: "Fried Calamari", vi: "Mực chiên bột", es: "Calamares fritos", fr: "Calamars frits", photo: "fried-calamari", tags: ["seafood"],
      about: ["Deep-fried tempura calamari served with sweet and sour sauce.", "Mực lăn bột chiên giòn, chấm sốt chua ngọt.", "Calamares tempura fritos con salsa agridulce.", "Calamars tempura frits, sauce aigre-douce."] },
    { price: 13.95, en: "Shrimp Salad", vi: "Gỏi tôm", es: "Ensalada de camarón", fr: "Salade de crevettes", photo: "shrimp-salad", tags: ["spicy", "seafood"],
      about: ["Fresh cabbage, carrots, cilantro and peanuts with shrimp.", "Bắp cải, cà rốt, ngò, đậu phộng và tôm.", "Repollo, zanahoria, cilantro y cacahuates con camarón.", "Chou, carotte, coriandre et cacahuètes aux crevettes."] },
    { price: 14.95, en: "Beef Salad", vi: "Gỏi bò", es: "Ensalada de res", fr: "Salade de bœuf", photo: "beef-salad",
      about: ["Topped with chili lemon sauce and peanuts.", "Rưới nước chanh ớt và rắc đậu phộng.", "Con salsa de limón y chile, y cacahuates.", "Sauce citron-piment et cacahuètes."] },
    { price: 4.95, en: "Edamame", vi: "Đậu nành luộc", es: "Edamame", fr: "Edamame", photo: "edamame",
      about: ["Boiled soybeans with salt.", "Đậu nành luộc rắc muối.", "Vainas de soya hervidas con sal.", "Fèves de soja au sel."] }
  ] },

  { id: "pho", tab: "soups", en: "Noodle soups", vi: "Phở", es: "Sopas de fideos", fr: "Soupes phở", note: "note_pho", items: [
    { price: 17.95, en: "Noodle Soup with Eye Round Steak", vi: "Phở tái", es: "Phở con bistec de res", fr: "Phở au bœuf saignant", photo: "pho-eye-round", tags: ["popular"] },
    { price: 17.95, en: "Noodle Soup with Eye Round Steak & Well-Done Flank", vi: "Phở tái nạm", es: "Phở con bistec y falda bien cocida", fr: "Phở bœuf saignant et flanchet", photo: "pho-eye-round-flank", tags: ["popular"] },
    { price: 17.95, en: "Noodle Soup with Eye Round Steak, Meatballs, Flank", vi: "Phở tái nạm bò viên", es: "Phở con bistec, albóndigas y falda", fr: "Phở bœuf saignant, boulettes et flanchet", photo: "pho-eye-round-meatballs-flank", tags: ["popular"] },
    { price: 17.95, en: "Noodle Soup with Eye Round Steak & Meatballs", vi: "Phở tái bò viên", es: "Phở con bistec y albóndigas", fr: "Phở bœuf saignant et boulettes", photo: "pho-eye-round-meatballs" },
    { price: 17.95, en: "Noodle Soup with Eye Round Steak & Soft Tendon", vi: "Phở tái gân", es: "Phở con bistec y tendón suave", fr: "Phở bœuf saignant et tendon", photo: "pho-eye-round-tendon" },
    { price: 17.95, en: "Noodle Soup with Eye Round Steak & Tripe", vi: "Phở tái sách", es: "Phở con bistec y pancita", fr: "Phở bœuf saignant et tripes", photo: "pho-eye-round-tripe" },
    { price: 17.95, en: "Noodle Soup with Beef Flank", vi: "Phở nạm", es: "Phở con falda de res", fr: "Phở au flanchet", photo: "pho-flank", tags: ["popular"] },
    { price: 17.95, en: "Noodle Soup with Meatballs", vi: "Phở bò viên", es: "Phở con albóndigas", fr: "Phở aux boulettes", photo: "pho-meatballs" },
    { price: 17.95, en: "Chicken Noodle Soup", vi: "Phở gà", es: "Phở de pollo", fr: "Phở au poulet", photo: "pho-chicken", tags: ["popular"] },
    { price: 17.95, en: "Noodle Soup with BBQ Pork", vi: "Phở xá xíu", es: "Phở con cerdo BBQ", fr: "Phở au porc laqué", photo: "pho-bbq-pork" },
    { price: 17.95, en: "Noodle Soup with Shrimp", vi: "Phở tôm", es: "Phở con camarón", fr: "Phở aux crevettes", photo: "pho-shrimp" },
    { price: 17.95, en: "Noodle Soup with Seafood", vi: "Phở đồ biển", es: "Phở con mariscos", fr: "Phở aux fruits de mer", photo: "pho-seafood" },
    { price: 17.95, en: "Noodle Soup with Tofu (Veggie Broth)", vi: "Phở đậu hũ (nước dùng chay)", es: "Phở con tofu (caldo vegetal)", fr: "Phở au tofu (bouillon végétal)", photo: "pho-tofu-veggie", tags: ["popular"] },
    { price: 17.95, en: "Noodle Soup with Tofu (Beef Broth)", vi: "Phở đậu hũ (nước dùng bò)", es: "Phở con tofu (caldo de res)", fr: "Phở au tofu (bouillon de bœuf)", photo: "pho-tofu-beef" },
    { price: 17.95, en: "Noodle Soup with Vegetables (Veggie Broth)", vi: "Phở rau cải (nước dùng chay)", es: "Phở con verduras (caldo vegetal)", fr: "Phở aux légumes (bouillon végétal)", photo: "pho-vegetables-veggie" },
    { price: 17.95, en: "Noodle Soup with Vegetables (Beef Broth)", vi: "Phở rau cải (nước dùng bò)", es: "Phở con verduras (caldo de res)", fr: "Phở aux légumes (bouillon de bœuf)", photo: "pho-vegetables-beef" }
  ] },

  { id: "spicy-soups", tab: "soups", en: "Spicy soups & beef stew", vi: "Bún bò & bò kho", es: "Sopas picantes y estofado", fr: "Soupes épicées et ragoût", note: "note_herbs", items: [
    { price: 17.95, en: "Special Combination with Rice Vermicelli", vi: "Bún bò Sài Gòn đặc biệt", es: "Combinación especial con vermicelli", fr: "Spécial Saïgon au vermicelle", photo: "stew-special",
      about: ["Saigon spicy style with eye round flank, meatballs, well-done flank and thick rice vermicelli.", "Bún bò cay kiểu Sài Gòn với tái, nạm, bò viên và bún sợi to.", "Estilo picante de Saigón con bistec, albóndigas, falda bien cocida y vermicelli grueso.", "Style épicé de Saïgon : bœuf saignant, boulettes, flanchet et gros vermicelles de riz."] },
    { price: 17.95, en: "Hue Spicy Style with Rice Vermicelli", vi: "Bún bò Huế", es: "Sopa picante estilo Huế", fr: "Soupe épicée de Huế", photo: "stew-hue",
      about: ["Well-done beef thin flank and meatballs with thick rice vermicelli.", "Nạm bò và bò viên với bún sợi to.", "Falda de res bien cocida y albóndigas con vermicelli grueso.", "Flanchet bien cuit et boulettes, gros vermicelles de riz."] },
    { price: 17.95, en: "Spicy Beef Stew with Rice Noodles", vi: "Phở bò kho", es: "Estofado picante de res con fideos de arroz", fr: "Ragoût de bœuf épicé aux nouilles de riz", photo: "stew-rice-noodles",
      about: ["Well-done beef thin flank and carrots with rice noodles.", "Nạm bò kho và cà rốt với bánh phở.", "Falda de res bien cocida y zanahoria con fideos de arroz.", "Flanchet mijoté et carottes, nouilles de riz."] },
    { price: 17.95, en: "Spicy Beef Stew with Egg Noodles", vi: "Mì bò kho", es: "Estofado picante de res con fideos de huevo", fr: "Ragoût de bœuf épicé aux nouilles aux œufs", photo: "stew-egg-noodles",
      about: ["Well-done beef thin flank and carrots with egg noodles.", "Nạm bò kho và cà rốt với mì trứng.", "Falda de res bien cocida y zanahoria con fideos de huevo.", "Flanchet mijoté et carottes, nouilles aux œufs."] },
    { price: 17.95, en: "Spicy Beef Stew with Rice Vermicelli", vi: "Bún bò kho", es: "Estofado picante de res con vermicelli", fr: "Ragoût de bœuf épicé au vermicelle", photo: "stew-rice-vermicelli",
      about: ["Well-done beef thin flank and carrots with thin rice vermicelli.", "Nạm bò kho và cà rốt với bún sợi nhỏ.", "Falda de res bien cocida y zanahoria con vermicelli fino.", "Flanchet mijoté et carottes, vermicelles fins."] }
  ] },

  { id: "sandwiches", tab: "sandwiches", en: "Vietnamese sandwiches", vi: "Bánh mì", es: "Sándwiches bánh mì", fr: "Sandwichs bánh mì", note: "note_banhmi", items: [
    { price: 9.50, en: "Special Combination", vi: "Bánh mì đặc biệt", es: "Bánh mì especial", fr: "Bánh mì spécial", photo: "sandwich-special",
      about: ["Steamed pork roll, headcheese and pâté.", "Chả lụa, giò thủ và pa-tê.", "Jamón vietnamita al vapor, queso de puerco y paté.", "Mortadelle vietnamienne, fromage de tête et pâté."] },
    { price: 9.50, en: "Steamed Pork Roll Sandwich", vi: "Bánh mì chả lụa", es: "Bánh mì de jamón vietnamita", fr: "Bánh mì à la mortadelle vietnamienne", photo: "sandwich-pork-roll",
      about: ["Pork ham and pâté.", "Chả lụa và pa-tê.", "Jamón de cerdo y paté.", "Jambon de porc et pâté."] },
    { price: 9.95, en: "Grilled Pork Sandwich", vi: "Bánh mì thịt nướng", es: "Bánh mì de cerdo a la parrilla", fr: "Bánh mì au porc grillé", photo: "sandwich-grilled-pork" },
    { price: 9.95, en: "BBQ Pork Sandwich", vi: "Bánh mì xá xíu", es: "Bánh mì de cerdo BBQ", fr: "Bánh mì au porc laqué", photo: "sandwich-bbq-pork" },
    { price: 9.95, en: "Grilled Chicken Sandwich", vi: "Bánh mì gà nướng", es: "Bánh mì de pollo a la parrilla", fr: "Bánh mì au poulet grillé", photo: "sandwich-grilled-chicken" },
    { price: 10.95, en: "Grilled Beef Sandwich", vi: "Bánh mì bò nướng", es: "Bánh mì de res a la parrilla", fr: "Bánh mì au bœuf grillé" },
    { price: 9.59, en: "Sardine Fish Sandwich", vi: "Bánh mì cá mòi", es: "Bánh mì de sardina", fr: "Bánh mì aux sardines", photo: "sandwich-sardine",
      about: ["Sardine in tomato sauce.", "Cá mòi sốt cà chua.", "Sardina en salsa de tomate.", "Sardines à la sauce tomate."] },
    { price: 9.50, en: "Tofu Sandwich (Veggies)", vi: "Bánh mì đậu hũ", es: "Bánh mì de tofu y verduras", fr: "Bánh mì au tofu et légumes", photo: "sandwich-tofu" },
    { price: 9.50, en: "Fried Egg Sandwich", vi: "Bánh mì trứng chiên", es: "Bánh mì de huevo frito", fr: "Bánh mì à l'œuf au plat" }
  ] },

  { id: "vermicelli", tab: "bowls", en: "Vermicelli bowls", vi: "Bún", es: "Tazones de vermicelli", fr: "Bols de vermicelles", note: "note_bun", items: [
    { price: 17.95, en: "Rice Vermicelli with Charbroiled Chicken Lemongrass", vi: "Bún gà nướng sả", es: "Vermicelli con pollo a la citronela", fr: "Vermicelles au poulet citronnelle", photo: "vermicelli-chicken" },
    { price: 17.95, en: "Rice Vermicelli with Marinated Charbroiled Pork Slices", vi: "Bún thịt nướng", es: "Vermicelli con cerdo marinado a la parrilla", fr: "Vermicelles au porc mariné grillé", photo: "vermicelli-pork" },
    { price: 17.95, en: "Rice Vermicelli with Charbroiled Shrimp", vi: "Bún tôm nướng", es: "Vermicelli con camarón a la parrilla", fr: "Vermicelles aux crevettes grillées", photo: "vermicelli-shrimp" },
    { price: 17.95, en: "Rice Vermicelli with Charbroiled Pork Slices & Egg Rolls", vi: "Bún thịt nướng chả giò", es: "Vermicelli con cerdo y rollitos fritos", fr: "Vermicelles au porc grillé et nems", photo: "vermicelli-pork-egg-rolls" },
    { price: 17.95, en: "Rice Vermicelli with Charbroiled Chicken & Egg Rolls", vi: "Bún gà nướng chả giò", es: "Vermicelli con pollo y rollitos fritos", fr: "Vermicelles au poulet grillé et nems", photo: "vermicelli-chicken-egg-rolls" },
    { price: 17.95, en: "Rice Vermicelli with Charbroiled Shrimp & Pork Slices", vi: "Bún tôm thịt nướng", es: "Vermicelli con camarón y cerdo", fr: "Vermicelles crevettes et porc grillés", photo: "vermicelli-shrimp-pork" },
    { price: 17.95, en: "Rice Vermicelli with Charbroiled Shrimp & Chicken", vi: "Bún tôm gà nướng", es: "Vermicelli con camarón y pollo", fr: "Vermicelles crevettes et poulet grillés", photo: "vermicelli-shrimp-chicken" },
    { price: 17.95, en: "Rice Vermicelli with Egg Rolls", vi: "Bún chả giò", es: "Vermicelli con rollitos fritos", fr: "Vermicelles aux nems", photo: "vermicelli-egg-rolls" },
    { price: 17.95, en: "Rice Vermicelli with Veggies Egg Roll", vi: "Bún chả giò chay", es: "Vermicelli con rollitos vegetarianos", fr: "Vermicelles aux nems de légumes" },
    { price: 17.95, en: "Rice Vermicelli with Tofu & Veggies", vi: "Bún đậu hũ rau cải", es: "Vermicelli con tofu y verduras", fr: "Vermicelles au tofu et légumes",
      about: ["Vermicelli noodles served with tofu and mixed vegetables.", "Bún với đậu hũ và rau cải thập cẩm.", "Fideos vermicelli con tofu y verduras mixtas.", "Vermicelles, tofu et légumes variés."] },
    { price: 17.95, en: "Sautéed Rice Vermicelli", vi: "Bún xào sả ớt", es: "Vermicelli salteado", fr: "Vermicelles sautés", photo: "vermicelli-sauteed",
      about: ["With lemongrass, onion, jalapeño and bean sprouts.", "Xào với sả, hành, ớt jalapeño và giá.", "Con hierba limón, cebolla, jalapeño y brotes de soja.", "Citronnelle, oignon, jalapeño et germes de soja."] }
  ] },

  { id: "rice-plates", tab: "bowls", en: "Rice plates", vi: "Cơm", es: "Platos de arroz", fr: "Assiettes de riz", items: [
    { price: 17.95, en: "Rice Plate Combination A", vi: "Cơm đặc biệt A", es: "Plato de arroz combinación A", fr: "Assiette de riz A", photo: "rice-a",
      about: ["Pork chop, shrimp, fried egg and bean curd shrimp wrap with steamed rice.", "Sườn, tôm, trứng chiên và tàu hũ ky cuốn tôm với cơm trắng.", "Chuleta de cerdo, camarón, huevo frito y rollo de tofu con camarón, con arroz al vapor.", "Côte de porc, crevettes, œuf au plat et feuille de tofu farcie aux crevettes, riz vapeur."] },
    { price: 17.95, en: "Special Combination B", vi: "Cơm đặc biệt B", es: "Combinación especial B", fr: "Assiette de riz B", photo: "rice-b",
      about: ["Chicken, shrimp, fried egg and bean curd shrimp wrap with steamed rice.", "Gà, tôm, trứng chiên và tàu hũ ky cuốn tôm với cơm trắng.", "Pollo, camarón, huevo frito y rollo de tofu con camarón, con arroz al vapor.", "Poulet, crevettes, œuf au plat et feuille de tofu farcie aux crevettes, riz vapeur."] },
    { price: 17.95, en: "Special Combination C", vi: "Cơm đặc biệt C", es: "Combinación especial C", fr: "Assiette de riz C", photo: "rice-c",
      about: ["Sliced pork, shrimp, fried egg and bean curd shrimp wrap with steamed rice.", "Thịt nướng, tôm, trứng chiên và tàu hũ ky cuốn tôm với cơm trắng.", "Cerdo en rebanadas, camarón, huevo frito y rollo de tofu con camarón, con arroz al vapor.", "Porc émincé, crevettes, œuf au plat et feuille de tofu farcie aux crevettes, riz vapeur."] },
    { price: 17.95, en: "Charbroiled Pork Chop with Steamed Rice (2 pcs)", vi: "Cơm sườn nướng (2 miếng)", es: "Chuleta de cerdo a la parrilla con arroz (2 pzas)", fr: "Côtes de porc grillées et riz (2 pièces)", photo: "rice-pork-chop" },
    { price: 17.95, en: "Vegetarian & Tofu with Steamed Rice", vi: "Cơm chay đậu hũ", es: "Verduras y tofu con arroz", fr: "Légumes et tofu au riz vapeur", photo: "rice-vegetarian", tags: ["vegetarian"],
      about: ["Vegetables and tofu with steamed rice.", "Rau cải và đậu hũ với cơm trắng.", "Verduras y tofu con arroz al vapor.", "Légumes et tofu, riz vapeur."] }
  ] },

  { id: "hot-pot", tab: "bowls", en: "Hot pot", vi: "Cơm tay cầm", es: "Arroz en olla caliente", fr: "Riz en cocotte", note: "note_hotpot", items: [
    { price: 18.95, en: "Hot Pot Combination", vi: "Cơm tay cầm thập cẩm", es: "Olla caliente combinada", fr: "Cocotte combinée", photo: "hotpot-combination",
      about: ["Shrimp, BBQ pork, chicken, beef and veggies.", "Tôm, xá xíu, gà, bò và rau cải.", "Camarón, cerdo BBQ, pollo, res y verduras.", "Crevettes, porc laqué, poulet, bœuf et légumes."] },
    { price: 18.95, en: "Hot Pot Seafood", vi: "Cơm tay cầm đồ biển", es: "Olla caliente de mariscos", fr: "Cocotte aux fruits de mer", photo: "hotpot-seafood",
      about: ["Shrimp, calamari, crab stick and veggies.", "Tôm, mực, thanh cua và rau cải.", "Camarón, calamar, surimi y verduras.", "Crevettes, calamars, surimi et légumes."] },
    { price: 18.95, en: "Hot Pot Shrimp", vi: "Cơm tay cầm tôm", es: "Olla caliente de camarón", fr: "Cocotte aux crevettes", photo: "hotpot-shrimp",
      about: ["Shrimp and veggies.", "Tôm và rau cải.", "Camarón y verduras.", "Crevettes et légumes."] },
    { price: 18.50, en: "Hot Pot Beef", vi: "Cơm tay cầm bò", es: "Olla caliente de res", fr: "Cocotte au bœuf", photo: "hotpot-beef",
      about: ["Beef and veggies.", "Bò và rau cải.", "Res y verduras.", "Bœuf et légumes."] },
    { price: 17.95, en: "Hot Pot Chicken", vi: "Cơm tay cầm gà", es: "Olla caliente de pollo", fr: "Cocotte au poulet", photo: "hotpot-chicken",
      about: ["Chicken and veggies.", "Gà và rau cải.", "Pollo y verduras.", "Poulet et légumes."] },
    { price: 17.95, en: "Hot Pot BBQ Pork", vi: "Cơm tay cầm xá xíu", es: "Olla caliente de cerdo BBQ", fr: "Cocotte au porc laqué", photo: "hotpot-bbq-pork",
      about: ["BBQ pork and veggies.", "Xá xíu và rau cải.", "Cerdo BBQ y verduras.", "Porc laqué et légumes."] },
    { price: 17.95, en: "Hot Pot Vegetarian & Tofu (Veggies)", vi: "Cơm tay cầm chay đậu hũ", es: "Olla caliente de verduras y tofu", fr: "Cocotte légumes et tofu", photo: "hotpot-vegetarian",
      about: ["Vegetables.", "Rau cải.", "Verduras.", "Légumes."] }
  ] },

  { id: "curries", tab: "bowls", en: "Curries", vi: "Cà ri", es: "Curris", fr: "Currys", note: "note_curry", items: [
    { price: 18.95, en: "Curry Shrimp", vi: "Cà ri tôm", es: "Curry de camarón", fr: "Curry de crevettes", photo: "curry-shrimp" },
    { price: 18.95, en: "Curry Beef", vi: "Cà ri bò", es: "Curry de res", fr: "Curry de bœuf" },
    { price: 17.95, en: "Curry Chicken", vi: "Cà ri gà", es: "Curry de pollo", fr: "Curry de poulet", photo: "curry-chicken" },
    { price: 17.95, en: "Curry Pork", vi: "Cà ri heo", es: "Curry de cerdo", fr: "Curry de porc" },
    { price: 17.95, en: "Curry Tofu", vi: "Cà ri đậu hũ", es: "Curry de tofu", fr: "Curry de tofu", photo: "curry-tofu" }
  ] },

  { id: "pad-viet", tab: "noodles", en: "Pad Viet", vi: "Hủ tiếu xào", es: "Pad Viet", fr: "Pad Viet", note: "note_padviet", items: [
    { price: 19.95, en: "Pad Viet Combination", vi: "Hủ tiếu xào thập cẩm", es: "Pad Viet combinado", fr: "Pad Viet combiné",
      about: ["Beef, shrimp, pork and chicken.", "Bò, tôm, heo và gà.", "Res, camarón, cerdo y pollo.", "Bœuf, crevettes, porc et poulet."] },
    { price: 18.95, en: "Pad Viet Shrimp", vi: "Hủ tiếu xào tôm", es: "Pad Viet de camarón", fr: "Pad Viet aux crevettes" },
    { price: 18.95, en: "Pad Viet Beef", vi: "Hủ tiếu xào bò", es: "Pad Viet de res", fr: "Pad Viet au bœuf" },
    { price: 17.95, en: "Pad Viet Chicken", vi: "Hủ tiếu xào gà", es: "Pad Viet de pollo", fr: "Pad Viet au poulet" },
    { price: 17.95, en: "Pad Viet Pork", vi: "Hủ tiếu xào heo", es: "Pad Viet de cerdo", fr: "Pad Viet au porc" },
    { price: 17.95, en: "Pad Viet Tofu", vi: "Hủ tiếu xào đậu hũ", es: "Pad Viet de tofu", fr: "Pad Viet au tofu" },
    { price: 16.95, en: "Pad Viet Vegetable", vi: "Hủ tiếu xào rau cải", es: "Pad Viet de verduras", fr: "Pad Viet aux légumes" }
  ] },

  { id: "stir-fried-noodles", tab: "noodles", en: "Stir-fried noodles", vi: "Mì xào", es: "Fideos salteados", fr: "Nouilles sautées", note: "note_stirfry", items: [
    { price: 19.95, en: "Stir-Fried Shrimp, Pork, Beef, Chicken & Vegetables", vi: "Mì xào thập cẩm", es: "Salteado de camarón, cerdo, res, pollo y verduras", fr: "Sauté crevettes, porc, bœuf, poulet et légumes", photo: "stirfry-combination" },
    { price: 19.95, en: "Stir-Fried Shrimp, Calamari, Crab Stick & Vegetables", vi: "Mì xào đồ biển", es: "Salteado de camarón, calamar, surimi y verduras", fr: "Sauté crevettes, calamars, surimi et légumes", photo: "stirfry-seafood" },
    { price: 19.50, en: "Stir-Fried Beef & Vegetables", vi: "Mì xào bò", es: "Salteado de res y verduras", fr: "Sauté de bœuf et légumes", photo: "stirfry-beef" },
    { price: 17.95, en: "Chicken Stir-Fried Noodles", vi: "Mì xào gà", es: "Fideos salteados con pollo", fr: "Nouilles sautées au poulet", photo: "stirfry-chicken",
      about: ["Stir-fried chicken and vegetables.", "Gà xào rau cải.", "Pollo salteado con verduras.", "Poulet et légumes sautés."] },
    { price: 17.95, en: "Stir-Fried Tofu & Vegetables", vi: "Mì xào đậu hũ rau cải", es: "Salteado de tofu y verduras", fr: "Sauté de tofu et légumes" }
  ] },

  { id: "kids", tab: "starters", en: "Kid's meals", vi: "Phần ăn trẻ em", es: "Menú infantil", fr: "Menu enfant", note: "note_kids", items: [
    { price: 10.50, en: "Kid's Chicken Noodle Soup", vi: "Phở gà trẻ em", es: "Phở de pollo para niños", fr: "Phở au poulet enfant", photo: "kids-chicken" },
    { price: 10.50, en: "Kid's Noodle Soup with Beef Flank", vi: "Phở nạm trẻ em", es: "Phở con falda para niños", fr: "Phở au flanchet enfant", photo: "kids-flank" },
    { price: 10.50, en: "Kid's Noodle Soup with Meatballs", vi: "Phở bò viên trẻ em", es: "Phở con albóndigas para niños", fr: "Phở aux boulettes enfant", photo: "kids-meatballs" }
  ] },

  { id: "drinks", tab: "drinks", en: "Drinks", vi: "Giải khát", es: "Bebidas", fr: "Boissons", items: [
    { price: 5.95, en: "Vietnamese Iced Coffee with Condensed Milk", vi: "Cà phê sữa đá", es: "Café helado vietnamita con leche condensada", fr: "Café glacé vietnamien au lait concentré", photo: "coffee",
      about: ["Rich and creamy coffee sweetened with condensed milk.", "Cà phê đậm đà pha sữa đặc.", "Café intenso y cremoso con leche condensada.", "Café corsé et onctueux au lait concentré sucré."] },
    { price: 6.95, en: "Vietnamese Coffee with Condensed Milk & Tapioca Boba", vi: "Cà phê sữa đá trân châu", es: "Café vietnamita con leche condensada y boba", fr: "Café vietnamien au lait concentré et perles", photo: "coffee",
      about: ["Rich and creamy coffee with sweet condensed milk and chewy tapioca.", "Cà phê đậm đà với sữa đặc và trân châu dẻo.", "Café cremoso con leche condensada y perlas de tapioca.", "Café onctueux, lait concentré et perles de tapioca."] },
    { price: 7.50, en: "Bubble Milk Tea", vi: "Trà sữa trân châu", es: "Té de burbujas con leche", fr: "Bubble tea au lait", photo: "bubble-tea",
      about: ["Taro, green tea, mango, strawberry, green honeydew, green apple, Thai tea, coffee, original, papaya, lychee or coconut.", "Khoai môn, trà xanh, xoài, dâu, dưa xanh, táo xanh, trà Thái, cà phê, truyền thống, đu đủ, vải hoặc dừa.", "Taro, té verde, mango, fresa, melón verde, manzana verde, té tailandés, café, original, papaya, lichi o coco.", "Taro, thé vert, mangue, fraise, melon vert, pomme verte, thé thaï, café, nature, papaye, litchi ou coco."] },
    { price: 7.95, en: "Smoothie", vi: "Sinh tố", es: "Smoothie", fr: "Smoothie", photo: "smoothie",
      about: ["Taro, avocado, mango, strawberry, green honeydew, lychee, passion fruit, green apple, papaya or coconut. Tapioca boba not included.", "Khoai môn, bơ, xoài, dâu, dưa xanh, vải, chanh dây, táo xanh, đu đủ hoặc dừa. Không kèm trân châu.", "Taro, aguacate, mango, fresa, melón verde, lichi, maracuyá, manzana verde, papaya o coco. No incluye boba.", "Taro, avocat, mangue, fraise, melon vert, litchi, fruit de la passion, pomme verte, papaye ou coco. Perles non comprises."] },
    { price: 5.50, en: "Iced Thai Tea", vi: "Trà Thái đá", es: "Té tailandés helado", fr: "Thé thaï glacé", photo: "thai-tea" },
    { price: 5.50, en: "Iced Thai Tea with Coconut", vi: "Trà Thái dừa", es: "Té tailandés helado con coco", fr: "Thé thaï glacé à la coco", photo: "thai-tea-coconut",
      about: ["Creamy Thai tea infused with coconut flavor.", "Trà Thái béo thơm vị dừa.", "Té tailandés cremoso con sabor a coco.", "Thé thaï onctueux au goût de coco."] },
    { price: 5.95, en: "Three Color Bean", vi: "Chè ba màu", es: "Postre de tres colores", fr: "Dessert aux trois couleurs", photo: "three-color-bean",
      about: ["Bean pudding and green jelly mixed with coconut milk.", "Đậu và thạch xanh với nước cốt dừa.", "Pudín de frijol y gelatina verde con leche de coco.", "Haricots sucrés et gelée verte au lait de coco."] },
    { price: 4.95, en: "Fresh Lemon Drink (Đá Chanh)", vi: "Đá chanh", es: "Limonada fresca (đá chanh)", fr: "Citronnade fraîche (đá chanh)", photo: "lemon-drink",
      about: ["Refreshing Vietnamese drink made with lemon.", "Thức uống chanh mát lạnh kiểu Việt Nam.", "Bebida vietnamita refrescante de limón.", "Boisson vietnamienne rafraîchissante au citron."] },
    { price: 4.95, en: "Soybean Milk", vi: "Sữa đậu nành", es: "Leche de soya", fr: "Lait de soja", photo: "soybean-milk" },
    { price: 4.95, en: "Coconut Drink", vi: "Nước dừa", es: "Bebida de coco", fr: "Boisson à la coco", photo: "coconut-drink" },
    { price: 1.95, en: "Soft Drinks", vi: "Nước ngọt", es: "Refrescos", fr: "Sodas",
      about: ["Pepsi, Diet Pepsi, Mountain Dew, Diet Mountain Dew, root beer, Sierra Mist, Dr Pepper or pink lemonade.", "Pepsi, Diet Pepsi, Mountain Dew, Diet Mountain Dew, root beer, Sierra Mist, Dr Pepper hoặc nước chanh hồng.", "Pepsi, Diet Pepsi, Mountain Dew, Diet Mountain Dew, root beer, Sierra Mist, Dr Pepper o limonada rosa.", "Pepsi, Diet Pepsi, Mountain Dew, Diet Mountain Dew, root beer, Sierra Mist, Dr Pepper ou limonade rose."] },
    { price: 1.50, en: "Water Bottle", vi: "Nước suối", es: "Botella de agua", fr: "Bouteille d'eau" }
  ] }
];
