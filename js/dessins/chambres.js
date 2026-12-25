// Chambres : le motif des murs et du sol est en CSS ([data-chambre=…] .wall / .floor) ; celles de ROOM_PX sont en pixel art
const ROOMS = {
  douce: { name: 'Chambre douce', price: 0, desc: 'Murs à pois et parquet clair' },
  fleurie: { name: 'Papier peint fleuri', price: 200, desc: 'Petits pois roses et menthe' },
  bois: { name: 'Cabane en bois', price: 250, desc: 'Planches ambrées, violettes la nuit' },
  serre: { name: 'Véranda', price: 300, desc: 'Lattes vertes et carrelage' },
  zen: { name: 'Chambre zen', price: 350, desc: 'Cloisons de papier et nattes' },
  neon: { name: 'Studio néon', price: 400, desc: 'Carrelage, cœur lumineux et fenêtre en néon' },
  grenier: { forme: 'triangle', name: 'Grenier étoilé', price: 450, desc: 'Plafond en pente et plinthe néon la nuit' },
  bibliotheque: { name: 'Bibliothèque', price: 400, desc: 'Étagères pleines du sol au plafond et lampe verte qui s\'allume pendant le travail et la nuit',
    html: spa('lampeBanquier', 'right:2%;bottom:18px', 3, 'lit banquier') }, // coin droit du sol, libre sans saison (le menu des saisons est à gauche)
  cafe: { name: 'Café lofi', price: 450, desc: 'Briques roses, ardoise du menu, comptoir et percolateur qui fume',
    html: spa('percolateur', 'right:1.5%;top:calc(74% - 1.125em);transform:translateY(-100%)') }, // posé sur le comptoir (6 pixels de PX_EM), loin des emplacements de la déco
  cabane: { name: 'Cabane dans les arbres', price: 450, desc: 'Des murs en rondins' },
  observatoire: { name: 'Observatoire', price: 500, desc: 'Une carte du ciel peinte au mur' },
  sousmarin: { name: 'Sous-marin', price: 550, desc: 'Métal riveté et fenêtre en laiton' },
  arcade: { name: "Salle d'arcade", price: 550, desc: 'Rayures néon et moquette à confettis' },
  station: { name: 'Station spatiale', price: 600, desc: 'Panneaux blancs et bandes de lumière' },
  confiserie: { name: 'Confiserie', price: 350, desc: "Rayures sucre d'orge, sol biscuit et sucette en néon" },
  atelier: { name: "Atelier d'artiste", price: 400, desc: 'Des taches de peinture partout, même sur le parquet' },
  nuages: { name: 'Chambre dans les nuages', price: 500, desc: 'Des nuages tout doux, étoilés la nuit' },
  chateau: { name: 'Château de conte', price: 550, desc: 'Pierres lilas, dalles et torches qui brillent la nuit' },
  igloo: { name: 'Igloo', price: 450, desc: 'Blocs de glace et sol de neige, plinthe néon cyan la nuit' },
  wagon: { name: 'Wagon-lit', price: 500, desc: 'Boiseries, porte-bagages, liseuses qui brillent la nuit et moquette à motifs, comme dans un train de nuit',
    html: sp('valise', 'left:calc(var(--winL) - 4.6em);top:calc(15% - 1.5em)') + sp('valise', 'right:7%;top:calc(15% - 1.5em)', 3, '', 'pCrbPc') // sur les porte-bagages (ROOM_PX.wagon)
      + ['left', 'right'].map(s => sp('liseuse', `${s}:calc(var(--winL) - 2.2em);top:28%;--gy:92%;--gs:4.5em`, 3, 'lit')).join('') },
  disquaire: { name: 'Disquaire', price: 450, desc: 'Des pochettes de vinyles du sol au plafond et un sol en damier' },
  jungle: { name: 'Jungle', price: 400, desc: 'De grandes feuilles tropicales, nervures néon la nuit' },
  ruche: { name: 'Ruche', price: 400, desc: 'Des alvéoles pleines de miel, ambrées la nuit' },
  piscine: { name: 'Piscine', price: 450, desc: 'Mosaïque de petits carreaux avec une vague, carrelage blanc' },
  origami: { name: 'Origami', price: 350, desc: 'Des murs en papier plié, rose le jour et violet la nuit' },
  vitrail: { name: 'Vitraux', price: 450, desc: 'Des losanges de verre colorés sertis de plomb, reflets néon la nuit' },
  tricot: { name: 'Pull tricoté', price: 300, desc: 'Des mailles en V, rayées rose, lavande et ciel' },
  ecailles: { name: 'Écailles de sirène', price: 400, desc: 'Des écailles irisées rose et cyan, avec un reflet néon la nuit' },
  damasse: { name: 'Damassé', price: 450, desc: 'Un papier peint baroque ton sur ton, motifs lilas le jour et violets la nuit' },
  metro: { name: 'Station de métro', price: 350, desc: 'Des carreaux biseautés, une frise colorée et un quai ; frise néon la nuit' },
  mariniere: { name: 'Marinière', price: 300, desc: 'Des rayures de marin cyan sur fond blanc ; rayures néon la nuit' },
  piedDePoule: { name: 'Pied-de-poule', price: 350, desc: 'Le motif tissé en dents de chien, lilas le jour, violet et magenta la nuit' },
  bouleau: { name: 'Forêt de bouleaux', price: 400, desc: 'Des troncs blancs tachetés du sol au plafond, un plancher aux joints menthe ; troncs lilas la nuit' },
  carton: { name: 'Cabane en carton', price: 300, desc: 'Des panneaux de carton ondulé, du ruban adhésif et des petits dessins au feutre ; néon la nuit' },
  patchwork: { name: 'Courtepointe', price: 350, desc: 'Des carrés de tissu cousus ensemble : pois, rayures, damier et cœurs ; coutures néon la nuit' },
  bd: { name: 'Planche de BD', price: 380, desc: 'Des cases encrées, des trames de points et une explosion au milieu ; encre néon la nuit' },
  liege: { name: 'Mur en liège', price: 300, desc: 'Un mur de liège couvert de fiches et de post-it punaisés ; punaises néon la nuit' }, // pas « Tableau de liège » : c'est déjà une déco (DECOR.liege)
  circuit: { name: 'Circuit imprimé', price: 400, desc: 'Des pistes, des pastilles dorées et une puce ; pistes néon cyan et magenta la nuit' },
  jouy: { name: 'Toile de Jouy', price: 350, desc: 'Des maisonnettes, des arbres et des moutons ton sur ton, comme sur un vieux tissu' },
  tableauNoir: { name: 'Tableau noir', price: 350, desc: 'Un mur d\'ardoise couvert de formules, de schémas et d\'étoiles à la craie ; craie néon la nuit' },
  herbier: { name: 'Herbier', price: 300, desc: 'Des planches de papier avec des feuilles et des fleurs séchées scotchées, chacune son étiquette' },
  memphis: { name: 'Style Memphis', price: 400, desc: 'Des zigzags, des triangles, des demi-cercles et des confettis des années 80 ; néon la nuit' },
  labo: { name: 'Laboratoire', price: 400, desc: 'Des fioles, des erlenmeyers et des tubes à essai aux liquides colorés, et un tableau périodique ; liquides néon la nuit' },
  etabli: { name: 'Établi', price: 350, desc: 'Un panneau perforé avec ses outils accrochés et un établi en bois ; contours néon la nuit' }, // pas « atelier » : c'est l'Atelier d'artiste
  crayons: { name: 'Crayons de couleur', price: 300, desc: 'Une rangée de grands crayons taillés au bas du mur, sur un papier à dessin ; mines néon la nuit' },
  beton: { name: 'Béton brut', price: 350, desc: 'Des panneaux de béton coffré et leurs trous de banches, un sol en résine ; plinthe néon la nuit' },
  timbres: { name: 'Collection de timbres', price: 350, desc: 'Des timbres dentelés épinglés sur un papier crème, chacun son petit dessin et son coup de tampon ; dessins néon la nuit' },
  azulejos: { name: 'Azulejos', price: 400, desc: 'Des carreaux de faïence peints de fleurs bleues et cyan, sous une frise ; motifs néon la nuit' },
  nuancier: { name: 'Nuancier', price: 350, desc: 'Des bandes de nuancier de peinture épinglées au mur, du clair au foncé ; pastilles néon la nuit' },
  graffiti: { name: 'Mur de street art', price: 400, desc: 'Un mur peint de bulles, d\'étoiles, de flèches et de coulures de bombe ; couleurs néon la nuit' },
  marbre: { name: 'Papier marbré', price: 350, desc: 'Des volutes de papier marbré peignées en bandes douces ; veines néon la nuit' },
  kaleidoscope: { name: 'Kaléidoscope', price: 400, desc: 'Des rosaces d\'éclats colorés en miroir, comme au fond d\'un kaléidoscope ; éclats néon la nuit' },
  vannerie: { name: 'Mur en osier tressé', price: 350, desc: 'De l\'osier couleur miel tressé dessus-dessous et un sol en jonc de mer ; reflets ambre la nuit' },
  aquarelle: { name: 'Lavis d\'aquarelle', price: 350, desc: 'De grandes taches d\'aquarelle douces, des coulures et des éclaboussures sur un papier à grain ; bords néon la nuit' },
  engrenages: { name: 'Salle des engrenages', price: 400, desc: 'De grandes roues dentées en laiton et en cuivre, des tuyaux et des plaques rivetées ; liserés néon la nuit' },
  pierreSeche: { name: 'Mur en pierres sèches', price: 350, desc: 'Des pierres plates empilées sans mortier, un peu de mousse et une petite fleur ; la mousse luit la nuit' },
  papyrus: { name: 'Papyrus', price: 400, desc: 'Des feuilles de papyrus aux fibres croisées, peintes d\'un lotus, de roseaux, d\'un ibis et d\'une frise ; motifs néon la nuit' },
  capitonne: { name: 'Capitonné', price: 400, desc: 'Un mur en velours capitonné, boutons dorés le jour et néon la nuit' },
  gazette: { name: 'Papier journal', price: 300, desc: 'Des colonnes de journal, des titres et des photos, tout en douceur' },
  chevrons: { name: 'Chevrons', price: 300, desc: 'Un papier peint en zigzag et un parquet en point de Hongrie' },
  briques: { name: 'Loft en briques', price: 350, desc: 'Un mur de briques roses, plinthe néon cyan la nuit' },
  constellations: { name: 'Carte du ciel', price: 450, desc: 'Un papier peint de constellations, étoiles néon la nuit' },
  bambou: { name: 'Bambouseraie', price: 400, desc: 'Des bambous du sol au plafond et des tatamis, nœuds néon la nuit' },
  zellige: { name: 'Riad', price: 450, desc: 'Des zelliges en étoiles à huit branches et des tomettes, un éclat doré au cœur de chaque étoile' },
  tartan: { name: 'Plaid écossais', price: 300, desc: 'Un tissu écossais rose et lavande, fils néon la nuit' },
  terrazzo: { name: 'Terrazzo', price: 350, desc: 'Un sol et des murs mouchetés d’éclats colorés' },
  cabine: { name: 'Cabine de bateau', price: 500, desc: 'Planches peintes, hublots en laiton et pont en bois' },
  cinema: { name: 'Salle de cinéma', price: 500, desc: 'Rideaux de velours, moquette à motifs et projecteur qui s\'allume pendant le travail',
    html: spa('projecteur', 'left:calc(var(--winL) - 3.2em);top:8%') }, // html : posé dans la pièce sans saison (roomHTML)
  chalet: { forme: 'triangle', name: 'Chalet de montagne', price: 500, desc: 'Un toit pointu sous la neige, de grosses poutres et une guirlande de sapin qui brille la nuit',
    html: ['left', 'right'].map(s => sp('lanterne', `${s}:calc(50% - 8.5em);top:5.2em;--gy:50%;--gs:7em;--gc:rgba(255, 196, 107, .55)`, 3, 'lit', 'Popy')).join('') }, // pendues aux chevrons (ROOM_PX.chalet)
  tente: { forme: 'triangle', name: 'Tente nomade', price: 450, desc: 'Toiles rayées tendues depuis le mât, festons, lanternes de laiton et tapis tissés',
    html: ['left', 'right'].map(s => sp('lanterneNomade', `${s}:calc(50% - 8.4em);top:5em;--gy:46%;--gs:7.5em`, 3, 'lit') + sp('lanterneNomade', `${s}:calc(50% - 5em);top:2.9em;--gy:46%;--gs:5em`, 2, 'lit')).join('') },
  mansarde: { forme: 'triangle', name: 'Mansarde parisienne', price: 480, desc: 'Sous les toits, deux lucarnes sur le ciel, des moulures et un parquet en point de Hongrie' },
  sorciere: { forme: 'triangle', name: 'Grenier de sorcière', price: 500, desc: 'Un toit pointu tout tordu, des bouquets d\'herbes et des fioles pendus aux planches ; potions néon la nuit',
    html: spa('fioleRonde', `${pignonAt(37.5, 24)};--gy:72%;--gs:5em;--gc:rgba(255, 79, 216, .5)`, 3, 'lit') + spa('fioleLongue', `${pignonAt(-68, 41)};--gy:72%;--gs:4.5em;--gc:rgba(79, 227, 255, .45)`, 3, 'lit') },
  clocher: { forme: 'triangle', name: "Tour de l'horloge", price: 550, desc: 'Le grand cadran de la tour vu de l\'intérieur, une charpente en bois et une cloche qui se balance à la fin de chaque phase',
    html: spa('clocheTour', pignonAt(-15, 4)) },
  pagode: { forme: 'triangle', name: 'Pavillon de thé', price: 480, desc: 'Un toit laqué aux bords relevés, des claustras en bois et deux lanternes rondes qui se balancent',
    html: spa('lanterneRonde', pignonAt(-68, 27), 3, 'lit lantern') + spa('lanterneRonde', pignonAt(55, 27), 3, 'lit lantern') },
  rotonde: { forme: 'rond', name: 'Serre en rotonde', price: 520, desc: 'Un grand dôme de verre, du lierre sur l\'arc et un jardin fleuri à ses pieds ; ciel étoilé la nuit' },
  terrier: { forme: 'rond', name: 'Terrier douillet', price: 480, desc: 'Une galerie ronde sous la terre, un arceau de bois et des carottes au plafond ; lanternes allumées la nuit',
    html: [-52, 43].map(u => sp('lanterne', `${pignonAt(u, 25)};--gy:50%;--gs:6em;--gc:rgba(255, 196, 107, .5)`, 2, 'lit', 'Popy')).join('') },
  cristal: { forme: 'losange', name: 'Cœur de cristal', price: 550, desc: 'Un losange taillé à facettes au fond d\'une géode, et des cristaux qui luisent la nuit' },
  artDeco: { forme: 'losange', name: 'Salon Art déco', price: 500, desc: 'Un grand losange doré, des filets en écho et des éventails dans les coins ; or et néon la nuit' },
  pyramide: { forme: 'triangle', name: 'Pyramide', price: 520, desc: 'La grande galerie en escalier, une frise peinte, des hiéroglyphes et deux torches',
    html: [-59, 54].map(u => sp('torche', `${pignonAt(u, 42)};--gy:20%;--gs:6em;--gc:rgba(255, 196, 107, .5)`, 3, 'lit')).join('') },
  nef: { forme: 'ogive', name: 'Nef gothique', price: 550, desc: 'Un arc brisé, des colonnes de pierre lilas et deux rosaces de verre qui brillent la nuit' },
  porteLune: { forme: 'rond', name: 'Porte de lune', price: 520, desc: 'Une porte ronde dans le mur d\'un jardin, des bambous et des massifs fleuris ; pierre dorée la nuit' },
  bulle: { forme: 'rond', name: 'Bulle au fond de la mer', price: 550, desc: 'Une grande bulle d\'air au milieu des poissons et des coraux ; bord néon cyan la nuit' },
  cerfVolant: { forme: 'losange', name: 'Cerf-volant', price: 480, desc: 'Un immense cerf-volant de quatre couleurs tendu dans un ciel de nuages, étoilé la nuit' },
  vaisseau: { forme: 'hexagone', name: 'Vaisseau hexagonal', price: 550, desc: 'Un cadre riveté à six côtés, des câbles et des voyants ; contour néon magenta la nuit' },
  grange: { forme: 'triangle', name: 'Grange', price: 450, desc: 'Des planches framboise sous une charpente, du foin plein la mezzanine et des bottes de paille ; lanternes la nuit',
    html: [-46, 37].map(u => sp('lanterne', `${pignonAt(u, 29)};--gy:50%;--gs:6em;--gc:rgba(255, 196, 107, .5)`, 2, 'lit', 'Popy')).join('') },
  palais: { forme: 'ogive', name: 'Palais des Mille et Une Nuits', price: 580, desc: 'Un arc en bulbe bordé d\'or, des mosaïques en étoile et deux lanternes de laiton',
    html: ['left', 'right'].map(c => sp('lanterneNomade', `${c}:calc(50% - 9.3em);top:4.7em;--gy:46%;--gs:6em`, 2, 'lit')).join('') },
  maisonChat: { forme: 'fantaisie', name: 'Tête de chat', price: 550, desc: 'Une ouverture en forme de tête de chat, des moustaches et des petites empreintes ; contour néon la nuit' },
  fleurGeante: { forme: 'fantaisie', name: 'Fleur géante', price: 520, desc: 'La fenêtre au cœur d\'une fleur, deux rangs de pétales et un feuillage tout autour' },
  serreTropicale: { forme: 'triangle', name: 'Serre tropicale', price: 500, desc: 'Un toit de verre sur le ciel, des lianes fleuries et de grandes feuilles ; étoiles la nuit' },
  treillis: { forme: 'losange', name: 'Treillis aux roses', price: 480, desc: 'Un treillis blanc ouvert en losange, des roses grimpantes et une haie' },
  alveole: { forme: 'hexagone', name: 'Alvéole royale', price: 520, desc: 'Une grande cellule de cire, du miel qui goutte et deux abeilles ; miel lumineux la nuit' },
  tonneau: { forme: 'rond', name: 'Tonneau géant', price: 480, desc: 'Le fond d\'un tonneau immense, ses cercles de fer et du raisin dans les coins' },
  palaisGlace: { forme: 'ogive', name: 'Palais de glace', price: 550, desc: 'Un arc taillé dans la glace, des stalactites et de la neige ; reflets cyan la nuit' },
  boiteBijoux: { forme: 'hexagone', name: 'Boîte à bijoux', price: 550, desc: 'Un velours capitonné et une monture dorée à six côtés, sertie de pierres de couleur' },
  carrosse: { forme: 'fantaisie', name: 'Carrosse-citrouille', price: 580, desc: 'L\'intérieur d\'une citrouille de conte de fées, des vrilles et deux roues dorées ; ciel étoilé la nuit' },
  cocon: { forme: 'fantaisie', name: 'Cocon de nuage', price: 520, desc: 'Un nid au creux d\'un nuage, des étoiles et une lune suspendues à des fils' },
  arlequin: { forme: 'losange', name: "Loge d'Arlequin", price: 500, desc: 'Un mur de losanges multicolores aux coutures dorées et une bordure de perles ; néon la nuit' },
  planete: { forme: 'rond', name: 'Planète à anneau', price: 560, desc: 'La fenêtre au cœur d\'une planète, son grand anneau et ses petites lunes ; étoiles la nuit' },
  gueuleDragon: { forme: 'fantaisie', name: 'Gueule de dragon', price: 600, desc: 'Un gentil dragon bâille autour de la fenêtre : des dents, des écailles et deux gros yeux ; la langue sert de tapis' },
  salonVinyle: { forme: 'rond', name: 'Salon vinyle', price: 520, desc: 'Un disque géant autour de la fenêtre, des notes et un égaliseur en néon' },
  toitOrigami: { forme: 'triangle', name: 'Toit d\'origami', price: 480, desc: 'Un toit de papier plié en facettes pastel et deux grues posées près de la fenêtre' },
  kaleidoHexagone: { forme: 'hexagone', name: 'Grand kaléidoscope', price: 560, desc: 'Un motif de verre coloré répété tout autour de l\'hexagone ; il brille la nuit' },
  riad: { forme: 'ogive', name: 'Riad', price: 540, desc: 'Un arc en fer à cheval, des zelliges bleus et une cour carrelée d\'étoiles' },
  templeSoleil: { forme: 'losange', name: 'Temple du soleil', price: 530, desc: 'Un losange en escalier, des pierres ocre et quatre soleils souriants' },
  cabaneCrayons: { forme: 'triangle', name: 'Cabane de crayons', price: 500, desc: 'Un toit de crayons de couleur géants, taillés vers la fenêtre, sur une page de cahier' },
  foretEnchantee: { forme: 'ogive', name: 'Forêt enchantée', price: 560, desc: 'Deux arbres se penchent et se rejoignent ; des lianes, des champignons et des lucioles la nuit' },
  carapace: { forme: 'hexagone', name: 'Dans la carapace', price: 510, desc: 'L\'intérieur d\'une carapace de tortue, ses grandes écailles vertes et un sol de sable' },
  grandeVague: { forme: 'rond', name: 'Grande vague', price: 570, desc: 'Une vague d\'estampe s\'enroule autour de la fenêtre, avec son écume et un soleil rouge' },
  chateauCartes: { forme: 'losange', name: 'Château de cartes', price: 520, desc: 'Un mur de cartes à jouer et un sol en damier ; surtout, ne souffle pas' },
  theiereGeante: { forme: 'fantaisie', name: 'Théière géante', price: 560, desc: 'La fenêtre au milieu d\'une théière en porcelaine peinte, avec son anse, son bec et une nappe vichy' },
  maisonPainEpice: { forme: 'triangle', name: 'Maison en pain d\'épice', price: 540, desc: 'Un toit de biscuits et de bonbons, du glaçage qui coule et deux sucres d\'orge' },
  nidDouillet: { forme: 'rond', name: 'Nid douillet', price: 490, desc: 'Des brindilles tressées autour de la fenêtre, des œufs tachetés, une plume et des feuilles' },
  boiteAquarelle: { forme: 'hexagone', name: 'Boîte d\'aquarelle', price: 510, desc: 'Des godets de toutes les couleurs autour de la fenêtre et un plancher d\'atelier plein de taches' },
  ailesPapillon: { forme: 'fantaisie', name: 'Ailes de papillon', price: 600, desc: 'Deux ailes immenses aux couleurs de vitrail de chaque côté de la fenêtre ; elles brillent la nuit' },
  cabaneDraps: { forme: 'triangle', name: 'Cabane de draps', price: 470, desc: 'Deux draps tendus, une guirlande de lampions, des coussins et un plaid pour réviser caché' },
  pullJacquard: { forme: 'losange', name: 'Pull jacquard', price: 490, desc: 'Une chambre toute en tricot : des flocons, des losanges et des mailles bien chaudes' },
  cageDoree: { forme: 'ogive', name: 'Cage dorée', price: 540, desc: 'Des barreaux d\'or qui se rejoignent en ogive, du feuillage et des oiseaux venus se percher ; la porte est grande ouverte' },
  teleRetro: { forme: 'fantaisie', name: 'Télé rétro', price: 530, desc: 'La fenêtre dans une vieille télé en bois, avec ses antennes et ses boutons ; moquette des années 70' },
  donutGeant: { forme: 'rond', name: 'Donut géant', price: 510, desc: 'La fenêtre au milieu d\'un donut : pâte dorée, glaçage rose et vermicelles' },
  ballonFoot: { forme: 'hexagone', name: 'Ballon de foot', price: 480, desc: 'Les coutures d\'un ballon autour de la fenêtre, un filet au mur et la pelouse au sol' },
  plumesPaon: { forme: 'ogive', name: 'Plumes de paon', price: 580, desc: 'Une arche de plumes aux yeux d\'or, de turquoise et de violet' },
  sousLeSapin: { forme: 'triangle', name: 'Sous le sapin', price: 540, desc: 'Blotti sous les branches enneigées : des boules, une guirlande lumineuse et deux cadeaux à ouvrir après la séance' },
  toileAraignee: { forme: 'losange', name: 'Toile d\'araignée', price: 490, desc: 'Des toiles perlées de rosée dans les quatre coins, et deux petites araignées très polies' },
  dansLaTulipe: { forme: 'ogive', name: 'Dans la tulipe', price: 560, desc: 'Au cœur d\'une tulipe : trois rangs de pétales qui se rejoignent en pointe et du pollen au mur' },
  floconGivre: { forme: 'hexagone', name: 'Flocon de givre', price: 530, desc: 'Au milieu d\'un flocon : un cadre de glace et des branches de givre' },
  horlogeGeante: { forme: 'rond', name: 'Horloge géante', price: 570, desc: 'Derrière le cadran d\'une horloge : des chiffres romains et les minutes tout autour de la fenêtre' },
  tipi: { forme: 'triangle', name: 'Tipi peint', price: 460, desc: 'Une toile peinte de zigzags et de soleils, une lisière lacée et un tapis tissé' },
  briquesJouets: { forme: 'fantaisie', name: 'Briques de construction', price: 520, desc: 'Une arche en escalier montée brique par brique, avec tous ses petits plots' },
  eventail: { forme: 'rond', name: 'Éventail japonais', price: 540, desc: 'Un grand éventail de papier plissé, des fleurs de cerisier et des tatamis' },
  domeGeodesique: { forme: 'hexagone', name: 'Dôme géodésique', price: 550, desc: 'Une serre en triangles de verre aux nœuds dorés, avec des plantes tout autour' },
  geode: { forme: 'losange', name: 'Géode d\'améthyste', price: 590, desc: 'Des cristaux violets tout autour de la fenêtre, puis des anneaux d\'agate et la roche' },
  pastequeGeante: { forme: 'rond', name: 'Rondelle de pastèque', price: 480, desc: 'La fenêtre au milieu d\'une rondelle de pastèque : pulpe, pépins et écorce rayée' },
  fougeres: { forme: 'ogive', name: 'Sous les fougères', price: 520, desc: 'De grandes fougères qui se rejoignent en pointe, des lucioles et un chemin de pierres' },
  pianoGeant: { forme: 'fantaisie', name: 'Piano géant', price: 560, desc: 'Un piano grand ouvert : le clavier monte de chaque côté, les portées courent sur le mur' },
  boiteChocolats: { forme: 'hexagone', name: 'Boîte de chocolats', price: 540, desc: 'Un assortiment dans ses caissettes plissées, tout autour de la fenêtre ; à ne pas finir avant l\'examen' },
  tunnelGlycine: { forme: 'ogive', name: 'Tunnel de glycines', price: 580, desc: 'Des grappes mauves, roses et blanches qui pendent de l\'arche, et une allée semée de pétales' },
  grandVoilier: { forme: 'triangle', name: 'Grand voilier', price: 510, desc: 'Sur le pont, entre deux voiles rayées : des haubans, une étoile cousue et des lattes cirées' },
  chateauGonflable: { forme: 'fantaisie', name: 'Château gonflable', price: 530, desc: 'Des boudins colorés, deux tourelles et un sol qui rebondit (les chaussures restent dehors)' },
  tapisPersan: { forme: 'losange', name: 'Tapis persan', price: 560, desc: 'Un grand tapis tendu au mur : un médaillon en losange, des rosettes et des bordures d\'or' },
  flammes: { forme: 'ogive', name: 'Rideau de flammes', price: 550, desc: 'Des flammes douces, du jaune au violet, qui montent en pointe autour de la fenêtre' },
  grandeRoue: { forme: 'rond', name: 'Grande roue', price: 570, desc: 'Au centre d\'une grande roue : une jante illuminée et douze nacelles de toutes les couleurs' },
  coeurVolcan: { forme: 'triangle', name: 'Cœur du volcan', price: 560, desc: 'Dans la cheminée d\'un volcan endormi : des roches craquelées et des coulées de lave' },
  salleCoffres: { forme: 'hexagone', name: 'Salle des coffres', price: 580, desc: 'Une porte blindée à six côtés, des casiers numérotés (certains restés ouverts) et des lingots' },
  treillisJaponais: { forme: 'losange', name: 'Treillis japonais', price: 550, desc: 'Des lattes de bois en étoiles autour d\'un losange ; la lumière passe au travers la nuit' },
  tunnelNeon: { forme: 'triangle', name: 'Tunnel de néons', price: 540, desc: 'Des triangles de néon qui s\'emboîtent, façon années 80' },
  brasPieuvre: { forme: 'fantaisie', name: 'Bras de la pieuvre', price: 570, desc: 'Au fond de l\'eau : des tentacules enroulés autour de la fenêtre, avec leurs ventouses' },
  boussoleGeante: { forme: 'rond', name: 'Boussole géante', price: 560, desc: 'Au milieu d\'un cadran de laiton posé sur une vieille carte au trésor' },
  grandesOrgues: { forme: 'ogive', name: 'Grandes orgues', price: 590, desc: 'Des tuyaux d\'argent et d\'or serrés autour d\'un arc sculpté, sur un buffet en bois' },
  toitsChats: { forme: 'triangle', name: 'Toit aux chats', price: 530, desc: 'Sous un toit de tuiles roses : un chat assis d\'un côté, une cheminée qui fume de l\'autre' },
  teteRobot: { forme: 'fantaisie', name: 'Tête de robot', price: 560, desc: 'À l\'intérieur d\'un casque de robot : des oreilles lumineuses, des antennes et des jauges' },
  biblioBabel: { forme: 'hexagone', name: 'Bibliothèque de Babel', price: 580, desc: 'Une bibliothèque sans fin à six côtés : des rayons pleins jusqu\'au plafond et des lampes entre les livres' },
  cubeMagique: { forme: 'losange', name: 'Cube magique', price: 540, desc: 'Un casse-tête géant posé sur la pointe, ses carrés de couleur autour de la fenêtre' },
  cotesBaleine: { forme: 'ogive', name: 'Squelette de baleine', price: 570, desc: 'Dans les grandes côtes blanches d\'une baleine échouée, avec la mer au loin' },
  soucheArbre: { forme: 'rond', name: 'Cœur de l\'arbre', price: 550, desc: 'Les cernes d\'un arbre géant, son écorce, de la mousse et des champignons' },
  chaumiere: { forme: 'triangle', name: 'Chaumière', price: 520, desc: 'Sous un épais toit de paille, avec des fleurs tout le long du bord et deux lucarnes en cœur' },
  phasesLune: { forme: 'rond', name: 'Phases de la lune', price: 580, desc: 'Un grand cadran du ciel où la lune passe par toutes ses phases autour de la fenêtre' },
  paquetCadeau: { forme: 'losange', name: 'Paquet cadeau', price: 540, desc: 'À l\'intérieur d\'un grand cadeau : du papier rayé, un ruban doré et deux gros nœuds' },
  jeuPlateau: { forme: 'hexagone', name: 'Plateau de jeu', price: 560, desc: 'Au milieu des cases d\'un jeu de société : forêts, blés, montagnes, moutons, villages et mer' },
  chapiteau: { forme: 'triangle', name: 'Chapiteau', price: 540, desc: 'Sous la toile rayée d\'un cirque, avec des fanions, un feston doré et des ampoules' },
  derriereCascade: { forme: 'ogive', name: 'Derrière la cascade', price: 570, desc: 'Une grotte cachée : l\'eau tombe tout autour d\'une arche de roche et de mousse' },
  hublotLinge: { forme: 'rond', name: 'Machine à laver', price: 550, desc: 'Dans le tambour : de l\'eau savonneuse, des bulles et des chaussettes qui tournent' },
  pommeGeante: { forme: 'fantaisie', name: 'Pomme géante', price: 540, desc: 'Au cœur d\'une pomme rouge, avec ses pépins, un petit ver et les feuilles du pommier' },
  partPizza: { forme: 'triangle', name: 'Grande pizza', price: 520, desc: 'Au milieu d\'une pizza toute chaude : le fromage qui coule, des tomates, des olives et du basilic' },
  puzzle: { forme: 'fantaisie', name: 'Puzzle', price: 550, desc: 'Un grand puzzle presque fini, ses pièces de toutes les couleurs emboîtées autour du mur' },
  dentelle: { forme: 'losange', name: 'Napperon de dentelle', price: 560, desc: 'De la dentelle à fleurs, des arceaux et un ruban de satin autour de la fenêtre' },
  couronneNoel: { forme: 'rond', name: 'Couronne de sapin', price: 570, desc: 'Au milieu d\'une couronne de branches, avec des boules brillantes, un ruban rouge et des lumières' },
  ruelleNeon: { name: 'Ruelle néon', price: 600, desc: 'La ruelle de la vue Nuit néon : des enseignes qui clignotent, des lanternes, un étal qui fume et la pluie dans les flaques ; le jour, tout est pastel',
    html: spa('ruelleNeon', 'inset:0;filter:none') },
};
// forme du toit, pour le filtre de la Boutique ; une chambre sans `forme` a un mur plein
const FORMES = { carre: '⬜ Carré', triangle: '🔺 Triangle', rond: '🟣 Rond', losange: '🔷 Losange', ogive: '⛪ Ogive', hexagone: '🐝 Hexagone', fantaisie: '✨ Fantaisie' };
const formeOf = r => r.forme || 'carre';
const sameSpot = (a, b) => a !== b && !!(DECOR[a].rug && DECOR[b].rug || DECOR[a].spot && DECOR[a].spot === DECOR[b].spot); // deux objets qui iraient au même endroit
// Pixel art des chambres : chaque tuile est dessinée au chargement (t(x, y) = couleur d'un pixel) puis répétée en CSS.
// Un pixel vaut PX_EM, comme les dessins de la déco (k = 3), donc tout grandit avec la pièce.
const PX_EM = 3 / 16;
function pxURL(w, h, t) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const cx = cv.getContext('2d', { willReadFrequently: true }), im = cx.createImageData(w, h); // canvas en mémoire, pas sur la carte graphique : ~10 × plus rapide à créer et à lire
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = t(x, y); if (c) im.data.set(rgbaOf(c), (y * w + x) * 4); }
  cx.putImageData(im, 0, 0);
  return `url(${cv.toDataURL()})`;
}
const rgbaCache = {};
const rgbaOf = c => rgbaCache[c] ||= /^#[0-9a-f]{6}$/i.test(c) ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).concat(255)
  : (g => (g.fillStyle = c, g.fillRect(0, 0, 1, 1), [...g.getImageData(0, 0, 1, 1).data]))(document.createElement('canvas').getContext('2d', { willReadFrequently: true })); // rgba(…) et autres : lus par le navigateur
const pxTile = (w, h, t) => `${pxURL(w, h, t)} 0 0 / ${w * PX_EM}em ${h * PX_EM}em`;
const boards = (step, base, seam) => pxTile(28, step * 2, (x, y) => y % step === step - 1 || x === (y < step ? 0 : 13) ? seam : base); // lattes décalées
const HEART = ['.PP.PP.', 'P..P..P', 'P.....P', '.P...P.', '..P.P..', '...P...']; // tube néon
const CAFE_MENU = 'CAFE    THE    CHOCO    '; // l'ardoise du Café : 4 pixels par lettre (FONT3), 96 pixels
const ROOM_PX = { // n = nuit : couleurs de nuit explicites, jamais de filtre
  ruelleNeon: n => ({ wall: ruelleURL(n, 0, 144), floor: ruelleURL(n, 144, 51), plinthe: 'transparent' }), // tout le dessin est dans ruelle()
  douce: n => ({
    wall: pxTile(16, 16, (x, y) => x === 4 && y === 4 || x === 12 && y === 12 ? (n ? '#4B1A72' : '#F4B5E8') : n ? '#35206F' : '#FBE9FF'),
    floor: boards(6, n ? '#241050' : '#E7CFF5', n ? '#201246' : '#D9BDEE'), plinthe: n ? '#4B1A72' : '#FFF7FE',
  }),
  bois: n => ({
    wall: pxTile(20, 24, (x, y) => x % 10 === 0 ? (n ? '#201246' : '#E8943A') : x % 10 === 5 && y % 12 === 7 ? (n ? '#4B1A72' : '#E8943A') // nœuds du bois
      : (x / 10 | 0) ? (n ? '#35206F' : '#FFD99A') : (n ? '#2D1A62' : '#FFC46B')),
    floor: boards(5, n ? '#2D1A62' : '#FFC46B', n ? '#150B31' : '#E8943A'), plinthe: n ? '#201246' : '#E8943A',
  }),
  grenier: n => ({
    wall: pxTile(24, 24, (x, y) => {
      const plus = [[6, 6], [18, 17]].some(([a, b]) => Math.abs(x - a) + Math.abs(y - b) <= 1), dot = [[19, 4], [4, 18], [12, 12]].some(([a, b]) => x === a && y === b);
      return plus ? (n ? '#FFD99A' : '#FF8FE6') : dot ? (n ? '#BFF6FF' : '#F4B5E8') : n ? '#241050' : '#E7CFF5';
    }),
    floor: boards(6, n ? '#201246' : '#D9BDEE', n ? '#150B31' : '#C9A6E4'), plinthe: n ? '#FF4FD8' : '#F4B5E8', glow: n && 'rgba(255, 79, 216, .6)',
    // pentes du toit dans les coins du haut (cachées pendant une saison, qui change le mur)
    extra: sel => `${sel}.room-swatch { --k: .62; } ${pignonSel(sel)}::before, ${pignonSel(sel)}::after { content: ""; position: absolute; top: 0; left: 0; width: calc(${50 * PX_EM}em * var(--k, 1)); height: calc(${40 * PX_EM}em * var(--k, 1));
      background: ${pxURL(50, 40, (x, y) => { const d = (2000 - 40 * (x + .5) - 50 * (y + .5)) / 64; return d < 0 ? '' : d < 2 ? '#2D1A62' : (x * .8 + y) % 9 < 2 ? (n ? '#201246' : '#C9A6E4') : (n ? '#150B31' : '#D9BDEE'); })} 0 0 / 100% 100%; }
      ${pignonSel(sel)}::after { left: auto; right: 0; transform: scaleX(-1); }`,
  }),
  neon: n => ({
    wall: pxTile(8, 8, (x, y) => !x || !y ? (n ? '#2D1A62' : '#D9BDEE') : n ? '#201246' : '#E7CFF5'),
    floor: boards(6, n ? '#150B31' : '#D9BDEE', n ? '#201246' : '#C9A6E4'), plinthe: n ? '#4FE3FF' : '#FFF7FE', glow: n && 'rgba(79, 227, 255, .55)',
    extra: sel => `${sel}[data-saison=""] .wall::before { content: ""; position: absolute; right: calc(var(--winL) + 1em); top: 11%; width: ${7 * 4 / 16}em; height: ${6 * 4 / 16}em;
      background: ${pxURL(7, 6, (x, y) => HEART[y][x] === 'P' ? (n ? '#FF4FD8' : '#FF8FE6') : '')} 0 0 / 100% 100%; ${n ? 'filter: drop-shadow(0 0 .25em #FF4FD8) drop-shadow(0 0 .6em #FF4FD8);' : ''} }
      ${sel} .window { box-shadow: 0 0 0 6px ${n ? '#FF4FD8, 0 0 20px #FF4FD8' : '#FF8FE6'}; }`, /* 6 px : le néon dépasse du contour de 3 px */
  }),
  bibliotheque: n => { // étagères pleines : 4 rayons de 12 px et 2 travées par tuile, dos de livres tirés par hash2 ; peu de contraste, la déco du mur reste lisible
    const back = n ? '#150B31' : '#E7CFF5', wood = n ? '#35206F' : '#FFC46B', cell = {};
    const books = n ? ['#241050', '#2D1A62', '#35206F', '#4B1A72', '#35206F', '#7A2380'] : ['#FBE9FF', '#F4B5E8', '#D9BDEE', '#D9F7FF', '#BFF6FF', '#FFD99A', '#FFB8EE'];
    for (let r = 0; r < 4; r++) for (let b = 0; b < 2; b++) for (let x = b * 48 + 2, i = 0, end = b * 48 + 47; x < end; i++) {
      const h = hash2(r * 2 + b, i), w = 2 + h % 3;
      if (h % 13 === 0) { x += 1 + (h >>> 4) % 2; continue; } // un petit vide entre deux livres
      const top = 2 + (h >>> 6) % 4, c = books[(h >>> 9) % books.length], band = (h >>> 12) % 3 === 0 && (n ? ((h >>> 14) % 6 ? '#7A2380' : '#FFC46B') : mixHex(c, '#2D1A62', .22)); // la nuit, titres violets et quelques dorures
      for (let xx = x; xx < Math.min(x + w, end); xx++) for (let y = top; y < 10; y++)
        cell[xx + ',' + (r * 12 + y)] = band && (y === top + 1 || !n && y === 8) ? band : xx === x + w - 1 ? mixHex(c, '#2D1A62', n ? .3 : .12) : c;
      x += w;
    }
    return {
      wall: pxTile(96, 48, (x, y) => y % 12 === 10 ? (n ? '#4B1A72' : '#FFD99A') : y % 12 === 11 || x % 48 < 2 ? wood : cell[x + ',' + y] || back),
      floor: boards(6, n ? '#2D1A62' : '#FFD99A', n ? '#150B31' : '#FFC46B'), plinthe: n ? '#4B1A72' : '#E8943A',
    };
  },
  observatoire: n => ({ // carte du ciel : étoiles reliées en constellations
    wall: pxTile(48, 40, (x, y) => {
      const st = [[6, 6], [14, 11], [10, 19], [22, 16], [32, 8], [40, 14], [36, 26], [44, 32], [28, 33]];
      if (st.some(([a, b]) => a === x && b === y)) return (x + y) % 2 ? '#FFD99A' : '#BFF6FF';
      const near = ([ax, ay], [bx, by]) => { const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))); return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)) < .5; };
      if ([[0, 1], [1, 2], [1, 3], [4, 5], [5, 6], [6, 7], [6, 8]].some(([a, b]) => near(st[a], st[b]))) return n ? '#35206F' : '#7A2380';
      return n ? '#110927' : '#4B1A72';
    }),
    floor: pxTile(12, 12, (x, y) => !x || !y ? (n ? '#35206F' : '#4B1A72') : (n ? '#201246' : '#2D1A62')), plinthe: n ? '#4FE3FF' : '#8FF0FF', glow: n && 'rgba(79, 227, 255, .55)',
  }),
  cafe: n => ({ // briques, ardoise du menu et comptoir en bas du mur, carrelage en damier, tasse en néon au mur
    wall: `${pxURL(96, 7, (x, y) => { // l'ardoise, en pixels plus fins (k = 2) : un cadre en bois, puis le menu à la craie (néon la nuit)
      if (!y) return n ? '#4B1A72' : '#E8943A';
      const bits = FONT3[CAFE_MENU[x >> 2]]?.[y - 1];
      return bits & 4 >> (x & 3) ? (n ? ['#FF8FE6', '#8FF0FF', '#FFD99A'][(CAFE_MENU.slice(0, x >> 2).split(/ +/).length - 1) % 3] : '#E7CFF5') : n ? '#110927' : '#2D1A62';
    })} 0 calc(100% - ${6 * PX_EM}em) / 12em .875em repeat-x, ${pxURL(16, 6, (x, y) => // le comptoir : dessus en zinc (liseré néon la nuit), panneaux de bois
      !y ? (n ? '#FF4FD8' : '#FBE9FF') : y === 1 ? (n ? '#150B31' : '#C9A6E4') : !x ? (n ? '#150B31' : '#E8943A') : (x === 2 || x === 14) && y > 1 || y === 2 && x > 2 && x < 14 ? (n ? '#35206F' : '#FFD99A') : (n ? '#2D1A62' : '#FFC46B'))} 0 100% / ${16 * PX_EM}em ${6 * PX_EM}em repeat-x, ` + pxTile(16, 10, (x, y) => {
      const off = (y / 5 | 0) % 2 ? 4 : 0;
      if (y % 5 === 4 || (x + off) % 8 === 7) return n ? '#2D1A62' : '#FBE9FF';
      return (((x + off) / 8 | 0) * 3 + (y / 5 | 0)) % 5 === 0 ? (n ? '#35206F' : '#FF8FE6') : (n ? '#4B1A72' : '#F4B5E8');
    }),
    floor: pxTile(12, 12, (x, y) => ((x / 6 | 0) + (y / 6 | 0)) % 2 ? (n ? '#201246' : '#FBE9FF') : (n ? '#35206F' : '#D9BDEE')), plinthe: n ? '#2D1A62' : '#FFF7FE',
    extra: sel => `${sel}[data-saison=""] .wall::before { content: ""; position: absolute; right: calc(var(--winL) + 1em); top: 11%; width: ${9 * 4 / 16}em; height: ${9 * 4 / 16}em;
      background: ${pxURL(9, 9, (x, y) => { const ch = SPR.neonTasse[y][x]; return ch === '.' ? '' : ch === 'C' ? (n ? '#4FE3FF' : '#4FE3FF') : (n ? '#FF4FD8' : '#FF8FE6'); })} 0 0 / 100% 100%; ${n ? 'filter: drop-shadow(0 0 .25em #FF4FD8) drop-shadow(0 0 .6em #4FE3FF);' : ''} }`,
  }),
  sousmarin: n => ({ // panneaux de métal rivetés, fenêtre cerclée de laiton
    wall: pxTile(20, 23, (x, y) => !x || !y ? (n ? '#35206F' : '#8FF0FF') : (x === 3 || x === 17) && (y === 3 || y === 20) ? '#4FE3FF' : (n ? '#201246' : '#D9F7FF')),
    floor: pxTile(26, 10, (x, y) => !x || !y ? (n ? '#201246' : '#8FF0FF') : (n ? '#150B31' : '#BFF6FF')), plinthe: '#4FE3FF', glow: n && 'rgba(79, 227, 255, .55)',
    extra: sel => `${sel} .window { --frame: #FFC46B; }`,
  }),
  station: n => ({ // panneaux blancs et deux bandes de lumière cyan
    wall: [10, 88].map(t => `linear-gradient(${n ? '#4FE3FF' : '#8FF0FF'} 0 0) 0 ${t}% / 100% ${2 * PX_EM}em no-repeat`).join(', ') + ', '
      + pxTile(16, 18, (x, y) => !x || !y ? (n ? '#201246' : '#D9BDEE') : (n ? '#2D1A62' : '#E7CFF5')),
    floor: pxTile(4, 4, (x, y) => (x + y) % 4 ? (n ? '#150B31' : '#C9A6E4') : (n ? '#35206F' : '#D9BDEE')), plinthe: n ? '#4FE3FF' : '#FFF7FE', glow: n && 'rgba(79, 227, 255, .55)',
  }),
  arcade: n => ({ // rayures néon et moquette à confettis
    wall: pxTile(32, 32, (x, y) => { const d = (x + y) % 32; return d < 3 ? (n ? '#FF4FD8' : '#FF8FE6') : d >= 16 && d < 19 ? (n ? '#4FE3FF' : '#8FF0FF') : (n ? '#150B31' : '#FBE9FF'); }),
    floor: pxTile(23, 23, (x, y) => { const h = (x * 7 + y * 13) % 23; return h === 0 ? '#FF4FD8' : h === 7 ? '#4FE3FF' : h === 14 ? '#FFD99A' : (n ? '#201246' : '#35206F'); }),
    plinthe: n ? '#FF4FD8' : '#FF8FE6', glow: n && 'rgba(255, 79, 216, .6)',
  }),
  cabane: n => ({ // rondins empilés
    wall: pxTile(8, 6, (x, y) => !y ? (n ? '#201246' : '#E8943A') : y === 1 ? (n ? '#4B1A72' : '#FFD99A') : (n ? '#35206F' : '#FFC46B')),
    floor: boards(5, n ? '#2D1A62' : '#E8943A', n ? '#150B31' : '#FFC46B'), plinthe: n ? '#201246' : '#E8943A',
  }),
  confiserie: n => ({ // rayures sucre d'orge, sol en biscuits, sucette en néon à gauche de la fenêtre
    wall: pxTile(12, 4, x => x < 4 ? (n ? '#4B1A72' : '#FFB8EE') : x === 4 || x === 11 ? (n ? '#7A2380' : '#FF8FE6') : (n ? '#35206F' : '#FBE9FF')),
    floor: pxTile(12, 12, (x, y) => !x || !y ? (n ? '#201246' : '#FFC46B') : [[4, 4], [8, 8], [8, 3], [3, 9]].some(([a, b]) => a === x && b === y) ? (n ? '#FFC46B' : '#E8943A') : (n ? '#35206F' : '#FFD99A')),
    plinthe: n ? '#FF4FD8' : '#FF8FE6', glow: n && 'rgba(255, 79, 216, .6)',
    extra: sel => `${sel}[data-saison=""] .wall::before { content: ""; position: absolute; left: calc(var(--winL) - 2.4em); top: 30%; width: ${8 * 3 / 16}em; height: ${12 * 3 / 16}em;
      background: ${pxURL(8, 12, (x, y) => { const ch = SPR.neonSucette[y][x]; return ch === '.' ? '' : ch === 'C' ? '#4FE3FF' : (n ? '#FF4FD8' : '#FF8FE6'); })} 0 0 / 100% 100%; ${n ? 'filter: drop-shadow(0 0 .25em #FF4FD8) drop-shadow(0 0 .6em #FF4FD8);' : ''} }`,
  }),
  disquaire: n => { // pochettes de vinyles de face sur des rayons (6 par tuile, rangée du dessous décalée) ; une sur deux montre son disque
    const cols = n ? ['#4B1A72', '#7A2380', '#35206F', '#2D1A62'] : ['#F4B5E8', '#D9F7FF', '#FFD99A', '#E7CFF5'];
    return {
      wall: pxTile(78, 26, (x, y) => {
        const r = y / 13 | 0, yy = y % 13, xx = (x + r * 6) % 78, i = xx / 13 | 0, sx = xx % 13, d = (sx - 6) ** 2 + (yy - 6) ** 2, disc = (i + r) % 2;
        if (yy === 12) return n ? '#4B1A72' : '#C9A6E4'; // le rayon
        if (!yy || !sx || sx === 12) return n ? '#150B31' : '#FBE9FF';
        if (disc && d <= 2) return n ? '#7A2380' : ['#FF8FE6', '#8FF0FF', '#FFC46B'][(i + r * 2) % 3];
        if (disc && d <= 16) return n ? '#201246' : '#D9BDEE'; // peu de contraste : la déco du mur reste lisible
        return cols[hash2(i, r) % cols.length];
      }),
      floor: pxTile(8, 8, (x, y) => ((x >> 2) + (y >> 2)) % 2 ? (n ? '#35206F' : '#E7CFF5') : (n ? '#201246' : '#FBE9FF')),
      plinthe: n ? '#FF4FD8' : '#FF8FE6', glow: n && 'rgba(255, 79, 216, .55)',
    };
  },
  jungle: n => ({ // deux grandes feuilles en diagonale par tuile (distances prises modulo la tuile, sans couture), nervure néon la nuit
    wall: pxTile(24, 24, (x, y) => {
      for (const [cx, cy, s] of [[6, 6, 1], [18, 18, -1]]) {
        const dx = (x - cx + 36) % 24 - 12, dy = (y - cy + 36) % 24 - 12, u = (dx + s * dy) / 1.41, v = (dx - s * dy) / 1.41;
        const w = 3.6 * (1 - (u / 8) ** 2); // feuille en amande, pointue aux deux bouts
        if (Math.abs(v) > w) continue;
        if (Math.abs(v) < .75 && Math.abs(u) < 7.5) return n ? '#4FE3B0' : '#22A783'; // nervure centrale, néon la nuit
        if (Math.abs(v) > 1 && Math.round(u * s + Math.abs(v)) % 3 === 0) return n ? '#4B1A72' : '#4FE3B0';
        return n ? '#2D1A62' : Math.abs(v) > w - 1 ? '#4FE3B0' : '#B8F5E0';
      }
      return n ? '#150B31' : '#FBE9FF';
    }),
    floor: boards(6, n ? '#241050' : '#FFD99A', n ? '#150B31' : '#E8943A'), plinthe: n ? '#4FE3B0' : '#22A783', glow: n && 'rgba(79, 227, 176, .5)',
  }),
  ruche: n => { // alvéoles hexagonales (cellules de Voronoï d'un réseau décalé, sans couture), certaines pleines de miel
    const C = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) C.push([i * 16 + (j % 2) * 8, j * 14]); // 14 ≈ 16 × √3 / 2 : de vrais hexagones
    return {
      wall: pxTile(48, 56, (x, y) => {
        const d = C.map(([cx, cy], k) => [Math.hypot((x - cx + 72) % 48 - 24, (y - cy + 84) % 56 - 28), k]).sort((a, b) => a[0] - b[0]);
        if (d[1][0] - d[0][0] < 1.3) return n ? '#150B31' : '#FFF7FE'; // cire
        const k = d[0][1], [cx, cy] = C[k], gl = (x - cx + 72) % 48 - 24 === -2 && (y - cy + 84) % 56 - 28 === -2; // reflet du miel
        return hash2(k, 4) % 3 ? (n ? '#2D1A62' : '#FFD99A') : gl ? (n ? '#FFD99A' : '#FFF7FE') : n ? '#4B1A72' : '#FFC46B';
      }),
      floor: boards(6, n ? '#2D1A62' : '#FFC46B', n ? '#150B31' : '#E8943A'), plinthe: n ? '#FFC46B' : '#E8943A', glow: n && 'rgba(255, 196, 107, .5)',
    };
  },
  piscine: n => ({ // mosaïque de petits carreaux avec une vague, carrelage au sol
    wall: pxTile(32, 32, (x, y) => x % 4 === 0 || y % 4 === 0 ? (n ? '#201246' : '#8FF0FF')
      : (y >> 2) === 3 + Math.round(Math.sin((x >> 2) * .8)) ? '#4FE3FF' : n ? '#241050' : '#D9F7FF'),
    floor: pxTile(8, 8, (x, y) => !x || !y ? (n ? '#35206F' : '#8FF0FF') : n ? '#201246' : '#FFF7FE'),
    plinthe: '#4FE3FF', glow: n && 'rgba(79, 227, 255, .55)',
  }),
  origami: n => { // papier plié : chaque carreau est une petite pyramide à quatre faces, éclairée d'en haut à gauche
    const c = n ? ['#4B1A72', '#35206F', '#2D1A62', '#241050'] : ['#FBE9FF', '#F4B5E8', '#E7CFF5', '#D9BDEE'];
    return {
      wall: pxTile(16, 16, (x, y) => { const dx = x - 7.5, dy = y - 7.5; return c[Math.abs(dy) > Math.abs(dx) ? (dy < 0 ? 0 : 3) : dx < 0 ? 1 : 2]; }),
      floor: boards(6, n ? '#241050' : '#F4B5E8', n ? '#150B31' : '#D9BDEE'), plinthe: n ? '#FF4FD8' : '#FF8FE6', glow: n && 'rgba(255, 79, 216, .5)',
    };
  },
  vitrail: n => { // losanges de verre sertis de plomb, un reflet par losange
    const c = n ? ['#4B1A72', '#35206F', '#2D1A62', '#241050'] : ['#FBE9FF', '#D9F7FF', '#FFF7FE', '#E7CFF5']; // peu de contraste : la déco reste lisible
    return {
      wall: pxTile(32, 32, (x, y) => { // tuile de 32 : la parité des losanges reste la même d'une tuile à l'autre
        if ((x + y) % 16 === 0 || (x - y + 32) % 16 === 0) return n ? '#201246' : '#D9BDEE';
        if ((x + y) % 16 === 3 && (x - y + 32) % 16 === 8) return n ? '#FF4FD8' : '#FFF7FE';
        return c[((x + y) >> 4) % 2 * 2 + ((x - y + 32) >> 4) % 2];
      }),
      floor: pxTile(16, 16, (x, y) => (x >> 3) === (y >> 3) ? (n ? '#241050' : '#E7CFF5') : n ? '#201246' : '#D9BDEE'),
      plinthe: n ? '#FF4FD8' : '#8E5BB5', glow: n && 'rgba(255, 79, 216, .5)',
    };
  },
  tricot: n => { // un gros pull : mailles en V, une rayure de couleur toutes les deux rangées
    const clair = n ? ['#4B1A72', '#35206F', '#2D1A62'] : ['#FBE9FF', '#E7CFF5', '#D9F7FF'], fonce = clair.map(c => mixHex(c, n ? '#110927' : '#8E5BB5', n ? .35 : .22)); // rayures douces
    const V = ['aa..aa', '.aaaa.', '..aa..', '......'];
    return {
      wall: pxTile(12, 24, (x, y) => (V[y % 4][x % 6] === 'a' ? clair : fonce)[y >> 3]),
      floor: boards(6, n ? '#2D1A62' : '#FFD99A', n ? '#150B31' : '#FFC46B'), plinthe: '#FF8FE6', glow: n && 'rgba(255, 143, 230, .45)',
    };
  },
  ecailles: n => ({ // écailles en quinconce
    wall: pxTile(16, 16, (x, y) => { // rayon 8 : rangées tous les 8 pixels, décalées d'une demi-écaille
      let hit = null;
      for (const cy of [-8, 0, 8, 16, 24]) { const dx = ((x - (cy & 8)) % 16 + 24) % 16 - 8, d = Math.hypot(dx + .5, y - cy + .5); if (d <= 9.2) hit = [cy, d, dx]; } // la rangée du dessous recouvre celle du dessus
      if (!hit) return n ? '#241050' : '#FBE9FF';
      const [cy, d, dx] = hit, r = (cy & 8) >> 3;
      if (d > 7.8) return n ? ['#7A2380', '#35206F'][r] : ['#F4B5E8', '#8FF0FF'][r]; // le bord
      if (dx === -3 && y - cy === -3) return n ? ['#FF4FD8', '#4FE3FF'][r] : '#FFF7FE'; // un reflet irisé
      return n ? ['#2D1A62', '#241050'][r] : ['#FBE9FF', '#D9F7FF'][r];
    }),
    floor: pxTile(24, 8, (x, y) => y === 3 + Math.round(Math.sin(x * Math.PI / 12) * 1.5) ? (n ? '#35206F' : '#FFC46B') : n ? '#241050' : '#FFD99A'), // sable ridé
    plinthe: '#4FE3FF', glow: n && 'rgba(79, 227, 255, .5)',
  }),
  briques: n => { // briques en quinconce, trois teintes douces
    const c = n ? ['#35206F', '#2D1A62', '#4B1A72'] : ['#F4B5E8', '#E7CFF5', '#FBE9FF'];
    return {
      wall: pxTile(32, 16, (x, y) => { const r = y >> 2, o = r % 2 * 4; return y % 4 === 3 || (x + o) % 8 === 7 ? (n ? '#150B31' : '#FFF7FE') : c[hash2(((x + o) >> 3) % 4, r) % 3]; }),
      floor: boards(6, n ? '#241050' : '#D9BDEE', n ? '#150B31' : '#8E5BB5'), plinthe: '#4FE3FF', glow: n && 'rgba(79, 227, 255, .55)',
    };
  },
  constellations: n => { // constellations reliées par un trait sur un ciel uni
    const C = [[[4, 6], [10, 4], [16, 8], [22, 6]], [[30, 14], [36, 18], [42, 15], [40, 24], [33, 23], [36, 18]], [[8, 30], [14, 36], [20, 32], [26, 40], [18, 44]], [[34, 34], [40, 30], [44, 38]]];
    const seg = (x, y, [ax, ay], [bx, by]) => { const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))); return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)); };
    return {
      wall: pxTile(48, 48, (x, y) => {
        for (const s of C) for (const [sx, sy] of s) { const d = Math.abs(x - sx) + Math.abs(y - sy); if (!d) return n ? '#4FE3FF' : '#FFC46B'; if (d === 1) return n ? '#4B1A72' : '#FFD99A'; }
        if (C.some(s => s.some((a, i) => i && seg(x, y, s[i - 1], a) < .6))) return n ? '#35206F' : '#C9A6E4';
        if (hash2(x, y) % 61 === 0) return n ? '#7A5AA8' : '#FFF7FE';
        return n ? '#201246' : '#D9F7FF';
      }),
      floor: boards(6, n ? '#241050' : '#E7CFF5', n ? '#150B31' : '#D9BDEE'), plinthe: n ? '#4FE3FF' : '#8FF0FF', glow: n && 'rgba(79, 227, 255, .5)',
    };
  },
  bambou: n => ({ // deux tiges par tuile, des nœuds et quelques feuilles ; tatamis au sol
    wall: pxTile(24, 32, (x, y) => {
      for (const [sx, o] of [[4, 0], [16, 9]]) {
        const ny = (y + o) % 16;
        if (Math.abs(x - sx) <= 1) return ny === 0 ? (n ? '#4FE3B0' : '#22A783') : x < sx ? (n ? '#35206F' : '#B8F5E0') : n ? '#2D1A62' : '#4FE3B0';
        const u = x - sx - 2, v = ny - 16 + Math.round(u * .6); // une feuille qui part du nœud vers le haut à droite
        if (u >= 0 && u < 6 && (v === 0 || v === 1 && u > 0 && u < 4) && (y + o) % 32 >= 16) return n ? '#2D1A62' : '#4FE3B0';
      }
      return n ? '#150B31' : '#FBE9FF';
    }),
    floor: pxTile(16, 8, (x, y) => y === 7 ? (n ? '#150B31' : '#22A783') : (x + y * 3) % 4 === 0 ? (n ? '#241050' : '#FFC46B') : n ? '#2D1A62' : '#FFD99A'),
    plinthe: n ? '#4FE3B0' : '#22A783', glow: n && 'rgba(79, 227, 176, .5)',
  }),
  zellige: n => { // étoiles à huit branches (un carré et un losange superposés), deux couleurs en damier
    const st = n ? ['#241050', '#2D1A62'] : ['#D9F7FF', '#FBE9FF'], ed = n ? ['#35206F', '#7A2380'] : ['#BFF6FF', '#F4B5E8']; // doux : la déco du mur reste lisible
    return {
      wall: pxTile(32, 32, (x, y) => {
        const ax = Math.abs(x % 16 - 7.5), ay = Math.abs(y % 16 - 7.5), k = ((x >> 4) + (y >> 4)) % 2;
        if (ax < 1 && ay < 1) return n ? '#FFC46B' : '#FFD99A';
        if (Math.max(ax, ay) <= 4 || ax + ay <= 5.6) return st[k];
        if (Math.max(ax, ay) <= 5 || ax + ay <= 7) return ed[k];
        return n ? '#201246' : '#FFF7FE';
      }),
      floor: pxTile(8, 8, (x, y) => !x || !y ? (n ? '#150B31' : '#FFC46B') : n ? '#2D1A62' : '#FFD99A'), plinthe: '#FFC46B', glow: n && 'rgba(255, 196, 107, .5)',
    };
  },
  tartan: n => { // bandes croisées en sergé : un pixel sur deux prend la couleur de la bande horizontale, l'autre celle de la verticale
    const c = n ? ['#4B1A72', '#7A2380', '#2D1A62', '#FF4FD8'] : ['#F4B5E8', '#FFF7FE', '#E7CFF5', '#FF8FE6'];
    const b = t => t < 8 ? 0 : t < 10 ? 1 : t < 16 ? 2 : t < 18 ? 3 : 2; // largeurs 8, 2, 6, 2, 6
    return {
      wall: pxTile(24, 24, (x, y) => c[(x + y) % 4 < 2 ? b(y) : b(x)]),
      floor: boards(6, n ? '#241050' : '#E7CFF5', n ? '#150B31' : '#D9BDEE'), plinthe: '#FF8FE6', glow: n && 'rgba(255, 143, 230, .45)',
    };
  },
  terrazzo: n => { // éclats de couleur sur un fond uni (distances prises modulo la tuile, sans couture)
    const cols = n ? ['#7A2380', '#35206F', '#4B1A72', '#FF4FD8', '#4FE3FF'] : ['#FF8FE6', '#8FF0FF', '#FFC46B', '#D9BDEE', '#4FE3B0'];
    const chip = (x, y, N, T) => { for (let i = 0; i < N; i++) { const dx = (x - hash2(i, 1) % T + T * 1.5) % T - T / 2, dy = (y - hash2(i, 2) % T + T * 1.5) % T - T / 2; if (Math.abs(dx) + Math.abs(dy) <= 1 + hash2(i, 3) % 2 && dx <= 1) return cols[hash2(i, 4) % cols.length]; } };
    return {
      wall: pxTile(32, 32, (x, y) => chip(x, y, 14, 32) || (n ? '#241050' : '#FBE9FF')),
      floor: pxTile(16, 16, (x, y) => !x || !y ? (n ? '#150B31' : '#D9BDEE') : chip(x, y, 3, 16) || (n ? '#201246' : '#E7CFF5')),
      plinthe: n ? '#FF4FD8' : '#D9BDEE', glow: n && 'rgba(255, 79, 216, .45)',
    };
  },
  chevrons: n => { // rayures en zigzag (y + une dent de scie en x) ; parquet en point de Hongrie
    const c = n ? ['#241050', '#2D1A62', '#201246', '#35206F'] : ['#FBE9FF', '#D9F7FF', '#FFF7FE', '#E7CFF5']; // doux : la déco du mur reste lisible
    return {
      wall: pxTile(16, 16, (x, y) => c[((y + Math.abs(x - 8)) >> 2) % 4]),
      floor: pxTile(16, 16, (x, y) => { const v = ((x >> 2) + (y >> 2)) % 2; return (v ? x % 4 === 3 : y % 4 === 3) ? (n ? '#150B31' : '#E8943A') : n ? '#2D1A62' : '#FFD99A'; }),
      plinthe: n ? '#4FE3FF' : '#8FF0FF', glow: n && 'rgba(79, 227, 255, .5)',
    };
  },
  capitonne: n => ({ // velours capitonné : losanges bombés (plus clairs en haut), un bouton à chaque coin
    wall: pxTile(12, 12, (x, y) => {
      const u = (x + y) % 12, v = (x - y + 12) % 12;
      if (!u && !v) return n ? '#FF4FD8' : '#FFC46B';
      if (!u || !v) return n ? '#150B31' : '#C9A6E4';
      return u < 6 && v > 6 || u < 4 ? (n ? '#4B1A72' : '#FBE9FF') : n ? '#35206F' : '#E7CFF5';
    }),
    floor: boards(6, n ? '#241050' : '#D9BDEE', n ? '#150B31' : '#C9A6E4'), plinthe: n ? '#FF4FD8' : '#FFC46B', glow: n && 'rgba(255, 79, 216, .5)',
  }),
  gazette: n => ({ // trois colonnes par tuile : un titre, une photo, des lignes de texte de longueurs variées
    wall: pxTile(48, 32, (x, y) => {
      const c = x >> 4, xx = x % 16, bg = n ? '#241050' : '#FFF7FE';
      if (xx === 15) return bg;
      if (c === 0 && y < 4) return y % 2 === 0 && xx < 13 ? (n ? '#4B1A72' : '#C9A6E4') : bg; // le titre
      if (c === 1 && y >= 2 && y < 11 && xx >= 1 && xx < 14) return n ? '#2D1A62' : '#BFF6FF'; // la photo
      if (c === 2 && y >= 18 && y < 26 && xx >= 1 && xx < 14) return n ? '#2D1A62' : '#FBE9FF';
      return y % 3 === 0 && xx < 15 - hash2(c, y) % 5 ? (n ? '#35206F' : '#D9BDEE') : bg;
    }),
    floor: boards(6, n ? '#2D1A62' : '#E7CFF5', n ? '#150B31' : '#C9A6E4'), plinthe: n ? '#4FE3FF' : '#C9A6E4', glow: n && 'rgba(79, 227, 255, .45)',
  }),
  // Chambres liege, circuit et jouy : la pièce fait toujours ~136 pixels de tuile de large (900 / (35,2 × 3/16)), donc une tuile de 68 met son x = 0 au centre :
  // rien de marqué en haut entre x 57 et 11 (modulo 68), là où s'affiche le minuteur, ni en haut à gauche sous le badge « Je suis là »
  liege: n => { // liège granuleux ; fiches et post-it punaisés en haut et un de chaque côté de la fenêtre (72 px de haut : une seule rangée dans la pièce)
    const notes = [[13, 10, 11, 9], [28, 3, 10, 10], [42, 6, 13, 10], [6, 34, 9, 8], [56, 42, 8, 8]], pap = n ? ['#4B1A72', '#2D1A62', '#7A2380'] : ['#FBE9FF', '#D9F7FF', '#F4B5E8'], pin = ['#FF4FD8', '#4FE3FF', '#4FE3B0']; // [x, y, largeur, hauteur]
    return {
      wall: pxTile(68, 72, (x, y) => {
        for (const [k, [a, b, w, h]] of notes.entries()) {
          const u = x - a, v = y - b, c = (w >> 1) - 1, i = k % 3;
          if ((u === c || u === c + 1) && (v === 0 || v === 1)) return u === c && !v ? mixHex(pin[i], '#FFF7FE', .5) : pin[i]; // la punaise, un reflet en haut à gauche
          if (u === c + 2 && v === 2) return mixHex(pap[i], '#2D1A62', n ? .4 : .15); // son ombre
          if (u >= 0 && v >= 0 && u < w && v < h) return v > 2 && v % 2 && u > 1 && u < w - 2 - hash2(i, v) % 4 ? mixHex(pap[i], n ? '#FF8FE6' : '#7A2380', n ? .3 : .2) : pap[i]; // lignes d'écriture
          if (u >= 1 && v >= 1 && u <= w && v <= h) return n ? '#201246' : '#FFC46B'; // ombre portée sur le liège
        }
        const g = hash2(x, y) % 32;
        return !g ? (n ? '#4B1A72' : '#E8943A') : g < 7 ? (n ? '#2D1A62' : '#FFC46B') : n ? '#35206F' : '#FFD99A';
      }),
      floor: boards(6, n ? '#241050' : '#E7CFF5', n ? '#150B31' : '#D9BDEE'), plinthe: n ? '#FF4FD8' : '#E8943A', glow: n && 'rgba(255, 79, 216, .45)',
    };
  },
  circuit: n => { // une puce en haut de la tuile, pistes droites et à 45° jusqu'à des pastilles ; tout est pris modulo la tuile, donc sans couture
    const W = 68, H = 72, cell = {}, set = (x, y, c) => { cell[(x + W) % W + ',' + (y + H) % H] = c; };
    const tr = n ? ['#4FE3FF', '#FF4FD8'] : ['#8FF0FF', '#F4B5E8'], gold = n ? '#FFC46B' : '#FFD99A', hole = n ? '#150B31' : '#FFF7FE';
    const paths = [ // [couleur, points…] : chaque piste finit sur une pastille
      [0, [29, 11], [29, 15], [24, 20], [24, 30]], [1, [33, 11], [33, 18], [39, 24], [52, 24]], [0, [37, 11], [37, 13], [41, 17], [50, 17]],
      [1, [31, 4], [31, -4]], [0, [35, 4], [35, 1], [38, -2], [46, -2]],
      [1, [6, 42], [6, 36], [12, 30], [18, 30]], [0, [24, 34], [24, 38], [20, 42], [14, 42]], [0, [6, 46], [6, 54], [10, 58], [22, 58]], // à gauche de la fenêtre
      [1, [54, 26], [54, 34], [60, 40], [66, 40]], [0, [42, 32], [42, 46], [48, 52], [60, 52]], [1, [38, 40], [38, 56], [44, 62], [56, 62]], // à droite
    ];
    for (const [k, ...p] of paths) for (let i = 1; i < p.length; i++) {
      let [x, y] = p[i - 1]; const [bx, by] = p[i];
      for (;; x += Math.sign(bx - x), y += Math.sign(by - y)) { set(x, y, tr[k]); if (x === bx && y === by) break; }
    }
    for (const [x, y] of [[24, 32], [54, 24], [52, 17], [31, -6], [48, -2], [6, 44], [20, 30], [12, 42], [24, 58], [68, 40], [42, 30], [62, 52], [38, 38], [58, 62]]) // pastilles : un anneau doré percé
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(x + i, y + j, i || j ? gold : hole);
    for (let y = 4; y <= 11; y++) for (let x = 28; x <= 38; x++) // la puce, pattes en haut et en bas
      if (y > 4 && y < 11) set(x, y, x === 29 && y === 6 ? (n ? '#7A2380' : '#FBE9FF') : y === 5 ? (n ? '#35206F' : '#E7CFF5') : n ? '#2D1A62' : '#D9BDEE');
      else if (x % 2) set(x, y, n ? '#7A2380' : '#C9A6E4');
    return {
      wall: pxTile(W, H, (x, y) => cell[x + ',' + y] || (n ? '#150B31' : '#D9F7FF')),
      floor: pxTile(16, 16, (x, y) => !x || !y ? (n ? '#150B31' : '#D9BDEE') : (x === 4 || x === 11) && (y === 4 || y === 11) ? (n ? '#35206F' : '#C9A6E4') : n ? '#241050' : '#E7CFF5'), // dalles de faux plancher
      plinthe: n ? '#4FE3FF' : '#8FF0FF', glow: n && 'rgba(79, 227, 255, .5)',
    };
  },
  jouy: n => { // toile de Jouy : de petites scènes (maison, arbre, moutons, oiseaux) en haut et de chaque côté de la fenêtre, trait et demi-teinte d'une seule couleur
    const TREE = ['...aaa...', '.aabbbaa.', 'abbbabbba', 'abbabbbba', 'abbbbbaba', '.abbabba.', '..aabaa..', '....a....', '....a....', '...aaa...'];
    const HOUSE = ['.....a..a..', '....aba.a..', '...abbbaa..', '..abbbbba..', '.abbbbbbba.', 'aaaaaaaaaaa', '.a.......a.', '.a.bb.aa.a.', '.a.bb.ab.a.', '.a....ab.a.', 'aaaaaaaaaaa'];
    const SHEEP = ['..bbbbb.', 'aabbbbbb', 'aabbbbbb', '..bbbbb.', '..a...a.'], BIRD = ['aa.aa', '..a..'], GRASS = ['a.a', '.a.'];
    const W = 68, H = 72, cell = {}, stamp = (s, x0, y0, flip) => s.forEach((r, j) => [...r].forEach((ch, i) => {
      if (ch !== '.') cell[(x0 + (flip ? r.length - 1 - i : i)) % W + ',' + (y0 + j) % H] = ch;
    }));
    for (const [a, b, y] of [[12, 46, 19], [2, 31, 44], [38, 67, 41]]) for (let x = a; x < b; x++) if (x % 4) stamp(['b'], x, y); // le sol de chaque scène
    stamp(HOUSE, 14, 8); stamp(TREE, 27, 9); stamp(SHEEP, 37, 14); stamp(BIRD, 50, 10); stamp(GRASS, 47, 17); // en haut, entre x 12 et 56, sous le badge (y < 8)
    stamp(TREE, 4, 34); stamp(SHEEP, 15, 39); stamp(GRASS, 26, 42); stamp(BIRD, 20, 29); // à gauche de la fenêtre (x 0 à 31)
    stamp(HOUSE, 41, 30); stamp(SHEEP, 55, 36, true); stamp(BIRD, 60, 25); // à droite (x 37 à 67)
    const col = { a: n ? '#7A2380' : '#D9BDEE', b: n ? '#35206F' : '#E7CFF5' };
    return {
      wall: pxTile(W, H, (x, y) => col[cell[x + ',' + y]] || (n ? '#241050' : '#FBE9FF')),
      floor: boards(6, n ? '#201246' : '#E7CFF5', n ? '#150B31' : '#D9BDEE'), plinthe: n ? '#FF8FE6' : '#D9BDEE', glow: n && 'rgba(255, 143, 230, .4)',
    };
  },
  // tableauNoir, herbier et memphis : même tuile de 68 × 72 et mêmes zones que liege, circuit et jouy (haut entre x 12 et 56, x 0 à 31 et 37 à 67 de chaque côté de la fenêtre)
  tableauNoir: n => { // ardoise à la craie : formules, schémas, flèches et étoiles ; le cadre en bois est un calque à part, en haut du mur
    const W = 68, H = 72, cell = {}, set = (x, y, c) => { cell[(x + W) % W + ',' + (y + H) % H] = c; };
    const bg = n ? mixHex('#2D1A62', '#22A783', .12) : mixHex(mixHex('#22A783', '#7A2380', .35), '#D9BDEE', .2), dust = mixHex(bg, n ? '#8FF0FF' : '#FFF7FE', .12);
    const [w, p, c] = n ? ['#4FE3FF', '#FF4FD8', '#8FF0FF'] : ['#FFF7FE', '#F4B5E8', '#BFF6FF']; // craie blanche, rose et bleue ; néon la nuit
    const stamp = (s, x0, y0, col) => s.forEach((r, j) => [...r].forEach((ch, i) => ch === '#' && set(x0 + i, y0 + j, col)));
    const line = (x0, y0, x1, y1, col) => { const m = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= m; i++) set(Math.round(x0 + (x1 - x0) * i / m), Math.round(y0 + (y1 - y0) * i / m), col); };
    const STAR = ['..#..', '.###.', '#####', '.###.', '.#.#.'], ARROW = ['....#..', '.....#.', '#######', '.....#.', '....#..'];
    stamp(['....##.....#...##.........##', '.....#.....#....#..........#', '.##.#...#..##..#..###..##.#.', '#.#.##.###.#.#.##.....#...##', '#.#.....#..#.#....###.#.....', '.##........##..........##...'], 14, 10, w); // a²+b²=c²
    line(46, 9, 46, 17, c); line(46, 17, 55, 17, c); line(46, 9, 55, 17, c); set(47, 16, c); set(48, 16, c); set(48, 15, c); // son triangle rectangle
    stamp(ARROW, 18, 18, p);
    line(4, 27, 4, 45, w); line(4, 41, 28, 41, w); stamp(['.#.', '#.#'], 3, 27, w); stamp(['#.', '.#', '#.'], 28, 40, w); // un graphique : axes fléchés…
    const sine = u => 35 - Math.round(4 * Math.sin(u * Math.PI / 5.5));
    for (let u = 0; u < 21; u++) line(6 + u, sine(u), 7 + u, sine(u + 1), p); // … et une sinusoïde
    stamp(STAR, 20, 52, c); stamp(STAR, 8, 58, w);
    stamp(['..................##', '###................#', '#...###.####...##.#.', '##......#.#.#.#...##', '#...###.#.#.#.#.....', '###.....#.#.#..##...'], 40, 28, w); // E=mc²
    for (let a = 0; a < 40; a++) set(56 + Math.round(5 * Math.cos(a * Math.PI / 20)), 46 + Math.round(5 * Math.sin(a * Math.PI / 20)), p); // un cercle et son rayon
    set(56, 46, w); line(57, 46, 60, 46, w);
    stamp(ARROW, 40, 50, c); stamp(STAR, 44, 60, p);
    return {
      wall: `${pxURL(16, 4, (x, y) => !y || y === 3 ? (n ? '#201246' : '#E8943A') : y === 1 ? (n ? '#7A2380' : '#FFD99A') : x % 8 === 5 ? (n ? '#35206F' : '#E8943A') : n ? '#4B1A72' : '#FFC46B')} 0 0 / ${16 * PX_EM}em ${4 * PX_EM}em repeat-x, `
        + pxTile(W, H, (x, y) => { const k = cell[x + ',' + y];
          if (k) return hash2(x, y) % 5 ? k : mixHex(k, bg, .5); // la craie s'accroche mal : quelques pixels à moitié effacés
          return hash2(x, y) % 23 && !(((x - 50) / 11) ** 2 + ((y - 66) / 3) ** 2 < 1 && hash2(y, x) % 3) ? bg : dust; }), // poussière de craie, un coup d'éponge sous la fenêtre
      floor: boards(6, n ? '#241050' : '#E7CFF5', n ? '#150B31' : '#D9BDEE'), plinthe: n ? '#4FE3FF' : '#E8943A', glow: n && 'rgba(79, 227, 255, .45)', // la plinthe sert de rebord à craies
    };
  },
  herbier: n => { // planches d'herbier : une plante séchée par feuille de papier, scotchée aux coins du haut, une étiquette en bas à droite
    const PLANTS = [
      ['....l....', '...lsl...', '..l.s.l..', '...lsl...', '.ll.s.ll.', '...lsl...', '.ll.s.ll.', '....s....', '....s....'], // fougère
      ['.p.p...', 'ppcpp..', '.p.p...', '..s....', '..s.ll.', '..sll..', 'ls.....', '.ls....', '..s....'], // fleur
      ['...l...', '..lll..', '.lllll.', '.llvll.', 'lllvlll', '.llvll.', '..lvl..', '...v...', '...s...'], // feuille
      ['..q..', '.q.q.', '..q..', '.qsq.', '..s..', '.qsq.', '..s..', '..s..', '..s..'], // lavande
    ];
    const SHEETS = [[14, 8, 13, 14, 0], [38, 9, 12, 13, 1], [3, 27, 13, 16, 2], [18, 42, 12, 14, 3], [40, 28, 12, 15, 3], [54, 41, 12, 15, 0]]; // x, y, largeur, hauteur, plante ; rien sous la fenêtre (y > 57)
    const col = { l: '#4FE3B0', s: '#22A783', v: '#22A783', p: '#FF8FE6', c: '#FFC46B', q: n ? '#F4B5E8' : '#C9A6E4' }; // feuille, tige, nervure, pétale, cœur, lavande
    const paper = n ? '#35206F' : '#FFF7FE', tape = n ? '#7A2380' : '#FFD99A', bg = n ? '#241050' : '#E7CFF5';
    return {
      wall: pxTile(68, 72, (x, y) => {
        for (const [a, b, w, h, k] of SHEETS) {
          const u = x - a, v = y - b;
          if ((v === -1 || v === 0) && (u >= 0 && u < 3 || u >= w - 3 && u < w)) return tape; // deux bouts de scotch
          if (u >= 0 && v >= 0 && u < w && v < h) {
            const lu = u - (w - 8), lv = v - (h - 4); // l'étiquette, 7 × 3 : un cadre et un trait
            if (lu >= 0 && lv >= 0 && lu < 7 && lv < 3) return lv !== 1 || !lu || lu === 6 ? (n ? '#FF8FE6' : '#F4B5E8') : lu < 5 ? (n ? '#D9BDEE' : '#C9A6E4') : n ? '#2D1A62' : '#FFF7FE';
            const P = PLANTS[k], pu = u - (w - P[0].length >> 1), pv = v - 2, ch = P[pv]?.[pu];
            return col[ch] || paper;
          }
          if (u >= 1 && v >= 1 && u <= w && v <= h) return n ? '#150B31' : '#D9BDEE'; // ombre de la planche
        }
        return hash2(x, y) % 19 ? bg : n ? '#2D1A62' : '#D9BDEE'; // une toile de lin
      }),
      floor: boards(6, n ? '#201246' : '#FFD99A', n ? '#150B31' : '#FFC46B'), plinthe: n ? '#4FE3B0' : '#E8943A', glow: n && 'rgba(79, 227, 176, .4)',
    };
  },
  memphis: n => { // années 80 : zigzags, triangles, demi-cercles, anneaux, grilles de points, et des confettis partout sauf sous le minuteur et le badge
    const W = 68, H = 72, cell = {}, set = (x, y, c) => { cell[(x + W) % W + ',' + (y + H) % H] = c; };
    const m = '#FF4FD8', cy = '#4FE3FF', am = '#FFC46B', ink = n ? '#7A2380' : '#2D1A62';
    const zig = (x0, y0, len, c) => { for (let i = 0; i < len; i++) { const y = y0 + [0, 1, 2, 1][i % 4]; set(x0 + i, y, c); set(x0 + i, y + 1, c); } };
    const tri = (x0, y0, s, c, hollow) => { for (let j = 0; j < s; j++) for (let i = -j; i <= j; i++) if (!hollow || j === s - 1 || Math.abs(i) === j) set(x0 + i, y0 + j, c); };
    const half = (cx, cy0, r, c, down) => { for (let j = 0; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r) set(cx + i, cy0 + (down ? j : -j), c); };
    const ring = (cx, cy0, r, c) => { for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) if (Math.abs(Math.hypot(i, j) - r) < .6) set(cx + i, cy0 + j, c); };
    const grid = (x0, y0, a, b, c) => { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) set(x0 + 2 * i, y0 + 2 * j, c); };
    const free = (x, y) => y >= 8 && !(y < 23 && (x >= 57 || x <= 11)); // ni le badge ni le minuteur
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (free(x, y) && free(x + 1, y + 1) && hash2(x, y) % 113 === 0) { // les confettis : un trait de 2 pixels
      const h = hash2(y, x), c = [m, cy, am][h % 3]; set(x, y, c); h & 4 ? set(x + 1, y, c) : set(x, y + 1, c);
    }
    zig(14, 10, 13, cy); tri(34, 10, 6, m); half(48, 16, 5, am); grid(16, 17, 5, 2, ink); // en haut
    half(8, 29, 5, cy, true); tri(23, 26, 5, am, true); zig(3, 40, 17, m); grid(22, 44, 5, 3, ink); ring(8, 51, 3, m); tri(25, 52, 4, cy); // à gauche de la fenêtre
    grid(40, 27, 4, 4, ink); zig(50, 29, 14, am); tri(45, 38, 6, cy); half(60, 44, 5, m, true); ring(42, 51, 3, am); zig(52, 53, 12, cy); // à droite ; sous la fenêtre (y > 57), rien que des confettis
    return {
      wall: pxTile(W, H, (x, y) => cell[x + ',' + y] || (n ? '#241050' : '#FBE9FF')),
      floor: pxTile(8, 8, (x, y) => (x + y) % 8 < 2 ? (n ? '#35206F' : '#F4B5E8') : n ? '#201246' : '#E7CFF5'), plinthe: n ? '#FF4FD8' : '#2D1A62', glow: n && 'rgba(255, 79, 216, .45)',
    };
  },
  // labo et etabli : même tuile de 68 × 72 et mêmes zones que memphis ; crayons : un calque collé en bas du mur, comme le comptoir du Café
  labo: n => { // carreaux pâles, un tableau périodique sans lettres en haut, une étagère de verrerie de chaque côté de la fenêtre ; la nuit, les liquides luisent
    const W = 68, H = 72, cell = {}, glow = {}, set = (x, y, c) => { cell[(x + W) % W + ',' + (y + H) % H] = c; };
    const L = n ? ['#4FE3B0', '#FF4FD8', '#4FE3FF', '#FFC46B'] : ['#4FE3B0', '#FF8FE6', '#4FE3FF', '#FFC46B'], bg = n ? '#201246' : '#D9F7FF', glass = n ? '#4B1A72' : '#C9A6E4'; // liquides menthe, rose, cyan, ambre
    const ERLEN = ['...kkk...', '...geg...', '...geg...', '..geeeg..', '..geeeg..', '.glllllg.', '.ghllllg.', 'glllllllg', 'glllllllg', '.ggggggg.'];
    const FLASK = ['..geg..', '..geg..', '..geg..', '.geeeg.', 'geeeeeg', 'glllllg', 'ghllllg', 'glllllg', '.glllg.', '..ggg..'];
    const BEAKER = ['geeeeeg', 'geeeeeg', 'glllllg', 'ghllllg', 'glllllg', 'glllllg', 'ggggggg'];
    const RACK = ['.geg.geg.geg.', '.geg.geg.geg.', 'rrrrrrrrrrrrr', 'rgag.geg.gegr', 'rgag.gbg.gegr', 'rgag.gbg.gcgr', 'rgag.gbg.gcgr', 'r.g...g...g.r']; // trois tubes à essai
    const stamp = (s, x0, y0, d) => s.forEach((r, j) => [...r].forEach((ch, i) => { // d : le numéro du liquide (un par tube pour le portoir)
      if (ch !== '.') set(x0 + i, y0 + j, 'abcl'.includes(ch) ? d['abcl'.indexOf(ch) % 3] : ch === 'h' ? 'h' + d[0] : ch);
    }));
    const shelf = (a, b, y) => { for (let x = a; x <= b; x++) { set(x, y, 's'); set(x, y + 1, 'S'); } for (const x of [a + 2, b - 2]) for (let j = 2; j < 5; j++) set(x, y + j, 'S'); };
    const bubbles = (x, y, d) => { set(x, y, 'o' + d); set(x + 1, y - 2, 'o' + d); };
    for (let y = 8; y <= 22; y++) for (let x = 12; x <= 56; x++) set(x, y, x === 12 || x === 56 || y === 8 || y === 22 ? 'F' : 'B'); // le tableau, entre le badge et le minuteur
    const TAB = n ? ['#FF4FD8', '#FFC46B', '#4FE3FF', '#4FE3B0', '#FF8FE6'] : ['#FF8FE6', '#FFD99A', '#8FF0FF', '#4FE3B0', '#D9BDEE'];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 14; c++) if (r === 3 || (r ? c < 2 || c > 7 : !c || c === 13)) { // la forme du tableau périodique, des cases de 2 × 2 sans lettres
      const k = TAB[!c ? 0 : c < 2 ? 1 : c < 8 ? 2 : c < 13 ? 3 : 4], v = n ? mixHex(k, '#150B31', .45) : mixHex(k, '#FFF7FE', .2);
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) set(14 + 3 * c + i, 10 + 3 * r + j, v);
    }
    shelf(1, 30, 46); stamp(ERLEN, 1, 36, '0'); stamp(RACK, 11, 38, '132'); stamp(BEAKER, 24, 39, '1'); bubbles(26, 37, '1'); // à gauche de la fenêtre
    shelf(38, 66, 42); stamp(FLASK, 39, 32, '2'); bubbles(41, 30, '2'); stamp(BEAKER, 48, 35, '3'); stamp(ERLEN, 57, 32, '0'); // à droite ; rien sous la fenêtre (y > 57)
    const liq = k => /^[0-3]$/.test(k), at = (x, y) => cell[(x + W) % W + ',' + (y + H) % H];
    if (n) for (const [p, k] of Object.entries(cell)) if (liq(k)) { const [x, y] = p.split(',').map(Number); // un halo autour du verre
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2 && !at(x + i, y + j)) glow[(x + i + W) % W + ',' + (y + j + H) % H] = k; }
    const NAMED = { e: n ? '#241050' : '#FFF7FE', k: n ? '#35206F' : '#E8943A', r: n ? '#35206F' : '#FFD99A', s: n ? '#4B1A72' : '#FFF7FE', S: n ? '#2D1A62' : '#C9A6E4', F: n ? '#4B1A72' : '#C9A6E4', B: n ? '#150B31' : '#FFF7FE' };
    const colour = (x, y, k) => {
      if (k[0] === '#') return k;
      if (liq(k)) return L[k];
      if (k[0] === 'h') return mixHex(L[k[1]], '#FFF7FE', .55); // le reflet
      if (k[0] === 'o') return n ? L[k[1]] : mixHex(L[k[1]], bg, .35); // des bulles
      if (k === 'g') { const d = n && [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => at(x + i, y + j)).find(liq); return d ? mixHex(L[d], glass, .5) : glass; } // la nuit, le verre prend la couleur du liquide
      return NAMED[k];
    };
    return {
      wall: pxTile(W, H, (x, y) => { const k = cell[x + ',' + y], g = glow[x + ',' + y];
        return k ? colour(x, y, k) : g ? mixHex(L[g], bg, .78) : x % 17 === 0 || y % 18 === 0 ? (n ? '#241050' : '#BFF6FF') : bg; }),
      floor: pxTile(12, 12, (x, y) => !x || !y ? (n ? '#150B31' : '#D9BDEE') : n ? '#241050' : '#E7CFF5'), plinthe: n ? '#4FE3B0' : '#8FF0FF', glow: n && 'rgba(79, 227, 176, .45)',
    };
  },
  etabli: n => { // panneau perforé (un trou tous les 4 px), des outils pendus à une cheville, chacun dans sa silhouette peinte ; établi en bois au sol
    const W = 68, H = 72, cell = {}, ring = {}, pegs = [], set = (x, y, c) => { cell[(x + W) % W + ',' + (y + H) % H] = c; };
    const T = {
      marteau: ['mmmmmm...', 'mmmmmmmm.', 'mmmmmm..m', '..hh.....', '..hh.....', '..hh.....', '..hh.....', '..dd.....', '..dd.....', '..dd.....', '..dd.....'],
      cle: ['c...c', 'c...c', 'cc.cc', '.ccc.', '..c..', '..c..', '..c..', '..c..', '..c..', '.ccc.', 'cc.cc', 'cc.cc', '.ccc.'],
      ciseaux: ['ppp.ppp', 'p.p.p.p', 'ppp.ppp', '.p...p.', '..pdp..', '..mmm..', '..m.m..', '..m.m..', '..m.m..', '..m.m..'],
      pinceau: ['vvv', 'v.v', 'vvv', '.v.', '.v.', '.v.', '.v.', '.v.', 'mmm', 'mmm', 'bbb', 'bbb', 'bbb', '.b.'],
      metre: ['.yyyyy...', 'yyyyyyy..', 'yykkkyy..', 'yyk.kyy..', 'yykkkyy..', 'yyyyyyyww', '.yyyyy..w'], // mètre ruban, le ruban qui dépasse
      regle: Array.from({ length: 22 }, (_, j) => (j % 2 ? 'r' : 'k') + (j % 4 ? 'r' : 'k') + 'r'), // graduations tous les 2 px, plus longues tous les 4
    };
    const C = n ? { m: '#7A2380', h: '#4B1A72', d: '#35206F', c: '#7A2380', p: '#4B1A72', v: '#4B1A72', b: '#7A2380', y: '#4B1A72', k: '#7A2380', w: '#7A2380', r: '#4B1A72' }
      : { m: '#8FF0FF', h: '#FFC46B', d: '#FF8FE6', c: '#4FE3FF', p: '#FF4FD8', v: '#4FE3B0', b: '#FF8FE6', y: '#FFC46B', k: '#E8943A', w: '#FFD99A', r: '#FFD99A' };
    const hang = (t, hx, y0) => { const s = T[t], x0 = hx - (s[0].length >> 1); // hx, y0 - 1 : un trou du panneau (x et y ≡ 2 modulo 4), où est la cheville
      s.forEach((r, j) => [...r].forEach((ch, i) => ch !== '.' && set(x0 + i, y0 + j, ch))); pegs.push([hx, y0 - 1]); };
    hang('marteau', 18, 11); hang('metre', 34, 11); hang('ciseaux', 50, 11); // en haut, entre le badge et le minuteur
    hang('regle', 6, 31); hang('cle', 14, 31); hang('pinceau', 22, 31); // à gauche de la fenêtre
    hang('cle', 42, 31); hang('marteau', 54, 31); hang('regle', 62, 31); hang('metre', 50, 47); // à droite ; rien sous la fenêtre
    for (const p of Object.keys(cell)) { const [x, y] = p.split(',').map(Number); // la silhouette peinte autour de chaque outil
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = (x + i + W) % W + ',' + (y + j + H) % H; if (!cell[q]) ring[q] = 1; } }
    for (const [x, y] of pegs) set(x, y, 'P');
    const bd = n ? '#241050' : '#FBE9FF', hole = n ? mixHex('#4FE3FF', bd, .75) : '#D9BDEE', paint = n ? mixHex('#FF4FD8', bd, .5) : '#F4B5E8', peg = n ? '#4FE3FF' : '#C9A6E4';
    return {
      wall: pxTile(W, H, (x, y) => { const k = cell[x + ',' + y]; return k === 'P' ? peg : k ? C[k] : ring[x + ',' + y] ? paint : x % 4 === 2 && y % 4 === 2 ? hole : bd; }),
      floor: pxTile(32, 16, (x, y) => { const s = y >> 2; // le plateau de l'établi : des lattes de 4 px aux joints décalés, un peu de sciure
        if (y % 4 === 3 || x === (s * 13 + 5) % 32) return n ? '#150B31' : '#E8943A';
        if (hash2(x, y) % 89 === 0) return n ? '#4B1A72' : mixHex('#FFD99A', '#FFF7FE', .5); // de la sciure
        return s % 2 ? (n ? '#2D1A62' : '#FFC46B') : n ? '#35206F' : '#FFD99A'; }),
      plinthe: n ? '#4FE3FF' : '#E8943A', glow: n && 'rgba(79, 227, 255, .4)',
    };
  },
  crayons: n => { // de grands crayons debout côte à côte au bas du mur, pointes taillées en haut ; au-dessus, un papier à dessin calme
    const P = [['#FF8FE6', '#FF4FD8'], ['#4FE3FF', '#4FE3FF'], ['#FFC46B', '#FFC46B'], ['#4FE3B0', '#4FE3B0'], ['#C9A6E4', '#FF8FE6'], ['#FF4FD8', '#FF4FD8'], ['#8FF0FF', '#8FF0FF'], ['#F4B5E8', '#FF8FE6']]; // [corps le jour, mine néon la nuit]
    const TOP = [2, 0, 3, 1, 4, 1, 0, 2], V = ['#35206F', '#4B1A72', '#2D1A62'], bg = n ? '#241050' : '#FBE9FF', BH = 26; // 8 crayons de 8 px : une bande de 64 × 26
    const free = (x, y) => y >= 8 && y < 44 && !(y < 23 && (x >= 57 || x <= 11)); // pas de trait sous le badge, sous le minuteur ni derrière les crayons
    const band = (x, y) => {
      const i = x >> 3, u = x & 7, r = y - TOP[i], [day, neon] = P[i], body = n ? V[i % 3] : day, d = Math.abs(u - 3);
      const lead = n ? neon : mixHex(day, '#7A2380', .2), wood = n ? (u > 3 ? '#4B1A72' : '#7A2380') : u > 3 ? '#FFC46B' : '#FFD99A', halo = n && mixHex(neon, bg, .65);
      if (u === 7) return ''; // le papier entre deux crayons
      if (r < 0) return r === -1 && !d && halo || '';
      if (r < 2) return d <= r ? lead : d === r + 1 && halo || ''; // la mine, un halo néon la nuit
      if (r < 6) return d <= [1, 2, 2, 3][r - 2] ? wood : ''; // le bois taillé
      if (r === 6 && u % 2) return wood; // le bord festonné de la peinture
      if (y === BH - 6) return n ? neon : mixHex(body, '#2D1A62', .25); // l'anneau de la marque
      return !u ? mixHex(body, '#2D1A62', .3) : u < 3 ? (n ? mixHex(body, '#7A2380', .4) : mixHex(body, '#FFF7FE', .35)) : u < 5 ? body : mixHex(body, '#2D1A62', n ? .25 : .15); // six pans : clair, moyen, sombre
    };
    return {
      wall: `${pxURL(64, BH, band)} 0 100% / ${64 * PX_EM}em ${BH * PX_EM}em repeat-x, ` + pxTile(68, 72, (x, y) => { // quelques petits traits de crayon sur le papier (tuile de 68 × 72 comme memphis)
        const m = [0, 1, 2].map(i => [(x - i + 68) % 68, y + i]).find(([a, b]) => free(a, b) && hash2(a, b) % 271 === 0);
        return m ? mixHex(P[(hash2(...m) >>> 9) % 8][+n], bg, n ? .7 : .6) : bg; }),
      floor: boards(6, n ? '#2D1A62' : '#FFD99A', n ? '#150B31' : '#FFC46B'), plinthe: n ? '#FF4FD8' : '#FF8FE6', glow: n && 'rgba(255, 79, 216, .4)',
    };
  },
  // beton et timbres : tuile de 68 × 72 et mêmes zones que memphis (badge : x ≤ 26, y < 8 ; minuteur : x ≥ 57, y < 12 ; fenêtre : x ≥ 32 puis x < 37, y de 22 à 57)
  beton: n => { // béton banché : panneaux de coffrage de 34 × 24 aux joints réguliers, trous de banches en grille, empreintes de planches et bullage ; sol en résine lisse
    const grey = mixHex(mixHex('#D9BDEE', '#D9F7FF', .35), '#FFD99A', .15), ink = '#2D1A62'; // un gris tiré vers les violets clairs
    const hole = (u, v) => (u === 7 || u === 8 || u === 24 || u === 25) && (v === 5 || v === 6 || v === 16 || v === 17);
    return {
      wall: pxTile(68, 72, (x, y) => {
        const u = x % 34, v = y % 24, k = hash2(x / 34 | 0, y / 24 | 0) % 3, h = hash2(x, y), hidden = y < 12 && (x <= 26 && y < 8 || x >= 57); // ni sous le badge ni sous le minuteur
        const tone = n ? ['#241050', '#2D1A62', '#201246'][k] : mixHex(grey, '#FFF7FE', k * .15); // chaque panneau sa nuance
        if (u === 33 || v === 23) return n ? '#110927' : mixHex(grey, ink, .25); // le joint
        if (u === 0 || v === 0) return n ? '#35206F' : mixHex(grey, '#FFF7FE', .6); // l'arête éclairée du panneau
        if (!hidden && hole(u, v)) return n ? '#110927' : mixHex(grey, ink, .45); // trou de banche
        if (!hidden && (hole(u - 1, v) || hole(u, v - 1) || hole(u - 1, v - 1))) return n ? '#4B1A72' : mixHex(grey, '#FFF7FE', .7); // son bord éclairé
        const dy = v - (v < 12 ? 6 : 17); // une coulure sous certains trous
        if (!hidden && (u === 7 || u === 24) && dy > 1 && dy <= hash2(x / 17 | 0, y / 12 | 0) % 5) return n ? '#201246' : mixHex(tone, ink, .1);
        if (v % 6 === 3 && hash2(x >> 2, y) % 3) return n ? mixHex(tone, '#110927', .3) : mixHex(tone, ink, .06); // l'empreinte des planches
        return h % 61 === 0 ? (n ? '#150B31' : mixHex(tone, ink, .2)) : h % 83 === 0 ? (n ? '#35206F' : mixHex(tone, '#FFF7FE', .5)) : tone; // le bullage
      }),
      floor: pxTile(32, 16, (x, y) => { const s = ((x - 2 * y) % 32 + 32) % 32; // résine lisse : un reflet en biais, de rares grains
        const base = n ? '#201246' : mixHex(grey, '#C9A6E4', .45);
        return s < 2 ? mixHex(base, n ? '#4B1A72' : '#FFF7FE', .35) : hash2(x, y) % 67 === 0 ? mixHex(base, n ? '#110927' : ink, .12) : base; }),
      plinthe: n ? '#4FE3FF' : mixHex(grey, ink, .35), glow: n && 'rgba(79, 227, 255, .5)',
    };
  },
  timbres: n => { // un album : des timbres dentelés épinglés en rangées clairsemées, chacun sa petite image, un coin oblitéré par un tampon ondulé
    const W = 68, H = 72, cell = {}, solid = {}, key = (x, y) => (x + W) % W + ',' + (y + H) % H;
    const paper = n ? '#241050' : mixHex('#FFF7FE', '#FFD99A', .4), frame = n ? '#35206F' : '#FFF7FE', ink = n ? '#7A2380' : '#4B1A72';
    const IMG = { // 7 × 8 ; a, b, c, d : les couleurs du dessin
      fleur: ['.a.a.a.', '.abaaa.', '.aaaaa.', '..aaa..', '...c...', '.c.c.c.', '..ccc..', '...c...'], // une tulipe
      oiseau: ['....aa.', '....bac', 'a..aaa.', 'aaaaaa.', '.aaaaa.', '..aaa..', '..c.c..', '.......'],
      montagne: ['.....cc', '..b..cc', '.bab...', '.aaa.b.', 'aaaabab', 'aaaaaaa', 'aaaaaaa', 'aaaaaaa'],
      coeur: ['.......', '.aa.aa.', 'abaaaaa', 'aaaaaaa', '.aaaaa.', '..aaa..', '...a...', '.......'],
      etoile: ['...a...', '...a...', 'aaabaaa', '.aaaaa.', '..aaa..', '.aa.aa.', '.a...a.', '.......'],
      bateau: ['...d...', '...da..', '...daa.', '...daaa', '...d...', 'bbbbbbb', '.bbbbb.', 'c.c.c.c'],
    };
    const neon = { a: '#FF4FD8', b: '#FFF7FE', c: '#4FE3B0' };
    const COL = { // le fond de l'image et les couleurs du dessin, le jour
      fleur: { bg: '#D9F7FF', a: '#FF8FE6', b: '#FBE9FF', c: '#22A783' }, oiseau: { bg: '#F4B5E8', a: '#4FE3FF', b: '#2D1A62', c: '#FFC46B' },
      montagne: { bg: '#BFF6FF', a: '#8E5BB5', b: '#FFF7FE', c: '#FFC46B' }, coeur: { bg: '#FFD99A', a: '#FF4FD8', b: '#FBE9FF' },
      etoile: { bg: '#E7CFF5', a: '#FFC46B', b: '#FFF7FE' }, bateau: { bg: '#BFF6FF', a: '#FFF7FE', b: '#FF4FD8', c: '#4FE3FF', d: '#7A2380' },
    };
    const NIGHT = { // la nuit : fonds violets, dessins néon
      fleur: { bg: '#201246', ...neon }, oiseau: { bg: '#2D1A62', a: '#4FE3FF', b: '#FFF7FE', c: '#FFC46B' }, montagne: { bg: '#150B31', a: '#4FE3FF', b: '#FFF7FE', c: '#FFC46B' },
      coeur: { bg: '#2D1A62', a: '#FF4FD8', b: '#FFF7FE' }, etoile: { bg: '#201246', a: '#FFC46B', b: '#FFF7FE' }, bateau: { bg: '#150B31', a: '#4FE3FF', b: '#FF4FD8', c: '#4FE3FF', d: '#FFC46B' },
    };
    const PIN = n ? ['#4FE3FF', '#FF4FD8', '#FFC46B'] : ['#FF4FD8', '#4FE3FF', '#FFC46B'];
    const stamp = (img, x0, y0, mx, my, p) => { // 13 × 15 : dentelure (une dent sur deux), marge blanche, image ; (mx, my) : le coin du tampon (0 ou 1)
      const C = (n ? NIGHT : COL)[img];
      for (let j = 0; j < 15; j++) for (let i = 0; i < 13; i++) {
        const edge = !i || i === 12 || !j || j === 14;
        if (edge && (i + j) % 2 === 0) continue; // les trous de la perforation
        const m = IMG[img][j - 4]?.[i - 3];
        solid[key(x0 + i, y0 + j)] = 1; cell[key(x0 + i, y0 + j)] = edge || i === 1 || i === 11 || j === 1 || j === 13 ? frame : m && m !== '.' ? C[m] : C.bg;
      }
      const cx = x0 + (mx ? 11 : 1), cy = y0 + (my ? 11 : 3), s = mx ? 1 : -1; // le tampon : deux vagues sur le coin, qui débordent un peu
      for (const w of [-2, 2]) for (let i = -4; i < 4; i++) { const k = key(cx + s * i, cy + w + [0, 1, 1, 1, 0, -1, -1, -1][(i + 8) % 8]); cell[k] = mixHex(cell[k] || paper, ink, n ? .6 : .4); }
      cell[key(x0 + 6, y0)] = mixHex(p, '#FFF7FE', .5); cell[key(x0 + 7, y0)] = cell[key(x0 + 6, y0 + 1)] = p; cell[key(x0 + 7, y0 + 1)] = mixHex(p, ink, .4); // l'épingle, à cheval sur la dentelure
    };
    stamp('fleur', 14, 8, 1, 0, PIN[0]); stamp('bateau', 40, 8, 0, 1, PIN[1]); // en haut, entre le badge et le minuteur
    stamp('oiseau', 3, 26, 1, 1, PIN[2]); stamp('coeur', 16, 42, 0, 0, PIN[1]); // à gauche de la fenêtre
    stamp('montagne', 41, 26, 1, 0, PIN[0]); stamp('etoile', 53, 42, 0, 1, PIN[2]); // à droite ; rien sous la fenêtre
    const shadow = n ? '#150B31' : mixHex(paper, '#7A2380', .18);
    return {
      wall: pxTile(W, H, (x, y) => cell[x + ',' + y] || (solid[key(x - 1, y - 1)] ? shadow : hash2(x, y) % 53 === 0 ? mixHex(paper, n ? '#4B1A72' : '#E8943A', .12) : paper)), // l'ombre du timbre, les fibres du papier
      floor: boards(6, n ? '#2D1A62' : '#FFD99A', n ? '#150B31' : '#FFC46B'), plinthe: n ? '#FF4FD8' : '#C9A6E4', glow: n && 'rgba(255, 79, 216, .4)',
    };
  },
  azulejos: n => { // carreaux de faïence de 16 px : une fleur au centre, des diagonales qui se croisent en X sur les joints (un treillis) ; en haut, des carreaux blancs et une frise
    const Q = ['bcaaaa.c', 'caaa...', '......', 'cc...', '....', 'a.c', 'ac', 'a']; // un huitième du carreau : ligne p, colonne q - p (p ≤ q : écarts au centre)
    const C = n ? { a: mixHex('#4FE3FF', '#241050', .25), b: '#FF4FD8', c: '#4B1A72' } : { a: mixHex(mixHex('#4B1A72', '#4FE3FF', .45), '#FFF7FE', .2), b: '#2D1A62', c: '#8FF0FF' };
    const bg = n ? '#241050' : '#FFF7FE', joint = n ? '#150B31' : mixHex('#D9BDEE', '#FFF7FE', .5);
    const tile = (x, y) => { const u = x % 16, v = y % 16; if (u === 15 || v === 15) return joint;
      const dx = Math.abs(u - 7), dy = Math.abs(v - 7), m = Q[Math.min(dx, dy)][Math.abs(dx - dy)]; return m === '.' ? bg : C[m]; };
    const frise = (x, y) => { const u = x % 8, d = Math.hypot(u - 3.5, y - 4.5); // des médaillons en chaîne entre deux filets
      if (x % 16 === 15) return joint;
      if (y === 0 || y === 9) return C.a;
      if (Math.abs(d - 2.6) < .6) return C.a; if (d < 1.6) return C.c;
      return (u === 7 || u === 0) && (y === 4 || y === 5) ? C.c : bg; };
    const top = 12, fh = 10, at = e => `${e * PX_EM}em`; // carreaux blancs sous le badge et le minuteur, frise juste au-dessus de la fenêtre
    return {
      wall: `${pxURL(16, fh, frise)} 0 ${at(top)} / ${at(16)} ${at(fh)} repeat-x, ${pxURL(16, top, (x, y) => x % 16 === 15 ? joint : bg)} 0 0 / ${at(16)} ${at(top)} repeat-x, `
        + `${pxURL(16, 16, tile)} 0 ${at(top + fh)} / ${at(16)} ${at(16)}`,
      floor: pxTile(16, 16, (x, y) => ((x >> 3) + (y >> 3)) % 2 ? (n ? '#2D1A62' : '#D9F7FF') : n ? '#201246' : '#FFF7FE'),
      plinthe: n ? '#4FE3FF' : C.a, glow: n && 'rgba(79, 227, 255, .5)',
    };
  },
  // nuancier, graffiti et marbre : tuile de 68 × 72 et mêmes zones que memphis
  nuancier: n => { // des bandes de nuancier épinglées : 4 ou 5 pastilles d'une teinte du clair au foncé, un trou en haut, un trait d'étiquette en bas
    const W = 68, H = 72, cell = {}, solid = {}, key = (x, y) => (x + W) % W + ',' + (y + H) % H;
    const bg = n ? '#201246' : mixHex('#FBE9FF', '#D9BDEE', .35), card = n ? '#35206F' : '#FFF7FE', ink = n ? '#4B1A72' : '#D9BDEE';
    const ramp = c => n ? [.82, .64, .45, .22, 0].map(t => mixHex(c, '#241050', t)) : [.72, .48, .25, 0, -1].map(t => t < 0 ? mixHex(c, '#2D1A62', .35) : mixHex(c, '#FFF7FE', t));
    const strip = (x0, y0, c, k, flat) => { // 7 de large (ou de haut si flat) : bord, 3 px pour le trou, k pastilles de 4 px, 3 px pour l'étiquette
      const R = ramp(c), len = 1 + 3 + 5 * k - 1 + 3 + 1;
      for (let a = 0; a < len; a++) for (let b = 0; b < 7; b++) {
        const [x, y] = flat ? [x0 + a, y0 + b] : [x0 + b, y0 + a], s = a - 4, chip = s >= 0 && s % 5 < 4 && s < 5 * k - 1 && b > 0 && b < 6;
        solid[key(x, y)] = 1;
        cell[key(x, y)] = chip ? R[s / 5 | 0] : a === 2 && (b === 3) ? bg : a === len - 3 && b > 1 && b < 5 ? ink : card; // le trou, puis le trait de l'étiquette
      }
    };
    strip(18, 16, '#FF4FD8', 5, 1); // en haut, couchée entre le badge et le minuteur
    strip(4, 26, '#4FE3FF', 5); strip(17, 31, '#FFC46B', 4); // à gauche de la fenêtre
    strip(42, 29, '#4FE3B0', 4); strip(55, 25, '#8E5BB5', 5); // à droite ; rien sous la fenêtre
    const shadow = n ? '#150B31' : mixHex(bg, '#7A2380', .18);
    return {
      wall: pxTile(W, H, (x, y) => cell[x + ',' + y] || (solid[key(x - 1, y - 1)] ? shadow : bg)),
      floor: boards(6, n ? '#2D1A62' : '#FFD99A', n ? '#150B31' : '#FFC46B'), plinthe: n ? '#4FE3FF' : '#C9A6E4', glow: n && 'rgba(79, 227, 255, .4)',
    };
  },
  graffiti: n => { // un mur lisse bombé de grandes formes sans lettres : bulles, étoiles, flèche, cœur, coulures et éclaboussures ; contours épais, néon la nuit
    const W = 68, H = 72, cell = {}, key = (x, y) => (x + W) % W + ',' + (y + H) % H;
    const bg = n ? '#150B31' : '#FBE9FF', ink = '#2D1A62';
    const COL = n ? ['#FF4FD8', '#4FE3FF', '#FFC46B', '#4FE3B0'] : ['#FF8FE6', '#8FF0FF', '#FFC46B', '#4FE3B0'];
    const star = (cx, cy, ro, ri) => (x, y) => { const d = Math.hypot(x - cx, y - cy), k = (((Math.atan2(y - cy, x - cx) + Math.PI / 2) / (2 * Math.PI / 5)) % 1 + 1) % 1;
      return d <= ri + (ro - ri) * Math.abs(2 * k - 1); };
    const disc = (cx, cy, r) => (x, y) => Math.hypot(x - cx, y - cy) <= r;
    const heart = (cx, cy, s) => (x, y) => { const u = (x - cx) / s, v = (cy - y) / s; return (u * u + v * v - 1) ** 3 - u * u * v ** 3 <= 0; };
    const arrow = (x0, x1, cy) => (x, y) => x >= x0 && x <= x1 - 3 && Math.abs(y - cy) <= 1 || x > x1 - 4 && x <= x1 && Math.abs(y - cy) <= x1 - x;
    const drip = (x0, y0, len) => (x, y) => x >= x0 && x <= x0 + 1 && y >= y0 && y <= y0 + len || Math.hypot(x - x0 - .5, y - y0 - len) <= 1.3; // une coulure qui finit en goutte
    const paint = (c, ...fs) => { // fs : les morceaux de la forme ; contour de 2 px, et la nuit un halo autour
      const inside = (x, y) => fs.some(f => f(x, y)), fill = [];
      for (let y = -4; y < H + 4; y++) for (let x = -4; x < W + 4; x++) if (inside(x, y)) fill.push([x, y]);
      const ring = {};
      for (const [x, y] of fill) for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const d = Math.max(Math.abs(i), Math.abs(j)), q = [x + i, y + j];
        if (!inside(...q) && (ring[q] ?? 9) > d) ring[q] = d; }
      for (const [q, d] of Object.entries(ring)) { const [x, y] = q.split(',').map(Number), k = key(x, y);
        if (d <= 2) cell[k] = n ? c : ink; else if (n && !cell[k]) cell[k] = mixHex(c, bg, d === 3 ? .55 : .78); }
      for (const [x, y] of fill) cell[key(x, y)] = n ? mixHex(c, '#2D1A62', .85) : c; // la nuit, l'intérieur reste sombre et le contour néon brille
      return inside;
    };
    const shine = (x, y) => { cell[key(x, y)] = cell[key(x + 1, y)] = cell[key(x, y + 1)] = n ? '#FFF7FE' : '#FFF7FE'; }; // le reflet de la bombe
    paint(COL[1], arrow(16, 36, 17)); paint(COL[2], star(46, 15, 5, 2.5)); // en haut, entre le badge et le minuteur : une flèche et une étoile
    paint(COL[0], disc(10, 33, 5), drip(7, 37, 6), drip(12, 37, 9)); shine(8, 30); // à gauche : une bulle qui coule
    paint(COL[3], heart(23, 48, 4.5), drip(22, 51, 4)); // et un cœur
    paint(COL[2], disc(44, 47, 4)); paint(COL[1], disc(50, 39, 3)); shine(42, 45); shine(49, 38); // à droite : des bulles
    paint(COL[0], star(59, 30, 6, 3), drip(58, 34, 7)); // et une étoile qui coule ; sous la fenêtre (y > 57), que des éclaboussures
    const free = (x, y) => y >= 8 && !(y < 23 && (x >= 57 || x <= 11));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (free(x, y) && !cell[key(x, y)] && hash2(x, y) % 233 === 0) { // des éclaboussures : une tache et ses gouttelettes
      const h = hash2(y, x), c = n ? COL[h % 4] : mixHex(COL[h % 4], ink, .15);
      for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1], ...(h & 8 ? [[-2, -1], [3, 2]] : [[3, -1], [-1, 3]])]) if (!cell[key(x + i, y + j)]) cell[key(x + i, y + j)] = c;
    }
    return {
      wall: pxTile(W, H, (x, y) => cell[x + ',' + y] || (hash2(x, y) % 41 === 0 ? mixHex(bg, n ? '#4B1A72' : '#D9BDEE', .5) : bg)), // un enduit lisse, à peine grenu
      floor: pxTile(16, 16, (x, y) => !x || !y ? (n ? '#110927' : '#C9A6E4') : hash2(x, y) % 23 === 0 ? (n ? '#35206F' : '#FBE9FF') : n ? '#201246' : '#D9BDEE'), // dalles de trottoir
      plinthe: n ? '#FF4FD8' : '#2D1A62', glow: n && 'rgba(255, 79, 216, .45)',
    };
  },
  marbre: n => { // papier marbré : des bandes de couleur ondulées puis peignées ; toutes les ondes ont un nombre entier de périodes par tuile, donc pas de couture
    const W = 68, H = 72, BH = 9, T = 2 * Math.PI; // 4 bandes de 9 px : un motif de 36 px, qui divise 72
    const C = n ? ['#241050', '#2D1A62', '#201246', '#35206F'] : ['#F4B5E8', '#D9F7FF', '#FFD99A', '#E7CFF5'].map(c => mixHex(c, '#FFF7FE', .3));
    const VEIN = n ? ['#FF4FD8', '#4FE3FF'].map(c => mixHex(c, '#2D1A62', .3)) : ['#FFF7FE', mixHex('#D9BDEE', '#7A2380', .2)];
    const band = (x, y) => { const u = x + 3 * Math.sin(T * 2 * y / H); // le peigne tire les bandes de biais
      return (y + 5 * Math.sin(T * u / W) + 3 * Math.sin(T * (3 * u / W + y / H)) + .8 * Math.sin(T * 6 * u / W)) / BH; };
    return {
      wall: pxTile(W, H, (x, y) => { const b = band(x, y), idx = (x, y) => ((Math.floor(band(x, y)) % 4) + 4) % 4, i = idx(x, y), f = b - Math.floor(b);
        if (i !== idx(x, y - 1) || i !== idx(x - 1, y)) return VEIN[i % 2]; // une veine continue d'un pixel à chaque changement de bande (les ondes bouclent, donc y - 1 et x - 1 aussi)
        if (!n && f > .5 && f < .5 + 1 / BH && i % 2) return mixHex(C[i], '#FFF7FE', .45); // un trait peigné au milieu d'une bande sur deux
        return C[i]; }),
      floor: boards(6, n ? '#2D1A62' : '#E7CFF5', n ? '#150B31' : '#D9BDEE'), plinthe: n ? '#4FE3FF' : '#C9A6E4', glow: n && 'rgba(79, 227, 255, .4)',
    };
  },
  // kaleidoscope, vannerie et aquarelle : tuile de 68 × 72 et mêmes zones que memphis (vannerie : une trame fine et douce, partout pareille)
  kaleidoscope: n => { // des rosaces à 8 branches en miroir, faites d'éclats en triangles, sur un fond uni ; chaque éclat a son bord plus foncé (le néon la nuit)
    const W = 68, H = 72, cell = {}, key = (x, y) => (x + W) % W + ',' + (y + H) % H, S = Math.PI / 4;
    const bg = n ? '#241050' : '#FBE9FF', COL = n ? ['#FF4FD8', '#4FE3FF', '#FFC46B', '#4FE3B0'] : ['#FF8FE6', '#8FF0FF', '#FFD99A', '#4FE3B0', '#F4B5E8', '#BFF6FF'];
    const rosace = (cx, cy, R, s) => {
      const cls = (x, y) => { const d = Math.hypot(x - cx, y - cy) / R; if (d >= 1) return -1;
        let t = ((Math.atan2(y - cy, x - cx) % S) + S) % S; if (t > S / 2) t = S - t; // replié en miroir dans 1/16 de tour
        const r = d * 4, k = r | 0; return k * 2 + (t / (S / 2) < r - k ? 0 : 1); }; // 4 anneaux, deux triangles par anneau
      for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) { const c = cls(x, y); if (c < 0) continue;
        const col = COL[(c + s) % COL.length], edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => cls(x + i, y + j) !== c);
        cell[key(x, y)] = Math.hypot(x - cx, y - cy) < 1.2 ? (n ? '#FFF7FE' : '#FFC46B') : edge ? (n ? col : mixHex(col, '#7A2380', .3)) : n ? mixHex(col, '#241050', .74) : col; }
    };
    rosace(34, 15, 6, 0); // en haut, entre le badge et le minuteur
    rosace(15, 37, 10, 1); // à gauche de la fenêtre, au-dessus de l'étagère
    rosace(52, 40, 10, 2); rosace(42, 53, 4, 4); // à droite ; sous la fenêtre, rien
    const free = (x, y) => y >= 8 && !(y < 23 && (x >= 57 || x <= 11));
    return {
      wall: pxTile(W, H, (x, y) => cell[x + ',' + y] || (free(x, y) && hash2(x, y) % 157 === 0 ? (n ? COL[hash2(y, x) % 4] : mixHex(COL[hash2(y, x) % 6], '#7A2380', .15)) : bg)), // quelques paillettes perdues
      floor: pxTile(16, 16, (x, y) => Math.abs((x & 15) - 7.5) + Math.abs((y & 15) - 7.5) < 7 ? (n ? '#2D1A62' : '#E7CFF5') : n ? '#201246' : '#D9BDEE'), // carreaux en losange
      plinthe: n ? '#FF4FD8' : '#C9A6E4', glow: n && 'rgba(255, 79, 216, .4)',
    };
  },
  vannerie: n => { // osier tressé en damier : des paires de brins horizontaux puis verticaux, chaque brin clair au-dessus, foncé au bord et aux bouts qui passent dessous
    const lit = n ? mixHex('#4B1A72', '#7A2380', .6) : mixHex('#FFD99A', '#FFF7FE', .45), base = n ? '#4B1A72' : mixHex('#FFD99A', '#FFC46B', .45);
    const dark = n ? '#35206F' : mixHex('#FFC46B', '#7A2380', .14), hole = n ? '#150B31' : mixHex('#FFC46B', '#7A2380', .32), glint = mixHex('#7A2380', '#FFC46B', .35);
    return {
      wall: pxTile(16, 16, (x, y) => { const hz = ((x >> 3) + (y >> 3)) % 2, a = hz ? x & 7 : y & 7, b = hz ? y & 3 : x & 3; // a : le long du brin ; b : à travers
        if ((x & 7) === 0 && (y & 7) === 0) return hole; // un petit jour entre les tresses
        if (b === 3 || a === 0 || a === 7) return dark;
        if (b === 0) return n && a > 2 && a < 5 && hash2(x >> 3, y >> 2) % 3 === 0 ? glint : lit; // la nuit, un reflet ambre sur un brin sur trois
        return hash2(x, y) % 11 === 0 ? mixHex(base, dark, .5) : base; }), // une fibre
      floor: pxTile(8, 8, (x, y) => ((x < 4 ? x + y : 7 - x + y) & 3) < 2 ? (n ? '#2D1A62' : mixHex('#FFD99A', '#22A783', .18)) : n ? '#201246' : mixHex('#FFC46B', '#22A783', .25)), // jonc de mer en chevrons
      plinthe: n ? '#FFC46B' : mixHex('#FFC46B', '#7A2380', .3), glow: n && 'rgba(255, 196, 107, .3)',
    };
  },
  aquarelle: n => { // des lavis : cœur pâle, tramé vers un ton plus soutenu, bord plus foncé ; des coulures, des éclaboussures, un papier à grain
    const W = 68, H = 72, cell = {}, key = (x, y) => (x + W) % W + ',' + (y + H) % H, B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const bg = n ? '#201246' : '#FFF7FE', COL = n ? ['#FF4FD8', '#4FE3FF', '#FFC46B', '#4FE3B0'] : ['#F4B5E8', '#BFF6FF', '#FFD99A', '#4FE3B0', '#D9BDEE'];
    const tone = (c, k) => n ? [mixHex(c, '#241050', .82), mixHex(c, '#241050', .7), c][k] : [mixHex(c, '#FFF7FE', .7), mixHex(c, '#FFF7FE', .35), mixHex(c, '#7A2380', .18)][k];
    const put = (x, y, c) => { const k = key(x, y); cell[k] = cell[k] && !n ? mixHex(cell[k], c, .5) : c; }; // deux lavis qui se chevauchent se mélangent
    const tache = (cx, cy, R, c, ph, drips = []) => {
      const f = (x, y) => { const a = Math.atan2(y - cy, x - cx); return Math.hypot((x - cx) / 1.25, y - cy) / (R * (1 + .08 * Math.sin(2 * a + ph) + .06 * Math.sin(3 * a + 2 * ph))); }; // une flaque un peu plus large que haute, aux bords irréguliers
      const ins = (x, y) => f(x, y) < 1 || drips.some(([dx, len]) => x === cx + dx && y > cy && y <= cy + R + len) || drips.some(([dx, len]) => Math.hypot(x - cx - dx, y - cy - R - len - 1) < 1.3);
      for (let y = cy - 2 * R; y <= cy + 2 * R + 12; y++) for (let x = cx - 2 * R; x <= cx + 2 * R; x++) { if (!ins(x, y)) continue;
        const v = Math.min(f(x, y), 1), t = (B4[(y & 3) * 4 + (x & 3)] + .5) / 16;
        put(x, y, tone(c, [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => !ins(x + i, y + j)) ? 2 : v < .5 || v < .85 && (v - .5) / .35 < t ? 0 : 1)); }
    };
    tache(29, 15, 5, COL[0], 1); tache(37, 13, 4, COL[1], 4); // en haut, entre le badge et le minuteur
    tache(13, 32, 7, COL[1], 2, [[-3, 4], [2, 8]]); tache(23, 41, 5, COL[2], 5); // à gauche de la fenêtre, au-dessus de l'étagère
    tache(52, 33, 8, COL[n ? 0 : 4], 0, [[1, 7]]); tache(44, 46, 5, COL[n ? 3 : 0], 6); tache(59, 49, 4, COL[2], 2); // à droite ; sous la fenêtre, que des éclaboussures
    const free = (x, y) => y >= 8 && !(y < 23 && (x >= 57 || x <= 11));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (free(x, y) && !cell[key(x, y)] && hash2(x, y) % 211 === 0) { const h = hash2(y, x), c = tone(COL[h % COL.length], 2);
      for (const [i, j] of [[0, 0], ...(h & 8 ? [[1, 0], [-2, 2]] : [[0, 1], [3, -1]])]) if (!cell[key(x + i, y + j)]) cell[key(x + i, y + j)] = c; } // des éclaboussures et leurs gouttelettes
    return {
      wall: pxTile(W, H, (x, y) => cell[x + ',' + y] || (hash2(x, y) % 13 === 0 ? (n ? '#241050' : mixHex('#FBE9FF', '#FFF7FE', .4)) : bg)), // le grain du papier
      floor: boards(6, n ? '#2D1A62' : '#FBE9FF', n ? '#150B31' : '#E7CFF5'), plinthe: n ? '#4FE3FF' : '#D9BDEE', glow: n && 'rgba(79, 227, 255, .4)',
    };
  },
  // engrenages, pierreSeche et papyrus : tuile de 68 × 72 et mêmes zones que memphis (la frise du papyrus est un calque collé en bas du mur, comme les crayons)
  engrenages: n => { // plaques de métal rivetées, de grandes roues dentées (dents nettes, jante, rayons, moyeu) et un tuyau à brides ; la nuit, liseré néon et rivets ambre
    const W = 68, H = 72, cell = {}, key = (x, y) => (x + W) % W + ',' + (y + H) % H, at = (x, y) => cell[key(x, y)];
    const free = (x, y) => y >= 8 && !(y < 23 && (x >= 57 || x <= 11)); // ni le badge ni le minuteur
    const plate = n ? '#241050' : '#E7CFF5', seam = n ? '#150B31' : '#D9BDEE';
    const BRASS = n ? ['#35206F', '#4B1A72', '#4FE3FF'] : ['#FFC46B', '#FFD99A', mixHex('#FFC46B', '#7A2380', .35)]; // [corps, reflet, bord]
    const COPPER = n ? ['#35206F', '#4B1A72', '#FF4FD8'] : [mixHex('#FFC46B', '#FF8FE6', .55), mixHex('#FFD99A', '#F4B5E8', .5), mixHex('#FF8FE6', '#7A2380', .4)];
    const gear = (cx, cy, R, teeth, spokes, C) => {
      const arm = (a, d, k, N, half) => { const t = a - k * 2 * Math.PI / N; return Math.abs(Math.sin(t)) * d < half && Math.cos(t) > 0; }; // une bande droite qui part du centre
      const part = (x, y) => { const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), Rb = R - 2;
        if (d > R + .5) return 0;
        if (d > Rb) return [...Array(teeth).keys()].some(k => arm(a + Math.PI / teeth, d, k, teeth, R > 6 ? 1.6 : 1.3)) ? 1 : 0; // les dents, à bords droits
        if (d < 1.5) return 3; if (d < 3.2) return 2; // l'axe, le moyeu
        if (d > Rb - 2) return 1; // la jante
        return !spokes || [...Array(spokes).keys()].some(k => arm(a, d, k, spokes, 1.1)) ? 1 : -1; }; // les rayons, et des trous entre eux
      for (let y = cy - R - 1; y <= cy + R + 1; y++) for (let x = cx - R - 1; x <= cx + R + 1; x++) { const p = part(x, y); if (!p) continue;
        if (p < 0) { cell[key(x, y)] = n ? '#150B31' : mixHex(plate, '#7A2380', .2); continue; }
        const out = ([i, j]) => part(x + i, y + j) < 1, lo = [[1, 0], [0, 1]].some(out), hi = [[-1, 0], [0, -1]].some(out);
        cell[key(x, y)] = p === 3 ? seam : p === 2 ? (n ? '#FFC46B' : C[1]) : n ? (lo || hi ? C[2] : C[0]) : lo ? C[2] : hi ? C[1] : C[0]; } // jour : clair en haut à gauche, foncé en bas à droite
    };
    gear(34, 15, 6, 7, 3, COPPER); // en haut, entre le badge et le minuteur
    gear(15, 37, 11, 12, 5, BRASS); gear(22, 52, 6, 7, 4, COPPER); // à gauche de la fenêtre
    gear(50, 37, 10, 11, 5, COPPER); gear(62, 50, 5, 6, 0, BRASS); gear(44, 53, 4, 5, 0, BRASS); // à droite
    for (let x = 0; x < W; x++) for (let y = 61; y <= 67; y++) { const fl = x % 17 < 2, v = y - 63; // un long tuyau de cuivre à brides, sous la fenêtre
      if (!fl && (v < 0 || v > 3) || at(x, y)) continue;
      cell[key(x, y)] = fl ? (x % 17 ? COPPER[2] : COPPER[1]) : [COPPER[2], COPPER[1], COPPER[0], COPPER[2]][v]; }
    return {
      wall: pxTile(W, H, (x, y) => { const c = cell[x + ',' + y], u = x % 34, v = y % 36;
        if (c) return c;
        if (u === 33 || v === 35) return seam; // les joints des plaques
        if (free(x, y) && (u === 3 || u === 30) && (v === 3 || v === 32)) return n ? '#FFC46B' : '#C9A6E4'; // les rivets
        if (free(x, y) && (u === 2 || u === 29) && (v === 2 || v === 31)) return n ? mixHex('#FFC46B', plate, .6) : '#FBE9FF'; // leur reflet (leur lueur la nuit)
        if (!n && at(x - 1, y - 1)) return mixHex(plate, '#7A2380', .1); // l'ombre des roues
        return hash2(x, y) % 23 === 0 ? (n ? '#201246' : mixHex(plate, '#D9BDEE', .5)) : plate; }),
      floor: pxTile(8, 8, (x, y) => (((x >> 2) + (y >> 2)) % 2 ? ((x - y) & 3) === 0 : ((x + y) & 3) === 0) ? (n ? '#4B1A72' : '#FBE9FF') : n ? '#201246' : '#D9BDEE'), // tôle larmée
      plinthe: n ? '#4FE3FF' : mixHex('#FFC46B', '#7A2380', .35), glow: n && 'rgba(79, 227, 255, .4)',
    };
  },
  pierreSeche: n => { // des assises de hauteurs inégales, des pierres plates de largeurs variées aux coins usés et aux joints en biais, sans mortier ; mousse et petites fleurs
    const W = 68, rows = [], free = (x, y) => y >= 8 && !(y < 23 && (x >= 57 || x <= 11));
    const TONE = n ? ['#35206F', '#2D1A62', mixHex('#35206F', '#4B1A72', .5), '#3A1C6E'] : ['#E7CFF5', '#D9BDEE', mixHex('#E7CFF5', '#D9F7FF', .45), mixHex('#D9BDEE', '#FBE9FF', .45)];
    const joint = n ? '#150B31' : mixHex('#D9BDEE', '#7A2380', .2), moss = n ? [mixHex('#4FE3B0', '#35206F', .3), mixHex('#22A783', '#35206F', .3)] : [mixHex('#4FE3B0', '#FBE9FF', .3), mixHex('#22A783', '#D9BDEE', .3)];
    let top = 0;
    [4, 7, 3, 6, 9, 5, 4, 8, 3, 6, 5, 7, 5].forEach((h, j) => { // 72 px
      const cuts = [0]; while (cuts.at(-1) < W) cuts.push(cuts.at(-1) + 6 + hash2(j, cuts.length) % 13);
      if (W - cuts.at(-2) < 5) cuts.splice(-2, 1); cuts[cuts.length - 1] = W;
      rows.push({ top, h, o: hash2(j, 5) % W, sl: hash2(j, 9) & 1 ? 1 : -1, cuts }); top += h; });
    console.assert(top === 72 && rows.every(r => r.cuts.at(-1) === W && r.cuts.every((c, i) => !i || c - r.cuts[i - 1] >= 5)), 'pierreSeche : assises de 72 px, pierres de 5 px au moins');
    return {
      wall: pxTile(W, 72, (x, y) => {
        const r = rows.find(r => y < r.top + r.h), v = y - r.top, u = (x - r.o + Math.floor(r.sl * v / 2) + 2 * W) % W, i = r.cuts.findIndex(c => c > u) - 1; // des joints en biais
        const a = r.cuts[i], w = r.cuts[i + 1] - a, lx = u - a, s = hash2(r.top, a), h = r.h, tone = TONE[s % 4], vt = s % 3 === 0 && h > 4 ? 1 : 0; // vt : une pierre plus mince, le joint du dessus plus large
        if (lx === w - 1 || v === h - 1 || v < vt) return joint; // les joints creux
        if ((lx === 0 || lx === w - 2) && (v === vt || v === h - 2)) return joint; // les coins usés
        if (v === h - 2 && (s & 2 ? lx < w / 3 : lx > w * 2 / 3)) return joint; // une pierre plus mince d'un côté
        const len = 3 + s % 5, m0 = s & 8 ? 1 : Math.max(1, w - 2 - len), mossy = s % 6 === 0 && free(x, y) && lx >= m0 && lx < m0 + len, f = lx - m0 - 1;
        if (mossy && (s >> 4) % 3 === 0 && v - vt < 3 && f >= 0 && f < 3 && h > 4) { // une petite fleur sur la mousse
          if (f === 1 && v - vt === 1) return '#FFC46B';
          if (f === 1 || v - vt === 1) return n ? '#FF4FD8' : '#FF8FE6'; }
        if (mossy && v - vt < 2 && hash2(x, y) % 4) return moss[v - vt]; // la mousse sur le dessus
        if (mossy && n && v - vt === 2) return mixHex(tone, '#4FE3B0', .2); // elle luit un peu la nuit
        if (v === vt) return mixHex(tone, n ? '#4B1A72' : '#FFF7FE', .5); // le dessus éclairé
        if (v === h - 2 || lx === w - 2) return mixHex(tone, n ? '#150B31' : '#7A2380', n ? .35 : .1); // l'ombre dans le joint
        return hash2(x, y) % 17 === 0 ? mixHex(tone, joint, .25) : tone; }),
      floor: pxTile(32, 16, (x, y) => { const row = y >> 3, c = row ? [6, 22] : [0, 13], s = hash2(row, x >= c[1] || x < c[0] ? 1 : 0);
        if (y % 8 === 7 || c.includes(x)) return n ? '#150B31' : mixHex('#D9BDEE', '#7A2380', .2); // des dalles de pierre
        return hash2(x, y) % 13 === 0 ? (n ? '#201246' : '#D9BDEE') : n ? ['#2D1A62', '#241050'][s % 2] : ['#E7CFF5', mixHex('#E7CFF5', '#D9BDEE', .5)][s % 2]; }),
      plinthe: n ? '#4FE3B0' : mixHex('#D9BDEE', '#7A2380', .3), glow: n && 'rgba(79, 227, 176, .35)',
    };
  },
  papyrus: n => { // fibres croisées (horizontales dessus, verticales dessous), deux feuilles collées par tuile aux bords irréguliers ; un lotus, des roseaux et un ibis peints, sans écriture
    const W = 68, H = 72, cell = {}, key = (x, y) => (x + W) % W + ',' + (y + H) % H;
    const base = n ? '#2D1A62' : mixHex('#FFD99A', '#FFF7FE', .45), ink = n ? '#4FE3FF' : '#2D1A62';
    const COL = { p: n ? '#FF4FD8' : mixHex('#FF8FE6', '#7A2380', .25), P: n ? mixHex('#FF4FD8', base, .55) : '#F4B5E8', g: n ? '#4FE3B0' : '#22A783', G: n ? mixHex('#4FE3B0', base, .55) : '#4FE3B0',
      k: ink, b: n ? '#4B1A72' : '#D9BDEE', e: n ? '#FFC46B' : '#FFF7FE', a: n ? '#FFC46B' : mixHex('#FFC46B', '#7A2380', .35), w: n ? '#4FE3FF' : '#8FF0FF' };
    const stamp = (s, x0, y0) => s.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') cell[key(x0 + i, y0 + j)] = COL[ch]; }));
    stamp(['.....p.....', '....pPp....', '..p.pPp.p..', '.pPppPppPp.', '.pPPpPpPPp.', '..pPPPPPp..', '...ppppp...', 'gg...g...gg', '.GGg.g.gGG.', '...gGgGg...'], 29, 10); // le lotus, en haut entre le badge et le minuteur
    for (const [sx, top] of [[4, 34], [9, 28], [14, 37], [19, 31], [24, 39]]) { // des roseaux à gauche de la fenêtre, sur l'eau
      for (let y = top; y <= 56; y++) cell[key(sx, y)] = COL.g;
      for (let j = 0; j < 4; j++) { cell[key(sx, top + j)] = COL.a; cell[key(sx + 1, top + j)] = COL.a; } // l'épi
      const d = hash2(sx, top) & 1 ? 1 : -1; for (let j = 0; j < 6; j++) cell[key(sx + d * (1 + (j >> 1)), top + 14 - j)] = COL.G; } // une feuille en lame
    for (let x = 2; x <= 27; x++) if (x % 3) cell[key(x, 57 + (x % 6 < 3 ? 0 : 1))] = COL.w; // des vaguelettes
    stamp(['.....kkk........', '....kkekk.......', '...kk..kk.......', '..k....kk.......', '.k.....kk.......', 'k......kk.......', '.......kkk......', '........bbbbbb..',
      '.......kbbbbbbbk', '.......kbbbbbbkk', '........kbbbbkk.', '..........k.k...', '..........k.k...', '..........k..k..', '.........kk.kk..'], 44, 31); // l'ibis à droite, son long bec courbé
    for (let x = 40; x <= 64; x++) if (x % 3) cell[key(x, 46 + (x % 6 < 3 ? 0 : 1))] = COL.w;
    const FH = 8, frise = (x, y) => { const line = 1 + (Math.abs((x % 8) - 3.5) | 0); // une frise de zigzags en bas du mur
      if (!y || y === FH - 1) return n ? '#FF4FD8' : COL.a;
      if (y === line || y === line + 1) return n ? '#4FE3FF' : mixHex('#4FE3FF', '#2D1A62', .35);
      return y < line ? (n ? '#35206F' : '#F4B5E8') : n ? '#241050' : '#BFF6FF'; };
    return {
      wall: `${pxURL(8, FH, frise)} 0 100% / ${8 * PX_EM}em ${FH * PX_EM}em repeat-x, ` + pxTile(W, H, (x, y) => {
        if (cell[x + ',' + y]) return cell[x + ',' + y];
        const e = hash2(y >> 1, 3) % 3 - 1, u = (x - e + W) % 34; // le bord irrégulier de chaque feuille
        if (u === 0) return n ? '#150B31' : mixHex('#FFC46B', '#7A2380', .2);
        if (u === 1) return n ? '#35206F' : mixHex(base, '#FFF7FE', .5);
        if (hash2(7, y) % 4 === 0 && hash2(x >> 2, y) % 5) return n ? '#35206F' : mixHex(base, '#FFC46B', .3); // une fibre horizontale
        if (hash2(x, 11) % 5 === 0 && hash2(x, y >> 1) % 3) return n ? '#241050' : mixHex(base, '#FFC46B', .15); // une fibre verticale, dessous
        return base; }),
      floor: boards(8, n ? '#241050' : mixHex('#FFD99A', '#FFF7FE', .2), n ? '#150B31' : '#FFC46B'), plinthe: n ? '#FF4FD8' : mixHex('#FFC46B', '#7A2380', .35), glow: n && 'rgba(255, 79, 216, .4)',
    };
  },
  bd: n => { // deux rangées de cases (largeurs différentes), trame de points dans chaque case, une explosion à pointes dans l'une d'elles
    const bg = n ? ['#2D1A62', '#35206F', '#241050', '#4B1A72'] : ['#D9F7FF', '#FBE9FF', '#FFD99A', '#F4B5E8'];
    const dot = n ? ['#4FE3FF', '#FF4FD8', '#FFC46B', '#8FF0FF'] : ['#8FF0FF', '#FF8FE6', '#FFC46B', '#BFF6FF'];
    const gut = n ? '#150B31' : '#FFF7FE', ink = n ? '#FF4FD8' : '#2D1A62';
    return { wall: pxTile(48, 48, (x, y) => {
      const row = y >= 24 ? 1 : 0, v = y % 24, cut = row ? 30 : 17;
      if (v < 2 || x < 2 || x === cut || x === cut + 1) return gut;
      if (v === 2 || v === 23 || x === 2 || x === 47 || x === cut - 1 || x === cut + 2) return ink;
      const k = row * 2 + (x > cut ? 1 : 0);
      if (k === 1) { const dx = x - 32, dy = v - 12, d = Math.hypot(dx, dy), r = Math.cos(Math.atan2(dy, dx) * 6) > 0 ? 8 : 5; // l'explosion
        if (d < r - 1) return n ? '#FFC46B' : '#FFD99A'; if (d < r) return ink; }
      return x % 3 === 0 && v % 3 === (row ? 1 : 0) ? dot[k] : bg[k]; }),
      floor: boards(8, n ? '#201246' : '#E7CFF5', n ? '#4B1A72' : '#D9BDEE'), plinthe: n ? '#FF4FD8' : '#2D1A62', glow: n && 'rgba(255, 79, 216, .35)' };
  },
  patchwork: n => { // carrés de 16 px cousus (point avant en pointillé), chacun avec son motif et sa couleur
    const day = ['#FBE9FF', '#D9F7FF', '#F4B5E8', '#BFF6FF', '#E7CFF5', '#FFD99A'], nite = ['#2D1A62', '#35206F', '#4B1A72', '#241050', '#3A1C6E', '#201246'];
    return { wall: pxTile(48, 48, (x, y) => {
      const i = x >> 4, j = y >> 4, u = x & 15, v = y & 15, h = hash2(i, j + 7), c = (n ? nite : day)[h % 6];
      const ink = n ? (h % 2 ? '#FF4FD8' : '#4FE3FF') : mixHex(c, '#7A2380', .35);
      if ((u === 1 || u === 14 || v === 1 || v === 14) && u > 0 && v > 0 && u < 15 && v < 15 && (u + v) % 2) return n ? '#7A2380' : mixHex(c, '#4B1A72', .25); // la couture
      if (u === 0 || v === 0) return n ? '#150B31' : '#D9BDEE';
      const m = h >> 3 & 3;
      if (m === 0 && (u - 2) % 4 === 1 && (v - 2) % 4 === 1 && u < 13 && v < 13) return ink; // pois
      if (m === 1 && v > 2 && v < 13 && v % 3 === 0) return ink; // rayures
      if (m === 2 && u > 2 && v > 2 && u < 13 && v < 13 && ((u >> 1) + (v >> 1)) % 2) return mixHex(c, ink, .5); // damier
      if (m === 3 && [[6, 6], [9, 6], [5, 7], [6, 7], [7, 7], [8, 7], [9, 7], [10, 7], [6, 8], [7, 8], [8, 8], [9, 8], [7, 9], [8, 9]].some(([a, b]) => a === u && b === v)) return ink; // cœur
      return c; }),
      floor: boards(8, n ? '#201246' : '#E7CFF5', n ? '#4B1A72' : '#D9BDEE'), plinthe: n ? '#FF4FD8' : '#D9BDEE', glow: n && 'rgba(255, 79, 216, .35)' };
  },
  carton: n => ({ // carton ondulé en panneaux, un bout de scotch sur chaque jointure, une étoile et un cœur dessinés au feutre
    wall: pxTile(48, 48, (X, Y) => { const x = X % 24, y = Y % 24, star = X < 24 && Y < 24, heart = X >= 24 && Y < 24;
      if (star && ((x === 3 || x === 7 || x === 5) && y === 6 || x === 5 && (y === 4 || y === 8) || (x === 4 || x === 6) && (y === 5 || y === 7))) return n ? '#4FE3FF' : '#FF4FD8'; // l'étoile
      if (heart && ((y === 16 && (x === 15 || x === 17)) || (y === 17 && x >= 14 && x <= 18) || (y === 18 && x >= 15 && x <= 17) || (y === 19 && x === 16))) return '#FF4FD8'; // le cœur
      if (x === 23 && (y < 10 || y > 13)) return n ? '#201246' : '#E8943A'; // la jointure
      if (x >= 21 && y >= 10 && y <= 13) return n ? '#7A2380' : '#FFF7FE'; // le scotch
      return x % 2 ? (n ? '#35206F' : '#FFC46B') : n ? '#4B1A72' : '#FFD99A'; }),
    floor: boards(8, n ? '#2D1A62' : '#FFC46B', n ? '#FFC46B' : '#E8943A'), plinthe: n ? '#4FE3FF' : '#E8943A', glow: n && 'rgba(79, 227, 255, .35)',
  }),
  bouleau: n => ({ // deux troncs de bouleau par tuile, taches sombres en tirets
    wall: pxTile(32, 48, (x, y) => { for (const [a, w] of [[6, 4], [21, 3]]) if (x >= a && x < a + w) {
        if (x === a + w - 1) return n ? '#8E5BB5' : '#E7CFF5'; return hash2(x >> 1, (y + a) >> 2) % 3 === 0 && (y + a) % 6 < 1 ? (n ? '#2D1A62' : '#8E5BB5') : n ? '#C9A6E4' : '#FFF7FE'; }
      return n ? '#241050' : '#D9F7FF'; }),
    floor: boards(7, n ? '#201246' : '#E7CFF5', n ? '#4FE3B0' : '#4FE3B0'), plinthe: n ? '#4FE3B0' : '#22A783', glow: n && 'rgba(79, 227, 176, .35)',
  }),
  piedDePoule: n => ({ // un carré plein, un carré vide, et des dents en diagonale dans les deux autres
    wall: pxTile(8, 8, (x, y) => (x < 4 && y < 4) || (!(x >= 4 && y >= 4) && (x - y + 8) % 4 < 2) ? (n ? '#35206F' : '#E7CFF5') : n ? '#201246' : '#FBE9FF'),
    floor: boards(6, n ? '#241050' : '#E7CFF5', n ? '#FF4FD8' : '#8E5BB5'), plinthe: n ? '#FF4FD8' : '#8E5BB5', glow: n && 'rgba(255, 79, 216, .4)',
  }),
  mariniere: n => ({ // rayures horizontales de marinière, de petits points entre les bandes
    wall: pxTile(16, 12, (x, y) => y % 12 < 4 ? (n ? (y % 12 === 0 ? '#4FE3FF' : '#35206F') : y % 12 === 0 ? '#BFF6FF' : '#8FF0FF') : y % 12 === 6 && x % 4 === 0 ? (n ? '#2D1A62' : '#FBE9FF') : n ? '#241050' : '#FFF7FE'),
    floor: boards(7, n ? '#201246' : '#D9BDEE', n ? '#4FE3FF' : '#8E5BB5'), plinthe: n ? '#FF4FD8' : '#4FE3FF', glow: n && 'rgba(79, 227, 255, .4)',
  }),
  metro: n => ({ // carreaux de métro biseautés en quinconce, une frise tous les 48 px
    wall: pxTile(16, 48, (x, y) => { if (y >= 40 && y < 44) return y === 40 || y === 43 ? (n ? '#201246' : '#D9BDEE') : n ? '#FF4FD8' : '#8FF0FF';
      const r = y >> 2, xx = (x + (r % 2) * 4) % 8, yy = y % 4; if (yy === 3 || xx === 7) return n ? '#201246' : '#D9BDEE';
      return yy === 0 || xx === 0 ? (n ? '#4B1A72' : '#FFF7FE') : yy === 2 && xx > 3 ? (n ? '#2D1A62' : '#E7CFF5') : n ? '#35206F' : '#FBE9FF'; }),
    floor: boards(8, n ? '#201246' : '#C9A6E4', n ? '#FFC46B' : '#FFD99A'), plinthe: n ? '#4FE3FF' : '#8E5BB5', glow: n && 'rgba(255, 79, 216, .4)',
  }),
  damasse: n => { // un motif baroque symétrique (une demi-forme en miroir), en quinconce, ton sur ton
    const M = ['.......a', '......a.', '.....a.a', '....a..a', '...a.aa.', '..a.a..a', '.a.a.aa.', 'a.a.a..a', '.a.a.aa.', '..a.a..a', '...a.aa.', '....a..a', '.....a.a', '......a.', '.......a', '........']; // un losange à filets imbriqués
    return {
      wall: pxTile(32, 40, (x, y) => { const r = y / 20 | 0, xx = (x + r * 8) % 16, yy = y % 20 - 2, c = xx < 8 ? xx : 15 - xx; return yy >= 0 && yy < 16 && M[yy][c] === 'a' ? (n ? '#4B1A72' : '#FBE9FF') : n ? '#2D1A62' : '#E7CFF5'; }),
      floor: boards(6, n ? '#241050' : '#D9BDEE', n ? '#150B31' : '#8E5BB5'), plinthe: n ? '#FFC46B' : '#E8943A', glow: n && 'rgba(255, 196, 107, .45)',
    };
  },
  atelier: n => { // taches de peinture : néon la nuit sur le violet des immeubles
    const cols = n ? ['#FF4FD8', '#4FE3FF', '#FFC46B', '#4FE3B0', '#FF8FE6'] : ['#FF8FE6', '#8FF0FF', '#FFC46B', '#4FE3B0', '#FF4FD8'];
    const splats = [[6, 7, 2], [27, 12, 1.5], [16, 26, 2], [34, 32, 1.6], [8, 34, 1.2]], drops = [[9, 4, 0], [3, 10, 0], [30, 9, 1], [24, 14, 1], [19, 23, 2], [12, 28, 2], [37, 29, 3], [31, 36, 3], [11, 31, 4]];
    return {
      wall: pxTile(40, 40, (x, y) => {
        const s = splats.findIndex(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 <= r * r), d = drops.find(([a, b]) => a === x && b === y);
        return s >= 0 ? cols[s] : d ? cols[d[2]] : n ? '#2D1A62' : '#FBE9FF';
      }),
      floor: pxTile(28, 12, (x, y) => {
        const d = [[5, 2, 0], [19, 8, 1], [11, 9, 2], [24, 3, 3]].find(([a, b]) => (x === a || x === a + 1) && y === b);
        return d ? cols[d[2]] : y % 6 === 5 || x === (y < 6 ? 0 : 13) ? (n ? '#150B31' : '#FFC46B') : (n ? '#241050' : '#FFD99A');
      }),
      plinthe: n ? '#FF4FD8' : '#FFF7FE', glow: n && 'rgba(255, 79, 216, .6)',
    };
  },
  nuages: n => ({ // nuages qui se répètent sans couture (distances prises modulo la tuile)
    wall: pxTile(32, 32, (x, y) => {
      const wrap = v => ((v % 32) + 48) % 32 - 16;
      for (const [bx, by, r, base] of [[9, 10, 4, 12], [14, 8, 5, 12], [19, 10, 4, 12], [25, 26, 3, 28], [29, 24, 4, 28], [2, 26, 3, 28]]) { // [x, y, rayon, bas plat]
        const dx = wrap(x - bx), dy = wrap(y - by), dyBase = wrap(y - base);
        if (dx * dx + dy * dy <= r * r && dyBase <= 0) return dyBase === 0 ? (n ? '#35206F' : '#D9F7FF') : (n ? '#4B1A72' : '#FFF7FE');
      }
      if (n && [[4, 4], [22, 17], [12, 29], [28, 6]].some(([a, b]) => a === x && b === y)) return '#FFD99A';
      return n ? '#241050' : '#BFF6FF';
    }),
    floor: pxTile(16, 8, (x, y) => y <= 5 && Math.abs(Math.hypot(x % 8 - 3.5, y - 5) - 3.5) < .5 ? (n ? '#4B1A72' : '#D9F7FF') : (n ? '#35206F' : '#FFF7FE')),
    plinthe: n ? '#4FE3FF' : '#D9F7FF', glow: n && 'rgba(79, 227, 255, .55)',
    // arc-en-ciel posé sur le coin gauche de la fenêtre, qui finit dans un nuage : à gauche de la barre du minuteur, jamais dessous
    extra: sel => `${sel}[data-saison=""] .wall::before { content: ""; position: absolute; left: calc(var(--winL) - 3.6em); top: calc(24% / .74 - 2.1em); /* .wall = 74 % de la pièce */ width: 4em; height: 2.125em;
      background: ${pxURL(32, 17, (x, y) => {
        const cl = SPR.nuage[y - 11]?.[x]; if (cl && cl !== '.') return cl === 'w' ? (n ? '#4B1A72' : '#FFF7FE') : (n ? '#35206F' : '#D9F7FF');
        const d = Math.hypot(x + .5 - 16, y + .5 - 17), b = Math.floor((16 - d) / 2);
        return d <= 16 && b < 5 ? (n ? ['#FF4FD8', '#FFC46B', '#4FE3B0', '#4FE3FF', '#8E5BB5'] : ['#FF8FE6', '#FFD99A', '#B8F5E0', '#8FF0FF', '#C9A6E4'])[b] : '';
      })} 0 0 / 100% 100%; ${n ? 'filter: drop-shadow(0 0 .3em #FF4FD8);' : ''} }`,
  }),
  cinema: n => ({ // rideaux de velours plissés avec un galon doré, moquette à losanges
    wall: `linear-gradient(${n ? '#FFC46B' : '#E8943A'} 0 0) 0 0 / 100% ${2 * PX_EM}em no-repeat, `
      + pxTile(16, 4, x => (n ? ['#201246', '#35206F', '#4B1A72', '#7A2380'] : ['#FF4FD8', '#FF8FE6', '#F4B5E8', '#FFB8EE'])[[0, 1, 1, 2, 2, 2, 3, 3, 3, 2, 2, 2, 1, 1, 1, 0][x]]),
    floor: pxTile(16, 16, (x, y) => { const d = Math.abs(x - 8) + Math.abs(y - 8); return d === 6 ? '#FFC46B' : d <= 1 || !x && !y ? (n ? '#FF4FD8' : '#4FE3FF') : (n ? '#201246' : '#4B1A72'); }),
    plinthe: '#FFC46B', glow: n && 'rgba(255, 196, 107, .5)',
  }),
  igloo: n => ({ // blocs de glace en quinconce, neige au sol
    wall: pxTile(24, 12, (x, y) => {
      const off = (y / 6 | 0) % 2 ? 12 : 0, bx = (x + off) % 24;
      if (y % 6 === 5 || bx === 23) return n ? '#201246' : '#8FF0FF';
      if (y % 6 === 0 || !bx) return n ? '#4B1A72' : '#FFF7FE';
      return n ? '#35206F' : '#D9F7FF';
    }),
    floor: pxTile(16, 8, (x, y) => hash2(x, y) % 13 === 0 ? (n ? '#4B1A72' : '#BFF6FF') : (n ? '#241050' : '#FFF7FE')),
    plinthe: n ? '#4FE3FF' : '#BFF6FF', glow: n && 'rgba(79, 227, 255, .5)',
  }),
  wagon: n => ({ // panneaux de bois moulurés sous une barre en laiton, moquette à losanges
    wall: `linear-gradient(${n ? '#FFC46B' : '#E8943A'} 0 0) 0 0 / 100% ${2 * PX_EM}em no-repeat, ` + pxTile(20, 20, (x, y) => {
      if (!x || !y) return n ? '#150B31' : '#74449B';
      if (x === 1 || y === 1) return n ? '#7A2380' : '#E7CFF5';
      if (x === 19 || y === 19) return n ? '#201246' : '#8E5BB5';
      return n ? '#35206F' : '#C9A6E4';
    }),
    floor: pxTile(12, 12, (x, y) => (x + y) % 6 === 0 || (x - y + 12) % 6 === 0 ? (n ? '#7A2380' : '#FF8FE6') : (n ? '#4B1A72' : '#F4B5E8')),
    plinthe: n ? '#FFC46B' : '#74449B', glow: n && 'rgba(255, 196, 107, .5)',
    // porte-bagages en filet de chaque côté de la fenêtre, à 15 % de la pièce (.wall = 74 %) ; valises et liseuses : ROOMS.wagon.html
    extra: sel => `${sel}[data-saison=""] .wall::before, ${sel}[data-saison=""] .wall::after { content: ""; position: absolute; top: calc(15% / .74); left: 0; width: calc(var(--winL) - 1.4em); height: ${8 * PX_EM}em;
      background: ${pxTile(24, 8, (x, y) => y === 0 || y === 4 ? (n ? '#FFC46B' : '#E8943A') : y < 4 ? ((x + y) % 4 && (x - y + 24) % 4 ? '' : n ? '#7A2380' : '#74449B') : x === 3 || x === 4 && y === 5 ? (n ? '#E8943A' : '#2D1A62') : '')} repeat-x; }
      ${sel}[data-saison=""] .wall::after { left: auto; right: 0; }`,
  }),
  cabine: n => ({ // planches peintes à l'horizontale, pont en bois, un hublot de chaque côté de la fenêtre
    wall: pxTile(32, 12, (x, y) => y % 6 === 5 ? (n ? '#110927' : '#BFF6FF') : y % 6 === 0 ? (n ? '#35206F' : '#FFF7FE') : x === (y < 6 ? 7 : 23) ? (n ? '#201246' : '#BFF6FF') : (n ? '#241050' : '#D9F7FF')),
    floor: boards(5, n ? '#2D1A62' : '#FFC46B', n ? '#150B31' : '#E8943A'), plinthe: n ? '#FFC46B' : '#E8943A', glow: n && 'rgba(255, 196, 107, .5)',
    extra: sel => `${sel}[data-saison=""] .wall::before, ${sel}[data-saison=""] .wall::after { content: ""; position: absolute; left: calc(var(--winL) - 3.4em); top: 30%; width: ${10 * 4 / 16}em; height: ${10 * 4 / 16}em;
      background: ${pxURL(10, 10, (x, y) => { const ch = SPR.hublot[y][x]; return ch === '.' ? '' : n && { b: '#241050', c: '#4FE3FF', w: '#BFF6FF' }[ch] || PXC[ch]; })} 0 0 / 100% 100%; }
      ${sel}[data-saison=""] .wall::after { left: auto; right: calc(var(--winL) - 3.4em); }`,
  }),
  chateau: n => ({ // pierres taillées en quinconce, grandes dalles, deux torches de part et d'autre de la fenêtre
    wall: pxTile(24, 12, (x, y) => {
      const row = y / 6 | 0, off = row % 2 ? 6 : 0, bx = (x + off) % 12;
      if (y % 6 === 5 || bx === 11) return n ? '#201246' : '#C9A6E4';
      if (!bx || y % 6 === 0) return n ? '#4B1A72' : '#FBE9FF'; // arête éclairée en haut à gauche
      return ((((x + off) % 24) / 12 | 0) + row) % 2 ? (n ? '#2D1A62' : '#D9BDEE') : (n ? '#35206F' : '#E7CFF5');
    }),
    floor: pxTile(32, 16, (x, y) => y % 8 === 7 || (x + ((y / 8 | 0) % 2 ? 8 : 0)) % 16 === 15 ? (n ? '#150B31' : '#C9A6E4') : (n ? '#201246' : '#D9BDEE')),
    plinthe: n ? '#FFC46B' : '#8E5BB5', glow: n && 'rgba(255, 196, 107, .5)',
    extra: sel => `${sel}[data-saison=""] .wall::before, ${sel}[data-saison=""] .wall::after { content: ""; position: absolute; left: calc(var(--winL) - 2.2em); top: 34%; width: ${5 * 4 / 16}em; height: ${10 * 4 / 16}em;
      background: ${pxURL(5, 10, (x, y) => PXC[SPR.torche[y][x]] || '')} 0 0 / 100% 100%; ${n ? 'filter: drop-shadow(0 0 .3em #FFC46B) drop-shadow(0 0 .8em #FF8FE6);' : ''} }
      ${sel}[data-saison=""] .wall::after { left: auto; right: calc(var(--winL) - 2.2em); }`,
  }),
  chalet: n => ({ // maison vue en coupe : ciel et sapins au-dessus du toit enneigé, chevrons en A, entrait au cœur gravé, murs en gros madriers
    wall: pxTile(68, 20, (x, y) => {
      const r = y / 10 | 0, j = y % 10, h = hash2(x >> 3, y);
      if (j === 9) return n ? '#201246' : '#E8943A';
      if (x === (r ? 50 : 14)) return n ? '#2D1A62' : '#F2AC52'; // bouts de madriers
      if (!j) return n ? '#4B1A72' : '#FFF0D6';
      return j === 8 || (j === 3 || j === 6) && h % 5 === 0 ? (n ? '#2D1A62' : '#FFCD84') : n ? '#35206F' : '#FFDFAC';
    }),
    floor: pxTile(44, 14, (x, y) => { const j = y % 7; return j === 6 || x === (y < 7 ? 6 : 28) ? (n ? '#150B31' : '#D98A4A') : !j ? (n ? '#4B1A72' : '#FFCD84') : (n ? '#2D1A62' : '#F7B65C'); }),
    plinthe: n ? '#FFC46B' : '#B8693F', glow: n && 'rgba(255, 196, 107, .5)',
    extra: sel => pignon(sel, 48, (m, y, x) => {
      const z = y - chaletBas(m), neige = 4 + Math.round(Math.sin(m * .42) + Math.sin(m * .17));
      if (chaletAmpoule(m, y)) return n ? '#FFD99A' : '#FF8FE6';
      if (m < 54 && [0, 1, hash2(m, 3) % 3 ? 1 : 2].includes(y - chaletGuirlande(m))) return hash2(m, y) % 3 === 0 ? (n ? '#22A783' : '#4FE3B0') : (n ? '#1B5E6B' : '#22A783');
      if (z >= 0) { // sous le chevron
        const c = CHALET_COEUR[y - 17]?.[x - 65] ?? CHALET_COEUR[y - 17]?.[x - 66];
        if (y < 16 || y > 21) return z < 1 && y < 22 ? (n ? '#201246' : '#FFCD84') : '';
        return x > 64 && x < 71 && c === 'k' ? (n ? '#FFC46B' : '#B8693F') : y === 16 ? (n ? '#7A2380' : '#FFC46B') : y === 21 ? (n ? '#150B31' : '#B8693F') : (y === 19 && hash2(x >> 2, 9) % 3 === 0) ? (n ? '#35206F' : '#D07F35') : n ? '#4B1A72' : '#E8943A';
      }
      if (z >= -7) return z === -1 ? (n ? '#150B31' : '#B8693F') : z === -7 ? (n ? '#7A2380' : '#FFC46B') : (m - 9) % 18 === 0 && z === -4 ? (n ? '#FFC46B' : '#B8693F') : z === -3 && hash2(m >> 2, 5) % 3 === 0 ? (n ? '#35206F' : '#D07F35') : n ? '#4B1A72' : '#E8943A';
      if (z >= -7 - neige) return z === -8 ? (n ? '#8E5BB5' : '#BFF6FF') : z > -9 - neige / 3 ? (n ? '#C9A6E4' : '#EFFDFF') : n ? '#E7CFF5' : '#FFFFFF';
      for (const [a, s] of [[10, 5], [22, 4], [-2, 9]]) { const dy = y - s; if (dy >= 0 && Math.abs(m - a) <= (dy % 5) * .8 + dy * .16) return dy % 5 < 1 ? (n ? '#C9A6E4' : '#FFFFFF') : n ? '#3A2A7F' : '#7EC4A8'; } // sapins enneigés
      if (hash2(m, y) % 53 === 0) return n ? '#FBE9FF' : '#FFFFFF'; // flocons
      return y < 9 ? (n ? '#110927' : '#8FF0FF') : y < 18 ? (n ? '#241050' : '#BFF6FF') : n ? '#4B1A72' : '#D9F7FF';
    }, n && ((m, y) => chaletAmpoule(m, y) ? '#FFF1C9' : '')),
  }),
  tente: n => ({ // toile rayée qui rayonne depuis le mât, galon et festons, tentures plissées et tapis cousus bord à bord
    wall: pxTile(34, 8, (x, y) => {
      const p = x % 17, k = x < 17;
      return !p ? (n ? '#201246' : '#F0B9A0') : p === 1 ? (n ? '#4B1A72' : '#FFF7FE') : p === 9 || p === 13 && y < 5 ? (n ? k ? '#2D1A62' : '#241050' : k ? '#FBD3C2' : '#FFE9CC') : n ? (k ? '#35206F' : '#2D1A62') : k ? '#FFE3D3' : '#FFF4E4';
    }),
    floor: pxTile(24, 26, (x, y) => { // bandes tissées : dents, losanges, rayures
      const c = n ? ['#4B1A72', '#7A2380', '#B0773F', '#241050'] : ['#F4B5E8', '#E86FC4', '#FFC46B', '#FFE3D3'], a = Math.abs(x % 12 - 5.5);
      if (y === 25) return n ? '#150B31' : '#C96A9A';
      if (y < 2 || y === 12 || y === 13) return y % 12 ? c[2] : c[1];
      if (y < 12) { const d = a + Math.abs(y - 6.5); return d < 2 ? c[2] : d < 4 ? c[1] : d < 5.5 ? c[3] : c[0]; }
      if (y < 20) return (y - 14) > a ? c[0] : c[3];
      return y === 20 || y === 24 ? c[1] : (x + y) % 4 < 2 ? c[2] : c[3];
    }),
    plinthe: n ? '#FFC46B' : '#C96A9A', glow: n && 'rgba(255, 196, 107, .5)',
    extra: sel => pignon(sel, 72, (m, y, x) => {
      const z = y - Math.round(tenteBord(m)), pli = Math.round(tenteBord(m - 1)) - Math.round(tenteBord(m)), i = m + 2, // pli : hauteur de la marche, pour un galon sans trou
        r = (67.5 - m) / (y + 5), k = Math.floor(Math.atan(r) * 9.2), f = i % 11 - 5, bas = tenteFeston(m), cape = Math.hypot((67.5 - m) / 17, (y - 1) / 13);
      const ray = [[n ? '#7A2380' : '#FF8FE6', n ? '#5A1E78' : '#F772D6'], [n ? '#35206F' : '#FFF0DC', n ? '#2D1A62' : '#FFE0BD']];
      if (cape < 1) return cape > .9 ? (n ? '#FFC46B' : '#E8943A') : n ? '#2D1A62' : '#FFF4E4'; // couronne unie au sommet, derrière le minuteur
      if (m > 65) return m === 66 ? (n ? '#201246' : '#E8943A') : n ? '#4B1A72' : '#FFC46B'; // mât
      if (z < -1) { if (!n && TENTE_ETOILES.some(([a, c]) => Math.abs(m - a) + Math.abs(y - c) <= 1)) return '#FFC46B'; const u = Math.atan(r) * 9.2 - k; return ray[k % 2][u > .78 ? 1 : 0]; }
      if (z < Math.max(1, pli)) return n ? '#FFC46B' : '#E8943A'; // galon
      if (y < bas) return y >= Math.min(bas - 1, tenteFeston(m - 1), tenteFeston(m + 1)) ? (n ? '#FFC46B' : '#E8943A') : !f && z > 2 && z < 6 ? (n ? '#FFD99A' : '#FFF7FE') : Math.floor(i / 11) % 2 ? (n ? '#7A2380' : '#FF8FE6') : n ? '#4B1A72' : '#FFF0DC';
      return y === bas ? (n ? '#201246' : '#F0B9A0') : '';
    }, n && ((m, y) => TENTE_ETOILES.some(([a, c]) => Math.abs(m - a) + Math.abs(y - c) <= 1) ? '#FFD99A' : '')),
  }),
  mansarde: n => ({ // toit brisé : lucarnes en biais dans le brisis, corniche, papier à petits lys, lambris mouluré, point de Hongrie
    wall: pxTile(34, 18, (x, y) => { // lambris
      const p = x % 34;
      if (y < 2) return y ? (n ? '#201246' : '#C9A6E4') : n ? '#8E5BB5' : '#FFFFFF';
      if (p < 3 || p > 30 || y < 5 || y > 14) return n ? '#35206F' : '#FFF7FE';
      if (p === 3 || y === 5) return n ? '#201246' : '#D9BDEE';
      if (p === 30 || y === 14) return n ? '#4B1A72' : '#FFFFFF';
      return n ? '#2D1A62' : '#F6EAFB';
    }).replace(' 0 0 /', ' 0 100% /').replace(/$/, ' repeat-x, ') + pxTile(20, 24, (x, y) => {
      const dx = Math.abs(x % 10 - 5), k = (x / 10 | 0) * 12, j = (y + k) % 24 - 6;
      if (x % 10 === 0) return n ? '#2D1A62' : '#CDEFFA'; // rayure fine
      return j === 0 && !dx || j === 1 && dx <= 1 || j === 2 && (dx === 2 || !dx) || j === 3 && dx <= 1 || j === 4 && !dx ? (n ? '#A8339B' : '#A6DDF0') : n ? '#241050' : '#E4F8FF';
    }),
    floor: pxTile(28, 24, (x, y) => { // point de Hongrie
      const p = x % 14, v = (y + (x < 14 ? p : 13 - p)) % 24, l = v / 6 | 0;
      return !p || v % 6 === 0 ? (n ? '#150B31' : '#D98A4A') : v % 6 === 1 ? (n ? '#4B1A72' : '#FFDFAC') : n ? ['#2D1A62', '#35206F', '#2D1A62', '#241050'][l] : ['#FFC46B', '#FFCD84', '#F7B65C', '#FFD08C'][l];
    }),
    plinthe: n ? '#4FE3FF' : '#FFFFFF', glow: n && 'rgba(79, 227, 255, .5)',
    extra: sel => pignon(sel, 62, (m, y, x) => {
      const z = y - mansardeBord(m), h = m > 40 ? 1 : 1.5;
      if (z >= 3 * h) return '';
      if (z >= 0) return z < h ? (n ? '#8E5BB5' : '#FFFFFF') : z < 2 * h ? (n ? '#4B1A72' : '#E7CFF5') : n ? '#201246' : '#C9A6E4'; // corniche moulurée
      const u = m + (y - 7) / 1.2, dx = u - 15, dy = y - 7; // lucarne : penchée comme le brisis
      if (dx >= -2 && dx < 23 && dy >= -2 && dy < 21) {
        if (dx < 0 || dx >= 21 || dy < 0 || dy >= 19) return dy === 20 || dx >= 22 ? (n ? '#201246' : '#8E5BB5') : n ? '#C9A6E4' : '#FFFFFF';
        if (dy === 9 || dx >= 10 && dx < 11) return n ? '#C9A6E4' : '#FFFFFF';
        if (n && x < 68 && Math.hypot(m - 26, y - 11.5) < 3.4 && Math.hypot(m - 27.6, y - 10.5) > 2.7) return '#FFF1C9'; // lune à gauche
        const toit = [2, 2, 5, 5, 2, 2, 3, 4, 5, 6, 5, 4, 3, 2, 6, 6, 2, 2, 3, 3, 4, 4, 3, 3, 2][m] ?? 2; // toits et cheminées
        if (x > 67 && y > 12 && Math.abs(m - 15) <= (y < 19 ? 0 : y < 23 ? 1 : 2) && !(y > 23 && m === 15)) return n ? (y % 3 ? '#FFC46B' : '#FFF1C9') : '#8E5BB5'; // la tour, à droite
        if (y > 25 - toit) return n ? ((m * 3 + y) % 7 === 0 ? '#FFC46B' : '#150B31') : (y > 26 - toit ? '#A98FD0' : '#8E5BB5');
        if (!n && (x < 68 ? [[24, 13, 4], [28, 12, 3]] : [[23, 13, 4], [27, 12, 3]]).some(([a, b, c]) => Math.abs(m - a) <= c && y <= b + 1 && y >= b - (c - Math.abs(m - a)) / 2)) return '#FFFFFF';
        return y < 12 ? (n ? '#110927' : '#8FF0FF') : y < 18 ? (n ? '#241050' : '#BFF6FF') : n ? '#4B1A72' : '#FFD9F5';
      }
      if (y === 3 && m < 41) return n ? '#4B1A72' : '#C9A6E4'; // pli du toit
      return y < 3 || m > 40 ? (n ? '#201246' : '#F3E4FA') : (Math.floor(u) % 12 === 7 ? (n ? '#241050' : '#D9BDEE') : n ? '#2D1A62' : '#E7CFF5');
    }, n && ((m, y, x) => MANSARDE_ETOILES.some(([a, b]) => a === m && b === y && (x > 67 || Math.hypot(m - 26, y - 11.5) > 5)) ? '#FFFFFF' : '')),
  }),
  sorciere: n => ({ // papier peint de sorcière sous un toit de planches tordues
    wall: pxTile(40, 40, (x, y) => {
      for (const [a, b, rows] of SORCIERE_PAPIER) { const ch = rows[y - b]?.[x - a]; if (ch && ch !== '.') return (n ? { m: '#4B1A72', h: '#4B1A72', r: '#7A2380', p: '#8E5BB5', k: '#7A2380' } : { m: '#D9BDEE', h: '#C9A6E4', r: '#FF8FE6', p: '#FFF7FE', k: '#C9A6E4' })[ch]; }
      return [[15, 8], [35, 16], [16, 33], [36, 36], [1, 16]].some(([a, b]) => Math.abs(x - a) + Math.abs(y - b) < (a % 2 ? 2 : 1)) ? (n ? '#8E5BB5' : '#FFFFFF') : n ? '#241050' : '#EFDDFA';
    }),
    floor: boards(6, n ? '#201246' : '#C9A6E4', n ? '#110927' : '#A87CCB'), plinthe: n ? '#4FE3B0' : '#8E5BB5', glow: n && 'rgba(79, 227, 176, .5)',
    extra: sel => pignonCSS(sel, 66, (u, y) => {
      const yr = SORCIERE_TOIT[u + 80], d = yr - y;
      if (d > 0) {
        if (d <= 4) return d === 1 ? (n ? '#FF4FD8' : '#5A3285') : d === 4 ? (n ? '#8E5BB5' : '#A87CCB') : (n ? '#4B1A72' : '#74449B'); // la poutre de rive, liseré néon la nuit
        const e = Math.abs(u - 4) * (u < 4 ? .62 : .7) - y + 200, w = Math.sin(u * .05) * .84, k = Math.floor((e + w) / 7), q = Math.floor(e + w - k * 7), j = (u + 200 + k * 23) % 34; // planches droites, coupées de travers par la rive
        if (!q || j === 0) return n ? '#110927' : '#8E5BB5';
        if ((j === 2 || j === 32) && q === 3) return n ? '#7A2380' : '#74449B'; // clous
        return hash2(u >> 3, k * 7 + q) % 9 === 0 ? (n ? '#2D1A62' : '#B690D6') : [n ? '#201246' : '#C9A6E4', n ? '#1B0E3D' : '#D2B2E9', n ? '#241050' : '#BF99DD'][hash2(k, (u + 200 + k * 23) / 34 | 0) % 3];
      }
      for (const [a, l, rows] of SORCIERE_HERBES) { // les bouquets
        const t = y - SORCIERE_TOIT[a + 80]; if (u === a && t >= 0 && t < l) return '#8E5BB5';
        const ch = rows[t - l]?.[u - a + 3]; if (ch && ch !== '.') return { t: '#8E5BB5', r: { '-41': '#FF4FD8', '-24': '#FFC46B', 23: '#4FE3FF' }[a], a: n ? '#22A783' : '#4FE3B0', b: a === -24 && n ? '#4FE3B0' : '#22A783', f: a === 23 ? (n ? '#FF8FE6' : '#FF4FD8') : n ? '#C9A6E4' : '#8E5BB5' }[ch];
      }
      const c = 72 - Math.abs(u), h = y - 45; // une toile d'araignée dans le coin droit
      if (c >= 0 && h >= 0 && u > 0) { const r = Math.hypot(c, h), an = Math.atan2(h, c) / (Math.PI / 2) * 4; if (r < 18 && (Math.abs(an - Math.round(an)) * r < .9 || Math.abs((r + Math.abs(an - Math.round(an)) * 3) % 5 - 4) < .5)) return n ? '#5B3A93' : '#C9A6E4'; }
      return '';
    }),
  }),
  clocher: n => ({ // pierre claire, charpente en bois et le cadran autour de la fenêtre
    wall: pxTile(48, 30, (x, y) => {
      const r = y / 10 | 0, xx = (x + r * 9) % 48, b = xx < 14 ? 0 : xx < 34 ? 1 : 2, x0 = [0, 14, 34][b];
      if (y % 10 === 9 || xx === [13, 33, 47][b]) return n ? '#201246' : '#E0C8F0';
      if (y % 10 === 0 || xx === x0) return n ? '#4B2F86' : '#FFFFFF';
      return hash2(x >> 1, y) % 23 === 0 ? (n ? '#2D1A62' : '#EBD9F7') : [n ? '#35206F' : '#FBE9FF', n ? '#2D1A62' : '#FFF1EA', n ? '#3A2476' : '#F5E6FD'][(r * 2 + b) % 3];
    }),
    floor: boards(8, n ? '#2D1A62' : '#FFD99A', n ? '#150B31' : '#E8943A'), plinthe: n ? '#FFC46B' : '#E8943A', glow: n && 'rgba(255, 196, 107, .5)',
    extra: sel => pignonCSS(sel, 62, (u, y) => {
      const d = clocherToit(u) - y, a = Math.abs(u + .5), W = n ? ['#4B1A72', '#7A2380', '#2D1A62'] : ['#FFC46B', '#FFD99A', '#E8943A'];
      if (y < 6 && a < 15 - y * .4) return y === 5 ? W[2] : y === 0 ? W[0] : n ? '#35206F' : '#FFD99A'; // la poutre faîtière, unie : le nom de la phase s'écrit dessus
      if (d > 0) {
        if (d <= 6) return d === 1 || d === 6 ? W[2] : d === 5 ? (n ? '#FFC46B' : W[1]) : W[0]; // l'arbalétrier
        const s = Math.round(a * .82 + y * .57) % 15; // chevrons, puis voliges entre eux
        return s < 4 ? (s === 0 ? W[1] : s === 3 ? W[2] : W[0]) : d % 6 === 0 ? (n ? '#110927' : '#C9A6E4') : n ? '#201246' : '#E7CFF5';
      }
      const r = Math.hypot(a - 47, y - 58); // aisseliers courbes, sur un corbeau de pierre
      if (a >= 63 && y >= 54) return y === 54 ? (n ? '#8E5BB5' : '#FFF7FE') : a - 63 > (y - 54) * .8 ? (n ? '#4B1A72' : '#C9A6E4') : '';
      if (a >= 64) return a < 65 ? W[2] : W[0];
      if (a > 47 && r > 15 && r < 19 && y < 54) return r < 16 ? W[2] : r > 18 ? W[1] : W[0];
      return '';
    }) + `${pignonSel(sel)}::before { content: ""; position: absolute; left: 50%; top: calc(41.5% / .74); transform: translate(-50%, -50%); width: calc(${84 * PX_EM}em * var(--k, 1)); height: calc(${84 * PX_EM}em * var(--k, 1));
      background: ${pxURL(84, 84, (x, y) => { // le cadran : cercle de fer et de laiton, verre dépoli, douze traits
        const dx = x - 41.5, dy = y - 41.5, r = Math.hypot(dx, dy), h = Math.round(Math.atan2(dy, dx) / (Math.PI / 6)), a = h * Math.PI / 6, off = Math.abs(dy * Math.cos(a) - dx * Math.sin(a));
        if (r > 41.8) return '';
        if (r > 40.5) return n ? '#E8943A' : '#8E5BB5';
        if (r > 38) return n ? '#FFC46B' : r > 39.5 ? '#E8943A' : '#FFC46B';
        if (r > 37) return n ? '#7A2380' : '#8E5BB5';
        if (r > 27.5 && r < 35 && off < (h % 3 ? 1.1 : 2.2)) return n ? '#FFD99A' : '#74449B';
        if (r > 25 && r < 26) return n ? '#8E5BB5' : '#C9A6E4';
        const k = Math.min(3, (y + (x + y) % 2 * 4) / 21 | 0); return (n ? ['#35206F', '#4B1A72', '#5E1F7B', '#7A2380'] : ['#BFF6FF', '#D9F7FF', '#ECFBFF', '#FFF7FE'])[k];
      })} 0 0 / 100% 100%; image-rendering: pixelated; ${n ? 'filter: drop-shadow(0 0 .5em rgba(255, 196, 107, .55));' : ''} }`,
  }),
  pagode: n => { // papier de riz, claustras au bas du mur, poteaux laqués et toit aux bords relevés
    const W = n ? ['#7A2380', '#FF4FD8', '#4B1A72'] : ['#FF6FDD', '#FFB8EE', '#C23FB0'], B = n ? ['#4B1A72', '#7A2380'] : ['#FFC46B', '#FFD99A'];
    return {
      wall: `${pxURL(24, 24, (x, y) => { // claustra : des barreaux et des traverses décalées entre deux lisses
        if (y < 2 || y > 21) return y === 0 || y === 22 ? B[1] : B[0];
        return x % 6 === 0 || (y - 2) % 10 === (x % 12 < 6 ? 2 : 7) ? B[0] : (x % 6 === 1 || (y - 2) % 10 === (x % 12 < 6 ? 3 : 8)) ? (n ? '#110927' : '#F1DFF9') : n ? '#201246' : '#FFF7FE';
      })} 0 100% / ${24 * PX_EM}em ${24 * PX_EM}em repeat-x, ` + pxTile(32, 32, (x, y) => { // des fleurs de prunier
        for (const [a, b] of [[8, 9], [24, 25]]) { const dx = Math.abs(x - a), dy = Math.abs(y - b); if (!dx && !dy) return '#FFC46B'; if (dx + dy === 1) return n ? '#7A2380' : '#FF8FE6'; if (dx === 1 && dy === 1 || dx + dy === 2) return n ? '#4B1A72' : '#F9CFF3'; }
        return n ? '#2D1A62' : '#FBE9FF'; }),
      floor: boards(7, n ? '#35206F' : '#F4B5E8', n ? '#7A2380' : '#E58FD4'), plinthe: n ? '#FF4FD8' : '#C23FB0', glow: n && 'rgba(255, 79, 216, .55)',
      extra: sel => pignonCSS(sel, 36, (u, y) => {
        const a = Math.abs(u + .5), d = pagodeToit(a) - y, th = 15 - Math.max(0, a - 54) * .55; // th = épaisseur du toit, plus mince au bout
        if (d <= 0) return '';
        const calme = a + (u + y & 1) * 6 < 22; // au milieu, des tons doux : le minuteur s'écrit dessus
        if (calme && d > 2 && d <= th - 1.6) return d < 9 ? ((a + 1 | 0) % 6 < 4 && d !== 7 ? (n ? '#4B1A72' : '#FFB8EE') : n ? '#35206F' : '#F4B5E8') : (a | 0) % 5 === 4 ? (n ? '#2D1A62' : '#D9BDEE') : n ? '#35206F' : '#EFDDFA';
        if (d <= 2) return n ? '#FFC46B' : d === 1 ? '#E8943A' : '#FFC46B'; // la rive dorée
        if (d <= 6) return (a + 1 | 0) % 6 < 4 ? (d === 6 ? W[2] : (a + 1 | 0) % 6 === 0 ? W[1] : W[0]) : n ? '#150B31' : '#8E5BB5'; // chevrons laqués
        if (d <= 8) return d === 7 ? W[2] : W[0];
        if (d <= th) return d > th - 1.6 ? (n ? (calme ? '#7A2380' : '#FF4FD8') : calme ? '#C9A6E4' : '#8E5BB5') : (a | 0) % 5 === 4 ? (n ? '#201246' : '#A87CCB') : (a | 0) % 5 === 1 ? (n ? '#7A2380' : '#FBE9FF') : n ? '#4B1A72' : '#D9BDEE'; // tuiles rondes et faîtage
        return y % 14 === 3 || (a + 3 | 0) % 14 === 0 ? (n ? '#2D1A62' : '#D9BDEE') : (y % 14 === 4 || (a + 3 | 0) % 14 === 1) ? (n ? '#110927' : '#FFFFFF') : n ? '#1B0E3D' : '#F1DFF9'; // plafond à caissons
      }) + `${pignonSel(sel)}::before { content: ""; position: absolute; inset: 0 auto 0 50%; transform: translateX(-50%); width: calc(${92 * PX_EM}em * var(--k, 1));
        background: ${pxURL(92, 1, x => { const e = Math.min(x, 91 - x); return e > 4 ? '' : (x < 46 ? e : 4 - e) === 1 ? W[1] : (x < 46 ? e : 4 - e) === 4 ? W[2] : W[0]; })} 0 0 / 100% 100%; image-rendering: pixelated; }`,
    };
  },
  rotonde: n => ({ // un dôme de verre à nervures, du lierre sur l'arc et un jardin au pied de la verrière
    wall: pxTile(32, 20, (x, y) => { const r = y / 10 | 0, xx = (x + r * 16) % 32; return y % 10 === 9 || xx === 31 ? (n ? '#201246' : '#D9BDEE') : y % 10 === 0 || xx === 0 ? (n ? '#4B2F86' : '#FFFFFF') : n ? '#2D1A62' : '#F5E6FD'; }),
    floor: pxTile(24, 24, (x, y) => { const d = Math.abs(x - 11.5) + Math.abs(y - 11.5); return d > 11 && d < 13 ? (n ? '#4B1A72' : '#D9BDEE') : d < 3 ? (n ? '#22A783' : '#4FE3B0') : d < 12 ? (n ? '#201246' : '#FBE9FF') : n ? '#2D1A62' : '#EFDDFA'; }),
    plinthe: n ? '#4FE3B0' : '#22A783', glow: n && 'rgba(79, 227, 176, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), r = Math.hypot(a, y - 68), an = Math.atan2(a, 68 - y), G = n ? ['#4FE3B0', '#22A783', '#17705F'] : ['#8BEBC4', '#4FCB9C', '#22A783'];
      const lierre = r - 66 - 3 * Math.sin(an * 17 + (u > 0 ? 2 : 0)) - 2 * Math.sin(an * 41); // le feuillage qui déborde de l'arc
      if (r >= 65 && lierre < 2 && an > .5) { const h = hash2(u >> 1, y >> 1); return h % 17 === 0 ? (n ? '#FF4FD8' : '#FF8FE6') : G[lierre > 0 ? 2 : h % 3]; }
      if (r >= 67) return '';
      if (r >= 61.5) return r > 66 ? (n ? '#150B31' : '#8E5BB5') : r > 64.5 ? (n ? '#FF8FE6' : '#FFFFFF') : r > 62.5 ? (n ? '#7A2380' : '#E7CFF5') : (n ? '#4B1A72' : '#B690D6');
      // les plantes au pied du dôme
      const f1 = 63 - (a > 36 ? 9 : 0) * Math.min(1, (a - 36) / 8) + 2.4 * Math.sin(u * .55) + 1.6 * Math.sin(u * 1.27), f2 = f1 - 5 - 2.5 * Math.sin(u * .31 + 1);
      if (y > f1) { const h = hash2(u >> 1, (y >> 1) + 50); return h % 13 === 0 ? ['#FF4FD8', '#FFC46B', '#FF8FE6'][h % 3] : y - f1 < 1.5 ? G[0] : G[h % 4 ? 1 : 2]; }
      if (y > f2 && a > 34) return n ? '#17705F' : '#8BD9BE';
      const h = 68 - y, m = Math.sqrt(Math.max(0, 61.5 ** 2 - h * h)), doux = a < 24 && y < 22; // doux : le minuteur s'écrit dessus
      const nerv = [.383, .707, .924].some(k => Math.abs(a - k * m) < .62) || a < .7, cercle = [22, 39, 55].some(v => Math.abs(y - v - (a / 62) ** 2 * -4) < .6);
      if (y < 22 && r > 59.5) return n ? '#4B1A72' : '#D9F7FF';
      if (!doux && (nerv || cercle)) return n ? '#7A2380' : '#FFFFFF';
      if (n) { if ((u - 47) ** 2 + (y - 32) ** 2 < 20 && (u - 49) ** 2 + (y - 30) ** 2 > 15) return '#FFF7FE'; return !doux && hash2(u, y) % 47 === 0 ? ['#FFF7FE', '#BFF6FF', '#FFD99A'][hash2(y, u) % 3] : y < 16 ? '#1A0E3B' : y < 34 ? '#241050' : y < 50 ? '#35206F' : '#4B1A72'; }
      if (!doux && (u + y * 2 + 300) % 46 < 5) return '#ECFBFF'; // reflets
      return y < 20 ? '#BFF6FF' : y < 38 ? '#CDF8FF' : y < 52 ? '#D9F7FF' : '#FBE9FF';
    }),
  }),
  terrier: n => ({ // une galerie ronde sous la terre : arceau de bois, murs à la chaux, racines, carottes et petits cailloux
    wall: pxTile(28, 28, (x, y) => { for (const [a, b] of [[7, 7], [21, 21]]) { const dx = Math.abs(x - a), dy = y - b; if (dy >= -2 && dy < 0 && dx < 3 + dy + (dy === -1 ? 1 : 0)) return dx === 1 && dy === -1 ? (n ? '#FFD99A' : '#FFF7FE') : n ? '#7A2380' : '#FFB3C7'; if (dy >= 0 && dy < 2 && !dx) return n ? '#4B1A72' : '#F2CFA8'; } return hash2(x, y) % 41 === 0 ? (n ? '#35206F' : '#FFE8C9') : n ? '#2D1A62' : '#FFF3E0'; }),
    floor: boards(7, n ? '#3A1C5E' : '#F0B87A', n ? '#201246' : '#C97F4E'), plinthe: n ? '#FFC46B' : '#A8603F', glow: n && 'rgba(255, 196, 107, .45)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), r = y < 46 ? Math.hypot(a, (y - 46) * 1.32) : a - (y - 46) ** 2 * -.004, W = n ? ['#7A3E6E', '#A8487F', '#4B1A72', '#FFC46B'] : ['#E8A25C', '#FFC98A', '#A8603F', '#FFE3B0'];
      if (r < 58) { // lambris au bas du mur
        if (y < 58 || r > 56.5) return r > 56.5 ? (n ? '#201246' : '#F2D3B0') : '';
        return y === 58 ? W[1] : y === 59 ? W[2] : (u + 80) % 8 === 0 ? W[2] : (u + 80) % 8 === 1 ? W[1] : W[0];
      }
      if (r < 65) { const an = y < 46 ? Math.atan2((46 - y) * 1.32, a) * 62 : 46 - y; return r < 59 ? W[2] : (an + 200) % 13 < 1 ? W[2] : r < 60.2 ? (n ? W[3] : W[3]) : r > 64 ? W[2] : hash2(an >> 2, r | 0) % 6 === 0 ? W[1] : W[0]; }
      const T = n ? ['#3B1B52', '#2C1444', '#4E2766'] : ['#9C6070', '#875062', '#B07482'];
      for (const [cx, cy, len, w] of [[57, 0, 14, 3], [67, 0, 18, 3.4]]) { // les carottes qui poussent au plafond
        const k = w * (1 - (y - cy) / len) ** .7, dx = u + .5 - (u < 0 ? -cx - 3 : cx); if (y < len && Math.abs(dx) < k) return y % 4 === 1 && dx < 0 ? '#D9692E' : dx > k * .3 ? '#E8803A' : '#FFA347'; }
      for (const [cx, cy, rx, ry] of [[-52, 7, 3, 2], [51, 6, 2.4, 1.8], [-66, 30, 2.6, 2], [66, 33, 2.6, 2.2], [-67, 50, 2, 3], [68, 62, 2, 2.4]]) { const q = ((u - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; if (q < 1) return y < cy ? (n ? '#8E5BB5' : '#F5E6FD') : n ? '#5B3A93' : '#D9BDEE'; }
      if (a > 60 && Math.abs(a - 71 + Math.sin(y * .35) * 3 + y * .1) < .8 && y > 20 && y < 60) return n ? '#A8487F' : '#E8B98A'; // une racine
      return T[hash2(u >> 1, y >> 1) % 11 === 0 ? 2 : hash2((u + (y >> 2) * 3) >> 3, y >> 2) % 3 === 0 ? 1 : 0];
    }),
  }),
  cristal: n => ({ // une géode : le mur est taillé en losange à facettes, la roche tout autour porte des cristaux
    wall: pxTile(40, 40, (x, y) => { const i = (x + (y >> 3) * 7) >> 3, h = hash2(i % 5, y >> 3), q = ((x + (y >> 3) * 7) & 7) + (y & 7); return q < 2 ? (n ? '#4B2F86' : '#D2B2E9') : q > 11 ? (n ? '#150B31' : '#A277C8') : [n ? '#241050' : '#B690D6', n ? '#201246' : '#AF86D2', n ? '#2D1A62' : '#BF99DD'][h % 3]; }),
    floor: pxTile(32, 16, (x, y) => { const d = Math.abs(x - 15.5) / 2 + Math.abs(y - 7.5); return d > 7 && d < 8.2 ? (n ? '#4FE3FF' : '#FFFFFF') : d < 7.6 ? (x < 16 ? (n ? '#35206F' : '#E7CFF5') : n ? '#2D1A62' : '#DCC2F1') : (x + 16) % 32 < 16 ? (n ? '#241050' : '#D9F7FF') : n ? '#201246' : '#C8EFFB'; }),
    plinthe: n ? '#4FE3FF' : '#8E5BB5', glow: n && 'rgba(79, 227, 255, .6)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), d = losange(a, y), g = u < 0;
      if (d < 1) {
        const px = (1 - d) * 35; // épaisseur en pixels depuis le bord
        if (px < 1) return n ? '#FFFFFF' : '#8E5BB5'; if (px < 2) return n ? '#4FE3FF' : '#FFFFFF';
        const haut = y < 41, B = n ? ['#7A2380', '#4B1A72', '#35206F', '#5E1F7B', '#2D7FB5', '#241050'] : ['#FFFFFF', '#FFB8EE', '#D9BDEE', '#F4B5E8', '#8FF0FF', '#C9A6E4'];
        if (px < 8) { const c = a / 66 > .5; return px > 7 ? (n ? '#FF8FE6' : '#FFFFFF') : B[haut ? (g ? (c ? 4 : 0) : c ? 3 : 1) : g ? (c ? 3 : 2) : c ? 5 : 2]; } // la couronne taillée
        if (a > 36) return (y - 41) * (g ? 1 : -1) > 0 ? (n ? '#4B1A72' : '#E7CFF5') : n ? '#35206F' : '#D9F7FF'; // facettes de côté
        const v = Math.abs(a - (y - 8) * 1.1); return y > 8 && y < 24 && v < .7 && a > 12 ? (n ? '#7A2380' : '#FFFFFF') : a > (y - 8) * 1.1 ? (n ? '#2D1A62' : '#FBE9FF') : n ? '#241050' : '#FFF7FE';
      }
      for (const c of GEODE) { const e = cristalPx(a, y, c); if (e >= 0) return (n ? [['#FFFFFF', '#4FE3FF', '#2D7FB5'], ['#FFFFFF', '#FF4FD8', '#7A2380'], ['#FFFFFF', '#B07AF0', '#5B2E96']] : [['#FFFFFF', '#8FF0FF', '#4FCBE8'], ['#FFFFFF', '#FF8FE6', '#D95FC4'], ['#FFFFFF', '#D9BDEE', '#A277C8']])[c[5]][e]; }
      return d < 1.05 ? (n ? '#110927' : '#8E5BB5') : '';
    }) + (n ? ` ${pignonSel(sel)}::after { filter: drop-shadow(0 0 .3em rgba(79, 227, 255, .5)); }` : ''),
  }),
  artDeco: n => ({ // un grand losange doré, des filets en écho dans les coins et un soleil levant de chaque côté
    wall: pxTile(8, 8, () => n ? '#241050' : '#FFF1DE'),
    floor: pxTile(28, 28, (x, y) => { const d = Math.abs(x - 13.5) + Math.abs(y - 13.5); return Math.abs(d - 13.5) < .8 ? (n ? '#FFC46B' : '#E8A94E') : d < 13.5 ? (n ? '#4B1A72' : '#7A4FA8') : n ? '#201246' : '#FBE9FF'; }),
    plinthe: n ? '#FFC46B' : '#E8943A', glow: n && 'rgba(255, 196, 107, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), d = (losange(a, y) - 1) * 35, O = n ? '#FFC46B' : '#E8A94E', o = n ? '#E8943A' : '#C97F2E', F = n ? ['#241050', '#35206F', '#4B1A72', '#7A2380'] : ['#FFF1DE', '#FFE3C2', '#F4B5E8', '#8E5BB5'];
      if (d < -6) return a > 38 && d < -9 && (d | 0) % 4 === 0 ? (n ? '#4B1A72' : '#FFDDB0') : ''; // filets discrets
      if (d < -5) return O; if (d < -2) return F[2]; if (d < 0) return d < -1 ? O : o;
      if (d < 7) return F[3]; if (d < 8) return O; if (d < 11) return F[0]; if (d < 12) return O; // les filets en écho
      const x = 70 - a, z = y < 41 ? y + 2 : 74 - y, r = Math.hypot(x, z), an = Math.atan2(z, x) / (Math.PI / 2); // l'éventail de chaque coin
      if (r > 27) return F[1]; if (r > 25.5) return O;
      if (r < 6) return r > 4.6 ? o : O;
      const k = an * 6 % 1; return k < .16 ? O : r > 19 && Math.hypot((k - .58) * r * .26, r - 21) < 2 ? (n ? '#FF4FD8' : '#FF8FE6') : F[(an * 6 | 0) % 2 ? 2 : 3];
    }),
  }),
  pyramide: n => ({ // la grande galerie : des assises de pierre en encorbellement et un mur peint de hiéroglyphes
    wall: pxTile(60, 24, (x, y) => { const i = x / 10 | 0, r = y / 12 | 0, g = PYRA_GLYPHES[(i + r * 2) % 6], ch = g[y % 12 - 3]?.[x % 10 - 2]; return ch && ch !== '.' ? (ch === 'o' ? (n ? '#FF4FD8' : '#F08BB8') : n ? '#4FB8D8' : '#D9A96B') : y % 12 === 0 ? (n ? '#4B1A72' : '#F2D0A0') : n ? '#2D1A62' : '#FFEFD2'; }),
    floor: pxTile(40, 20, (x, y) => { const r = y / 10 | 0, xx = (x + r * 13) % 40, b = xx < 22 ? 0 : 1; return y % 10 === 9 || xx === 21 || xx === 39 ? (n ? '#150B31' : '#D99A5B') : y % 10 === 0 ? (n ? '#4B2F86' : '#FFE3B0') : hash2(x, y) % 19 === 0 ? (n ? '#2D1A62' : '#EDB878') : b ? (n ? '#35206F' : '#FFD08A') : n ? '#2D1A62' : '#F9C67F'; }),
    plinthe: n ? '#FFC46B' : '#C97F4E', glow: n && 'rgba(255, 196, 107, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), w = pyraDemi(y), s = Math.floor(y / 9), v = y % 9;
      if (a < 22 && y < 18) return y === 0 ? '' : n ? '#2D1A62' : '#FFEFD2'; // uni : le minuteur s'écrit ici
      if (a < w) return v === 0 && a > w - 10 && y > 0 ? (n ? '#110927' : '#D9A96B') : v < 3 && a > w - 10 && y > 2 ? (n ? '#201246' : '#F2D0A0') : ''; // l'ombre sous chaque marche
      const l = a - w, j = (a + s * 11) % 24, P = n ? ['#5B3A93', '#3A2476', '#2D1A62', '#150B31'] : ['#FFE3B0', '#F9C67F', '#EDB064', '#C98544'];
      if (l < 1) return n ? '#FFC46B' : P[0]; // l'arête
      if (v === 8) return l < 10 ? (n ? '#A8487F' : '#B5703A') : P[3];
      if (j < 1) return P[3]; if (v === 0) return P[0];
      if (l < 9 && v > 2 && v < 6) return (a + v) % 4 < 2 ? (n ? '#4FE3FF' : '#6FCFE0') : (n ? '#7A2380' : '#F2A2D0'); // la frise peinte au bord des marches
      return hash2(u, y) % 23 === 0 ? P[2] : P[hash2((a + s * 11) / 24 | 0, s) % 3 === 0 ? 2 : 1];
    }),
  }),
  nef: n => ({ // un arc brisé et ses nervures, deux rosaces de verre et des colonnes de pierre lilas
    wall: pxTile(24, 24, (x, y) => { const dx = Math.abs(x - 11.5), dy = Math.abs(y - 11.5); return dx < 1 && dy < 4 || dy < 1 && dx < 4 || dx + dy < 2.5 ? (n ? '#35206F' : '#EADBFA') : n ? '#241050' : '#F8EDFF'; }),
    floor: pxTile(32, 32, (x, y) => { const c = ((x >> 4) + (y >> 4)) % 2, u = x & 15, v = y & 15; return !u || !v ? (n ? '#110927' : '#C9A6E4') : u === 1 || v === 1 ? (n ? '#4B2F86' : '#FFFFFF') : c ? (n ? '#35206F' : '#E7CFF5') : n ? '#201246' : '#FFF7FE'; }),
    plinthe: n ? '#FF4FD8' : '#A277C8', glow: n && 'rgba(255, 79, 216, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), o = ogive(a, y), P = n ? ['#8E5BB5', '#5B3A93', '#3A2476', '#201246'] : ['#FFFFFF', '#E7CFF5', '#D2B2E9', '#A277C8'];
      if (o < -3) return '';
      if (o < 0) return o < -2 ? (n ? '#FF4FD8' : '#C9A6E4') : P[1]; if (o < 1) return P[3];
      if (o < 5) return o < 2 ? P[0] : o > 4 ? P[3] : P[1];
      if (a > 57 && y > 33) { // la colonne, son chapiteau et sa base
        if (y < 40) return y === 34 ? P[0] : y === 39 ? P[3] : (a | 0) % 4 === 0 ? P[3] : y < 36 ? P[1] : P[2];
        if (y > 66) return y === 67 ? P[0] : P[2];
        const k = (a - 57) % 6; return k < 1 ? P[3] : k < 2.2 ? P[0] : k > 4.6 ? P[2] : P[1];
      }
      const dx = a - 54, dy = y - 13, r = Math.hypot(dx, dy), k = Math.atan2(dy, dx) / (Math.PI / 4) + 4; // la rosace
      if (r < 11.5) {
        if (r > 10.4) return P[3]; if (r > 9) return P[0];
        if (r < 2.6) return r > 1.8 ? P[3] : '#FFC46B';
        const q = Math.abs(k % 1 - .5); if (q > .5 - 1 / r / 1.2 || Math.abs(r - 6.2) < .5) return n ? '#110927' : '#7A5FB0';
        return (r > 6.2 ? ['#FF4FD8', '#4FE3FF'] : ['#FFC46B', '#B07AF0'])[(k | 0) % 2];
      }
      const j = y % 9, x = (a + (y / 9 | 0) * 9) % 18; return j === 8 || x < 1 ? P[3] : j === 0 ? P[0] : P[hash2(x / 18 | 0, y / 9 | 0) % 2 + 1];
    }) + (n ? ` ${pignonSel(sel)}::after { filter: drop-shadow(0 0 .25em rgba(255, 79, 216, .45)); }` : ''),
  }),
  porteLune: n => ({ // une porte ronde dans un mur d'enceinte, le jardin derrière et des bambous peints
    wall: pxTile(8, 8, () => n ? '#241050' : '#F5E6FD'),
    floor: pxTile(36, 24, (x, y) => { const r = y / 12 | 0, xx = (x + r * 18) % 36; return y % 12 === 11 || xx === 35 ? (n ? '#110927' : '#B690D6') : y % 12 === 0 || !xx ? (n ? '#4B2F86' : '#F5E6FD') : hash2(x, y) % 29 === 0 ? (n ? '#4B1A72' : '#C9A6E4') : n ? '#2D1A62' : '#DCC6F0'; }),
    plinthe: n ? '#FFC46B' : '#8E5BB5', glow: n && 'rgba(255, 196, 107, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), r = Math.hypot(a, y - 41), an = Math.atan2(y - 41, u + .5);
      if (r < 41) { // le jardin
        if (r > 39.6) return n ? '#4B1A72' : '#D9BDEE';
        const h = 62 + Math.sin(u * .12) * 2.5, h2 = 57 + Math.cos(u * .09 + 1) * 3;
        if (y > h) return hash2(u, y) % 13 === 0 ? ['#FF4FD8', '#FF8FE6', '#FFC46B'][hash2(y, u) % 3] : y < h + 1 ? (n ? '#4FE3B0' : '#A6F0CE') : n ? '#17705F' : '#6FD9AE';
        if (y > h2) return n ? '#0F4D4C' : '#B8E8DC';
        return y < 18 ? (n ? '#201246' : '#FFF7FE') : y < 34 ? (n ? '#35206F' : '#FFE9F6') : n ? '#4B1A72' : '#FFD9F4';
      }
      if (r < 48) { const j = (an / Math.PI * 20 + 40) % 1; return r < 42 ? (n ? '#FFC46B' : '#FFFFFF') : r > 47 ? (n ? '#150B31' : '#8E5BB5') : j < .09 ? (n ? '#150B31' : '#A277C8') : r > 45.5 ? (n ? '#4B2F86' : '#B690D6') : r < 43.4 ? (n ? '#8E5BB5' : '#EADBFA') : n ? '#5B3A93' : '#D2B2E9'; } // les pierres de l'encadrement
      if (y < 7) { const k = (u + 80) % 6; return y === 6 ? (n ? '#FFC46B' : '#E8A94E') : k === 0 ? (n ? '#110927' : '#5B2E96') : k < 3 ? (n ? '#7A2380' : '#A45FC8') : n ? '#4B1A72' : '#8E3FB0'; } // les tuiles du mur
      if (y < 9) return n ? '#150B31' : '#D9BDEE';
      for (const [bx, k] of [[56, .05], [63, -.04], [70, .03]]) { const c = bx + (y - 40) * k, d = a - c; // les bambous
        if (Math.abs(d) < 1.6) return (y + bx) % 12 === 0 ? (n ? '#8BEBC4' : '#17705F') : d < -.4 ? (n ? '#22A783' : '#8BEBC4') : n ? '#17705F' : '#4FCB9C';
        const q = (y + bx) % 12, t = (y + bx) / 12 & 1 ? d : -d; if (q > 0 && q < 5 && t > 1 && t < 8 && Math.abs(q - t * .45) < 1.1 - t * .08) return n ? '#22A783' : '#6FD9AE'; }
      if (y > 66) return y === 67 ? (n ? '#8E5BB5' : '#FFFFFF') : n ? '#35206F' : '#DCC6F0';
      return '';
    }) + (n ? ` ${pignonSel(sel)}::after { filter: drop-shadow(0 0 .2em rgba(255, 196, 107, .35)); }` : ''),
  }),
  bulle: n => ({ // une bulle d'air au fond de la mer : poissons, coraux et rayons de lumière autour
    wall: pxTile(8, 8, () => n ? '#1B0E3D' : '#8FF0FF'),
    floor: pxTile(40, 24, (x, y) => { const q = (y + Math.round(Math.sin(x * Math.PI / 10) * 1.4) + 24) % 8; return x > 8 && x < 13 && y > 10 && y < 14 && Math.abs(x - 10.5) + (y - 11) * .8 < 2.6 ? '#FF8FE6' : x === 30 && y === 5 || x === 24 && y === 19 ? '#FFFFFF' : q === 0 ? (n ? '#4B1A72' : '#F2CFA8') : q === 1 ? (n ? '#4B2F86' : '#FFF3DC') : n ? '#35206F' : '#FFE3C2'; }),
    plinthe: n ? '#4FE3FF' : '#F0B87A', glow: n && 'rgba(79, 227, 255, .6)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), r = Math.hypot(a, y - 45), an = Math.atan2(y - 45, u);
      if (r < 58) {
        if (r > 56.6) return n ? '#4FE3FF' : '#FFFFFF'; if (r > 55) return n ? '#2D7FB5' : '#D9F7FF';
        if (r > 49 && r < 52 && (an > -2.75 && an < -2.2 || an > -2.05 && an < -1.93)) return n ? '#BFF6FF' : '#FFFFFF'; // le reflet de la bulle
        if (r > 50 && r < 51.6 && an > .25 && an < .62) return n ? '#7A5FB0' : '#FFFFFF';
        return y < 20 ? (n ? '#241050' : '#ECFBFF') : y < 42 ? (n ? '#2D1A62' : '#E2F8FF') : n ? '#35206F' : '#F1EDFF';
      }
      for (const [x, yy, d, c] of [[-55, 9, 1, '#FFC46B'], [62, 5, 0, '#FF4FD8'], [54, 13, 0, '#FF8FE6'], [-69, 27, 1, '#FF4FD8'], [66, 34, 0, '#FFC46B']]) { const i = d ? 5 - (u - x) : u - x, ch = POISSON_BULLE[y - yy]?.[i]; if (ch && ch !== '.') return ch === 'w' ? '#2D1A62' : c; }
      for (const [bx, h, c, d] of [[60, 24, '#FF4FD8', '#A8329F'], [69, 27, '#FFA347', '#C97F4E'], [52, 11, '#B07AF0', '#5B2E96']]) { // les coraux
        const t = 73 - y, x = a - bx; if (t > h) continue;
        if (Math.abs(x) < 1.5 || Math.abs(Math.abs(x) - (t - h * .3)) < 1.2 && t > h * .3 && t < h * .55 || Math.abs(Math.abs(x) - h * .25) < 1.2 && t >= h * .55 && t < h * .86) return x > .3 ? d : c; }
      if (hash2(u, y) % 71 === 0) return n ? '#4FE3FF' : '#FFFFFF';
      const ray = (u + y * .6 + 300) % 37 < 6 && y < 50;
      return y < 18 ? (n ? (ray ? '#4B2F86' : '#35206F') : ray ? '#BFF6FF' : '#8FF0FF') : y < 42 ? (n ? (ray ? '#35206F' : '#241050') : ray ? '#8FF0FF' : '#5FDCF7') : n ? '#1B0E3D' : '#45C8EE';
    }),
  }),
  cerfVolant: n => ({ // un grand cerf-volant tendu sur le mur, dans un ciel de nuages
    wall: pxTile(8, 8, () => n ? '#241050' : '#CDF5FF'),
    floor: boards(6, n ? '#35206F' : '#F5E6FD', n ? '#201246' : '#D2B2E9'), plinthe: n ? '#FF4FD8' : '#FF8FE6', glow: n && 'rgba(255, 79, 216, .55)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), d = losange(a, y), g = u < 0, haut = y < 41, C = [['#FF4FD8', '#FF8FE6', '#FFE3F8'], ['#FFC46B', '#FFD99A', '#FFF4DF'], ['#4FE3FF', '#8FF0FF', '#E6FBFF'], ['#B07AF0', '#C9A6E4', '#F3E8FD']][haut ? (g ? 0 : 1) : g ? 3 : 2];
      if (d < 1) {
        const px = (1 - d) * 38;
        if (px < 1.2) return n ? C[1] : '#7A4FA8'; if (px < 2.4) return n ? '#FFFFFF' : '#FFFFFF';
        if (px < 9) return px > 4.4 && px < 5.6 && ((u + 80) >> 1) % 3 ? '#FFFFFF' : n ? mixHex(C[0], '#241050', .25) : C[1]; // l'ourlet et sa couture
        if (px < 10) return n ? '#150B31' : C[0];
        if (y > 40 && y < 42 && a > 36) return n ? '#FFC46B' : '#C97F4E'; // la baguette
        return n ? mixHex(C[0], '#1B0E3D', .9) : C[2];
      }
      for (const [x, yy, w, c, e] of [[-57, 12, 8, '#FFC46B', '#FF4FD8'], [58, 14, 7, '#FF4FD8', '#4FE3FF']]) { // deux petits cerfs-volants et leur queue
        const k = Math.abs(u - x) / w + Math.abs(y - yy) / (w * 1.3); if (k < 1) return k > .82 ? (n ? '#FFFFFF' : '#7A4FA8') : (u < x) === (y < yy) ? c : e;
        const q = y - yy - w * 1.3, tx = x + Math.sin(q * .45) * 2.2; if (q > 0 && q < 26 - (x > 0 ? 6 : 0)) { if (Math.abs(u - tx) < .7) return n ? '#D9BDEE' : '#8E5BB5'; if (q % 7 > 3 && q % 7 < 6 && Math.abs(u - tx) < 2.6) return (q / 7 | 0) % 2 ? e : c; } }
      for (const [x, yy, w] of [[-60, 66, 17], [62, 68, 19], [-74, 57, 9], [74, 56, 10]]) { const t = Math.min(((u - x) / w) ** 2 + ((y - yy) / (w * .42)) ** 2, ((u - x + w * .35) / (w * .5)) ** 2 + ((y - yy + w * .3) / (w * .38)) ** 2); if (t < 1) return t > .8 && y > yy ? (n ? '#4B2F86' : '#E7CFF5') : n ? '#7A5FB0' : '#FFFFFF'; }
      return n ? (hash2(u, y) % 53 === 0 ? '#FFF7FE' : '') : y < 24 ? '#A8ECFF' : y < 48 ? '#BFF6FF' : '';
    }),
  }),
  vaisseau: n => ({ // le hublot hexagonal d'un vaisseau : cadre riveté, voyants, câbles et grilles d'aération
    wall: pxTile(28, 16, (x, y) => { const h = (x0, y0) => { const dx = Math.abs(x - x0), dy = Math.abs(y - y0); return Math.max(dy / 8, (dx + dy * .57) / 9.3); }, v = Math.min(h(7, 8), h(21, 0), h(21, 16), h(-7, 0), h(-7, 16), h(35, 8)); return v > .9 ? (n ? '#4B1A72' : '#DCC6F0') : v > .78 ? (n ? '#201246' : '#FFFFFF') : n ? '#241050' : '#F5EDFF'; }),
    floor: pxTile(32, 16, (x, y) => !(x % 16) || !y ? (n ? '#110927' : '#A98BD0') : x % 16 === 1 || y === 1 ? (n ? '#5B3A93' : '#FFFFFF') : x % 16 > 4 && x % 16 < 13 && y > 5 && y < 12 && y % 2 ? (n ? '#110927' : '#B690D6') : n ? '#2D1A62' : '#DCC6F0'),
    plinthe: n ? '#4FE3FF' : '#4FCBE8', glow: n && 'rgba(79, 227, 255, .6)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), h = hexa(a, y), M = n ? ['#7A5FB0', '#4B2F86', '#35206F', '#150B31'] : ['#FFFFFF', '#E7DBF7', '#CDB6E8', '#8E6BC0'];
      if (h > 0) return h < 1.2 ? (n ? '#FF4FD8' : '#4FE3FF') : h < 2.6 ? (n ? '#7A2380' : '#D9F7FF') : '';
      if (h > -7) { if (h > -1) return M[3]; if (h < -6) return M[3]; if ((y + 5) % 11 < 2 && h < -2.6 && h > -4.8) return (y + 5) % 11 ? M[3] : M[0]; return h > -2.2 ? M[0] : h < -4.8 ? M[2] : M[1]; }
      if (y < 27) { // en haut : des câbles et des voyants
        for (const [k, c] of [[0, '#FF4FD8'], [3, '#4FE3FF'], [6, '#FFC46B']]) if (Math.abs(a - 62 - k - Math.sin(y * .22 + k) * 1.5) < .9 && y < 22) return c;
        if (y > 21 && y < 25 && a > 60) return y === 22 ? M[0] : M[2];
        if (a < 60 && y > 2 && y < 6 && a > 50) return (a | 0) % 3 === 0 ? M[3] : [['#4FE3B0', '#FF4FD8', '#FFC46B'][(a / 3 | 0) % 3], M[1]][y === 4 ? 0 : 1];
      }
      if (y > 54 && a > 58) { // en bas : la grille d'aération
        if (y === 55 || a < 59) return M[0]; return y % 3 ? M[2] : M[3]; }
      return y % 18 === 0 ? M[3] : y % 18 === 1 ? M[0] : M[1];
    }) + (n ? ` ${pignonSel(sel)}::after { filter: drop-shadow(0 0 .25em rgba(255, 79, 216, .5)); }` : ''),
  }),
  grange: n => ({ // une grange : planches framboise, charpente, foin qui dépasse de la mezzanine et bottes de paille
    wall: pxTile(24, 40, (x, y) => x % 8 === 0 ? (n ? '#201246' : '#C9608F') : x % 8 === 1 ? (n ? '#7A2380' : '#FFA9CF') : y === [6, 22, 34][x >> 3] && x % 8 > 2 ? (n ? '#201246' : '#D9729F') : (y === [5, 7][x % 2] && x % 8 === 4) ? (n ? '#201246' : '#C9608F') : n ? '#4B1A5E' : '#F08BB8'),
    floor: pxTile(40, 20, (x, y) => { const h = hash2(x >> 2, y); return h % 7 === 0 && hash2(x, y) % 3 ? (n ? '#A8487F' : '#FFE08A') : y % 10 === 9 ? (n ? '#150B31' : '#C98544') : n ? '#35206F' : '#EDB878'; }),
    plinthe: n ? '#FFC46B' : '#B5703A', glow: n && 'rgba(255, 196, 107, .45)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), d = a * .74 - 7 - y, B = n ? ['#FFC46B', '#A8603F', '#7A3E4E', '#3A1C4E'] : ['#FFE3B0', '#E8A25C', '#C97F4E', '#8A4B4A'], F = n ? ['#FFC46B', '#C97F4E', '#8A4B6A'] : ['#FFE9A0', '#FFD06B', '#E8A94E'];
      if (d > 0) { // le toit : chevron, foin, voliges
        if (d < 5) return d < 1 ? B[3] : d < 2.2 ? B[2] : d > 4 ? B[0] : B[1];
        if (d < 9 + (hash2(u >> 1, 3) % 5)) return F[hash2(u + y * 2, y >> 1) % 3];
        const v = Math.round(a * .74 - y + 100) % 7; return !v ? B[3] : v === 1 ? B[2] : n ? '#4B2A5E' : '#D9935C';
      }
      if (d > -1.2) return n ? '#201246' : '#C9608F';
      const botte = (x0, y0, w, h) => { if (a < x0 || a >= x0 + w || y < y0 || y >= y0 + h) return ''; const i = a - x0 | 0, j = y - y0; return !i || i === w - 1 || j === h - 1 ? F[2] : i === 5 || i === w - 6 ? '#FF4FD8' : j === 0 ? F[0] : F[hash2(u, y >> 1) % 4 === 0 ? 2 : hash2(u >> 1, y) % 3 === 0 ? 0 : 1]; };
      return botte(45, 60, 18, 13) || botte(63, 60, 18, 13) || botte(55, 47, 18, 13) || (a > 69 && a < 73 && y < 47 ? (a < 70 ? B[0] : a > 72 ? B[2] : B[1]) : '');
    }),
  }),
  palais: n => ({ // un palais des Mille et Une Nuits : l'arc en bulbe, des mosaïques en étoile et deux lanternes
    wall: pxTile(24, 24, (x, y) => { const f = (a, b) => Math.abs(x - a) + Math.abs(y - b), q = Math.min(f(12, 12), f(0, 0), f(24, 0), f(0, 24), f(24, 24)); return q < 1 ? (n ? '#FFC46B' : '#FFC46B') : q === 3 ? (n ? '#4B1A72' : '#FFD9B0') : n ? '#2D1A62' : '#FFF1DE'; }),
    floor: pxTile(24, 24, (x, y) => { const dx = Math.abs(x - 11.5), dy = Math.abs(y - 11.5), q = Math.min(Math.max(dx, dy), (dx + dy) / 1.42); return q < 3 ? '#FFC46B' : q < 7.5 ? (n ? '#2D7FB5' : '#4FCBE8') : q < 8.8 ? (n ? '#8FF0FF' : '#FFFFFF') : n ? '#35206F' : '#C08AE0'; }),
    plinthe: n ? '#FFC46B' : '#E8943A', glow: n && 'rgba(255, 196, 107, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), d = palaisLoin(a, y), O = ['#FFE3B0', '#FFC46B', '#E8943A'];
      if (d < -5) return a < 18 && y < 22 ? (n ? '#2D1A62' : '#FFF1DE') : '';
      if (d < 0) return d > -1 ? O[2] : (y + 100) % 6 < 3 && d > -3.6 ? (n ? '#FF4FD8' : '#FF8FE6') : d > -4 ? (n ? '#7A2380' : '#FFD9F4') : n ? '#4B1A72' : '#FFE3C2'; // la dentelle de l'arc
      if (d < 4) return d < 1 ? O[0] : d < 2.8 ? O[1] : O[2];
      if (d < 6) return n ? '#7A2380' : '#A45FC8'; if (d < 7) return O[1];
      const X = ((a + 4) % 16) - 7.5, Y = ((y + 4) % 16) - 7.5, m = Math.min(Math.max(Math.abs(X), Math.abs(Y)), (Math.abs(X) + Math.abs(Y)) / 1.42); // étoiles à huit branches
      return m < 1.6 ? O[1] : m < 4.4 ? (n ? '#4FE3FF' : '#4FCBE8') : m < 5.6 ? (n ? '#110927' : '#FFFFFF') : Math.abs(Math.abs(X) - Math.abs(Y)) < 1 ? (n ? '#FF4FD8' : '#FF8FE6') : n ? '#4B1A72' : '#8E5BB5';
    }),
  }),
  maisonChat: n => ({ // une grande tête de chat découpée dans le mur : oreilles roses, moustaches et empreintes
    wall: pxTile(28, 28, (x, y) => { for (const [a, b] of [[4, 5], [18, 19]]) if (PATTE[y - b]?.[x - a] === 'k') return n ? '#4B1A72' : '#FFB8EE'; return n ? '#2D1A62' : '#FFD9F4'; }),
    floor: pxTile(24, 16, (x, y) => { const c = ((x / 12 | 0) + (y / 8 | 0)) % 2; return !(x % 12) || !(y % 8) ? (n ? '#201246' : '#FFFFFF') : c ? (n ? '#4B1A72' : '#F4B5E8') : n ? '#35206F' : '#FBE9FF'; }),
    plinthe: n ? '#FF4FD8' : '#E07FC8', glow: n && 'rgba(255, 79, 216, .55)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), d = chatLoin(a, y);
      if (d < 0) {
        if (d > -1.2) return n ? '#FF4FD8' : '#A8487F'; if (d > -3) return n ? '#7A2380' : '#FFFFFF';
        const k = (y + 12) / 34; if (k > .1 && y < 19 && a > 53 - k * 15 && a < 47 + k * 9) return n ? '#A8329F' : '#FF8FE6'; // l'intérieur de l'oreille
        if (a > 42 && [[52, .12], [57, 0], [62, -.12]].some(([m, p]) => Math.abs(y - m + 5 + (a - 42) * p) < .6)) return n ? '#FF8FE6' : '#C9A6E4'; // les moustaches
        if (Math.hypot(a - 47, (y - 41) * 1.5) < 5) return n ? '#7A2380' : '#FFD0E6'; // les joues
        return n ? '#241050' : '#FFF7FE';
      }
      return d < 1.4 ? (n ? '#150B31' : '#E07FC8') : '';
    }) + (n ? ` ${pignonSel(sel)}::after { filter: drop-shadow(0 0 .25em rgba(255, 79, 216, .5)); }` : ''),
  }),
  fleurGeante: n => ({ // au cœur d'une fleur : deux rangs de pétales autour de la fenêtre, un feuillage derrière
    wall: pxTile(32, 32, (x, y) => { const h = hash2((x + (y >> 2)) >> 2, y >> 2), v = (x + y * 2) % 16 === 0; return v ? (n ? '#22A783' : '#8BEBC4') : [n ? '#0F4D4C' : '#4FCB9C', n ? '#17705F' : '#5FD6A8', n ? '#0F4D4C' : '#45BF92'][h % 3]; }),
    floor: boards(8, n ? '#17705F' : '#A6F0CE', n ? '#0F4D4C' : '#6FD9AE'), plinthe: n ? '#FFC46B' : '#22A783', glow: n && 'rgba(255, 196, 107, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = u + .5, e = Math.hypot(x / 66, (y - 41) / 56), d = fleurLoin(x, y), d2 = fleurLoin(x, y, 5, Math.PI / 2) / 1.14, an = Math.atan2((y - 41) / 56, x / 66) * 5 / Math.PI;
      const P = n ? ['#FF8FE6', '#FF4FD8', '#A8329F', '#7A2380'] : ['#FFE3F8', '#FFB8EE', '#FF8FE6', '#E060B8'], Q = n ? ['#B07AF0', '#7A4FC0', '#5B2E96'] : ['#E0C8F5', '#C9A6E4', '#A277C8'];
      if (e < .8) { const r = e > .77; return r ? (n ? '#FFC46B' : '#E8943A') : e > .735 ? ((an * 6 + 60 | 0) % 2 ? '#FFC46B' : '#FFE08A') : e > .72 ? (n ? '#4B1A72' : '#FFE3B0') : n ? '#2D1A62' : '#FFF9EC'; } // le cœur jaune
      if (d < 1) { const k = Math.abs(an - Math.round(an)), bord = d > .96; return bord ? P[3] : k > .47 ? P[3] : k < .04 && e < .95 ? P[2] : e < .85 ? P[2] : k < .22 && d < .93 ? P[0] : P[1]; }
      if (d2 < 1) return d2 > .965 ? Q[2] : Math.abs(an - Math.floor(an) - .5) < .06 ? Q[2] : d2 < .9 ? Q[0] : Q[1];
      return '';
    }),
  }),
  serreTropicale: n => ({ // une serre à pignon : verrière sur le ciel, lianes et grandes feuilles
    wall: pxTile(24, 24, (x, y) => !(x % 24) || !(y % 24) ? (n ? '#4B1A72' : '#FFFFFF') : x === 1 || y === 1 ? (n ? '#201246' : '#C8EFE4') : (x + y) % 24 < 3 && y < 16 ? (n ? '#35206F' : '#F1FFFA') : n ? '#241050' : '#DFF8EF'),
    floor: pxTile(24, 24, (x, y) => { const c = ((x / 12 | 0) + (y / 12 | 0)) % 2; return !(x % 12) || !(y % 12) ? (n ? '#110927' : '#D98A5F') : hash2(x, y) % 23 === 0 ? (n ? '#4B1A72' : '#FFC9A0') : c ? (n ? '#3A1C5E' : '#F0A878') : n ? '#2D1A62' : '#F7BC90'; }),
    plinthe: n ? '#4FE3B0' : '#22A783', glow: n && 'rgba(79, 227, 176, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), d = a * .66 - 7 - y, C = n ? ['#D9BDEE', '#8E5BB5', '#4B2F86'] : ['#FFFFFF', '#D9EFE8', '#8FCFBC'], G = n ? ['#4FE3B0', '#22A783', '#17705F'] : ['#8BEBC4', '#4FCB9C', '#22A783'];
      const feuille = (x0, y0, an, len, w) => { const c = Math.cos(an), s = Math.sin(an), l = (a - x0) * c + (y - y0) * s, t = -(a - x0) * s + (y - y0) * c + l * l * .008, k = Math.sin(Math.min(1, Math.max(0, l / len)) * Math.PI) ** .7 * w; return l < 0 || l > len || Math.abs(t) > k ? '' : Math.abs(t) < .6 ? G[0] : (l + Math.abs(t)) % 5 < 1 ? G[2] : t < 0 ? G[1] : G[2]; };
      const f = feuille(74, 72, -2.0, 34, 5) || feuille(72, 74, -2.55, 30, 4.5) || feuille(76, 74, -1.65, 40, 5); if (f && y > 20 && d < 0) return f;
      if (d > 0) { // la verrière
        if (d < 4.5) return d < 1 ? C[2] : d > 3.4 ? C[0] : C[1];
        if (a % 17 < 1.2 || (d - 4.5) % 17 > 15.6) return C[0];
        return n ? (hash2(u, y) % 31 === 0 ? '#FFF7FE' : y < 14 ? '#110927' : '#241050') : (a + y) % 17 < 3 ? '#E6FBFF' : y < 14 ? '#8FF0FF' : '#BFF6FF';
      }
      for (const [x0, len] of [[24, 7], [38, 11], [47, 17], [56, 12], [64, 19]]) { const h = -d, x = a - x0 - Math.sin(h * .5) * .8; if (h < len) { if (Math.abs(x) < .6) return G[2]; if (h % 4 < 2 && Math.abs(x) < 2.6) return (h / 4 | 0) % 2 === (x > 0 ? 1 : 0) ? G[h % 8 < 4 ? 0 : 1] : ''; } if (h >= len && h < len + 3 && Math.abs(x) < 2 - (h - len) * .3) return x0 % 2 ? '#FFC46B' : '#FF4FD8'; } // les lianes
      return '';
    }),
  }),
  treillis: n => ({ // un treillis de jardin ouvert en losange, bordé de roses grimpantes
    wall: pxTile(8, 8, () => n ? '#241050' : '#FFF7FE'),
    floor: pxTile(32, 16, (x, y) => { const r = y / 8 | 0, xx = (x + r * 8) % 16; return y % 8 === 7 || xx === 15 ? (n ? '#110927' : '#C9A6E4') : hash2(x, y) % 17 === 0 ? (n ? '#22A783' : '#A6F0CE') : (n ? ['#35206F', '#2D1A62'] : ['#F1E2FA', '#E7CFF5'])[hash2(x + r * 8 >> 4, r) % 2]; }),
    plinthe: n ? '#4FE3B0' : '#4FCB9C', glow: n && 'rgba(79, 227, 176, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), d = (losange(a, y) - 1) * 38, W = n ? ['#D9BDEE', '#8E5BB5'] : ['#FFFFFF', '#D9BDEE'], G = n ? ['#4FE3B0', '#22A783', '#17705F'] : ['#8BEBC4', '#4FCB9C', '#22A783'];
      if (d < -5) return '';
      for (let i = 0; i < 9; i++) { const y0 = -6 + i * 10.5, x0 = (1 - Math.abs(y0 - 41) / 56) * 68 + (i % 2 ? 1 : -1), r = ROSE[Math.round(y - y0) + 2]?.[Math.round(a - x0) + 2]; if (r && r !== '.') return (i % 3 === 1 ? { r: '#FFC46B', R: '#FFE3B0', d: '#E8943A' } : i % 3 ? { r: '#FF8FE6', R: '#FFE3F8', d: '#FF4FD8' } : { r: '#FF4FD8', R: '#FF8FE6', d: '#A8329F' })[r]; } // les roses
      const l = Math.abs(d - Math.sin(y * .55) * 1.5) - 3.2 - hash2(u >> 1, y >> 1) % 3; if (l < 0) return G[hash2(u >> 1, y >> 1) % 3]; // le feuillage
      if (d < 0) return '';
      const p = (a + y) % 12, q = (a - y + 240) % 12; if (p < 2.4) return p < 1.2 ? W[0] : W[1]; if (q < 2.4) return q < 1.2 ? W[0] : W[1]; // les lattes
      return hash2(u, y) % 29 === 0 ? (n ? '#FF8FE6' : '#FFD9F4') : hash2(u >> 1, y >> 1) % 4 === 0 ? (n ? '#0A3A3C' : '#6FD9AE') : n ? '#0F4D4C' : '#8BE0BC';
    }),
  }),
  alveole: n => ({ // au cœur de la ruche : une alvéole de cire, des cellules pleines de miel et deux abeilles
    wall: pxTile(8, 8, () => n ? '#2D1A62' : '#FFF4DF'),
    floor: pxTile(28, 16, (x, y) => { const h = (x0, y0) => { const dx = Math.abs(x - x0), dy = Math.abs(y - y0); return Math.max(dy / 8, (dx + dy * .57) / 9.3); }, v = Math.min(h(7, 8), h(21, 0), h(21, 16), h(-7, 0), h(-7, 16), h(35, 8)); return v > .88 ? (n ? '#A8603F' : '#FFF0C4') : v > .7 ? (n ? '#4B1A72' : '#E8943A') : n ? '#35206F' : '#FFC46B'; }),
    plinthe: n ? '#FFC46B' : '#C97F2E', glow: n && 'rgba(255, 196, 107, .6)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), h = hexa(a, y), M = n ? ['#FFE08A', '#FFC46B', '#E8943A', '#8A4B4A'] : ['#FFF0C4', '#FFD06B', '#F0A83E', '#C97F2E'];
      for (const [x, yy] of [[-59, 34], [54, 9]]) { const c = ABEILLE[y - yy]?.[u - x]; if (c && c !== '.') return c === 'w' ? (n ? '#BFF6FF' : '#FFFFFF') : c === 'y' ? '#FFC46B' : '#2D1A62'; }
      if (h > 6) { const g = [[46, 9], [38, 5], [30, 8]].find(([x]) => Math.abs(a - x) < 2.2); return y < 2 && a > 18 ? M[1] : g && y < g[1] + (Math.abs(a - g[0]) < 1.2 ? 2 : 0) ? (a < g[0] - .6 ? M[0] : M[1]) : ''; } // le miel qui goutte
      if (h > 0) return h > 5 ? M[3] : h > 3.6 ? M[0] : h > 1.2 ? M[1] : M[2];
      if (h > -1) return M[3];
      const X = a + 3, col = Math.round(X / 13.5), oy = col % 2 ? 7.8 : 0; let best = 9, cx = 0, cy = 0; // les cellules voisines
      for (let i = col - 1; i <= col + 1; i++) for (let j = -1; j < 7; j++) { const px = i * 13.5, py = j * 15.6 + (i % 2 ? 7.8 : 0), v = Math.max(Math.abs(y - py) / 7.8, (Math.abs(X - px) + Math.abs(y - py) * .577) / 9); if (v < best) [best, cx, cy] = [v, px, py]; }
      if (best > .86) return n ? '#A8603F' : '#FFF0C4'; if (best > .74) return M[3];
      return hash2(cx * 2, cy | 0) % 3 === 0 ? (best > .5 ? (n ? '#4B1A72' : '#B5652E') : n ? '#2D1A62' : '#94502E') : y - cy < -2 && X < cx ? M[0] : y - cy > 3 ? M[2] : M[1];
    }) + (n ? ` ${pignonSel(sel)}::after { filter: drop-shadow(0 0 .2em rgba(255, 196, 107, .45)); }` : ''),
  }),
  tonneau: n => ({ // l'intérieur d'un grand tonneau : douelles qui filent vers le fond, cercles de fer et une vigne dans les coins
    wall: pxTile(24, 24, (x, y) => { const r = y / 8 | 0, xx = (x + r * 9) % 24; return y % 8 === 7 || xx === 23 ? (n ? '#150B31' : '#A277C8') : y % 8 === 0 || !xx ? (n ? '#4B2F86' : '#F1E2FA') : n ? '#2D1A62' : '#D2B2E9'; }),
    floor: boards(9, n ? '#4B2A5E' : '#D9935C', n ? '#201246' : '#A8603F'), plinthe: n ? '#FFC46B' : '#8A4B4A', glow: n && 'rgba(255, 196, 107, .45)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = u + .5, r = Math.hypot(x, y - 41), an = Math.atan2(y - 41, x) / Math.PI * 16 + 32, B = n ? ['#C97F4E', '#8A4B6A', '#6A3560', '#3A1C4E'] : ['#F5C48F', '#E8A86C', '#D18A50', '#A8603F'];
      if (r < 43) { // le fond : des planches debout, unies sous le minuteur
        if (r > 41.6) return B[3]; if (r > 40) return n ? '#FFC46B' : '#FFE3B0';
        const k = ((u + 80) % 12 + 12) % 12; return !k ? (n ? '#35206F' : '#F2D3A8') : n ? '#2D1A62' : '#FFEBCB';
      }
      if (r < 64) { // les douelles, plus claires vers nous
        if (r > 50 && r < 53.5 || r > 60.5) return r > 63 || r > 53 && r < 54 || r > 50 && r < 51 ? (n ? '#110927' : '#5B3A93') : (r | 0) % 2 ? (n ? '#8E5BB5' : '#B690D6') : n ? '#5B3A93' : '#8E6BC0'; // les cercles de fer
        const k = an % 1; return k < .06 ? B[3] : r < 47 ? B[2] : k < .3 ? B[0] : B[hash2(an | 0, 5) % 2 + 1 - (r > 54 ? 1 : 0)];
      }
      if (r < 65.2) return n ? '#110927' : '#8A4B4A';
      const a = Math.abs(x); for (const [gx, gy] of [[64, 4], [72, 13], [73, 58]]) { const c = RAISIN[y - gy]?.[Math.round(a - gx) + 2]; if (c && c !== '.') return c === 'v' ? '#22A783' : c === 'G' ? '#D9BDEE' : n ? '#B07AF0' : '#8E3FB0'; }
      return '';
    }),
  }),
  palaisGlace: n => ({ // un arc brisé taillé dans la glace, des stalactites et de la neige au pied des murs
    wall: pxTile(28, 28, (x, y) => { for (const [a, b] of [[7, 7], [21, 21]]) { const dx = Math.abs(x - a), dy = Math.abs(y - b); if (!dx && dy < 4 || !dy && dx < 4 || dx === dy && dx < 3) return n ? '#35408F' : '#C9EEFB'; } return n ? '#1F1B5A' : '#F3FCFF'; }),
    floor: pxTile(40, 20, (x, y) => (x + y * 2) % 40 < 2 || (x - y * 3 + 80) % 40 < 1 ? (n ? '#5FA8E0' : '#FFFFFF') : hash2(x, y) % 31 === 0 ? (n ? '#8FF0FF' : '#FFFFFF') : y < 10 ? (n ? '#2D3280' : '#C4EEFB') : n ? '#241F6A' : '#B0E4F7'),
    plinthe: n ? '#8FF0FF' : '#7FC8EC', glow: n && 'rgba(143, 240, 255, .6)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), o = ogive(a, y), G = n ? ['#D9FBFF', '#5FA8E0', '#35408F', '#1B1550'] : ['#FFFFFF', '#CFF3FD', '#A3DCF3', '#6FB4DE'];
      if (y > 68 - Math.max(0, a - 44) * .22 + Math.sin(u * .6) * .8 && a > 38) return y > 71 ? G[1] : n ? '#A9C4F0' : '#FFFFFF'; // la neige
      if (o < 0) { const k = [[20, 5], [27, 9], [33, 5], [40, 12], [46, 7], [51, 10]].find(([x]) => Math.abs(a - x) < 2); if (k && y < 60) { let t = 0; while (t < 14 && ogive(a, y - t) < 0) t++; if (t < k[1] * (1 - Math.abs(a - k[0]) / 2.4)) return a < k[0] ? G[0] : G[1]; } return o > -1 ? G[1] : ''; } // les stalactites
      if (o < 1) return G[3]; if (o < 6) return o < 2.2 ? G[0] : o > 5 ? G[3] : (u * 3 + y * 2 + 300) % 23 < 4 ? G[0] : G[1];
      const X = a + (y / 14 | 0) * 9, i = X / 18 | 0, j = y / 14 | 0, q = X % 18, v = y % 14; // les blocs à facettes
      if (q < 1 || v < 1) return G[3]; if (q < 2 || v < 2) return G[0]; const f = q / 18 + v / 14; return hash2(i, j) % 3 === 0 ? (f < .9 ? G[1] : G[2]) : f < .6 ? G[1] : f > 1.45 ? G[3] : G[2];
    }) + (n ? ` ${pignonSel(sel)}::after { filter: drop-shadow(0 0 .25em rgba(143, 240, 255, .45)); }` : ''),
  }),
  boiteBijoux: n => ({ // un écrin : velours framboise capitonné, monture dorée à six côtés sertie de pierres
    wall: pxTile(16, 16, (x, y) => { const p = (x + y) % 16, q = (x - y + 16) % 16; return !p || !q ? (n ? '#35206F' : '#FFE3F3') : n ? '#2D1A62' : '#FFF5FB'; }),
    floor: pxTile(24, 24, (x, y) => { const d = Math.abs(x - 11.5) + Math.abs(y - 11.5); return Math.abs(d - 11.5) < .8 ? (n ? '#FFC46B' : '#F0B85E') : d < 3 ? (n ? '#4FE3FF' : '#8FF0FF') : d < 11.5 ? (n ? '#7A2380' : '#F28BC4') : n ? '#4B1A5E' : '#E070B0'; }),
    plinthe: n ? '#FFC46B' : '#E8A94E', glow: n && 'rgba(255, 196, 107, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), h = hexa(a, y), O = n ? ['#FFE9A8', '#FFC46B', '#E8943A', '#8A4B4A'] : ['#FFF3CC', '#FFD680', '#E8A94E', '#B5703A'];
      if (h > 0) return h < 1.2 ? O[2] : h < 2.2 ? (n ? '#7A2380' : '#FFD9F0') : '';
      for (const [gx, gy, c, d] of [[58.5, 20, '#4FE3FF', '#2D9FC5'], [70, 41, '#4FE3B0', '#22A783'], [58.5, 62, '#FFC46B', '#E8803A'], [47.5, 1, '#B07AF0', '#7A4FC0']]) { const g = GEMME[Math.round(y - gy) + 2]?.[Math.round(a - gx) + 2]; if (g && g !== '.') return { w: '#FFFFFF', c, d }[g]; if (Math.abs(a - gx) + Math.abs(y - gy) < 4.6) return O[3]; }
      if (h > -8) return h > -1 ? O[3] : h > -2.4 ? O[0] : h < -7 ? O[3] : h < -5.6 ? O[2] : O[1];
      const p = (a + y) % 14, q = (a - y + 140) % 14, V = n ? ['#C2329F', '#A8329F', '#7A2380', '#4B1A5E'] : ['#FF9CCF', '#F070B0', '#D94F97', '#A8326F']; // le velours et ses boutons
      const m = Math.min(p, 14 - p), k = Math.min(q, 14 - q); return m + k < 1.7 ? O[0] : m < .7 || k < .7 ? V[3] : p < 4 && q > 9 ? V[0] : p > 10 || q < 4 ? V[2] : V[1];
    }),
  }),
  carrosse: n => ({ // un carrosse-citrouille : l'intérieur crème, les côtes orangées, des roues dorées et des vrilles
    wall: pxTile(24, 24, (x, y) => { const d = Math.abs(x - 12) + Math.abs(y - 12); return d < 1.5 ? (n ? '#FFC46B' : '#FFC98A') : d === 3 && (x === 12 || y === 12) ? (n ? '#7A4FC0' : '#FFE0B8') : n ? '#2D1A62' : '#FFF6E6'; }),
    floor: boards(7, n ? '#35206F' : '#E7CFF5', n ? '#201246' : '#C9A6E4'), plinthe: n ? '#FFC46B' : '#E8943A', glow: n && 'rgba(255, 196, 107, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), e = potiron(a, y), O = n ? ['#FFC98A', '#FF9A4C', '#D9602E', '#8A2F4E'] : ['#FFD9A0', '#FFB061', '#F08A3E', '#C25A34'], D = n ? ['#FFF0C4', '#FFC46B', '#E8943A'] : ['#FFF3CC', '#FFD06B', '#E8A03E'], V = n ? ['#4FE3B0', '#22A783'] : ['#6FD9AE', '#22A783'];
      const wr = Math.hypot(a - 66, y - 70), wa = Math.atan2(y - 70, a - 66) / Math.PI * 6; // la roue
      if (wr < 15) { if (wr > 14 || wr > 10.6 && wr < 11.6) return D[2]; if (wr > 11.5) return D[1]; if (wr < 3) return D[0]; if (Math.abs(wa - Math.round(wa)) * wr < 1.4) return D[1]; }
      if (e < .8) return e > .775 ? D[2] : e > .74 ? D[0] : '';
      const cote = a / Math.sqrt(Math.max(.02, 1 - Math.min(.98, ((y - 40) / 52) ** 2))) / 67; // position entre deux côtes
      if (e < 1 + .03 * Math.cos(cote * 18)) { const k = cote * 5.2 % 1; return e < .815 ? O[3] : k < .1 ? O[3] : k < .35 ? O[0] : k > .82 ? O[2] : O[1]; }
      for (const [cx, cy, r, s] of [[65, 7, 6, 1], [71, 22, 4, -1]]) { const d = Math.hypot(a - cx, y - cy), t = Math.atan2(y - cy, (a - cx) * s) / (Math.PI * 2) + .5; if (d < r && Math.abs(d - (t + (d > r * .5 + t * r * .5 ? 1 : 0)) * r * .5) < .75) return V[d > r * .5 ? 1 : 0]; } // les vrilles
      if (y < 6 && a > 46 && a < 58 && Math.abs(y - 3 + (a - 52) ** 2 * .06) < 2.4) return a < 52 ? V[0] : V[1];
      return n ? (hash2(u, y) % 47 === 0 ? '#FFF7FE' : y < 26 ? '#150B31' : y < 50 ? '#241050' : '#35206F') : hash2(u, y) % 61 === 0 ? '#FFFFFF' : y < 26 ? '#D9BDEE' : y < 50 ? '#E7CFF5' : '#F4DDF6';
    }),
  }),
  cocon: n => ({ // un nid au creux d'un nuage, des étoiles et une lune suspendues à des fils
    wall: pxTile(32, 32, (x, y) => (x === 8 && y === 8 || x === 24 && y === 24) ? (n ? '#8E5BB5' : '#FFE3B0') : n ? '#2D1A62' : '#FDF8FF'),
    floor: pxTile(32, 16, (x, y) => { const h = 5 + 3 * Math.abs(Math.sin((x + 2) * Math.PI / 16)), v = (y + (y > 7 ? 0 : 0)) % 8, xx = (x + (y / 8 | 0) * 8) % 16, q = Math.hypot(xx - 7.5, v - 8); return q > 6.6 && q < 8 ? (n ? '#A98BD0' : '#FFFFFF') : q < 6.6 ? (n ? '#5B3A93' : '#F1E8FD') : n ? '#4B2F86' : '#E2D3F7'; }),
    plinthe: n ? '#D9BDEE' : '#FFFFFF', glow: n && 'rgba(217, 189, 238, .55)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), d = coconLoin(a, y), N = n ? ['#F1E8FD', '#C4ABE8', '#8E6BC0'] : ['#FFFFFF', '#EFE3FC', '#D2BFF0'];
      if (d < -6) return ''; if (d < -5) return N[2]; if (d < 0) return d > -1.4 ? N[0] : d < -3.4 ? N[1] : (hash2(u >> 1, y >> 1) % 9 ? N[0] : N[1]);
      if (d < 1) return n ? '#4B2F86' : '#B79BE0';
      for (const [x, l, k] of [[-72, 26, 1], [-62, 11, 0], [59, 9, 1], [63, 24, 2]]) { // le mobile : fils, étoiles et lune
        if (Math.round(u) === x && y < l - 3) return n ? '#8E6BC0' : '#C9A6E4'; const dx = Math.abs(u - x), dy = Math.abs(y - l);
        if (k < 2 && dx + dy < 4 && (dx < 1.5 || dy < 1.5 || dx + dy < 3)) return dx + dy < 1.5 ? '#FFFFFF' : k ? '#FFC46B' : n ? '#4FE3FF' : '#FF8FE6';
        if (k === 2 && Math.hypot(u - x, y - l) < 5 && Math.hypot(u - x - 2.4, y - l + 1.4) > 4) return '#FFC46B'; }
      if (n) return hash2(u, y) % 43 === 0 ? '#FFF7FE' : y < 24 ? '#110927' : y < 48 ? '#1B0E3D' : '#241050';
      return y < 18 ? '#BFE0FF' : y < 36 ? '#CFE0FF' : y < 54 ? '#E2D9FF' : '#F6D9F8';
    }) + (n ? ` ${pignonSel(sel)}::after { filter: drop-shadow(0 0 .25em rgba(217, 189, 238, .4)); }` : ''),
  }),
  arlequin: n => ({ // la loge d'Arlequin : un costume de losanges, une bordure de perles et des grelots
    wall: pxTile(8, 8, () => n ? '#241050' : '#FFF6E6'),
    floor: pxTile(16, 32, (x, y) => { const d = Math.abs(x - 7.5) * 2 + Math.abs(y - 15.5); return d < 15 ? (n ? '#4B1A72' : '#7A4FC0') : d < 17 ? '#FFC46B' : n ? '#201246' : '#FBE9FF'; }),
    plinthe: n ? '#FF4FD8' : '#E8A94E', glow: n && 'rgba(255, 79, 216, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), d = (losange(a, y) - 1) * 38, O = ['#FFE9A8', '#FFC46B', '#E8943A'];
      if (d < -6) return d > -7 ? (n ? '#4B1A72' : '#FFE3B0') : '';
      if (d < 0) { const t = (y + 60) % 5; return d > -1 || d < -5 ? O[2] : t < 3.5 && Math.abs(d + 3) + Math.abs(t - 1.7) * .6 < 2.4 ? (Math.abs(d + 3.4) + Math.abs(t - 1.2) < 1.2 ? '#FFFFFF' : n ? '#4FE3FF' : '#8FF0FF') : n ? '#4B1A72' : '#7A4FC0'; } // les perles
      if (d < 2) return O[d < 1 ? 0 : 1];
      const X = (a + 5) / 10, Y = (y + 3) / 18, p = X + Y, q = X - Y + 20, i = Math.floor(p), j = Math.floor(q), fp = p - i, fq = q - j; // le costume
      if (fp < .09 || fq < .09) return fp < .09 && fq < .09 ? O[0] : O[1];
      const c = (n ? [['#FF4FD8', '#C2329F'], ['#4FE3FF', '#2D9FC5'], ['#7A4FC0', '#5B2E96'], ['#35206F', '#241050']] : [['#FF8FE6', '#F06FCF'], ['#8FF0FF', '#6FDCF2'], ['#B58AE8', '#9A6BD4'], ['#FFF1DE', '#F7DDBE']])[((i % 2 + 2) % 2) * 2 + (j % 2 + 2) % 2];
      return fp + (1 - fq) < 1 ? c[0] : c[1];
    }),
  }),
  planete: n => ({ // au cœur d'une planète à anneau, avec ses lunes et ses étoiles
    wall: pxTile(8, 8, () => n ? '#1B0E3D' : '#E2D3F7'),
    floor: pxTile(40, 24, (x, y) => { for (const [cx, cy, r] of [[8, 7, 4], [28, 15, 5], [20, 4, 2]]) { const q = Math.hypot(x - cx, (y - cy) * 1.7); if (q < r) return q > r - 1.3 ? (y < cy ? (n ? '#201246' : '#B090DC') : n ? '#8E6BC0' : '#FFFFFF') : n ? '#2D1A62' : '#C9B2EA'; } return hash2(x, y) % 37 === 0 ? (n ? '#8E6BC0' : '#FFFFFF') : n ? '#4B2F86' : '#DCCBF3'; }),
    plinthe: n ? '#FF8FE6' : '#A98BD0', glow: n && 'rgba(255, 143, 230, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = u + .5, r = Math.hypot(x, y - 41), P = n ? ['#FF8FE6', '#D95FC4', '#A8329F', '#5B1E72'] : ['#FFE3F3', '#FFB8E0', '#F58CC8', '#C9609F'], bande = Math.sin((y + x * .22) * .28) + Math.sin((y + x * .22) * .61) * .5;
      const X = x * .966 + (y - 41) * -.259, Y = x * .259 + (y - 41) * .966, q = Math.hypot(X / 78, Y / 15), dev = Y > 0; // l'anneau, incliné
      if (q < 1 && q > .66 && (r > 50 || dev && r > 44)) return q > .97 || q > .8 && q < .83 ? (n ? '#8A4B8A' : '#C98AC0') : q > .83 ? (n ? '#FFC46B' : '#FFD99A') : n ? '#4FE3FF' : '#A6EBFA';
      if (r < 41) return r > 39.6 ? (n ? '#4B1A72' : '#FFD9F0') : y < 28 ? (n ? '#241050' : '#FFFAFD') : y < 50 ? (n ? '#2D1A62' : '#FFF3FA') : n ? '#35206F' : '#FFE9F6';
      if (r < 50) return r < 42.2 ? P[3] : r > 49 ? P[3] : x + (y - 41) * .8 > 24 ? (bande > .4 ? P[2] : P[1]) : bande > .4 ? P[1] : bande < -.7 ? P[2] : P[0];
      for (const [cx, cy, R, c, o] of [[-65, 10, 6, '#4FE3FF', '#2D9FC5'], [66, 64, 5, '#FFC46B', '#E8943A'], [60, 6, 3, '#B07AF0', '#7A4FC0']]) { const m = Math.hypot(u - cx, y - cy); if (m < R) return Math.hypot(u - cx + R * .3, y - cy + R * .3) < R * .35 ? '#FFFFFF' : u - cx + y - cy > R * .35 ? o : c; }
      const h = hash2(u, y); if (h % 41 === 0) return n ? ['#FFFFFF', '#BFF6FF', '#FFD99A'][h % 3] : '#FFFFFF';
      return Math.sin(x * .05 + y * .09) + Math.sin(x * .09 - y * .05 + 2) > .9 ? (n ? '#2D1A62' : '#F0DDFB') : '';
    }),
  }),
  gueuleDragon: n => ({ // la gueule grande ouverte d'un gentil dragon : des dents, des écailles et deux gros yeux
    wall: pxTile(16, 16, (x, y) => n ? ((x + y) % 16 === 0 ? '#4B1A5E' : '#3A1552') : (x + y) % 16 === 0 ? '#FFB8CC' : '#FFC9D8'),
    floor: pxTile(32, 16, (x, y) => { const v = y % 8, q = Math.hypot((x + (y >> 3) * 8) % 16 - 7.5, v * 1.1 - 1); return q > 6.4 && q < 7.8 ? (n ? '#C2329F' : '#F58CB0') : q < 6.4 ? (n ? '#8A2380' : '#FFB3CB') : n ? '#6B1A6E' : '#FFA3BF'; }), // la langue
    plinthe: n ? '#FF8FE6' : '#F0709A', glow: n && 'rgba(255, 143, 230, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), e = gueule(a, y), D = n ? ['#4FE3B0', '#22A783', '#17705F', '#0F4A52'] : ['#B5F2CF', '#7FDDB0', '#4FBF92', '#2F8F78'];
      const r = e ** (1 / 2.6), ang = Math.atan2(y - 38, a);
      if (r < .99) { if (a < 24 || r < .82) return ''; const t = (ang * 9 + 30) % 1, h = (r - .82) / .17; return Math.abs(t - .5) * 2 < h ? (t < .5 ? '#FFFFFF' : n ? '#D9BDEE' : '#F2E3D0') : ''; } // les dents
      if (r < 1.07) return r < 1.02 ? (n ? '#7A2380' : '#E0608F') : r > 1.05 ? D[3] : D[0];
      const ex = Math.hypot(a - 58, y - 7); if (ex < 9) { if (ex > 7.8) return D[3]; if (Math.abs(a - 57) < 1.6 && Math.abs(y - 7) < 5) return '#2D1A62'; return Math.hypot(a - 55, y - 4) < 2 ? '#FFFFFF' : ex > 6 ? '#F0A83E' : '#FFD06B'; } // les yeux
      const row = Math.floor(y / 6), q = Math.hypot((a + (row & 1) * 5) % 10 - 5, y - row * 6); // les écailles
      return q > 5.6 ? D[3] : q > 4.5 ? D[2] : hash2((a + (row & 1) * 5) / 10 | 0, row) % 5 === 0 ? (n ? '#B07AF0' : '#C9A6F0') : q < 2.6 ? D[0] : D[1];
    }),
  }),
  salonVinyle: n => ({ // un disque géant autour de la fenêtre, un égaliseur de chaque côté
    wall: pxTile(12, 12, (x, y) => x % 12 === 0 ? (n ? '#4B1A72' : '#F4D9F2') : n ? '#2D1A62' : '#FFF3FB'),
    floor: pxTile(24, 12, (x, y) => ((x / 12 | 0) + (y / 6 | 0)) % 2 ? (n ? '#201246' : '#E7CFF5') : n ? '#4B1A72' : '#FBE9FF'), plinthe: n ? '#4FE3FF' : '#FF8FE6', glow: n && 'rgba(79, 227, 255, .55)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = u + .5, a = Math.abs(x), r = Math.hypot(x, y - 41), V = n ? ['#6B4AB0', '#1B0E3D', '#2D1A62', '#110927'] : ['#8E6BC0', '#46306F', '#5B4189', '#35206F'];
      if (r < 42) return r > 40.6 ? '#FFC46B' : '';
      if (r < 58) { const t = Math.atan2(y - 41, x), w = Math.abs(((t + .8) % Math.PI + Math.PI) % Math.PI - .35); return r < 45 ? (r < 43.4 ? '#FF4FD8' : n ? '#C2329F' : '#FF9CEB') : r > 57 ? V[3] : w < .16 && r % 3 > 1 ? V[0] : Math.floor(r) % 3 === 0 ? V[1] : V[2]; } // les sillons et leur reflet
      if (r < 59.4) return n ? '#7A2380' : '#D9BDEE';
      const c = Math.floor((a - 47) / 4), k = Math.floor((a - 47) % 4), h = [3, 6, 9, 12, 8, 5][c] ?? 0; // l'égaliseur, en bas
      const lv = Math.floor((72 - y) / 2.4), on = (72 - y) % 2.4 > .7; if (c >= 0 && k < 3 && lv < h && on) return lv > 8 ? '#FF4FD8' : lv > 4 ? '#FFC46B' : n ? '#4FE3FF' : '#4FCBE8';
      const nx = u < 0 ? u + 61 : u - 58, ny = y - 11; if (Math.hypot(nx + 1, (ny - 4) * 1.2) < 3 || nx > 1 && nx < 3 && ny > -6 && ny < 5 || nx > 1 && nx < 7 && ny > -7 && ny < -3 + nx * .2) return n ? '#FF8FE6' : '#C2329F'; // une note de musique
      return '';
    }),
  }),
  toitOrigami: n => ({ // un grand pliage de papier : des facettes pastel et des grues qui s'envolent
    wall: pxTile(24, 24, (x, y) => (x + y) % 24 === 0 || (x - y + 24) % 24 === 0 ? (n ? '#3A2476' : '#F1E4FB') : n ? '#2D1A62' : '#FDF8FF'),
    floor: pxTile(32, 32, (x, y) => { const t = (x + y) % 32, q = (x - y + 32) % 32; return t < 1 || q < 1 ? (n ? '#8E6BC0' : '#FFFFFF') : t < 16 === q < 16 ? (n ? '#35206F' : '#E7D6F7') : n ? '#4B2F86' : '#D9C4F0'; }),
    plinthe: n ? '#B07AF0' : '#C9A6E4', glow: n && 'rgba(176, 122, 240, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), toit = (a - 18) * 1.05 - 2, d = toit - y; if (d < 0) { const g = GRUE_PAPIER[Math.floor(y) - 51]?.[Math.floor(a) - 47]; return g && g !== '.' ? (n ? { a: '#FFD9F6', b: '#FF8FE6', c: '#C2329F' } : { a: '#FFD0F3', b: '#FF9CE3', c: '#E070C4' })[g] : ''; }
      if (d < 1.4) return n ? '#D9BDEE' : '#FFFFFF'; if (d < 5) return a % 9 < d ? (n ? '#8E6BC0' : '#D9BDEE') : n ? '#5B3A93' : '#C9A6E4'; // l'ourlet replié
      const i = Math.floor((a - 20) / 16), j = Math.floor(y / 16), fx = (a - 20) / 16 - i, fy = y / 16 - j, up = (i + j) % 2 ? fx + fy < 1 : fx > fy, h = hash2(i * 2 + (up ? 1 : 0), j) % 5;
      const e = (i + j) % 2 ? Math.abs(fx + fy - 1) : Math.abs(fx - fy); if (e < .06 || fx < .06 || fy < .06) return n ? '#D9BDEE' : '#FFFFFF';
      const P = n ? ['#A8329F', '#2D7FB5', '#5B2E96', '#D9803F', '#22806F'] : ['#FFB3EC', '#A6EBFA', '#D4B5FA', '#FFD99A', '#B0F0D0']; return up ? P[h] : mixHex(P[h], '#7A4FC0', .18);
    }),
  }),
  kaleidoHexagone: n => ({ // un kaléidoscope : le même motif de verre coloré répété tout autour de l'hexagone
    wall: pxTile(8, 8, () => n ? '#1B0E3D' : '#FFFAFF'),
    floor: pxTile(24, 28, (x, y) => { const p = (x + y * .577 + 48) % 12, q = (x - y * .577 + 48) % 12, l = y % 14; return p < 1 || q < 1 || l < 1 ? (n ? '#4B1A72' : '#FFFFFF') : [n ? '#35206F' : '#E7CFF5', n ? '#5B2E96' : '#F4B5E8', n ? '#2D3F8F' : '#BFF6FF'][((x + y * .577 + 48) / 12 + (y / 14 | 0) | 0) % 3]; }),
    plinthe: n ? '#4FE3FF' : '#B07AF0', glow: n && 'rgba(79, 227, 255, .6)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), h = hexa(a, y); if (h > 0) return h < 1.3 ? (n ? '#FFD9F4' : '#D9BDEE') : '';
      const L = n ? '#110927' : '#5B2E80', d = -h; if (d < 1.6 || Math.abs(d - 11) < .7 || Math.abs(d - 24) < .7) return L;
      const t = Math.abs(((Math.atan2(y - 41, a) / (Math.PI / 6)) % 1 + 1) % 1 - .5) * 2, ring = d < 11 ? 0 : d < 24 ? 1 : 2, k = (d - [0, 11, 24][ring]) / [11, 13, 20][ring];
      const z = t - k, w = t + k - 1; if (Math.abs(z) < .07 || Math.abs(w) < .07) return L;
      const c = z < 0 ? (w < 0 ? 0 : 1) : w < 0 ? 2 : 3, P = [['#FF4FD8', '#FFC46B', '#4FE3FF', '#B07AF0'], ['#4FE3B0', '#FF8FE6', '#7A5FF0', '#FFE27A'], ['#4FCBE8', '#B07AF0', '#FF6F8F', '#FFC46B']][ring][c];
      const lum = hash2(u + 200 >> 1, y >> 1) % 9 === 0; return lum ? mixHex(P, '#FFFFFF', .55) : n ? P : mixHex(P, '#FFFFFF', .3);
    }) + (n ? ` ${pignonSel(sel)}::after { filter: drop-shadow(0 0 .25em rgba(255, 79, 216, .4)); }` : ''),
  }),
  riad: n => ({ // un arc en fer à cheval, des zelliges et une frise d'étoiles
    wall: pxTile(8, 8, () => n ? '#2D1A62' : '#FFF6EA'),
    floor: pxTile(20, 20, (x, y) => { const X = Math.abs(x - 9.5), Y = Math.abs(y - 9.5), s = Math.min(Math.max(X, Y), (X + Y) * .707); return s < 2 ? '#FFC46B' : s < 5.5 ? (n ? '#2D7FB5' : '#4FCBE8') : s < 6.6 ? (n ? '#D9BDEE' : '#FFFFFF') : X > 7.5 && Y > 7.5 ? (n ? '#A8329F' : '#FF8FE6') : n ? '#201246' : '#D6F3FA'; }),
    plinthe: n ? '#FFC46B' : '#2D9FC5', glow: n && 'rgba(255, 196, 107, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), e = ferACheval(a, y), O = n ? ['#FFE9A8', '#FFC46B', '#E8943A'] : ['#FFF3CC', '#FFD080', '#E8A03E'];
      const lob = .03 * Math.abs(Math.sin(Math.atan2(42 - y, a) * 9)); // le bord festonné
      if (e < 1 - .02 - lob) return ''; if (e < 1.01) return O[2]; if (e < 1.05) return O[0];
      if (e < 1.17) { const t = y < 42 ? Math.floor(Math.atan2(42 - y, a) * 9) : Math.floor(-(y - 42) / 7); return e > 1.155 ? O[2] : t & 1 ? (n ? '#A8329F' : '#F07FA8') : n ? '#F0D9C4' : '#FFFFFF'; } // les claveaux bicolores
      const X = Math.abs((a + 6) % 14 - 7), Y = Math.abs((y + 3) % 14 - 7), s = Math.min(Math.max(X, Y), (X + Y) * .707); // les étoiles à huit branches
      return s < 1.4 ? O[1] : s < 3.4 ? (n ? '#4FE3FF' : '#4FCBE8') : s < 4.4 ? (n ? '#D9BDEE' : '#FFFFFF') : X > 5.4 && Y > 5.4 ? O[2] : X > 6 || Y > 6 ? (n ? '#4FE3B0' : '#6FD9AE') : n ? '#1F4F8F' : '#2D8FC0';
    }),
  }),
  templeSoleil: n => ({ // un temple à gradins : des losanges en escalier, un soleil gravé dans chaque coin
    wall: pxTile(16, 16, (x, y) => hash2(x >> 1, y) % 23 === 0 ? (n ? '#4B2A6E' : '#FBE3C0') : n ? '#35206F' : '#FFF3DC'),
    floor: pxTile(24, 16, (x, y) => { const v = Math.floor((Math.abs(x - 11.5) + Math.abs(y - 7.5) * 1.4) / 3) % 4; return [n ? '#FF4FD8' : '#FF7F9C', n ? '#4B1A72' : '#FFC98A', n ? '#2D9FC5' : '#4FCBC0', n ? '#35206F' : '#F0A860'][v]; }),
    plinthe: n ? '#FFC46B' : '#D9803F', glow: n && 'rgba(255, 196, 107, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), A = Math.floor(a / 4) * 4 + 2, Y = Math.floor(y / 4) * 4 + 1.5, e = losange(A, Y), P = n ? ['#D9803F', '#A8583F', '#7A3E5E', '#5B2E5E'] : ['#FFD099', '#F0AC6B', '#D9874F', '#A85F4B'];
      if (e < 1) return '';
      const b = Math.floor((e - 1) * 15), lum = losange(A - 4, Y) < 1 || losange(A, Y + (Y < 41 ? 4 : -4)) < 1; // les gradins, marche par marche
      const sx = a - 60, sy = y - (y < 41 ? 9 : 66), r = Math.hypot(sx, sy), t = Math.atan2(sy, sx) / Math.PI * 6; // les soleils
      if (r < 5) return r < 1.6 || Math.abs(sx) > 1 && Math.abs(sx) < 2.6 && Math.abs(sy + 1) < .8 || Math.abs(sy - 2) < .7 && Math.abs(sx) < 2 ? '#A85F2E' : sx + sy < -2 ? '#FFF0B8' : '#FFC93C'; if (r < 9 && Math.abs(t - Math.round(t)) < .3 && r > 5.8) return n ? '#FFC46B' : '#FFE27A';
      if (lum) return b < 1 ? (n ? '#4FE3FF' : '#4FCBC0') : P[0]; const fx = a % 4, fy = y % 4; if (fx < 1 || fy < 1) return P[(b + 1) % 3 + 1 > 3 ? 3 : (b % 3) + 1];
      return b % 3 === 1 ? (n ? '#C2329F' : '#F0708F') : b % 3 === 2 ? P[1] : P[0];
    }),
  }),
  cabaneCrayons: n => ({ // un toit fait de crayons de couleur géants, taillés en pointe vers la fenêtre
    wall: pxTile(16, 12, (x, y) => y === 11 ? (n ? '#4B3F96' : '#CFE6FF') : x === 2 ? (n ? '#7A2380' : '#FFC4DC') : n ? '#2D1A62' : '#FFFDF8'), // une page de cahier
    floor: pxTile(24, 12, (x, y) => y % 6 === 0 ? (n ? '#4B2A5E' : '#D99A5F') : (x + (y / 6 | 0) * 12) % 24 === 0 ? (n ? '#4B2A5E' : '#D99A5F') : n ? '#6B3F6E' : '#F5C48F'), plinthe: n ? '#FFC46B' : '#FF8FE6', glow: n && 'rgba(255, 196, 107, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), i = Math.floor((a - 12) / 8), fx = (a - 12) - i * 8; if (i < 0) return '';
      const bout = [2, 9, 16, 25, 35, 49, 62, 70][i] ?? 72, d = bout - y, m = Math.abs(fx - 4), C = [['#FF4F8F', '#FF9CBF', '#B8245F'], ['#FF9A4C', '#FFC98A', '#C2602E'], ['#FFD04F', '#FFEDA8', '#D9983A'], ['#4FCB7C', '#A6F0B5', '#22905F'], ['#4FCBE8', '#B5F3FF', '#2D7FB5'], ['#7A6FF0', '#B9B3FF', '#4B3FB0'], ['#B07AF0', '#DDB9FF', '#7A3FC0'], ['#FF6FD0', '#FFB3EC', '#A8329F']][i % 8];
      if (d < 0) return ''; if (d < 10) { if (m > d * .42 + .3) return ''; return d < 3.4 ? C[0] : fx < 3 ? '#FFE9C9' : fx > 5 ? '#D9A877' : '#F5CFA0'; } // la mine et le bois
      if (d < 12 && Math.abs(((fx + 1) % 3) - 1.5) < .6) return '#F5CFA0';
      return fx < 1 ? C[2] : fx < 3 ? C[1] : fx > 6 ? C[2] : (Math.floor(d) === 24 || Math.floor(d) === 26) ? '#FFE27A' : C[0];
    }),
  }),
  foretEnchantee: n => ({ // deux arbres se penchent et se rejoignent en ogive, des champignons luisent au pied
    wall: pxTile(24, 24, (x, y) => (x === 5 && y === 7 || x === 17 && y === 18) ? (n ? '#4FE3B0' : '#FFFFFF') : n ? '#16305A' : '#EFFBEA'),
    floor: pxTile(32, 16, (x, y) => { const h = hash2(x, y); return y < 2 && h % 3 ? (n ? '#22A783' : '#A6E88F') : h % 13 === 0 ? (n ? '#4FE3B0' : '#FF8FE6') : h % 5 === 0 ? (n ? '#17605F' : '#8FD98A') : n ? '#124A52' : '#7FCB7C'; }),
    plinthe: n ? '#4FE3B0' : '#5FB56A', glow: n && 'rgba(79, 227, 176, .55)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), o = ogive(a, y) + Math.sin(y * .35 + (u < 0 ? 1 : 0)) * .8, T = n ? ['#8E6BC0', '#5B3A83', '#3A2060'] : ['#D9A877', '#A8734F', '#7A4A4E'], F = n ? ['#4FE3B0', '#22A783', '#17605F', '#0F3F52'] : ['#C4F5A6', '#7FD98A', '#4FB56A', '#2F8F5F'];
      const L = u < 0 ? 0 : 5; for (const [cx, h, w, c] of [[60, 9, 5, 0], [51 + L * .4, 5, 3.4, 1], [66, 5, 3, 2]]) { const v = 72 - y; if (v < h && v > h - w * .8 && ((a - cx) / w) ** 2 + ((v - h + w * .8) / (w * .8)) ** 2 < 1) return (Math.floor(a) * 3 + Math.floor(y) * 2) % 7 === 0 ? '#FFFFFF' : [n ? '#FF4FD8' : '#FF6F9C', n ? '#4FE3FF' : '#FFB061', '#B07AF0'][c]; if (v >= 0 && v <= h - w * .8 && Math.abs(a - cx) < w * .36) return n ? '#D9BDEE' : '#FFF7E6'; } // les champignons
      const lianes = [[24, 6], [31, 11], [39, 8], [46, 13]].some(([x, l]) => Math.round(a) === x && o < 0 && ogive(a, y - l) > 0); if (o < 0) { if (lianes) return y % 3 < 1 ? (n ? '#FFE9A0' : '#FF8FE6') : F[1]; return ''; }
      if (o < 7) return o < 1 ? T[2] : o < 2.6 ? T[0] : o > 6 ? T[2] : (Math.floor(y * .7 + a) % 7 === 0) ? T[2] : T[1]; // le tronc
      const q = Math.sin(a * .55 + (y >> 3)) * 2 + (y + (u < 0 ? 3 : 0)) % 9; return hash2(u, y) % 47 === 0 ? (n ? '#FFE9A0' : '#FFFFFF') : q < 1.4 ? F[0] : q < 4.6 ? F[1] : q < 7 ? F[2] : F[3]; // le feuillage
    }),
  }),
  carapace: n => ({ // l'intérieur d'une carapace : de grandes écailles autour de l'hexagone
    wall: pxTile(8, 8, () => n ? '#1F2A5E' : '#F6FCEB'),
    floor: pxTile(24, 16, (x, y) => { const h = hash2(x >> 1, y); return h % 17 === 0 ? (n ? '#FFC46B' : '#FFFFFF') : h % 7 === 0 ? (n ? '#4B3F86' : '#F0D09A') : n ? '#3A2F76' : '#FBE3B5'; }), plinthe: n ? '#4FE3B0' : '#5FB592', glow: n && 'rgba(79, 227, 176, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = u + .5, a = Math.abs(x), d = -hexa(a, y), G = n ? ['#A6F0CE', '#4FCB9C', '#22907F', '#17605F', '#0F3F52'] : ['#E3FFD9', '#A6E8A8', '#6FCB96', '#4FA88A', '#2F7F78'];
      if (d < 0) return ''; if (d < 5) { const t = Math.atan2(y - 41, a) * 6; return d < 1 || d > 4 ? G[4] : Math.abs(t - Math.round(t)) < .12 ? G[4] : d < 2.4 ? (n ? '#FFE9A8' : '#FFF3CC') : n ? '#E8A94E' : '#FFD99A'; } // le rebord clair
      const H = (px, py) => { let m = 1e9, m2 = 1e9; for (let j = -2; j < 7; j++) for (let i = -1; i < 7; i++) { const cx = i * 19 + (j & 1) * 9.5 + 4, cy = j * 16 - 6, q = Math.max(Math.abs(px - cx) * 1.05, Math.abs(px - cx) * .52 + Math.abs(py - cy) * .95); if (q < m) { m2 = m; m = q; } else if (q < m2) m2 = q; } return [m, m2 - m]; };
      const [m, e] = H(a, y); return e < 1.5 ? G[4] : m < 2.4 ? G[0] : Math.abs(m - 5.4) < .8 ? G[3] : m > 7 ? G[2] : G[1];
    }),
  }),
  grandeVague: n => ({ // une vague s'enroule autour de la fenêtre, comme sur une estampe
    wall: pxTile(8, 8, () => n ? '#241F6A' : '#FFF9EC'),
    floor: pxTile(32, 12, (x, y) => { const q = Math.hypot((x + (y / 6 | 0) * 8) % 16 - 7.5, (y % 6) - 6); return q < 2 ? (n ? '#D9BDEE' : '#FFFFFF') : q < 4 ? (n ? '#2D5FB5' : '#4FA8E0') : q < 6 ? (n ? '#8FB8F0' : '#D9F2FF') : q < 8 ? (n ? '#2D3F9F' : '#3F7FC9') : n ? '#8FB8F0' : '#D9F2FF'; }),
    plinthe: n ? '#8FF0FF' : '#2D6FB5', glow: n && 'rgba(143, 240, 255, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = u + .5, r = Math.hypot(x, y - 41), t = Math.atan2(y - 41, x), V = n ? ['#FFFFFF', '#8FD0FF', '#3F6FD9', '#2D3F9F', '#1F2468'] : ['#FFFFFF', '#BFE9FF', '#5FB5EE', '#2F7FCB', '#1F4F96'];
      const ec = 45 + Math.abs(Math.sin(t * 7)) * 3.4 + Math.sin(t * 19) * 1; if (r < 41.5) return ''; if (r < ec) return r < 43 ? (Math.sin(t * 26) > 0 ? V[0] : '') : V[0]; if (r < ec + 1.2) return V[1]; // l'écume griffue
      if (y < 24 && x > 52) { const s = Math.hypot(x - 60, y - 12); if (s < 7) return s > 6 ? (n ? '#C2329F' : '#D9503F') : n ? '#FF6FA8' : '#FF7F5F'; } // le soleil rouge
      const w = (r - 45 + t * 7 + 60) % 9; if (r > 78) return hash2(u, y) % 9 === 0 ? V[0] : V[4]; return w < 1.4 ? V[1] : w < 4 ? V[2] : w < 7.4 ? V[3] : V[4];
    }),
  }),
  chateauCartes: n => ({ // un château de cartes : cœurs, piques, trèfles et carreaux
    wall: pxTile(12, 12, (x, y) => (x + y) % 12 === 0 || (x - y + 12) % 12 === 0 ? (n ? '#4B1A72' : '#FFE3EE') : n ? '#2D1A62' : '#FFFAFC'),
    floor: pxTile(24, 24, (x, y) => (x / 12 | 0) + (y / 12 | 0) & 1 ? (n ? '#201246' : '#5B3A96') : n ? '#D9BDEE' : '#FFFFFF'), plinthe: n ? '#FF4FD8' : '#E8325F', glow: n && 'rgba(255, 79, 216, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), e = losange(a, y); if (e < 1) return ''; if (e < 1.035) return '#FFC46B'; if (e < 1.07) return n ? '#E8325F' : '#E8325F';
      const i = Math.floor((a + 4) / 15), j = Math.floor((y + 2) / 19), fx = Math.floor(a + 4 - i * 15), fy = Math.floor(y + 2 - j * 19), B = n ? '#4B1A72' : '#B58AE0';
      if (fx < 1 || fy < 1 || fx > 13 || fy > 17) return n ? '#150B31' : '#5B2E80'; const dos = (i + j) % 3 === 2;
      if ((fx === 1 || fx === 13) && (fy === 1 || fy === 17)) return n ? '#150B31' : '#5B2E80';
      if (dos) return fx < 3 || fx > 11 || fy < 3 || fy > 15 ? '#FFFFFF' : (fx + fy) % 4 === 0 || (fx - fy + 40) % 4 === 0 ? '#FFB3EC' : n ? '#A8329F' : '#E85FC4'; // le dos des cartes
      const k = ['coeur', 'pique', 'carreau', 'trefle'][(i + j * 3) % 4], g = CARTES[k][fy - 6]?.[u < 0 ? 10 - fx : fx - 4], R = k === 'coeur' || k === 'carreau' ? '#F0325F' : '#35206F';
      if (g && g !== '.') return R; if (fx < 4 && fy < 5 && fx > 1 && fy > 2 || fx > 10 && fx < 13 && fy > 13 && fy < 16) return R; return n ? '#F1E4FB' : '#FFFFFF';
    }),
  }),
  theiereGeante: n => ({ // dans une théière : l'anse d'un côté, le bec de l'autre, de la vapeur et des fleurs peintes
    wall: pxTile(20, 20, (x, y) => { const d = Math.abs(x - 10) + Math.abs(y - 10); return d < 1.5 ? (n ? '#FFC46B' : '#FFC98A') : d === 2 ? (n ? '#FF8FE6' : '#FFB3DC') : n ? '#2D1A62' : '#FFF9F2'; }),
    floor: pxTile(16, 16, (x, y) => { const c = x < 8, l = y < 8; return c && l ? (n ? '#A8329F' : '#FF9CCB') : c || l ? (n ? '#5B2380' : '#FFCFE4') : n ? '#35206F' : '#FFFFFF'; }), // une nappe vichy
    plinthe: n ? '#FF8FE6' : '#F070B0', glow: n && 'rgba(255, 143, 230, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = u + .5, e = panse(x, y), P = n ? ['#D9F2FF', '#8FD0E8', '#4F8FC9', '#2D4F96'] : ['#FFFFFF', '#D6F3FA', '#8FD6EA', '#4F9FC9'], S = n ? '#110927' : '#D9BDEE';
      if (e < .84) return ''; if (e < .87) return '#FFC46B'; if (e < 1) { const t = Math.atan2((y - 42) / 47, x / 60) * 6, f = Math.hypot((t - Math.round(t)) * 9, (e - .935) * 55); return e > .985 ? P[3] : f < 1.1 ? '#FFC46B' : f < 2.8 ? (Math.round(t) & 1 ? '#FF6FB8' : '#7A6FF0') : x < 0 ? P[0] : P[1]; } // la porcelaine peinte
      if (x < 0) { const h = Math.hypot((x + 57) / 13, (y - 38) / 22); if (h < 1 && h > .58) return h > .92 || h < .66 ? P[3] : x < -62 ? P[0] : P[1]; } // l'anse
      else { const m = 60 + (50 - y) * .1, w = 3.4 + Math.max(0, y - 26) * .2; if (y > 14 && y < 62 && Math.abs(x - m) < w) return Math.abs(x - m) > w - 1 || y < 15.5 ? P[3] : y < 19 ? '#FFC46B' : x < m ? P[0] : P[1]; const v = 12 - y; if (v > 0 && Math.abs(x - 63 + Math.sin(y * .7) * 1.6) < 1.7) return n ? '#D9BDEE' : '#FFFFFF'; }
      const d = Math.hypot((x + 63) / 1, y - 7); if (n && d < 5 && Math.hypot(x + 60.5, y - 5.5) > 4) return '#FFE9A8'; if (!n && d < 4) return '#FFFFFF';
      return hash2(u, y) % 43 === 0 ? (n ? '#FFFFFF' : '#FFFFFF') : y < 26 ? S : y < 50 ? (n ? '#241050' : '#EBCDEB') : n ? '#4B1A72' : '#FBD9EA';
    }),
  }),
  maisonPainEpice: n => ({ // une maison en pain d'épice : glaçage qui coule, bonbons et sucres d'orge
    wall: pxTile(24, 24, (x, y) => { const d = Math.hypot(x - 11.5, y - 11.5); return d < 1.6 ? (n ? '#8E5BB5' : '#FFC9DC') : n ? '#3A1F5E' : '#FFF6E9'; }),
    floor: pxTile(20, 20, (x, y) => x % 20 === 0 || y % 20 === 0 ? (n ? '#4B2A5E' : '#B5703A') : [[5, 5], [15, 5], [5, 15], [15, 15], [10, 10]].some(([a, b]) => Math.hypot(x - a, y - b) < 1.4) ? (n ? '#4B2A5E' : '#B5703A') : y % 20 === 1 || x % 20 === 1 ? (n ? '#A8658A' : '#F5C48F') : n ? '#7A4668' : '#E0A262'), // de gros biscuits
    plinthe: n ? '#FF8FE6' : '#FFFFFF', glow: n && 'rgba(255, 143, 230, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), d = (a - 17) * .95 - y, W = n ? '#E7CFF5' : '#FFFFFF', B = n ? ['#B5708A', '#8F4F72', '#6B3A60'] : ['#E8AC6B', '#CF8A4A', '#A8683A'];
      if (a > 60 && d < -9) { if (y > 70) return W; return (a + y * 1.1) % 8 < 4 ? '#FF4F7F' : W; } // les sucres d'orge
      if (a > 58.6 && a <= 60 && d < -9) return n ? '#A8329F' : '#D9A8C4';
      const goutte = 4.4 + [1, 4, 6, 3, 1, 5, 2][Math.floor(a / 4) % 7] * (Math.abs(a % 4 - 2) < 1.6 ? 1 : .2); if (d < 0) return -d < goutte ? (-d > goutte - 1 ? (n ? '#B99AD9' : '#F0D9EA') : W) : ''; // le glaçage
      if (d < 7) { const t = (a * 1.38) % 11, e = Math.hypot(t - 5.5, d - 3.5), C = ['#FF4FD8', '#4FE3FF', '#FFD04F', '#4FCB7C', '#B07AF0'][Math.floor(a * 1.38 / 11) % 5]; if (e < 3) return e < 1.2 ? '#FFFFFF' : C; return d > 6 ? B[2] : W; } // les bonbons
      const X = (a + (Math.floor(d / 9) & 1) * 6) % 12, Y = d % 9; if (Y < 1) return W; if (Math.abs(X - 6) ** 2 / 30 + (Y - 1) / 9 > 1) return W; return Y > 7 ? B[2] : X < 4 ? B[0] : B[1]; // les tuiles en biscuit
    }),
  }),
  nidDouillet: n => ({ // un nid tressé tout autour de la fenêtre, des œufs, des plumes et des feuilles
    wall: pxTile(24, 24, (x, y) => (x === 6 && y === 6 || x === 18 && y === 18) ? (n ? '#FFC46B' : '#FFD99A') : n ? '#2D2468' : '#F6FCFF'),
    floor: pxTile(24, 12, (x, y) => { const h = (x * 3 + y * 7 + (hash2(x >> 2, y) % 3)) % 9; return h < 2 ? (n ? '#A8708A' : '#F0CF9A') : h < 5 ? (n ? '#7A4A72' : '#DDB07A') : h < 8 ? (n ? '#5F3A66' : '#C9955F') : n ? '#4B2A5E' : '#A8734F'; }),
    plinthe: n ? '#FFC46B' : '#A8734F', glow: n && 'rgba(255, 196, 107, .45)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = u + .5, a = Math.abs(x), r = Math.hypot(x, y - 41), t = Math.atan2(y - 41, x), B = n ? ['#D9A0A8', '#A8708A', '#7A4A72', '#4B2A5E'] : ['#F5D9A8', '#DDB07A', '#B98556', '#7F563F'];
      for (const [ex, ey, c, o] of [[58, 66, '#8FD6EA', '#4F9FC9'], [49, 69, '#FFC9DC', '#E88FB5'], [65, 70, '#D4F0B0', '#8FC47F']]) { const q = Math.hypot((a - ex) / 4.6, (y - ey) / 6); if (q < 1) return q > .82 ? o : (Math.floor(a) * 5 + Math.floor(y) * 3) % 11 === 0 ? o : a < ex - 1 && y < ey - 1 ? '#FFFFFF' : c; } // les œufs
      const bord = 43 + Math.sin(t * 23) * 1.1 + Math.sin(t * 41) * .8, fin = 57 + Math.sin(t * 17) * 2 + Math.sin(t * 31) * 1.4; if (r < bord) return '';
      if (r < fin) { const k = (r + Math.sin(t * 9) * 3 + t * 6 + 60) % 5, l = (r - Math.sin(t * 7 + 2) * 3 - t * 5 + 60) % 7; return l < 1 ? B[0] : k < 1 ? B[3] : k < 2.6 ? B[1] : k < 4 ? B[2] : B[1]; } // les brindilles
      for (const [px, py, k] of [[61, 12, 0], [50, 4, 1], [66, 30, 1]]) { const dx = a - px, dy = y - py, L = dx * .7 + dy * .7, W = Math.abs(dx * .7 - dy * .7); if (Math.abs(L) < 6 && W < 2.6 * (1 - (L / 6) ** 2) + .3) return W < .5 ? (k ? (n ? '#17705F' : '#3F9F6A') : '#A98BD0') : k ? (n ? '#22A783' : '#8FDF8F') : n ? '#F1E4FB' : '#FFFFFF'; } // une plume et des feuilles
      return n && hash2(u, y) % 53 === 0 ? '#D9BDEE' : '';
    }),
  }),
  boiteAquarelle: n => ({ // une boîte d'aquarelle à six côtés : ses godets, un pinceau et des taches sur le papier
    wall: pxTile(48, 48, (x, y) => { for (const [cx, cy, r, c, d] of [[10, 12, 5, '#FFD9EC', '#4B1A72'], [34, 30, 6, '#D9F4FF', '#1F3A7A'], [16, 40, 4, '#FFF0C4', '#4B3A62']]) { const q = Math.hypot(x - cx, y - cy) + Math.sin(Math.atan2(y - cy, x - cx) * 5); if (q < r) return n ? d : c; } return hash2(x, y) % 29 === 0 ? (n ? '#35206F' : '#F1E9F7') : n ? '#2D1A62' : '#FFFDFB'; }),
    floor: pxTile(32, 16, (x, y) => { const h = hash2(x >> 1, y >> 1) % 61; return h < 5 ? ['#FF4FD8', '#4FCBE8', '#FFC93C', '#4FCB7C', '#B07AF0'][h] : y % 8 === 0 ? (n ? '#4B2A5E' : '#D9A877') : n ? '#5F3F76' : '#F0CFA8'; }), // un plancher d'atelier taché
    plinthe: n ? '#4FE3FF' : '#7A6FF0', glow: n && 'rgba(79, 227, 255, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), d = -hexa(a, y), M = n ? ['#D9BDEE', '#A98BD0', '#5B3A93', '#35206F'] : ['#FFFFFF', '#E7DDF5', '#C4B2E0', '#8E75B8']; if (d < 0) return ''; if (d < 3) return d < 1 ? M[3] : d < 2 ? M[0] : M[2];
      const C = [['#FF4F7F', '#FFB3C9', '#C2325F'], ['#FF9A4C', '#FFD0A0', '#D9702E'], ['#FFD04F', '#FFF0B8', '#E8A53A'], ['#4FCB7C', '#B5F0C4', '#2F9A5F'], ['#4FCBE8', '#C4F3FF', '#2D8FC0'], ['#6F7FF0', '#C0C8FF', '#4553C2'], ['#B07AF0', '#E0C9FF', '#7F4FC9'], ['#FF6FD0', '#FFC9EE', '#C23F9F']];
      const j = Math.floor((y + 1) / 15), fy = (y + 1) - j * 15, i = Math.floor((a - 24) / 15), fx = a - 24 - i * 15, dx = Math.abs(fx - 7.5), dy = Math.abs(fy - 7.5);
      if (dx < 6 && dy < 6 && !(dx > 5 && dy > 5)) { const c = C[(i * 3 + j + (u < 0 ? 0 : 4)) % 8]; if (dx > 5 || dy > 5) return M[3]; const q = Math.hypot((fx - 7.5) / 1.25, fy - 8.6); return fy < 3.6 ? c[2] : q < 3.4 ? (fx < 6 && fy < 8 ? '#FFFFFF' : c[1]) : q < 4.2 ? c[2] : c[0]; } // les godets
      return dx > 7 || dy > 7 ? M[2] : M[1];
    }),
  }),
  ailesPapillon: n => ({ // un papillon immense, posé derrière la fenêtre : deux ailes de vitrail
    wall: pxTile(32, 32, (x, y) => { const m = [[8, 8], [24, 22]].some(([a, b]) => Math.abs(Math.abs(x - a) - 1.5) < 1 && Math.abs(y - b) < 2 - Math.abs(x - a) * .3); return m ? (n ? '#7A5FB0' : '#E7D6F7') : n ? '#1F1B5A' : '#FBF7FF'; }),
    floor: pxTile(32, 16, (x, y) => { const h = hash2(x, y) % 67; return h < 3 ? ['#FF8FE6', '#FFFFFF', '#FFC46B'][h] : (x * 5 + y * 3) % 11 < 2 ? (n ? '#22907F' : '#8FD98A') : n ? '#17605F' : '#B5EBA6'; }), plinthe: n ? '#FF4FD8' : '#7FCB7C', glow: n && 'rgba(255, 79, 216, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), K = n ? '#110927' : '#4B2A7A', haut = Math.hypot((a - 38) / 31, (y - 24 + (a - 38) * .3) / 27), bas = Math.hypot((a - 36) / 25, (y - 58) / 19), w = Math.min(haut, bas); if (a < 38.5 && y > 21 && y < 61) return ''; const bord = a - 19 - (y < 41 ? Math.max(0, 21 - y) * .45 : Math.max(0, y - 61) * .8); if (w > 1 || bord < 0) return ''; if (bord < 1.4) return K; // l'aile s'affine vers le corps
      const H = haut < bas, cx = H ? 12 : 14, cy = H ? 40 : 48, t = Math.atan2(y - cy, a - cx) * (H ? 7 : 6), r = Math.hypot(a - cx, y - cy), v = Math.abs(t - Math.round(t));
      if (w > .93) return K; if (w > .8) { const q = Math.hypot((t * 2 - Math.round(t * 2)) * 4, (w - .865) * 28); return q < 1.3 ? '#FFFFFF' : K; } // la bordure à pois
      if (v < .07 || Math.abs(w - .5) < .025) return K; const oe = H ? Math.hypot(a - 53, y - 20) : Math.hypot(a - 47, y - 62); if (oe < 5.5) return oe < 1.8 ? '#FFFFFF' : oe < 3.6 ? (n ? '#2D3FC9' : '#5B4FD0') : oe < 4.7 ? '#FFD04F' : K; // les ocelles
      const P = n ? ['#FF4FD8', '#B04FE8', '#4F6FF0', '#4FE3FF'] : ['#FF8FD0', '#C99AF5', '#8FA8FA', '#8FE8FA'], P2 = n ? ['#FFC46B', '#FF7F6F', '#FF4FA8', '#C24FE0'] : ['#FFD98F', '#FFB08F', '#FF9CC4', '#D9A6F5']; const q = Math.min(3, Math.floor(w * 4.6)); return (H ? P : P2)[q];
    }) + (n ? ` ${pignonSel(sel)}::after { filter: drop-shadow(0 0 .3em rgba(255, 79, 216, .4)); }` : ''),
  }),
  cabaneDraps: n => ({ // une cabane de draps : deux pans de tissu, une guirlande de lampions et des coussins
    wall: pxTile(24, 24, (x, y) => { return Math.abs(x - 6) + Math.abs(y - 6) < 2 || Math.abs(x - 18) + Math.abs(y - 18) < 2 ? (n ? '#FFC46B' : '#FFDDA8') : n ? '#3A2470' : '#FFF7F0'; }),
    floor: pxTile(24, 24, (x, y) => { const q = (x % 12 < 1 || y % 12 < 1), c = ((x / 12 | 0) + (y / 12 | 0)) & 1; return q ? (n ? '#8E6BC0' : '#FFFFFF') : c ? (n ? '#5B3A93' : '#FFC9DC') : n ? '#4B2F86' : '#D4E3FF'; }), // un plaid
    plinthe: n ? '#FFC46B' : '#FF9CC4', glow: n && 'rgba(255, 196, 107, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), g = u < 0, lim = 20 + y * .62 + Math.sin(y * .16) * 1.6;
      for (const [cx, cy, w, h, c] of [[62, 66, 8, 6, 0], [53, 69, 6, 4, 1], [66, 58, 6, 4.4, 2]]) { const e = Math.abs((a - cx) / w) ** 3 + Math.abs((y - cy) / h) ** 3; if (e < 1) { const C = [['#FF8FC4', '#FFC4E0', '#D95F9F'], ['#6FC4F0', '#B5E8FF', '#3F8FCB'], ['#FFD04F', '#FFEDA8', '#E8A53A']][c]; return e > .72 && y > cy ? C[2] : y < cy - h * .45 ? C[1] : Math.hypot(a - cx, y - cy) < 1 ? C[2] : C[0]; } } // les coussins
      const gy = 13 + 12 * ((a - 17) / 50) ** 1.6 + 3 * Math.sin((a - 17) / 50 * Math.PI) + (a - 17) * .35, k = (a - 21) % 9, kk = Math.floor((a - 21) / 9); // la guirlande
      if (a > 22) { if (Math.abs(y - gy) < .6) return n ? '#D9BDEE' : '#8E6BC0'; const L = Math.hypot(k - 4.5, y - gy - 3); if (L < 2.5 && a > 30) return L < 1.1 ? '#FFFFFF' : ['#FFD04F', '#FF8FE6', '#6FE3FF'][kk % 3]; }
      if (a < lim) return ''; const f = (a - 20) / (y + 14), pli = (f * 21) % 3, T = g ? (n ? ['#7A6FD9', '#5B4FB5', '#43378F'] : ['#E3EEFF', '#C4DAFF', '#A3C0F2']) : n ? ['#C25FA8', '#A0448F', '#7A2F72'] : ['#FFE3EF', '#FFC9DE', '#F5A9C8'];
      if (a < lim + 1.6) return n ? '#F1E4FB' : '#FFFFFF'; if (Math.abs(a - 56 - Math.sin(y)) < 0) return ''; if (g ? Math.floor(y / 6) % 2 && pli > .5 && pli < 1.4 : Math.hypot((a * 1.1) % 10 - 5, y % 10 - 5) < 1.7) return n ? '#D9BDEE' : '#FFFFFF'; return pli < 1 ? T[0] : pli < 2.1 ? T[1] : T[2];
    }),
  }),
  pullJacquard: n => ({ // tout en tricot : des mailles, des losanges et des flocons
    wall: pxTile(6, 6, (x, y) => { const m = (y + Math.abs(x % 6 - 2.5) | 0) % 6; return m === 0 ? (n ? '#3F2A7A' : '#F2E6EE') : n ? '#33206B' : '#FFFAF6'; }),
    floor: pxTile(12, 12, (x, y) => { const v = (y + (x % 4 < 2 ? x % 4 : 3 - x % 4)) % 4, r = (y >> 2) % 3; return v === 0 ? (n ? '#5B2350' : '#C94F6F') : r === 1 && x % 4 < 2 ? (n ? '#E7CFF5' : '#FFFFFF') : n ? '#8A2F62' : '#F0708F'; }), plinthe: n ? '#FF8FE6' : '#FFFFFF', glow: n && 'rgba(255, 143, 230, .45)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), e = losange(a, y); if (e < 1) return ''; const d = (e - 1) * 38, C = n ? { r: '#C2325F', b: '#35409F', w: '#F1E4FB', g: '#22907F', y: '#FFC46B' } : { r: '#F0607F', b: '#5B7FD9', w: '#FFFFFF', g: '#4FBF92', y: '#FFD080' };
      if (d < 5) return (Math.floor(a + y) % 4 < 2) === (d < 2.5) ? C.w : C.r; // les côtes du bord
      const X = Math.floor(a), Y = Math.floor(y), my = Y % 24, mail = (Y + (X % 2 ? 1 : 0)) % 3 === 0; let c;
      if (my < 13) { const fx = Math.abs(X % 14 - 7), fy = Math.abs(my - 6), et = fx === 0 && fy < 6 || fy === 0 && fx < 6 || fx === fy && fx < 5 || fx + fy === 5 && (fx === 1 || fy === 1); c = et ? C.w : C.r; } // les flocons
      else if (my === 13 || my === 23) c = C.w; else { const q = Math.abs(X % 10 - 5) + Math.abs(my - 18); c = q < 2 ? C.y : q < 5 ? C.w : C.b; if (q === 5) c = C.g; }
      return mail ? mixHex(c, '#2D1A62', n ? .22 : .12) : c;
    }),
  }),
  cageDoree: n => ({ // une cage dorée grande ouverte : les barreaux se rejoignent en haut, des oiseaux sont perchés dessus
    wall: pxTile(8, 8, () => n ? '#241F6A' : '#F3FBFF'),
    floor: pxTile(24, 12, (x, y) => { const h = hash2(x, y) % 53; return y < 1 ? '#FFC46B' : h < 2 ? (n ? '#FF8FE6' : '#FFFFFF') : (x + y) % 12 === 0 || (x - y + 12) % 12 === 0 ? (n ? '#C98A5F' : '#E8B56B') : n ? '#4B2F6E' : '#FBE3B5'; }), plinthe: '#FFC46B', glow: n && 'rgba(255, 196, 107, .55)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), o = ogive(a, y), O = ['#FFF0C4', '#FFC93C', '#D9883A'];
      for (const [px, py, k] of [[56, 27, 0], [45, 8, 1], [62, 50, 2]]) { const r = OISEAU_CAGE[Math.floor(y) - py]?.[u < 0 ? Math.floor(a) - px + 5 : 5 + px - Math.floor(a)]; if (r && r !== '.') return { b: ['#FF8FC4', '#6FC4F0', '#FFD04F'][k], l: ['#FFD0E6', '#C4EBFF', '#FFF0B8'][k], d: ['#D95F9F', '#3F8FCB', '#E8A53A'][k], k: '#2D1A62', o: '#FF7F3F' }[r]; }
      if (o < 0) return ''; if (o < 4) return o < 1.2 ? O[0] : o < 3 ? O[1] : O[2];
      if ([38, 60].some(v => y > v && y < v + 2.4)) return y < 0 ? O[0] : (y % 1 < .5 && Math.floor(y) % 2) ? O[1] : O[2]; // les cerclages
      const pied = 67.5 - (67.5 - 12) * 0, t = Math.max(0, (60 - y) / 60), k = o * (1 + t * .35) % 7; if (k > 4.6) return k < 5.3 ? O[0] : k < 6.3 ? O[1] : O[2];
      const f = Math.sin(a * .5 + y * .23) + Math.sin(a * .21 - y * .4); if (f > 1.35) return n ? '#22A783' : '#8FDF9A'; if (f > 1.1) return n ? '#17605F' : '#5FBF7F'; // du feuillage derrière
      return n ? (hash2(u, y) % 41 === 0 ? '#FFFFFF' : y < 30 ? '#110927' : '#1F1550') : y < 30 ? '#BFE9FF' : '#DDF5FF';
    }),
  }),
  teleRetro: n => ({ // la fenêtre dans une vieille télé : deux antennes, des boutons et une grille de haut-parleur
    wall: pxTile(8, 8, () => n ? '#1B1550' : '#FFF9F2'),
    floor: pxTile(32, 32, (x, y) => { const q = Math.hypot((x % 16) - 7.5, (y % 16) - 7.5), k = ((x >> 4) + (y >> 4)) & 1; return q < 3 ? (n ? '#FFC46B' : '#FFFFFF') : q < 5.4 ? (k ? '#FF9A4C' : '#4FC4B5') : q < 7.4 ? (k ? (n ? '#A8325F' : '#FFC46B') : n ? '#2D6F8F' : '#A6E8DC') : n ? '#4B2350' : '#F5D0A8'; }), // une moquette des années 70
    plinthe: n ? '#FF9A4C' : '#C9743F', glow: n && 'rgba(255, 154, 76, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = u + .5, a = Math.abs(x), B = n ? ['#D9804F', '#B0563F', '#7F3A4A', '#4F2346'] : ['#F5B57F', '#E0905A', '#BF6F42', '#8F4F3A'], bx = x - 4, coin = Math.hypot(Math.max(0, a - 35), Math.max(0, Math.abs(y - 40.5) - 15.5)) - 6;
      const cb = Math.hypot(Math.max(0, Math.abs(bx) - 55), Math.max(0, Math.abs(y - 43) - 21.5)) - 5; // le meuble commence sous les chiffres du minuteur
      for (const d of [-1, 1]) { const ax = 26 * d + d * (17 - y) * 1.15; if (y < 17 && y > 1.5 && Math.abs(x - ax) < 1.1) return n ? '#D9BDEE' : '#8E97C9'; if (Math.hypot(x - 26 * d - d * 17, y - 2.5) < 2.4) return '#FF4FD8'; } // les antennes
      if (cb > 0 || y > 69.5) { if (y > 69 && (Math.abs(bx + 46) < 3 || Math.abs(bx - 46) < 3)) return B[3]; if (a < 24 && y < 17) return ''; const v = Math.hypot(((x % 16) + 16) % 16 - 8, (y % 18) - 9); return v < 3.4 ? (n ? '#FF8FE6' : '#FFC9A0') : v < 6.4 ? (n ? '#4B2F86' : '#FFE6CF') : (((x % 16) + 16) % 16 < 1) ? (n ? '#2D2468' : '#FFEFE0') : ''; } // le papier peint à ronds
      if (coin < 0) return ''; if (coin < 1.6) return n ? '#110927' : '#4B2A5E'; if (coin < 3) return n ? '#4B3F86' : '#D9CFEA';
      if (cb > -1.2) return B[3]; if (x > 45) { if (Math.hypot(x - 54, y - 25) < 5) { const r = Math.hypot(x - 54, y - 25); return r > 3.8 ? '#8F6F4F' : Math.abs((x - 54) - (y - 25)) < 1 ? '#5B2E5E' : '#FFE9A8'; } if (Math.hypot(x - 54, y - 37) < 4) return Math.abs(x - 54) < .8 && y < 37 ? '#5B2E5E' : Math.hypot(x - 54, y - 37) > 2.9 ? '#8F6F4F' : '#FFC46B'; if (y > 44 && y < 63 && x > 48 && x < 60) return Math.floor(y) % 3 ? B[1] : B[3]; if (Math.hypot(x - 50, y - 66) < 1.3) return '#FF4F6D'; }
      const v = Math.sin(y * .9 + Math.sin(x * .12) * 2); return y < 18.6 ? B[0] : v > .8 ? B[2] : B[1]; // le bois
    }),
  }),
  donutGeant: n => ({ // la fenêtre au milieu d'un donut géant : pâte dorée, glaçage qui coule et vermicelles
    wall: pxTile(16, 16, (x, y) => { const d = Math.hypot(x - 7.5, y - 7.5); return d < 4.6 && d > 1.6 ? (n ? '#4B2F8E' : '#FFE0EC') : n ? '#33206B' : '#FFF6FA'; }),
    floor: pxTile(16, 16, (x, y) => x % 8 === 0 || y % 8 === 0 ? (n ? '#2D1A62' : '#FFFFFF') : ((x >> 3) + (y >> 3)) & 1 ? (n ? '#7A2F72' : '#FFB8D4') : n ? '#4B2F86' : '#FFF0DC'), plinthe: n ? '#FF8FE6' : '#E8A56B', glow: n && 'rgba(255, 143, 230, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const d = Math.hypot(u + .5, (y - 41) * 1.1), A = Math.atan2(y - 41, u + .5), coule = Math.sin(A * 9) * 1.8 + Math.sin(A * 5 + 1), P = n ? ['#E8A56B', '#C27A4F', '#8F4F4A'] : ['#FFD9A0', '#F0B06B', '#CF8449'], G = n ? ['#FF8FD9', '#E04FB5', '#A8328F'] : ['#FFC4E3', '#FF8FC9', '#E867AE'];
      if (d < 43 || d > 72) return ''; if (d < 44.2 || d > 70.8) return P[2]; const i = 47.5 + coule * .6, e = 65 + coule; if (d < i || d > e) return d > e && d < e + 1.4 ? P[2] : d < 46 ? P[0] : P[1];
      const X = Math.floor(u) + 700, Y = Math.floor(y) + 70, lx = X % 7 - 3, ly = Y % 7 - 3, h = hash2(X / 7 | 0, Y / 7 | 0), v = [ly === 0 && Math.abs(lx) < 2, lx === 0 && Math.abs(ly) < 2, lx === ly && Math.abs(lx) < 2, lx === -ly && Math.abs(lx) < 2][h % 4];
      if (v && d > i + 2 && d < e - 2) return ['#FFFFFF', '#FFD04F', '#4FCBF0', '#6FD98A', '#8F5FE0'][(h >> 3) % 5]; return d > e - 1.8 ? G[2] : d < i + 1.4 || Math.abs(d - 53) < .8 && Math.sin(A * 4 + 2) > .3 && y < 41 ? G[0] : G[1];
    }),
  }),
  ballonFoot: n => ({ // dans un ballon de foot : pentagones et coutures, un filet au mur, la pelouse au sol
    wall: pxTile(12, 12, (x, y) => (x + y) % 12 === 0 || (x - y + 12) % 12 === 0 ? (n ? '#4B3F9A' : '#D9E6F5') : n ? '#241B5E' : '#F6FBFF'),
    floor: pxTile(48, 24, (x, y) => { if (y > 9 && y < 12) return n ? '#D9BDEE' : '#FFFFFF'; const h = hash2(x, y) % 9 === 0, b = x < 24; return n ? (h ? '#2F9F7F' : b ? '#1F6F6F' : '#195C66') : h ? '#BFF0A6' : b ? '#8FDC8F' : '#7ACC80'; }), plinthe: n ? '#8FF0FF' : '#FFFFFF', glow: n && 'rgba(143, 240, 255, .45)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), o = hexa(a, y); if (o > 0) return ''; if (o > -1.4) return n ? '#8FF0FF' : '#7A6FC9'; if (o > -3) return n ? '#4B3F9A' : '#D9CFF0';
      let d1 = 99, d2 = 99, k = 0; for (let r = -1; r < 8; r++) for (let q = -5; q < 8; q++) { const d = Math.hypot(a - 13 * (q + r / 2) - 6.5, y - 11.3 * r - 1.5); if (d < d1) { d2 = d1; d1 = d; k = (q - r + 30) % 3; } else if (d < d2) d2 = d; } // le pavage d'hexagones
      if (d2 - d1 < 1.5) return n ? '#7A6FC9' : '#A99AD6'; if (!k) return d1 < 2.6 && (Math.floor(u) + Math.floor(y)) % 2 ? (n ? '#241050' : '#5B4699') : n ? '#110927' : '#3F2A7A'; return d2 - d1 < 3 ? (n ? '#A99AD6' : '#E3DAF5') : n ? '#C9BDEB' : '#FFFFFF';
    }),
  }),
  plumesPaon: n => ({ // une arche en plumes de paon, avec leurs yeux d'or, de turquoise et de violet
    wall: pxTile(16, 20, (x, y) => { const e = Math.hypot((x - 7.5) * 1.3, y - 8); return e < 1.6 || e > 4.4 && e < 5.6 && y < 12 || Math.abs(x - 7.5) < 1 && y > 12 && y < 18 ? (n ? '#2A4F8E' : '#D3F0EC') : n ? '#1D2A66' : '#F4FFFC'; }),
    floor: pxTile(16, 16, (x, y) => { const f = (X, Y) => Math.hypot(X - 7.5, Y - 8), j = y < 8 ? f(x, y + 8 - 8 + 0) : f((x + 8) % 16, y - 8), r = Math.floor(j); return r === 7 ? '#FFC46B' : r > 4 ? (n ? '#17606F' : '#7FDCC9') : r > 2 ? (n ? '#2D4FA8' : '#8FC4F5') : n ? '#4B2FA8' : '#C9B0F0'; }), plinthe: '#FFC46B', glow: n && 'rgba(79, 227, 255, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), o = ogive(a, y); if (o < 0) return ''; if (o < 3) return o < 1 ? '#FFF0C4' : o < 2.2 ? '#FFC93C' : '#D9883A';
      const t = Math.atan2(72 - y, a + 17), rg = Math.floor((o - 3) / 13), pas = 15 / (82 + rg * 13), k = t / pas + (rg % 2) * .5, dx = (k - Math.floor(k) - .5) * 15, dy = o - 3 - rg * 13 - 6, e = Math.hypot(dx, dy * (dy < 0 ? .8 : 1.15));
      if (e < 1.7) return n ? '#8FF0FF' : '#FFFFFF'; if (e < 3) return '#4B2FA8'; if (e < 4.4) return '#3FC9F0'; if (e < 5.6) return '#FFC93C'; if (e < 6.6) return n ? '#22A783' : '#6FDDA8';
      return Math.floor(Math.abs(dx) * 1.2 + dy + 40) % 3 ? (n ? '#17606F' : '#35B08F') : n ? '#124A66' : '#238F80';
    }),
  }),
  sousLeSapin: n => ({ // blotti sous un grand sapin : branches enneigées, boules, guirlande et cadeaux
    wall: pxTile(24, 24, (x, y) => { const e = (cx, cy) => { const X = Math.abs(x - cx), Y = Math.abs(y - cy); return X === 0 && Y < 3 || Y === 0 && X < 3 || X === Y && X < 2; }; return e(6, 6) || e(18, 18) ? (n ? '#8E7FD0' : '#CFE6FA') : n ? '#241B5E' : '#F6FBFF'; }),
    floor: pxTile(16, 16, (x, y) => { const a = x % 16 < 5, b = y % 16 < 5, l = x % 16 === 10 || y % 16 === 10; return a && b ? (n ? '#5B1A4F' : '#C23A5B') : a || b ? (n ? '#7A2358' : '#E0607A') : l ? '#FFD080' : n ? '#A8325F' : '#F58A9C'; }), plinthe: n ? '#FFC46B' : '#4FBF8F', glow: n && 'rgba(255, 196, 107, .55)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), et = y % 14, lim = 23 + y * .6 - et * .36 + (Math.floor(y) % 2) * .9;
      for (const [x0, x1, y0, c, d, r] of [[51, 60, 63, '#4FCBF0', '#2D8FC0', '#FFFFFF'], [58, 69, 57, '#FF6F9C', '#C9406F', '#FFD04F']]) if (y > y0 && a > x0 && a < x1) { const m = (x0 + x1) / 2; return Math.abs(a - m) < 1.3 || y < y0 + 1.2 ? r : Math.abs(y - y0 - 4) < .6 || a > x1 - 1.6 ? d : c; } else if (y <= y0 && y > y0 - 3 && Math.abs(Math.abs(a - (x0 + x1) / 2) - 1.7) < 1.3) return r; // les cadeaux
      if (a < lim) return ''; for (const [cx, cy, c] of [[36, 7, 0], [52, 11, 1], [64, 5, 2], [46, 22, 3], [61, 25, 0], [54, 37, 2], [65, 41, 1], [62, 51, 3]]) { const d = Math.hypot(a - cx, y - cy); if (Math.abs(a - cx) < .8 && y < cy - 2.6 && y > cy - 4.4) return '#FFE9A8'; if (d < 3.2) return Math.hypot(a - cx + 1, y - cy + 1) < 1.1 ? '#FFFFFF' : [['#FF5F8F', '#C9406F'], ['#FFC93C', '#D9883A'], ['#4FCBF0', '#2D8FC0'], ['#B07AF0', '#7A4FC0']][c][+(d > 2 && a - cx + y - cy > 0)]; }
      const g = (y + 3 * Math.sin(a * .22) + a * .3) % 17; if (g < 1.1) return Math.floor(a) % 4 < 2 ? '#FFF7C4' : '#FFC46B'; // la guirlande
      if (et < 1.6 + Math.sin(a * .8)) return n ? '#C9D3F5' : '#FFFFFF'; const v = (Math.floor(a * 1.4) + Math.floor(y)) % 4; return et > 10.5 ? (n ? '#0F3F4F' : '#1F8060') : v === 0 ? (n ? '#2F9F7F' : '#7FDCA0') : v === 1 ? (n ? '#17606A' : '#2F9F6F') : n ? '#1F7A74' : '#4FBF85';
    }),
  }),
  toileAraignee: n => ({ // des toiles perlées de rosée tendues dans les coins, et deux petites araignées
    wall: pxTile(20, 20, (x, y) => { const e = Math.abs(x - 9.5) + Math.abs(y - 9.5); return e > 8 && e < 9.4 ? (n ? '#4B2F8E' : '#EADCF7') : e < 1.4 ? (n ? '#8FF0FF' : '#FFC4E3') : n ? '#241050' : '#FCF6FF'; }),
    floor: boards(6, n ? '#4B2A7A' : '#D3BFF0', n ? '#2D1652' : '#A98BD0'), plinthe: n ? '#8FF0FF' : '#A98BD0', glow: n && 'rgba(143, 240, 255, .45)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), e = losange(a, y); if (e < 1) return ''; const F = n ? ['#1B0E3D', '#2D1A62'] : ['#B08FDB', '#C4A6E8'];
      if (e < 1.05) return n ? '#D9F7FF' : '#FFFFFF'; if (e < 1.09) return n ? '#8E7FD0' : '#A98BD0';
      const ax = 52, ay = 19; if (y < 41) { const X = Math.floor(a - ax) + 4, Y = Math.floor(y - ay) + 3, c = ARAIGNEE[Y]?.[X]; if (c && c !== '.') return { v: n ? '#8F4FD9' : '#5B2E96', w: '#FFFFFF', k: '#2D1A62', p: '#FF6FC4' }[c]; }
      const bas = y > 41, dx = 69 - a, dy = bas ? 74 - y : y + 1, r = Math.hypot(dx, dy), A = Math.atan2(dy, dx) / (Math.PI / 2) * 5, fa = A - Math.round(A), rr = r + 7 * (.25 - fa * fa) * -1 * r / 20, k = ((rr % 8) + 8) % 8;
      const fil = Math.abs(fa) * r * .314 < .55, tour = k < 1; if (fil && tour) return n ? '#8FF0FF' : '#FFFFFF'; if (fil || tour) return n ? '#A99AE0' : '#FFFFFF'; // les fils et la rosée
      return (Math.floor(r / 8) & 1) ? F[0] : F[1];
    }),
  }),
  dansLaTulipe: n => ({ // au cœur d'une tulipe : trois rangs de pétales qui se rejoignent en pointe, des feuilles au pied
    wall: pxTile(16, 16, (x, y) => { const p = (cx, cy) => Math.hypot(x - cx, y - cy) < 1.5; return p(4, 4) || p(12, 12) ? (n ? '#FFC46B' : '#FFE09A') : n ? '#3F1A5E' : '#FFFBF0'; }), // du pollen
    floor: pxTile(24, 16, (x, y) => { const f = (cx, cy) => Math.abs(x - cx) + Math.abs(y - cy); if (!f(6, 5) || !f(18, 12)) return '#FFD04F'; if (f(6, 5) === 1 || f(18, 12) === 1) return n ? '#FF8FE6' : '#FFFFFF'; return hash2(x, y) % 6 === 0 ? (n ? '#2F8F7F' : '#B5EBA6') : (x >> 2) % 2 ? (n ? '#17605F' : '#7FD98A') : n ? '#1A5560' : '#73CF82'; }), plinthe: n ? '#FF8FE6' : '#4FBF7F', glow: n && 'rgba(255, 79, 216, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5); if (ogive(a, y) < 0) return ''; const m = 61 + (73 - y) * .12, w = (y - 40) * .24; // les feuilles
      if (w > 0 && Math.abs(a - m) < Math.min(w, 6.5)) return Math.abs(a - m) < .7 ? (n ? '#8FF0C0' : '#D3F7C4') : a < m ? (n ? '#2F9F7F' : '#6FD98A') : n ? '#17706A' : '#3FAF72';
      const L = n ? [['#E04FB5', '#C23A9F', '#FF9CE0'], ['#A82F96', '#8F2585', '#E86FCB'], ['#6B1F78', '#5B1A6B', '#B54FAE']] : [['#FF9CCB', '#FF86BD', '#FFDCEC'], ['#FF6FAE', '#F55C9F', '#FFB5D6'], ['#E0478F', '#CF3A82', '#FF8FC0']];
      for (const [k, d] of [[2, 36], [1, 17], [0, 0]]) { const o = ogive(a - d, y); if (o < 0) continue; if (o < 1.5) return L[k][2]; const v = Math.atan2(73 - y, a - d + 17) * 26; return ((v % 3) + 3) % 3 < .8 && o > 4 ? L[k][1] : o > 14 ? L[k][1] : L[k][0]; }
    }),
  }),
  floconGivre: n => ({ // au milieu d'un flocon : six branches de givre autour d'un cadre de glace
    wall: pxTile(24, 24, (x, y) => { const e = (cx, cy) => { const X = Math.abs(x - cx), Y = Math.abs(y - cy); return X === 0 && Y < 4 || Y === 0 && X < 4 || X === Y && X < 3; }; return e(6, 6) || e(18, 18) ? (n ? '#4F6FC9' : '#D3EDFC') : n ? '#1F2266' : '#F8FDFF'; }),
    floor: pxTile(32, 16, (x, y) => { const v = (x + y * 2) % 32; return y % 16 < 1 || (x + (y >> 4) * 8) % 16 < 1 ? (n ? '#8FC9F5' : '#FFFFFF') : v < 3 || v > 5 && v < 7 ? (n ? '#6F9FE8' : '#F1FBFF') : n ? '#35409F' : '#BFE6FA'; }), plinthe: n ? '#8FF0FF' : '#8FC9F0', glow: n && 'rgba(143, 240, 255, .55)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), o = hexa(a, y); if (o > 0) return ''; if (o > -1.2) return n ? '#D9F7FF' : '#FFFFFF'; if (o > -3) return n ? '#6F9FE8' : '#8FC9F0'; if (o > -4.2) return n ? '#D9F7FF' : '#FFFFFF';
      const r = Math.hypot(a, y - 41), t = Math.atan2(Math.abs(y - 41), a) - .55, p = r * Math.cos(t), q = Math.abs(r * Math.sin(t)), b = (((p - q * .6) % 9) + 9) % 9; // l'axe de la branche vise le coin
      if (q < 1.3) return '#FFFFFF'; if (b < 1.5 && q < 15) return n ? '#BFF0FF' : '#FFFFFF'; if (b > 4 && b < 5 && q < 7) return n ? '#8FC9F5' : '#E3F6FF';
      return hash2(u, y) % 47 === 0 ? '#FFFFFF' : r > 70 ? (n ? '#2D3A96' : '#8FCBF2') : r > 60 ? (n ? '#35409F' : '#A3D8F7') : n ? '#3F55B5' : '#B8E4FA';
    }),
  }),
  horlogeGeante: n => ({ // derrière le cadran d'une horloge géante : chiffres romains et minutes tout autour de la fenêtre
    wall: pxTile(16, 16, (x, y) => { const d = Math.hypot(x - 7.5, y - 7.5), A = Math.atan2(y - 7.5, x - 7.5); return d < 4.4 + (Math.cos(A * 8) > .2 ? 1.2 : 0) && d > 1.8 ? (n ? '#3F2F8A' : '#F0E6FA') : n ? '#2D1F68' : '#FFFCF6'; }),
    floor: pxTile(16, 16, (x, y) => { const g = x < 8, v = (g ? x + y : 15 - x + y) % 8; return x === 0 || x === 8 ? (n ? '#3F1F4F' : '#A8694F') : v < 1 ? (n ? '#4B2558' : '#B87A58') : g ? (n ? '#8A4B62' : '#E0A878') : n ? '#75405A' : '#D3966A'; }), plinthe: '#FFC46B', glow: n && 'rgba(255, 196, 107, .55)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = Math.floor(u), d = Math.hypot(u + .5, (y - 41) * 1.1); if (d < 43) return ''; if (d < 45) return d < 44 ? '#FFF0C4' : '#D9883A';
      if (d > 66) return d > 72 ? (hash2(x >> 2, y >> 2) % 3 ? (n ? '#4B2558' : '#B5705F') : n ? '#5B2E62' : '#C9826B') : d < 67 ? '#D9883A' : d < 69 ? '#FFF0C4' : d < 71 ? '#FFC93C' : '#D9883A';
      for (const [c, cx, cy] of CADRAN) { const w = c[0].length, X = x - Math.round(cx - w / 2), Y = Math.floor(y) - cy + 3; if (c[Y]?.[X] === 'x') return n ? '#FFC46B' : '#4B2A7A'; }
      const m = Math.atan2(y - 41, u + .5) / (Math.PI / 30), k = Math.round(m), f = Math.abs(m - k) * d * .1047; if (d > 60 && f < (k % 5 ? .55 : 1.2)) return k % 5 ? (n ? '#8E7FD0' : '#A99AD6') : '#FF4FD8'; // les minutes
      return n ? (d < 47 ? '#1B0E3D' : '#241050') : d < 47 ? '#F0E0C9' : '#FFF9EC';
    }),
  }),
  tipi: n => ({ // un tipi en toile peinte : zigzags, soleils et triangles, une lisière lacée
    wall: pxTile(24, 24, (x, y) => { const f = (cx, cy) => Math.abs(x - cx) < 1 && Math.abs(y - cy) < 4 || Math.abs(Math.abs(x - cx) - (y - cy + 3) * .6) < .6 && y > cy - 3 && y < cy + 1; return f(6, 7) || f(18, 19) ? (n ? '#7A4F8E' : '#F2D9BC') : n ? '#2D1A55' : '#FFF9EF'; }),
    floor: pxTile(24, 16, (x, y) => { const r = y % 16, z = Math.abs(x % 12 - 6); return r === 0 || r === 9 ? '#FFC46B' : r < 9 ? (z + 1 > r ? (n ? '#A8325F' : '#F0708F') : z + 4 > r ? (n ? '#E8C9A0' : '#FFF3E0') : n ? '#22707F' : '#4FC4B5') : n ? '#4B2558' : '#E8B58A'; }), plinthe: n ? '#FFC46B' : '#C98A62', glow: n && 'rgba(255, 196, 107, .55)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), lim = 20 + y * .66, d = a - lim; if (d < 0) return ''; const T = n ? ['#7A5278', '#6B4570', '#F1DCC4'] : ['#FBE6C6', '#F3D5AC', '#FFFFFF'], C = n ? ['#E0507F', '#2FA8A8', '#FFC46B'] : ['#F0607F', '#3FBDB0', '#FFB53F'];
      if (d < 1.2) return n ? '#F1DCC4' : '#B0704F'; if (d < 4) return Math.floor(y) % 5 < 2 ? (n ? '#F1DCC4' : '#B0704F') : T[1]; // le laçage
      if (y > 9 && y < 21) { const z = Math.abs((a % 10) - 5); if (y < 10.5 || y > 19.5) return C[2]; const q = y - 11 - z; return q > 0 && q < 2.4 ? C[0] : q > 3.4 && q < 5 ? C[1] : T[0]; }
      const s = Math.hypot(a - 58, y - 31), A = Math.atan2(y - 31, a - 58); if (s < 3) return C[2]; if (s > 4.2 && s < 6.6 && Math.cos(A * 8) > .1) return C[0]; // le soleil
      if (y > 43 && y < 54) { const z = Math.abs((a % 8) - 4); if (y < 44.2 || y > 52.8) return C[1]; return z < (y - 45) * .5 ? C[0] : T[0]; } if (y > 60 && Math.floor(y) % 5 === 0) return C[2];
      return (Math.floor(a * .5 + y * .2) % 7) === 0 ? T[1] : T[0];
    }),
  }),
  briquesJouets: n => ({ // une arche en escalier, tout en briques de construction
    wall: pxTile(8, 8, (x, y) => { const d = Math.hypot(x - 3.5, y - 3.5); return d < 2.4 ? (d > 1.6 && x + y > 7 ? (n ? '#2D1F68' : '#E8E0F5') : n ? '#4B3A96' : '#FFFFFF') : n ? '#35267A' : '#F7F2FD'; }),
    floor: pxTile(32, 16, (x, y) => { const X = x % 8, Y = y % 8, d = Math.hypot(X - 3.5, Y - 3.5), k = ((x >> 4) + (y >> 3)) % 2, C = k ? (n ? ['#22806F', '#2FA88F', '#17605F'] : ['#6FD99A', '#9DEBB8', '#4FBF82']) : n ? ['#1F6F6A', '#2A9684', '#155456'] : ['#5FCB8C', '#8FE3AE', '#43B276']; return x % 16 === 0 || Y === 7 ? C[2] : Math.hypot(X - 3.5, Y - 2.5) < 2.4 ? C[1] : Math.hypot(X - 3.5, Y - 3.5) < 2.4 ? C[2] : C[0]; }), plinthe: n ? '#4FE3FF' : '#FFD04F', glow: n && 'rgba(79, 227, 255, .45)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), r = Math.floor(y / 9), lim = [24, 32, 40, 48, 48, 56, 56, 48, 48][r]; if (a < lim) return '';
      const X = a - 8 * (r % 2), k = Math.floor(X / 16), x = X - k * 16, Y = y - r * 9, C = [['#FF5F7F', '#FF9CB0', '#C9355F'], ['#FFC93C', '#FFE58F', '#E09A2F'], ['#4FB5F0', '#A6DFFF', '#2D85C9'], ['#5FCB7C', '#A6EBB0', '#2F9A62'], ['#A875F0', '#D3B5FF', '#7A45C4'], ['#FF934F', '#FFC49A', '#D9652F']][(k * 5 + r * 7 + 60) % 6];
      if (a < lim + 1 || Y >= 8 || x < 1) return C[2]; if (Y < 1 || x < 2) return C[1]; const d = Y => Math.hypot(x % 8 - 4, Y - 3.5) < 2.4; return d(Y) ? C[1] : d(Y - 1) ? C[2] : C[0];
    }),
  }),
  eventail: n => ({ // un grand éventail de papier plissé, ses baguettes de bois et ses fleurs de cerisier
    wall: pxTile(16, 8, (x, y) => { const f = X => Math.hypot(X - 7.5, y - 8), r = Math.min(f(x), 99), q = Math.floor(r); return q === 7 || q === 4 ? (n ? '#4B2F86' : '#FBE3EE') : n ? '#2A1A5E' : '#FFFAFC'; }),
    floor: pxTile(48, 24, (x, y) => { const b = x % 24 < 1 || y % 12 < 1; return b ? (n ? '#22604F' : '#6FA87A') : (x + (y >> 1)) % 3 === 0 ? (n ? '#6B6A7F' : '#DDE0A6') : n ? '#5B5A78' : '#EDEDBB'; }), // des tatamis
    plinthe: n ? '#FF8FE6' : '#A8604F', glow: n && 'rgba(255, 143, 230, .45)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), r = Math.hypot(a * 1.13, 73 - y); if (r < 71) return ''; if (r < 72.4) return '#FFC93C'; const t = Math.atan2(73 - y, a * 1.13), k = t / (Math.PI / 30), f = k - Math.floor(k), p = Math.floor(k) % 2;
      if (r > 102) return n ? '#1B0E3D' : '#F5D3E3'; if (r > 100.5) return '#FFC93C'; if (r < 76.5) return f < .45 ? (n ? '#8A4B5E' : '#B5735B') : n ? '#4B2350' : '#F0C9A8'; // les baguettes
      for (const [cx, cy, R] of [[42, 7, 4.6], [58, 20, 5.2], [64, 40, 4.2], [57, 3, 3.4], [66, 28, 3], [49, 15, 2.6]]) { const d = Math.hypot(a - cx, y - cy), A = Math.atan2(y - cy, a - cx); if (d < R * (.72 + .28 * Math.cos(A * 5))) return d < R * .28 ? '#FFD04F' : d < R * .55 ? (n ? '#FFB5E6' : '#FFFFFF') : '#FF8FC9'; }
      const b = Math.abs(r - 87 - Math.sin(t * 9) * 3); if (b < 1) return n ? '#C98A9A' : '#8A4B4A'; // une branche
      return p ? (n ? '#7A2F86' : '#FF9CBC') : f < .2 ? (n ? '#C25FC0' : '#FFE0EA') : n ? '#9C3F9F' : '#FFB8CF';
    }),
  }),
  domeGeodesique: n => ({ // une serre en dôme géodésique : des triangles de verre, des nœuds dorés et des plantes dehors
    wall: pxTile(14, 12, (x, y) => { const t = Math.abs(((x + y * 7 / 12) % 14) - 0) < 1 || Math.abs(((x - y * 7 / 12) + 14) % 14) < 1 || y === 0; return t ? (n ? '#2F4F8E' : '#DDF0F5') : n ? '#1D2560' : '#F6FDFF'; }),
    floor: pxTile(24, 24, (x, y) => { const cx = ((x / 12 | 0) * 12) + 6, cy = ((y / 12 | 0) * 12) + 6, d = Math.max(Math.abs(x - cx) * .9 + Math.abs(y - cy) * .5, Math.abs(y - cy)); return d > 5 ? (hash2(x, y) % 3 ? (n ? '#17605F' : '#7FD08F') : n ? '#2F8F7F' : '#A6E8A0') : d > 4.2 ? (n ? '#6F68A8' : '#C9C3DD') : n ? '#8A82C4' : '#E8E3F2'; }), plinthe: n ? '#4FE3FF' : '#8FC9B5', glow: n && 'rgba(79, 227, 255, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), o = hexa(a, y); if (o > 0) return ''; if (o > -1.2) return '#FFFFFF'; if (o > -3) return n ? '#7A8FE0' : '#8FB5D9';
      const P = 13, l = [(y + 3) / P, (a * .866 + y * .5) / P, (a * .866 - y * .5 + 60) / P], f = l.map(v => v - Math.floor(v)), m = f.map(v => Math.min(v, 1 - v) * P), pr = m.filter(v => v < .9).length;
      if (pr > 1) return '#FFC93C'; if (pr) return n ? '#A6B5F5' : '#FFFFFF';
      const sol = 57 + 4 * Math.sin(a * .5) - (a - 50) * .25, fe = Math.sin(a * .9 + y * .7) + Math.sin(a * .4 - y * .9); if (y > sol) return fe > .8 ? (n ? '#3FB58F' : '#A6E89A') : fe < -.9 ? (n ? '#FF8FE6' : '#FF9CC4') : n ? '#17706A' : '#5FC482';
      if (n && hash2(u, y) % 27 === 0) return '#FFFFFF'; const p = l.reduce((v, w) => v + Math.floor(w), 0) & 1; return n ? (p ? '#2D2F7F' : '#1F1F62') : p ? '#BFE9FA' : '#A3DCF5';
    }),
  }),
  geode: n => ({ // au cœur d'une géode : des cristaux d'améthyste, des anneaux d'agate et la roche autour
    wall: pxTile(18, 18, (x, y) => { const e = Math.abs(x - 8.5) * 1.6 + Math.abs(y - 8.5); return e < 5 ? (x < 9 ? (n ? '#5B3FA8' : '#EEDFFC') : n ? '#4B2F92' : '#E0CBF5') : n ? '#2D1A66' : '#FBF6FF'; }),
    floor: pxTile(32, 16, (x, y) => { const v = Math.sin(x / 32 * Math.PI * 2) * 2.4 + y, k = Math.floor((v % 16 + 16) % 16 / 2); return (n ? ['#3F2268', '#5B2E8E', '#7A3FB0', '#A85FD0', '#5B2E8E', '#2D5F9A', '#3F2268', '#8F4FC0'] : ['#E3CDF7', '#D3B3F0', '#F1E3FC', '#FFFFFF', '#D3B3F0', '#BFE0F7', '#E3CDF7', '#F7D3EC'])[k]; }), plinthe: n ? '#D9A6FF' : '#A875E0', glow: n && 'rgba(217, 166, 255, .55)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), e = losange(a, y); if (e < 1) return ''; const d = (e - 1) * 44, q = a * .75 - Math.abs(y - 41) * .66 + 80, m = ((q % 7) + 7) % 7, h = 10 + (hash2(Math.floor(q / 7), y < 41 ? 1 : 2) % 5), pte = Math.abs(m - 3.5) * 1.5;
      if (d < 1) return '#FFFFFF'; if (d < h - pte) return m < .8 ? (n ? '#4B1F8E' : '#8F55CC') : m < 3 ? (n ? '#D99CFF' : '#EBCBFF') : m < 5 ? (n ? '#A55FE8' : '#C78FF2') : n ? '#7A3FC0' : '#A568DB'; // les cristaux
      const w = d + Math.sin(a * .3) * 1.2 + Math.sin(y * .4); if (w < 14) return n ? '#4B1F7A' : '#7F45B8'; if (w < 16) return '#FFFFFF'; if (w < 19) return n ? '#4F8FD9' : '#8FD0F2'; if (w < 20.4) return '#FFC46B'; if (w < 23) return n ? '#A8429F' : '#F29CCB';
      return hash2(u >> 1, y >> 1) % 6 === 0 ? (n ? '#5B4F86' : '#C2B8D6') : n ? '#3F3568' : '#A89CC2';
    }),
  }),
  pastequeGeante: n => ({ // la fenêtre dans une rondelle de pastèque : pulpe, pépins, écorce rayée
    wall: pxTile(16, 16, (x, y) => { const p = (cx, cy) => Math.hypot((x - cx) * 1.5, y - cy) < 2; return p(4, 4) || p(12, 12) ? (n ? '#5B2358' : '#FFD3DC') : n ? '#3A1A52' : '#FFF8F6'; }),
    floor: pxTile(24, 12, (x, y) => { const v = (x + Math.round(Math.sin(y / 12 * Math.PI * 2) * 1.6) + 24) % 12; return v < 5 ? (n ? '#17605F' : '#3FAF72') : v === 5 || v === 11 ? (n ? '#2A8A78' : '#7FD98A') : n ? '#22786C' : '#A6EB9A'; }), plinthe: n ? '#FF8FB5' : '#FFFFFF', glow: n && 'rgba(255, 111, 156, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const d = Math.hypot(u + .5, (y - 41) * 1.1), A = Math.atan2((y - 41) * 1.1, u + .5); if (d < 43) return ''; const P = n ? ['#FF8FA8', '#E8456F', '#C2305F'] : ['#FFB0BC', '#FF6F85', '#F2546F'];
      if (d < 44.4) return P[0]; if (d < 59) { const N = 26, k = A / (Math.PI * 2) * N, g = d < 51.5 ? 0 : 1, f = k + g * .5, da = (f - Math.round(f)) * d * 6.283 / N, dr = d - (g ? 55.4 : 48.4); if (Math.hypot(da * 1.7, dr) < 2) return da < 0 && dr < 0 ? '#8A5A7A' : '#3A1A3F'; return hash2(u, y) % 13 === 0 ? P[0] : d > 57 ? P[2] : P[1]; }
      if (d < 60.4) return n ? '#FFB5C4' : '#FFD6DA'; if (d < 63) return n ? '#D9F5C9' : '#F6FFE8'; if (d < 72) { const z = Math.sin(A * 22 + Math.sin(d) * .5); return d > 70.8 ? (n ? '#0F3F4F' : '#1F8060') : z > .15 ? (n ? '#17605F' : '#2F9A62') : n ? '#3FB58A' : '#8FE08A'; } return '';
    }),
  }),
  fougeres: n => ({ // sous deux rangs de grandes fougères qui se rejoignent en pointe, avec des lucioles
    wall: pxTile(20, 20, (x, y) => { const f = (cx, cy) => { const X = x - cx, Y = y - cy; return X === 0 && Math.abs(Y) < 5 || Y % 2 === 0 && Math.abs(Y) < 5 && Math.abs(X) <= (Y + 5) / 3; }; return f(5, 6) || f(15, 16) ? (n ? '#22566F' : '#DDF2D8') : n ? '#1A2A5A' : '#FAFFF6'; }),
    floor: pxTile(28, 20, (x, y) => { const p = (cx, cy, r) => Math.hypot((x - cx) * .8, y - cy) - r, d = Math.min(p(7, 5, 4.6), p(21, 15, 4.6), p(22, 4, 3), p(6, 15, 3)); return d < 0 ? (d > -1 ? (n ? '#5B558E' : '#B5AFCB') : n ? '#776FB0' : '#D9D4E8') : hash2(x, y) % 4 === 0 ? (n ? '#3FA88A' : '#B5EBA0') : n ? '#17605F' : '#7FCB7F'; }), plinthe: n ? '#8FF0C0' : '#5FAF6F', glow: n && 'rgba(143, 240, 192, .45)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), o = ogive(a, y); if (o < 0) return ''; const t = Math.atan2(72 - y, a + 17), F = n ? [['#8FF0B5', '#3FC08F', '#2A9478'], ['#4FAF95', '#1F7A74', '#176066']] : [['#D3F7B0', '#7FDB85', '#54BF72'], ['#8FD99A', '#3FA56F', '#2F8A62']];
      for (const [x, yy] of [[60, 12], [44, 4], [66, 46], [52, 21]]) { const d = Math.hypot(a - x, y - yy); if (d < 1.2) return '#FFFFFF'; if (d < 2.4) return '#FFE27A'; }
      for (const [k, c] of [[0, 9], [1, 25]]) { const dr = o - c, R = 73 + o, L = (k ? 10 : 9) * (1.02 - Math.max(0, t - .35) * .42), q = Math.abs(dr); if (q < .8) return F[k][0]; const v = (((t * R - q * .8) % 5.5) + 5.5) % 5.5; if (q < L && v < 3.7 - q / L * 1.8) return v < 1.1 ? F[k][0] : dr > 0 ? F[k][2] : F[k][1]; }
      return o < 1.2 ? (n ? '#3FC08F' : '#BFEBA6') : (hash2(u >> 2, y >> 2) % 5) ? (n ? '#123F55' : '#23705A') : n ? '#1A5062' : '#2F8062';
    }),
  }),
  pianoGeant: n => ({ // un piano grand ouvert : le clavier monte de chaque côté, des portées au mur
    wall: pxTile(48, 32, (x, y) => { const N = (cx, cy) => Math.hypot((x - cx) * .85, y - cy) < 2 || x === cx + 2 && y <= cy && y > cy - 8 || y === cy - 7 && x > cx + 2 && x < cx + 5; if (N(9, 16) || N(33, 20)) return n ? '#FF8FE6' : '#C9A6EC'; return y > 7 && y < 24 && y % 4 === 0 ? (n ? '#4B3A8E' : '#EADFF5') : n ? '#241858' : '#FFFCFF'; }),
    floor: boards(6, n ? '#3A2468' : '#C98F86', n ? '#241050' : '#A86F6F'), plinthe: n ? '#FF4FD8' : '#3F2A7A', glow: n && 'rgba(255, 79, 216, .55)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), lim = 42 - (y < 14 ? ((14 - y) / 14) ** 2 * 17 : 0), d = a - lim; if (d < 0) return ''; const V = n ? ['#7A5FD9', '#3F2A8E', '#1B0E3D'] : ['#8F75D9', '#4F388F', '#35206F'];
      if (d < 1) return '#FFC46B'; if (d < 2) return V[0]; if (a < 46.5) return V[1]; if (a < 48) return '#FF4F8F'; // le feutre rouge
      const k = Math.floor((y + 5) / 9), m = (y + 5) - k * 9;
      const bord = Math.min(Math.abs(y + 5 - k * 9), Math.abs(y + 5 - (k + 1) * 9)), j = Math.round((y + 5) / 9); if (a > 55 && [0, 1, 3, 4, 5].includes(j % 7) && bord < 2.6) return a < 56.4 ? V[0] : Math.abs(y + 5 - j * 9 + 1) < .8 ? V[0] : V[2]; // les touches noires
      if (m < 1) return n ? '#8E7FD0' : '#C9BDE3'; return k === 3 && a < 53 ? (n ? '#FFB5E6' : '#FFD3EC') : a < 49.4 ? '#FFFFFF' : m > 7.4 ? (n ? '#C9BDEB' : '#EBE3F7') : n ? '#E7DCFA' : '#FFFEFA';
    }),
  }),
  boiteChocolats: n => ({ // une boîte de chocolats ouverte : un assortiment dans ses caissettes plissées
    wall: pxTile(16, 16, (x, y) => { const h = (cx, cy) => { const X = Math.abs(x + .5 - cx), Y = y - cy; return X < 3 - Math.max(0, Y) && Y > -2 && !(X < .6 && Y < -.5) && Y < 3; }; return h(4.5, 4) || h(12.5, 12) ? (n ? '#7A2F62' : '#FFD3DF') : n ? '#3A1A48' : '#FFFAF5'; }),
    floor: pxTile(16, 16, (x, y) => { const X = x % 8, Y = y % 8, d = ((x >> 3) + (y >> 3)) & 1; return X === 0 || Y === 0 ? (d ? (n ? '#8A4B5E' : '#C98A6B') : n ? '#9C7F9F' : '#FFFFFF') : X === 7 || Y === 7 ? (d ? (n ? '#3A1A32' : '#7A4438') : n ? '#6B5478' : '#E8D0B8') : d ? (n ? '#5B2A44' : '#9A5B48') : n ? '#8A6C90' : '#F7E6D0'; }), plinthe: '#FFC46B', glow: n && 'rgba(255, 196, 107, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), o = hexa(a, y); if (o > 0) return ''; if (o > -1.2) return '#FFF0C4'; if (o > -2.6) return '#FFC93C'; if (o > -4) return '#D9883A';
      const i = Math.floor((a - 37) / 15), j = Math.floor((y + 1) / 15), X = a - 37 - i * 15 - 7.5, Y = y + 1 - j * 15 - 7, k = ((i * 3 + j * 5) % 6 + 6) % 6, d = Math.hypot(X, Y), A = Math.atan2(Y, X), B = n ? '#3A1A32' : '#6B3440';
      if (Math.abs(X) > 7 || Math.abs(Y) > 7) return n ? '#7A3F4F' : '#A85F55'; if (d > 6.3 + .5 * Math.cos(A * 12)) return B; if (d > 5) return Math.cos(A * 12) > 0 ? '#FFE9C4' : n ? '#D99A7A' : '#F0C08F';
      const C = [['#6B3428', '#9A5B48', '#FFF3E0'], ['#FFF0DC', '#FFFFFF', '#FF8FB0'], ['#B5703F', '#DB9A62', '#6B3428'], ['#FF8FB5', '#FFC4DA', '#C9406F'], ['#7A4438', '#A86F58', '#FFC93C'], ['#8FD9A6', '#C9F5CF', '#6B3428']][k];
      if (k === 1 || k === 4) { if (Math.max(Math.abs(X), Math.abs(Y)) > 3.7) return B; } else if (k === 3) { const x = Math.abs(X), v = Y + 1; if (x > 4.2 - Math.max(0, v) * .95 || v < -3 || x < .6 && v < -1.6) return B; } else if (d > 4.4) return B;
      return k === 0 || k === 2 ? (Math.abs(((d + A * .64 + 9) % 2.6) - 1.3) < .5 ? C[2] : X + Y < -2 ? C[1] : C[0]) : Math.abs((X - Y + 20) % 4) < 1 ? C[2] : X + Y < -3 ? C[1] : C[0];
    }),
  }),
  tunnelGlycine: n => ({ // un tunnel de glycines : des grappes mauves, roses et blanches qui pendent de l'arche
    wall: pxTile(18, 18, (x, y) => { const p = (cx, cy) => Math.abs(x - cx) + Math.abs(y - cy) * .6; return p(4, 5) < 2 || p(13, 14) < 2 ? (n ? '#8F5FD0' : '#EBD6FA') : n ? '#2A1A62' : '#FFFCFF'; }),
    floor: pxTile(32, 24, (x, y) => { const g = hash2(x, y); if (g % 23 === 0) return n ? '#D99CFF' : '#C79AF0'; const j = y % 8 === 0 || (x + ((y >> 3) % 2) * 8) % 16 === 0; return j ? (n ? '#3A2A6E' : '#CDBEDD') : g % 9 === 0 ? (n ? '#6F5FAE' : '#FFFFFF') : n ? '#5B4C98' : '#EDE4F5'; }), plinthe: n ? '#D99CFF' : '#A98BD0', glow: n && 'rgba(217, 156, 255, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), o = ogive(a, y); if (o < 0) return ''; if (o < 2.6) return o < .9 ? (n ? '#D99A8A' : '#D9A37F') : n ? '#7A4562' : '#9A6450';
      const P = n ? [['#C98FFF', '#9A5FE8', '#6B3FB8'], ['#FF9CE0', '#E060C0', '#9C3A98'], ['#F1E6FF', '#C9B5F0', '#8F78CC']] : [['#D9B0FF', '#B580F5', '#8F5AD6'], ['#FFC9E8', '#FF9CD0', '#E070B0'], ['#FFFFFF', '#EBDDFB', '#C9B0EB']];
      for (const [w, dec, per, k0] of [[9, 0, 30, 0], [9, 4.5, 26, 1]]) { const c = Math.floor((a + dec) / w), X = a + dec - c * w - w / 2, h = hash2(c + 3, k0 + 5), Y = ((y + h % per) % per + per) % per, L = 19 + h % 6, l = 4.4 * (1 - Y / L) ** .6; if (Y < L && Math.abs(X) < l && Y > 1) { const C = P[(c + k0 * 2 + Math.floor((y + h % per) / per)) % 3], m = (Math.floor(a) + Math.floor(y / 2)) % 2; return X > l * .45 ? C[2] : Math.floor(y) % 2 && m ? C[0] : C[1]; } if (Y <= 1 && Math.abs(X) < 1) return n ? '#3FA88A' : '#5FAF6F'; }
      const f = Math.sin(a * .9 + y * .5) + Math.sin(a * .5 - y * .8); return f > .7 ? (n ? '#2F9F7F' : '#A6E08F') : f < -.8 ? (n ? '#124A55' : '#4FA56A') : n ? '#1F6F68' : '#74C47C';
    }),
  }),
  grandVoilier: n => ({ // sur le pont d'un voilier : deux voiles rayées, des haubans et une étoile cousue
    wall: pxTile(24, 16, (x, y) => { const v = Math.sin(x / 24 * Math.PI * 2) * 1.4; return Math.abs(y - 5 - v) < .7 || Math.abs(y - 13 + v) < .7 ? (n ? '#33509A' : '#D3EBF7') : n ? '#1D2660' : '#F9FDFF'; }),
    floor: boards(5, n ? '#7A4F6B' : '#E3B585', n ? '#4B2A52' : '#B57F5B'), plinthe: n ? '#4FE3FF' : '#FFFFFF', glow: n && 'rgba(79, 227, 255, .45)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), g = u < 0, d = a - (20 + y * .66); if (d < 0) return ''; if (d < 1.6) return Math.floor(y) % 3 ? (n ? '#E8C49A' : '#C99463') : n ? '#8A5A62' : '#8F5F42'; // le cordage
      const C = g ? (n ? ['#E04F7F', '#B8355F'] : ['#FF7F97', '#F0607F']) : n ? ['#3F8FD9', '#2D6BB0'] : ['#6FC4F0', '#4FABE0'], T = n ? ['#EADDF7', '#CDBBE6'] : ['#FFFFFF', '#F1E6F5'];
      if (d < 8) { const r = d - 1.6; return Math.floor(y) % 6 === 0 || Math.abs(r - 3.2) < .5 || r > 5.6 ? (n ? '#C9A0B0' : '#A87A5F') : n ? (hash2(u, y) % 23 === 0 ? '#FFFFFF' : '#1B1650') : y > 52 ? '#D3F1FB' : '#A6E3FA'; } // les haubans, le ciel derrière
      const A = Math.atan2(y - 27, a - 58), e = Math.hypot(a - 58, y - 27); if (e < 7.4 * (.62 + .38 * Math.cos(A * 5 + 1.57))) return '#FFC93C'; if (e < 9 * (.66 + .34 * Math.cos(A * 5 + 1.57))) return n ? '#7A4562' : '#D9883A';
      if (d < 9.4) return T[1]; const v = y + Math.sin(a * .12) * 2, b = Math.floor(v / 9) % 2; if (Math.floor(v) % 9 === 0 && Math.floor(a) % 3) return b ? T[1] : C[1]; return b ? C[(Math.floor(a / 7) % 3) === 0 ? 1 : 0] : T[(Math.floor(a / 7) % 3) === 0 ? 1 : 0];
    }),
  }),
  chateauGonflable: n => ({ // dans un château gonflable : des boudins colorés, des tourelles et un sol qui rebondit
    wall: pxTile(14, 14, (x, y) => { const e = Math.abs(x - 6.5) + Math.abs(y - 6.5); return e < 2 ? (n ? '#FFC46B' : '#FFD98A') : x === 0 || y === 0 ? (n ? '#4B3A9A' : '#E6DCF7') : n ? '#35267A' : '#FBF8FF'; }),
    floor: pxTile(24, 12, (x, y) => { const k = (x / 12 | 0), X = x % 12, C = (k ? (n ? ['#4FA8E8', '#3A80C9', '#255A9C'] : ['#A6E6FF', '#6FCBF5', '#46A8DB']) : n ? ['#F07FC4', '#C9509E', '#8F2F75'] : ['#FFC4E3', '#FF98CD', '#EB72B0']); return X === 0 || y === 0 ? C[2] : X < 4 && X > 1 && y > 1 && y < 4 ? '#FFFFFF' : X < 6 && y < 7 ? C[0] : X > 10 || y > 10 ? C[2] : C[1]; }), plinthe: n ? '#FF8FE6' : '#FFC93C', glow: n && 'rgba(255, 143, 230, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), B = { r: n ? ['#FF9CD0', '#E8509F', '#9C2F78'] : ['#FFC4E0', '#FF7FBB', '#E0559A'], b: n ? ['#8FD9FF', '#3F9FE0', '#2A66A8'] : ['#B8EDFF', '#5FC6F5', '#3A9FD6'], j: n ? ['#FFE9A0', '#FFBE45', '#C97F3A'] : ['#FFF3B8', '#FFD045', '#E8A02F'], v: n ? ['#D3B5FF', '#9A6BE8', '#6440A8'] : ['#E6D3FF', '#B48AF5', '#8C5FD6'] };
      const tube = (t, l, C) => l < .8 ? C[2] : t < .12 || t > .8 ? C[2] : t > .2 && t < .36 ? (l > 2 && l < 6 ? '#FFFFFF' : C[0]) : t < .5 ? C[0] : C[1]; // un boudin : brillant à gauche, ombre à droite
      if (a >= 41 && a < 52 && y >= 15) return tube((a - 41) / 11, (y - 15) % 12, Math.floor((y - 15) / 12) % 2 ? B.b : B.j);
      if (a >= 52 && y >= 21) return tube((a - 52) / 16, (y - 21) % 13, Math.floor((y - 21) / 13) % 2 ? B.r : B.v);
      if (a >= 52) { const h = (y - 3) * .5; if (Math.abs(a - 60) < 1 && y < 4) return '#FFFFFF'; if (y >= 3 && y < 18 && Math.abs(a - 60) < h) return a - 60 < -h * .3 ? B.b[0] : a - 60 > h * .5 ? B.b[2] : B.b[1]; if (y >= 18) return y < 19 ? '#FFFFFF' : B.j[1]; }
      if (a > 23 && a < 53 && y < 15 && y > 3) { const c = Math.hypot(Math.max(0, 29.5 - a), y - 9); if (c > 6) return ''; return tube((y - 3) / 12, ((a - 23) % 10), Math.floor((a - 23) / 10) % 2 ? B.v : B.r); } return '';
    }),
  }),
  tapisPersan: n => ({ // un grand tapis persan au mur : un médaillon en losange, des rosettes et des bordures d'or
    wall: pxTile(16, 20, (x, y) => { const X = Math.abs(x - 7.5), Y = Math.abs(y - 9.5), e = X / 4 + Y / 6; return e < 1 && e > .6 || e < .25 ? (n ? '#8A4F7F' : '#F5D9C0') : n ? '#3A1A52' : '#FFFAF2'; }),
    floor: pxTile(24, 24, (x, y) => { const X = Math.abs(x - 11.5), Y = Math.abs(y - 11.5), e = X + Y; return y < 2 || x < 2 ? '#FFC46B' : e < 3 ? '#FFC46B' : e < 6 ? (n ? '#2F6F9F' : '#6FB8DB') : e < 8 ? (n ? '#E8D3F5' : '#FFF6E6') : e < 11 ? (n ? '#8F2358' : '#D94F6F') : Math.min(23 - x, x - 2) + Math.min(23 - y, y - 2) < 5 ? (n ? '#2F6F9F' : '#6FB8DB') : n ? '#6B1A4B' : '#C23A5B'; }), plinthe: '#FFC46B', glow: n && 'rgba(255, 196, 107, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), e = losange(a, y); if (e < 1) return ''; const d = (e - 1) * 44, q = a * .75 - Math.abs(y - 41) * .66 + 80, K = n ? { r: '#8F2358', R: '#6B1A4B', b: '#2F5F9F', c: '#EAD6F5', o: '#FFC46B', v: '#2F9F8A' } : { r: '#D94F6F', R: '#C23A5B', b: '#4F9FCB', c: '#FFF6E6', o: '#FFC46B', v: '#5FC4A5' };
      if (d < 1.2) return K.o; if (d < 6.2) { const m = Math.abs(((q % 6) + 6) % 6 - 3), h = Math.abs(d - 3.7); return m + h < 1.6 ? K.r : m + h < 2.7 ? K.o : K.c; } if (d < 7.4) return K.o; if (d < 12) { const m = ((q % 8) + 8) % 8, h = Math.abs(d - 9.7 - Math.sin(m / 8 * 6.283) * 1.3); return h < .8 ? K.c : Math.hypot(m - 4, d - 9.7) < 1 ? K.o : K.b; } if (d < 13.2) return K.o;
      const X = (((a - 4) % 13) + 13) % 13 - 6.5, Y = (((y + (Math.floor((a - 4) / 13) % 2) * 7) % 14) + 14) % 14 - 7, r = Math.hypot(X, Y), A = Math.atan2(Y, X); if (r < 1.3) return K.o; if (r < 4.6 * (.7 + .3 * Math.cos(A * 6))) return K.c; if (r < 5.8 * (.72 + .28 * Math.cos(A * 6))) return K.b; if (Math.abs(X) + Math.abs(Y) > 11) return K.v; return (Math.floor(a) + Math.floor(y)) % 5 === 0 ? K.R : K.r;
    }),
  }),
  flammes: n => ({ // derrière un rideau de flammes douces : du jaune au violet, avec des braises qui montent
    wall: pxTile(16, 20, (x, y) => { const f = (cx, cy) => { const Y = y - cy, X = Math.abs(x - cx); return Y > -5 && Y < 3 && X < (Y < 0 ? (Y + 5) * .5 : 2.6 - Y * .6); }; return f(4, 7) || f(12, 17) ? (n ? '#7A2F62' : '#FFE0C4') : n ? '#331450' : '#FFFAF3'; }),
    floor: pxTile(32, 16, (x, y) => { const h = hash2(x >> 1, y >> 1), j = y % 8 === 0 || (x + (y >> 3) * 8) % 16 === 0; return j ? (n ? '#FF8F4F' : '#FFB56B') : h % 17 === 0 ? '#FFD04F' : h % 5 === 0 ? (n ? '#4B2358' : '#C99AA8') : n ? '#3A1A4B' : '#D9AFB8'; }), plinthe: n ? '#FF934F' : '#FFC46B', glow: n && 'rgba(255, 147, 79, .6)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), o = ogive(a, y); if (o < 0) return ''; const t = Math.atan2(72 - y, a + 17), s = t * 73, C = n ? ['#FFF3C4', '#FFD04F', '#FF934F', '#E8456F', '#A82F8A', '#5B1F7A', '#2A1254'] : ['#FFFDF0', '#FFE79A', '#FFC06B', '#FF9A7A', '#F27FA8', '#D9A6E8', '#F3E0FA'];
      for (const [x, yy] of [[64, 10], [50, 5], [67, 30], [58, 17], [66, 52]]) if (Math.abs(a - x) + Math.abs(y - yy) < 1.4) return n ? '#FFD04F' : '#FF934F'; // les braises
      let k = 0; for (const [b, w, p, h] of [[1.4, 7, 0, 3], [5, 11, 2, 5], [9.5, 13, 5, 7], [15, 15, 1, 9], [22, 17, 8, 9], [29, 19, 3, 8]]) { const m = (((s + p + o * .25) % w) + w) % w / w; if (o > b + h * (1 - Math.abs(m * 2 - 1)) ** 1.5) k++; } return C[k];
    }),
  }),
  grandeRoue: n => ({ // au centre d'une grande roue : la jante lumineuse et ses nacelles de toutes les couleurs
    wall: pxTile(12, 12, (x, y) => (x + y) % 12 < 1 ? (n ? '#4B3A9A' : '#E3D6F7') : Math.hypot(x - 6, y - 6) < 1.3 ? (n ? '#FFC46B' : '#FFB5DA') : n ? '#2D1F6E' : '#FDFBFF'),
    floor: pxTile(24, 16, (x, y) => { const k = ((x >> 2) + (y >> 3) * 3) % 6; return y % 8 === 0 ? (n ? '#FFC46B' : '#FFFFFF') : k < 3 ? (n ? '#A8327F' : '#FF9CC9') : n ? '#3F2A86' : '#FFF6FB'; }), plinthe: n ? '#4FE3FF' : '#FF7FBB', glow: n && 'rgba(79, 227, 255, .55)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = u + .5, Y = (y - 41) * 1.1, d = Math.hypot(x, Y), A = Math.atan2(Y, x); if (d < 43) return ''; const F = n ? '#C9BDEB' : '#8F7FD0', L = ['#FFD04F', '#FF4FD8', '#4FE3FF'];
      for (let k = 0; k < 12; k++) { const t = (k + .5) / 12 * Math.PI * 2, X = x - Math.cos(t) * 61, V = y - 41 - Math.sin(t) * 55 - 2, C = [['#FF6FA8', '#C9407F'], ['#FFC93C', '#E0952F'], ['#4FBFF0', '#2D86C0'], ['#7FD98A', '#3FA568'], ['#A97FF0', '#7048C0'], ['#FF934F', '#D9652F']][k % 6]; if (Math.abs(X) < 6 && V > -5 && V < 6) { if (V < -1) { if (Math.abs(X) < (V + 5) * 1.5 + .8) return V < -4 ? '#FFFFFF' : C[1]; continue; } if (V < 2) return Math.abs(X) > 4.6 ? F : Math.abs(X) < .7 ? F : n ? '#FFF0B8' : '#E3F7FF'; if (Math.abs(X) < 6 - Math.max(0, V - 4)) return V > 4.6 ? C[1] : Math.abs(V - 3) < .6 ? '#FFFFFF' : C[0]; } } // les nacelles
      if (d < 45 || d > 53 && d < 55) return d < 43.9 ? '#FFFFFF' : F; if (d < 53) { const p = A / (Math.PI * 2) * 36, m = Math.abs(p - Math.round(p)) * 2, h = (d - 45) / 8; if (Math.abs(m - h) < .16) return F; const q = A / (Math.PI * 2) * 36 + .5; if (Math.hypot((q - Math.round(q)) * 8.5, d - 49) < 1.5) return L[((Math.round(q) % 3) + 3) % 3]; }
      return n ? (hash2(u, y) % 29 === 0 ? '#FFFFFF' : y < 20 ? '#110927' : y < 45 ? '#241050' : '#4B1A72') : Math.abs(y - 31 - Math.sin(u * .3) * 2) < 2.5 ? '#FFFFFF' : y < 20 ? '#A6E3FF' : y < 45 ? '#C4EDFF' : '#FFE3F0';
    }),
  }),
  coeurVolcan: n => ({ // dans la cheminée d'un volcan endormi : roches craquelées, coulées de lave et bain de braise
    wall: pxTile(20, 20, (x, y) => { const h = hash2(x >> 1, y >> 1) % 19; return h === 0 ? (n ? '#FF8F4F' : '#FFC9A0') : h < 3 ? (n ? '#4B1F5E' : '#F9E3DC') : n ? '#3A1650' : '#FFF6F0'; }),
    floor: pxTile(32, 24, (x, y) => { const [d, k] = fissures(x, y, 8, 32, 24); return d < 1 ? (n ? '#FF934F' : '#FFB04F') : d < 1.9 ? (n ? '#C2305F' : '#FF7F5F') : k % 3 ? (n ? '#3A1F4F' : '#8F6F92') : n ? '#4B2A5E' : '#A584A6'; }), plinthe: '#FF934F', glow: n && 'rgba(255, 111, 63, .6)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), l = a - 20 - y * .66 + Math.sin(y * .7) * 1.1; if (l < 0) return ''; if (l < 1.2) return n ? '#FFC46B' : '#C99AB0'; if (l < 2.6) return n ? '#6B3472' : '#7F5F86';
      const bain = 66 + Math.sin(a * .5) * 1.2; if (y > bain) return y < bain + 1.2 ? '#FFF3B0' : Math.sin(a * .7 + y) > .3 ? '#FFC93C' : '#FF8F3F';
      for (const [c, w, y0] of [[64, 2.8, 0], [51, 2, 10]]) { const X = Math.abs(a - c - Math.sin(y * .22 + c) * 2.6), W = w + Math.sin(y * .5) * .5; if (y >= y0 && X < W + 1.2 && l > 3) return X < W * .4 ? '#FFF3B0' : X < W ? (Math.sin(y * .8) > .2 ? '#FFC93C' : '#FF9F3F') : '#E8456F'; } // les coulées
      const [d, k] = fissures(Math.floor(a), Math.floor(y), 9); return d < .9 ? (n ? (y > 44 ? '#FF7F4F' : '#A8325F') : y > 44 ? '#FF8F5F' : '#5B3F66') : [n ? '#3A1F4F' : '#9A7A9C', n ? '#4B2A5E' : '#AE8DAD', n ? '#2D1644' : '#86678A'][k % 3];
    }),
  }),
  salleCoffres: n => ({ // la salle des coffres : une porte blindée à six côtés, des casiers numérotés et des lingots
    wall: pxTile(18, 16, (x, y) => { const X = x % 18, Y = y % 16; return Math.hypot(X - 8.5, Y - 7.5) < 2.4 ? (n ? '#8F6A3F' : '#FFE3A6') : (X + Y) % 17 === 0 ? (n ? '#3F3585' : '#E9E3FA') : n ? '#2A2066' : '#FCFBFF'; }),
    floor: pxTile(24, 16, (x, y) => { const X = (x + (y >> 3) * 12) % 24, Y = y % 8; return Y === 0 || X === 0 ? (n ? '#241050' : '#A79CD0') : (X === 2 || X === 22) && (Y === 2 || Y === 6) ? '#FFC46B' : Y === 1 ? (n ? '#8478C4' : '#F1EDFC') : n ? '#54489A' : '#CFC7EA'; }), plinthe: '#FFC46B', glow: n && 'rgba(255, 196, 107, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), d = -hexa(a, y); if (d < 0) return ''; const q = y - 41;
      if (d < 1.2) return n ? '#FFE3A6' : '#FFFFFF'; if (d < 2.4) return '#FFC46B'; if (d < 8) { const m = ((q % 9) + 9) % 9; return Math.hypot(m - 4.5, (d - 5.2) * 1.1) < 1.7 ? (m < 4 ? '#FFF0C4' : '#E8A23F') : d < 3.6 ? (n ? '#9A8FD6' : '#EDE8FB') : d > 7 ? (n ? '#2D1A62' : '#8F82C2') : n ? '#6558AE' : '#B9AEE0'; }
      const X = Math.floor(a - 1) % 11, Y = Math.floor(y) % 9, k = hash2(Math.floor((a - 1) / 11), Math.floor(y / 9) + (u < 0 ? 40 : 0)); if (!X || !Y) return n ? '#1B0F45' : '#8F82C2';
      if (y > 54) { const L = Math.floor(y - 1) % 5, I = Math.floor(a + (Math.floor((y - 1) / 5) % 2) * 5) % 10; return !L ? '#FFF0C4' : !I ? '#B5702F' : L === 4 ? '#E09A35' : '#FFC93C'; }
      if (k % 5 === 0) return X > 1 && Y > 5 ? '#FFC93C' : X > 1 && Y > 4 && X % 3 ? '#FFF0C4' : n ? '#120A33' : '#5B4A94'; // un casier resté ouvert
      return Y === 3 && X > 3 && X < 8 ? '#FFC46B' : X === 8 && Y > 4 && Y < 7 ? (n ? '#120A33' : '#4B3A85') : Y === 1 || X === 1 ? (n ? '#8478C4' : '#F1EDFC') : n ? '#54489A' : '#CFC7EA';
    }),
  }),
  treillisJaponais: n => ({ // un grand treillis japonais (kumiko) : des lattes de bois en étoiles, éclairées par-derrière
    wall: pxTile(16, 16, (x, y) => { const X = Math.abs(x - 7.5), Y = Math.abs(y - 7.5); return X < 1 && Y < 3 || Y < 1 && X < 3 ? (n ? '#6B3F7F' : '#F3DFD0') : n ? '#2D1650' : '#FFFCF6'; }),
    floor: pxTile(48, 24, (x, y) => { const k = (x >> 4) % 3 ^ (y >= 12 ? 1 : 0), X = x % 24, Y = y % 12; return Y === 0 || X === 0 ? (n ? '#3F2A5E' : '#7F9F5F') : Y === 11 ? (n ? '#8F6FB5' : '#B5CB85') : (y + (x >> 1)) % 3 === 0 ? (n ? '#5E4A86' : '#C9DB9C') : n ? '#6B5594' : '#D7E5AE'; }), plinthe: n ? '#FFC46B' : '#A8694F', glow: n && 'rgba(255, 196, 107, .55)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), e = losange(a, y); if (e < 1) return ''; const d = (e - 1) * 44, B = n ? '#8F4F5E' : '#B5764F', S = n ? '#5B2A4F' : '#8A5038';
      if (d < 1.2) return n ? '#E0A07F' : '#E3B08A'; if (d < 4) return B; if (d < 5.2) return S;
      const x = Math.floor(a), Y = Math.floor(y) - 41, m = (v, t) => ((v % t) + t) % t, p = m(x + Y, 16), q = m(x - Y, 16), h = m(x, 8), v = m(Y, 8); if (!p || !q) return S; if (!h || !v) return B;
      const r = Math.hypot(m(x + 8, 16) - 8, m(Y + 8, 16) - 8); return r < 5 ? (n ? '#FFF0C4' : '#FFFFFF') : r < 8 ? (n ? '#FFD98A' : '#FFF3D6') : n ? '#FFB55F' : '#FFE3B5';
    }),
  }),
  tunnelNeon: n => ({ // un tunnel de néons : des triangles qui s'emboîtent, façon années 80
    wall: pxTile(20, 18, (x, y) => { const b = Math.abs(x - 9.5) - (y - 4) * .6; return y > 3 && y < 12 && b < 0 && (b > -1.3 || y === 11) ? (n ? '#8F3FA8' : '#F9CBEB') : n ? '#1F1048' : '#FFFAFF'; }),
    floor: pxTile(16, 12, (x, y) => !x || !y ? '#FF4FD8' : x === 1 || y === 1 || x === 15 || y === 11 ? (n ? '#7A2380' : '#FBB5EA') : n ? '#241050' : '#FBE3FA'), plinthe: '#4FE3FF', glow: n && 'rgba(255, 79, 216, .7)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), l = a - 20 - y * .66; if (l < 0) return ''; const k = Math.floor(l / 8), m = l % 8, C = ['#4FE3FF', '#FF4FD8', '#FFC46B', '#A97FF5', '#4FE3FF', '#FF4FD8'][k % 6], F = n ? '#1B0F45' : '#F3DDFA';
      if (m < 2) return m < .8 ? '#FFFFFF' : C; if (m < 3.4) return mixHex(F, C, .5); if (m < 4.6) return mixHex(F, C, .2); if (m > 7) return mixHex(F, ['#FF4FD8', '#FFC46B', '#A97FF5', '#4FE3FF'][k % 4], .3);
      return hash2(Math.floor(a), Math.floor(y)) % 23 === 0 ? (n ? '#FFFFFF' : '#FF8FE6') : F;
    }) + (n ? ` ${pignonSel(sel)}::after { filter: drop-shadow(0 0 .25em rgba(255, 79, 216, .5)); }` : ''),
  }),
  brasPieuvre: n => ({ // au fond de l'eau, dans les bras d'une pieuvre : quatre tentacules enroulés et leurs ventouses
    wall: pxTile(24, 24, (x, y) => { const b = (X, Y, r) => { const d = Math.hypot(x - X, y - Y); return d < r && d > r - 1.2; }; return b(6, 7, 3.2) || b(18, 17, 2.4) ? (n ? '#3F6FB5' : '#B5E6F7') : x === 5 && y === 6 ? '#FFFFFF' : Math.abs(y - 13 - Math.sin(x / 24 * 6.283) * 2) < .5 && x > 12 ? (n ? '#2D4F9A' : '#D3F1FB') : n ? '#1B2A6B' : '#F0FBFF'; }),
    floor: pxTile(32, 20, (x, y) => { const h = hash2(x, y), w = Math.abs(y - 6 - Math.sin(x / 32 * 6.283) * 1.5) < .6 || Math.abs(y - 15 - Math.sin(x / 32 * 6.283 + 2) * 1.5) < .6; return h % 61 === 0 ? '#FF8FC9' : h % 47 === 0 ? '#FFFFFF' : w ? (n ? '#8F6FA8' : '#F1CF9A') : n ? '#6B5594' : '#FBE3B8'; }), plinthe: n ? '#4FE3FF' : '#8FD9F0', glow: n && 'rgba(79, 227, 255, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5); let D = 9, c = 0; for (const [X, Y, w, v] of TENTACULES) { if (v && Math.hypot(a - X, y - Y) < v) return Math.hypot(a - X, y - Y) < v * .45 ? (n ? '#C94F9F' : '#F29AC9') : n ? '#FFC4EA' : '#FFF0F9'; const d = Math.hypot(a - X, y - Y) / w; if (d < D) { D = d; c = a - X + (y - Y) * .6; } }
      if (D > 1) return ''; const h = hash2(Math.floor(a / 2), Math.floor(y / 2)); return D > .82 ? (n ? '#4B1A72' : '#8F4FC0') : c > 1.5 ? (n ? '#7A3FB5' : '#A86FE0') : h % 13 === 0 ? (n ? '#C08FF0' : '#E3C4FF') : n ? '#9A5FD6' : '#C28FF2';
    }),
  }),
  boussoleGeante: n => ({ // au milieu d'une boussole posée sur une vieille carte au trésor
    wall: pxTile(20, 20, (x, y) => { const X = Math.abs(x - 9.5), Y = Math.abs(y - 9.5), e = Math.min(X * 3 + Y, X + Y * 3); return e < 7 ? (x < 10 === y < 10 ? (n ? '#8F5A6F' : '#F2D3A6') : n ? '#6B3F6F' : '#F9E6C8') : n ? '#2F1A58' : '#FFFBF2'; }),
    floor: boards(16, n ? '#7A4A5E' : '#D9A06B', n ? '#4B2A4F' : '#A8694F'), plinthe: '#FFC46B', glow: n && 'rgba(255, 196, 107, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = u + .5, a = Math.abs(x), Y = (y - 41) * 1.1, d = Math.hypot(x, Y), A = Math.atan2(Y, x); if (d < 43) return '';
      if (d < 44.2) return '#FFF0B8'; if (d < 46) return '#E8A23F'; if (d < 55) { const L = x < 0 ? ['###', '#.#', '#.#', '#.#', '###'] : ['###', '#..', '##.', '#..', '###'], i = Math.floor(x) - (x < 0 ? -52 : 49), j = Math.floor(y) - 38; if (a > 47 && a < 54 && j > -2 && j < 6) return L[j] && L[j][i] === '#' ? '#D9365F' : n ? '#EAD6C4' : '#FFFFFF'; const q = A / (Math.PI * 2) * 72, m = Math.abs(q - Math.round(q)) * 4.4; return m < .55 && d > (Math.round(q) % 3 ? 51 : 48) ? (n ? '#6B3F6F' : '#8A5A6F') : n ? '#EAD6C4' : '#FFFFFF'; }
      if (d < 56) return '#FFF0B8'; if (d < 58.5) return '#D98F35'; if (d < 59.5) return '#8A5038';
      const c = Math.sin(x * .16 + 1) * 5 + Math.sin(y * .21 + x * .05) * 5, K = Math.floor(a), J = Math.floor(y); if (x < 0 && Math.abs(Math.abs(K - 63) - Math.abs(J - 9)) < 1 && Math.abs(J - 9) < 4) return '#E8405F'; if (Math.abs(a - 58 - Math.sin(y * .25) * 5) < .7 && J % 5 < 3) return n ? '#FFB5DA' : '#D9365F';
      return Math.abs(c) < .9 ? (n ? '#A8785F' : '#C99A63') : c > 0 ? (n ? '#5F7F6B' : '#C9DB9C') : (J + K) % 11 === 0 ? (n ? '#5B6FA8' : '#FFFFFF') : n ? '#3F4F8F' : '#BFE3EA';
    }),
  }),
  grandesOrgues: n => ({ // sous les grandes orgues : des tuyaux d'argent et d'or serrés autour d'un arc sculpté
    wall: pxTile(16, 20, (x, y) => { const X = Math.abs(x - 7.5), Y = y - 10; return Math.hypot(X - 0, Y + 4) < 2 || Math.hypot(X - 2.5, Y) < 2 || X < 1 && Y > -4 && Y < 5 ? (n ? '#5B3F95' : '#EBDFFA') : n ? '#24164F' : '#FDFAFF'; }),
    floor: pxTile(24, 24, (x, y) => { const X = Math.abs(x - 11.5), Y = Math.abs(y - 11.5); return X + Y < 5 ? '#FFC46B' : Math.abs(X + Y - 12) < 1 ? (n ? '#8F7FD0' : '#FFFFFF') : X + Y < 12 ? (n ? '#4B2F7F' : '#E3D3F7') : n ? '#7A2F6B' : '#F2B8D6'; }), plinthe: '#FFC46B', glow: n && 'rgba(255, 196, 107, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), o = ogive(a, y); if (o < 0) return ''; if (o < 1.2) return '#FFF0B8'; if (o < 3) return '#E8A23F'; if (o < 4) return '#A8612F';
      if (y > 60) { if (y < 61.2) return '#FFC46B'; const X = (a + 3) % 9 - 4.5; return Math.hypot(X, y - 67) < 2.6 ? (Math.hypot(X, y - 67) < 1.2 ? '#FFF0B8' : '#E8A23F') : y > 71 ? '#8A4F3F' : n ? '#7A3F4F' : '#C2835C'; } // le buffet en bois
      const k = Math.floor(a / 7), m = a - k * 7, or = k % 3 === 1, t = 2 + [6, 2, 9, 4, 0, 5, 1, 7, 3, 6][k], b = 46 + (k * 5) % 9, C = or ? ['#FFF6D0', '#FFC93C', '#D98F35'] : n ? ['#FFFFFF', '#B9AEE0', '#7F72BA'] : ['#FFFFFF', '#D3CCEE', '#9F94CC'];
      if (y < t || m < .9) return n ? '#1B0F45' : '#8F7FC4'; if (Math.hypot(m - 3.5, 0) > 2.6 && y < t + 1) return n ? '#1B0F45' : '#8F7FC4'; if (y > b && y < b + 4 && Math.abs(m - 3.6) < 2 - (b + 4 - y) * .35 + .6) return y > b + 2.6 ? '#FFF0B8' : n ? '#120A33' : '#4B3A85'; if (Math.abs(y - b + 6) < .6) return C[2];
      return m < 2.6 ? C[0] : m < 5 ? C[1] : C[2];
    }),
  }),
  toitsChats: n => ({ // sous un toit de tuiles où les chats se promènent : le ciel, une cheminée, deux gouttières
    wall: pxTile(18, 18, (x, y) => { const p = [[4, 5], [13, 14]].some(([X, Y]) => Math.hypot((x - X) * .9, y - Y - 1) < 1.7 || [[-2, -1], [0, -2], [2, -1]].some(([i, j]) => x === X + i && y === Y + j)); return p ? (n ? '#6B4FA8' : '#F6D3E6') : n ? '#2D1A62' : '#FFFAF6'; }),
    floor: boards(16, n ? '#7A4F72' : '#E3B08A', n ? '#4B2A58' : '#B5764F'), plinthe: n ? '#FF8FC4' : '#E8708A', glow: n && 'rgba(255, 143, 196, .45)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), l = a - 20 - y * .66; if (l < 0) return ''; if (l < 2.4) return l < 1 ? (n ? '#C98A7A' : '#D99A6B') : n ? '#6B3A58' : '#A8654A';
      if (l < 17) { const q = (l - 2.4) / 4.9, r = Math.floor(q), v = q - r, s = (y + r * 3) % 6; if (l > 15.8) return n ? '#FFB5C4' : '#FFC4B0'; return s < 1 ? (n ? '#6B1F4F' : '#A83F4F') : v < .22 ? (n ? '#7A2455' : '#B84A55') : s < 2.4 ? (n ? '#D95F85' : '#FF9A8A') : (r + Math.floor((y + r * 3) / 6)) % 4 === 0 ? (n ? '#A8376B' : '#D95F62') : n ? '#BF4675' : '#EB7570'; }
      const X = Math.floor(a), Y = Math.floor(y); if (u < 0) { const k = (CHAT_TOIT[Y - 12] || '')[X - 49]; if (k && k !== '.') return { b: n ? '#FFB56B' : '#4B2A7A', y: n ? '#2D1A62' : '#FFE27A', w: '#FFFFFF' }[k]; }
      else { if (X >= 52 && X < 61 && Y > 9) return Y < 12 ? '#FFE3D3' : X === 52 || Y % 4 === 0 || (X + (Y >> 2 & 1) * 2) % 5 === 0 ? (n ? '#6B2F58' : '#B5604F') : n ? '#A8506F' : '#E08A6B'; if (Math.hypot(X - 57, Y - 5) < 3.2 || Math.hypot(X - 61, Y - 2) < 3) return n ? '#8F7FC4' : '#FFFFFF'; }
      return n ? (hash2(u, y) % 19 === 0 ? '#FFFFFF' : y < 14 ? '#110927' : y < 34 ? '#241050' : '#4B1A72') : y < 14 ? '#8FDFFF' : y < 34 ? '#B8EEFF' : '#FFE3F0';
    }),
  }),
  teteRobot: n => ({ // dans la tête d'un robot : le casque, deux oreilles qui clignotent, des antennes et des circuits
    wall: pxTile(24, 24, (x, y) => { const L = n ? '#3F5FA8' : '#D3E6F9'; if (Math.hypot(x - 6, y - 6) < 1.8 || Math.hypot(x - 18, y - 17) < 1.8) return n ? '#4FE3FF' : '#A6E3F7'; return y === 6 && x > 7 && x < 18 || x === 18 && y >= 6 && y < 16 || y === 17 && (x > 19 || x < 6) || x === 6 && y > 17 || x === 6 && y < 5 ? L : n ? '#1B1F5A' : '#FAFDFF'; }),
    floor: pxTile(24, 24, (x, y) => { const X = x % 12, Y = y % 12; return !X || !Y ? (n ? '#1B1048' : '#8FA3CF') : X === 1 || Y === 1 ? (n ? '#7F8FD6' : '#F1F6FF') : (X === 3 || X === 10) && (Y === 3 || Y === 10) ? '#4FE3FF' : (x > 11) === (y > 11) ? (n ? '#454F9F' : '#C4D3F0') : n ? '#3A4390' : '#B5C6E8'; }), plinthe: '#4FE3FF', glow: n && 'rgba(79, 227, 255, .6)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), q = (a / 47) ** 4 + ((y - 41) / 47) ** 4, e = (q ** .25 - 1) * 47, K = n ? ['#C9D3FF', '#7F8FD6', '#5563B5', '#343F8F'] : ['#FFFFFF', '#C4D3F0', '#A3B5DD', '#7488BD']; if (e < 0) return '';
      const E = Math.hypot(a - 63, (y - 36) * .9); if (E < 10) return E < 2.4 ? '#FFFFFF' : E < 4 ? '#FF4FD8' : E < 5.4 ? '#7A2380' : E < 6.6 ? '#FFB5EE' : E < 8.6 ? K[1] : K[3]; // les oreilles
      if (Math.hypot(a - 60, y - 5) < 3.4) return Math.hypot(a - 59, y - 4) < 1.2 ? '#FFFFFF' : '#FFC93C'; if (Math.abs(a - 60) < 1 && y > 5 && y < 16) return K[3]; if (y > 14 && y < 18 && Math.abs(a - 60) < 4) return K[1]; // les antennes
      if (e < 1.3) return '#4FE3FF'; if (e < 2.4) return K[3]; if (e < 12.5) { if (e > 11.4) return K[3]; if (e < 3.8) return K[0]; if (y > 52 && y < 68 && e > 5 && e < 10.6) return Math.floor(y) % 3 === 0 ? K[3] : e < 5 + (hash2(Math.floor(y / 3), 7) % 5) + 1.5 ? ['#7FE8A0', '#FFC93C', '#FF6F9F'][Math.floor(y / 3) % 3] : n ? '#1B1048' : '#4B5A95'; if (Math.floor(y) % 12 === 2 && e > 6.5 && e < 8.5) return '#FFC46B'; return e > 9 ? K[2] : K[1]; }
      return '';
    }),
  }),
  biblioBabel: n => ({ // une bibliothèque sans fin, à six côtés : des rayons de livres jusqu'au plafond et des lampes
    wall: pxTile(18, 18, (x, y) => { const X = x % 18, Y = y % 18, B = (i, j) => X >= i && X < i + 7 && Y >= j && Y < j + 5; return B(1, 3) || B(10, 12) ? ((X === 4 || X === 13) ? (n ? '#8F6FC4' : '#FFFFFF') : n ? '#5B3F95' : '#EBDDF7') : n ? '#24164F' : '#FFFBF5'; }),
    floor: boards(8, n ? '#6B3F5E' : '#C98A5F', n ? '#3F2350' : '#945B45'), plinthe: '#FFC46B', glow: n && 'rgba(255, 196, 107, .55)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), d = -hexa(a, y); if (d < 0) return ''; if (d < 1.2) return n ? '#FFD98A' : '#F2C48F'; if (d < 3.6) return n ? '#96587A' : '#B5764F'; if (d < 4.6) return n ? '#4B2350' : '#7A4438';
      const Y = Math.floor(y) % 12, r = Math.floor(y / 12), x = Math.floor(a) + r * 3 + (u < 0 ? 5 : 0), k = Math.floor(x / 3), h = hash2(k, r + (u < 0 ? 9 : 0)), m = x % 3; if (Y > 9) return Y === 10 ? (n ? '#A8658A' : '#D99A6B') : n ? '#4B2350' : '#7A4438';
      if (h % 13 === 0) return Y > 6 ? '#D98F35' : Y > 2 && Math.abs(m - 1) < (Y < 4 ? 1 : 2) ? '#FFF0B8' : n ? '#1B0F3F' : '#5B3448'; // une lampe entre les livres
      if (Y < 1 + h % 3) return n ? '#1B0F3F' : '#5B3448'; const C = [['#E8506F', '#B5325A'], ['#4FA8E0', '#2F78B0'], ['#FFC04F', '#D98F35'], ['#7FCB8A', '#4F9F6A'], ['#A97FF0', '#7A50C4'], ['#FF8FC4', '#D95F9A'], ['#F2E3C9', '#C9B08F']][h % 7]; return Y === 3 + h % 3 || Y === 8 ? '#FFF0B8' : m === 2 ? C[1] : C[0];
    }),
  }),
  cubeMagique: n => ({ // un cube magique géant posé sur la pointe : ses carrés de couleur entourent le losange
    wall: pxTile(18, 18, (x, y) => { const X = Math.abs(x - 8.5) + Math.abs(y - 8.5); return X < 5 ? (X > 3.4 ? (n ? '#5B4AA8' : '#D9CDF5') : ((x < 9) === (y < 9)) ? (n ? '#A8407F' : '#FFD3E6') : n ? '#2F6FA8' : '#C9EDFA') : n ? '#1F1652' : '#FDFCFF'; }),
    floor: pxTile(24, 24, (x, y) => { const X = x % 8, Y = y % 8, k = (x >> 3) + (y >> 3) * 3; return !X || !Y ? (n ? '#120A33' : '#4B3F85') : X === 1 && Y === 1 ? '#FFFFFF' : (n ? ['#C9365F', '#2F86C9', '#E0A030', '#3FA56A', '#D9672F', '#B9AEE0', '#2F86C9', '#E0A030', '#C9365F'] : ['#FF8FA3', '#8FD0F5', '#FFE08A', '#9FE0A6', '#FFB58A', '#FFFFFF', '#8FD0F5', '#FFE08A', '#FF8FA3'])[k]; }), plinthe: n ? '#4FE3FF' : '#8F7FD0', glow: n && 'rgba(79, 227, 255, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = u + .5, a = Math.abs(x), e = losange(a, y); if (e < 1) return ''; const N = n ? '#120A33' : '#3F3375'; if (e < 1.035) return n ? '#8F82D9' : '#8F7FD0'; if (e < 1.07) return N;
      const p = (x / 68 + (y - 41) / 56 + 8) * 4.1, q = (x / 68 - (y - 41) / 56 + 8) * 4.1, i = Math.floor(p), j = Math.floor(q), P = p - i, Q = q - j; if (P < .1 || P > .9 || Q < .1 || Q > .9) return N; const C = [['#FF5F7F', '#FFB5C0', '#C9365F'], ['#4FB5F0', '#B5E3FF', '#2F80C0'], ['#FFC93C', '#FFEFA6', '#D9952F'], ['#5FCB7C', '#B5F0BA', '#3A9A5C'], ['#FF934F', '#FFD0A6', '#D9652F'], ['#FFFFFF', '#FFFFFF', '#C9BDEB']][hash2(i, j) % 6];
      return P < .24 || Q > .76 ? C[1] : P > .78 || Q < .22 ? C[2] : C[0];
    }),
  }),
  cotesBaleine: n => ({ // dans le squelette d'une baleine échouée : de grandes côtes blanches, du sable et la mer au loin
    wall: pxTile(24, 16, (x, y) => { const w = Y => Math.abs(y - Y - Math.sin(x / 24 * 6.283) * 1.6) < .6; return w(4) || w(12) ? (n ? '#3F6FA8' : '#C9EBF5') : n ? '#1B2560' : '#F7FCFF'; }),
    floor: pxTile(32, 20, (x, y) => { const h = hash2(x, y); return h % 71 === 0 ? '#FF8FA8' : h % 53 === 0 ? '#FFFFFF' : Math.abs(y - 9 - Math.sin(x / 32 * 6.283) * 2) < .6 ? (n ? '#8A6F9A' : '#EBC88F') : h % 7 === 0 ? (n ? '#7A5F8F' : '#F2D6A6') : n ? '#6B5285' : '#F9E3BA'; }), plinthe: n ? '#8FE3FF' : '#8FD0E3', glow: n && 'rgba(143, 227, 255, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const a = Math.abs(u + .5), o = ogive(a, y), X = Math.floor(a), Y = Math.floor(y), S = n ? '#8F86C4' : '#B5A8C9', sable = 64 + Math.sin(a * .3) * 1.5; if (o >= 0 && y > sable) return hash2(X, Y) % 6 === 0 ? (n ? '#9A7FA8' : '#EBC88F') : n ? '#7A5F8F' : '#F9DCA6'; if (o < 0) return '';
      const cote = (d, l) => o >= d && o < d + l ? ((o - d) < l * .34 ? '#FFFFFF' : (o - d) < l * .72 ? (n ? '#E3DBFA' : '#F6EFE3') : S) : ''; const c = cote(0, 5.5) || cote(11, 5) || cote(21.5, 4.5) || cote(31, 4); if (c) return y < 7 && Math.floor(a) % 9 === 0 ? S : c;
      const m = 40; if (y > m) return Math.abs((y - m) % 6 - 2 - Math.sin(a * .4 + Math.floor((y - m) / 6) * 2)) < .6 ? (n ? '#8FC4F0' : '#FFFFFF') : y < 50 ? (n ? '#2F5FA8' : '#7FD3EB') : n ? '#27508F' : '#5FC0E0';
      if (!(Y % 14 - 8) && X % 17 < 5 || Y % 14 === 7 && (X % 17 === 0 || X % 17 === 4)) return n ? '#B9AEE0' : '#FFFFFF'; return n ? (hash2(X, Y) % 23 === 0 ? '#FFFFFF' : y < 18 ? '#110927' : '#241050') : y < 18 ? '#A6E6FA' : '#D3F5FC';
    }),
  }),
  soucheArbre: n => ({ // au cœur d'un arbre géant : les cernes du bois, l'écorce, de la mousse et des champignons
    wall: pxTile(20, 16, (x, y) => { const f = (X, Y, s) => { const i = (x - X) * s, j = y - Y; return i > -1 && i < 5 && Math.abs(j) < 2.6 - Math.abs(i - 1.5) * .7; }; return f(3, 4, 1) || f(16, 11, -1) ? (n ? '#3F7F6B' : '#D3EBC4') : n ? '#2A1B4F' : '#FFFCF3'; }),
    floor: pxTile(28, 20, (x, y) => { const h = hash2(x >> 1, y >> 1); return h % 19 === 0 ? '#FFD98A' : h % 7 === 0 ? (n ? '#3FA07F' : '#B5E89A') : h % 3 === 0 ? (n ? '#226B62' : '#84CB7F') : n ? '#2A7A6B' : '#97D98C'; }), plinthe: n ? '#A8785F' : '#A8694F', glow: n && 'rgba(127, 217, 138, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = u + .5, a = Math.abs(x), Y = (y - 41) * 1.1, A = Math.atan2(Y, x), D = Math.hypot(x, Y), d = D + Math.sin(A * 5 + 1) * .9 + Math.sin(A * 11) * .5; if (D < 43) return ''; const B = 62 + Math.sin(A * 9) * 1.2;
      for (const [X, V, r, c] of [[60, 58, 5, 0], [53, 65, 3.6, 1]]) { const i = Math.abs(a - X), j = y - V; if (j > -r && j < 0 && i < Math.sqrt(r * r - j * j) + .5) return (Math.floor(a * 1.3) + Math.floor(j)) % 4 === 0 && j < -1 ? '#FFFFFF' : c ? '#FFB53F' : '#FF5F8F'; if (j >= 0 && j < 5 && i < 1.6) return i < .7 ? '#FFFFFF' : '#EBDDCF'; }
      if (d > B) return hash2(Math.floor(a), Math.floor(y)) % 5 === 0 ? (n ? '#3FA07F' : '#B5E89A') : hash2(Math.floor(a / 3), Math.floor(y / 3)) % 3 === 0 ? (n ? '#22645F' : '#7FC97F') : n ? '#1B5558' : '#94D68C'; if (d > B - 5) return Math.sin(A * 46) > .3 ? (n ? '#4B2A4F' : '#7A4A40') : n ? '#6B3F58' : '#96604A';
      if (d < 44.3) return n ? '#FFDCA8' : '#FFFFFF'; const k = Math.floor((d - 44) / 2.1), fente = Math.abs(Math.sin(A * 3.5 + .4)) < .025 + (d - 44) * .002; return fente ? (n ? '#8F5A5E' : '#C99060') : k % 2 ? (n ? '#C98F7A' : '#EBBF8A') : n ? '#E3B08F' : '#F9DDB0';
    }),
  }),
  chaumiere: n => ({ // sous un toit de chaume épais : des bottes de paille en étages, une lucarne en cœur et des fleurs au bord
    wall: pxTile(20, 20, (x, y) => { const f = (X, Y) => { const i = Math.abs(x - X), j = y - Y; return j >= 0 && j < 6 && i < 2 && (i === (j % 2 ? 1 : 0) || !i && j < 1) || i === 0 && j < 9 && j > 0; }; return f(5, 2) || f(15, 11) ? (n ? '#A87F6B' : '#F2D99C') : n ? '#2D1B55' : '#FFFDF6'; }),
    floor: pxTile(32, 20, (x, y) => { const r = y < 10 ? 0 : 1, X = (x + r * 7) % 16, Y = y % 10; return !Y || !X ? (n ? '#3A2A62' : '#C9B49A') : X === 1 || Y === 1 ? (n ? '#8F7FA8' : '#FFF9EB') : hash2((x + r * 7) >> 4, r) % 2 ? (n ? '#6B5A8F' : '#EBDCC4') : n ? '#75639A' : '#F4E8D4'; }), plinthe: n ? '#C98F5F' : '#D9A86B', glow: n && 'rgba(255, 196, 107, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = u + .5, a = Math.abs(x), l = a - 20 - y * .66; if (l < 0) return ''; if (l < 2.6) return l < 1 ? (n ? '#D99A7A' : '#D9A06B') : n ? '#7A4562' : '#9A6245';
      const t = y + a * .1, B = 8.5 + Math.sin(t * .8) * .8, C = n ? ['#5B3A62', '#A8785F', '#C99A6B', '#E8C07F'] : ['#B5803F', '#E8B45C', '#F7CF7A', '#FFE9AE'];
      if (l < 5.4) { const k = Math.floor(t / 7), m = t - k * 7 - 3.5, D = Math.hypot(m, l - 4); if (D < 1) return '#FFE27A'; if (D < 2.5) return ['#FF8FC4', '#B98CFF', '#FF6F8F'][k % 3]; return n ? '#3F8F7A' : '#7FCB7A'; } // des fleurs le long du bord
      const X = a - 54, Y = y - 12, h = (X / 7) ** 2 + ((Y + .5) / 7 + Math.sqrt(Math.abs(X / 7)) * .55) ** 2 * 1.1; if (h < .62) return Math.abs(X) < .6 || Math.abs(Y) < .6 ? '#FFFFFF' : n ? '#FFD98A' : '#A6E6FA'; if (h < 1.25) return n ? '#7A4562' : '#9A6245'; // la lucarne en cœur
      const e = (l - 5.4) / 11, r = Math.floor(e), v = e - r, bas = .1 + Math.abs(Math.sin(t * .42 + r * 1.7)) * .09; if (v < bas) return C[0]; if (v < bas + .1) return C[3];
      const s = hash2(Math.floor(t * 1.4), r) % 9; return s === 0 ? C[0] : s < 3 ? C[1] : s > 7 ? C[3] : C[2];
    }),
  }),
  phasesLune: n => ({ // un grand cadran du ciel : la lune et toutes ses phases tournent autour de la fenêtre
    wall: pxTile(24, 24, (x, y) => { const l = (X, Y, s) => Math.hypot(x - X, y - Y) < 3.2 && Math.hypot(x - X - s * 1.8, y - Y + .6) > 2.9; const e = (X, Y) => Math.abs(x - X) + Math.abs(y - Y) < 2; return l(6, 6, 1) || l(18, 18, -1) ? (n ? '#C9A6E8' : '#E3CDF7') : e(18, 5) || e(6, 17) ? (n ? '#FFD98A' : '#FFE3B0') : n ? '#1E1350' : '#FCFAFF'; }),
    floor: boards(8, n ? '#4B3A8F' : '#CDBDEB', n ? '#2A1D62' : '#A894D3'), plinthe: '#FFD98A', glow: n && 'rgba(201, 166, 255, .55)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = u + .5, Y = (y - 41) * 1.1, d = Math.hypot(x, Y), A = Math.atan2(Y, x); if (d < 43) return '';
      const or = n ? '#FFD98A' : '#E8A84F'; if (d < 44.2) return '#FFF3C9'; if (d < 45.8) return or;
      const p = (A / Math.PI * 6 + 12) % 12, k = Math.round(p) % 12, B = k * Math.PI / 6, X = x - Math.cos(B) * 57, V = Y - Math.sin(B) * 57, r = 7.6, D = Math.hypot(X, V);
      if (D < r) { const q = (k * 30 + 120) % 360, w = Math.sqrt(Math.max(0, r * r - V * V)), c = Math.cos(q * Math.PI / 180) * w, L = q < 180 ? X > c : X < -c; if (!L) return D > r - 1 ? (n ? '#7A6BC4' : '#8F7FD0') : n ? '#2F2278' : '#6B5BB8'; return [[-2, -2, 1.7], [2, 1, 2], [-1, 4, 1.2], [3, -4, 1]].some(([i, j, R]) => Math.hypot(X - i, V - j) < R) ? (n ? '#E3C4A6' : '#F2D9A6') : D > r - 1.2 && X + V > 3 ? '#F2D9A6' : '#FFFBE3'; }
      if (D < r + 1.2) return n ? '#8F6FE0' : '#D9C4FF'; if (Math.abs(d - 57) < .6) return or; if (d > 67.5 && d < 68.9) return or;
      if (d > 69 && d < 73) { const m = (A / Math.PI * 30 + 60) % 1; if (m < .22) return or; }
      const i = Math.floor(u), j = Math.floor(y), h = hash2(i, j) % 47; return h === 0 ? '#FFFFFF' : h === 1 ? '#FFC9F0' : d < 52 ? (n ? '#33207A' : '#9F8FE3') : d < 67.5 ? (n ? '#291A66' : '#8C7AD9') : n ? '#1B1050' : '#7866C9';
    }),
  }),
  paquetCadeau: n => ({ // à l'intérieur d'un grand paquet cadeau : du papier rayé, un ruban brillant et deux gros nœuds
    wall: pxTile(24, 24, (x, y) => { const g = (X, Y, c) => { const i = x - X, j = y - Y; if (i < 0 || i > 6 || j < -2 || j > 6) return ''; if (j < 0) return i === 1 || i === 2 && j === -1 || i === 5 || i === 4 && j === -1 ? c[1] : ''; return i === 3 || j === 2 ? c[1] : c[0]; }; return g(3, 4, n ? ['#6B3F95', '#C98CE0'] : ['#FFDCEB', '#FF9FCB']) || g(14, 15, n ? ['#2F5FA0', '#8FD0F0'] : ['#D6F2FA', '#8FD6EB']) || (n ? '#25174F' : '#FFFDFE'); }),
    floor: pxTile(24, 24, (x, y) => { const X = x % 12, Y = y % 12; return X === 5 || X === 6 || Y === 5 || Y === 6 ? (n ? '#FFC46B' : '#FFE3A0') : (x > 11) === (y > 11) ? (n ? '#A8376F' : '#FF9FB8') : n ? '#8F2A62' : '#F5839F'; }), plinthe: '#FFC93C', glow: n && 'rgba(255, 143, 196, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = u + .5, a = Math.abs(x), e = losange(a, y); if (e < 1) return '';
      const X = a - 54, Y = y - 10, G = ['#FFF3B8', '#FFC93C', '#D98F2F']; // les nœuds
      if (Math.abs(X) < 3.2 && Math.abs(Y) < 3.6) return X + Y < -2 ? G[0] : G[1]; const b = Math.abs(X), w = 1.6 + (b - 3) * .62; if (b >= 3 && b < 15 && Math.abs(Y) < Math.min(w, 8 - Math.max(0, b - 11) * 1.6)) return Math.abs(Y) > Math.min(w, 8 - Math.max(0, b - 11) * 1.6) - 1.3 ? G[2] : b < 10 && Math.abs(Y) < w * .4 ? G[2] : Y < 0 ? G[0] : G[1];
      if (Y > 2 && Y < 19) { const q = Math.abs(b - 1 - Y * .42); if (q < 2.4 && !(Y > 16 && q < (Y - 16) * .8)) return q > 1.5 ? G[2] : G[1]; }
      if (e < 1.02) return '#FFFFFF'; if (e < 1.11) return e < 1.045 ? G[0] : e < 1.085 ? G[1] : G[2]; if (e < 1.135) return n ? '#6B1B4F' : '#C23A62';
      const p = Math.floor((a + y * 1.0 + 200) / 7), s = p % 3, i = Math.floor((a - y + 200) / 9), m = (a - y + 200) - i * 9 - 4.5, t = (a + y + 200) - p * 7 - 3.5;
      if (s === 0) return Math.abs(m) + Math.abs(t) < 2.6 ? '#FFFFFF' : n ? '#C93A72' : '#FF6F8F'; if (s === 1) return n ? '#E3C9E8' : '#FFF3F6'; return Math.hypot(m, t) < 1.6 ? '#FFE27A' : n ? '#2F7F85' : '#6FCFB5';
    }),
  }),
  jeuPlateau: n => ({ // sur un plateau de jeu à cases hexagonales : forêts, blés, montagnes, prés et la mer autour
    wall: pxTile(20, 20, (x, y) => { const d = (X, Y, p) => { const i = x - X, j = y - Y; if (i < 0 || j < 0 || i > 6 || j > 6) return 0; return p.some(([a, b]) => Math.abs(i - a) < 1 && Math.abs(j - b) < 1) ? 2 : 1; }, k = d(2, 2, [[1, 1], [5, 5], [3, 3]]) || d(12, 12, [[1, 1], [5, 1], [1, 5], [5, 5]]); return k === 2 ? (n ? '#C9A6E8' : '#D3BDF0') : k ? (n ? '#43308A' : '#F3EBFD') : n ? '#22164F' : '#FFFEFC'; }),
    floor: pxTile(16, 16, (x, y) => (x < 8) === (y < 8) ? (x % 8 === 0 || y % 8 === 0 ? (n ? '#8F5A6F' : '#F2C99A') : n ? '#7A4A62' : '#E3B382') : x % 8 === 0 || y % 8 === 0 ? (n ? '#5B3558' : '#C98F62') : n ? '#4B2A50' : '#B57A52'), plinthe: n ? '#FFC46B' : '#C98F62', glow: n && 'rgba(127, 217, 138, .45)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = u + .5, a = Math.abs(x), d = -hexa(a, y); if (d < 0) return ''; if (d < 1.2) return '#FFF3D3'; if (d < 3) return n ? '#C98F6B' : '#D9A06B'; if (d < 4) return n ? '#5B3352' : '#8A5038';
      const S = 9.4, W = S * 1.732, P = x + 160, Q = y + 40; let m = 1e9, c, r, X, Y; for (let j = Math.floor(Q / (S * 1.5)) - 1; j < Q / (S * 1.5) + 2; j++) for (let i = Math.floor(P / W) - 1; i < P / W + 2; i++) { const A = P - (i + (j & 1) / 2) * W, B = Q - j * S * 1.5, D = A * A + B * B; if (D < m) { m = D; c = i; r = j; X = A; Y = B; } }
      const E = Math.max(Math.abs(X), Math.abs(X) * .5 + Math.abs(Y) * .866); if (E > W / 2 - .75) return n ? '#F2D3A6' : '#FFF3D3';
      const k = (c * 2 + r * 3 + (hash2(c, r) % 2)) % 6, hau = Y < -5; const T = (i, j) => Math.abs(X - i) < (Y - j + 5) * .5 && Y > j - 5 && Y < j;
      if (k === 0) return T(-3.5, 2) || T(3, 1) || T(0, 6) ? (X < -3 || X > -.5 && X < 1 ? '#A6EBA0' : '#3FA56A') : n ? '#2F7F62' : '#84D08A'; // forêt
      if (k === 1) return Math.floor(X + 20) % 3 === 0 && Y > -4 ? '#D98F2F' : Math.floor(X + 20) % 3 === 1 && Math.floor(Y + 20) % 3 === 0 ? '#FFF6C4' : n ? '#E0A840' : '#FFD35F'; // blé
      if (k === 2) { const h = Math.min(Math.abs(X + 2.5) * 1.3 - 5, Math.abs(X - 3) * 1.2 - 2); return Y > h && Y < 5 ? (Y < h + 2.6 ? '#FFFFFF' : X > 3 || X > -2.5 && X < 0 ? '#7A6FB5' : '#A79CD9') : n ? '#5F57A0' : '#CFC4F0'; } // montagnes
      if (k === 3) { const q = Math.hypot(X * .8, Y - .5); return Math.hypot(X - 4, Y) < 1.6 || Y > 3 && Y < 5.5 && (Math.abs(X + 2) < .8 || Math.abs(X - 2) < .8) ? '#4B3A85' : q < 3.6 ? '#FFFFFF' : hash2(Math.floor(x), Math.floor(y)) % 9 === 0 ? '#E8FFC9' : n ? '#4FA56A' : '#B0E88F'; } // pré et mouton
      if (k === 4) return Math.abs(Y - Math.sin(X * .9) - 3) < .7 || Math.abs(Y - Math.sin(X * .9 + 2) + 3) < .7 ? '#FFFFFF' : n ? '#2F7FC0' : '#6FCBEB'; // mer
      return Math.abs(X) < 3.6 && Y > -1 && Y < 5 ? (Math.abs(X) < 1.1 && Y > 1.4 ? '#5B2F4F' : '#FFF3E0') : Y <= -1 && Y > -5.5 && Math.abs(X) < (Y + 6) * 1.1 ? '#F2456F' : n ? '#B5604F' : '#FFB08A'; // village
    }),
  }),
  chapiteau: n => ({ // sous un chapiteau de cirque : des rayures qui partent du mât, un feston doré et des ampoules
    wall: pxTile(20, 20, (x, y) => { const e = (X, Y) => { const i = Math.abs(x - X), j = Math.abs(y - Y); return i + j < 3 || !i && j < 5 || !j && i < 5; }; return e(5, 5) ? (n ? '#A8508F' : '#FFD0E3') : e(15, 15) ? (n ? '#C98F5F' : '#FFE9B8') : n ? '#2B1650' : '#FFFDFB'; }),
    floor: pxTile(32, 20, (x, y) => { const h = hash2(x, y); return Math.abs(y - 9.5 - Math.sin(x / 32 * 6.283) * 2.5) < .7 ? (n ? '#8F5A6F' : '#EBC48A') : h % 11 === 0 ? (n ? '#A87A7A' : '#FFF0C9') : h % 6 === 0 ? (n ? '#7A4A62' : '#EFCB93') : n ? '#845369' : '#F7DBA8'; }), plinthe: n ? '#FF6F9F' : '#F2557F', glow: n && 'rgba(255, 196, 107, .6)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = u + .5, a = Math.abs(x), l = a - 20 - y * .66, t = y + a * .55, m = (t % 9 + 9) % 9 - 4.5, f = Math.sqrt(Math.max(0, 20 - m * m)) * .8; if (l < 2.6 - f + 1.4) return '';
      if (l < 5) { const D = Math.hypot(m, l - 2.6); return D < 1.3 ? (n ? '#FFF3B8' : '#FFFFFF') : l > 4.2 ? '#D98F2F' : '#FFC93C'; } if (l < 6) return n ? '#7A1B4F' : '#B52A5A';
      const A = Math.atan2(a, y + 34) * 14.5, k = Math.floor(A), v = A - k; if (l > 8 && l < 15) { const p = Math.floor(t / 7), q = Math.abs(t - p * 7 - 3.5); if (l > 14) return n ? '#C9A6E8' : '#8F5FC4'; if (q < (l - 8) * .55) return ['#4FCBF0', '#FFC93C', '#7FD98A', '#B98CFF'][(p + 40) % 4]; } // une guirlande de fanions
      return k % 2 ? (v < .16 ? (n ? '#A81F56' : '#D93A65') : n ? '#C9306B' : '#F2607F') : v < .16 ? (n ? '#B59AC9' : '#F2D3D3') : n ? '#E3CDE8' : '#FFF6EE';
    }),
  }),
  derriereCascade: n => ({ // dans une grotte cachée derrière une cascade : l'eau tombe autour d'une arche de roche moussue
    wall: pxTile(18, 20, (x, y) => { const g = (X, Y) => { const i = Math.abs(x - X), j = y - Y; return j >= 0 && j < 6 && i <= Math.min(j, 6 - j, 2); }; return g(4, 3) || g(13, 13) ? (n ? '#3F7FC0' : '#C4EAF7') : n ? '#16235C' : '#F9FEFF'; }),
    floor: pxTile(30, 20, (x, y) => { const r = y < 10 ? 0 : 1, X = (x + r * 7) % 15, d = Math.hypot((X - 7) / 6.6, (y % 10 - 4.5) / 4); return d > 1.05 ? (n ? '#1F4F6B' : '#7FCBB0') : d > .85 ? (n ? '#4B4A8A' : '#A79CCB') : X + y % 10 < 8 ? (n ? '#8279B8' : '#E3DCF5') : n ? '#6B62A3' : '#CDC3E8'; }), plinthe: n ? '#4FC4A0' : '#7FCB8A', glow: n && 'rgba(79, 227, 255, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = u + .5, a = Math.abs(x), o = ogive(a, y), h = hash2(Math.floor(a / 2), Math.floor(y / 2)), w = o + Math.sin(y * .45 + (u < 0 ? 2 : 0)) * .9 + Math.sin(y * 1.1) * .4; if (w < 0) return '';
      if (w < 10) { const p = Math.floor((y + Math.sin(a) * 1.5) / 8), q = (y + Math.sin(a) * 1.5) / 8 - p, z = hash2(p, 3) % 3; if (w < 2.4) return z ? (h % 3 ? (n ? '#3FA88A' : '#8FDB7C') : n ? '#7FE3B0' : '#D3F7A6') : n ? '#8F86C9' : '#E3DCF5'; if (q < .14 || w > 9) return n ? '#2D2768' : '#8272B5'; if (h % 23 === 0) return '#FF9FD0'; return q < .36 ? (n ? '#7A72B8' : '#D3C9ED') : h % 5 === 0 ? (n ? '#4B4490' : '#A395CF') : n ? '#5B53A0' : '#B9ACDD'; }
      const e = 63 + Math.sin(a * .5) * 2.4 + Math.sin(a * 1.3) * 1.2; if (y > e) return y < e + 2 || hash2(Math.floor(a), Math.floor(y)) % 4 === 0 ? '#FFFFFF' : n ? '#8FC4F5' : '#D3F5FC'; // l'écume
      const c = Math.floor(a), s = hash2(c, 5) % 7, b = (y + hash2(c, 9) % 30) % 24; if (s === 0) return b < 17 ? '#FFFFFF' : n ? '#8FD6FF' : '#D9F7FF'; if (s === 1) return b < 11 ? (n ? '#8FD6FF' : '#E3FAFF') : n ? '#3F8FD9' : '#8FE0F7'; return s < 4 ? (n ? '#2F6FC0' : '#7FD3F2') : b < 6 ? (n ? '#5FB0EB' : '#B5EEFA') : n ? '#3A80CF' : '#9BE3F7';
    }),
  }),
  hublotLinge: n => ({ // dans le tambour d'une machine à laver : de l'eau savonneuse, des chaussettes et les boutons de la machine
    wall: pxTile(12, 12, (x, y) => { const d = (X, Y) => Math.hypot(x - X, y - Y); return d(3, 3) < 1.6 || d(9, 9) < 1.6 ? (n ? '#5B63B8' : '#CFDDF5') : n ? '#1F2160' : '#FBFDFF'; }),
    floor: pxTile(24, 24, (x, y) => { const X = x % 12, Y = y % 12; return !X || !Y ? (n ? '#2A2A72' : '#A9C4E8') : (x > 11) === (y > 11) ? (X + Y < 6 ? '#FFFFFF' : n ? '#C4CBF5' : '#F4F9FF') : X + Y < 6 ? (n ? '#8FE3FF' : '#D3F7FF') : n ? '#3F7FC4' : '#8FD8F0'; }), plinthe: n ? '#FF8FC4' : '#FF9FCB', glow: n && 'rgba(79, 227, 255, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = u + .5, a = Math.abs(x), Y = (y - 41) * 1.1, d = Math.hypot(x, Y), A = Math.atan2(Y, x); if (d < 43) return ''; const G = n ? ['#FFFFFF', '#B5BEE8', '#6B75B8'] : ['#FFFFFF', '#C4D0EB', '#8F9FCF'];
      if (d < 44) return G[2]; if (d < 45.4) return G[0];
      if (d < 59) { for (const [X, V, c, C] of [[-51, 24, '#FF6F9F', '#FFFFFF'], [52, 14, '#7FD98A', '#FFF3B0'], [51, 62, '#FFC93C', '#FF7F5F'], [-50, 57, '#B98CFF', '#FFFFFF']]) { const i = Math.floor(x - X) + 4, j = Math.floor(y - V) + 5; if (i >= 0 && j >= 0 && j < 10 && (j < 6 ? i > 3 && i < 8 : i < 8 && !(j === 9 && i === 0))) return j < 2 ? C : j === 3 ? C : j > 6 && i < 3 ? C : c; } // les chaussettes
        const q = (A / Math.PI * 24 + 48) % 1 - .5, k = Math.floor(A / Math.PI * 24 + 48), r = 47 + hash2(k, 3) % 10, D = Math.hypot(q * d * .13, d - r); if (hash2(k, 7) % 2 && D < 2.2) return D > 1.4 ? (n ? '#C4F0FF' : '#FFFFFF') : q + (d - r) * .1 < -.1 ? '#FFFFFF' : n ? '#7FC4F5' : '#D9F9FF'; const v = Math.sin(d * .9 + A * 7); return v > .75 ? (n ? '#5FB0EB' : '#B5F0FA') : n ? '#2F6FC0' : '#7FD6F0'; }
      if (d < 60) return G[2]; if (d < 65) return Math.sin(A * 3 + 1) > .7 || d < 61.4 ? G[0] : d > 63.8 ? G[2] : G[1]; if (d < 66) return n ? '#4B549A' : '#7F8FC4';
      const P = n ? '#D3D0F5' : '#FFFFFF'; if (y < 13 && x > 0) { const D = Math.hypot(a - 61, y - 6); if (D < 4.6) return D > 3.6 ? '#D9659A' : Math.abs(a - 61) < .7 && y < 6 ? '#FFFFFF' : '#FF8FC4'; } if (y < 12 && x < 0 && a > 54) { if (y > 2 && y < 9) return y === 3 || y === 8 ? G[2] : (Math.floor(a) + 1) % 4 === 0 || y === 5 && Math.floor(a) % 2 ? '#1B4F6B' : '#7FF0C4'; }
      if (y > 64 && a > 62) return y === 65 ? G[2] : (Math.floor(a) % 4 < 2 ? ['#4FCBF0', '#FFC93C'][x > 0 ? 0 : 1] : P); return (x + y) % 37 < 1.2 ? G[1] : P;
    }),
  }),
  pommeGeante: n => ({ // au cœur d'une pomme : la peau rouge, la chair, un petit ver et le feuillage du pommier autour
    wall: pxTile(20, 20, (x, y) => { const p = (X, Y) => { const i = x - X, j = y - Y; if (j === -4 && i === 1 || j === -5 && i > 0 && i < 4) return 2; return Math.hypot(Math.abs(i) - 1.2, j * .8) < 2.7 && !(j < -2 && !i); }, k = p(5, 7) || p(15, 17); return k === 2 ? (n ? '#4F9F85' : '#B5E89A') : k ? (n ? '#A83F6F' : '#FFCBD3') : n ? '#2B1850' : '#FFFDF8'; }),
    floor: boards(8, n ? '#8A5068' : '#EBB27F', n ? '#5B2F58' : '#C27F52'), plinthe: n ? '#6FD98A' : '#84CB6A', glow: n && 'rgba(255, 111, 143, .45)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = u + .5, a = Math.abs(x), e = (((a / 47) ** 3 + (Math.abs(y - 40) / 47) ** 3) ** (1 / 3) - 1) * 47; if (e < 0) return ''; const i = Math.floor(a), j = Math.floor(y);
      if (e < 9) { const g = Math.hypot((a - 51) * 1, (y - 44) * .55) < 2 ; if (x < 0 && g) return a < 50.4 ? '#C98F6B' : '#7A3F3A'; if (x < 0 && Math.hypot((a - 50.6), (y - 32) * .55) < 2) return a < 50 ? '#C98F6B' : '#7A3F3A'; // les pépins
        if (x > 0) { const X = a - 51, V = y - 38; if (Math.hypot(X, V) < 4.2) { if (Math.hypot(X + .5, V - .8) < 3) { if (V > -1.5 && V < 0 && (Math.abs(X + 1.6) < .6 || Math.abs(X - .8) < .6)) return '#2D1A62'; return V > 1.4 && V < 2.4 && Math.abs(X + .4) < 1.2 ? '#FF7F9F' : V < -1.4 ? '#D9FFB0' : '#A6E37F'; } return '#8A5038'; } } // le ver
        return e < 1.2 ? '#FFFFFF' : e > 7.6 ? (n ? '#F2C98F' : '#FFE3A6') : hash2(i, j) % 17 === 0 ? (n ? '#E8C9A0' : '#F9E6B8') : n ? '#F7E3C4' : '#FFF6DC'; }
      if (e < 16.5) { const r = e - 9; if (r < 1) return n ? '#A81F56' : '#C92F55'; if (r > 6.2) return n ? '#8F1B55' : '#B5264F'; if (y < 24 && y > 8 && r > 2.4 && r < 4) return '#FFFFFF'; return hash2(i, j) % 13 === 0 ? '#FFC46B' : r < 2.2 ? (n ? '#FF7F9F' : '#FF8F95') : n ? '#D92F62' : '#F24A62'; }
      const f = (X, V, s) => { const p = (a - X) * .8 + (y - V) * .6 * s, q = -(a - X) * .6 * s + (y - V) * .8, w = 3.4 - p * p * .075; return Math.abs(q) < w ? (Math.abs(q) < .6 ? 1 : q < 0 ? 2 : 3) : 0; }; const L = f(66, 6, 1) || f(57, 2, -1) || f(72, 17, -1) || f(66, 66, -1) || f(73, 56, 1) || f(58, 71, 1); if (L) return L === 1 ? (n ? '#A6F2C0' : '#E8FFC9') : L === 2 ? (n ? '#4FB58A' : '#A6E37F') : n ? '#2F8F78' : '#7FCB6A';
      return hash2(i >> 1, j >> 1) % 4 === 0 ? (n ? '#237062' : '#6FBF6A') : n ? '#1B5558' : '#5BAF62';
    }),
  }),
  partPizza: n => ({ // au milieu d'une pizza : le fromage qui coule, des tomates, des olives, du basilic et la croûte
    wall: pxTile(20, 20, (x, y) => { const p = (X, Y) => { const i = Math.abs(x - X), j = y - Y; return j >= 0 && j < 7 && i <= (6 - j) * .55 ? (j < 1.5 ? 2 : (x + y * 2) % 5 === 0 ? 3 : 1) : 0; }, k = p(5, 2) || p(15, 12); return k ? (n ? ['', '#A87A5F', '#8A5068', '#C93A62'] : ['', '#FFE9B5', '#F2C48F', '#FF9FA6'])[k] : n ? '#2F1850' : '#FFFDF7'; }),
    floor: pxTile(24, 24, (x, y) => { const a = (x % 12) < 6, b = (y % 12) < 6; return a && b ? (n ? '#C9305F' : '#F2607A') : a || b ? ((x + y) % 2 ? (n ? '#8F2F5F' : '#FF9FAE') : n ? '#A8386A' : '#FFB5C0') : n ? '#E3CDE0' : '#FFFFFF'; }), plinthe: n ? '#FF934F' : '#E8A55C', glow: n && 'rgba(255, 147, 79, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = u + .5, a = Math.abs(x), t = y + a * .55, l = a - 20 - y * .66, c = l + Math.sin(t * .5 + (u < 0 ? 1 : 0)) * 1.5 + Math.sin(t * 1.1) * .7; if (c < 0) return ''; if (c < 1.3) return n ? '#FFF0B0' : '#FFF9D6';
      if (l > 34 - Math.sin(t * .3) * 1.2) { const e = l - 34; return e < 1.6 ? (n ? '#8A3F4A' : '#C2743F') : e < 5 ? (n ? '#E3A56B' : '#F9CF8F') : hash2(Math.floor(a / 2), Math.floor(y / 2)) % 7 === 0 ? (n ? '#8A4F4F' : '#C98048') : n ? '#C2835C' : '#EBAE66'; }
      for (const [X, Y, r, k] of [[40, 9, 6, 0], [58, 27, 6, 0], [68, 53, 5.4, 0], [47, 23, 2.8, 1], [66, 42, 2.8, 1], [31, 4, 2.6, 1], [56, 11, 3, 2], [57, 41, 3, 2], [74, 63, 2.6, 1]]) { const i = a - X, j = y - Y, d = Math.hypot(i, j); if (k === 0 && d < r) return d > r - 1.2 ? (n ? '#8F1B45' : '#C2304F') : i + j < -4 ? '#FF9F9F' : Math.hypot(i - 1.5, j - 1) < 1 || Math.hypot(i + 2, j - 2) < 1 ? '#FFC4A6' : n ? '#D93F5F' : '#F2566A'; if (k === 1 && d < r) return d < 1.1 ? '#FFE08A' : n ? '#2D1A62' : '#5B4A85'; if (k === 2) { const q = Math.abs(i * .7 + j * .7), p = Math.abs(i * .7 - j * .7); if (p < 4.6 && q < 2.4 - p * p * .1) return q < .6 ? '#D3F7A6' : n ? '#3FA56A' : '#5FC26B'; } }
      const s = Math.sin(a * .33 + y * .2) + Math.sin(y * .41 - a * .17); return s > 1.35 ? (n ? '#FFE9A0' : '#FFF6C4') : s < -1.45 ? (n ? '#E3784F' : '#FF9A5F') : hash2(Math.floor(a), Math.floor(y)) % 41 === 0 ? '#5FC26B' : n ? '#F2B84F' : '#FFD66B';
    }),
  }),
  puzzle: n => ({ // un grand puzzle presque fini : des pièces de toutes les couleurs s'emboîtent autour du mur
    wall: pxTile(24, 24, (x, y) => { const p = (X, Y) => { const i = x - X, j = y - Y; return i >= 0 && i < 7 && j >= 0 && j < 7 && Math.hypot(i - 3, j - 7) > 1.6 || Math.hypot(i - 3, j + 1) < 1.6 || Math.hypot(i - 7.4, j - 3) < 1.7; }; return p(2, 4) ? (n ? '#4B3A9A' : '#E0EEFC') : p(14, 15) ? (n ? '#6B3585' : '#FBE0F0') : n ? '#22174F' : '#FDFDFF'; }),
    floor: boards(8, n ? '#7A5278' : '#E0B08A', n ? '#4B2F5B' : '#B5805F'), plinthe: n ? '#4FCBF0' : '#6FC4EB', glow: n && 'rgba(127, 217, 255, .45)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = u + .5, a = Math.abs(x), S = 17, P = x + 153, Q = y + 36; let i = Math.floor(P / S), j = Math.floor(Q / S); const fx = P - i * S, fy = Q - j * S, m = S / 2, sg = (I, J, d) => hash2(I * 2 + d, J * 3 + 7) % 2 ? 1 : -1;
      // un ergot par bord, d'un côté ou de l'autre : la pièce du dessus déborde chez sa voisine
      const bord = [[S, m, i + 1, j, sg(i, j, 0), 1, 0], [0, m, i - 1, j, -sg(i - 1, j, 0), -1, 0], [m, S, i, j + 1, sg(i, j, 1), 0, 1], [m, 0, i, j - 1, -sg(i, j - 1, 1), 0, -1]]; let I = i, J = j, D = 9, vi = i, vj = j; const loin = (I, J) => -hexa(Math.abs((I + .5) * S - 153), (J + .5) * S - 36) < -9; for (const [X, Y, ni, nj, s, dx, dy] of bord) { const b = dx ? Math.abs(fx - X) : Math.abs(fy - Y), l = dx ? Math.abs(fy - Y) : Math.abs(fx - X), d = Math.hypot(fx - X + dx * 2, fy - Y + dy * 2); if (s < 0 && d < 3.2) { I = ni; J = nj; D = 2.5; break; } if (s < 0 && d < 4.3) { D = .5; vi = ni; vj = nj; } if (l > 2.4 || s < 0) D = Math.min(D, b); }
      if (loin(I, J)) return D < .95 && !loin(vi, vj) ? (n ? '#8F7FD0' : '#6B5BA8') : ''; if (D < .95) return n ? '#1B1048' : '#6B5BA8';
      const C = [['#FF6F8F', '#FFB5C0'], ['#4FB5F0', '#B5E3FF'], ['#FFC93C', '#FFEFA6'], ['#5FCB7C', '#B5F0BA'], ['#B98CFF', '#E3CDFF'], ['#FF934F', '#FFD0A6'], ['#4FCFC0', '#B5F5E8']][hash2(I, J + 3) % 7]; const v = P - I * S + Q - J * S; return D < 2 && v < S ? C[1] : hash2(I, J) % 3 === 0 && Math.hypot(P - (I + .5) * S, Q - (J + .5) * S) < 2.6 ? C[1] : C[0];
    }),
  }),
  dentelle: n => ({ // un grand napperon de dentelle : des fleurs ajourées, des arceaux et un ruban de satin
    wall: pxTile(20, 20, (x, y) => { const f = (X, Y) => { const i = x - X, j = y - Y, d = Math.hypot(i, j); return d < 1.2 ? 2 : d < 4.2 && Math.cos(Math.atan2(j, i) * 5 + 1.57) > -.1 ? 1 : 0; }, k = f(5, 5) || f(15, 15); return k === 2 ? '#FFC46B' : k ? (n ? '#7A4F9F' : '#FBDDEC') : n ? '#281650' : '#FFFCFD'; }),
    floor: pxTile(24, 24, (x, y) => { const X = Math.abs(x - 11.5), Y = Math.abs(y - 11.5), d = Math.hypot(X, Y); return d < 2 ? '#FFC46B' : d < 6 && Math.cos(Math.atan2(y - 11.5, x - 11.5) * 6) > 0 ? '#FFFFFF' : Math.abs(X + Y - 12) < 1 ? (n ? '#E3CDF7' : '#FFFFFF') : X + Y < 12 ? (n ? '#8F4F95' : '#FFC9DF') : n ? '#6B3F8A' : '#EBC4EF'; }), plinthe: n ? '#FF9FCB' : '#FFB0D3', glow: n && 'rgba(255, 159, 203, .5)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = u + .5, a = Math.abs(x), e = losange(a, y), s = a - Math.abs(y - 41) * .82, W = n ? '#F4EBFF' : '#FFFFFF', F = n ? '#A83F85' : '#FF9FC9', G = n ? '#8A3076' : '#F78ABB'; const k = (e - 1) * 43, m = ((s % 8) + 8) % 8 - 4, b = -Math.sqrt(Math.max(0, 16 - m * m)) * .7; if (k < b + 3) return '';
      if (k < b + 4.4) return W; if (k < 4) return Math.abs(m) < .7 && k > 1 ? W : F; if (k < 5.4) return W; // les arceaux du bord
      if (k < 9.4) { const v = (s % 6 + 6) % 6; return k < 6.2 || k > 8.6 ? (n ? '#C9A6F0' : '#C4A6F0') : v < 1.4 ? '#FFFFFF' : n ? '#7A5BC9' : '#A67FE0'; } if (k < 10.6) return W; // le ruban
      const I = Math.abs((s + 160) % 13 - 6.5), J = Math.abs((k - 10.6) % 13 - 6.5), d = Math.hypot(I, J); if (d < 1.3) return '#FFD98A'; if (Math.hypot(I - 2.5, J - 2.5) < 1.9) return W; if (I > 5.6 || J > 5.6) return I > 5 && J > 5 ? '#FFD98A' : W; return d < 4.6 ? G : F;
    }),
  }),
  couronneNoel: n => ({ // au milieu d'une couronne de sapin : des boules, des pommes de pin, un ruban et des lumières
    wall: pxTile(20, 24, (x, y) => { const f = (X, Y, r) => { const i = Math.abs(x - X), j = Math.abs(y - Y); return Math.max(i, j) <= r && (i === j || !i || !j) || i + j === 3 && (i === 1 || j === 1) && r > 3; }; return f(5, 5, 4) || f(15, 17, 4) ? (n ? '#8FB5F0' : '#C4E3F7') : f(15, 5, 1) || f(5, 17, 1) ? (n ? '#FFD98A' : '#FFE3A6') : n ? '#1B1A55' : '#FBFEFF'; }),
    floor: boards(8, n ? '#8A4A5E' : '#D9906B', n ? '#552A4F' : '#A85F4A'), plinthe: n ? '#FF5F7F' : '#E8455F', glow: n && 'rgba(255, 196, 107, .6)',
    extra: sel => pignonCSS(sel, 73, (u, y) => {
      const x = u + .5, a = Math.abs(x), Y = (y - 41) * 1.1, A = Math.atan2(Y, x), D = Math.hypot(x, Y), d = D + (hash2(Math.floor(A * 26 + 200), 3) % 5 - 2) * .9; if (D < 43) return '';
      for (const [X, V, r, C] of [[57, 12, 5, 0], [60, 60, 5, 1], [49, 26, 3.6, 2], [64, 38, 4.4, 2], [51, 56, 3.4, 0], [40, 7, 3.6, 1]]) { const i = x < 0 ? a - X : a - X, j = y - V - (u < 0 ? 3 : 0), q = Math.hypot(i, j), P = [['#FF4F6F', '#C41F4F'], ['#FFC93C', '#D98F2F'], ['#8F7FF0', '#5F4FC4']][(C + (u < 0 ? 1 : 0)) % 3]; if (Math.abs(i) < 1.2 && j < -r + .6 && j > -r - 1.6) return '#FFE9A8'; if (q < r) return Math.hypot(i + r * .35, j + r * .35) < r * .3 ? '#FFFFFF' : i + j > r * .7 ? P[1] : P[0]; }
      const z = 56 + Math.sin(A * 7) * 6; if (D > 46 && D < 68 && Math.abs(D - z) < 1.5) return Math.sin(A * 7 + 1) > .3 ? (n ? '#FF7F95' : '#FF6F85') : n ? '#C92F55' : '#E03F5C'; // le ruban qui serpente
      if (d > 71) return hash2(Math.floor(a / 2), Math.floor(y / 2) + 5) % 29 === 0 ? (n ? '#FFFFFF' : '#C4E3F7') : ''; const L = hash2(Math.floor(A * 9 + 60), Math.floor(D / 7)); if (L % 6 === 0 && Math.abs((A * 9 + 60) % 1 - .5) < .14 && Math.abs(D / 7 % 1 - .5) < .16) return n ? '#FFF3B0' : '#FFE27A';
      const N = D * .055 * (hash2(Math.floor(D / 9), 2) % 2 ? 1 : -1), K = Math.floor((A + N) * 24 + 400), z2 = hash2(K, Math.floor((D + hash2(K, 1) % 7) / 6)) % 8, w = z2 > 6 ? 2 : z2 > 4 ? .5 : z2 > 1 ? 0 : -2; return w > 1 ? (n ? '#7FE0A6' : '#9FE39A') : w > 0 ? (n ? '#3F9F78' : '#5FBF74') : w > -1.1 ? (n ? '#2A7A68' : '#43A263') : n ? '#1B5555' : '#2F8455';
    }),
  }),
};
// Les autres chambres et les saisons : tuiles de jour seulement, la nuit garde le voile violet (style.css).
// Les saisons gardent leur sélecteur .scene[data-saison=…], plus précis que les chambres, donc leur mur l'emporte.
const halloween = n => ({ // chauves-souris et petites étoiles ambrées
  wall: pxTile(24, 24, (x, y) => {
    for (const [a, b, c] of n ? [[2, 4, '#110927'], [14, 16, '#150B31']] : [[2, 4, '#8E5BB5'], [14, 16, '#74449B']]) { const ch = SPR.chauveSouris[y - b]?.[x - a]; if (ch && ch !== '.') return c; }
    return x === 18 && y === 5 || x === 6 && y === 19 ? (n ? '#FFD99A' : '#FFC46B') : n ? '#35206F' : '#E7CFF5'; }),
  floor: boards(6, n ? '#201246' : '#74449B', n ? '#110927' : '#4B1A72'), night: !n && halloween(true),
});
const nouvelAn = n => ({ // petites étoiles ambrées et magenta ; la nuit, un ciel de réveillon
  wall: pxTile(20, 20, (x, y) => {
    for (const [a, b, c] of [[5, 5, '#FFC46B'], [15, 14, '#FF4FD8']]) { const dx = Math.abs(x - a), dy = Math.abs(y - b); if (!dx && !dy) return '#FFF7FE'; if (!dx && dy <= 1 || !dy && dx <= 1) return c; }
    return n ? '#241050' : '#E7CFF5'; }),
  floor: boards(6, n ? '#201246' : '#C9A6E4', n ? '#150B31' : '#8E5BB5'), night: !n && nouvelAn(true),
});
const carnaval = n => ({ // losanges d'arlequin
  wall: pxTile(16, 16, (x, y) => { const d = (Math.abs(x - 7.5) + Math.abs(y - 7.5)) / 8; return d < .95 ? (n ? '#4B1A72' : '#F4B5E8') : d < 1.1 ? (n ? '#7A2380' : '#FFC46B') : (n ? '#241050' : '#D9F7FF'); }),
  floor: boards(6, n ? '#201246' : '#C9A6E4', n ? '#150B31' : '#8E5BB5'), night: !n && carnaval(true),
});
const musique = n => ({ // notes néon, piste de danse
  wall: pxTile(20, 20, (x, y) => {
    for (const [a, b, c] of n ? [[3, 3, '#7A2380'], [13, 12, '#4B1A72']] : [[3, 3, '#F4B5E8'], [13, 12, '#BFF6FF']]) { const ch = SPR.noteMus[y - b]?.[x - a]; if (ch && ch !== '.') return c; }
    return n ? '#241050' : '#E7CFF5'; }),
  floor: pxTile(8, 8, (x, y) => ((x >> 2) + (y >> 2)) % 2 ? (n ? '#4B1A72' : '#F4B5E8') : (n ? '#201246' : '#D9F7FF')), night: !n && musique(true),
});
const FLAT_PX = {
  '[data-chambre=fleurie]': {
    wall: pxTile(14, 14, (x, y) => x >= 2 && x < 4 && y >= 2 && y < 4 ? '#FF8FE6' : x >= 9 && x < 11 && y >= 9 && y < 11 ? '#8FF0FF' : '#FBE9FF'),
    floor: boards(6, '#E7CFF5', '#D9BDEE') },
  '[data-chambre=serre]': {
    wall: pxTile(16, 4, x => x >= 14 ? '#8FF0FF' : '#D9F7FF'),
    floor: pxTile(8, 8, (x, y) => (x + y >> 2) % 2 ? '#E7CFF5' : '#FBE9FF') },
  '[data-chambre=zen]': {
    wall: pxTile(14, 14, (x, y) => x === 13 || y === 13 ? '#F4B5E8' : '#FBE9FF'),
    floor: pxTile(24, 12, (x, y) => x === 23 || y === 11 ? '#8FF0FF' : '#BFF6FF') },
  '.scene[data-saison=chandeleur]': { // carreaux de cuisine
    wall: pxTile(10, 10, (x, y) => x === 9 || y === 9 ? '#FFD99A' : x === 1 && y === 1 ? '#FFF7FE' : '#FBE9FF'),
    floor: boards(6, '#FFC46B', '#E8943A') },
  '.scene[data-saison=avril]': { // petits poissons de papier
    wall: pxTile(24, 24, (x, y) => { const ch = SPR.poissonPapier[y - 9]?.[x - 7]; return ch && ch !== '.' ? (ch === 'k' ? '#F4B5E8' : '#FBE9FF') : '#D9F7FF'; }),
    floor: boards(6, '#E7CFF5', '#D9BDEE') },
  '.scene[data-saison=printemps]': {
    wall: pxTile(16, 16, (x, y) => { // petites fleurs : cœur ambre, pétales roses
      for (const [a, b, c] of [[4, 4, '#FF8FE6'], [12, 12, '#FFB8EE']]) { const d = Math.abs(x - a) + Math.abs(y - b); if (!d) return '#FFD99A'; if (d === 1) return c; }
      return '#FBE9FF'; }),
    floor: boards(6, '#B8F5E0', '#4FE3B0') },
  '.scene[data-saison=ete]': {
    wall: pxTile(20, 4, x => x < 10 ? '#D9F7FF' : '#FFF7FE'),
    floor: pxTile(8, 6, (x, y) => x === 1 && y === 1 || x === 5 && y === 4 ? '#FFC46B' : '#FFE3D3') },
  '.scene[data-saison=automne]': {
    wall: pxTile(16, 16, (x, y) => x === 15 ? '#FFC46B' : y === 15 ? '#F4B5E8' : '#FFE3D3'),
    floor: boards(6, '#8E5BB5', '#74449B') },
  '.scene[data-saison=halloween]': halloween(false), // la seule saison avec des couleurs de nuit (night) : sous le voile violet, les chauves-souris disparaissaient
  '.scene[data-saison=hiver]': {
    wall: pxTile(16, 16, (x, y) => x === 3 && y === 3 || x === 11 && y === 11 ? '#FFF7FE' : x === 12 && y === 4 ? '#BFF6FF' : '#D9F7FF'),
    floor: boards(6, '#C9A6E4', '#8E5BB5') },
  '.scene[data-saison=examens]': { // papier quadrillé
    wall: pxTile(12, 12, (x, y) => x === 11 || y === 11 ? '#D9F7FF' : '#FFF7FE'),
    floor: boards(6, '#E7CFF5', '#C9A6E4') },
  '.scene[data-saison=nouvelAn]': nouvelAn(false),
  '.scene[data-saison=carnaval]': carnaval(false),
  '.scene[data-saison=paques]': { // petits œufs pastel à rayure ambrée
    wall: pxTile(24, 24, (x, y) => {
      for (const [a, b, c] of [[6, 5, '#FF8FE6'], [18, 17, '#8FF0FF']]) { const dx = x - a, dy = y - b; if (dy >= 0 && dy < 4 && (dx === 0 || dx === 1 || dy > 0 && dy < 3 && (dx === -1 || dx === 2))) return dy === 2 ? '#FFD99A' : c; }
      return '#FBE9FF'; }),
    floor: boards(6, '#B8F5E0', '#4FE3B0') },
  '.scene[data-saison=musique]': musique(false),
  '.scene[data-saison=rentree]': { // cahier à grands carreaux
    wall: pxTile(8, 8, (x, y) => y === 7 ? '#F4B5E8' : y === 3 || x === 7 ? '#D9F7FF' : '#FFF7FE'),
    floor: boards(6, '#FFD99A', '#E8943A') },
  '.scene[data-saison=valentin]': {
    wall: pxTile(24, 24, (x, y) => { // petits cœurs rose et lilas, espacés, sur fond clair
      for (const [a, b, c] of [[6, 5, '#F4B5E8'], [18, 17, '#E7CFF5']]) { const dx = x - a, dy = y - b; if (dy === 0 && (dx === -1 || dx === 1) || dy === 1 && Math.abs(dx) <= 2 || dy === 2 && Math.abs(dx) <= 1 || dy === 3 && !dx) return c; }
      return '#FBE9FF'; }),
    floor: boards(6, '#F4B5E8', '#FF8FE6') },
};
// un dessin de SPR en image CSS (pour les ::before / ::after, qui ne peuvent pas contenir de SVG)
const pxImg = name => `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(pix(name, 1).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))}")`;
function roomCSS() { // une feuille de style générée : jour, puis nuit (body.night, plus précis)
  let css = `:root { --px-coeur: ${pxImg('coeurMini')}; --px-zed: ${pxImg('zed')}; --px-etoile: ${pxImg('etoile')}; }
` + Object.entries(FLAT_PX).map(([sel, r]) => `${sel} .wall { background: ${r.wall}; } ${sel} .floor { background: ${r.floor}; box-shadow: none; }\n`
    + (r.night ? `body.night ${sel} .wall { background: ${r.night.wall}; } body.night ${sel} .floor { background: ${r.night.floor}; }\n` : '')).join('');
  document.head.insertAdjacentHTML('beforeend', `<style id="pxRooms">${css}</style>`);
}
// Une chambre ou une vue en pixel art n'est dessinée (jour et nuit) qu'à sa première apparition : tout dessiner à l'ouverture prenait 0,4 s
const pxFait = new Set();
function pxRoom(id) {
  if (!ROOM_PX[id] || pxFait.has(id)) return; pxFait.add(id);
  pxStyle([false, true].map(n => {
    const r = ROOM_PX[id](n), sel = `${n ? 'body.night ' : ''}[data-chambre=${id}]`;
    return `${sel} .wall { background: ${r.wall}; } ${sel} .floor { background: linear-gradient(${r.plinthe} 0 0) 0 0 / 100% ${2 * PX_EM}em no-repeat, ${r.floor}; box-shadow: ${r.glow ? `0 -2px 12px ${r.glow}` : 'none'}; } ${r.extra ? r.extra(sel) : ''}`;
  }));
}
let pxFile = [];
function pxRooms(ids) { // la boutique : les premières tout de suite, les autres au fil des images (tout d'un coup bloquait la page 0,5 s)
  ids.slice(0, 9).forEach(pxRoom); const enCours = pxFile.length;
  pxFile = ids.slice(9).filter(id => ROOM_PX[id] && !pxFait.has(id));
  if (pxFile.length && !enCours) requestAnimationFrame(pxSuite);
}
function pxSuite() {
  const t = performance.now(); while (pxFile.length && performance.now() - t < 10) pxRoom(pxFile.shift());
  if (pxFile.length) requestAnimationFrame(pxSuite);
}
function pxView(id) {
  if (!VIEW_PX[id] || pxFait.has('v-' + id)) return; pxFait.add('v-' + id);
  pxStyle([false, true].map(n => `${n ? 'body.night ' : ''}.sky.v-${id} { background: ${pxURL(96, 48, VIEW_PX[id](n))} 0 0 / 100% 100%; image-rendering: pixelated; }`));
}
const pxStyle = css => document.head.insertAdjacentHTML('beforeend', `<style>${css.join('\n')}</style>`);
const rugCache = {};
const rugBg = c => `background: ${rugCache[c] ||= pxURL(60, 12, (x, y) => { // tapis rond en pixels : bord, liseré clair, centre
  const d = ((x + .5 - 30) / 30) ** 2 + ((y + .5 - 6) / 6) ** 2, e = ((x + .5 - 30) / 25) ** 2 + ((y + .5 - 6) / 4.2) ** 2, f = ((x + .5 - 30) / 22) ** 2 + ((y + .5 - 6) / 3.2) ** 2;
  if (d > 1) return '';
  if (c === 'arcEnCiel') return e > 1 ? '#2D1A62' : ['#8E5BB5', '#4FE3FF', '#4FE3B0', '#FFC46B', '#FF4FD8'][Math.min(4, (1 - Math.sqrt(e)) * 5 | 0)];
  if (c === 'damier') return e > 1 ? '#4FE3FF' : ((x >> 2) + (y >> 1)) % 2 ? '#241050' : '#FF4FD8';
  return e > 1 ? mixHex(c, LINE, .35) : f > 1 ? mixHex(c, '#FFFFFF', .5) : c;
})} center / 100% 100% no-repeat`;
