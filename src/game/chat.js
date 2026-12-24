// What passengers talk about. A line is [Greek, English]. A talk may end in a question the driver answers.
// `old` talks need a passenger who is not young.
// when(c): c = { hour, rain, speed, stopped, tourist, near(regex): metres to a famous place }
import { CITY, here } from '../../tools/cities.mjs';

const near = (re, d = 260) => (c) => c.near(re) < d;

export const TALKS = [
  // ---- small talk with an answer
  { id: 'years', say: [['Είστε πολλά χρόνια στο ταξί;', 'Been driving a cab for long?']], ask: [
    [['Πρώτη εβδομάδα.', 'First week.'], [['Α, τώρα μαθαίνετε! Θα σας λέω εγώ, μην αγχώνεστε.', "Ah, you're still learning! I'll help you, don't worry."]], 1],
    [['Είκοσι χρόνια.', 'Twenty years.'], [['Είκοσι χρόνια στην κίνηση; Άγιος άνθρωπος!', 'Twenty years in this traffic? You are a saint!']], 1]] },
  { id: 'coffee', say: [['Έναν καφέ δεν πρόλαβα να πιω σήμερα.', "I haven't even had time for a coffee today."]], ask: [
    [['Φρέντο εσπρέσο, σκέτο. Αλλιώς δεν ξυπνάω.', "Freddo espresso, no sugar. Can't wake up without it."], [['Έτσι! Ο γλυκός είναι επιδόρπιο, όχι καφές.', "Exactly! With sugar it's a dessert, not a coffee."]], 1],
    [['Εγώ πίνω τσάι.', 'I drink tea.'], [[`Τσάι; ${CITY.in.replace(/^σ/, 'Σ')}; Είστε άρρωστος;`, `Tea? In ${CITY.en}? Are you ill?`]], 0]] },
  { id: 'music', say: [['Να σας πω, βάζετε λίγη μουσική;', 'Tell me, could you put some music on?'], ['Ό,τι θέλετε, αρκεί να μην είναι ειδήσεις.', 'Anything, as long as it is not the news.']] },
  { id: 'rent', say: [['Μου ανέβασαν πάλι το ενοίκιο.', 'They raised my rent again.'], ['Για σαράντα τετραγωνικά, υπόγειο. Με θέα στα παπούτσια του κόσμου.', "Forty square metres, basement. With a view of people's shoes."]], ask: [
    [['Κι εγώ τα ίδια. Πού θα πάει αυτό;', 'Same here. Where will it end?'], [['Στο χωριό θα πάει. Θα γυρίσουμε όλοι στο χωριό.', "Back to the village. We'll all go back to the village."]], 1],
    [['Τουλάχιστον έχει δροσιά το καλοκαίρι.', "At least it's cool in summer."], [['Χα! Αυτό λέει κι ο ιδιοκτήτης.', "Ha! That's what the landlord says too."]], 1]] },
  { id: 'mother', say: [['Συγγνώμη, παίρνει η μάνα μου. Ναι, μαμά. Ναι, έφαγα.', "Sorry, my mother's calling. Yes, mum. Yes, I ate."], ['Όχι, μαμά, δεν οδηγώ εγώ, σε ταξί είμαι. Ναι, φοράω ζώνη.', "No, mum, I'm not driving, I'm in a taxi. Yes, I'm wearing my seat belt."], ['Σας στέλνει χαιρετίσματα.', 'She sends you her regards.']] },
  { id: 'parking', say: [['Μία ώρα έψαχνα να παρκάρω χθες. Μία ώρα!', 'I spent an hour looking for parking yesterday. An hour!'], ['Στο τέλος γύρισα σπίτι, άφησα το αυτοκίνητο και πήρα ταξί.', 'In the end I drove home, left the car and took a cab.']] },
  { id: 'cats', say: [['Ταΐζω έντεκα γάτες στη γειτονιά μου.', 'I feed eleven cats in my neighbourhood.'], ['Η μία με κοιτάει σαν να της χρωστάω λεφτά.', 'One of them looks at me as if I owe her money.']], ask: [
    [['Πώς τη λένε;', "What's her name?"], [['Εφορία.', 'Tax Office.']], 1],
    [['Εγώ προτιμώ τους σκύλους.', 'I prefer dogs.'], [['Κρίμα. Φαινόσασταν καλός άνθρωπος.', 'Pity. You seemed like a nice person.']], 0]] },
  { id: 'philosophy', say: [['Ο Σωκράτης, ξέρετε, όλη μέρα στους δρόμους ήταν και μιλούσε με αγνώστους.', 'Socrates, you know, spent all day in the streets talking to strangers.'], ['Ταξιτζής ήταν ο άνθρωπος. Απλώς δεν είχε ταξί.', 'The man was a cab driver. He just had no cab.']] },
  { id: 'gym', say: [['Σήμερα ξεκινάω γυμναστήριο.', "I'm starting the gym today."]], ask: [
    [['Μπράβο! Θέλετε να σας αφήσω λίγο πιο μακριά, να περπατήσετε;', 'Bravo! Shall I drop you a bit further away, so you can walk?'], [['Ε, όχι κι έτσι. Από Δευτέρα.', "Let's not go crazy. Starting Monday."]], 1],
    [['Κι εγώ το λέω κάθε Δευτέρα.', 'I say that every Monday.'], [['Συνάδελφε!', 'My friend!']], 1]] },
  { id: 'wedding', say: [['Το Σάββατο παντρεύεται η ξαδέρφη μου. Τετρακόσια άτομα.', 'My cousin is getting married on Saturday. Four hundred guests.'], ['Τους τριακόσιους δεν τους έχει δει ποτέ της.', 'Three hundred of them she has never met.']], ask: [
    [['Φακελάκι ή δώρο;', 'Cash or a present?'], [['Φάκελο, και να δω και τον γαμπρό να χορεύει ζεϊμπέκικο.', 'An envelope, and I want to see the groom dance a zeibekiko.']], 1],
    [['Να ζήσουν!', 'Long may they live!'], [['Να είστε καλά, και στα δικά σας!', 'Thank you, may yours be next!']], 1]] },
  { id: 'startup', say: [['Φτιάχνω μια εφαρμογή. Σαν ταξί, αλλά για σουβλάκια.', "I'm building an app. Like a taxi, but for souvlaki."]], ask: [
    [['Δηλαδή… ντελίβερι;', 'So… delivery?'], [['…Μη μου το λέτε έτσι. Έχω πάρει δάνειο.', "…Don't put it like that. I took out a loan."]], 1],
    [['Βάλτε με συνέταιρο.', 'Make me a partner.'], [['Έγινε! Σας δίνω δύο τοις εκατό και ένα τυλιχτό.', 'Deal! Two per cent and one wrap.']], 1]] },
  { id: 'souvlaki', say: [['Πού τρώει ένας ταξιτζής το καλύτερο σουβλάκι;', 'Where does a cabbie eat the best souvlaki?']], ask: [
    [['Όπου έχει ουρά στις τρεις τη νύχτα.', "Wherever there's a queue at three in the morning."], [['Σοφή κουβέντα. Το σημειώνω.', "Wise words. I'm writing that down."]], 1],
    [['Αυτό δεν το λέμε σε πελάτες.', "That we don't tell customers."], [['Καλά, καλά. Θα το βρω μόνος μου.', "Fine, fine. I'll find it myself."]], 0]] },
  { id: 'exam', say: [['Δίνω εξετάσεις σήμερα. Τρίτη φορά το ίδιο μάθημα.', 'I have an exam today. Third time, same subject.']], ask: [
    [['Τρίτη και φαρμακερή!', 'Third time lucky!'], [['Αυτό είπατε και… όχι εσείς, ο προηγούμενος ταξιτζής.', "That's what you said… no, not you, the last cabbie."]], 1],
    [['Διαβάσατε;', 'Did you study?'], [['Τι εννοείτε;', 'How do you mean?']], 0]] },
  { id: 'football', say: [['Το είδατε το ματς χθες;', 'Did you see the match last night?']], ask: [
    [['Ήταν πέναλτι.', 'It was a penalty.'], [['Επιτέλους ένας λογικός άνθρωπος!', 'At last, a reasonable person!']], 1],
    [['Δεν ήταν πέναλτι.', 'It was not a penalty.'], [['Κατάλαβα. Ας μιλήσουμε για τον καιρό.', "I see. Let's talk about the weather."]], 0]] },
  { id: 'plant', say: [['Προσέχετε στις στροφές, κρατάω έναν βασιλικό.', "Careful on the bends, I'm holding a basil plant."], ['Τον λένε Βασίλη.', 'His name is Vasilis.']] },
  ...here({ athens: [
    { id: 'grandma', old: true, say: [['Στα χρόνια μου, παιδί μου, από δω περνούσε το τραμ.', 'In my day, my child, the tram ran through here.'], ['Και πηγαίναμε για μπάνιο στο Φάληρο με τις ρόμπες.', 'And we went swimming at Faliro in our dressing gowns.']] },
  ], thessaloniki: [
    { id: 'grandma', old: true, say: [['Στα χρόνια μου, παιδί μου, από την Εγνατία περνούσε το τραμ.', 'In my day, my child, the tram ran down Egnatia.'], ['Και για μπάνιο παίρναμε το καραβάκι, από την παραλία απέναντι.', 'And for a swim we took the little boat from the front, across the bay.']] },
    { id: 'relaxed', say: [['Μη βιάζεστε. Χαλαρά, Θεσσαλονίκη είμαστε.', "Don't rush. Easy now, this is Thessaloniki."]], ask: [
      [['Χαλαρά, αλλά πού θα παρκάρω;', 'Easy, yes, but where will I park?'], [['Διπλά. Όπως όλοι.', 'Double. Like everybody.']], 1],
      [['Εγώ από Αθήνα είμαι.', "I'm from Athens."], [['Δεν πειράζει. Κανείς δεν είναι τέλειος.', "Never mind. Nobody's perfect."]], 1]] },
    { id: 'bougatsa', say: [['Μπουγάτσα με κρέμα ή με τυρί; Προσέξτε τι θα πείτε.', 'Bougatsa with custard or with cheese? Careful what you answer.']], ask: [
      [['Με κρέμα, και μπόλικη κανέλα.', 'Custard, with plenty of cinnamon.'], [['Σωστός. Μπορείτε να συνεχίσετε.', 'Correct. You may drive on.']], 1],
      [['Με τυρί.', 'Cheese.'], [['Κι αυτό το δέχομαι. Με γάλα δίπλα.', 'I will allow that too. With a glass of milk.']], 1]] },
  ], heraklion: [
    { id: 'grandma', old: true, say: [['Στα χρόνια μου, παιδί μου, μέσα στα τείχη ήταν όλη η πόλη. Παραέξω, αμπέλια.', 'In my day, my child, the whole town was inside the walls. Beyond them, vineyards.'], ['Τώρα τα αμπέλια έγιναν πάρκινγκ. Και πάλι δεν βρίσκεις θέση.', 'Now the vineyards are car parks. And you still cannot find a space.']] },
    { id: 'raki', say: [['Μια ρακή την ήπια, δεν το κρύβω. Για το καλωσόρισμα.', "I had one raki, I won't hide it. To be polite."]], ask: [
      [['Μία;', 'One?'], [['Μία παρέα. Τα ποτήρια δεν τα μετράμε.', 'One evening. The glasses we do not count.']], 1],
      [['Γι’ αυτό πήρατε ταξί. Μπράβο.', 'That is why you took a cab. Well done.'], [['Να σας κεράσω κι εσάς. Όταν σχολάσετε.', 'One for you too, on me. When you finish work.']], 1]] },
    { id: 'relaxed', say: [['Σιγά σιγά, κουμπάρε. Στην Κρήτη είμαστε, δεν μας κυνηγάει κανείς.', 'Easy, my friend. This is Crete, nobody is chasing us.']], ask: [
      [['Μόνο το λεωφορείο από πίσω.', 'Only the bus behind us.'], [['Ας περιμένει. Κι αυτό Κρητικός το οδηγεί.', 'Let it wait. A Cretan is driving that too.']], 1],
      [['Εγώ από Αθήνα είμαι.', "I'm from Athens."], [['Θα σας περάσει. Με τον αέρα και το λάδι.', 'You will get over it. The air and the olive oil will see to that.']], 1]] },
    { id: 'meltemi', say: [['Σήμερα φυσάει νοτιάς. Αύριο θα έχουμε όλη τη Σαχάρα στο μπαλκόνι.', 'It is blowing from the south today. Tomorrow we shall have the whole Sahara on the balcony.'], ['Το αυτοκίνητο το έπλυνα χθες, εννοείται.', 'I washed the car yesterday, of course.']] },
  ] }),
  { id: 'tax', say: [['Απόδειξη θα κόψετε, έτσι;', "You'll give me a receipt, won't you?"]], ask: [
    [['Εννοείται.', 'Of course.'], [['Πρώτη φορά το ακούω χωρίς αναστεναγμό.', "First time I've heard that without a sigh."]], 1],
    [['Χωρίς απόδειξη πάει φθηνότερα…', "It's cheaper without…"], [['Δουλεύω στην εφορία.', 'I work at the tax office.']], -1]] },
  { id: 'dream', say: [['Αν δεν ήσασταν ταξιτζής, τι θα θέλατε να είστε;', "If you weren't a cab driver, what would you like to be?"]], ask: [
    [['Καπετάνιος.', 'A ship captain.'], [['Ίδια δουλειά είναι. Με λιγότερες λακκούβες.', "Same job. Fewer potholes."]], 1],
    [['Συνταξιούχος.', 'Retired.'], [['Αυτό δεν είναι όνειρο, είναι επιστημονική φαντασία.', "That's not a dream, that's science fiction."]], 1]] },
  { id: 'keys', say: [['Μισό λεπτό… τα κλειδιά… Α, εδώ είναι.', 'Hang on… my keys… ah, here they are.'], ['Λάθος συναγερμός. Συνεχίζουμε.', 'False alarm. Carry on.']] },
  { id: 'date', say: [['Πάω σε πρώτο ραντεβού. Πώς σας φαίνομαι;', "I'm going on a first date. How do I look?"]], ask: [
    [['Άψογα! Σκέτη ζωγραφιά.', 'Flawless! Pretty as a picture.'], [['Θα σας καλέσω στον γάμο.', "I'll invite you to the wedding."]], 1],
    [['Έχετε κάτι στα δόντια.', 'You have something in your teeth.'], [['Ποπό! Με σώσατε!', 'Oh no! You saved me!']], 1]] },
  { id: 'app', say: [['Χωρίς GPS οδηγείτε; Σεβασμός.', "You drive without a GPS? Respect."], ['Εμένα με έστειλε μια φορά μέσα σε σκάλες.', 'Mine once sent me down a flight of stairs.']] },
  { id: 'horn', say: [['Ξέρετε ποιος είναι ο μικρότερος χρόνος στον κόσμο;', 'Do you know the shortest unit of time in the world?'], [`Από το πράσινο φανάρι μέχρι την πρώτη κόρνα ${CITY.in}.`, `From the green light to the first horn in ${CITY.en}.`]] },
  { id: 'oranges', say: [['Βλέπετε τις νεραντζιές; Μην τα φάτε τα νεράντζια, είναι πικρά.', "See the bitter orange trees? Don't eat the fruit, it's bitter."], ['Τα κάνει γλυκό η γιαγιά μου. Έτσι τρώγονται.', 'My grandmother makes spoon sweets from them. That way they are good.']] },
  { id: 'laundry', say: [['Τώρα θυμήθηκα ότι άφησα τη μπουγάδα έξω.', 'I just remembered I left the laundry out.']], when: (c) => c.rain > 0.1 },
  // ---- weather and time of day
  { id: 'wet1', when: (c) => c.rain > 0.1, say: [['Με δυο σταγόνες βροχή παραλύει η πόλη.', 'Two drops of rain and the city grinds to a halt.'], ['Λες και είμαστε από ζάχαρη.', 'As if we were made of sugar.']] },
  { id: 'wet2', when: (c) => c.rain > 0.1, say: [['Πάλι καλά που σταματήσατε, έγινα μούσκεμα.', 'Good thing you stopped, I got soaked.']], ask: [
    [['Έχω χαρτομάντιλα εδώ, πάρτε.', 'I have tissues here, take some.'], [['Είστε θησαυρός.', 'You are a treasure.']], 1],
    [['Προσέξτε τα καθίσματα!', 'Mind the seats!'], [['…Μάλιστα.', '…Right.']], -1]] },
  { id: 'heat', when: (c) => c.rain < 0.05 && c.hour > 11 && c.hour < 18, say: [['Ζέστη! Τα παπούτσια μου κολλάνε στην άσφαλτο.', "It's hot! My shoes are sticking to the asphalt."]], ask: [
    [['Βάζω το αιρκοντίσιον στο τέρμα.', "I'll turn the air-con all the way up."], [['Ο Θεός να σας έχει καλά.', 'God bless you.']], 1],
    [['Ανοίξτε το παράθυρο.', 'Open the window.'], [['Μπαίνει πιο ζεστό από μέσα!', "It's even hotter coming in!"]], 0]] },
  { id: 'morning', when: (c) => c.hour > 5 && c.hour < 11, say: [['Πρωί πρωί, και ήδη άργησα.', 'First thing in the morning, and I am already late.'], ['Το αφεντικό μου ξέρει πλέον όλες τις δικαιολογίες.', 'By now my boss knows every excuse.']] },
  { id: 'sunset', when: (c) => c.hour > 17.5 && c.hour < 20.5 && c.rain < 0.05, say: [['Κοιτάξτε φως! Γι’ αυτό το φως ερχόταν ο κόσμος με τα πλοία.', 'Look at that light! People used to come by ship for this light.']] },
  { id: 'night1', when: (c) => c.hour > 22 || c.hour < 5, say: [[`Τέτοια ώρα ${CITY.the} είναι πιο όμορφη. Δεν φαίνονται οι κεραίες.`, `${CITY.en} is prettier at this hour. You can't see the antennas.`]] },
  { id: 'night2', when: (c) => c.hour > 23 || c.hour < 5, say: [['Μόλις σχόλασα. Νοσοκόμος, διπλοβάρδια.', 'I just got off work. Nurse, double shift.']], ask: [
    [['Ξεκουραστείτε, σας πάω ήσυχα.', "Rest, I'll drive gently."], [['Αν αποκοιμηθώ, ξυπνήστε με στην πόρτα.', 'If I fall asleep, wake me at the door.']], 1],
    [['Κι εγώ διπλοβάρδια κάνω.', "I'm on a double shift too."], [['Τότε κουβεντιάστε μου, να μην κοιμηθούμε κι οι δύο.', 'Then talk to me, so we do not both fall asleep.']], 1]] },
  // ---- places on the way
  ...here({ athens: [
    { id: 'parliament', when: near(/Syntagma/, 230), say: [['Η Βουλή, βλέπετε, χτίστηκε για παλάτι. Του Όθωνα.', 'Parliament was built as a palace, you know. For King Otto.'], ['Από τότε δεν βρήκε ησυχία.', "It hasn't known a quiet day since."]] },
    { id: 'acropolis', old: true, when: near(/Acropolis/, 420), say: [['Σαράντα χρόνια Αθηναίος, και στην Ακρόπολη ανέβηκα μια φορά. Με το σχολείο.', 'Forty years an Athenian, and I climbed the Acropolis once. With school.']], ask: [
      [['Κι εγώ το ίδιο!', 'Me too!'], [['Να κανονίσουμε. Τουλάχιστον θα παρκάρετε εσείς.', "We should go. At least you'd do the parking."]], 1],
      [['Πρέπει να πάτε τώρα, το απόγευμα.', 'You should go now, in the evening.'], [['Σωστά. Αύριο. Οπωσδήποτε αύριο.', 'Right. Tomorrow. Definitely tomorrow.']], 1]] },
    { id: 'omonia', when: near(/Omonia/, 280), say: [['Η Ομόνοια… έχει αλλάξει περισσότερες φορές σχέδιο κι από κουρτίνα.', 'Omonia… it has been redesigned more often than a pair of curtains.']] },
    { id: 'monastiraki', when: near(/Monastiraki/, 350), say: [['Στο Μοναστηράκι πούλησε ο θείος μου ένα «αρχαίο» ρολόι.', 'My uncle sold an "ancient" watch in Monastiraki.'], ['Ψηφιακό ήταν.', 'It was digital.']] },
    { id: 'stadium', when: near(/Stadium|Kallimarmaro/, 380), say: [['Το Καλλιμάρμαρο! Εδώ έγιναν οι πρώτοι Ολυμπιακοί, το 1896.', 'The Kallimarmaro! The first modern Olympics were here, in 1896.'], ['Εγώ λαχάνιασα ανεβαίνοντας για φωτογραφία.', 'I got out of breath climbing up for a photo.']] },
    { id: 'university', when: near(/Propylaia|University|Academy/, 300), say: [['Βλέπετε την Ακαδημία; Η Αθηνά από πάνω και τα περιστέρια από πάνω της.', 'See the Academy? Athena on top, and the pigeons on top of her.']] },
    { id: 'exarchia', when: near(/Exarch/, 380), say: [['Στα Εξάρχεια έμενα φοιτητής. Τρεις σε ένα δωμάτιο, και ένα μπουζούκι.', 'I lived in Exarchia as a student. Three of us in a room, and a bouzouki.']] },
    { id: 'evangelismos', when: near(/Evangelismos/, 300), say: [['Στον Ευαγγελισμό γεννήθηκα εγώ. Τον γιατρό ακόμα τον ψάχνουν.', 'I was born at Evangelismos. They are still looking for the doctor.']] },
  ], thessaloniki: [
    { id: 'whitetower', when: near(/White Tower/, 330), say: [['Τον Λευκό Πύργο, ξέρετε, τον έβαψε ένας φυλακισμένος, για να τον αφήσουν ελεύθερο.', 'A prisoner whitewashed the White Tower, you know, to win his freedom.'], ['Εγώ έβαψα ένα δυάρι και ακόμα πληρώνω ενοίκιο.', "I painted a two-room flat and I'm still paying rent."]] },
    { id: 'aristotelous', when: near(/Aristotelous/, 260), say: [['Αν πιάσετε το δάχτυλο του ποδιού του Αριστοτέλη, λένε, σας έρχεται σοφία.', "If you touch Aristotle's big toe, they say, you become wise."]], ask: [
      [['Εγώ το έπιασα. Δεν έγινε τίποτα.', 'I touched it. Nothing happened.'], [['Το αριστερό ή το δεξί;', 'The left or the right?']], 1],
      [['Οι ταξιτζήδες δεν το χρειαζόμαστε.', "Cab drivers don't need it."], [['Εμ, βέβαια. Αυτός εσάς θα έπρεπε να πιάσει.', 'Of course. He should be touching yours.']], 1]] },
    { id: 'kamara', when: near(/Kamara/, 280), say: [['«Στην Καμάρα στις οκτώ.» Όλη η πόλη έχει περιμένει κάποιον εδώ.', '"Kamara at eight." The whole city has waited for somebody here.'], ['Εγώ περιμένω ακόμα. Από το ενενήντα τέσσερα.', "I'm still waiting. Since ninety-four."]] },
    { id: 'rotunda', when: near(/Rotunda/, 260), say: [['Η Ροτόντα έκλεισε χίλια επτακόσια χρόνια. Και δεν στάζει.', 'The Rotunda is seventeen hundred years old. And it does not leak.'], ['Το δικό μου το ταβάνι είναι του ογδόντα.', 'My own ceiling is from nineteen eighty.']] },
    { id: 'ladadika', when: near(/Ladadika/, 260), say: [['Στα Λαδάδικα πουλούσαν λάδι. Τώρα πουλάνε τσίπουρο. Πάλι γλιστράει ο κόσμος.', 'They used to sell oil in Ladadika. Now they sell tsipouro. People still slip.']] },
    { id: 'kastra', old: true, when: near(/Kastra|Yedi Kule/, 420), say: [['Στα Κάστρα γεννήθηκα. Από την αυλή μας βλέπαμε μέχρι τον Όλυμπο.', 'I was born up in Kastra. From our yard we could see as far as Olympus.'], ['Τώρα βλέπω το μπαλκόνι του απέναντι. Καλός άνθρωπος, αλλά Όλυμπος δεν είναι.', 'Now I see the balcony across the street. A nice man, but no Olympus.']] },
    { id: 'toumba', when: near(/PAOK stadium/, 450), say: [['Εδώ δεν λέμε ποια ομάδα είμαστε. Απλώς κουνάμε το κεφάλι.', "Around here we don't say which team we support. We just nod."]] },
    { id: 'charilaou', when: near(/stadium of Aris/, 450), say: [['Το γήπεδο του Άρη. Ο παππούς μου είχε διαρκείας πριν γίνει το γήπεδο.', 'The stadium of Aris. My grandfather had a season ticket before there was a stadium.']] },
    { id: 'gulf', when: near(/Concert Hall|White Tower|Umbrellas/, 500), say: [['Μυρίζετε τη θάλασσα; Κάποιοι λένε ότι είναι ο Θερμαϊκός. Εγώ λέω ότι είναι χαρακτήρας.', 'Can you smell the sea? Some say it is the gulf. I say it is character.']] },
  ], heraklion: [
    { id: 'lions', when: near(/Lions Square/, 260), say: [['«Στα Λιοντάρια στις εννιά.» Όλο το Ηράκλειο εκεί δίνει ραντεβού.', '"At the Lions at nine." That is where all of Heraklion meets.'], ['Και όλο το Ηράκλειο έρχεται στις δέκα.', 'And all of Heraklion turns up at ten.']] },
    { id: 'koules', when: near(/Koules/, 420), say: [['Τον Κούλε, βλέπετε, οι Βενετοί τον έχτισαν πάνω σε καράβια γεμάτα πέτρες.', 'The Venetians, you know, built the Koules on sunken ships full of stones.'], ['Πεντακόσια χρόνια τον δέρνει το κύμα. Εμένα η πολυκατοικία μου ράγισε με το τραμπολίνο του τρίτου.', 'Five hundred years of waves have not moved it. My block of flats cracked from a trampoline on the third floor.']] },
    { id: 'minas', when: near(/Agios Minas/, 260), say: [['Ο Άγιος Μηνάς φυλάει την πόλη. Καβάλα στο άλογο, λένε, γυρνούσε τη νύχτα τους δρόμους.', 'Saint Minas guards the city. They say he used to ride the streets at night on his horse.'], ['Σήμερα θα έψαχνε κι αυτός να παρκάρει.', 'These days he too would be looking for a place to park.']] },
    { id: 'kazantzakis', old: true, when: near(/Martinengo|Kazantzakis/, 420), say: [['Εδώ πάνω στα τείχη είναι ο Καζαντζάκης. «Δεν ελπίζω τίποτα, δεν φοβάμαι τίποτα, είμαι λέφτερος.»', 'Kazantzakis lies up here on the walls. "I hope for nothing, I fear nothing, I am free."'], ['Σαν ταξιτζής μετά τη βάρδια.', 'Like a cab driver after his shift.']] },
    { id: 'knossos', when: near(/Knossos/, 500), say: [['Τέσσερις χιλιάδες χρόνια πριν, στην Κνωσό είχαν αποχέτευση.', 'Four thousand years ago they had drains at Knossos.'], ['Στη γειτονιά μου περιμένουμε ακόμα το συνεργείο.', 'In my street we are still waiting for the men to come.']] },
    { id: 'museum', when: near(/Archaeological Museum/, 260), say: [['Στο μουσείο έχει έναν δίσκο που κανείς δεν μπορεί να διαβάσει.', 'There is a disc in the museum that nobody can read.'], ['Σαν τον λογαριασμό του ρεύματος.', 'Like the electricity bill.']] },
    { id: 'market', when: near(/1866|Market/, 240), say: [['Στην αγορά της 1866 ο παππούς μου πουλούσε στιβάνια. Μπότες για μια ζωή.', 'My grandfather sold stivania in the market on 1866 Street. Boots for a lifetime.'], ['Τώρα πουλάνε μαγνητάκια. Για ένα ψυγείο.', 'Now they sell magnets. For a refrigerator.']] },
    { id: 'chaniagate', when: near(/Chania Gate/, 300), say: [['Από τη Χανιόπορτα έμπαιναν με τα γαϊδούρια, και έκαναν ουρά.', 'They used to come in at the Chania Gate with their donkeys, and queue.'], ['Τα γαϊδούρια έφυγαν. Η ουρά έμεινε.', 'The donkeys are gone. The queue is still here.']] },
    { id: 'harbour', when: near(/port|Harbour/, 380), say: [['Το καράβι της γραμμής ακόμα το ακούω το πρωί και ξυπνάω.', 'I still wake up to the ferry from Piraeus in the morning.'], ['Δεν χρειάστηκα ξυπνητήρι ποτέ. Μόνο ησυχία.', 'I have never needed an alarm clock. Only some peace.']] },
  ] }),
  // ---- how the ride is going
  { id: 'fast', when: (c) => c.speed > 17, say: [['Δεν βιάζομαι ΤΟΣΟ πολύ, ξέρετε.', "I'm not in THAT much of a hurry, you know."]] },
  { id: 'slow', when: (c) => c.stopped > 14, say: [['Με τα πόδια θα είχα φτάσει… Πλάκα κάνω. Μάλλον.', "I'd have got there on foot… Just kidding. Probably."]] },
];

export const TOURIST = [
  ...here({ athens: [
    { id: 't1', say: [['Συγγνώμη, αυτό στον λόφο είναι ο Παρθενώνας;', 'Excuse me, is that the Parthenon on the hill?']], ask: [
      [['Ναι! Δυόμισι χιλιάδων χρόνων.', 'Yes! Two and a half thousand years old.'], [['Απίστευτο. Και ακόμα έχουν σκαλωσιές;', "Incredible. And they still haven't taken the scaffolding down?"]], 1],
      [['Όχι, το σπίτι της πεθεράς μου.', "No, my mother-in-law's house."], [['Χαχα! Ωραίες κολόνες έχει.', 'Haha! She has lovely columns.']], 1]] },
  ], thessaloniki: [
    { id: 't1', say: [['Συγγνώμη, αυτός ο λευκός πύργος… γιατί δεν είναι λευκός;', 'Excuse me, this White Tower… why is it not white?']], ask: [
      [['Ήταν. Ξεθώριασε από τις φωτογραφίες.', 'It was. All those photographs wore it off.'], [['Θα βγάλω μόνο μία, το υπόσχομαι.', "I'll only take one, I promise."]], 1],
      [['Θέλει ένα χέρι.', 'It needs a coat of paint.'], [['Στην πατρίδα μου θα τον είχαν κάνει ξενοδοχείο.', 'Back home they would have made it a hotel.']], 1]] },
  ], heraklion: [
    { id: 't1', say: [['Συγγνώμη, ο Μινώταυρος… έχει ωράριο επισκέψεων;', 'Excuse me, the Minotaur… does he have visiting hours?']], ask: [
      [['Οκτώ με οκτώ. Δευτέρα ρεπό.', 'Eight to eight. Mondays off.'], [['Τέλεια. Να του φέρουμε κάτι;', 'Perfect. Should we bring him something?']], 1],
      [['Μόνο με ραντεβού.', 'By appointment only.'], [['Χαχα! Σαν τον οδοντίατρό μου.', 'Haha! Like my dentist.']], 1]] },
  ] }),
  { id: 't2', say: [['Γιατί κορνάρουν όλοι;', 'Why is everybody honking?']], ask: [
    [['Λένε καλημέρα.', "They're saying good morning."], [['Τι φιλικοί άνθρωποι!', 'Such friendly people!']], 1],
    [['Δεν ξέρει κανείς.', 'Nobody knows.'], [['Μου αρέσει αυτή η πόλη.', 'I like this city.']], 1]] },
  { id: 't3', say: [['Μάζεψα ένα πορτοκάλι από το δέντρο στον δρόμο. Ήταν… φρικτό.', 'I picked an orange from a tree in the street. It was… horrible.'], ['Κανείς δεν μας το είπε!', 'Nobody warned us!']] },
  { id: 't4', say: [['Πώς λέγεται το «cheers» στα ελληνικά;', 'How do you say "cheers" in Greek?']], ask: [
    [['Γεια μας!', 'Yia mas!'], [['Γιάμας! Θα το λέω όλη νύχτα.', "Yamas! I'll be saying it all night."]], 1],
    [['Ευχαριστώ.', 'Efharisto.'], [['Εφκαριστό! …Γιατί γελάτε;', 'Efkaristo! …Why are you laughing?']], 0]] },
  { id: 't5', say: [['Μας είπαν ότι το μουσείο κλείνει στις τρεις. Ή στις οκτώ. Ή δεν ανοίγει.', "We were told the museum closes at three. Or at eight. Or it doesn't open."]] },
  { id: 't6', say: [['Περπατήσαμε είκοσι χιλιόμετρα σήμερα. Με σαγιονάρες.', 'We walked twenty kilometres today. In flip-flops.'], [`Αυτό το κάθισμα είναι το ωραιότερο μνημείο ${CITY.of}.`, `This seat is the finest monument in ${CITY.en}.`]] },
];

/** The same lines when a woman says them. */
export const HERS = {
  'Καλά, καλά. Θα το βρω μόνος μου.': 'Καλά, καλά. Θα το βρω μόνη μου.',
  'Σαράντα χρόνια Αθηναίος, και στην Ακρόπολη ανέβηκα μια φορά. Με το σχολείο.': 'Σαράντα χρόνια Αθηναία, και στην Ακρόπολη ανέβηκα μια φορά. Με το σχολείο.',
  'Στα Εξάρχεια έμενα φοιτητής. Τρεις σε ένα δωμάτιο, και ένα μπουζούκι.': 'Στα Εξάρχεια έμενα φοιτήτρια. Τρεις σε ένα δωμάτιο, και ένα μπουζούκι.',
  'Μόλις σχόλασα. Νοσοκόμος, διπλοβάρδια.': 'Μόλις σχόλασα. Νοσοκόμα, διπλοβάρδια.',
};

/** Picks a talk that fits the moment and has not been heard lately. */
export function nextTalk(c, heard) {
  const pool = c.tourist ? [...TOURIST] : TALKS;
  const fits = pool.filter((t) => !heard.includes(t.id) && (!t.old || c.old) && (!t.when || t.when(c)));
  if (!fits.length) return null;
  // what is happening right now beats small talk
  const special = fits.filter((t) => t.when);
  const from = special.length && Math.random() < 0.7 ? special : fits;
  return from[Math.floor(Math.random() * from.length)];
}
