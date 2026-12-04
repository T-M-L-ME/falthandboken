'use strict';

// ==========================================
// DATABAS: ALLA 25 INVASIVA VÄXTER
// (Källa: Miljösamverkan Sverige, Fälthandbok 2023)
// ==========================================
const PLANTS = [
    {
        id: 'blomsterlupin',
        sv: 'Blomsterlupin',
        lat: 'Lupinus polyphyllus',
        phonetic: '[lu-pi-nus po-ly-fyl-lus]',
        image: 'vaxter/blomsterlupin.jpg',
        type: 'land',
        regionText: 'Hela Sverige',
        eu: false,
        euNote: '',
        healthWarning: '',
        healthLink: '',
        spreadWarning: 'Konkurrerar kraftigt ut inhemska ängsväxter längs vägar och banvallar.',
        colors: ['bla', 'rosa', 'vit'],
        traits: ['tall'],
        height: 'Upp till 1 m',
        bloom: 'Juni–juli',
        reportName: 'invasivaarter.nu / Artportalen',
        reportUrl: 'https://www.invasivaarter.nu/',
        features: [
            'Flerårig ört som växer i stora, täta bestånd.',
            'Blommorna sitter i en lång spira (vanligen blåvioletta, men även rosa eller vita).',
            'Handflikiga gröna blad.'
        ],
        habitat: 'Näringsfattiga, väldränerade ruderatmarker – mycket vanlig längs vägar och banvallar.',
        lookalikes: 'Förväxlas lätt med sandlupin (Lupinus nootkatensis) som också är en invasiv främmande art. Sandlupin är långhårig, max 7 dm hög, har oftast grenad stjälk och blåvita blommor.',
        lookalikeSpecies: [
            { label: 'Sandlupin', query: 'Sandlupin Lupinus nootkatensis', match: 'sandlupin' }
        ]
    },
    {
        id: 'gudatrad',
        sv: 'Gudaträd',
        lat: 'Ailanthus altissima',
        phonetic: '[aj-lan-tus al-tis-si-ma]',
        image: 'vaxter/gudatrad.jpg',
        type: 'land',
        regionText: 'Södra Sverige',
        eu: true,
        euNote: 'EU-listad – förbjudet att sprida, ha, sälja eller importera.',
        healthWarning: 'Varning för allergisk reaktion vid kontakt med växten.',
        healthLink: '',
        spreadWarning: 'Sprider sig aggressivt med kraftiga jordlöpare och stora mängder frön.',
        colors: ['gron'],
        traits: ['tall', 'woody'],
        height: 'Vanligen 6–10 m',
        bloom: 'Juni–juli',
        reportName: 'invasivaarter.nu / Artportalen',
        reportUrl: 'https://www.invasivaarter.nu/',
        features: [
            'Mycket snabbväxande träd som bildar täta bestånd.',
            'Stora parvisa blad (50–90 cm långa); varje flik är 12–15 cm med ett litet jack och 2 körtlar vid basen.',
            'Slät gråstrimmig bark (röd ton på yngre skott) med karaktäristiska "ögon" på yngre stammar.',
            'Mörkt gröna blad utan tandning eller behåring.'
        ],
        habitat: 'Friska, närings- och kalkrika miljöer samt lerjordar. Stadsmiljöer, parker, trädgårdar, kyrkogårdar, täkter, komposter och klapperstenstränder.',
        lookalikes: 'Kan förväxlas med ask, rönnsumak och akacia, men gudaträdets blad är betydligt större (50–90 cm) och har två körtlar vid basen av varje bladflik.',
        lookalikeSpecies: [
            { label: 'Ask', query: 'Ask Fraxinus excelsior', match: 'ask' },
            { label: 'Rönnsumak', query: 'Rönnsumak Rhus typhina', match: 'rönnsumak' },
            { label: 'Akacia', query: 'Falsk akacia Robinia pseudoacacia', match: 'akacia' }
        ]
    },
    {
        id: 'gul_skunkkalla',
        sv: 'Gul skunkkalla',
        lat: 'Lysichiton americanus',
        phonetic: '[ly-si-ki-ton a-me-ri-ka-nus]',
        image: 'vaxter/gul_skunkkalla.jpg',
        type: 'land',
        regionText: 'Södra & mellersta Sverige',
        eu: true,
        euNote: 'EU-listad – förbjudet att sprida, ha, sälja eller importera.',
        healthWarning: '',
        healthLink: '',
        spreadWarning: 'Stor spridningsförmåga via vatten. Dämmer upp vattendrag så vattnet blir grundare och stillastående.',
        colors: ['gul'],
        traits: ['tall', 'water'],
        height: 'Meterhöga blad',
        bloom: 'April–maj',
        reportName: 'invasivaarter.nu / Artportalen',
        reportUrl: 'https://www.invasivaarter.nu/',
        features: [
            'Flerårig, långlivad och storvuxen ört i täta bestånd.',
            'Meterhöga gröna blad och en stor grön blomkolv omsluten av ett lysande gult hölsterblad.',
            'Luktar illa.'
        ],
        habitat: 'Alla typer av blöta miljöer: myrar, kärr, vattendrag och diken.',
        lookalikes: 'Ingen annan vildlevande växt i Sverige liknar gul skunkkalla till utseendet.',
        lookalikeSpecies: []
    },
    {
        id: 'japansk_traddodare',
        sv: 'Japansk träddödare',
        lat: 'Celastrus orbiculatus',
        phonetic: '[se-las-trus or-bi-ku-la-tus]',
        image: 'vaxter/japansk_traddodare.jpg',
        type: 'land',
        regionText: 'Götaland (ett tiotal platser)',
        eu: true,
        euNote: 'EU-listad från och med 2027-08-02.',
        healthWarning: '',
        healthLink: '',
        spreadWarning: 'Sprids med rotskott, bildar snabbt täta snår och kan kväva inhemska träd.',
        colors: ['gron'],
        traits: ['tall', 'woody'],
        height: 'Lian upp till 20 m lång',
        bloom: 'Maj–juni',
        reportName: 'invasivaarter.nu / Artportalen',
        reportUrl: 'https://www.invasivaarter.nu/',
        features: [
            'Flerårig, lövfällande klätterväxt med långa slingriga lianer (4–10 cm i diameter).',
            'Ovala löv med utdragen spets och smått taggad kant (upp till 12 cm långa).',
            'Små gröna blommor under försommaren.'
        ],
        habitat: 'Skogsbryn, ödetomter och klippor nära stadsmiljöer.',
        lookalikes: 'Frukter har ännu inte konstaterats i Sverige, men vid fruktsättning liknar de gul-röda bärkapslar som sprids snabbt med fåglar.',
        lookalikeSpecies: []
    },
    {
        id: 'jattebalsamin',
        sv: 'Jättebalsamin',
        lat: 'Impatiens glandulifera',
        phonetic: '[im-pa-ti-ens glan-du-li-fe-ra]',
        image: 'vaxter/jattebalsamin.jpg',
        type: 'land',
        regionText: 'Större delen av Sverige',
        eu: true,
        euNote: 'EU-listad – förbjudet att sprida, ha, sälja eller importera.',
        healthWarning: '',
        healthLink: '',
        spreadWarning: 'Sprids explosivt med frön via vind och vatten. Ettårig – ökar risken för markerosion under vintern.',
        colors: ['rosa', 'vit'],
        traits: ['tall', 'water'],
        height: 'Över 2 m',
        bloom: 'Juli–oktober',
        reportName: 'invasivaarter.nu / Artportalen',
        reportUrl: 'https://www.invasivaarter.nu/',
        features: [
            'Ettårig, mycket storvuxen men bräcklig ört som täcker nästan all annan vegetation.',
            '3–4 cm stora rosa eller vita, orkidéliknande blommor.',
            'Sprids enbart med frön (frökapslarna sprätter iväg frön vid beröring).'
        ],
        habitat: 'Näringsrik, fuktig eller blöt mark: åstränder, dammar, sjöar, bäckar, diken, sumpskogar samt växtavfallsplatser.',
        lookalikes: 'Svår att förväxla när den blommar. Inhemskt springkorn (Impatiens noli-tangere) och invasiv blekbalsamin (Impatiens parviflora) är mycket mindre och har gula blommor.',
        lookalikeSpecies: [
            { label: 'Springkorn', query: 'Springkorn Impatiens noli-tangere', match: 'springkorn' },
            { label: 'Blekbalsamin', query: 'Blekbalsamin Impatiens parviflora', match: 'blekbalsamin' }
        ]
    },
    {
        id: 'jatteloka',
        sv: 'Jätteloka',
        lat: 'Heracleum mantegazzianum',
        phonetic: '[he-rak-le-um man-te-gat-si-a-num]',
        image: 'vaxter/jatteloka.jpg',
        type: 'land',
        regionText: 'Hela Sverige (mer sällsynt i norr)',
        eu: true,
        euNote: 'EU-listad – förbjudet att sprida, ha, sälja eller importera.',
        healthWarning: 'FARLIG VÄXTSAFT! Orsakar svåra brännskador på hud i solljus. Rör inte utan full skyddsutrustning!',
        healthLink: 'https://www.1177.se/',
        spreadWarning: 'En planta ger tusentals frön. Plantan dör efter frösättning men fröna ligger kvar i marken i åratal.',
        colors: ['vit'],
        traits: ['tall'],
        height: 'Upp till 3 m',
        bloom: 'Juli–september',
        reportName: 'invasivaarter.nu / Artportalen',
        reportUrl: 'https://www.invasivaarter.nu/',
        features: [
            'Flerårig, mycket storvuxen ört i kraftiga täta bestånd.',
            'Enorma vita blomflockar och grov, rödfläckig stjälk.',
            'Långsmala, vasst spetsiga bladflikar med dubbelsågade spetsiga tänder.'
        ],
        habitat: 'Öppen/halvöppen näringsrik mark, grävd eller störd jord, vägkanter, järnvägar, diken, fuktiga ängar, stränder och ibland som ogräs i rabatter.',
        lookalikes: 'Inhemska björnloka, kvanne och strätta är mycket mindre. Stor förväxlingsrisk med tromsöloka (Heracleum persicum, också EU-listad), som har enhetligt rödlila stjälk med vita utstående hår, upp till 5 stammar, anisdoft och finns främst i norra Sverige.',
        lookalikeSpecies: [
            { label: 'Tromsöloka', query: 'Tromsöloka Heracleum persicum', match: 'tromsöloka' },
            { label: 'Björnloka', query: 'Björnloka Heracleum sphondylium', match: 'björnloka' },
            { label: 'Kvanne', query: 'Kvanne Angelica archangelica', match: 'kvanne' },
            { label: 'Strätta', query: 'Strätta Angelica sylvestris', match: 'strätta' }
        ]
    },
    {
        id: 'kanadensiskt_gullris',
        sv: 'Kanadensiskt gullris',
        lat: 'Solidago canadensis',
        phonetic: '[so-li-da-go ka-na-den-sis]',
        image: 'vaxter/kanadensiskt_gullris.jpg',
        type: 'land',
        regionText: 'Större delen av Sverige',
        eu: false,
        euNote: '',
        spreadWarning: 'Bildar stora täta bestånd och sprids snabbt med både frön och jordstammar på hösten.',
        healthWarning: '',
        healthLink: '',
        colors: ['gul'],
        traits: ['tall'],
        height: '0,5–2 m',
        bloom: 'Augusti–september',
        reportName: 'invasivaarter.nu / Artportalen',
        reportUrl: 'https://www.invasivaarter.nu/',
        features: [
            'Högväxt flerårig ört med täta plymer av små gula blommor.',
            'Smalbladig med hårig stjälk.',
            'Bildar jordstammar på hösten som blir nya plantor nästa år.'
        ],
        habitat: 'Mycket anpassningsbar – allt från fuktiga strandskogar till torra stäppmarker. Vanlig på ruderatmarker, vägkanter och övergivna ängar.',
        lookalikes: 'Förväxlas med höstgullris (Solidago gigantea, upp till 2 m, färre men större blommor, rödskimrande kal stam) samt inhemskt gullris (Solidago virgaurea, betydligt mindre med bredare blad).',
        lookalikeSpecies: [
            { label: 'Höstgullris', query: 'Höstgullris Solidago gigantea', match: 'höstgullris' },
            { label: 'Inhemskt gullris', query: 'Gullris Solidago virgaurea', match: 'inhemskt gullris' }
        ]
    },
    {
        id: 'kaukasiskt_fetblad',
        sv: 'Kaukasiskt fetblad',
        lat: 'Phedimus spurius',
        phonetic: '[fe-di-mus spu-ri-us]',
        image: 'vaxter/kaukasiskt_fetblad.jpg',
        type: 'land',
        regionText: 'Hela Sverige',
        eu: false,
        euNote: '',
        healthWarning: 'Kontakt med växten kan orsaka slemhinne- och hudbesvär.',
        healthLink: '',
        spreadWarning: 'Bildar stora täta mattor som kväver inhemsk hällmarksflora. Sprids med frön och rotskott.',
        colors: ['rosa'],
        traits: ['low'],
        height: '7–15 cm',
        bloom: 'Maj–juni',
        reportName: 'invasivaarter.nu / Artportalen',
        reportUrl: 'https://www.invasivaarter.nu/',
        features: [
            'Flerårig, vintergrön fetbladsväxt vars stjälk kryper längs marken.',
            'Ovala, köttiga blad som smalnar av mot stjälken.',
            'Ljusrosa blommor (1–1,5 cm) med fem kronblad på upprätta stjälkar.',
            'Tål salta vindar och stark sol.'
        ],
        habitat: 'Strandklippor, stenar, öppen mark och kalkrika stenområden.',
        lookalikes: 'Kan förväxlas med sibiriskt fetblad (Phedimus hybridus) när den inte blommar. Sibiriskt fetblad har gula blommor i juli–augusti.',
        lookalikeSpecies: [
            { label: 'Sibiriskt fetblad', query: 'Sibiriskt fetblad Phedimus hybridus', match: 'sibiriskt fetblad' }
        ]
    },
    {
        id: 'parksallat',
        sv: 'Parksallat',
        lat: 'Lactuca macrophylla',
        phonetic: '[lak-tu-ka mak-ro-fyl-la]',
        image: 'vaxter/parksallat.jpg',
        type: 'land',
        regionText: 'Södra & mellersta Sverige',
        eu: false,
        euNote: '',
        healthWarning: '',
        healthLink: '',
        spreadWarning: 'Även mycket små bitar av den underjordiska jordstammen utvecklas till nya plantor!',
        colors: ['bla'],
        traits: ['tall'],
        height: 'Upp till 2 m',
        bloom: 'Juli–september',
        reportName: 'invasivaarter.nu / Artportalen',
        reportUrl: 'https://www.invasivaarter.nu/',
        features: [
            'Storväxt, flerårig ört som bildar täta, snabbt utbredande bestånd.',
            'Blå, korgblommiga blommor (ca 2 cm breda).',
            'Stora blad och kraftiga underjordiska utlöpare.'
        ],
        habitat: 'Jordbrukslandskap, stadsmiljöer, gräsmarker med inslag av träd och mänskligt påverkad mark.',
        lookalikes: 'Kan förväxlas med den inhemska, ej invasiva arten torta (Cicerbita alpina), men tortans blommor sitter tätt tillsammans i klasar.',
        lookalikeSpecies: [
            { label: 'Torta', query: 'Torta Cicerbita alpina', match: 'torta' }
        ]
    },
    {
        id: 'parkslide',
        sv: 'Parkslide',
        lat: 'Reynoutria japonica',
        phonetic: '[rej-no-tri-a ja-po-ni-ka]',
        image: 'vaxter/parkslide.jpg',
        type: 'land',
        regionText: 'Stora delar av Sverige',
        eu: false,
        euNote: '',
        healthWarning: '',
        healthLink: '',
        spreadWarning: 'EXTREM SPRIDNINGSRISK! Minsta rot- eller stamfragment ger nya plantor. Flytta aldrig jordmassor och lägg aldrig i vanlig kompost!',
        colors: ['vit', 'rosa'],
        traits: ['tall'],
        height: '2–3 m',
        bloom: 'September–oktober',
        reportName: 'invasivaarter.nu / Artportalen',
        reportUrl: 'https://www.invasivaarter.nu/',
        features: [
            'Flerårig, storväxt, bambuliknande ört i stora sammanhängande bestånd.',
            'Grova, ihåliga stjälkar och typiskt TVÄRHUGGEN / PLATT bladbas.',
            'Blommar sent (sept–okt) med vita eller rödaktiga blomklasar.',
            'Extremt tålig – överlever även förorenade marker och pH 3–8.'
        ],
        habitat: 'Näringsrik, frisk–fuktig kulturpåverkad mark: trädgårdskanter, parker, vägkanter, tippar, ödetomter och skogsbryn.',
        lookalikes: 'Förväxlas med jätteslide (Reynoutria sachalinensis: större hjärtformade blad 20–30 cm, gröngula blommor) och hybridslide (Reynoutria x bohemica: längre än breda blad, ännu högre).',
        lookalikeSpecies: [
            { label: 'Jätteslide', query: 'Jätteslide Reynoutria sachalinensis', match: 'jätteslide' },
            { label: 'Hybridslide', query: 'Hybridslide Reynoutria bohemica', match: 'hybridslide' }
        ]
    },
    {
        id: 'sibiriskt_fetblad',
        sv: 'Sibiriskt fetblad',
        lat: 'Phedimus hybridus',
        phonetic: '[fe-di-mus hyb-ri-dus]',
        image: 'vaxter/sibiriskt_fetblad.jpg',
        type: 'land',
        regionText: 'Hela landet (mest förvildad i söder & mellersta)',
        eu: false,
        euNote: '',
        healthWarning: '',
        healthLink: '',
        spreadWarning: 'Bildar stora täta mattor och sprider sig främst med rotskott.',
        colors: ['gul'],
        traits: ['low'],
        height: '10–20 cm',
        bloom: 'Juli–augusti',
        reportName: 'invasivaarter.nu / Artportalen',
        reportUrl: 'https://www.invasivaarter.nu/',
        features: [
            'Flerårig, vintergrön fetbladsväxt med markkrypande stjälk.',
            'Köttiga blad (2–3 cm långa) och gula blommor med glesa kronblad (0,8–1 cm).',
            'Tål torka, salt och vind mycket bra.'
        ],
        habitat: 'Soliga lägen i väldränerad, sandig jord längs kuster och i skärgårdsnatur.',
        lookalikes: 'Förväxlas med kaukasiskt fetblad (utan blommor) samt gyllenfetblad (Phedimus aizoon, som har upprätta stjälkar, tätare blomställning och mer långsmala blad).',
        lookalikeSpecies: [
            { label: 'Kaukasiskt fetblad', query: 'Kaukasiskt fetblad Phedimus spurius', match: 'kaukasiskt fetblad' },
            { label: 'Gyllenfetblad', query: 'Gyllenfetblad Phedimus aizoon', match: 'gyllenfetblad' }
        ]
    },
    {
        id: 'sidenort',
        sv: 'Sidenört',
        lat: 'Asclepias syriaca',
        phonetic: '[as-kle-pi-as sy-ri-a-ka]',
        image: 'vaxter/sidenort.jpg',
        type: 'land',
        regionText: 'Södra Sverige (enstaka förekomster)',
        eu: true,
        euNote: 'EU-listad – förbjudet att sprida, ha, sälja eller importera.',
        healthWarning: '',
        healthLink: '',
        spreadWarning: 'Bildar långa underjordiska rotsystem och sprids med både vindspridda frön och rotdelar.',
        colors: ['rosa', 'vit'],
        traits: ['tall'],
        height: '0,6–2 m',
        bloom: 'Juni–augusti',
        reportName: 'invasivaarter.nu / Artportalen',
        reportUrl: 'https://www.invasivaarter.nu/',
        features: [
            'Flerårig ört som snabbt täcker stora markområden.',
            'Ovala, läderartade blad (10–20 × 5–10 cm) med ljus mittnerv.',
            'Stam och bladundersida är silkesludna med fina hår.',
            'Rosa eller vita blommor i mångblommiga, bollformiga knippen.'
        ],
        habitat: 'Vägkanter, ruderatmarker, gräsmarker, skogsbryn, trädgårdar och övergivna åkrar.',
        lookalikes: 'De stora läderartade, silkesludna bladen och de runda blombollarna gör den särpräglad i svensk flora.',
        lookalikeSpecies: []
    },
    {
        id: 'sparroxbar',
        sv: 'Spärroxbär',
        lat: 'Cotoneaster divaricatus',
        phonetic: '[ko-to-ne-as-ter di-va-ri-ka-tus]',
        image: 'vaxter/sparroxbar.jpg',
        type: 'land',
        regionText: 'Södra & mellersta Sverige (upp till södra Norrlandskusten)',
        eu: false,
        euNote: '',
        healthWarning: '',
        healthLink: '',
        spreadWarning: 'Bildar ogenomträngliga snår som skuggar ut annan flora. Sprids lätt från trädgårdar och parker.',
        colors: ['rosa', 'vit'],
        traits: ['tall', 'woody'],
        height: 'Upp till 2 m',
        bloom: 'Maj–juni',
        reportName: 'invasivaarter.nu / Artportalen',
        reportUrl: 'https://www.invasivaarter.nu/',
        features: [
            'Tät buske med långa utspärrade grenar och tätt bladverk.',
            'Glansiga, elliptiska blad (1,5× så långa som breda) med glest hårig undersida.',
            'Vita–rosa blommor i knippen som är röda i basen.',
            'Avlånga, mörkröda bär som mognar på hösten.'
        ],
        habitat: 'Kalkrik mark, torra–friska hällmarker, alvar, sand, morän, gles barrskog, bryn, vägkanter och nära bebyggelse.',
        lookalikes: 'Kan förväxlas med andra småbladiga och relativt lågvuxna oxbärsarter (t.ex. lingonoxbär och häckoxbär).',
        lookalikeSpecies: [
            { label: 'Lingonoxbär', query: 'Lingonoxbär Cotoneaster horizontalis', match: 'lingonoxbär' },
            { label: 'Häckoxbär', query: 'Häckoxbär Cotoneaster lucidus', match: 'häckoxbär' }
        ]
    },
    {
        id: 'strandkotula',
        sv: 'Strandkotula',
        lat: 'Cotula coronopifolia',
        phonetic: '[ko-tu-la ko-ro-no-pi-fo-li-a]',
        image: 'vaxter/strandkotula.jpg',
        type: 'land',
        regionText: 'Södra Sverige (främst kusten)',
        eu: false,
        euNote: '',
        healthWarning: '',
        healthLink: '',
        spreadWarning: 'Sprids mycket effektivt med vatten och bildar täta mattor på stränder.',
        colors: ['gul'],
        traits: ['low', 'water'],
        height: 'Ca 20 cm',
        bloom: 'Juni–oktober',
        reportName: 'invasivaarter.nu / Artportalen',
        reportUrl: 'https://www.invasivaarter.nu/',
        features: [
            'Ettårig, lågväxt och kal ört i täta ruggar och mattor vid vatten.',
            'Många gula, knappliknande blommor (ca 1 cm breda) på långa skaft.',
            'Tål att stå vattendränkt under delar av växtsäsongen.'
        ],
        habitat: 'Säsongsvåta marker, älvmynningar med brackvatten, salt- och sötvatten, långgrunda finsedimentstränder och ruderatmarker.',
        lookalikes: 'De runda gula blomknapparna utan strålblommor på våta kuststränder gör den lätt att känna igen.',
        lookalikeSpecies: []
    },
    {
        id: 'syrenslide',
        sv: 'Syrenslide',
        lat: 'Rubrivena polystachya',
        phonetic: '[ru-bri-ve-na po-ly-sta-ky-a]',
        image: 'vaxter/syrenslide.jpg',
        type: 'land',
        regionText: 'Skåne upp till Västerbotten',
        eu: true,
        euNote: 'EU-listad – förbjudet att sprida, ha, sälja eller importera.',
        healthWarning: '',
        healthLink: '',
        spreadWarning: 'Sprider sig med små lösa stam- eller rotdelar, särskilt enkelt nedströms längs vattendrag!',
        colors: ['vit', 'rosa'],
        traits: ['tall'],
        height: 'Upp till 2 m',
        bloom: 'Augusti–oktober',
        reportName: 'invasivaarter.nu / Artportalen',
        reportUrl: 'https://www.invasivaarter.nu/',
        features: [
            'Flerårig, storväxt ört i mycket täta bestånd.',
            'Ihålig stam som är hårig ovanför lederna.',
            'RÖDA bladskaft och RÖDA bladnerver på avlånga, spetsiga blad (upp till 20×8 cm).',
            'Bladundersidan kal mot basen men med korta styva hår längs kanterna och mot spetsen.',
            'Vita eller rosa blommor i toppställda knippen.'
        ],
        habitat: 'Öppna, fuktiga och näringsrika kulturmarker: bryn, vägkanter, trädgårdskomposter, tippar, stenbrott och ödetomter.',
        lookalikes: 'Kan förväxlas med alpslide, finnslide, vippslide och gråslide (dessa är mindre och saknar röda bladskaft/nerver) samt parkslide, jätteslide och hybridslide (som är grövre med mycket bredare blad).',
        lookalikeSpecies: [
            { label: 'Alpslide', query: 'Alpslide Aconogonon alpinum', match: 'alpslide' },
            { label: 'Finnslide', query: 'Finnslide Aconogonon fennicum', match: 'finnslide' },
            { label: 'Vippslide', query: 'Vippslide Aconogonon divaricatum', match: 'vippslide' },
            { label: 'Gråslide', query: 'Gråslide Aconogonon weyrichii', match: 'gråslide' },
            { label: 'Parkslide', query: 'Parkslide Reynoutria japonica', match: 'parkslide' },
            { label: 'Jätteslide', query: 'Jätteslide Reynoutria sachalinensis', match: 'jätteslide' },
            { label: 'Hybridslide', query: 'Hybridslide Reynoutria bohemica', match: 'hybridslide' }
        ]
    },
    {
        id: 'vresros',
        sv: 'Vresros',
        lat: 'Rosa rugosa',
        phonetic: '[ro-sa ru-go-sa]',
        image: 'vaxter/vresros.jpg',
        type: 'land',
        regionText: 'Större delen av Sverige',
        eu: false,
        euNote: '',
        healthWarning: '',
        healthLink: '',
        spreadWarning: 'Skickar mängder av rotskott, sprids med rotdelar och har frön som flyter i både söt- och saltvatten.',
        colors: ['rosa', 'vit'],
        traits: ['tall', 'woody', 'spiky'],
        height: 'Upp till 2 m',
        bloom: 'Juni–augusti',
        reportName: 'invasivaarter.nu / Artportalen',
        reportUrl: 'https://www.invasivaarter.nu/',
        features: [
            'Tät och extremt taggig rosbuske med rikligt grenverk (taggarna sitter mycket tätt).',
            'Djupt rynkiga, tjocka gröna blad.',
            'Stora enkla, oftast rosa (ibland vita) blommor.',
            'Stora, runda nypon som är tydligt platta i ändarna.'
        ],
        habitat: 'Havsstränder (skuggar ut sandmiljöer), stadsmiljöer och jordbrukslandskap.',
        lookalikes: 'Kan förväxlas med inhemsk nyponros och andra förvildade rosor. Obs: odlade rosor är ofta ympade på vresros och kan skjuta vresrosskott!',
        lookalikeSpecies: [
            { label: 'Nyponros', query: 'Nyponros Rosa dumalis', match: 'nyponros' }
        ]
    },
    {
        id: 'kabomba',
        sv: 'Kabomba',
        lat: 'Cabomba caroliniana',
        phonetic: '[ka-bom-ba ka-ro-li-ni-a-na]',
        image: 'vaxter/kabomba.jpg',
        type: 'water',
        regionText: 'Södra Sverige (fåtal platser)',
        eu: true,
        euNote: 'EU-listad – förbjudet att sprida, ha, sälja eller importera.',
        healthWarning: '',
        healthLink: '',
        spreadWarning: 'Förökar sig med lösa växtdelar och kan överleva fritt flytande i upp till två månader.',
        colors: ['vit', 'gron'],
        traits: ['water'],
        height: 'Vattenväxt (< 3 m djup)',
        bloom: 'Augusti–september',
        reportName: 'Rappen (vattenlevande arter)',
        reportUrl: 'https://rappen.nu/',
        features: [
            'Flerårig sötvattenväxt med sirligt, fjäderlikt utseende.',
            'Grenad stjälk med långskaftade, smala och fint flikiga blad (grön–olivgrön eller rödbrun).',
            'Små vita blommor vid vattenytan som påminner om vitsippor.'
        ],
        habitat: 'Mjuka bottnar i sjöar, kanaler, dammar och vattendrag (ofta grundare än 3 m, men ner till 10 m). Klarar grumligt vatten.',
        lookalikes: 'Förväxlas med inhemska hjulmöja, vattenmöja och vårtsärv, men dessa har mer kortskaftade blad. Möjor har 5-taliga blommor och vårtsärv har tänder på bladflikarna.',
        lookalikeSpecies: [
            { label: 'Hjulmöja', query: 'Hjulmöja Ranunculus circinatus', match: 'hjulmöja' },
            { label: 'Vattenmöja', query: 'Vattenmöja Ranunculus aquatilis', match: 'vattenmöja' },
            { label: 'Vårtsärv', query: 'Vårtsärv Ceratophyllum submersum', match: 'vårtsärv' }
        ]
    },
    {
        id: 'sjogull',
        sv: 'Sjögull',
        lat: 'Nymphoides peltata',
        phonetic: '[nym-fo-i-des pel-ta-ta]',
        image: 'vaxter/sjogull.jpg',
        type: 'water',
        regionText: 'Upp t.o.m. Svealand',
        eu: false,
        euNote: '',
        healthWarning: '',
        healthLink: '',
        spreadWarning: 'Kan på bara några veckor skjuta flera meter långa revor längs botten. Varje växtdel kan bilda nytt bestånd!',
        colors: ['gul'],
        traits: ['low', 'water'],
        height: 'Flytblad (ner till 3 m djup)',
        bloom: 'Juli–augusti',
        reportName: 'Rappen (vattenlevande arter)',
        reportUrl: 'https://rappen.nu/',
        features: [
            'Flerårig sötvattenväxt som bildar täta mattor på vattenytan.',
            'Gula blommor (3–4 cm) med tydligt FRANSIGA kronblad, sittande en och en ovan vattenytan.',
            'Små flytblad (upp till 8 cm) med vågig kant och ofta RÖDPRICKIG undersida.'
        ],
        habitat: 'Rotad på botten i sjöar, småvatten och vattendrag. Hindrar solljus, bad, fiske och båttrafik.',
        lookalikes: 'Bladen liknar små näckrosblad men är mycket mindre, vågkantade och rödprickiga undertill. Blommorna skiljer sig tydligt från gul näckros genom sina fransiga kronblad.',
        lookalikeSpecies: [
            { label: 'Gul näckros', query: 'Gul näckros Nuphar lutea', match: 'gul näckros' },
            { label: 'Vit näckros', query: 'Vit näckros Nymphaea alba', match: 'näckrosblad' }
        ]
    },
    {
        id: 'smal_vattenpest',
        sv: 'Smal vattenpest',
        lat: 'Elodea nuttallii',
        phonetic: '[e-lo-de-a nut-tal-li-i]',
        image: 'vaxter/smal_vattenpest.jpg',
        type: 'water',
        regionText: 'Hela södra & mellersta Sverige (+ norra kusten)',
        eu: true,
        euNote: 'EU-listad – förbjudet att sprida, ha, sälja eller importera.',
        healthWarning: '',
        healthLink: '',
        spreadWarning: 'Sprids mycket lätt via lösa växtdelar med vatten, båtar, redskap och fåglar. Övervintrar under is.',
        colors: ['vit', 'gron'],
        traits: ['water'],
        height: 'Slingor upp till ett par meter',
        bloom: 'Juli–september',
        reportName: 'Rappen (vattenlevande arter)',
        reportUrl: 'https://rappen.nu/',
        features: [
            'Flerårig vattenväxt i söt- och brackvatten (3–5 m djup).',
            'Smala, långspetsade och karakteristiskt KLOBÖJDA blad (ca 3,5 cm) i kransar längs stjälken.',
            'Pyttesmå (max 8 mm) grönvita blommor i toppen av stjälkarna.'
        ],
        habitat: 'Näringsrika/övergödda sjöar, dammar, lugna vattendrag, våtmarker och brackvattensvikar. Kan täppa till rör och vattenintag.',
        lookalikes: 'Svår att skilja från vanlig vattenpest (Elodea canadensis), men smal vattenpest har spetsigare, smalare och bakåtböjda blad. Osäker? Rapportera som "vattenpester" med bild.',
        lookalikeSpecies: [
            { label: 'Vanlig vattenpest', query: 'Vattenpest Elodea canadensis', match: 'vanlig vattenpest' }
        ]
    },
    {
        id: 'vattenpest',
        sv: 'Vattenpest',
        lat: 'Elodea canadensis',
        phonetic: '[e-lo-de-a ka-na-den-sis]',
        image: 'vaxter/vattenpest.jpg',
        type: 'water',
        regionText: 'Hela södra & mellersta Sverige (+ norra kusten)',
        eu: false,
        euNote: '',
        healthWarning: '',
        healthLink: '',
        spreadWarning: 'Sprids mycket lätt via lösa växtdelar med vatten, båtar, redskap och fåglar. Övervintrar under is.',
        colors: ['vit', 'gron'],
        traits: ['water'],
        height: 'Slingor upp till ett par meter',
        bloom: 'Juli–september',
        reportName: 'Rappen (vattenlevande arter)',
        reportUrl: 'https://rappen.nu/',
        features: [
            'Flerårig vattenväxt i söt- och brackvatten (0,15-4 m djup).',
            'Bladen är omkring 5–17,5 mm långa och cirka 1,4–5,6 mm breda och sitter i kransar om tre (ibland 4) blad runt stjälken.',
            'Små vita blommor.'
        ],
        habitat: 'Sötvattensart som finns i sjöar, dammar, lugna vattendrag och våtmarker. Förekommer även i brackvattenområden.',
        lookalikes: 'Kan lätt förväxlas med smal vattenpest (E. nuttallii). E.nuttallis blad är vanligen smalare och bladets spets är smalt spetsig. Stjälken på smal vattenpest har fler/tätare förgreningar än på vattenpest. Osäker? Rapportera som "vattenpester" med bild.',
        lookalikeSpecies: [
            { label: 'Smal vattenpest', query: 'Elodea nuttallii', match: 'smal vattenpest' }
        ]
    },
    {
        id: 'sydfyrling',
        sv: 'Sydfyrling',
        lat: 'Crassula helmsii',
        phonetic: '[kras-su-la helm-si-i]',
        image: 'vaxter/sydfyrling.jpg',
        type: 'water',
        regionText: 'Kan förekomma i hela Sverige',
        eu: false,
        euNote: '',
        healthWarning: '',
        healthLink: '',
        spreadWarning: 'Sprids med minsta lilla växtdel, saknar viloperiod (växer året om) och tål både frost, skugga och uttorkning.',
        colors: ['vit', 'rosa'],
        traits: ['low', 'water'],
        height: 'Stam 10–30 cm',
        bloom: 'Juli–september',
        reportName: 'Rappen (vattenlevande arter)',
        reportUrl: 'https://rappen.nu/',
        features: [
            'Sötvattenlevande fetbladsväxt (kallas även vattenkrassula).',
            'Rund stam (10–30 cm) med spetsiga, köttiga blad.',
            'Pyttesmå vita–ljusrosa blommor (3–3,5 mm) med fyra kronblad.'
        ],
        habitat: 'Växer under vatten, flytande vid ytan eller på fuktig mark: sumpmarker, kärr, mossar, dammar och diken. Säljs som dammväxt.',
        lookalikes: 'Inhemsk fyrling (Crassula aquatica) är mindre och mindre grenig. Lånkar (Callitriche) har stammar enbart under ytan och ett litet hack i bladspetsen.',
        lookalikeSpecies: [
            { label: 'Fyrling', query: 'Fyrling Crassula aquatica', match: 'fyrling' },
            { label: 'Lånkar', query: 'Lånke Callitriche', match: 'Lånkar' }
        ]
    },
    {
        id: 'musselblomma',
        sv: 'Musselblomma',
        lat: 'Pistia stratiotes',
        phonetic: '[pis-ti-a stra-ti-o-tes]',
        image: 'vaxter/musselblomma.jpg',
        type: 'water',
        regionText: 'Tillfälliga fynd (södra & mellersta Sverige)',
        eu: true,
        euNote: 'EU-listad – förbjudet att sprida, ha, sälja eller importera.',
        healthWarning: '',
        healthLink: '',
        spreadWarning: 'Förökar sig mycket snabbt med vegetativa skott och växtfragment. Kan under varma somrar snabbt täcka hela dammar och sakta rinnande vatten.',
        colors: ['gron', 'vit'],
        traits: ['low', 'water'],
        height: 'Flytrosett (upp till 30 cm bred)',
        bloom: 'Juli–september',
        reportName: 'Rappen (vattenlevande arter)',
        reportUrl: 'https://rappen.nu/',
        features: [
            'Fritt flytande sötvattenväxt i ljusgröna, salladslika bladrosetter (upp till 30 cm breda).',
            'Tjocka, TÄTHÅRIGA och parallellnerviga blad som är bredast mot den trubbiga spetsen.',
            'Långa, hängande, fjäderlika rötter under vattenytan; oansenliga vitgröna blommor i bladvecken.'
        ],
        habitat: 'Näringsrika sjöar, dammar och långsamflytande vattendrag. Sprids främst via tömda akvarier och trädgårdsdammar (såld som "vattensallad").',
        lookalikes: 'Liknar inga inhemska flytväxter i storlek, men små exemplar kan förväxlas med dyblad (Hydrocharis morsus-ranae, släta njurformade blad) eller vattenhyacint (Eichhornia crassipes, blanka blad med uppsvällda bladskaft).',
        lookalikeSpecies: [
            { label: 'Dyblad', query: 'Dyblad Hydrocharis morsus-ranae', match: 'dyblad' },
            { label: 'Vattenhyacint', query: 'Vattenhyacint Eichhornia crassipes', match: 'vattenhyacint' }
        ]
    },
    {
        id: 'jatteslide',
        sv: 'Jätteslide',
        lat: 'Reynoutria sachalinensis',
        phonetic: '[rej-no-tri-a sa-ka-li-nen-sis]',
        image: 'vaxter/jatteslide.jpg',
        type: 'land',
        regionText: 'Götaland, Svealand & Norrlandskusten',
        eu: true,
        euNote: 'EU-listad sedan 2025-08-07 – förbjudet att sprida, transportera, sälja eller odla.',
        highSpreadRisk: true,
        healthWarning: '',
        healthLink: '',
        spreadWarning: 'EXTREM SPRIDNINGSRISK! Kraftiga jordstammar sprider sig flera meter och minsta rot- eller stamfragment ger nya plantor. Flytta aldrig jordmassor och lägg aldrig i vanlig kompost!',
        colors: ['vit', 'gron'],
        traits: ['tall'],
        height: '2–4 m',
        bloom: 'Augusti–oktober',
        reportName: 'invasivaarter.nu / Artportalen',
        reportUrl: 'https://www.invasivaarter.nu/',
        features: [
            'Flerårig, mycket storväxt bambuliknande ört med grova, ihåliga stjälkar (upp till 4 m).',
            'Stora, ganska tunna blad (20–40 cm långa) med tydligt HJÄRTFORMAD bladbas och långa mjuka hår längs nerverna undertill.',
            'Ljusgrön eller svagt rödtonad stam (saknar parkslidets rödbruna fläckar) och grönvita blomklasar.'
        ],
        habitat: 'Frisk till fuktig, näringsrik mark vid gamla trädgårdar, parker, vägkanter, utkast, skogsbryn och sötvattensstränder.',
        lookalikes: 'Förväxlas med parkslide (Reynoutria japonica: mindre blad 5–15 cm med tvärhuggen bas, rödfläckig stam, kritvita blommor) och hybridslide (Reynoutria x bohemica: mellanting med rödfläckig stam och kritvita blommor).',
        lookalikeSpecies: [
            { label: 'Parkslide', query: 'Parkslide Reynoutria japonica', match: 'parkslide' },
            { label: 'Hybridslide', query: 'Hybridslide Reynoutria bohemica', match: 'hybridslide' }
        ]
    },
    {
        id: 'hybridslide',
        sv: 'Hybridslide',
        lat: 'Reynoutria × bohemica',
        phonetic: '[rej-no-tri-a bo-he-mi-ka]',
        image: 'vaxter/hybridslide.jpg',
        type: 'land',
        regionText: 'Södra & mellersta Sverige (troligen förbisedd)',
        eu: true,
        euNote: 'EU-listad sedan 2025-08-07 – förbjudet att sprida, transportera, sälja eller odla.',
        highSpreadRisk: true,
        healthWarning: '',
        healthLink: '',
        spreadWarning: 'EXTREM SPRIDNINGSRISK! Sprids med minsta rot- eller stamfragment och kan dessutom sätta grobara frön. Flytta aldrig jordmassor och lägg aldrig i vanlig kompost!',
        colors: ['vit'],
        traits: ['tall'],
        height: '2–4 m',
        bloom: 'Augusti–oktober',
        reportName: 'invasivaarter.nu / Artportalen',
        reportUrl: 'https://www.invasivaarter.nu/',
        features: [
            'Korsning mellan parkslide och jätteslide – ofta ännu högre och mer livskraftig än parkslide.',
            'Blad mellanstora (ca 15–25 cm), tydligt längre än breda med SVAGT HJÄRTFORMAD bas och korta styva hår på nerverna undertill.',
            'Ihålig, bambuliknande stam med rödbruna fläckar och kritvita blomklasar.'
        ],
        habitat: 'Kulturpåverkad mark som ruderatmarker, schaktmassor, tippar, väg- och järnvägskanter, parker, trädgårdar och steniga stränder.',
        lookalikes: 'Mellanting mellan föräldraarterna parkslide (mindre blad med tvärhuggen bas, helt utan hår undertill) och jätteslide (större blad 20–40 cm med djupt hjärtformad bas, grönvita blommor och ofläckad stam).',
        lookalikeSpecies: [
            { label: 'Parkslide', query: 'Parkslide Reynoutria japonica', match: 'parkslide' },
            { label: 'Jätteslide', query: 'Jätteslide Reynoutria sachalinensis', match: 'jätteslide' }
        ]
    },
    {
        id: 'hostgullris',
        sv: 'Höstgullris',
        lat: 'Solidago gigantea',
        phonetic: '[so-li-da-go gi-gan-te-a]',
        image: 'vaxter/hostgullris.jpg',
        type: 'land',
        regionText: 'Södra & mellersta Sverige (+ östkusten & Jämtland)',
        eu: false,
        euNote: '',
        healthWarning: '',
        healthLink: '',
        spreadWarning: 'Sprids mycket effektivt med tusentals vindspridda frön per planta samt med grunda jordstammar (rhizom) och jordtransporter.',
        colors: ['gul'],
        traits: ['tall'],
        height: '1–2,5 m (upp till 3 m)',
        bloom: 'Augusti–september',
        reportName: 'invasivaarter.nu / Artportalen',
        reportUrl: 'https://www.invasivaarter.nu/',
        features: [
            'Högväxt flerårig ört (ofta högre än kanadensiskt gullris) med täta, STRUT- eller PYRAMIDFORMADE klasar av små gula blomkorgar.',
            'KAL stjälk (ofta rödskimrande eller blådaggig), som högst gleshårig uppe i själva blomställningen.',
            'Oskaftade, smalt lansettlika blad med sågad eller nästan helbräddad kant längs stjälken (saknar bladrosett vid basen).'
        ],
        habitat: 'Vägkanter, banvallar, övergivna fält, ruderatmarker, trädgårdskanter och fuktiga till friska marker.',
        lookalikes: 'Förväxlas med kanadensiskt gullris (Solidago canadensis: hårig stjälk åtminstone upptill, bredare utbredd blomställning) och inhemskt gullris (Solidago virgaurea: betydligt lägre, har bladrosett vid basen och bredare blad).',
        lookalikeSpecies: [
            { label: 'Kanadensiskt gullris', query: 'Kanadensiskt gullris Solidago canadensis', match: 'kanadensiskt gullris' },
            { label: 'Inhemskt gullris', query: 'Gullris Solidago virgaurea', match: 'inhemskt gullris' }
        ]
    }
];

// ==========================================
// DYNTAXA TAXON-ID (direktlänk till Artportalen mobilrapportering)
// ==========================================
const PLANT_TAXON_IDS = {
    blomsterlupin: 221248,
    gudatrad: 222201,
    gul_skunkkalla: 219576,
    japansk_traddodare: 219651,
    jattebalsamin: 221100,
    jatteloka: 219680,
    kanadensiskt_gullris: 220325,
    kaukasiskt_fetblad: 223356,
    parksallat: 220076,
    parkslide: 220782,
    sibiriskt_fetblad: 223354,
    sidenort: 249004,
    sparroxbar: 222991,
    strandkotula: 223009,
    syrenslide: 220845,
    vresros: 223120,
    kabomba: 221510,
    sjogull: 222110,
    smal_vattenpest: 219565,
    vattenpest: 219564,
    sydfyrling: 265281,
    musselblomma: 264939,
    jatteslide: 220783,
    hybridslide: 220779,
    hostgullris: 220326
};

// ==========================================
// LÄTTLÄST SAMMANFATTNING ("Kort sagt" utan fackord)
// ==========================================
const PLANT_EASY_SUMMARY = {
    blomsterlupin: {
        sizeCue: 'Ungefär midjehög',
        look: 'Växer tätt längs vägar med långa blå, rosa eller vita blomspiror och stjärnformade blad.',
        action: 'Ta foto och rapportera fyndet. Släng inte blommor eller frön i naturen.'
    },
    gudatrad: {
        sizeCue: 'Högt som ett träd',
        look: 'Snabbväxande träd med mycket långa sammansatta blad och slät grå stam.',
        action: 'Undvik hudkontakt (kan ge allergi). Förbjudet att sprida – fota och rapportera.'
    },
    gul_skunkkalla: {
        sizeCue: 'Ungefär midjehög',
        look: 'Stora gröna blad i blöt mark med en starkt gul, illaluktande blomma på våren.',
        action: 'EU-listad art som inte får spridas. Ta foto och rapportera platsen.'
    },
    japansk_traddodare: {
        sizeCue: 'Klättrar högt i träd',
        look: 'Kraftig klätterväxt som slingrar sig runt och kan kväva träd och buskar.',
        action: 'Rör inte rötterna i onödan – sprids lätt med rotskott. Fota och rapportera.'
    },
    jattebalsamin: {
        sizeCue: 'Högre än en person',
        look: 'Mycket hög, mjuk växt vid vatten och diken med stora rosa eller vita blommor.',
        action: 'Skaka inte plantan – frökapslarna sprätter iväg frön. Fota och rapportera.'
    },
    jatteloka: {
        sizeCue: 'Mycket högre än en person',
        look: 'Enorm växt med stora vita blomskärmar och tjock rödfläckig stam.',
        action: 'RÖR INTE VÄXTEN! Växtsaften ger svåra brännskador i solljus. Fota på avstånd och rapportera.'
    },
    kanadensiskt_gullris: {
        sizeCue: 'Midje- till manshög',
        look: 'Hög växt med täta gula blomtoppar på sensommaren och ludna stjälkar.',
        action: 'Sprids snabbt med frön och rötter. Ta foto och rapportera fyndet.'
    },
    kaukasiskt_fetblad: {
        sizeCue: 'Låg matta (ankelhög)',
        look: 'Kryper som en tät matta på klippor och sten med tjocka blad och ljusrosa blommor.',
        action: 'Undvik direkt hudkontakt (kan irritera hud). Fota och rapportera.'
    },
    parksallat: {
        sizeCue: 'Manshög',
        look: 'Hög, tät växt med stora blad och blå blommor i grupper på sommaren.',
        action: 'Gräv inte i marken – minsta rotbit blir nya plantor. Fota och rapportera.'
    },
    parkslide: {
        sizeCue: 'Högre än en person',
        look: 'Bambuliknande, ihåliga stammar i täta snår med blad som är helt raka vid skaftet.',
        action: 'Gräv inte och flytta aldrig jorden – minsta bit ger nya växter. Fota och rapportera.'
    },
    sibiriskt_fetblad: {
        sizeCue: 'Låg matta (ankelhög)',
        look: 'Krypande växt med tjocka blad och små gula blommor på soliga, sandiga platser.',
        action: 'Sprids lätt med lösa växtdelar och rötter. Fota och rapportera fyndet.'
    },
    sidenort: {
        sizeCue: 'Midje- till manshög',
        look: 'Tjocka, sammetsmjuka ovala blad och runda bollar av rosa eller vita blommor.',
        action: 'EU-listad art. Flytta inte jord eller växtdelar – fota och rapportera.'
    },
    sparroxbar: {
        sizeCue: 'Buske, upp till manshög',
        look: 'Tät buske med spretiga grenar, små blanka blad och mörkröda bär på hösten.',
        action: 'Sprids lätt från trädgårdar ut i naturen. Fota och rapportera fyndet.'
    },
    strandkotula: {
        sizeCue: 'Låg (ankelhög)',
        look: 'Liten låg växt på våta stränder med många runda, knapplika gula blommor.',
        action: 'Sprids lätt med vatten. Ta foto, markera GPS och rapportera.'
    },
    syrenslide: {
        sizeCue: 'Manshög',
        look: 'Hög, tät växt med långsmala spetsiga blad som har tydligt röda skaft och nerver.',
        action: 'EU-listad. Klipp eller gräv inte i onödan – små bitar sprids med vatten. Fota och rapportera.'
    },
    vresros: {
        sizeCue: 'Tät buske, upp till manshög',
        look: 'Mycket taggig rosbuske med rynkiga blad, stora rosa eller vita blommor och platta nypon.',
        action: 'Akta händerna för täta taggar. Ta foto och rapportera fyndet.'
    },
    kabomba: {
        sizeCue: 'Under vatten',
        look: 'Spretig, fjäderlik vattenväxt under ytan med små vita blommor som sticker upp.',
        action: 'EU-listad. Dra inte upp lösa delar som kan flyta iväg. Fota och rapportera till Rappen.'
    },
    sjogull: {
        sizeCue: 'Flyter på vattenytan',
        look: 'Täta mattor av små näckrosliknande blad och gula blommor med fransig kant.',
        action: 'Varje lös bit kan starta ett nytt bestånd. Fota och rapportera till Rappen.'
    },
    smal_vattenpest: {
        sizeCue: 'Under vatten',
        look: 'Täta gröna slingor under vattenytan med smala, spetsiga och bakåtböjda blad.',
        action: 'EU-listad. Skölj av båt och redskap så den inte sprids. Fota och rapportera till Rappen.'
    },
    vattenpest: {
        sizeCue: 'Under vatten',
        look: 'Täta gröna slingor under vattenytan med små blad som sitter tre och tre runt stjälken.',
        action: 'Sprids lätt med båtar och redskap. Fota och rapportera till Rappen.'
    },
    sydfyrling: {
        sizeCue: 'Låg i eller vid vatten',
        look: 'Täta gröna mattor i vattenkanten eller under ytan med tjocka spetsiga små blad.',
        action: 'Växer året om från minsta bit. Fota och rapportera till Rappen.'
    },
    musselblomma: {
        sizeCue: 'Flyter på vattenytan',
        look: 'Flytande ljusgröna bladrosetter som ser ut som små ludna salladshuvuden på vattnet.',
        action: 'EU-listad. Häll aldrig ut damm- eller akvarieväxter. Fota och rapportera till Rappen.'
    },
    jatteslide: {
        sizeCue: 'Mycket högre än en person',
        look: 'Enorm bambulik växt med mycket stora hjärtformade blad och ljusgrön, ofläckad stam.',
        action: 'EU-listad med extrem spridningsrisk! Gräv eller flytta aldrig jorden. Fota och rapportera.'
    },
    hybridslide: {
        sizeCue: 'Mycket högre än en person',
        look: 'Mycket hög bambulik växt med rödfläckig stam och blad som är svagt hjärtformade vid skaftet.',
        action: 'EU-listad med extrem spridningsrisk! Gräv eller flytta aldrig jorden. Fota och rapportera.'
    },
    hostgullris: {
        sizeCue: 'Högre än en person',
        look: 'Hög växt med gula, spetsiga blomklasar på sensommaren och helt slät, kal stjälk.',
        action: 'Sprids snabbt med frön och jordmassor. Fota och rapportera fyndet.'
    }
};

// Sortera alltid arterna i svensk bokstavsordning (A–Ö)
PLANTS.sort(function (a, b) {
    return a.sv.localeCompare(b.sv, 'sv');
});
