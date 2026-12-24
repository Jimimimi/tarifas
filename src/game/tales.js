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
  patras: {
    greek: [
      { id: 'pa-carnival', el: 'Το καρναβάλι ποιος το πληρώνει τελικά; Τόσα άρματα, τόση σοκολάτα.', en: 'Who really pays for the carnival? All those floats, all that chocolate.', go: ['Ο Βασιλιάς Καρνάβαλος δεν είναι από χαρτί. Είναι…', 'The Carnival King is not made of paper. He is…'] },
      { id: 'pa-bridge', el: 'Η Γέφυρα, λένε, κουνιέται επίτηδες. Εσείς τι έχετε δει εκεί;', en: 'They say the Bridge sways on purpose. What have you seen up there?', go: ['Κάτω από τον τρίτο πυλώνα έχουν…', 'Under the third pylon they keep…'] },
      { id: 'pa-andrew', el: 'Στον Άγιο Ανδρέα, κάτω από τον τρούλο, τι κρύβουν;', en: 'What are they hiding in Agios Andreas, under the dome?', go: ['Ο ξάδερφός μου ήταν νεωκόρος και είδε…', 'My cousin was a sexton there and saw…'] },
      { id: 'pa-train', el: 'Το τρένο από την Αθήνα πότε θα φτάσει; Το περιμένω από παιδί.', en: 'When will the train from Athens get here? I have been waiting since I was a child.', go: ['Έφτασε ένα βράδυ, κρυφά, και μέσα ήταν…', 'It came one night, in secret, and inside it was…'] },
      { id: 'pa-castle', el: 'Αληθεύει ότι από το Κάστρο φεύγει τούνελ μέχρι τη θάλασσα;', en: 'Is it true that a tunnel runs from the castle down to the sea?', go: ['Μπήκα από το πηγάδι και βγήκα…', 'I went in through the well and came out in…'] },
      { id: 'pa-patrinella', el: 'Η Πατρινέλλα, το στοιχειό του Κάστρου, βγαίνει ακόμα τα βράδια;', en: 'Patrinella, the ghost of the castle: does she still come out at night?', go: ['Την πήρα κούρσα μια φορά, και μου είπε…', 'I had her as a fare once, and she told me…'] },
      { id: 'pa-wine', el: 'Η καλή Μαυροδάφνη, η παλιά, πού είναι; Αυτή που πίνουμε δεν είναι η ίδια.', en: 'Where is the good old Mavrodaphne? What we drink now is not the same.', go: ['Έχουν ένα βαρέλι κλειδωμένο, και το κλειδί…', 'They have one barrel locked away, and the key…'] },
      { id: 'pa-ferry', el: 'Στα καράβια για Ιταλία τι περνάει τη νύχτα; Κάτι θα έχετε ακούσει.', en: 'What goes over at night on the ferries to Italy? You must have heard something.', go: ['Χθες μπαίνει ένας μουστακαλής και…', 'Last night this man with a moustache gets in and…'] },
      { id: 'pa-love', el: 'Έχει γεννηθεί ποτέ κανένας έρωτας μέσα σε αυτό το ταξί;', en: 'Has anyone ever fallen in love in this cab?', go: ['Μπήκαν δύο άγνωστοι στα Ψηλαλώνια, και μέχρι το Ρίο…', 'Two strangers got in at Psilalonia, and by Rio…'] },
      { id: 'pa-rain', el: 'Γιατί βρέχει στην Πάτρα πιο πολύ απ’ ό,τι στην Αθήνα; Ποιος το κανόνισε;', en: 'Why does it rain more in Patras than in Athens? Who arranged that?', go: ['Έχουν ένα μηχάνημα στο Παναχαϊκό που…', 'They have a machine up on Panachaiko that…'] },
    ],
    tourist: [
      { id: 'pa-e1', en: 'That bridge is enormous. How deep does it go down?', el: 'Αυτή η γέφυρα είναι τεράστια. Πόσο βαθιά φτάνει;', go: ['Οι δύτες δεν βρήκαν ποτέ τον πάτο, αλλά…', 'The divers never found the bottom, but…'] },
      { id: 'pa-e2', en: 'We are off the ferry from Italy. What must we not miss in Patras?', el: 'Κατεβήκαμε από το πλοίο της Ιταλίας. Τι δεν πρέπει να χάσουμε στην Πάτρα;', go: ['Δεν το λένε οι οδηγοί, αλλά πίσω από…', 'The guidebooks do not say, but behind…'] },
      { id: 'pa-e3', en: 'Everyone says taxi drivers here know everything. Is that true?', el: 'Όλοι λένε ότι οι ταξιτζήδες εδώ τα ξέρουν όλα. Αληθεύει;', go: ['Ρωτήστε με ό,τι θέλετε. Για παράδειγμα…', 'Ask me anything. For example…'] },
    ],
  },
  heraklion: {
    greek: [
      { id: 'he-minotaur', el: 'Ο Μινώταυρος, στην Κνωσό, τι απέγινε στ’ αλήθεια; Εγώ δεν το πιστεύω το παραμύθι.', en: 'What really became of the Minotaur at Knossos? I do not buy the fairy tale.', go: ['Τον έχω πάρει κούρσα. Κατέβηκε στο…', 'I have had him in this cab. He got out at…'] },
      { id: 'he-koules', el: 'Στον Κούλε λένε πως έχει μια πόρτα που δεν άνοιξε ποτέ. Τι φυλάνε εκεί;', en: 'They say there is a door in the Koules that has never been opened. What do they keep in there?', go: ['Την άνοιξε ο κουμπάρος μου, και μέσα…', 'My best man opened it, and inside…'] },
      { id: 'he-lions', el: 'Τα λιοντάρια στην κρήνη, τη νύχτα, αλλάζουν θέση. Το έχετε προσέξει;', en: 'The lions on the fountain change places at night. Have you noticed?', go: ['Μια φορά έλειπε το ένα. Το βρήκαν…', 'Once one of them was missing. They found it…'] },
      { id: 'he-disc', el: 'Τον Δίσκο της Φαιστού δεν τον έχει διαβάσει κανείς. Εσείς τι λέτε να γράφει;', en: 'Nobody has ever read the Phaistos Disc. What do you think it says?', go: ['Είναι απόδειξη ταξί. Γράφει…', 'It is a taxi receipt. It says…'] },
      { id: 'he-raki', el: 'Η καλή ρακή, η αληθινή, από πού έρχεται; Κάποιος θα ξέρει.', en: 'The good raki, the real one: where does it come from? Somebody must know.', go: ['Από ένα καζάνι στον Ψηλορείτη, που το προσέχει…', 'From a still up on Psiloritis, and the one who guards it…'] },
      { id: 'he-tunnels', el: 'Κάτω από τα τείχη, λένε, έχει στοές που βγάζουν στη θάλασσα. Αληθεύει;', en: 'Under the walls, they say, there are tunnels that come out at the sea. Is it true?', go: ['Μπήκα από τον Μαρτινέγκο και βγήκα…', 'I went in at Martinengo and came out in…'] },
      { id: 'he-airport', el: 'Τόσα αεροπλάνα πάνω από τα σπίτια μας. Όλα τουρίστες φέρνουν, λέτε;', en: 'So many planes over our roofs. Do you think they all bring tourists?', go: ['Το ένα στα πέντε είναι άδειο, και μέσα έχει…', 'One in five is empty, and what it carries is…'] },
      { id: 'he-dia', el: 'Η Ντία, το νησί απέναντι, μοιάζει με δράκο που κοιμάται. Κι αν κοιμάται;', en: 'Dia, the island over there, looks like a sleeping dragon. What if it is asleep?', go: ['Το ’56 γύρισε πλευρό, και από τότε…', 'In fifty-six it turned over, and ever since…'] },
      { id: 'he-goats', el: 'Τα κρι-κρι, άκουσα, κατεβαίνουν τη νύχτα στην πόλη. Τα έχετε δει;', en: 'I heard the kri-kri goats come down to the city at night. Have you seen them?', go: ['Ένα μου έκανε σήμα στην πλατεία Ελευθερίας…', 'One of them hailed me on Eleftherias Square…'] },
      { id: 'he-bougatsa', el: 'Στα Λιοντάρια τρώνε μπουγάτσα εκατό χρόνια. Τι βάζουν μέσα και δεν το λένε;', en: 'They have been eating bougatsa at Lions Square for a hundred years. What do they put in it that they will not tell?', go: ['Το ξέρουν δύο αδέρφια που δεν μιλιούνται…', 'Two brothers know, and they are not on speaking terms…'] },
    ],
    tourist: [
      { id: 'he-e1', en: 'Is the labyrinth still there? Could one get lost in it?', el: 'Υπάρχει ακόμα ο λαβύρινθος; Μπορεί να χαθεί κανείς μέσα;', go: ['Τον έκαναν δρόμους. Είμαστε μέσα τώρα…', 'They made streets of it. We are in it right now…'] },
      { id: 'he-e2', en: 'Why does everybody here give us raki? What do they want?', el: 'Γιατί μας κερνάνε όλοι ρακή εδώ; Τι θέλουν;', go: ['Είναι δοκιμασία. Στο τρίτο ποτήρι…', 'It is a test. At the third glass…'] },
      { id: 'he-e3', en: 'Everyone says Cretans live to be a hundred. How do they do it?', el: 'Λένε ότι οι Κρητικοί ζουν εκατό χρόνια. Πώς το κάνουν;', go: ['Ο παππούς μου είναι εκατόν δώδεκα, και κάθε πρωί…', 'My grandfather is a hundred and twelve, and every morning…'] },
    ],
  },
  larissa: {
    greek: [
      { id: 'la-heat', el: 'Σαράντα πέντε βαθμοί το καλοκαίρι. Ποιος το ρυθμίζει το θερμόμετρο εδώ;', en: 'Forty-five degrees in summer. Who sets the thermostat in this town?', go: ['Έχουν έναν φούρνο κάτω από τον κάμπο, και τον ανάβει…', 'They have an oven under the plain, and it is lit by…'] },
      { id: 'la-horse', el: 'Ο Βουκεφάλας, λένε, ήταν Θεσσαλός. Τι απέγιναν τα εγγόνια του;', en: 'Bucephalus was from Thessaly, they say. What became of his grandchildren?', go: ['Το ένα δουλεύει ακόμα, στη λαϊκή…', 'One of them still works, at the street market…'] },
      { id: 'la-hippocrates', el: 'Ο Ιπποκράτης πέθανε εδώ στη Λάρισα. Από τι όμως; Γιατί δεν το λένε;', en: 'Hippocrates died here in Larissa. But of what? Why does nobody say?', go: ['Δεν πήγε στον γιατρό, γιατί…', 'He would not see a doctor, because…'] },
      { id: 'la-river', el: 'Στον Πηνειό, κάτω από τη γέφυρα, τι φως είναι αυτό τα βράδια;', en: 'What is that light in the Pineios at night, under the bridge?', go: ['Είναι ένα γατόψαρο, αλλά όχι σαν τα άλλα…', 'It is a catfish, but not like the others…'] },
      { id: 'la-theatre', el: 'Πόσα χρόνια είχαμε σπίτια πάνω στο αρχαίο θέατρο; Κανείς δεν κατάλαβε τίποτα;', en: 'How many years did we have houses on top of the ancient theatre? Did nobody notice?', go: ['Μια κυρία άκουγε χειροκροτήματα από το υπόγειο…', 'One lady kept hearing applause from her basement…'] },
      { id: 'la-coffee', el: 'Όλη μέρα γεμάτες οι καφετέριες. Ποιος δουλεύει σε αυτή την πόλη;', en: 'The cafes are full all day. Who does the work in this town?', go: ['Είναι μυστική υπηρεσία, και ο φραπές είναι…', 'It is a secret service, and the frappé is…'] },
      { id: 'la-halva', el: 'Ο σαπουνέ χαλβάς πώς γίνεται; Κάτι βάζουν και δεν το λένε.', en: 'That jelly halva from Farsala, how is it made? They put something in it and will not say.', go: ['Ο θείος μου είδε το καζάνι, και μέσα είχε…', 'My uncle saw the cauldron, and in it was…'] },
      { id: 'la-flat', el: 'Γιατί είναι τόσο ίσιος ο κάμπος; Αυτό δεν γίνεται μόνο του.', en: 'Why is the plain so flat? That does not happen by itself.', go: ['Τον σιδέρωσαν το χίλια εννιακόσια…', 'It was ironed, in nineteen hundred and…'] },
      { id: 'la-storks', el: 'Οι πελαργοί στον κάμπο κάθε χρόνο οι ίδιοι είναι; Τους έχει ρωτήσει κανείς;', en: 'Are the storks of the plain the same ones every year? Has anyone asked them?', go: ['Έχουν δακτυλίδι στο πόδι, και αν το διαβάσεις…', 'They wear a ring on one leg, and if you read it…'] },
      { id: 'la-love', el: 'Έχει γεννηθεί ποτέ κανένας έρωτας μέσα σε αυτό το ταξί;', en: 'Has anyone ever fallen in love in this cab?', go: ['Μπήκαν δύο άγνωστοι στο Αλκαζάρ, και μέχρι την Κεντρική πλατεία…', 'Two strangers got in at Alkazar, and by the central square…'] },
    ],
    tourist: [
      { id: 'la-e1', en: 'Is Achilles really from around here? Does he have relatives?', el: 'Ο Αχιλλέας είναι στ’ αλήθεια από εδώ; Έχει συγγενείς;', go: ['Ο ένας είναι οδοντίατρος, και η φτέρνα του…', 'One of them is a dentist, and his heel…'] },
      { id: 'la-e2', en: 'Is that Mount Olympus over there? Is anyone still living up there?', el: 'Ο Όλυμπος είναι αυτός εκεί; Μένει ακόμα κανείς εκεί πάνω;', go: ['Κατεβαίνουν κάθε Τετάρτη για τη λαϊκή…', 'They come down every Wednesday for the market…'] },
      { id: 'la-e3', en: 'Everyone says taxi drivers here know everything. Is that true?', el: 'Όλοι λένε ότι οι ταξιτζήδες εδώ τα ξέρουν όλα. Αληθεύει;', go: ['Ρωτήστε με ό,τι θέλετε. Για παράδειγμα…', 'Ask me anything. For example…'] },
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
  ioannina: {
    greek: [
      { id: 'io-lake', el: 'Τι κολυμπάει στη λίμνη; Χθες είδα κάτι μεγάλο, και δεν ήταν χέλι.', en: 'What is swimming in the lake? I saw something big yesterday, and it was no eel.', go: ['Βγαίνει μόνο με ομίχλη, και μένει…', 'It only comes out in the fog, and it lives…'] },
      { id: 'io-treasure', el: 'Ο θησαυρός του Αλή Πασά πού είναι; Κάποιος θα ξέρει.', en: "Where is Ali Pasha's treasure? Somebody must know.", go: ['Τον έχουν βρει, αλλά τον έκρυψαν ξανά…', 'They have found it, but they hid it again…'] },
      { id: 'io-tunnels', el: 'Αληθεύει ότι κάτω από το Κάστρο φεύγουν τούνελ μέχρι το Νησί;', en: 'Is it true that tunnels run from under the Castle to the Island?', go: ['Μπήκα από το Ιτς Καλέ και βγήκα…', 'I went in at Its Kale and came out in…'] },
      { id: 'io-fog', el: 'Αυτή η ομίχλη δεν είναι φυσιολογική. Ποιος τη στέλνει;', en: 'This fog is not normal. Who sends it?', go: ['Έχουν ένα μηχάνημα στο Μιτσικέλι που…', 'They have a machine up on Mitsikeli that…'] },
      { id: 'io-rain', el: 'Γιατί βρέχει τόσο πολύ εδώ; Σε άλλους τόπους δεν βρέχει έτσι.', en: 'Why does it rain so much here? It does not rain like this in other places.', go: ['Έχουμε υπογράψει ένα χαρτί, από το…', 'We signed a paper, back in…'] },
      { id: 'io-frosini', el: 'Την κυρα-Φροσύνη την είδατε ποτέ, νύχτα, στη λίμνη;', en: 'Have you ever seen Kyra Frosini, at night, on the lake?', go: ['Μια φορά μου έκανε σήμα να σταματήσω…', 'Once she waved for me to stop…'] },
      { id: 'io-name', el: 'Ποιος Ιωάννης; Από ποιον πήραν το όνομα τα Γιάννενα;', en: 'Which John? Who is Ioannina named after?', go: ['Ήταν δύο, και μάλωναν για…', 'There were two of them, and they fought over…'] },
      { id: 'io-frogs', el: 'Τα βατράχια της λίμνης γιατί σταματάνε όλα μαζί; Ποιος κάνει νόημα;', en: 'Why do the frogs of the lake all stop at once? Who gives the sign?', go: ['Έχουν μαέστρο, και μένει…', 'They have a conductor, and he lives…'] },
      { id: 'io-love', el: 'Έχει γεννηθεί ποτέ κανένας έρωτας μέσα σε αυτό το ταξί;', en: 'Has anyone ever fallen in love in this cab?', go: ['Μπήκαν δύο άγνωστοι στο Ρολόι, και μέχρι τον Μώλο…', 'Two strangers got in at the clock tower, and by the lakefront…'] },
    ],
    tourist: [
      { id: 'io-e1', en: 'Who was Ali Pasha, really?', el: 'Ποιος ήταν στ’ αλήθεια ο Αλή Πασάς;', go: ['Ο προπάππους μου του έφτιαχνε τον καφέ, και έλεγε…', 'My great-grandfather made his coffee, and he used to say…'] },
      { id: 'io-e2', en: 'Why does the island have no name?', el: 'Γιατί δεν έχει όνομα το νησί;', go: ['Είχε, αλλά το έχασε σε ένα στοίχημα…', 'It had one, but it lost it in a bet…'] },
      { id: 'io-e3', en: 'Everyone says taxi drivers here know everything. Is that true?', el: 'Όλοι λένε ότι οι ταξιτζήδες εδώ τα ξέρουν όλα. Αληθεύει;', go: ['Ρωτήστε με ό,τι θέλετε. Για παράδειγμα…', 'Ask me anything. For example…'] },
    ],
  },
  chalcis: {
    greek: [
      { id: 'ch-waters', el: 'Τα τρελά νερά, γιατί αλλάζουν στ’ αλήθεια; Αυτά με τη σελήνη δεν τα πιστεύω.', en: 'The mad waters: why do they really turn? I do not believe that business with the moon.', go: ['Κάτω από τη γέφυρα έχουν μια βρύση, και την ανοίγει…', 'There is a tap under the bridge, and the one who opens it…'] },
      { id: 'ch-aristotle', el: 'Ο Αριστοτέλης, λένε, έπεσε στον Εύριπο επειδή δεν τον καταλάβαινε. Αληθεύει;', en: 'They say Aristotle threw himself into the Euripus because he could not explain it. Is that true?', go: ['Δεν έπεσε. Τον είδανε μετά από χρόνια στην Αρτάκη…', 'He did not. Years later they saw him in Artaki…'] },
      { id: 'ch-bridge', el: 'Η παλιά γέφυρα ανοίγει μόνο τη νύχτα. Τι περνάνε από κάτω και δεν θέλουν να το δούμε;', en: 'The old bridge only opens at night. What are they taking through that we should not see?', go: ['Ο χειριστής είναι φίλος μου, και ένα βράδυ…', 'The man at the controls is a friend of mine, and one night…'] },
      { id: 'ch-cables', el: 'Τα καλώδια στην ψηλή γέφυρα τα μετρήσατε ποτέ; Λένε ότι λείπει ένα.', en: 'Have you ever counted the cables of the high bridge? They say one is missing.', go: ['Δεν λείπει. Το έχει στην αυλή του ένας…', 'It is not missing. A man has it in his yard…'] },
      { id: 'ch-redhouse', el: 'Στο Κόκκινο Σπίτι ανάβει φως τα βράδια. Ποιος μένει εκεί;', en: 'There is a light in the Red House at night. Who lives there?', go: ['Μια κυρία που περιμένει ένα καράβι από το…', 'A lady who has been waiting for a ship since…'] },
      { id: 'ch-island', el: 'Εμείς τώρα είμαστε νησί ή δεν είμαστε; Να ξέρω τι λέω στην εφορία.', en: 'Are we an island or are we not? I need to know what to tell the tax office.', go: ['Μέχρι τις έξι είμαστε. Μετά…', 'Until six we are. After that…'] },
      { id: 'ch-fort', el: 'Στο κάστρο του Καράμπαμπα, από κάτω, έχει τούνελ που βγαίνει απέναντι;', en: 'Is there a tunnel under Karababa castle that comes out on the other side?', go: ['Μπήκα από το κάστρο και βγήκα σε μια ψαροταβέρνα…', 'I went in at the castle and came out in a fish taverna…'] },
      { id: 'ch-train', el: 'Το τρένο φτάνει μέχρι τη γέφυρα και σταματάει. Φοβάται να περάσει;', en: 'The train comes as far as the bridge and stops. Is it afraid to cross?', go: ['Μια φορά πέρασε, και το βρήκαν…', 'It crossed once, and they found it…'] },
    ],
    tourist: [
      { id: 'ch-e1', en: 'Is it true that the sea here changes direction? Who decides that?', el: 'Αληθεύει ότι η θάλασσα εδώ αλλάζει κατεύθυνση; Ποιος το αποφασίζει;', go: ['Μια επιτροπή. Συνεδριάζει κάθε έξι ώρες…', 'A committee. It meets every six hours…'] },
      { id: 'ch-e2', en: 'Which side is the island and which side is the mainland?', el: 'Ποια μεριά είναι το νησί και ποια η στεριά;', go: ['Εξαρτάται ποιον ρωτάτε. Ο παππούς μου…', 'It depends who you ask. My grandfather…'] },
      { id: 'ch-e3', en: 'Everyone says taxi drivers here know everything. Is that true?', el: 'Όλοι λένε ότι οι ταξιτζήδες εδώ τα ξέρουν όλα. Αληθεύει;', go: ['Ρωτήστε με ό,τι θέλετε. Για παράδειγμα…', 'Ask me anything. For example…'] },
    ],
  },
  serres: {
    greek: [
      { id: 'se-koulas', el: 'Κάτω από τον Κουλά, λένε, υπάρχει τούνελ. Πού βγάζει;', en: 'They say there is a tunnel under Koulas. Where does it come out?', go: ['Ένας κατέβηκε με φακό, και βγήκε…', 'A man went down with a torch, and came out…'] },
      { id: 'se-bougatsa', el: 'Ποιος έφτιαξε την πρώτη μπουγάτσα; Μη μου πείτε Θεσσαλονικιός.', en: 'Who made the first bougatsa? And do not say someone from Thessaloniki.', go: ['Ήταν ένας φούρναρης που ξέχασε…', 'It was a baker who forgot…'] },
      { id: 'se-akanes', el: 'Ο ακανές, λένε, θέλει νερό από ένα μόνο βουνό. Γιατί;', en: 'Akanes, they say, needs water from one mountain only. Why?', go: ['Δοκίμασαν με άλλο νερό, και τότε…', 'They tried with other water, and then…'] },
      { id: 'se-buffalo', el: 'Τα βουβάλια στην Κερκίνη πόσα είναι στ’ αλήθεια; Κάποιος τα μετράει;', en: 'How many buffaloes are there really at Kerkini? Does anyone count them?', go: ['Τα μετράνε, αλλά κάθε βράδυ λείπει ένα, και…', 'They do, but every evening one is missing, and…'] },
      { id: 'se-chain', el: 'Η αλυσίδα από το Ζιντζιρλί τζαμί τι έγινε;', en: 'What became of the chain of the Zincirli mosque?', go: ['Ο παππούς μου την είδε στην Αγορά, και την κρατούσε…', 'My grandfather saw it in the market, and it was held by…'] },
      { id: 'se-track', el: 'Τη νύχτα ακούγονται μηχανές από την πίστα. Ποιος τρέχει τέτοια ώρα;', en: 'You can hear engines from the race track at night. Who races at that hour?', go: ['Είναι ένας με άσπρο κράνος, που κανείς…', 'It is a man in a white helmet, whom nobody…'] },
    ],
    tourist: [
      { id: 'se-e1', en: 'Who was Orestes, and why does he have a tower?', el: 'Ποιος ήταν ο Ορέστης, και γιατί έχει πύργο;', go: ['Ήταν ο πρώτος που δεν πλήρωσε κοινόχρηστα…', 'He was the first man who would not pay his service charge…'] },
      { id: 'se-e2', en: 'What is in that museum with the six domes?', el: 'Τι έχει μέσα εκείνο το μουσείο με τους έξι τρούλους;', go: ['Οι πέντε έχουν αρχαία. Στον έκτο…', 'Five of them have antiquities. In the sixth…'] },
      { id: 'se-e3', en: 'Everyone says taxi drivers here know everything. Is that true?', el: 'Όλοι λένε ότι οι ταξιτζήδες εδώ τα ξέρουν όλα. Αληθεύει;', go: ['Ρωτήστε με ό,τι θέλετε. Για παράδειγμα…', 'Ask me anything. For example…'] },
    ],
  },
  trikala: {
    greek: [
      { id: 'tr-elves', el: 'Τα ξωτικά στον Μύλο, τον υπόλοιπο χρόνο πού μένουν;', en: 'The elves at the Mill: where do they live the rest of the year?', go: ['Τους νοικιάζω εγώ ένα υπόγειο, και κάθε βράδυ…', 'I rent them a basement, and every night…'] },
      { id: 'tr-bus', el: 'Εκείνο το λεωφορείο χωρίς οδηγό που είχαμε, τι απέγινε;', en: 'That bus without a driver we once had, what became of it?', go: ['Έφυγε μόνο του μια νύχτα, και το είδαν…', 'It left by itself one night, and it was seen…'] },
      { id: 'tr-river', el: 'Λένε ότι όποιος πιει νερό από τον Ληθαίο, ξεχνάει. Αληθεύει;', en: 'They say whoever drinks from the Lithaios forgets everything. Is it true?', go: ['Είχα έναν πελάτη που ήπιε ένα ποτήρι και…', 'I had a passenger who drank one glass and…'] },
      { id: 'tr-tunnel', el: 'Από το Φρούριο, λένε, φεύγει μια στοά μέχρι την Καλαμπάκα. Ποιος την κρατάει κλειστή;', en: 'They say a tunnel runs from the fortress to Kalabaka. Who keeps it shut?', go: ['Έχει φύλακα, και τον πληρώνουν…', 'There is a guard, and he is paid by…'] },
      { id: 'tr-clock', el: 'Το ρολόι στο Φρούριο χτες χτύπησε δεκατρείς. Το ακούσατε;', en: 'The clock on the fortress struck thirteen yesterday. Did you hear it?', go: ['Είναι σύνθημα. Όταν χτυπάει δεκατρείς…', 'It is a signal. When it strikes thirteen…'] },
      { id: 'tr-mosque', el: 'Το τζαμί, λένε, το έχτισε ο ίδιος ο Σινάν. Πώς βρέθηκε αυτός εδώ;', en: 'They say Sinan himself built the mosque. How did he end up here?', go: ['Περαστικός ήταν, και του χάλασε…', 'He was passing through, and what broke down was…'] },
      { id: 'tr-asklepios', el: 'Ο Ασκληπιός από δω ήταν. Συνταγές έγραφε;', en: 'Asklepios was from here. Did he write prescriptions?', go: ['Μία μόνο σώζεται, και την έχει…', 'Only one survives, and the man who has it…'] },
      { id: 'tr-bikes', el: 'Τόσα ποδήλατα σε μια πόλη δεν είναι τυχαία. Ποιος τα φέρνει;', en: 'This many bicycles in one town is no accident. Who brings them?', go: ['Έρχονται τη νύχτα, μόνα τους, από…', 'They come at night, by themselves, from…'] },
      { id: 'tr-tsitsanis', el: 'Ο Τσιτσάνης, λένε, άφησε ένα τραγούδι κρυμμένο στα Τρίκαλα. Πού;', en: 'Tsitsanis, they say, left a song hidden in Trikala. Where?', go: ['Στις παλιές φυλακές, πίσω από…', 'In the old prison, behind…'] },
      { id: 'tr-kampos', el: 'Σαράντα δύο βαθμοί το καλοκαίρι, μείον πέντε τον χειμώνα. Ποιος τα ρυθμίζει αυτά;', en: 'Forty-two degrees in summer, minus five in winter. Who sets these things?', go: ['Υπάρχει ένας διακόπτης στον Κόζιακα, και…', 'There is a switch up on Koziakas, and…'] },
    ],
    tourist: [
      { id: 'tr-e1', en: 'How did the monks get up those rocks at Meteora?', el: 'Πώς ανέβηκαν οι μοναχοί σε εκείνα τα βράχια, στα Μετέωρα;', go: ['Με ταξί. Ο παππούς μου είχε…', 'By taxi. My grandfather had…'] },
      { id: 'tr-e2', en: 'Is it true that this town once had buses with no driver?', el: 'Αληθεύει ότι εδώ είχατε λεωφορεία χωρίς οδηγό;', go: ['Οδηγό είχαν, απλώς δεν φαινόταν, γιατί…', 'They had a driver, you just could not see him, because…'] },
      { id: 'tr-e3', en: 'Everyone says taxi drivers here know everything. Is that true?', el: 'Όλοι λένε ότι οι ταξιτζήδες εδώ τα ξέρουν όλα. Αληθεύει;', go: ['Ρωτήστε με ό,τι θέλετε. Για παράδειγμα…', 'Ask me anything. For example…'] },
    ],
  },
  alexandroupoli: {
    greek: [
      { id: 'al-lighthouse', el: 'Ο Φάρος αναβοσβήνει τρεις φορές κάθε δεκαπέντε δευτερόλεπτα. Σε ποιον κάνει σήμα;', en: 'The lighthouse flashes three times every fifteen seconds. Who is it signalling to?', go: ['Απέναντι, στη Σαμοθράκη, κάποιος απαντάει…', 'Across the water, on Samothrace, somebody answers…'] },
      { id: 'al-steps', el: 'Τα σκαλιά του Φάρου λένε πως είναι ενενήντα οκτώ. Εγώ μέτρησα ενενήντα εννιά. Τι έγινε;', en: 'They say the lighthouse has ninety-eight steps. I counted ninety-nine. What happened?', go: ['Το ένα εμφανίζεται μόνο όταν…', 'One of them only appears when…'] },
      { id: 'al-nike', el: 'Η Νίκη της Σαμοθράκης είναι στο Παρίσι χωρίς κεφάλι. Το κεφάλι πού είναι;', en: 'The Winged Victory of Samothrace is in Paris without a head. So where is the head?', go: ['Το έχει ένας ψαράς στο λιμάνι, και…', 'A fisherman down at the port has it, and…'] },
      { id: 'al-dervish', el: 'Δεδέαγατς την έλεγαν παλιά, από έναν δερβίση κάτω από ένα δέντρο. Το δέντρο ποιος το έκοψε;', en: 'This town used to be Dedeagach, after a dervish under a tree. Who cut down the tree?', go: ['Δεν το έκοψαν. Το μετέφεραν νύχτα…', 'They did not cut it down. They moved it at night…'] },
      { id: 'al-streets', el: 'Τόσο ίσιοι δρόμοι σε ελληνική πόλη; Κάτι ήθελαν να περάσουν από εδώ.', en: 'Streets this straight in a Greek town? They wanted to get something through here.', go: ['Τους χάραξαν οι Ρώσοι, και από τη μέση θα περνούσε…', 'The Russians drew them, and down the middle was going to come…'] },
      { id: 'al-train', el: 'Το τρένο για την Κωνσταντινούπολη, λένε, περνάει ακόμα μία φορά τον χρόνο. Αληθεύει;', en: 'The train to Constantinople still comes through once a year, they say. Is it true?', go: ['Τρεις το πρωί, με σβηστά φώτα, και μέσα…', 'Three in the morning, with its lights off, and inside…'] },
      { id: 'al-flamingos', el: 'Τα φλαμίνγκο στο Δέλτα του Έβρου ποιος τα πληρώνει και στέκονται στο ένα πόδι;', en: 'Who pays the flamingos in the Evros delta to stand on one leg?', go: ['Είναι σε βάρδιες. Το άλλο πόδι…', 'They work shifts. The other leg…'] },
      { id: 'al-cyclops', el: 'Στη Μάκρη, στη σπηλιά, έμενε λέει ο Κύκλωπας. Τώρα πού μένει;', en: 'They say the Cyclops lived in the cave at Makri. Where does he live now?', go: ['Τον είχα πελάτη. Κάθισε πίσω, και…', 'I had him in this cab. He sat in the back, and…'] },
      { id: 'al-wind', el: 'Αυτός ο βοριάς κατεβαίνει από τον Έβρο και δεν σταματάει. Ποιος άφησε ανοιχτά;', en: 'This north wind comes down the Evros and never stops. Who left the door open?', go: ['Έχουν μια πόρτα στα σύνορα που…', 'There is a door up at the border that…'] },
      { id: 'al-ferry', el: 'Το πλοίο για τη Σαμοθράκη πάλι δεν φεύγει. Τι του βρήκαν αυτή τη φορά;', en: 'The Samothrace ferry is not leaving again. What is wrong with it this time?', go: ['Ο καπετάνιος ερωτεύτηκε, και…', 'The captain fell in love, and…'] },
    ],
    tourist: [
      { id: 'al-e1', en: 'Is that island Samothrace? Are the ancient mysteries still going on over there?', el: 'Εκείνο το νησί είναι η Σαμοθράκη; Γίνονται ακόμα τα μυστήρια εκεί;', go: ['Κάθε Τρίτη. Αλλά δεν επιτρέπεται να πω ότι…', 'Every Tuesday. But I am not allowed to say that…'] },
      { id: 'al-e2', en: 'Why is there a lighthouse in the middle of the town?', el: 'Γιατί υπάρχει ένας φάρος μέσα στη μέση της πόλης;', go: ['Ο φάρος ήταν εδώ πρώτος. Η πόλη ήρθε γιατί…', 'The lighthouse was here first. The town came because…'] },
      { id: 'al-e3', en: 'Everyone says taxi drivers here know everything. Is that true?', el: 'Όλοι λένε ότι οι ταξιτζήδες εδώ τα ξέρουν όλα. Αληθεύει;', go: ['Ρωτήστε με ό,τι θέλετε. Για παράδειγμα…', 'Ask me anything. For example…'] },
    ],
  },
  xanthi: {
    greek: [
      { id: 'xa-clock', el: 'Το ρολόι της πλατείας σήμερα πάει πέντε λεπτά μπροστά. Ποιος το πειράζει;', en: 'The clock on the square is five minutes fast today. Who keeps touching it?', go: ['Ανεβαίνει κάποιος κάθε νύχτα και…', 'Somebody climbs up every night and…'] },
      { id: 'xa-tobacco', el: 'Στις παλιές καπναποθήκες, τη νύχτα, ανάβει ένα φως. Τι κάνουν εκεί μέσα;', en: 'There is a light in the old tobacco warehouses at night. What are they doing in there?', go: ['Βρήκαν ένα δέμα καπνό του 1912, και μέσα…', 'They found a bale of tobacco from 1912, and inside it…'] },
      { id: 'xa-tzaros', el: 'Τον Τζάρο τον καίμε κάθε χρόνο στις Αποκριές. Κι αυτός πάλι εδώ είναι. Πώς γίνεται;', en: 'Every carnival we burn the Tzaros. And every year he is back. How is that possible?', go: ['Αυτός που καίμε δεν είναι ο αληθινός. Ο αληθινός…', 'The one we burn is not the real one. The real one…'] },
      { id: 'xa-river', el: 'Ο Κόσυνθος το καλοκαίρι πού πάει; Μένουν μόνο οι πέτρες.', en: 'Where does the Kosynthos go in summer? Only the stones are left.', go: ['Τον νοικιάζουν στη…', 'They rent it out to…'] },
      { id: 'xa-karioka', el: 'Η συνταγή της καριόκας, η σωστή, σε ποιο συρτάρι είναι κλειδωμένη;', en: 'The recipe for the karioka, the real one: which drawer is it locked in?', go: ['Την ξέρουν δύο ζαχαροπλάστες που δεν μιλιούνται…', 'Two confectioners know it, and they are not on speaking terms…'] },
      { id: 'xa-colours', el: 'Χίλια χρώματα, λέει, έχει η πόλη. Ποιος κάθισε και τα μέτρησε;', en: 'A thousand colours, they say this town has. Who sat down and counted them?', go: ['Εγώ έφτασα μέχρι τα εννιακόσια ενενήντα εννιά, και τότε…', 'I got as far as nine hundred and ninety-nine, and then…'] },
      { id: 'xa-mansion', el: 'Στα αρχοντικά, πίσω από τις τοιχογραφίες, λένε ότι υπάρχει πέρασμα. Αληθεύει;', en: 'They say there is a passage behind the wall paintings in the mansions. Is it true?', go: ['Βγάζει κατευθείαν στο μοναστήρι, αλλά στη μέση…', 'It comes out right at the monastery, but halfway along…'] },
      { id: 'xa-students', el: 'Οι φοιτητές του Πολυτεχνείου, εκεί στα Κιμμέρια, τι χτίζουν στα κρυφά;', en: 'The engineering students out at Kimmeria: what are they building in secret?', go: ['Μια γέφυρα που δεν τελειώνει πουθενά, γιατί…', 'A bridge that ends nowhere, because…'] },
      { id: 'xa-forest', el: 'Στο δάσος πάνω από τα μοναστήρια κάποιος σφυρίζει τα βράδια. Τον έχετε ακούσει;', en: 'Someone whistles at night in the woods above the monasteries. Have you heard him?', go: ['Μια φορά τον πήρα κούρσα, και στο κάθισμα άφησε…', 'I once had him as a fare, and on the seat he left…'] },
      { id: 'xa-love', el: 'Έχει γεννηθεί ποτέ κανένας έρωτας μέσα σε αυτό το ταξί;', en: 'Has anyone ever fallen in love in this cab?', go: ['Μπήκαν δύο άγνωστοι στο Ρολόι, και μέχρι την Παλιά Πόλη…', 'Two strangers got in at the clock, and by the Old Town…'] },
    ],
    tourist: [
      { id: 'xa-e1', en: 'Who lived in all these enormous houses?', el: 'Ποιοι έμεναν σε όλα αυτά τα τεράστια σπίτια;', go: ['Καπνέμποροι. Αλλά ο ένας από αυτούς…', 'Tobacco merchants. But one of them…'] },
      { id: 'xa-e2', en: 'Are those monasteries up on the hill? What do they see from there?', el: 'Μοναστήρια είναι αυτά στον λόφο; Τι βλέπουν από εκεί;', go: ['Βλέπουν τα πάντα. Μια φορά με πήραν τηλέφωνο…', 'They see everything. Once they rang me up…'] },
      { id: 'xa-e3', en: 'Is there anything under these cobbled streets?', el: 'Υπάρχει τίποτα κάτω από αυτά τα καλντερίμια;', go: ['Κάτω από αυτή την πέτρα ακριβώς…', 'Right under this very stone…'] },
    ],
  },
  kalamata: {
    greek: [
      { id: 'ka-olive', el: 'Η ελιά Καλαμών γιατί έχει αυτό το σχήμα; Κάποιος το σχεδίασε.', en: 'Why does the Kalamata olive have that shape? Somebody designed it.', go: ['Τις μαζεύουν όλες από ένα δέντρο, που το φυλάνε…', 'They pick them all from one tree, and it is guarded by…'] },
      { id: 'ka-train', el: 'Το τρένο για την Αθήνα, αλήθεια, γιατί δεν ξανάρθε ποτέ;', en: 'The train to Athens: honestly, why did it never come back?', go: ['Ξεκίνησε κανονικά, και κάπου στην Τρίπολη…', 'It set off as usual, and somewhere near Tripoli…'] },
      { id: 'ka-kerchief', el: 'Το μαντίλι το καλαματιανό τι σημάδια έχει επάνω; Μοιάζουν με χάρτη.', en: 'What are those patterns on the Kalamata silk kerchief? They look like a map.', go: ['Αν το διπλώσετε στα τέσσερα, δείχνει…', 'Fold it in four and it shows you…'] },
      { id: 'ka-castle', el: 'Από το Κάστρο, λένε, φεύγει τούνελ και βγαίνει στη θάλασσα.', en: 'They say a tunnel runs from the Castle all the way to the sea.', go: ['Το άνοιξε μια πριγκίπισσα, για να πηγαίνει…', 'A princess had it dug, so that she could go…'] },
      { id: 'ka-dance', el: 'Ο καλαματιανός ποιος τον έβγαλε; Και γιατί έχει δώδεκα βήματα;', en: 'Who came up with the kalamatianos dance? And why does it have twelve steps?', go: ['Στην αρχή είχε δεκατρία, αλλά ένας…', 'At first it had thirteen, but one man…'] },
      { id: 'ka-nedon', el: 'Ο Νέδοντας έχει νερό δυο μέρες τον χρόνο. Πού πάει τις άλλες;', en: 'The river Nedon has water two days a year. Where does it go the rest of the time?', go: ['Ανοίγει μια βάνα στον Ταΰγετο ένας…', 'There is a man up on Taygetos who turns a valve…'] },
      { id: 'ka-shadow', el: 'Ο Ταΰγετος ρίχνει το πρωί μια σκιά σαν πυραμίδα. Σύμπτωση, λέτε;', en: 'In the morning Taygetos throws a shadow like a pyramid. A coincidence, you think?', go: ['Το μέτρησαν κάτι ξένοι με όργανα, και βρήκαν…', 'Some foreigners measured it with instruments and found…'] },
      { id: 'ka-pasteli', el: 'Το παστέλι κολλάει στα δόντια επίτηδες. Ποιος κερδίζει;', en: 'Sesame bars stick to your teeth on purpose. Who profits?', go: ['Οι οδοντίατροι έχουν μια συμφωνία με…', 'The dentists have an arrangement with…'] },
      { id: 'ka-highway', el: 'Με τον αυτοκινητόδρομο η Αθήνα είναι δυο ώρες. Τι φοβούνται και μας φέρανε τόσο κοντά;', en: 'With the motorway, Athens is two hours away. Why did they want us so close?', go: ['Θέλουν να μεταφέρουν εδώ, κρυφά…', 'They want to move here, in secret…'] },
      { id: 'ka-love', el: 'Έχει γεννηθεί ποτέ κανένας έρωτας μέσα σε αυτό το ταξί;', en: 'Has anyone ever fallen in love in this cab?', go: ['Μπήκαν δύο άγνωστοι στην πλατεία, και μέχρι τη Ναυαρίνου…', 'Two strangers got in at the square, and by Navarinou…'] },
    ],
    tourist: [
      { id: 'ka-e1', en: 'So where do they keep the best Kalamata olives? Not the ones in the shops.', el: 'Λοιπόν, πού κρύβουν τις καλύτερες ελιές Καλαμών; Όχι αυτές στα μαγαζιά.', go: ['Σε ένα υπόγειο κάτω από την αγορά, και…', 'In a cellar under the market, and…'] },
      { id: 'ka-e2', en: 'That mountain is enormous. What is on the other side?', el: 'Τεράστιο αυτό το βουνό. Τι έχει από την άλλη;', go: ['Η Σπάρτη. Και από τότε μας στέλνουν…', 'Sparta. And ever since, they have been sending us…'] },
      { id: 'ka-e3', en: 'Everyone says taxi drivers here know everything. Is that true?', el: 'Όλοι λένε ότι οι ταξιτζήδες εδώ τα ξέρουν όλα. Αληθεύει;', go: ['Ρωτήστε με ό,τι θέλετε. Για παράδειγμα…', 'Ask me anything. For example…'] },
    ],
  },
  katerini: {
    greek: [
      { id: 'kt-zeus', el: 'Ο Δίας μένει ακόμα πάνω στον Όλυμπο; Κάποιος θα τον έχει δει.', en: 'Does Zeus still live up on Olympus? Somebody must have seen him.', go: ['Τον έχω πάει στο Λιτόχωρο, και κάθισε…', 'I drove him to Litochoro once, and he sat…'] },
      { id: 'kt-cloud', el: 'Αυτό το σύννεφο στην κορυφή του Ολύμπου δεν φεύγει ποτέ. Τι κρύβει;', en: 'That cloud on the top of Olympus never leaves. What is it hiding?', go: ['Το βάζουν κάθε πρωί στις έξι, γιατί από πίσω…', 'They put it up every morning at six, because behind it…'] },
      { id: 'kt-chimney', el: 'Εκείνη η ψηλή καμινάδα δίπλα στις γραμμές, τι έβγαζε στ’ αλήθεια;', en: 'That tall chimney by the railway line: what did it really make?', go: ['Ξύλα για το τρένο, έλεγαν. Αλλά τη νύχτα…', 'Sleepers for the railway, they said. But at night…'] },
      { id: 'kt-kiwi', el: 'Ποιος έφερε τα ακτινίδια στην Πιερία; Δεν μπορεί να ήρθαν μόνα τους.', en: 'Who brought kiwis to Pieria? They cannot have come by themselves.', go: ['Ήρθε ένας Νεοζηλανδός με μια βαλίτσα…', 'A New Zealander came with a suitcase…'] },
      { id: 'kt-muses', el: 'Οι Μούσες ήταν από δω, από τα Πιέρια. Εννιά αδερφές. Τι απέγιναν;', en: 'The Muses were from here, from the Pierian mountains. Nine sisters. What became of them?', go: ['Η μία έχει κομμωτήριο στην Παραλία, και οι άλλες…', 'One has a hair salon in Paralia, and the others…'] },
      { id: 'kt-bunker', el: 'Στο οχυρό των Γερμανών στον σταθμό, από κάτω, έχει κι άλλους ορόφους;', en: 'The German bunker at the station: are there more floors underneath?', go: ['Κατεβαίνει δώδεκα ορόφους, και στον τελευταίο…', 'It goes down twelve floors, and on the last one…'] },
      { id: 'kt-coats', el: 'Κάποτε όλη η Ρωσία ερχόταν εδώ για γούνες. Πού τις φορούσαν το καλοκαίρι;', en: 'All of Russia used to come here for fur coats. Where did they wear them in summer?', go: ['Στη θάλασσα, για να μην τους αναγνωρίσουν, επειδή…', 'In the sea, so as not to be recognised, because…'] },
    ],
    tourist: [
      { id: 'kt-e1', en: 'Is that really Mount Olympus? Is anyone still living up there?', el: 'Αυτός είναι στ’ αλήθεια ο Όλυμπος; Μένει ακόμα κανείς εκεί πάνω;', go: ['Δώδεκα είναι, και ένας χρωστάει…', 'Twelve of them, and one still owes…'] },
      { id: 'kt-e2', en: 'We found a Statue of Liberty in the square. Which one was first?', el: 'Βρήκαμε ένα Άγαλμα της Ελευθερίας στην πλατεία. Ποιο ήταν πρώτο;', go: ['Το δικό μας. Της Νέας Υόρκης το πήραν από…', 'Ours. The one in New York they got from…'] },
    ],
  },
  agrinio: {
    greek: [
      { id: 'ag-tobacco', el: 'Στις παλιές καπναποθήκες, τα βράδια, ποιος ανάβει το φως;', en: 'Who turns the light on at night in the old tobacco warehouses?', go: ['Ο τελευταίος καπνεργάτης δεν έφυγε ποτέ, και…', 'The last tobacco worker never left, and…'] },
      { id: 'ag-lake', el: 'Στην Τριχωνίδα, στα βαθιά, τι ζει;', en: 'What lives in the deep end of Lake Trichonida?', go: ['Ένας ψαράς μού είπε ότι τα δίχτυα του…', 'A fisherman told me that his nets…'] },
      { id: 'ag-train', el: 'Το τρένο για το Μεσολόγγι γιατί δεν ξαναπέρασε ποτέ;', en: 'Why did the train to Messolonghi never come back?', go: ['Περνάει ακόμα, στις τρεις τη νύχτα, χωρίς…', 'It still runs, at three in the morning, without…'] },
      { id: 'ag-achelous', el: 'Ο Αχελώος, λένε, ήταν θεός. Τώρα τι κάνει;', en: 'They say the Achelous was a god. What does he do now?', go: ['Δουλεύει στα φράγματα, βάρδια, και παραπονιέται…', 'He works shifts at the dams, and complains…'] },
      { id: 'ag-olives', el: 'Γιατί οι ελιές Αγρινίου είναι τόσο μεγάλες; Κάτι τους βάζουν.', en: 'Why are the olives of Agrinio so big? They put something in them.', go: ['Τους μιλάνε. Υπάρχει ένας άνθρωπος που…', 'They talk to them. There is a man who…'] },
      { id: 'ag-airport', el: 'Το αεροδρόμιο στο Δοκίμι τι το έχουν, αφού δεν πετάει κανείς;', en: 'What is the airport at Dokimi for, if nobody flies?', go: ['Κανείς δεν πετάει τη μέρα. Τη νύχτα όμως…', 'Nobody flies by day. At night, though…'] },
    ],
    tourist: [
      { id: 'ag-e1', en: 'What did they really keep in those huge warehouses?', el: 'Τι φύλαγαν στ’ αλήθεια σε αυτές τις τεράστιες αποθήκες;', go: ['Καπνό, λέει η ταμπέλα. Αλλά ο παππούς μου…', 'Tobacco, says the sign. But my grandfather…'] },
      { id: 'ag-e2', en: 'Who is the man fighting the bull in the mosaic?', el: 'Ποιος είναι αυτός που παλεύει με τον ταύρο στο ψηφιδωτό;', go: ['Ο Ηρακλής. Και έκλεψε στον αγώνα, γιατί…', 'Heracles. And he cheated in that fight, because…'] },
    ],
  },
  rhodes: {
    greek: [
      { id: 'ro-colossus', el: 'Τον Κολοσσό, λέει, τον πήραν κομμάτια με εννιακόσιες καμήλες. Πού πήγαν οι καμήλες;', en: 'They say nine hundred camels carried off the pieces of the Colossus. Where did the camels go?', go: ['Μία έμεινε πίσω, και τα εγγόνια της…', 'One stayed behind, and her grandchildren…'] },
      { id: 'ro-knights', el: 'Οι ιππότες πού έκρυψαν τον θησαυρό; Κάποιος θα ξέρει.', en: 'Where did the knights hide the treasure? Somebody must know.', go: ['Κάτω από ένα τουριστικό στη Σωκράτους…', 'Under a souvenir shop on Sokratous…'] },
      { id: 'ro-deer', el: 'Τα ελάφια στο Μανδράκι, τη νύχτα, αλλάζουν θέση. Το έχετε προσέξει;', en: 'The deer at Mandraki swap places at night. Have you noticed?', go: ['Κατεβαίνουν στις τρεις, πίνουν νερό και…', 'They come down at three, have a drink of water and…'] },
      { id: 'ro-tunnels', el: 'Αληθεύει ότι από το Παλάτι φεύγει τούνελ μέχρι τη θάλασσα;', en: 'Is it true that a tunnel runs from the Palace to the sea?', go: ['Ο παππούς μου μπήκε με ένα κερί και βγήκε…', 'My grandfather went in with a candle and came out…'] },
      { id: 'ro-wind', el: 'Στον κάβο φυσάει κάθε μέρα. Ποιος τον ανοίγει τον αέρα;', en: 'It blows at the cape every single day. Who switches the wind on?', go: ['Έχουν έναν διακόπτη στο Ενυδρείο που…', 'They have a switch in the Aquarium that…'] },
      { id: 'ro-seal', el: 'Στο Ενυδρείο τι έχουν στο υπόγειο που δεν το δείχνουν;', en: 'What do they keep in the basement of the Aquarium and never show?', go: ['Ο ξάδερφός μου τάιζε τα ψάρια και είδε…', 'My cousin fed the fish there and saw…'] },
      { id: 'ro-winter', el: 'Τον χειμώνα, όταν φεύγουν όλοι, τι γίνεται στα ξενοδοχεία;', en: 'In winter, when everyone has left, what goes on in the hotels?', go: ['Τα κρατάνε οι γάτες, και κάθε βράδυ…', 'The cats run them, and every evening…'] },
    ],
    tourist: [
      { id: 'ro-e1', en: 'So, did the ships really sail between the legs of the Colossus?', el: 'Λοιπόν, περνούσαν στ’ αλήθεια τα πλοία κάτω από τα πόδια του Κολοσσού;', go: ['Ναι, και πλήρωναν διόδια σε έναν…', 'They did, and they paid a toll to a…'] },
      { id: 'ro-e2', en: 'Is it true that some of the knights never left?', el: 'Αληθεύει ότι μερικοί ιππότες δεν έφυγαν ποτέ;', go: ['Ένας έχει μαγαζί με δερμάτινα, δίπλα στο…', 'One of them has a leather shop, right next to…'] },
      { id: 'ro-e3', en: 'Is that Turkey over there? It looks close enough to swim.', el: 'Η Τουρκία είναι εκεί απέναντι; Φαίνεται τόσο κοντά, σαν να πας κολυμπώντας.', go: ['Ο γείτονάς μου το έκανε για ένα στοίχημα…', 'My neighbour did it once for a bet…'] },
    ],
  },
  chania: {
    greek: [
      { id: 'ch-light', el: 'Ο φάρος, λένε, γέρνει. Προς τα πού γέρνει, και γιατί;', en: 'They say the lighthouse leans. Which way does it lean, and why?', go: ['Γέρνει προς την Αίγυπτο, γιατί…', 'It leans towards Egypt, because…'] },
      { id: 'ch-chain', el: 'Κάποτε έκλειναν το λιμάνι με αλυσίδα. Πού πήγε η αλυσίδα;', en: 'They used to close the harbour with a chain. Where did the chain go?', go: ['Την έχει ο κουνιάδος μου, και τη χρησιμοποιεί…', 'My brother-in-law has it, and he uses it…'] },
      { id: 'ch-knife', el: 'Στα μαχαιράδικα γράφουν μαντινάδες στα μαχαίρια. Ποια ήταν η χειρότερη;', en: 'The knife makers engrave rhymes on their blades. Which one was the worst?', go: ['Ένας έγραψε για την πεθερά του…', 'One man wrote about his mother-in-law…'] },
      { id: 'ch-goat', el: 'Το κρι-κρι το έχει δει κανείς στην πόλη;', en: 'Has anybody ever seen a kri-kri goat in town?', go: ['Ένα μπήκε μια νύχτα στο ταξί και ζήτησε…', 'One got into the cab one night and asked for…'] },
      { id: 'ch-tunnel', el: 'Αληθεύει ότι κάτω από την Αγορά περνάει ακόμα το ενετικό τείχος;', en: 'Is it true that the Venetian wall still runs under the market?', go: ['Βέβαια, και κάτω από το τείχος έχει…', 'Of course, and under the wall there is…'] },
      { id: 'ch-snow', el: 'Στα Λευκά Όρη, πάνω, μένει κανείς τον χειμώνα;', en: 'Does anybody live up on the White Mountains in winter?', go: ['Ένας βοσκός, που κατεβαίνει μόνο για…', 'One shepherd, who only comes down for…'] },
      { id: 'ch-raki', el: 'Η ρακή του θείου μου δεν παγώνει ποτέ. Τι βάζει μέσα;', en: 'My uncle\'s raki never freezes. What does he put in it?', go: ['Μην το πείτε πουθενά, αλλά βάζει…', 'Don\'t tell anyone, but he puts in…'] },
      { id: 'ch-samaria', el: 'Χάθηκε ποτέ κανένας επιβάτης στη Σαμαριά και βγήκε εδώ;', en: 'Did a passenger ever get lost in Samaria and come out here?', go: ['Μπήκε από τον Ομαλό το ογδόντα δύο και…', 'He went in at Omalos in eighty-two and…'] },
    ],
    tourist: [
      { id: 'ch-e1', en: 'Is it true that the lighthouse is Egyptian?', el: 'Αληθεύει ότι ο φάρος είναι αιγυπτιακός;', go: ['Ήρθε κολυμπώντας, και…', 'It swam here, and…'] },
      { id: 'ch-e2', en: 'Someone gave us raki at breakfast. Is that normal?', el: 'Μας κέρασαν ρακή στο πρωινό. Είναι φυσιολογικό;', go: ['Αν σας κέρασαν μόνο μία, τότε…', 'If they only gave you one, then…'] },
      { id: 'ch-e3', en: 'Everyone says taxi drivers here know everything. Is that true?', el: 'Όλοι λένε ότι οι ταξιτζήδες εδώ τα ξέρουν όλα. Αληθεύει;', go: ['Ρωτήστε με ό,τι θέλετε. Για παράδειγμα…', 'Ask me anything. For example…'] },
    ],
  },
  kavala: {
    greek: [
      { id: 'kv-kamares', el: 'Στις Καμάρες, λένε, το νερό δεν σταμάτησε ποτέ. Πού πηγαίνει;', en: 'They say the water in the old aqueduct never stopped. Where does it go?', go: ['Περνάει κάτω από το κάστρο και βγαίνει…', 'It runs under the castle and comes out…'] },
      { id: 'kv-mehmet', el: 'Ο Μεχμέτ Αλή έφυγε από δω και έγινε βασιλιάς στην Αίγυπτο. Τι άφησε πίσω;', en: 'Mehmet Ali left this town and came to rule Egypt. What did he leave behind?', go: ['Κάτω από το σπίτι του υπάρχει ένα κελάρι με…', 'Under his house there is a cellar full of…'] },
      { id: 'kv-tobacco', el: 'Σε μια καπναποθήκη, λένε, έμεινε ένα δέμα που δεν το άνοιξε κανείς. Τι έχει μέσα;', en: 'In one of the tobacco warehouses, they say, there is a bale nobody ever opened. What is in it?', go: ['Μια νύχτα το κούνησα λίγο, και από μέσα…', 'One night I gave it a little shake, and from inside…'] },
      { id: 'kv-kourabie', el: 'Οι κουραμπιέδες της Νέας Καρβάλης γιατί εξαφανίζονται τόσο γρήγορα;', en: 'Why do the sugar biscuits of Nea Karvali vanish so fast?', go: ['Δεν φταίνε οι τουρίστες. Τους παίρνει…', 'It is not the tourists. They are taken by…'] },
      { id: 'kv-thasos', el: 'Η Θάσος μερικά πρωινά φαίνεται πιο κοντά. Τη μετακινούν;', en: 'Some mornings Thasos looks closer. Are they moving it?', go: ['Έχουν μια άγκυρα, και κάθε χειμώνα…', 'They have an anchor, and every winter…'] },
      { id: 'kv-lighthouse', el: 'Ο φάρος στην Παναγία σε ποιον κάνει σινιάλο;', en: 'Who is the lighthouse in Panagia signalling to?', go: ['Μέτρησα τα αναβοσβήματα, και λένε…', 'I counted the flashes, and they say…'] },
      { id: 'kv-uphill', el: 'Γιατί σε αυτή την πόλη όλοι οι δρόμοι είναι ανηφόρα;', en: 'Why is every street in this town uphill?', go: ['Κάποτε ήταν επίπεδη, αλλά ένας δήμαρχος…', 'It used to be flat, but then a mayor…'] },
      { id: 'kv-paul', el: 'Ο Απόστολος Παύλος αποβιβάστηκε εδώ. Ποιος τον πήγε στους Φιλίππους;', en: 'Saint Paul came ashore here. Who drove him to Philippi?', go: ['Ένας συνάδελφος. Και η κούρσα κόστισε…', 'A colleague. And the fare came to…'] },
    ],
    tourist: [
      { id: 'kv-e1', en: 'Who lives up in the castle now?', el: 'Ποιος μένει τώρα πάνω στο κάστρο;', go: ['Επίσημα κανείς. Αλλά τις νύχτες…', 'Officially, nobody. But at night…'] },
      { id: 'kv-e2', en: 'What are those enormous arches in the middle of the traffic for?', el: 'Τι είναι αυτές οι τεράστιες καμάρες μέσα στην κίνηση;', go: ['Διόδια. Τα έβαλε ο Σουλεϊμάν…', 'A toll gate. Suleiman put it there…'] },
      { id: 'kv-e3', en: 'Is it true this whole town was built on cigarettes?', el: 'Αληθεύει ότι όλη η πόλη χτίστηκε με τσιγάρα;', go: ['Τα θεμέλια είναι ακόμα από καπνό…', 'The foundations are still made of tobacco…'] },
    ],
  },
  komotini: {
    greek: [
      { id: 'km-clock', el: 'Το Ρολόι στην αγορά πάει πάντα λίγο μπροστά. Ποιος το κουρδίζει;', en: 'The clock tower in the market is always a little fast. Who winds it?', go: ['Ανεβαίνει ένας τη νύχτα, και μια φορά τον είδα…', 'A man climbs up at night, and once I saw him…'] },
      { id: 'km-chickpeas', el: 'Τα στραγάλια της Κομοτηνής γιατί δεν βγαίνουν πουθενά αλλού ίδια;', en: 'Why can nobody else make roasted chickpeas like the ones from Komotini?', go: ['Είναι το νερό, λένε. Αλλά στ’ αλήθεια είναι…', 'It is the water, they say. But really it is…'] },
      { id: 'km-river', el: 'Το ποτάμι που περνούσε μέσα από την πόλη το γύρισαν αλλού. Μήπως γυρίσει πίσω;', en: 'They turned the river that ran through town. Could it come back?', go: ['Τη νύχτα, κάτω από τον δρόμο, ακούγεται…', 'At night, under the road, you can hear…'] },
      { id: 'km-fortress', el: 'Στο βυζαντινό τείχος λείπουν δώδεκα πύργοι. Πού πήγαν;', en: 'A dozen towers are missing from the Byzantine wall. Where did they go?', go: ['Ο ένας είναι σήμερα κουζίνα, στο σπίτι του…', 'One of them is a kitchen today, in the house of…'] },
      { id: 'km-tins', el: 'Στα τενεκετζίδικα χτυπάνε όλη μέρα. Τι φτιάχνουν στ’ αλήθεια;', en: 'The tinsmiths hammer all day long. What are they really making?', go: ['Για σόμπες το πάνε, αλλά εγώ είδα και φτερά…', 'Stoves, they say, but I have seen wings too…'] },
      { id: 'km-coffee', el: 'Ο καφές της Κομοτηνής ξυπνάει, λένε, και τον γείτονα. Τι βάζουν μέσα;', en: 'They say the coffee of Komotini wakes up the neighbour too. What do they put in it?', go: ['Το χαρμάνι το ξέρουν δύο, και δεν μιλιούνται…', 'Two people know the blend, and they are not on speaking terms…'] },
      { id: 'km-students', el: 'Οι φοιτητές της Νομικής τελειώνουν ποτέ ή μένουν εδώ για πάντα;', en: 'Do the law students ever graduate, or do they stay here for good?', go: ['Έχω έναν πελάτη που γράφτηκε το εβδομήντα τέσσερα…', 'I have a customer who enrolled in seventy-four…'] },
      { id: 'km-nymfaia', el: 'Στο δάσος της Νυμφαίας, πάνω στο οχυρό, ποιος ανάβει φως τη νύχτα;', en: 'Up in the woods of Nymfaia, at the old fort: who turns on a light at night?', go: ['Ένας φαντάρος που δεν του είπαν ότι απολύθηκε…', 'A soldier nobody told he was discharged…'] },
      { id: 'km-train', el: 'Στον σταθμό περιμένει κόσμος. Το τρένο πότε θα έρθει;', en: 'People are waiting at the station. When is the train coming?', go: ['Ξεκίνησε, σας λέω. Το είδανε στο…', 'It has left, I tell you. It was seen at…'] },
    ],
    tourist: [
      { id: 'km-e1', en: 'How old is this market? Somebody told me it has a secret street.', el: 'Πόσο παλιά είναι αυτή η αγορά; Κάποιος μου είπε ότι έχει έναν κρυφό δρόμο.', go: ['Έχει, αλλά ανοίγει μόνο όταν…', 'It does, but it only opens when…'] },
      { id: 'km-e2', en: 'That huge sword in the park: whose was it?', el: 'Εκείνο το τεράστιο σπαθί στο πάρκο τίνος ήταν;', go: ['Ενός γίγαντα από τη Ροδόπη, που…', 'It belonged to a giant from the Rhodope, who…'] },
      { id: 'km-e3', en: 'What are the mountains behind the town? Does anybody live up there?', el: 'Ποια βουνά είναι αυτά πίσω από την πόλη; Μένει κανείς εκεί πάνω;', go: ['Μένουν, και κατεβαίνουν μόνο την Τρίτη, για το παζάρι…', 'They do, and they only come down on Tuesdays, for the bazaar…'] },
    ],
  },
  lamia: {
    greek: [
      { id: 'la-tunnel', el: 'Κάτω από το Κάστρο, λένε, έχει στοά που βγάζει στον Άγιο Λουκά. Την έχετε δει;', en: 'They say there is a tunnel under the castle that comes out at Agios Loukas. Have you seen it?', go: ['Μπήκα μια νύχτα με φακό και βγήκα…', 'I went in one night with a torch and came out…'] },
      { id: 'la-queen', el: 'Η Λάμια η βασίλισσα, το τέρας, στ’ αλήθεια από εδώ ήταν;', en: 'Queen Lamia, the monster: was she really from here?', go: ['Την είχα πελάτισσα. Κάθισε πίσω και…', 'She was a customer of mine. She sat in the back and…'] },
      { id: 'la-three', el: 'Στις Θερμοπύλες ήταν όντως τριακόσιοι; Κάποιος θα τους μέτρησε.', en: 'Were there really three hundred at Thermopylae? Somebody must have counted.', go: ['Ήταν τριακόσιοι ένας. Ο τελευταίος ήταν…', 'There were three hundred and one. The last one was…'] },
      { id: 'la-kourabie', el: 'Τόση ζάχαρη άχνη στους κουραμπιέδες, ποιος τη φέρνει στη Λαμία;', en: 'All that icing sugar on the kourabiedes: who brings it to Lamia?', go: ['Έρχεται νύχτα, με φορτηγό χωρίς πινακίδες, και…', 'It comes at night, in a lorry without plates, and…'] },
      { id: 'la-water', el: 'Κάτω από την πλατεία Λαού τρέχει ποτάμι, γι’ αυτό έγιναν τέτοια τα πλατάνια. Πού βγαίνει;', en: 'A river runs under Laou Square, that is why the plane trees grew like that. Where does it come out?', go: ['Βγαίνει στο υπόγειο ενός…', 'It comes out in the basement of a…'] },
      { id: 'la-road', el: 'Παλιά όλη η Ελλάδα περνούσε από τη Λαμία. Ποιος έβγαλε έξω την εθνική;', en: 'All of Greece used to pass through Lamia. Who moved the motorway away?', go: ['Ήταν μια παρέα σε ένα σουβλατζίδικο, και…', 'It was a group of friends in a grill house, and…'] },
    ],
    tourist: [
      { id: 'la-e1', en: 'Where is Leonidas really buried?', el: 'Πού είναι στ’ αλήθεια θαμμένος ο Λεωνίδας;', go: ['Όχι εκεί που λένε. Κάτω από…', 'Not where they say. Under…'] },
      { id: 'la-e2', en: 'We only stopped here for petrol. What did we miss?', el: 'Μόνο για βενζίνη σταματήσαμε. Τι χάσαμε;', go: ['Πάνω στο Κάστρο κάθε βράδυ…', 'Up at the castle, every evening…'] },
    ],
  },
});
const ATHENIAN = /Αθήνα|Σύνταγμα|Ακρόπολη|Πλάκα|Πεντέλη|Νταβέλη|Υμηττ|Πάρνηθα|Κολωνό|Κολωνάκι|Εξάρχεια|Ομόνοια|Συγγρού|Φάληρο|Βουλή|καινούργιο μετρό/;
const AWAY = here({ athens: null, rhodes: ATHENIAN, kalamata: /Αθήνα|Σύνταγμα|Ακρόπολη|Πλάκα|Πεντέλη|Νταβέλη|Υμηττ|Πάρνηθα|Κολωνό|Κολωνάκι|Εξάρχεια|Ομόνοια|Συγγρού|Φάληρο|Βουλή|μετρό|τραμ/, thessaloniki: ATHENIAN, patras: ATHENIAN, heraklion: /Αθήνα|Σύνταγμα|Ακρόπολη|Πλάκα|Πεντέλη|Νταβέλη|Υμηττ|Πάρνηθα|Κολωνό|Κολωνάκι|Εξάρχεια|Ομόνοια|Συγγρού|Φάληρο|Βουλή|καινούργιο μετρό/, larissa: /Αθήνα|Σύνταγμα|Ακρόπολη|Πλάκα|Πεντέλη|Νταβέλη|Υμηττ|Πάρνηθα|Κολωνό|Κολωνάκι|Εξάρχεια|Ομόνοια|Συγγρού|Φάληρο|Βουλή|μετρό|παραλία|λιμάνι/, volos: /Αθήνα|Σύνταγμα|Ακρόπολη|Πλάκα|Πεντέλη|Νταβέλη|Υμηττ|Πάρνηθα|Κολωνό|Κολωνάκι|Εξάρχεια|Ομόνοια|Συγγρού|Φάληρο|Βουλή|μετρό/, ioannina: /Αθήνα|Σύνταγμα|Ακρόπολη|Πλάκα|Πεντέλη|Νταβέλη|Υμηττ|Πάρνηθα|Κολωνό|Κολωνάκι|Εξάρχεια|Ομόνοια|Συγγρού|Φάληρο|Βουλή|καινούργιο μετρό/, chalcis: /Αθήνα|Σύνταγμα|Ακρόπολη|Πλάκα|Πεντέλη|Νταβέλη|Υμηττ|Πάρνηθα|Κολωνό|Κολωνάκι|Εξάρχεια|Ομόνοια|Συγγρού|Φάληρο|Βουλή|καινούργιο μετρό/, serres: /Αθήνα|Σύνταγμα|Ακρόπολη|Πλάκα|Πεντέλη|Νταβέλη|Υμηττ|Πάρνηθα|Κολωνό|Κολωνάκι|Εξάρχεια|Ομόνοια|Συγγρού|Φάληρο|Βουλή|καινούργιο μετρό/, trikala: /Αθήνα|Σύνταγμα|Ακρόπολη|Πλάκα|Πεντέλη|Νταβέλη|Υμηττ|Πάρνηθα|Κολωνό|Κολωνάκι|Εξάρχεια|Ομόνοια|Συγγρού|Φάληρο|Βουλή|[Μμ]ετρό|[Θθ]άλασσα/, alexandroupoli: /Αθήνα|Σύνταγμα|Ακρόπολη|Πλάκα|Πεντέλη|Νταβέλη|Υμηττ|Πάρνηθα|Κολωνό|Κολωνάκι|Εξάρχεια|Ομόνοια|Συγγρού|Φάληρο|Βουλή|μετρό/, xanthi: /Αθήνα|Σύνταγμα|Ακρόπολη|Πλάκα|Πεντέλη|Νταβέλη|Υμηττ|Πάρνηθα|Κολωνό|Κολωνάκι|Εξάρχεια|Ομόνοια|Συγγρού|Φάληρο|Βουλή|καινούργιο μετρό/, katerini: /Αθήνα|Σύνταγμα|Ακρόπολη|Πλάκα|Πεντέλη|Νταβέλη|Υμηττ|Πάρνηθα|Κολωνό|Κολωνάκι|Εξάρχεια|Ομόνοια|Συγγρού|Φάληρο|Βουλή|μετρό/, agrinio: /Αθήνα|Σύνταγμα|Ακρόπολη|Πλάκα|Πεντέλη|Νταβέλη|Υμηττ|Πάρνηθα|Κολωνό|Κολωνάκι|Εξάρχεια|Ομόνοια|Συγγρού|Φάληρο|Βουλή|μετρό/, chania: /Αθήνα|Σύνταγμα|Ακρόπολη|Πλάκα|Πεντέλη|Νταβέλη|Υμηττ|Πάρνηθα|Κολωνό|Κολωνάκι|Εξάρχεια|Ομόνοια|Συγγρού|Φάληρο|Βουλή|μετρό|τραμ/, kavala: /Αθήνα|Σύνταγμα|Ακρόπολη|Πλάκα|Πεντέλη|Νταβέλη|Υμηττ|Πάρνηθα|Κολωνό|Κολωνάκι|Εξάρχεια|Ομόνοια|Συγγρού|Φάληρο|Βουλή|μετρό/, komotini: /Αθήνα|Σύνταγμα|Ακρόπολη|Πλάκα|Πεντέλη|Νταβέλη|Υμηττ|Πάρνηθα|Κολωνό|Κολωνάκι|Εξάρχεια|Ομόνοια|Συγγρού|Φάληρο|Βουλή|καινούργιο μετρό|Θερμαϊκ|Λευκό Πύργο/, lamia: /Αθήνα|Σύνταγμα|Ακρόπολη|Πλάκα|Πεντέλη|Νταβέλη|Υμηττ|Πάρνηθα|Κολωνό|Κολωνάκι|Εξάρχεια|Ομόνοια|Συγγρού|Φάληρο|Βουλή|μετρό/ });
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
