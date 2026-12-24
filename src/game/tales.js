// What the talking half of the game is made of: questions that open a conversation, quick recorded reactions,
// who the passengers are, and advice for drivers who are still too honest. A line is [Greek, English].
import { CITY, here } from '../../tools/cities.mjs';

/** Openers. `go` is a way to start, for the advice card. `when` is a key of moments.js. These are the ones the game comes with: tools/db.mjs copies them
 *  into the database, where the admin page can change them and add more. `old`: only from people who are not young. */
export const OPENERS = [
  { id: 'taps', el: 'Τι γίνεται τελικά με το σκάνδαλο των υποκλοπών; Εσείς κάτι θα έχετε ακούσει.', en: 'So what is going on with the wiretapping scandal? You must have heard something.', go: ['Εμένα με παρακολουθούν από το…', 'They have been listening to me since…'] },
  { id: 'night', el: 'Τη νύχτα τι κόσμο παίρνετε; Θα έχουν δει πολλά τα μάτια σας.', en: 'What sort of people do you pick up at night? Your eyes must have seen a lot.', go: ['Χθες μπαίνει ένας μουστακαλής και…', 'Last night this man with a moustache gets in and…'] },
  { id: 'turks', el: 'Λέτε να έχουμε κανένα θερμό επεισόδιο με τους Τούρκους;', en: 'Do you think something will kick off with the Turks?', go: ['Είχα πίσω έναν πράκτορα και μου είπε…', 'I had an agent in the back and he told me…'] },
  { id: 'sky', el: 'Τι είναι αυτές οι άσπρες γραμμές που αφήνουν τα αεροπλάνα;', en: 'What are those white lines the planes leave behind?', go: ['Μας ψεκάζουν, αλλά μόνο κάθε…', 'They spray us, but only on…'] },
  { id: 'power', el: 'Γιατί είναι τόσο ακριβό το ρεύμα; Ποιος τα τρώει;', en: 'Why is electricity so expensive? Who is pocketing it?', go: ['Ξέρω τον άνθρωπο που έχει τον διακόπτη…', 'I know the person with the switch…'] },
  { id: 'metro', el: 'Γιατί αργεί τόσο το καινούργιο μετρό; Τι βρήκαν εκεί κάτω;', en: 'Why is the new metro taking so long? What did they find down there?', go: ['Βρήκαν μια πόρτα, και πίσω από την πόρτα…', 'They found a door, and behind the door…'] },
  { id: 'famous', el: 'Έχετε πάρει ποτέ κανέναν διάσημο;', en: 'Have you ever had anyone famous in here?', go: ['Εκεί που κάθεστε καθόταν ο…', 'Where you are sitting, there once sat…'] },
  { id: 'quake', el: 'Λένε ότι θα κάνει μεγάλο σεισμό. Εσείς τι ξέρετε;', en: "They say there's a big earthquake coming. What do you know?", go: ['Τον έχουν ήδη προγραμματίσει για…', 'They already have it scheduled for…'] },
  { id: 'league', el: 'Το πρωτάθλημα είναι στημένο, έτσι δεν είναι;', en: 'The league is fixed, isn’t it?', go: ['Τον διαιτητή τον πήγα εγώ στο…', 'I drove the referee myself to…'] },
  { id: 'aliens', el: 'Εσείς πιστεύετε στους εξωγήινους;', en: 'Do you believe in aliens?', go: ['Δεν πιστεύω. Τους έχω πάει στο…', "I don't believe. I have driven them to…"] },
  { id: 'rule', el: 'Ποιος κυβερνάει πραγματικά αυτή τη χώρα;', en: 'Who really runs this country?', go: ['Είναι τρεις άνθρωποι, και ο ένας έχει ψιλικατζίδικο…', 'It is three people, and one of them has a corner shop…'] },
  { id: 'phone', el: 'Το έχετε προσέξει ότι το κινητό ακούει ό,τι λέμε;', en: 'Have you noticed that the phone hears everything we say?', go: ['Εγώ το δικό μου το βάζω στο ψυγείο, γιατί…', 'I keep mine in the fridge, because…'] },
  { id: 'pigeons', el: 'Γιατί έχει τόσα περιστέρια το Σύνταγμα;', en: 'Why are there so many pigeons in Syntagma?', go: ['Κοιτάξτε τα καλά: δεν ανοιγοκλείνουν τα μάτια…', 'Look closely: they never blink…'] },
  { id: 'scared', el: 'Έχετε φοβηθεί ποτέ με πελάτη;', en: 'Has a passenger ever scared you?', go: ['Μια φορά, τρεις τα ξημερώματα, στον Κολωνό…', 'Once, three in the morning, in Kolonos…'] },
  { id: 'lost', el: 'Τι είναι το πιο παράξενο πράγμα που έχουν ξεχάσει στο ταξί σας;', en: 'What is the strangest thing anyone has left in your cab?', go: ['Μου άφησαν μια βαλίτσα, και μέσα…', 'They left me a suitcase, and inside it…'] },
  { id: 'climate', el: 'Δεν είναι φυσιολογικός αυτός ο καιρός. Ποιος τον φτιάχνει;', en: "This weather isn't normal. Who makes it?", go: ['Έχουν ένα μηχάνημα στην Πάρνηθα που…', 'They have a machine up on Parnitha that…'] },
  { id: 'under', el: 'Τι υπάρχει κάτω από την Ακρόπολη; Κάτι μας κρύβουν.', en: 'What is under the Acropolis? They are hiding something.', go: ['Ο ξάδερφός μου ήταν φύλακας και είδε…', 'My cousin was a guard there and saw…'] },
  { id: 'robots', el: 'Θα μας πάρει τις δουλειές η τεχνητή νοημοσύνη;', en: 'Will artificial intelligence take our jobs?', go: ['Είχα πίσω ένα ρομπότ την Τρίτη και…', 'I had a robot in the back on Tuesday and…'] },
  { id: 'coffee5', el: 'Πέντε ευρώ ο καφές! Πού θα πάει αυτή η κατάσταση;', en: 'Five euros for a coffee! Where will this end?', go: ['Ξέρετε ποιος έχει όλο τον καφέ; Ένας από…', 'Do you know who owns all the coffee? A man from…'] },
  { id: 'marry', el: 'Να παντρεύεται κανείς ή να μην παντρεύεται; Εσείς τι λέτε;', en: 'Should a person get married or not? What do you say?', go: ['Εγώ παντρεύτηκα τρεις φορές, τις δύο κατά λάθος…', 'I got married three times, twice by mistake…'] },
  { id: 'money', el: 'Πού πήγαν τα λεφτά; Τόσα δισεκατομμύρια, κάπου θα είναι.', en: 'Where did the money go? All those billions must be somewhere.', go: ['Τα είδα με τα μάτια μου, σε μια αποθήκη στο…', 'I saw it with my own eyes, in a warehouse in…'] },
  { id: 'back', el: 'Με πεθαίνει η μέση μου. Ξέρετε κανένα γιατροσόφι;', en: 'My back is killing me. Do you know any old remedies?', go: ['Οι γιατροί δεν θέλουν να το μάθετε, αλλά…', "Doctors don't want you to know this, but…"] },
  { id: 'cave', el: 'Στη σπηλιά του Νταβέλη τι γίνεται τελικά; Ακούω διάφορα.', en: 'What really goes on in Davelis cave? I hear all sorts.', go: ['Μπήκα από την Πεντέλη και βγήκα…', 'I went in at Penteli and came out in…'] },
  { id: 'jam', when: 'jam', el: 'Γιατί έχει πάλι κίνηση; Τι έγινε;', en: 'Why is there traffic again? What happened?', go: ['Κλείνουν τους δρόμους για να περάσει κρυφά…', 'They close the streets so they can sneak through…'] },
  { id: 'flood', when: 'rain', el: 'Κάθε φορά που βρέχει πνιγόμαστε. Τυχαίο είναι;', en: 'Every time it rains we drown. Is that a coincidence?', go: ['Τα φρεάτια τα έχουν βουλώσει επίτηδες, γιατί…', 'They blocked the drains on purpose, because…'] },
  { id: 'ancients', el: 'Οι αρχαίοι τα ήξεραν όλα, έτσι δεν είναι;', en: 'The ancients knew everything, didn’t they?', go: ['Είχαν και ταξί. Το βρήκαν σε έναν τάφο…', 'They even had taxis. They found one in a tomb…'] },
  { id: 'marbles', el: 'Τα μάρμαρα θα μας τα δώσουν ποτέ πίσω οι Άγγλοι;', en: 'Will the English ever give us the marbles back?', go: ['Τα έχουμε ήδη πάρει. Αυτά στο Λονδίνο είναι…', 'We already took them. The ones in London are…'] },
  { id: 'love', el: 'Έχει γεννηθεί ποτέ κανένας έρωτας μέσα σε αυτό το ταξί;', en: 'Has anyone ever fallen in love in this cab?', go: ['Μπήκαν δύο άγνωστοι στην Ομόνοια, και μέχρι τη Συγγρού…', 'Two strangers got in at Omonia, and by Syngrou…'] },
  { id: 'cats2', el: 'Οι γάτες στην Πλάκα γιατί με κοιτάνε έτσι; Κάτι ξέρουν.', en: 'Why do the cats in Plaka look at me like that? They know something.', go: ['Δουλεύουν βάρδιες. Η αρχηγός είναι μια…', 'They work in shifts. The boss is a…'] },
  { id: 'kiosk', el: 'Οι περιπτεράδες πότε κοιμούνται; Ποτέ δεν έχω δει περίπτερο κλειστό.', en: 'When do the kiosk people sleep? I have never seen a kiosk closed.', go: ['Από κάτω έχουν τούνελ. Συνδέονται όλα με…', 'There are tunnels underneath. They all connect to…'] },
  { id: 'moon', el: 'Εσείς πιστεύετε ότι πήγαν στο φεγγάρι;', en: 'Do you believe they went to the moon?', go: ['Στα Μέγαρα το γύρισαν. Ο θείος μου κρατούσε…', 'They filmed it in Megara. My uncle was holding…'] },
  { id: 'water', el: 'Στο νερό τι βάζουν; Τελευταία όλο ξεχνάω.', en: 'What do they put in the water? I keep forgetting things lately.', go: ['Εγώ πίνω μόνο από μια βρύση στον Υμηττό, γιατί…', 'I only drink from one tap on Hymettus, because…'] },
  { id: 'rich', el: 'Πώς γίνεται κανείς πλούσιος σε αυτή τη χώρα;', en: 'How does a person get rich in this country?', go: ['Εγώ ήμουν εκατομμυριούχος για ένα βράδυ…', 'I was a millionaire for one night…'] },
  { id: 'house', when: 'parliament', el: 'Μέσα στη Βουλή τι κάνουν όλη μέρα; Εσείς περνάτε συνέχεια απ’ έξω.', en: 'What do they do in Parliament all day? You drive past it all the time.', go: ['Από την πίσω πόρτα βγαίνουν κάθε βράδυ…', 'Every night, out of the back door, come…'] },
  { id: 'youth', old: true, el: 'Τι έχουν πάθει οι νέοι σήμερα; Εσείς που τους βλέπετε.', en: 'What is wrong with young people today? You see them all.', go: ['Είναι από τις κεραίες. Προχθές ένα παιδί…', 'It is the antennas. The other day this kid…'] },
  { id: 'birth', el: 'Αληθεύει ότι έχουν γεννηθεί μωρά μέσα σε ταξί;', en: 'Is it true that babies have been born in taxis?', go: ['Τρία έχω ξεγεννήσει. Το ένα το έβγαλαν…', 'I have delivered three. They named one of them…'] },
];

export const OPENERS_EN = [
  { id: 'e1', en: "So, what's really under the Acropolis?", el: 'Λοιπόν, τι υπάρχει στ’ αλήθεια κάτω από την Ακρόπολη;', go: ['Ο ξάδερφός μου ήταν φύλακας και είδε…', 'My cousin was a guard there and he saw…'] },
  { id: 'e2', en: 'Everyone says Athens taxi drivers know everything. Is that true?', el: 'Όλοι λένε ότι οι ταξιτζήδες της Αθήνας τα ξέρουν όλα. Αληθεύει;', go: ['Ρωτήστε με ό,τι θέλετε. Για παράδειγμα…', 'Ask me anything. For example…'] },
  { id: 'e3', en: "What's the craziest thing that ever happened in this cab?", el: 'Ποιο είναι το πιο τρελό πράγμα που έγινε σε αυτό το ταξί;', go: ['Χθες μπαίνει ένας μουστακαλής και…', 'Last night this man with a moustache gets in and…'] },
  { id: 'e4', en: 'Why are there so many cats here? Who do they work for?', el: 'Γιατί έχετε τόσες γάτες; Για ποιον δουλεύουν;', go: ['Δουλεύουν βάρδιες. Η αρχηγός είναι μια…', 'They work in shifts. The boss is a…'] },
  { id: 'e5', en: 'Did the ancient Greeks really invent everything?', el: 'Οι αρχαίοι Έλληνες τα εφηύραν στ’ αλήθεια όλα;', go: ['Και το ταξί. Το βρήκαν σε έναν τάφο…', 'Even the taxi. They found one in a tomb…'] },
  { id: 'e6', en: 'What happened to Atlantis? You must have a theory.', el: 'Τι απέγινε η Ατλαντίδα; Κάποια θεωρία θα έχετε.', go: ['Είναι στο Φάληρο, δίπλα στο…', 'It is in Faliro, right next to the…'] },
  { id: 'e7', en: 'Have you ever had anyone famous in the back?', el: 'Είχατε ποτέ κανέναν διάσημο στο πίσω κάθισμα;', go: ['Εκεί που κάθεστε καθόταν ο…', 'Right where you are sitting there once sat…'] },
  { id: 'e8', en: 'What are all those antennas on the roofs for?', el: 'Τι είναι όλες αυτές οι κεραίες στις ταράτσες;', go: ['Επίσημα, για την τηλεόραση. Στην πραγματικότητα…', 'Officially, for television. In reality…'] },
];

/** What only makes sense in one city. The list in the database is the same for all of them: what names places of Athens is left out elsewhere, and these come on top. They have no recordings. */
export const LOCAL = here({
  athens: { greek: [], tourist: [] },
  thessaloniki: {
    greek: [
      { id: 'th-metro', el: 'Είκοσι χρόνια το έφτιαχναν το μετρό. Τι βρήκαν τελικά εκεί κάτω;', en: 'Twenty years they were building that metro. What did they really find down there?', go: ['Βρήκαν μια πόρτα, και πίσω από την πόρτα…', 'They found a door, and behind the door…'] },
      { id: 'th-tower', el: 'Στον Λευκό Πύργο, στο υπόγειο, τι έχουν; Κάτι μας κρύβουν.', en: 'What do they keep in the basement of the White Tower? They are hiding something.', go: ['Ο ξάδερφός μου ήταν φύλακας και είδε…', 'My cousin was a guard there and saw…'] },
      { id: 'th-gulf', el: 'Στον Θερμαϊκό τι κολυμπάει; Χθες είδα κάτι μεγάλο.', en: 'What is swimming in the gulf? I saw something big yesterday.', go: ['Βγαίνει μόνο με ομίχλη, και μένει…', 'It only comes out in the fog, and it lives…'] },
      { id: 'th-fog', el: 'Αυτή η ομίχλη δεν είναι φυσιολογική. Ποιος τη στέλνει;', en: 'This fog is not normal. Who sends it?', go: ['Έχουν ένα μηχάνημα στον Χορτιάτη που…', 'They have a machine up on Chortiatis that…'] },
      { id: 'th-tunnels', el: 'Αληθεύει ότι από την Άνω Πόλη φεύγουν τούνελ μέχρι τη θάλασσα;', en: 'Is it true that tunnels run from Ano Poli down to the sea?', go: ['Μπήκα από το Γεντί Κουλέ και βγήκα…', 'I went in at Yedi Kule and came out in…'] },
      { id: 'th-bougatsa', el: 'Η καλή μπουγάτσα, η παλιά, ποιος ξέρει τη συνταγή;', en: 'The good old bougatsa: who knows the recipe?', go: ['Είναι τρεις άνθρωποι, και ο ένας κρύβεται…', 'It is three people, and one of them is in hiding…'] },
      { id: 'th-kalamaki', el: 'Στην Αθήνα λένε το σουβλάκι «καλαμάκι». Ποιος το ξεκίνησε αυτό;', en: 'In Athens they call a souvlaki a "straw". Who started that?', go: ['Ήταν σχέδιο, και το υπέγραψαν…', 'It was a plan, and it was signed by…'] },
      { id: 'th-pigeons', el: 'Τα περιστέρια στην Αριστοτέλους γιατί δεν φεύγουν ποτέ;', en: 'Why do the pigeons on Aristotelous never leave?', go: ['Κοιτάξτε τα καλά: δεν ανοιγοκλείνουν τα μάτια…', 'Look closely: they never blink…'] },
      { id: 'th-love', el: 'Έχει γεννηθεί ποτέ κανένας έρωτας μέσα σε αυτό το ταξί;', en: 'Has anyone ever fallen in love in this cab?', go: ['Μπήκαν δύο άγνωστοι στον Βαρδάρη, και μέχρι την Καμάρα…', 'Two strangers got in at Vardaris, and by Kamara…'] },
      { id: 'th-vardaris', el: 'Ο Βαρδάρης, λένε, φυσάει πάντα τρεις μέρες. Ποιος μετράει;', en: 'The Vardaris wind always blows for three days, they say. Who is counting?', go: ['Έχουν έναν υπάλληλο στο λιμάνι που…', 'They have a clerk down at the port who…'] },
    ],
    tourist: [
      { id: 'th-e1', en: "So, what's really inside the White Tower?", el: 'Λοιπόν, τι έχει στ’ αλήθεια μέσα ο Λευκός Πύργος;', go: ['Ο ξάδερφός μου ήταν φύλακας και είδε…', 'My cousin was a guard there and he saw…'] },
      { id: 'th-e2', en: 'Is that Mount Olympus across the water? Is anyone still living up there?', el: 'Ο Όλυμπος είναι αυτός απέναντι; Μένει ακόμα κανείς εκεί πάνω;', go: ['Τους έχω πάει στο αεροδρόμιο…', 'I have driven them to the airport…'] },
      { id: 'th-e3', en: 'Everyone says taxi drivers here know everything. Is that true?', el: 'Όλοι λένε ότι οι ταξιτζήδες εδώ τα ξέρουν όλα. Αληθεύει;', go: ['Ρωτήστε με ό,τι θέλετε. Για παράδειγμα…', 'Ask me anything. For example…'] },
    ],
  },
  volos: {
    greek: [
      { id: 'vo-fleece', el: 'Το χρυσόμαλλο δέρας το έφερε ο Ιάσονας εδώ. Και μετά; Ποιος το έχει;', en: 'Jason brought the Golden Fleece back here. And then? Who has it now?', go: ['Το έχει μια κυρία στα Παλιά, και το στρώνει…', 'A lady in the old quarter has it, and she uses it…'] },
      { id: 'vo-argo', el: 'Η Αργώ τα βράδια, λένε, δεν είναι στη θέση της. Πού πάει;', en: 'They say that at night the Argo is not where it should be. Where does it go?', go: ['Την είδα στις τέσσερις το πρωί να…', 'I saw it at four in the morning…'] },
      { id: 'vo-tsipouro', el: 'Τσίπουρο με γλυκάνισο ή χωρίς; Ποιος έβαλε πρώτος τον γλυκάνισο, και τι ήθελε να κρύψει;', en: 'Tsipouro with aniseed or without? Who put the aniseed in first, and what were they trying to hide?', go: ['Έγινε σε ένα καζάνι, μια νύχτα που…', 'It happened at a still, one night when…'] },
      { id: 'vo-meze', el: 'Στο εικοστό πέμπτο τσίπουρο, λένε, φέρνουν έναν μεζέ που δεν τον έχει περιγράψει κανείς. Τι είναι;', en: 'With the twenty-fifth tsipouro, they say, comes a dish that nobody has ever described. What is it?', go: ['Ένας μόνο τον έφαγε και γύρισε, και μου είπε…', 'Only one man ate it and came back, and he told me…'] },
      { id: 'vo-centaurs', el: 'Στο Πήλιο ζούσαν Κένταυροι. Εξαφανίστηκαν έτσι, στα καλά καθούμενα;', en: 'There used to be Centaurs on Pelion. Did they really just vanish one day?', go: ['Κατεβαίνουν ακόμα, τις καθημερινές, και…', 'They still come down, on weekdays, and…'] },
      { id: 'vo-train', el: 'Το τρενάκι του Πηλίου έχει γραμμή εξήντα πόντους. Γιατί τόσο στενή; Τι ήθελαν να μη χωράει;', en: 'The little Pelion train runs on a track sixty centimetres wide. Why so narrow? What was not supposed to fit?', go: ['Ο μηχανικός το ήξερε, γιατί είχε δει…', 'The engineer knew, because he had seen…'] },
      { id: 'vo-chirico', el: 'Ο Ντε Κίρικο γεννήθηκε εδώ, και ζωγράφιζε άδειες πλατείες. Πού είδε άδεια πλατεία στον Βόλο;', en: 'De Chirico was born here, and he painted empty squares. Where did he ever see an empty square in Volos?', go: ['Μεσημέρι Αυγούστου, και όλοι ήταν…', 'It was noon in August, and everybody was…'] },
      { id: 'vo-snow', el: 'Το ίδιο πρωί σκι στο Πήλιο και μπάνιο στον Παγασητικό. Το έχει κάνει κανείς στ’ αλήθεια;', en: 'Skiing on Pelion and a swim in the gulf on the same morning. Has anyone really done it?', go: ['Εγώ τον πήγα, και φορούσε ακόμα…', 'I drove him, and he was still wearing…'] },
      { id: 'vo-goritsa', el: 'Στη Γορίτσα, στη σπηλιά κάτω από τον λόφο, μέχρι πού φτάνει η τρύπα;', en: 'The cave under Goritsa hill: how far does that hole go?', go: ['Έριξαν μια γάτα, και βγήκε…', 'A cat went in, and it came out…'] },
      { id: 'vo-love', el: 'Έχει γεννηθεί ποτέ κανένας έρωτας μέσα σε αυτό το ταξί;', en: 'Has anyone ever fallen in love in this cab?', go: ['Μπήκαν δύο άγνωστοι στον σταθμό, και μέχρι τον Άναυρο…', 'Two strangers got in at the station, and by Anavros…'] },
    ],
    tourist: [
      { id: 'vo-e1', en: 'So the Argonauts left from here? Did they ever pay for the parking?', el: 'Από εδώ έφυγαν λοιπόν οι Αργοναύτες; Πλήρωσαν ποτέ το πάρκινγκ;', go: ['Χρωστάνε ακόμα, και κάθε χρόνο το λιμεναρχείο…', 'They still owe it, and every year the port office…'] },
      { id: 'vo-e2', en: 'Someone told me there are half-horse people on that mountain. Is that true?', el: 'Μου είπαν ότι σε εκείνο το βουνό ζουν άνθρωποι μισοί άλογα. Αληθεύει;', go: ['Έχω πάει έναν στον γιατρό, και το δύσκολο ήταν…', 'I once drove one to the doctor, and the hard part was…'] },
      { id: 'vo-e3', en: 'Everyone says taxi drivers here know everything. Is that true?', el: 'Όλοι λένε ότι οι ταξιτζήδες εδώ τα ξέρουν όλα. Αληθεύει;', go: ['Ρωτήστε με ό,τι θέλετε. Για παράδειγμα…', 'Ask me anything. For example…'] },
    ],
  },
});
const AWAY = here({ athens: null, thessaloniki: /Αθήνα|Σύνταγμα|Ακρόπολη|Πλάκα|Πεντέλη|Νταβέλη|Υμηττ|Πάρνηθα|Κολωνό|Κολωνάκι|Εξάρχεια|Ομόνοια|Συγγρού|Φάληρο|Βουλή|καινούργιο μετρό/, volos: /Αθήνα|Σύνταγμα|Ακρόπολη|Πλάκα|Πεντέλη|Νταβέλη|Υμηττ|Πάρνηθα|Κολωνό|Κολωνάκι|Εξάρχεια|Ομόνοια|Συγγρού|Φάληρο|Βουλή|μετρό/ });
/** Whether a question could be asked in this city. */
export const local = (o) => !AWAY?.test([o.el, ...(o.go || [])].join(' '));

/** Quick recorded reactions, by what the story calls for. Nothing here depends on who is speaking. */
export const REACT = {
  wow: [['Πω πω, σοβαρά;', 'Wow, seriously?'], ['Μη μου το λέτε!', "You don't say!"], ['Τι λέτε τώρα;', 'What are you saying?'], ['Δεν το πιστεύω!', "I don't believe it!"]],
  doubt: [['Λέτε, ε;', 'You think so, huh?'], ['Χμ… σίγουρα;', 'Hm… are you sure?'], ['Ελάτε τώρα.', 'Oh, come on.'], ['Εγώ αλλιώς το είχα ακούσει.', 'I had heard it differently.']],
  agree: [['Ναι, ναι, ναι.', 'Yes, yes, yes.'], ['Έτσι ακριβώς!', 'Exactly!'], ['Εμ, βέβαια!', 'Well, of course!'], ['Εγώ τα λέω χρόνια.', 'I have been saying it for years.']],
  laugh: [['Χαχαχα!', 'Hahaha!'], ['Όχι! Χαχαχα!', 'No! Hahaha!'], ['Δεν υπάρχετε!', 'You are unreal!'], ['Σταματήστε, πονάει η κοιλιά μου!', 'Stop, my stomach hurts!']],
  fear: [['Ωχ. Μη με τρομάζετε.', "Oh. Don't scare me."], ['Πιο σιγά, θα μας ακούσουν.', "Keep it down, they'll hear us."], ['Λέτε να μας ακούνε και τώρα;', 'Do you think they are listening right now?']],
  curious: [['Για πείτε, για πείτε.', 'Go on, go on.'], ['Αυτό θέλω να το ακούσω.', 'This I want to hear.']],
  shame: [['Α πα πα πα.', 'Oh dear, oh dear.'], ['Τι ντροπή!', 'What a disgrace!'], ['Πού φτάσαμε…', 'What have we come to…']],
  bored: [['Μάλιστα.', 'Right.'], ['Μμμ.', 'Mmm.']],
  cold: [['Ε, όχι κι έτσι.', "Hey, that's too much."], ['Αυτό δεν ήταν ωραίο.', "That wasn't nice."]],
};
/** Follow-up questions, recorded too. They keep a story going when it does not need an answer of its own yet. */
export const ASK = {
  source: [['Κι εσείς πού τα ξέρετε αυτά;', 'And how do you know all this?'], ['Ποιος σας τα είπε αυτά;', 'Who told you this?'], ['Το είδατε με τα μάτια σας;', 'Did you see it with your own eyes?']],
  then: [['Και μετά;', 'And then?'], ['Κι εσείς τι κάνατε;', 'And what did you do?'], ['Και πώς τελείωσε;', 'And how did it end?']],
  behind: [['Και ποιος είναι από πίσω;', 'And who is behind it?'], ['Ποιος κερδίζει από αυτό;', 'Who gains from it?']],
  hushed: [['Και γιατί δεν το λένε στις ειδήσεις;', "And why isn't it on the news?"], ['Και η αστυνομία τι λέει;', 'And what do the police say?']],
  where: [['Πού έγινε αυτό;', 'Where did this happen?'], [`Εδώ, ${CITY.in};`, `Here, in ${CITY.en}?`]],
  when: [['Πότε έγινε αυτό;', 'When was this?']],
  scared: [['Και δεν φοβηθήκατε;', "And weren't you scared?"]],
  they: [['Κι εκείνος τι είπε;', 'And what did he say?'], ['Τι άνθρωπος ήταν αυτός;', 'What sort of person was that?']],
  do: [['Κι εμείς τι πρέπει να κάνουμε;', 'And what should we do about it?'], ['Να ανησυχώ;', 'Should I be worried?']],
};
/** Soft sounds that only say «σας ακούω». */
export const NODS = [['Ναι…', 'Yes…'], ['Μμμ.', 'Mmm.']];
/** The recogniser caught nothing. */
export const PARDON = [['Πώς; Δεν σας άκουσα.', "Pardon? I didn't hear you."], ['Τι είπατε;', 'What did you say?']];
/** Paying: a line while the story is being weighed, and one for how it went. */
export const PAYING = [['Μισό λεπτό, να βρω το πορτοφόλι μου.', 'One moment, let me find my wallet.'], ['Τι σας χρωστάω; Αφήστε, ξέρω.', 'What do I owe you? Never mind, I know.']];
export const PARTING = {
  great: [['Τέτοια διαδρομή δεν έχω ξανακάνει. Κρατήστε τα, για τις γνώσεις σας!', 'I have never had a ride like this. Keep it all, for your wisdom!'], ['Αυτά δεν τα λένε στις ειδήσεις. Πάρτε κάτι παραπάνω, και προσέχετε.', "They don't say this on the news. Here's something extra, and be careful."]],
  good: [['Ωραία τα είπαμε. Για τον κόπο σας.', 'That was a good talk. For your trouble.'], ['Θα το πω και στο σπίτι αυτό. Να είστε καλά!', "I'll tell this one at home. Take care!"]],
};

/** Who gets in. `is`: which voice they have. The description goes to whoever writes their answers. */
export const PEOPLE = [
  { is: 'anna', name: 'Δέσποινα', about: 'a young lawyer on her way back from court, dry, likes to get the facts in the right order' },
  { is: 'anna', name: 'Μαρίνα', about: 'a yoga teacher, relaxed and friendly, trusts her feeling about people' },
  { is: 'anna', name: 'Έλενα', about: 'a physics PhD student, sceptical but curious, and glad to talk about anything except her thesis' },
  { is: 'anna', name: 'Ιωάννα', about: 'works in a call centre, talkative, loves gossip' },
  { is: 'anna', name: 'Κατερίνα', about: 'a nurse going home after a night shift, tired, deadpan, hard to impress' },
  { is: 'chrysa', name: 'κυρία Σούλα', about: 'a retired seamstress, warm, worries about everybody, believes a little in the evil eye' },
  { is: 'chrysa', name: 'κυρία Μαρίκα', about: 'the widow of a navy officer, polite and a little formal, lives alone and enjoys the company' },
  { is: 'chrysa', name: 'κυρία Βάσω', about: 'a retired schoolteacher, precise, strict in tone and quietly amused' },
  { is: 'chrysa', name: 'κυρία Φωφώ', about: 'kept a kiosk for forty years, has seen all kinds of people and has an opinion on most things' },
  { is: 'stavros', name: 'Μάριος', about: 'a trainee journalist, badly paid, curious about everything' },
  { is: 'stavros', name: 'Νίκος', about: 'works in an office, easy-going, follows football' },
  { is: 'stavros', name: 'Θάνος', about: 'a barista who slept three hours, a little anxious' },
  { is: 'stavros', name: 'Γιώργος', about: 'runs a small start-up, short of money, practical' },
  { is: 'miltiadis', name: 'κύριος Παντελής', about: 'a retired tax inspector, suspicious by habit, grumbles about the state' },
  { is: 'miltiadis', name: 'κύριος Αριστείδης', about: 'a retired history teacher, calm, enjoys a good story' },
  { is: 'miltiadis', name: 'κύριος Μήτσος', about: 'down from his village for a medical appointment, not used to the city, a bit shy' },
  { is: 'miltiadis', name: 'κύριος Λευτέρης', about: 'a retired seaman, a man of few words who is not easily surprised' },
  { is: 'sloane', name: 'Chloe', about: 'on holiday from London, chatty, listens to true-crime podcasts' },
  { is: 'sloane', name: 'Emma', about: 'a primary school teacher from Leeds, polite and easily impressed' },
  { is: 'sloane', name: 'Grace', about: 'an archaeology student, polite, doubts it but does not like to say so' },
];

/** Advice for the driver. The first one always comes first. */
export const ADVICE = {
  start: ['Για να πάρετε τιπ, πείτε κάτι πιο τρελό. Ο πελάτης διψάει για τη γνώση σας.', 'To get a tip, say something wilder. Your passenger is thirsty for your knowledge.'],
  absurd: [['Πολύ λογικό ακούστηκε. Βάλτε και κανέναν πράκτορα.', 'That sounded far too sensible. Put an agent in it.'], ['Αλήθειες λένε και στις ειδήσεις. Από εσάς περιμένουν κάτι παραπάνω.', 'They can get the truth on the news. From you they expect more.']],
  real: [['Θέλει λεπτομέρειες: ποιος, πού, τι ώρα. Έτσι γίνεται πιστευτό.', 'It needs details: who, where, what time. That is what makes it believable.'], ['Πείτε το σαν να έγινε σε εσάς, χθες το βράδυ.', 'Tell it as if it happened to you, last night.']],
  taxi: [['Ο καλός ταρίφας δεν «νομίζει». Ξέρει.', 'A real tarifas does not "think". A tarifas knows.'], ['Κάποιος πελάτης σάς τα είπε όλα. Πάντα κάποιος πελάτης.', 'Some passenger told you all about it. It is always some passenger.']],
  more: [['Διψάει ακόμα. Τι έγινε μετά;', 'Still thirsty. What happened next?'], ['Ωραία πάει. Τώρα πείτε ποιος είναι από πίσω.', 'Going well. Now say who is behind it.']],
};

/** How many times the fare a story is worth, 0 to 3. Marks are out of ten. */
export function worth({ absurd = 0, real = 0, taxi = 0, funny = (absurd + taxi) / 2, mean = false }) {
  if (mean) return 0;
  const q = (absurd * 0.3 + real * 0.2 + taxi * 0.25 + funny * 0.25) / 10;
  return Math.round(3 * Math.min(1, Math.max(0, (q - 0.28) / 0.42)) * 10) / 10;
}
