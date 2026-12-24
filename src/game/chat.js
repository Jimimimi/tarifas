// What passengers talk about. A line is [Greek, English]. A talk may end in a question the driver answers.
// `old` talks need a passenger who is not young.
// when(c): c = { hour, rain, speed, stopped, tourist, near(regex): metres to a famous place }
import { CITY, here } from '../../tools/cities.mjs';

const PRETTY = { η: 'όμορφη', ο: 'όμορφος', το: 'όμορφο', τα: 'όμορφα', οι: 'όμορφες' }[CITY.the.split(' ')[0]]; // some cities are one, some are many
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
  ], patras: [
    { id: 'grandma', old: true, say: [['Στα χρόνια μου, παιδί μου, το τρένο περνούσε μέσα από την Όθωνος Αμαλίας, δίπλα στα τραπεζάκια.', 'In my day, my child, the train ran along Othonos Amalias, right past the café tables.'], ['Και για μπάνιο πηγαίναμε στην Πλαζ με το λεωφορείο.', 'And for a swim we took the bus to Plaz beach.']] },
    { id: 'carnival', say: [['Στο καρναβάλι τι θα ντυθείτε φέτος;', 'What will you dress up as for the carnival this year?']], ask: [
      [['Ταξιτζής.', 'A cab driver.'], [['Μην το λέτε δυνατά, θα σας πάρουν την ιδέα.', "Don't say it out loud, somebody will steal it."]], 1],
      [['Δεν ντύνομαι εγώ.', "I don't dress up."], [['Στην Πάτρα; Αυτό είναι ήδη μεταμφίεση.', 'In Patras? That is a disguise already.']], 1]] },
    { id: 'student', say: [['Ήρθα για τέσσερα χρόνια να σπουδάσω. Πάνε εφτά.', 'I came here to study for four years. That was seven years ago.'], ['Δεν φταίω εγώ. Φταίει το τσιπουράκι.', "It's not my fault. It's the tsipouro."]] },
  ], heraklion: [
    { id: 'grandma', old: true, say: [['Στα χρόνια μου, παιδί μου, μέσα στα τείχη ήταν όλη η πόλη. Παραέξω, αμπέλια.', 'In my day, my child, the whole town was inside the walls. Beyond them, vineyards.'], ['Τώρα τα αμπέλια έγιναν πάρκινγκ. Και πάλι δεν βρίσκεις θέση.', 'Now the vineyards are car parks. And you still cannot find a space.']] },
    { id: 'raki', say: [['Μια ρακή την ήπια, δεν το κρύβω. Για το καλωσόρισμα.', "I had one raki, I won't hide it. To be polite."]], ask: [
      [['Μία;', 'One?'], [['Μία παρέα. Τα ποτήρια δεν τα μετράμε.', 'One evening. The glasses we do not count.']], 1],
      [['Γι’ αυτό πήρατε ταξί. Μπράβο.', 'That is why you took a cab. Well done.'], [['Να σας κεράσω κι εσάς. Όταν σχολάσετε.', 'One for you too, on me. When you finish work.']], 1]] },
    { id: 'relaxed', say: [['Σιγά σιγά, κουμπάρε. Στην Κρήτη είμαστε, δεν μας κυνηγάει κανείς.', 'Easy, my friend. This is Crete, nobody is chasing us.']], ask: [
      [['Μόνο το λεωφορείο από πίσω.', 'Only the bus behind us.'], [['Ας περιμένει. Κι αυτό Κρητικός το οδηγεί.', 'Let it wait. A Cretan is driving that too.']], 1],
      [['Εγώ από Αθήνα είμαι.', "I'm from Athens."], [['Θα σας περάσει. Με τον αέρα και το λάδι.', 'You will get over it. The air and the olive oil will see to that.']], 1]] },
    { id: 'meltemi', say: [['Σήμερα φυσάει νοτιάς. Αύριο θα έχουμε όλη τη Σαχάρα στο μπαλκόνι.', 'It is blowing from the south today. Tomorrow we shall have the whole Sahara on the balcony.'], ['Το αυτοκίνητο το έπλυνα χθες, εννοείται.', 'I washed the car yesterday, of course.']] },
  ], larissa: [
    { id: 'grandma', old: true, say: [['Στα χρόνια μου, παιδί μου, στον Πηνειό κάναμε μπάνιο. Στο Αλκαζάρ.', 'In my day, my child, we swam in the Pineios. At Alkazar.'], ['Τώρα ούτε οι πάπιες δεν μπαίνουν χωρίς σκέψη.', 'Now even the ducks think twice.']] },
    { id: 'heat', say: [['Λένε ότι έχουμε ζέστη εδώ. Εμείς το λέμε απλώς Ιούλιο.', 'They say it gets hot here. We just call it July.']], ask: [
      [['Πέρσι έψησα αυγό στο καπό.', 'Last year I fried an egg on the bonnet.'], [['Μόνο ένα; Δροσιά είχε.', 'Only one? It must have been cool.']], 1],
      [['Έχω κλιματισμό.', 'I have air conditioning.'], [['Τότε πάρτε τον μακρύ δρόμο.', 'Then take the long way.']], 1]] },
    { id: 'coffee', say: [['Πάω για έναν καφέ. Θα γυρίσω το βράδυ.', "I'm going for a coffee. I'll be back tonight."]], ask: [
      [['Έναν μόνο;', 'Just the one?'], [['Έναν. Εδώ τον πίνουμε σωστά, με τις ώρες.', 'One. We drink it properly here, by the hour.']], 1],
      [['Και η δουλειά;', 'And work?'], [['Αυτή είναι η δουλειά. Όλα στον καφέ κλείνονται.', 'That is work. Everything here is settled over coffee.']], 1]] },
  ], volos: [
    { id: 'grandma', old: true, say: [['Στα χρόνια μου, παιδί μου, το τρενάκι περνούσε μέσα από την πόλη και πήγαινε στο Πήλιο.', 'In my day, my child, the little train ran right through town and up to Pelion.'], ['Τόσο αργά, που κατεβαίναμε, κόβαμε σύκα και ξανανεβαίναμε.', 'So slowly that we got off, picked figs and got on again.']] },
    { id: 'tsipouro', say: [['Τσίπουρο με γλυκάνισο ή χωρίς; Προσέξτε τι θα πείτε.', 'Tsipouro with aniseed or without? Careful what you answer.']], ask: [
      [['Χωρίς. Να καταλαβαίνω τι πίνω.', 'Without. So that I know what I am drinking.'], [['Μάλιστα. Άνθρωπος με αρχές.', 'I see. A person of principle.']], 1],
      [['Με γλυκάνισο. Αλλά τώρα οδηγώ.', "With. But I'm driving now."], [['Σωστός. Θα το πιω εγώ και για τους δυο μας.', "Quite right. I'll drink it for both of us."]], 1]] },
    { id: 'mezes', say: [['Στα τσιπουράδικα δεν παραγγέλνεις φαγητό. Παραγγέλνεις τσίπουρο και έρχεται ό,τι θέλει η θάλασσα.', 'In a tsipouro place you do not order food. You order tsipouro, and whatever the sea feels like comes with it.'], ['Μια φορά ήρθε αστακός. Ακόμα το συζητάμε.', 'Once it was a lobster. We still talk about it.']] },
    { id: 'bikes', say: [['Εδώ είναι ίσιωμα, όλοι πάμε με ποδήλατο. Εγώ σήμερα έχω λάστιχο.', 'It is flat here, we all go by bicycle. Today I have a puncture.']] },
  ], ioannina: [
    { id: 'grandma', old: true, say: [['Στα χρόνια μου, παιδί μου, η λίμνη πάγωνε και την περνούσαμε με τα πόδια.', 'In my day, my child, the lake froze over and we crossed it on foot.'], ['Στο Νησί πηγαίναμε για καφέ, και γυρίζαμε πριν λιώσει.', 'We went to the Island for a coffee, and came back before it melted.']] },
    { id: 'pie', say: [['Πίτα τρώτε; Γιατί εδώ, αν πείτε όχι, δεν θα σας ξαναμιλήσουν.', 'Do you eat pie? Because if you say no around here, nobody will talk to you again.']], ask: [
      [['Τρώω, και αφήνω και τις άκρες για το τέλος.', 'I do, and I save the crust for last.'], [['Ηπειρώτης! Το κατάλαβα από την πρώτη στροφή.', 'An Epirote! I knew it from the first bend.']], 1],
      [['Προτιμώ το σουβλάκι.', 'I prefer souvlaki.'], [['Μη σας ακούσει η μάνα μου. Κάνει δεκαεπτά πίτες.', "Don't let my mother hear you. She makes seventeen kinds of pie."]], 0]] },
    { id: 'baklava', say: [['Κρατάω ένα κουτί γιαννιώτικο μπακλαβά. Σιγά στις λακκούβες, έχει σιρόπι.', 'I am holding a box of Ioannina baklava. Easy on the potholes, there is syrup.']], ask: [
      [['Για το σιρόπι θα πάω με είκοσι.', 'For the syrup I will do twenty.'], [['Σας αξίζει ένα κομμάτι. Μεγάλο.', 'You deserve a piece. A big one.']], 1],
      [['Αν στάξει, τον τρώμε εδώ.', 'If it drips, we eat it here.'], [['Μου αρέσει πώς σκέφτεστε.', 'I like the way you think.']], 1]] },
    { id: 'umbrella', say: [['Ομπρέλα έχετε μαζί; Στα Γιάννενα ή βρέχει ή μόλις σταμάτησε.', 'Do you have an umbrella? In Ioannina it is either raining or has only just stopped.']] },
  ], chalcis: [
    { id: 'grandma', old: true, say: [['Στα χρόνια μου, παιδί μου, κολυμπούσαμε μπροστά στην παραλία. Δεν είχε καφετέριες.', 'In my day, my child, we swam right off the sea front. There were no cafes.'], ['Μπαίναμε στην παλιά γέφυρα και μας έβγαζε το ρέμα στο Κόκκινο Σπίτι.', 'We went in at the old bridge, and the current let us out at the Red House.']] },
    { id: 'waters', say: [['Τα νερά πάνω πάνε τώρα ή κάτω; Έχω βάλει στοίχημα.', 'Is the current running up or down just now? I have a bet on it.']], ask: [
      [['Πάνω. Το είδα πριν λίγο.', 'Up. I saw it just now.'], [['Κερδίζω δύο ούζα. Τα μισά δικά σας.', "Then I've won two ouzos. Half of them are yours."]], 1],
      [['Στέκονται.', 'It is standing still.'], [['Ωχ. Τότε χάσαμε όλοι.', 'Oh dear. Then we have all lost.']], 0]] },
    { id: 'octopus', say: [['Χταπόδι στα κάρβουνα ή γαύρο τηγανητό; Προσέξτε τι θα πείτε.', 'Grilled octopus or fried anchovies? Careful what you answer.']], ask: [
      [['Και τα δύο, με ούζο.', 'Both, with ouzo.'], [['Σωστός. Μπορείτε να συνεχίσετε.', 'Correct. You may drive on.']], 1],
      [['Προτιμώ το κρέας.', 'I prefer meat.'], [['Στη Χαλκίδα; Μην το ξαναπείτε δυνατά.', "In Chalcis? Don't say that aloud again."]], 0]] },
  ], serres: [
    { id: 'grandma', old: true, say: [['Στα χρόνια μου, παιδί μου, όλη η πόλη δούλευε στον καπνό.', 'In my day, my child, the whole town worked in tobacco.'], ['Και μύριζαν οι δρόμοι φύλλο μέχρι την Αγορά.', 'And the streets smelled of leaf all the way to the market.']] },
    { id: 'bougatsa', say: [['Η μπουγάτσα, για να ξέρετε, είναι από δω. Οι άλλοι την αντέγραψαν.', 'Bougatsa, just so you know, is from here. The others copied it.']], ask: [
      [['Στη Θεσσαλονίκη άλλα λένε.', 'They say otherwise in Thessaloniki.'], [['Στη Θεσσαλονίκη ποιος την πήγε; Σερραίος.', 'And who took it to Thessaloniki? A man from Serres.']], 1],
      [['Με κρέμα ή με κιμά;', 'With custard or with mince?'], [['Πρώτα με κιμά, μετά με κρέμα. Με τη σειρά.', 'First mince, then custard. In that order.']], 1]] },
    { id: 'akanes', say: [['Πάω έναν ακανέ στη θεία μου. Μη με αφήσετε να τον ανοίξω.', "I'm taking my aunt a box of akanes. Don't let me open it."]], ask: [
      [['Ένα κομματάκι δεν θα φανεί.', 'One little piece will not show.'], [['Αυτό είπα και στο προηγούμενο κουτί.', "That's what I said about the last box."]], 1],
      [['Τα χέρια μακριά από το κουτί.', 'Hands off the box.'], [['Ευχαριστώ. Αυστηρός, αλλά δίκαιος.', 'Thank you. Strict, but fair.']], 1]] },
    { id: 'track', say: [['Πίστα έχουμε στις Σέρρες, ξέρετε. Αγώνων.', 'We have a race track in Serres, you know.']], ask: [
      [['Εκεί έμαθα να οδηγώ.', "That's where I learned to drive."], [['Φαίνεται. Κόψτε λίγο.', 'It shows. Ease off a bit.']], 1],
      [['Εδώ είναι δρόμος, όχι πίστα.', 'This is a road, not a track.'], [['Πείτε το και στους άλλους.', 'Tell the others that.']], 1]] },
  ], trikala: [
    { id: 'grandma', old: true, say: [['Στα χρόνια μου, παιδί μου, στην Ασκληπιού περνούσαν κάρα.', 'In my day, my child, carts went down Asklipiou.'], ['Και τα ρούχα τα πλέναμε στον Ληθαίο. Τώρα πλένουν τα πόδια τους οι πάπιες.', 'And we washed our clothes in the Lithaios. Now the ducks wash their feet in it.']] },
    { id: 'bicycle', say: [['Εγώ κανονικά πάω με το ποδήλατο. Σήμερα μου το πήρε ο παππούς.', "I normally cycle. Today my grandfather took the bike."]], ask: [
      [['Κι εγώ ποδήλατο έχω. Στο πορτμπαγκάζ.', 'I have a bicycle too. In the boot.'], [['Έτσι! Στα Τρίκαλα χωρίς ποδήλατο δεν σε γράφουν στο ληξιαρχείο.', 'Quite right! In Trikala they will not register you without one.']], 1],
      [['Τα ποδήλατα είναι ο εχθρός.', 'Bicycles are the enemy.'], [['Μη σας ακούσουν. Είναι περισσότερα από μας.', "Don't let them hear you. They outnumber us."]], 1]] },
    { id: 'sausage', say: [['Λουκάνικο με πράσο ή χωρίς; Προσέξτε τι θα πείτε.', 'Sausage with leek or without? Careful what you answer.']], ask: [
      [['Με πράσο, και τσίπουρο δίπλα.', 'With leek, and a tsipouro beside it.'], [['Σωστός. Μπορείτε να συνεχίσετε.', 'Correct. You may drive on.']], 1],
      [['Είμαι χορτοφάγος.', "I'm a vegetarian."], [['Στα Τρίκαλα; Κουράγιο.', 'In Trikala? Be strong.']], 1]] },
  ], alexandroupoli: [
    { id: 'grandma', old: true, say: [['Στα χρόνια μου, παιδί μου, το τρένο έφτανε μέχρι τη θάλασσα.', 'In my day, my child, the train ran right down to the sea.'], ['Κατεβαίναμε με τις βαλίτσες και ο Φάρος μάς έδειχνε τον δρόμο.', 'We got off with our suitcases and the lighthouse showed us the way.']] },
    { id: 'border', say: [['Εδώ που τελειώνει η Ελλάδα, λένε οι άλλοι. Εδώ αρχίζει, λέμε εμείς.', 'This is where Greece ends, other people say. This is where it begins, we say.']], ask: [
      [['Εξαρτάται από πού έρχεσαι.', 'Depends which way you are coming from.'], [['Σοφός άνθρωπος. Συνεχίστε.', 'A wise man. Drive on.']], 1],
      [['Και το ταξίμετρο το ίδιο λέει.', 'The meter says the same.'], [['Αυτό δεν τελειώνει ποτέ.', 'That one never ends.']], 1]] },
    { id: 'kavourmas', say: [['Κουβαλάω καβουρμά από το χωριό. Αν μυρίσει, συγγνώμη.', 'I have kavourmas from the village with me. If it smells, I am sorry.']], ask: [
      [['Αν μυρίσει, θα σταματήσω για ψωμί.', 'If it smells, I will stop for bread.'], [['Τώρα μιλάτε θρακιώτικα.', 'Now you are talking like a Thracian.']], 1],
      [['Στο πορτμπαγκάζ, παρακαλώ.', 'In the boot, please.'], [['Τον καβουρμά; Στο πορτμπαγκάζ;', 'Kavourmas? In the boot?']], -1]] },
  ], xanthi: [
    { id: 'grandma', old: true, say: [['Στα χρόνια μου, παιδί μου, όλη η πόλη μύριζε καπνό.', 'In my day, my child, the whole town smelled of tobacco.'], ['Τον καλό, τον μπασμά. Όχι αυτά τα ηλεκτρονικά.', 'The good kind, the basma. Not these electronic things.']] },
    { id: 'bazaar', say: [['Σάββατο, παζάρι. Μην περάσετε από κει, θα βγούμε Τρίτη.', "Saturday means the bazaar. Don't go that way, we'd be out by Tuesday."]], ask: [
      [['Θέλω κι εγώ ντομάτες.', 'I need tomatoes myself.'], [['Τότε πάρτε και για μένα δυο κιλά.', 'Then get me two kilos as well.']], 1],
      [['Ξέρω εγώ από πού θα πάω.', 'I know which way to go.'], [['Αυτό είπε και ο προηγούμενος. Τον ψάχνουν.', 'So did the last one. They are still looking for him.']], 1]] },
    { id: 'karioka', say: [['Καριόκα ή σουτζούκ λουκούμ; Προσέξτε τι θα πείτε.', 'Karioka or soutzouk loukoum? Careful what you answer.']], ask: [
      [['Καριόκα. Πάντα.', 'Karioka. Always.'], [['Σωστός. Μπορείτε να συνεχίσετε.', 'Correct. You may drive on.']], 1],
      [['Και τα δύο.', 'Both.'], [['Βλέπω έναν άνθρωπο με εμπειρία.', 'I can see you have done this before.']], 1]] },
  ], kalamata: [
    { id: 'grandma', old: true, say: [['Στα χρόνια μου, παιδί μου, το τρένο έφτανε μέχρι το λιμάνι.', 'In my day, my child, the train ran all the way to the port.'], ['Κατεβαίναμε με την τσάντα της θάλασσας, και σφύριζε να μη μας χάσει.', 'We got off with our beach bags, and it whistled so as not to lose us.']] },
    { id: 'relaxed', say: [['Μη βιάζεστε. Όλη η πόλη μια ευθεία είναι, από το Κάστρο ως τη θάλασσα.', "Don't rush. The whole town is one straight line, from the Castle to the sea."]], ask: [
      [['Ευθεία, αλλά με μονόδρομους.', 'Straight, yes, but one way.'], [['Γι’ αυτό παίρνουμε ταξί.', "That's why we take cabs."]], 1],
      [['Εγώ από Αθήνα είμαι.', "I'm from Athens."], [['Δεν πειράζει. Τον Αύγουστο κι οι μισοί εδώ από κει είναι.', "Never mind. In August, so is half the town."]], 1]] },
    { id: 'olives', say: [['Στο χωριό έχουμε διακόσιες ρίζες ελιές. Ξέρετε τι σημαίνει αυτό;', 'We have two hundred olive trees in the village. Do you know what that means?']], ask: [
      [['Καλό λάδι!', 'Good oil!'], [['Και κακή μέση.', 'And a bad back.']], 1],
      [['Κι εγώ λάδι παίρνω από το σούπερ μάρκετ.', 'I buy my oil at the supermarket.'], [['Μη το ξαναπείτε αυτό εδώ. Θα σας φέρω εγώ έναν τενεκέ.', "Don't say that again around here. I'll bring you a can myself."]], 0]] },
  ], katerini: [
    { id: 'grandma', old: true, say: [['Στα χρόνια μου, παιδί μου, στην Παραλία πηγαίναμε με το κάρο.', 'In my day, my child, we went to the beach by cart.'], ['Μιάμιση ώρα. Εσείς τώρα κάνετε δέκα λεπτά και γκρινιάζετε.', 'An hour and a half. Now it takes you ten minutes and you grumble.']] },
    { id: 'olympus', say: [['Σήμερα φαίνεται ο Όλυμπος; Κοιτάξτε εσείς που βλέπετε μπροστά.', 'Can you see Olympus today? You look, you have the front window.']], ask: [
      [['Φαίνεται, μέχρι πάνω.', 'You can, right to the top.'], [['Τότε αύριο θα βρέξει. Έτσι έλεγε ο παππούς μου.', 'Then it will rain tomorrow. That is what my grandfather said.']], 1],
      [['Έχει σύννεφο.', 'There is a cloud.'], [['Τότε βρέχει ήδη κάπου. Έτσι έλεγε η γιαγιά μου.', 'Then it is already raining somewhere. That is what my grandmother said.']], 1]] },
    { id: 'kiwi', say: [['Έχω ένα τελάρο ακτινίδια στο πορτμπαγκάζ. Του κουνιάδου μου.', "There's a crate of kiwis in the boot. My brother-in-law's."], ['Θα σας αφήσω δυο κιλά. Δεν έχετε επιλογή.', "I'll leave you two kilos. You have no choice."]] },
  ], agrinio: [
    { id: 'grandma', old: true, say: [['Στα χρόνια μου, παιδί μου, όλη η πόλη μύριζε καπνό.', 'In my day, my child, the whole town smelled of tobacco.'], ['Από το χωράφι στην αποθήκη, κι από την αποθήκη στο τσιγάρο του παππού.', "From the field to the warehouse, and from there to grandpa's cigarette."]] },
    { id: 'olives', say: [['Στο πορτμπαγκάζ έχω έναν τενεκέ ελιές. Αγρινίου. Μη φρενάρετε απότομα.', 'I have a tin of olives in the boot. From Agrinio. Please brake gently.']], ask: [
      [['Και πώς θα σιγουρευτώ ότι είναι καλές;', 'And how do I know they are any good?'], [['Θα δοκιμάσετε. Μία. Καλά, τρεις.', 'You will try one. All right, three.']], 1],
      [['Αν χυθούν, θα πληρώσετε το πλύσιμο.', 'If they spill, you pay for the cleaning.'], [['Αν χυθούν, θα κλαίμε μαζί.', 'If they spill, we shall weep together.']], 0]] },
    { id: 'smalltown', say: [['Εσάς κάπου σας ξέρω. Τίνος είστε;', 'I know you from somewhere. Whose family are you?']], ask: [
      [['Εδώ γνωριζόμαστε όλοι.', 'Everybody knows everybody here.'], [['Ναι, αλλά εσάς σας ξέρει και η μάνα μου.', 'Yes, but even my mother knows you.']], 1],
      [['Από αλλού είμαι.', "I'm from elsewhere."], [['Δεν πειράζει. Μέχρι την πλατεία θα έχουμε βρει συγγενείς.', 'Never mind. By the square we will have found a relative in common.']], 1]] },
  ], rhodes: [
    { id: 'grandma', old: true, say: [['Στα χρόνια μου, παιδί μου, εδώ μιλούσαν ιταλικά στο σχολείο.', 'In my day, my child, they taught us in Italian at school here.'], ['Εμείς απαντούσαμε ελληνικά. Και τρώγαμε ξύλο δίγλωσσο.', 'We answered in Greek. And were told off in both.']] },
    { id: 'season', say: [['Τον Αύγουστο δεν χωράμε, τον Γενάρη χαιρετιόμαστε με τα μικρά μας ονόματα.', 'In August there is no room for us, in January we all greet each other by first name.']], ask: [
      [['Εγώ προτιμώ τον Γενάρη.', 'I prefer January.'], [['Κι εγώ. Μέχρι να δω τον λογαριασμό.', 'Me too. Until I see my bank balance.']], 1],
      [['Εγώ τον Αύγουστο, έχει δουλειά.', 'August for me, there is work.'], [['Σωστός. Θα κοιμηθούμε τον Νοέμβριο.', 'Quite right. We will sleep in November.']], 1]] },
    { id: 'melekouni', say: [['Πάω σε γάμο. Κρατάω τα μελεκούνια, γι’ αυτό σιγά στις στροφές.', "I'm off to a wedding. I'm carrying the melekouni, so easy on the bends."], ['Μέλι και σουσάμι. Αν χυθεί, δεν ξεκολλάμε ποτέ.', 'Honey and sesame. If it spills, we will never come unstuck.']] },
  ], chania: [
    { id: 'grandma', old: true, say: [['Στα χρόνια μου, παιδί μου, στο λιμάνι έδεναν καΐκια, όχι ομπρέλες.', 'In my day, my child, they tied up boats in the harbour, not parasols.'], ['Και η Νέα Χώρα ήταν περιβόλια. Πορτοκαλιές ως τη θάλασσα.', 'And Nea Chora was all orchards. Orange trees down to the sea.']] },
    { id: 'raki', say: [['Μια ρακή δεν σας κερνάω, οδηγείτε. Σας τη χρωστάω.', "I won't offer you a raki, you're driving. I owe you one."]], ask: [
      [['Το σημειώνω.', "I'll write that down."], [['Στην Κρήτη δεν τα γράφουμε αυτά. Τα θυμόμαστε.', "In Crete we don't write these down. We remember them."]], 1],
      [['Δεν πίνω.', "I don't drink."], [['Κανένας δεν πίνει. Τσουγκρίζουμε μόνο.', 'Nobody drinks. We only clink glasses.']], 1]] },
    { id: 'mantinada', say: [['Σας λέω μια μαντινάδα; Δύο στίχοι είναι, δεν θα πονέσει.', 'Shall I tell you a mantinada? Two lines, it will not hurt.']], ask: [
      [['Πείτε τη!', 'Go on!'], [['Ταξί μου μπλε, σαν θάλασσα, που τρέχεις στα Χανιά, πήγαινέ με όπου αγαπώ κι άσε την ταρίφα πια.', 'Blue taxi like the sea itself, that runs about Chania, take me wherever my love is, and never mind the meter.']], 1],
      [['Μόνο αν είναι σύντομη.', "Only if it's short."], [['Σύντομη; Ο παππούς μου έλεγε τρεις ώρες συνέχεια.', 'Short? My grandfather used to go on for three hours.']], 0]] },
  ], kavala: [
    { id: 'grandma', old: true, say: [['Στα χρόνια μου, παιδί μου, όλη η Καβάλα μύριζε καπνό.', 'In my day, my child, all of Kavala smelled of tobacco.'], ['Σφύριζαν τα καπνομάγαζα και γέμιζαν οι δρόμοι κόσμο.', 'The warehouses blew their whistles and the streets filled with people.']] },
    { id: 'uphill', say: [['Με τα πόδια δεν ανεβαίνω άλλο. Αυτή η πόλη έχει μόνο ανηφόρες.', 'I am not walking up again. This town has nothing but uphill.']], ask: [
      [['Έχει και κατηφόρες.', 'It has downhill too.'], [['Ναι, αλλά πάντα στην άλλη κατεύθυνση.', 'Yes, but always in the other direction.']], 1],
      [['Γι’ αυτό υπάρχουμε εμείς.', "That's what we are here for."], [['Και τα φρένα σας, ελπίζω.', 'And your brakes, I hope.']], 1]] },
    { id: 'kourabie', say: [['Κρατάω κουραμπιέδες από τη Νέα Καρβάλη. Μη φταρνιστεί κανείς.', "I'm holding sugar biscuits from Nea Karvali. Nobody sneeze."]], ask: [
      [['Μοσχοβολάει όλο το αμάξι!', 'The whole car smells wonderful!'], [['Πάρτε έναν. Αλλά μετά τιμόνι με το ένα χέρι.', 'Have one. But then it is one hand on the wheel.']], 1],
      [['Προσέξτε τα καθίσματα!', 'Mind the seats!'], [['Άχνη είναι, όχι τσιμέντο.', 'It is icing sugar, not cement.']], 0]] },
    { id: 'ferry', say: [['Προλαβαίνω το καράβι για Θάσο;', 'Will I make the boat to Thasos?']], ask: [
      [['Αν δεν μας πιάσει κόκκινο, ναι.', "If we don't hit a red light, yes."], [['Τότε κρατάω την αναπνοή μου.', 'Then I am holding my breath.']], 1],
      [['Έχει και αύριο καράβι.', 'There is a boat tomorrow too.'], [['Νησιώτης είστε, φαίνεται.', 'You must be an islander.']], 0]] },
  ], komotini: [
    { id: 'grandma', old: true, say: [['Στα χρόνια μου, παιδί μου, περνούσε ποτάμι μέσα από την πόλη.', 'In my day, my child, a river ran through the town.'], ['Τώρα περνάτε εσείς. Το ποτάμι κόρναρε λιγότερο.', 'Now it is you people. The river honked less.']] },
    { id: 'relaxed', say: [['Μη βιάζεστε. Εδώ όλα είναι δέκα λεπτά δρόμος.', "Don't rush. Everything here is ten minutes away."]], ask: [
      [['Και με την κίνηση;', 'And with traffic?'], [['Έντεκα.', 'Eleven.']], 1],
      [['Εγώ από Αθήνα είμαι.', "I'm from Athens."], [['Τότε πάρτε και στραγάλια για τον δρόμο. Για σας όλα είναι ταξίδι.', 'Then take some roasted chickpeas along. For you everything is a journey.']], 1]] },
    { id: 'soutzouk', say: [['Σουτζούκ λουκούμ με καρύδι ή με φιστίκι; Προσέξτε τι θα πείτε.', 'Soutzouk loukoum with walnut or with pistachio? Careful what you answer.']], ask: [
      [['Με καρύδι, το κλασικό.', 'Walnut, the classic.'], [['Σωστός. Μπορείτε να συνεχίσετε.', 'Correct. You may drive on.']], 1],
      [['Δεν τρώω γλυκά.', "I don't eat sweets."], [['Στην Κομοτηνή; Και ζείτε;', 'In Komotini? And you live?']], 0]] },
  ], lamia: [
    { id: 'grandma', old: true, say: [['Στα χρόνια μου, παιδί μου, όποιος πήγαινε Θεσσαλονίκη σταματούσε εδώ για σουβλάκι.', 'In my day, my child, whoever was going to Thessaloniki stopped here for souvlaki.'], ['Τώρα περνάνε απ’ έξω με εκατόν τριάντα και δεν ξέρουν τι χάνουν.', "Now they go past at a hundred and thirty and don't know what they are missing."]] },
    { id: 'kourabie', say: [['Κρατάω ένα κουτί κουραμπιέδες. Αν φρενάρετε απότομα, χιόνισε.', 'I have a box of kourabiedes here. If you brake hard, it will snow.']], ask: [
      [['Κεράστε έναν και πάω σιγά.', 'Give me one and I will go slowly.'], [['Ορίστε. Μην αναπνεύσετε όσο τον τρώτε.', "Here. Don't breathe while you eat it."]], 1],
      [['Όχι στα καθίσματα!', 'Not on the seats!'], [['Αργά το είπατε.', 'You are a little late.']], 0]] },
    { id: 'squares', say: [['Τέσσερις πλατείες έχουμε. Στη μία καφές, στην άλλη σουβλάκι, στην τρίτη ησυχία.', 'We have four squares. One for coffee, one for souvlaki, one for peace and quiet.'], ['Στην τέταρτη, στου Πάρκου, δίνουμε τα ραντεβού και μετά φεύγουμε.', 'The fourth, Parkou, is where we meet before we go to the others.']] },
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
  { id: 'night1', when: (c) => c.hour > 22 || c.hour < 5, say: [[`Τέτοια ώρα ${CITY.the} είναι πιο ${PRETTY}. Δεν φαίνονται οι κεραίες.`, `${CITY.en} is prettier at this hour. You can't see the antennas.`]] },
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
  ], patras: [
    { id: 'apollon', when: near(/Apollon|Georgiou/, 230), say: [['Το Απόλλων το έχτισε ο Τσίλλερ. Λένε ότι είναι η Σκάλα του Μιλάνου σε μικρό.', 'Ziller built the Apollon. They say it is La Scala of Milan, only smaller.'], ['Εγώ στο Μιλάνο δεν πήγα. Έκανα οικονομία.', 'I never went to Milan. I saved the fare.']] },
    { id: 'psilalonia', when: near(/Psilalonia/, 280), say: [['Στα Ψηλαλώνια βλέπεις το ηλιοβασίλεμα με γρανίτα. Μισή Πάτρα εδώ αρραβωνιάστηκε.', 'At Psilalonia you watch the sunset with a granita. Half of Patras got engaged here.'], ['Η άλλη μισή ήπιε μόνο τη γρανίτα.', 'The other half just had the granita.']] },
    { id: 'andrew', old: true, when: near(/Agios Andreas church/, 330), say: [['Τον Άγιο Ανδρέα τον έχτιζαν εξήντα έξι χρόνια.', 'It took sixty-six years to build Agios Andreas.']], ask: [
      [['Άργησαν λίγο.', 'They took their time.'], [['Εμένα το μπάνιο μου κάνουν τρεις μήνες. Δεν μιλάω.', "They've been doing my bathroom for three months. I say nothing."]], 1],
      [['Άξιζε όμως.', 'It was worth it, though.'], [['Από τη θάλασσα φαίνεται πρώτος. Μετά το σπίτι μου.', 'From the sea you see it first. Then my house.']], 1]] },
    { id: 'lighthouse', when: near(/lighthouse/, 280), say: [['Ο Φάρος, ξέρετε, δεν είναι ο παλιός. Εκείνος ήταν στον μόλο.', 'The lighthouse is not the old one, you know. That stood on the pier.'], ['Αυτός δείχνει στα καράβια πού είναι τα καφέ.', 'This one shows the ships where the cafés are.']] },
    { id: 'stairs', when: near(/stairs|castle$/, 260), say: [['Εκατόν ενενήντα τρία σκαλιά έχει η Αγίου Νικολάου. Τα μέτρησα.', 'Agiou Nikolaou has a hundred and ninety-three steps. I counted them.'], ['Μια φορά. Από τότε παίρνω ταξί.', 'Once. Since then I take a cab.']] },
    { id: 'southport', when: near(/new port/, 500), say: [['Από δω φεύγουν για Ανκόνα και Μπάρι. Κάθε καλοκαίρι λέω να μπω σε ένα, κι όπου με βγάλει.', 'From here they leave for Ancona and Bari. Every summer I say I will board one and see where it takes me.']] },
    { id: 'panachaiki', when: near(/Panachaiki/, 400), say: [['Παναχαϊκή από μωρό. Μη με ρωτήσετε σε ποια κατηγορία είμαστε.', 'Panachaiki since I was a baby. Do not ask which division we are in.']] },
    { id: 'riobridge', when: near(/Rio castle|Rio ferries|Rio station/, 700), say: [['Πριν τη Γέφυρα περιμέναμε το φέρι μποτ με τις ώρες, και τρώγαμε σουβλάκι στο αυτοκίνητο.', 'Before the Bridge we waited hours for the ferry, eating souvlaki in the car.'], ['Τώρα περνάμε σε πέντε λεπτά, και μας λείπει το σουβλάκι.', 'Now we cross in five minutes, and we miss the souvlaki.']] },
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
  ], larissa: [
    { id: 'theatre', when: near(/Ancient Theatre/, 260), say: [['Το αρχαίο θέατρο, δέκα χιλιάδες θέσεις. Και από πάνω του, κάποτε, πολυκατοικίες.', 'The ancient theatre: ten thousand seats. And on top of it, once, blocks of flats.'], ['Οι καλύτερες θέσεις ήταν στο υπόγειο.', 'The best seats were in the basement.']] },
    { id: 'frourio', when: near(/Frourio|Bezesteni|Achillios/, 260), say: [['Το Φρούριο είναι το βουνό μας. Μη γελάτε. Λαχανιάζεις λίγο.', 'Frourio is our mountain. Do not laugh. You do get a little out of breath.']] },
    { id: 'alkazar', when: near(/Alkazar|Alcazar/, 330), say: [['Το Αλκαζάρ, βλέπετε. Το ογδόντα οκτώ εδώ μέσα πήραμε το πρωτάθλημα.', 'That is Alkazar. In eighty-eight we won the championship there.'], ['Ακόμα δεν έχω συνέλθει.', 'I still have not recovered.']] },
    { id: 'hippocrates', when: near(/Hippocrates/, 300), say: [['Εδώ είναι ο Ιπποκράτης. Ο πατέρας της Ιατρικής.', 'Hippocrates is here. The father of medicine.'], ['Ραντεβού δεν δίνει, αλλά ούτε και ο δικός μου γιατρός.', 'He gives no appointments, but then neither does my own doctor.']] },
    { id: 'square', when: near(/Central Square|Tachydromeiou|Post Office/, 260), say: [['Εδώ στο κέντρο, βλέπετε, όλα πεζόδρομοι. Οι μισοί κάθονται και οι άλλοι μισοί τους κοιτάνε.', 'Here in the centre it is all for walkers, you see. Half of them sit, and the other half look at them.']] },
    { id: 'mill', when: near(/Mill/, 300), say: [['Ο Μύλος του Παππά άλεθε στάρι. Τώρα έχει θέατρο. Πάλι σκόνη σηκώνουν.', 'The Pappas Mill used to grind wheat. Now it is a theatre. They still raise dust.']] },
    { id: 'arena', when: near(/AEL|Arena/, 450), say: [['Η ΑΕΛ δεν είναι ομάδα, είναι συγγενής. Μας στενοχωρεί, αλλά τι να κάνεις, δικός μας είναι.', 'AEL is not a team, it is a relative. It breaks our hearts, but what can you do, it is family.']] },
  ], volos: [
    { id: 'argo', when: near(/Argo\b/, 280), say: [['Η Αργώ! Με πενήντα κουπιά έφτασαν στη Γεωργία. Χωρίς GPS κι αυτοί.', 'The Argo! With fifty oars they got as far as Georgia. No GPS either.'], ['Βέβαια ο Ηρακλής ξέμεινε στον δρόμο.', 'Mind you, they did leave Hercules behind on the way.']] },
    { id: 'papastratos', when: near(/University/, 260), say: [['Εδώ μέσα διάλεγαν καπνά. Τώρα διαλέγουν μαθήματα.', 'They used to sort tobacco in here. Now they sort out their courses.'], ['Η γιαγιά μου δούλευε στα καπνά. Έλεγε ότι τα καπνά ήταν πιο ήσυχα.', 'My grandmother worked with the tobacco. She said the tobacco was quieter.']] },
    { id: 'konstantinos', when: near(/Agios Konstantinos/, 260), say: [['Παντρεύτηκα στον Άγιο Κωνσταντίνο, πάνω στο κύμα. Φύσαγε, και το πέπλο έφτασε στη Σκιάθο.', 'I got married at Agios Konstantinos, right by the waves. It was windy, and the veil got as far as Skiathos.']] },
    { id: 'station', when: near(/railway station/, 300), say: [['Τον σταθμό τον έφτιαξε ο πατέρας του Ντε Κίρικο. Ο γιος μετά ζωγράφιζε τρένα και ρολόγια.', "De Chirico's father built this station. The son went on to paint trains and clocks."], ['Στους πίνακες τα τρένα έρχονται πάντα στην ώρα τους.', 'In the paintings the trains are always on time.']] },
    { id: 'palia', old: true, when: near(/Palia|Tsalapatas/, 350), say: [['Στα Παλιά γεννήθηκα. Μηχανουργεία, αλευρόμυλοι, κεραμοποιείο. Κάθε πρωί ξυπνούσαμε με τη σειρήνα.', 'I was born in Palia. Machine shops, flour mills, the tile works. Every morning the siren woke us.'], ['Τώρα ξυπνάω μόνος μου, στις πέντε. Δεν ξέρω γιατί.', 'Now I wake up by myself, at five. I do not know why.']] },
    { id: 'ionia', when: near(/Nea Ionia|Panthessaliko/, 600), say: [['Στη Νέα Ιωνία οι παππούδες μας ήρθαν από τη Σμύρνη με μια βαλίτσα.', 'Our grandparents came to Nea Ionia from Smyrna with one suitcase.'], ['Μισή ρούχα, μισή συνταγές.', 'Half clothes, half recipes.']] },
    { id: 'port', when: near(/the port/, 320), say: [['Από εδώ φεύγει το πλοίο για Σκιάθο, Σκόπελο, Αλόννησο. Κάθε φορά λέω να μπω.', 'The boat for Skiathos, Skopelos and Alonnisos leaves from here. Every time I think of getting on.'], ['Και κάθε φορά έχω αφήσει τον θερμοσίφωνα.', 'And every time I have left the boiler on.']] },
    { id: 'anavros', when: near(/Anavros/, 450), say: [['Στον Άναυρο έχασε ο Ιάσονας το ένα σανδάλι. Τρεις χιλιάδες χρόνια, και δεν το έχει βρει κανείς.', 'Jason lost one of his sandals in the Anavros. Three thousand years, and nobody has found it.'], ['Εγώ βρήκα μια παντόφλα. Λέτε;', 'I once found a slipper. Do you think…?']] },
  ], ioannina: [
    { id: 'clock', when: near(/clock tower/, 260), say: [['Το Ρολόι το γκρέμισε ένα κανόνι, το δεκαοκτώ. Σε παρέλαση, όχι σε πόλεμο.', 'A cannon knocked down the clock tower, in 1918. In a parade, not in a war.'], ['Εγώ μια φορά χτύπησα έναν κάδο και ακόμα το ακούω.', 'I once hit a rubbish bin and I still hear about it.']] },
    { id: 'castle', old: true, when: near(/Castle/, 320), say: [['Μέσα στο Κάστρο γεννήθηκα. Οι δρόμοι είναι τόσο στενοί, που καλημερίζεις τον γείτονα στην κουζίνα του.', 'I was born inside the Castle. The lanes are so narrow you say good morning to the neighbour in his kitchen.'], ['Κι εκείνος σου δίνει το αλάτι από το παράθυρο.', 'And he hands you the salt through the window.']] },
    { id: 'itskale', when: near(/Its Kale/, 420), say: [['Ο Αλή Πασάς είχε εδώ παλάτι, θησαυρό και κανόνια. Και πάλι δεν ησύχασε.', 'Ali Pasha had a palace here, a treasure and cannons. And still he had no peace.'], ['Εγώ έχω ένα δυάρι και κοιμάμαι σαν πουλάκι.', 'I have a two-room flat and I sleep like a baby.']] },
    { id: 'lake', when: near(/lakefront|boats for the Island/, 420), say: [['Λένε ότι τα βράδια, με ομίχλη, βγαίνει στη λίμνη η κυρα-Φροσύνη.', 'They say that on foggy nights Kyra Frosini walks out on the lake.']], ask: [
      [['Την έχω πάρει κούρσα.', 'I have had her as a fare.'], [['Και πλήρωσε;', 'And did she pay?']], 1],
      [['Ομίχλη είναι, τίποτα άλλο.', 'It is fog, nothing else.'], [['Δεν είστε από εδώ, ε;', "You're not from here, are you?"]], 0]] },
    { id: 'island', when: near(/boats for the Island/, 380), say: [['Το μοναδικό νησί στον κόσμο χωρίς όνομα. «Νησί» το λέμε, και συνεννοούμαστε.', 'The only island in the world without a name. We call it "Island", and everyone understands.']] },
    { id: 'silver', when: near(/Anexartisias|Averof/, 280), say: [['Εδώ κάθε δεύτερο μαγαζί είναι ασημουργός.', 'Every second shop here is a silversmith.'], ['Η γυναίκα μου τους ξέρει όλους με το μικρό τους όνομα. Δυστυχώς.', 'My wife knows them all by first name. Unfortunately.']] },
    { id: 'campus', when: near(/University/, 700), say: [['Το Πανεπιστήμιο το έχτισαν γύρω από ένα μοναστήρι. Για τις εξεταστικές.', 'They built the University around a monastery. For the exam season.']] },
  ], chalcis: [
    { id: 'oldbridge', when: near(/old bridge/, 260), say: [['Σαράντα μέτρα θάλασσα, και μια ζωή περιμένουμε στην ουρά να τα περάσουμε.', 'Forty metres of sea, and we spend our lives in a queue to cross them.'], ['Κι όταν ανοίγει η γέφυρα, βγαίνουμε όλοι να δούμε τα καράβια. Κάθε φορά.', 'And when the bridge opens we all get out to look at the ships. Every time.']] },
    { id: 'aristotle', when: near(/old bridge|Town Hall/, 420), say: [['Ο Αριστοτέλης εδώ πέθανε, ξέρετε. Από στενοχώρια για τα νερά, λένε.', 'Aristotle died here, you know. Of grief over the current, they say.'], ['Εγώ τα κοιτάω σαράντα χρόνια και είμαι μια χαρά.', "I've watched it for forty years and I'm perfectly fine."]] },
    { id: 'redhouse', when: near(/Red House/, 300), say: [['Το Κόκκινο Σπίτι! Όλοι οι Χαλκιδαίοι έχουμε την ίδια φωτογραφία με αυτό πίσω μας.', 'The Red House! Everybody in Chalcis has the same photograph with it behind them.']] },
    { id: 'karababa', when: near(/Karababa/, 450), say: [['Το κάστρο το έχτισαν για να μην τους παίρνουν την πόλη. Τώρα ανεβαίνουμε για το ηλιοβασίλεμα.', 'They built the castle so that nobody could take the town. Now we go up for the sunset.']] },
    { id: 'station', when: near(/railway station/, 320), say: [['Ο σταθμός μας είναι στη θάλασσα. Κατεβαίνεις από το τρένο και μυρίζει καλαμάρι.', 'Our station is by the sea. You step off the train and it smells of squid.']] },
  ], serres: [
    { id: 'square', when: near(/Eleftherias Square|Bezesteni/, 240), say: [['Στην πλατεία Ελευθερίας κάθεσαι για έναν καφέ και σηκώνεσαι τρεις ώρες μετά.', 'You sit down for one coffee on Eleftherias Square and get up three hours later.'], ['Ο καφές είναι ακόμα στη μέση.', 'The coffee is still half full.']] },
    { id: 'bezesteni', when: near(/Bezesteni/, 200), say: [['Στο Μπεζεστένι πουλούσαν υφάσματα. Τώρα έχει αρχαία.', 'They used to sell cloth in the Bezesteni. Now it holds antiquities.'], ['Η γιαγιά μου έχει και από τα δύο, στο ίδιο μπαούλο.', 'My grandmother has both, in the same trunk.']] },
    { id: 'koulas', when: near(/Koulas/, 450), say: [['Από τον Κουλά φαίνεται όλος ο κάμπος, μέχρι τον Στρυμόνα.', 'From Koulas you can see the whole plain, as far as the Strymon.'], ['Εγώ βλέπω μόνο αν άπλωσε η πεθερά μου.', "I only see whether my mother-in-law has hung out the washing."]] },
    { id: 'metropolis', old: true, when: near(/Theodoroi/, 260), say: [['Οι Άγιοι Θεόδωροι κάηκαν, γκρεμίστηκαν, και πάλι όρθιοι είναι.', 'Agioi Theodoroi burned, and fell, and stands again.'], ['Σαν τη μέση μου, δηλαδή.', 'Like my back, in other words.']] },
    { id: 'zincirli', when: near(/Zincirli/, 260), say: [['Ζιντζιρλί θα πει «με την αλυσίδα». Πού πήγε η αλυσίδα, κανείς δεν ξέρει.', 'Zincirli means "with the chain". Where the chain went, nobody knows.']] },
    { id: 'valley', when: near(/Anargyroi/, 500), say: [['Στην Κοιλάδα πηγαίναμε για τρέξιμο. Τρέχαμε μέχρι την πρώτη ταβέρνα.', 'We used to go running in the valley. We ran as far as the first taverna.']] },
    { id: 'fire', old: true, when: near(/Prefecture|Emporiou/, 260), say: [['Το δεκατρία κάηκε η πόλη. Γι’ αυτό είναι ίσιοι οι δρόμοι.', 'The town burned in nineteen thirteen. That is why the streets are straight.'], ['Οι οδηγοί στραβώσαμε μετά.', 'It was the drivers who went crooked later.']] },
  ], trikala: [
    { id: 'bridge', when: near(/iron bridge/, 260), say: [['Τη γέφυρα τη σιδερένια την έφτιαξαν Γάλλοι, το χίλια οκτακόσια ογδόντα έξι.', 'The French built the iron bridge, in eighteen eighty-six.'], ['Εμένα η πέργκολα στο μπαλκόνι δεν άντεξε ούτε έναν χειμώνα.', 'The pergola on my balcony did not last one winter.']] },
    { id: 'fortress', when: near(/Fortress/, 330), say: [['Βλέπετε το ρολόι στο Φρούριο; Όλη η πόλη ρυθμίζει το δικό της από αυτό.', 'See the clock on the fortress? The whole town sets its watch by it.'], ['Γι’ αυτό αργούμε όλοι το ίδιο.', 'That is why we are all equally late.']] },
    { id: 'varousi', old: true, when: near(/Varousi/, 300), say: [['Στο Βαρούσι γεννήθηκα. Τα σαχνισιά ήταν τόσο κοντά, που δίναμε αλάτι από παράθυρο σε παράθυρο.', 'I was born in Varousi. The bay windows were so close, we passed the salt from one to the other.']] },
    { id: 'mosque', when: near(/Kursum/, 300), say: [['Το Κουρσούμ τζαμί. Κουρσούμ θα πει μολύβι, από τον τρούλο.', 'The Kursum mosque. Kursum means lead, after its dome.'], ['Τετρακόσια πενήντα χρόνια, και ο τρούλος δεν στάζει. Να μου δώσουν τον μάστορα.', 'Four hundred and fifty years, and the dome does not leak. I want the name of that builder.']] },
    { id: 'tsitsanis', when: near(/Tsitsanis/, 300), say: [['Στις παλιές φυλακές τώρα έχουν μουσείο για τον Τσιτσάνη.', 'The old prison is a Tsitsanis museum now.'], ['Πρώτη φορά κάνει ουρά ο κόσμος για να μπει.', 'The first time people ever queued to get in.']] },
    { id: 'elves', when: near(/Mill of/, 480), say: [['Κάθε Χριστούγεννα γεμίζουμε ξωτικά. Εδώ, στον Μύλο.', 'Every Christmas we fill up with elves. Here, at the Mill.'], ['Ο κουνιάδος μου κάνει το ξωτικό. Ένα και ενενήντα.', 'My brother-in-law plays an elf. He is six foot three.']] },
    { id: 'lithaios', when: near(/iron bridge|Asklepios/, 420), say: [['Ο Ληθαίος, λένε, βγαίνει από τη λήθη. Όποιος μένει δίπλα του, ξεχνάει.', 'The Lithaios, they say, is named after oblivion. Whoever lives beside it forgets.'], ['Τι σας έλεγα;', 'What was I saying?']] },
  ], alexandroupoli: [
    { id: 'lighthouse', when: near(/Lighthouse/, 350), say: [['Από το χίλια οκτακόσια ογδόντα ανάβει ο Φάρος κάθε βράδυ.', 'The lighthouse has come on every night since eighteen eighty.'], ['Εμένα η λάμπα στην κουζίνα κρατάει τρεις μήνες.', 'The bulb in my kitchen lasts three months.']] },
    { id: 'front', when: near(/Lighthouse|Port|Seafront/, 500), say: [['Το καλοκαίρι κλείνουν την παραλιακή και περπατάει όλη η πόλη. Πάνω, κάτω. Πάνω, κάτω.', 'In summer they close the seafront road and the whole town walks. Up, down. Up, down.'], ['Έχω κάνει μέχρι την Αθήνα με τα πόδια, εδώ, επιτόπου.', 'I have walked as far as Athens, right here, on the spot.']] },
    { id: 'cathedral', when: near(/Agios Nikolaos/, 280), say: [['Ο Άγιος Νικόλαος είναι πάνω στον μοναδικό λόφο της πόλης.', 'Agios Nikolaos stands on the only hill in town.'], ['Εμείς το λέμε λόφο. Στην Αθήνα θα το έλεγαν πεζοδρόμιο.', 'We call it a hill. In Athens they would call it a kerb.']] },
    { id: 'station', when: near(/station/, 280), say: [['Από εδώ έπαιρνες το τρένο και κατέβαινες στην Πόλη. Χωρίς να αλλάξεις κάθισμα.', 'You took the train here and got off in Constantinople. Without changing seats.'], ['Τώρα αλλάζεις και επάγγελμα μέχρι να έρθει.', 'Now you can change careers while you wait for it.']] },
    { id: 'zarifeios', when: near(/Zarif/, 280), say: [['Στη Ζαρίφειο έβγαιναν οι δάσκαλοι όλης της Θράκης.', 'The Zarifeios trained the teachers of all Thrace.'], ['Ο δικός μου μάλλον είχε λείψει στα μαθηματικά.', 'Mine must have missed the maths.']] },
    { id: 'port', when: near(/Port|Lighthouse/, 420), say: [['Βλέπετε απέναντι; Η Σαμοθράκη. Όταν φαίνεται καθαρά, λένε, θα βρέξει.', 'See across there? Samothrace. When it looks clear, they say, it is going to rain.'], ['Όταν δεν φαίνεται, βρέχει ήδη.', 'When you cannot see it, it is raining already.']] },
  ], xanthi: [
    { id: 'xclock', when: near(/clock tower/, 260), say: [['Το ρολόι ήταν δίπλα σε τζαμί. Το τζαμί κάηκε, το ρολόι έμεινε.', 'The clock stood next to a mosque. The mosque burned down, the clock stayed.'], ['Από τότε δίνουμε όλοι ραντεβού εδώ, και όλοι αργούμε.', 'We have all arranged to meet here ever since, and we are all late.']] },
    { id: 'xoldtown', when: near(/Old Town|Folklore|Metropolis/, 330), say: [['Ένα σπίτι στην Παλιά Πόλη, λένε, βάφεται σε όποιο χρώμα θέλεις.', 'You can paint a house in the Old Town any colour you like, they say.'], ['Αρκεί να το εγκρίνουν τρεις επιτροπές.', 'As long as three committees approve.']] },
    { id: 'xmansion', when: near(/Folklore/, 260), say: [['Βλέπετε το διπλό αρχοντικό; Δύο αδέλφια, δύο ίδια σπίτια, για να μη μαλώνουν.', 'See the double mansion? Two brothers, two identical houses, so they would not fight.'], ['Εμείς με τον αδελφό μου μοιραστήκαμε ένα γκαράζ. Δεν μιλιόμαστε.', 'My brother and I shared a garage. We are not speaking.']] },
    { id: 'xtobacco', old: true, when: near(/tobacco/, 330), say: [['Στις καπναποθήκες δούλευε η γιαγιά μου. Χιλιάδες κόσμος, κάθε πρωί.', 'My grandmother worked in the tobacco warehouses. Thousands of people, every morning.'], ['Τώρα δουλεύουν μόνο τα περιστέρια.', 'Now only the pigeons work there.']] },
    { id: 'xriver', when: near(/Samakov|Kosynthos/, 320), say: [['Αυτός είναι ο Κόσυνθος. Μη γελάτε. Τον χειμώνα γίνεται ποτάμι.', "That's the Kosynthos. Don't laugh. In winter it becomes a river."]] },
    { id: 'xmonastery', when: near(/monastery/i, 420), say: [['Από την Αρχαγγελιώτισσα βλέπεις όλο τον κάμπο, μέχρι τη θάλασσα.', 'From the Archangeliotissa you can see the whole plain, down to the sea.'], ['Εγώ βλέπω πάντα πού έχω αφήσει το αυτοκίνητο. Λάθος, συνήθως.', 'I always see where I left my car. In the wrong place, usually.']] },
  ], kalamata: [
    { id: 'castle', when: near(/Castle/, 380), say: [['Στο Κάστρο γίνονται παραστάσεις το καλοκαίρι. Κάτω από τα πεύκα, με τα τζιτζίκια.', 'They put on shows up at the Castle in summer. Under the pines, with the cicadas.'], ['Τα τζιτζίκια δεν βγάζουν εισιτήριο.', "The cicadas don't buy tickets."]] },
    { id: 'ypapanti', old: true, when: near(/Ypapanti/, 320), say: [['Στις δύο Φεβρουαρίου, στη γιορτή της Υπαπαντής, δεν πέφτει καρφίτσα εδώ.', "On the second of February, the feast of Ypapanti, you couldn't drop a pin here."], ['Ούτε ταξί περνάει. Μόνο με τα πόδια και με υπομονή.', 'Not even a cab gets through. Only on foot, and with patience.']] },
    { id: 'apostles', when: near(/Agioi Apostoloi/, 260), say: [['Το βλέπετε το εκκλησάκι; Εδώ ξεκίνησε η Επανάσταση, στις είκοσι τρεις Μαρτίου.', 'See that little church? The Revolution started here, on the twenty-third of March.'], ['Οι άλλοι γιορτάζουν στις είκοσι πέντε. Εμείς είμαστε πάντα δυο μέρες μπροστά.', "Everybody else celebrates on the twenty-fifth. We're always two days ahead."]] },
    { id: 'square', when: near(/central square/, 300), say: [['Στην πλατεία, αν κάτσετε μία ώρα, θα περάσουν όλοι όσοι ξέρετε.', "Sit in the square for an hour and everybody you know will walk past."], ['Αν κάτσετε δύο, θα ξέρετε και τους υπόλοιπους.', "Sit for two and you'll know the rest as well."]] },
    { id: 'trains', when: near(/Railway Park/, 380), say: [['Στο πάρκο με τα τρένα έμαθα ποδήλατο. Ανάμεσα στις ατμομηχανές.', 'I learned to ride a bike in the park with the trains. Between the steam engines.'], ['Είναι τα μόνα τρένα της πόλης που δεν έχουν καθυστέρηση.', 'They are the only trains in town that never run late.']] },
    { id: 'navarinou', when: near(/Navarinou|the beach/, 420), say: [['Δουλειά ως τις τρεις, και στις τρεις και τέταρτο στη θάλασσα. Έτσι ζούμε εδώ.', "Work until three, and by a quarter past we're in the sea. That's how we live here."]], ask: [
      [['Εγώ δουλεύω ως το βράδυ.', 'I work until night.'], [['Εντάξει, αλλά μπροστά στο κύμα οδηγείτε. Κάτι είναι κι αυτό.', "All right, but you're driving right by the waves. That's something."]], 1],
      [['Έχω το μαγιό στο πορτμπαγκάζ.', 'My swimsuit is in the boot.'], [['Σωστός επαγγελματίας.', 'A true professional.']], 1]] },
    { id: 'quake', old: true, when: near(/old town|Agioi Apostoloi|Ypapanti/, 500), say: [['Το ογδόντα έξι, με τον σεισμό, μείναμε μήνες σε σκηνή.', 'In eighty-six, after the earthquake, we lived in a tent for months.'], ['Την ξαναφτιάξαμε την πόλη. Και πιο όμορφη, αν με ρωτάτε.', 'We built the town again. And prettier, if you ask me.']] },
  ], katerini: [
    { id: 'liberty', when: near(/Eleftherias/, 260), say: [['Έχουμε κι εμείς Άγαλμα της Ελευθερίας. Μικρότερο, αλλά δεν πληρώνεις καραβάκι.', "We have a Statue of Liberty too. Smaller, but you don't pay for the ferry."]] },
    { id: 'ktpark', old: true, when: near(/Municipal Park/, 320), say: [['Μικρός είχα χαθεί μέσα σε αυτό το πάρκο. Με βρήκαν να ταΐζω τις πάπιες.', 'As a child I got lost in this park. They found me feeding the ducks.'], ['Κι ακόμα εκεί με ψάχνουν.', 'It is still where they look for me.']] },
    { id: 'ktstation', when: near(/railway station/, 330), say: [['Ο σταθμός είναι από το χίλια εννιακόσια δεκαέξι. Και το τρένο που περιμένω, κάπου τότε έφυγε.', 'The station is from nineteen sixteen. And the train I am waiting for left at about that time.']] },
    { id: 'ktascension', when: near(/Ascension/, 260), say: [['Στην Ανάληψη παντρεύτηκα. Έβρεχε τόσο, που ανέβηκα μόνος μου σχεδόν.', 'I was married at the Ascension. It rained so hard I nearly rose up myself.']] },
  ], agrinio: [
    { id: 'dimokratias', when: near(/Dimokratias Square/, 260), say: [['Βλέπετε το ψηφιδωτό στην πλατεία; Ο Ηρακλής παλεύει με τον Αχελώο.', 'See the mosaic in the square? Heracles is wrestling the river Achelous.'], ['Για μια γυναίκα. Εγώ παλεύω κάθε πρωί για μια θέση πάρκινγκ.', 'Over a woman. Every morning I wrestle over a parking space.']] },
    { id: 'papastratos', when: near(/Papastratos/, 300), say: [['Οι αποθήκες του Παπαστράτου. Μισή πόλη δούλευε εδώ μέσα.', 'The warehouses of Papastratos. Half the town used to work in there.'], ['Η άλλη μισή κάπνιζε.', 'The other half smoked.']] },
    { id: 'papapetrou', old: true, when: near(/Papapetrou/, 300), say: [['Στου Παπαπέτρου δούλευε η μάνα μου. Διάλεγε καπνό, φύλλο φύλλο.', 'My mother worked at Papapetrou. She sorted tobacco, leaf by leaf.'], ['Εμένα με διάλεξε με την πρώτη.', 'Me she picked at once.']] },
    { id: 'oldstation', when: near(/old railway station/, 280), say: [['Ο παλιός σταθμός. Το τρένο έχει να φανεί δεκαετίες.', 'The old station. No train has been seen for decades.'], ['Ο θείος μου λέει ότι απλώς έχει καθυστέρηση.', 'My uncle says it is merely late.']] },
    { id: 'park', when: near(/Papastrateio park/, 320), say: [['Στο πάρκο έμαθα ποδήλατο. Και στο ίδιο παγκάκι έφαγα την πρώτη χυλόπιτα.', 'I learned to ride a bicycle in the park. And on that same bench I was first turned down.']] },
    { id: 'panetolikos', when: near(/Panetolikos/, 450), say: [['Ο Παναιτωλικός παίζει την Κυριακή. Μη με ρωτήσετε πώς πάμε.', 'Panetolikos play on Sunday. Do not ask me how we are doing.']] },
  ], rhodes: [
    { id: 'deer', when: near(/Mandraki/, 260), say: [['Ανάμεσα στα ελάφια στεκόταν, λένε, ο Κολοσσός. Με το ένα πόδι εδώ και το άλλο εκεί.', 'Between the two deer, they say, stood the Colossus. One foot here and the other over there.'], ['Τριάντα τρία μέτρα. Και κανείς δεν βρήκε ούτε ένα δάχτυλο.', 'Thirty-three metres tall. And nobody ever found so much as a toe.']] },
    { id: 'market', when: near(/New Market/, 240), say: [['Στη Νέα Αγορά ο πατέρας μου πουλούσε ψάρια.', 'My father sold fish in the New Market.'], ['Την έφτιαξαν οι Ιταλοί το είκοσι κάτι. Τη λέμε ακόμα «νέα».', 'The Italians built it in nineteen twenty-something. We still call it new.']] },
    { id: 'palace', when: near(/Grand Master/, 330), say: [['Το Παλάτι ανατινάχτηκε από μπαρούτι που είχαν ξεχάσει στο υπόγειο.', 'The Palace was blown up by gunpowder that somebody had forgotten in a cellar.'], ['Από τότε κοιτάζω κι εγώ τι έχω στην αποθήκη.', 'Since then I check what I keep in my own storeroom.']] },
    { id: 'knights', when: near(/Street of the Knights/, 260), say: [['Στην οδό Ιπποτών κάθε γλώσσα είχε το κατάλυμά της. Γάλλοι, Ιταλοί, Ισπανοί…', 'On the Street of the Knights each tongue had its own inn. French, Italians, Spaniards…'], ['Όπως τον Αύγουστο δηλαδή.', 'Just like August, then.']] },
    { id: 'oldtown', when: near(/Red Gate|Athanasios|Marine Gate|Eleftherias Gate|Jewish Martyrs/, 230), say: [['Μέσα στα τείχη μένουν ακόμα άνθρωποι, ξέρετε. Εμένα η θεία μου έχει μπουγάδα πάνω σε πολεμίστρα.', 'People still live inside the walls, you know. My aunt hangs her washing on a battlement.']], ask: [
      [['Εκεί μέσα δεν μπαίνω με το ταξί.', "I don't take the cab in there."], [['Κι ο Σουλεϊμάν έξι μήνες έκανε να μπει.', 'Suleiman needed six months to get in himself.']], 1],
      [['Χωράει το ταξί;', 'Does the cab fit?'], [['Χωράει. Οι καθρέφτες δεν χωράνε.', 'It does. The mirrors do not.']], 1]] },
    { id: 'smith', when: near(/Monte Smith/, 420), say: [['Για ηλιοβασίλεμα, στο Μόντε Σμιθ. Ο Σμιθ ήταν ναύαρχος και κοίταζε από εδώ για τον Ναπολέοντα.', 'For the sunset, Monte Smith. Smith was an admiral who watched from up here for Napoleon.'], ['Εγώ κοιτάζω αν ήρθε το πλοίο της γραμμής.', 'I look out for the ferry.']] },
    { id: 'aquarium', when: near(/Aquarium/, 420), say: [['Εδώ στον κάβο συναντιούνται δύο θάλασσες. Απ’ τη μια λάδι, απ’ την άλλη ομπρέλες που πετάνε.', 'Two seas meet here at the cape. Flat calm on one side, flying umbrellas on the other.']] },
    { id: 'casino', when: near(/Casino/, 300), say: [['Στο Καζίνο μπήκα μια φορά με εκατό ευρώ.', 'I walked into the Casino once with a hundred euros.'], ['Βγήκα με τα πόδια.', 'I walked home as well.']] },
    { id: 'ferry', when: near(/ferry port|cruise ships/, 420), say: [['Δεκαοχτώ ώρες το πλοίο για Πειραιά. Ξέρω όλο το πλήρωμα.', 'Eighteen hours on the boat to Piraeus. I know the whole crew by now.']] },
  ], chania: [
    { id: 'harbour', when: near(/Harbour/, 320), say: [['Το λιμάνι το έχτισαν οι Ενετοί. Το πάρκινγκ το ξέχασαν.', 'The Venetians built the harbour. They forgot the parking.']] },
    { id: 'mosque', when: near(/Mosque/, 300), say: [['Το Γιαλί Τζαμί έγινε αποθήκη, μουσείο, γραφείο για τουρίστες. Τελικά μόνο τζαμί δεν είναι.', 'The mosque on the quay has been a storehouse, a museum, a tourist office. Everything but a mosque.']] },
    { id: 'neoria', when: near(/Shipyards|Arsenal/, 300), say: [['Στα Νεώρια χωρούσε μια γαλέρα στο καθένα.', 'Each of the shipyards had room for one galley.'], ['Εγώ δεν χωράω το αυτοκίνητό μου στο γκαράζ.', "I can't fit my car in the garage."]] },
    { id: 'agora', when: near(/Market/, 260), say: [['Η Αγορά είναι σταυρός. Από όποια πόρτα και να μπεις, βγαίνεις με γραβιέρα.', 'The market is a cross. Whichever door you go in by, you come out with a cheese.']] },
    { id: 'splantzia', when: near(/Splantzia/, 280), say: [['Βλέπετε τον Άγιο Νικόλαο; Καμπαναριό από τη μια, μιναρές από την άλλη.', 'See Agios Nikolaos? A bell tower on one side, a minaret on the other.'], ['Για να μην έχει κανείς παράπονο.', 'So that nobody can complain.']] },
    { id: 'halepa', old: true, when: near(/Halepa|Venizelos/, 420), say: [['Στη Χαλέπα έμεναν οι πρόξενοι, ο πρίγκιπας και ο Βενιζέλος.', 'The consuls lived in Halepa, and the prince, and Venizelos.'], ['Κι εγώ, αλλά για μένα δεν έβαλαν πινακίδα.', 'And I did, but nobody put up a plaque for me.']] },
    { id: 'court', when: near(/Courts|Garden/, 280), say: [['Τον Δημοτικό Κήπο τον έφτιαξε ένας πασάς. Το ρολόι το έβαλαν μετά, για να ξέρουμε πόσο αργήσαμε.', 'A pasha laid out the garden. The clock came later, so that we know how late we are.']] },
    { id: 'koumkapi', when: near(/Koum Kapi/, 320), say: [['Κουμ Καπί θα πει «πύλη της άμμου». Η άμμος έμεινε. Την πύλη ψάχνω να παρκάρω.', "Koum Kapi means Sand Gate. The sand is still there. I'm still looking for a gate to park at."]] },
    { id: 'neachora', when: near(/Nea Chora/, 380), say: [['Στη Νέα Χώρα κολυμπάει ο κόσμος και τα Χριστούγεννα. Εγώ κοιτάω.', 'People swim at Nea Chora even at Christmas. I watch.']] },
  ], kavala: [
    { id: 'kamares', when: near(/Kamares/, 330), say: [['Οι Καμάρες έφερναν νερό στην πόλη ως τις αρχές του περασμένου αιώνα.', 'The Kamares carried water to the town until early last century.'], ['Εμένα ο υδραυλικός μου δεν δίνει εγγύηση ούτε έναν μήνα.', "My plumber won't guarantee his work for a month."]] },
    { id: 'panagia', when: near(/Panagia|Mehmet Ali|Imaret/, 280), say: [['Στην Παναγία τα σοκάκια τα χάραξαν για γαϊδουράκια.', 'The lanes of Panagia were laid out for donkeys.'], ['Χωρίς παρεξήγηση.', 'No offence.']] },
    { id: 'imaret', when: near(/Imaret/, 240), say: [['Στο Ιμαρέτ μοίραζαν σούπα δωρεάν. Τώρα είναι ξενοδοχείο.', 'They used to hand out free soup at the Imaret. Now it is a hotel.'], ['Ρώτησα για σούπα. Δεν ήταν δωρεάν.', 'I asked about the soup. It was not free.']] },
    { id: 'tobacco', old: true, when: near(/Tobacco/, 280), say: [['Η μάνα μου δούλευε εδώ, στα καπνά. Γύριζε και μύριζε το σπίτι.', 'My mother worked here, sorting tobacco. When she came home the whole house smelled of it.'], ['Δεν κάπνισε ποτέ της.', 'She never smoked in her life.']] },
    { id: 'townhall', when: near(/Town Hall/, 260), say: [['Το δημαρχείο μας είναι ουγγρικός πύργος. Στα σοβαρά.', 'Our town hall is a Hungarian castle. Seriously.'], ['Λείπει μόνο ο δράκος. Έχουμε την πολεοδομία.', 'All it lacks is a dragon. We have the planning office.']] },
    { id: 'harbour', when: near(/harbour|Port/i, 300), say: [['Βλέπετε τα καΐκια; Οι γλάροι ξέρουν το ωράριό τους καλύτερα από μένα.', 'See the fishing boats? The gulls know their timetable better than I do.']] },
    { id: 'kalamitsa', when: near(/Kalamitsa/, 420), say: [['Στην Καλαμίτσα έμαθα κολύμπι. Ο πατέρας μου με πέταξε από τον βράχο.', 'I learned to swim at Kalamitsa. My father threw me off a rock.'], ['Έμαθα και να μην τον πλησιάζω.', 'I also learned to keep away from him.']] },
  ], komotini: [
    { id: 'square', when: near(/Eirinis Square/, 240), say: [['Στην πλατεία Ειρήνης ήρθα για έναν καφέ, πρωτοετής. Είμαι σαράντα δύο.', 'I came to Eirinis Square for one coffee, in my first year. I am forty-two.']] },
    { id: 'clock', when: near(/clock tower/, 260), say: [['Το Ρολόι είναι του χίλια οκτακόσια ογδόντα τέσσερα. Εγώ το κοιτάω και πάλι αργώ.', 'The clock tower is from eighteen eighty-four. I look at it and I am still late.']] },
    { id: 'market', when: near(/Old Market|Yeni Mosque/, 260), say: [['Μυρίζετε; Φρεσκοψημένος καφές. Αυτός είναι ο χάρτης μας.', 'Smell that? Freshly roasted coffee. That is our map.'], ['Όπου δεν μυρίζει, έχετε χαθεί.', 'Where you cannot smell it, you are lost.']] },
    { id: 'sword', when: near(/Sword/, 260), say: [['«Στο Σπαθί στις οκτώ.» Έτσι δίνουμε ραντεβού εδώ.', '"The Sword at eight." That is how we make a date here.'], ['Τουλάχιστον φαίνεται από μακριά ποιος δεν ήρθε.', 'At least you can see from afar who did not come.']] },
    { id: 'walls', when: near(/fortress/, 260), say: [['Το κάστρο είναι από τον Θεοδόσιο. Τέσσερις αιώνες μετά Χριστόν.', 'The fortress is from Theodosius. Four centuries after Christ.'], ['Το διπλανό πάρκινγκ είναι πιο δύσκολο να το πάρεις.', 'The parking space next to it is harder to take.']] },
    { id: 'school', old: true, when: near(/Tsanakleio/, 260), say: [['Στην Τσανάκλειο πήγα σχολείο. Είχε κολόνες, για να κρυβόμαστε.', 'I went to school at the Tsanakleio. It had columns for us to hide behind.']] },
    { id: 'campus', when: near(/campus/, 500), say: [['Στην Πανεπιστημιούπολη; Έχω μάθημα από τις εννιά.', 'To the campus? I have had a class since nine.'], ['Ναι, το ξέρω τι ώρα είναι.', 'Yes, I know what time it is.']] },
  ], lamia: [
    { id: 'parkou', when: near(/Parkou Square/, 230), say: [['Εδώ είχε πάρκο, γι’ αυτό το λέμε Πάρκου. Μετά βγάλαμε τα δέντρα και κρατήσαμε το όνομα.', 'There used to be a park here, that is why we call it Parkou. Then we took the trees away and kept the name.'], ['Ο Τσολιάς έμεινε. Κάποιος πρέπει να προσέχει.', 'The Evzone stayed. Somebody has to keep watch.']] },
    { id: 'laou', when: near(/Laou Square/, 240), say: [['Μυρίζετε; Πλατεία Λαού. Εδώ η δίαιτα τελειώνει πάντα Τρίτη.', 'Can you smell that? Laou Square. This is where every diet ends, on a Tuesday.']], ask: [
      [['Σουβλάκι ή κοκορέτσι;', 'Souvlaki or kokoretsi?'], [['Γιατί «ή»;', 'Why "or"?']], 1],
      [['Εγώ είμαι χορτοφάγος.', "I'm a vegetarian."], [['Λυπάμαι. Έχουμε και πλατάνια.', 'I am sorry to hear it. We also have plane trees.']], 1]] },
    { id: 'diakou', when: near(/Diakou Square/, 230), say: [['Ο Διάκος πολέμησε στην Αλαμάνα με σπασμένο σπαθί.', 'Diakos fought on at Alamana with a broken sword.'], ['Εγώ έσπασα τη σκούπα και πήρα ρεπό.', 'I broke a broom once and took the day off.']] },
    { id: 'eleftherias', when: near(/Eleftherias Square/, 230), say: [['Στην Ελευθερίας για έναν καφέ κάθεσαι στις έντεκα και σηκώνεσαι στις τρεις.', 'On Eleftherias you sit down for one coffee at eleven and get up at three.']] },
    { id: 'castle', old: true, when: near(/Castle/, 420), say: [['Στο Κάστρο ανεβαίναμε με τα πόδια, μικροί. Τώρα το κοιτάω από κάτω και λαχανιάζω.', 'As children we walked up to the castle. Now I look at it from below and get out of breath.']] },
    { id: 'loukas', when: near(/Agios Loukas/, 420), say: [['Από τον Άγιο Λουκά φαίνεται μέχρι τη θάλασσα.', 'From Agios Loukas you can see as far as the sea.'], ['Τα σκαλιά τα μέτρησα μια φορά. Στα μισά σταμάτησα να μετράω.', 'I counted the steps once. Halfway up I stopped counting.']] },
    { id: 'station', when: near(/railway station/, 320), say: [['Το τρένο από εδώ πάει μέχρι τη Στυλίδα. Αν βιάζεστε, πάρτε ταξί.', 'The train from here goes as far as Stylida. If you are in a hurry, take a cab.']] },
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
  ], patras: [
    { id: 't1', say: [['Συγγνώμη, αυτή η γέφυρα στο βάθος… πού πάει;', 'Excuse me, that bridge in the distance… where does it go?']], ask: [
      [['Απέναντι.', 'To the other side.'], [['Οι Έλληνες είστε όλοι φιλόσοφοι.', 'You Greeks are all philosophers.']], 1],
      [['Στο Αντίρριο. Και μετά όπου θέλετε.', 'To Antirrio. And then wherever you like.'], [['Θα την περάσουμε με τα πόδια!', 'We will walk across it!']], 1]] },
  ], heraklion: [
    { id: 't1', say: [['Συγγνώμη, ο Μινώταυρος… έχει ωράριο επισκέψεων;', 'Excuse me, the Minotaur… does he have visiting hours?']], ask: [
      [['Οκτώ με οκτώ. Δευτέρα ρεπό.', 'Eight to eight. Mondays off.'], [['Τέλεια. Να του φέρουμε κάτι;', 'Perfect. Should we bring him something?']], 1],
      [['Μόνο με ραντεβού.', 'By appointment only.'], [['Χαχα! Σαν τον οδοντίατρό μου.', 'Haha! Like my dentist.']], 1]] },
  ], larissa: [
    { id: 't1', say: [['Συγγνώμη, πού είναι η θάλασσα;', 'Excuse me, where is the sea?']], ask: [
      [['Στον Βόλο. Μην το πείτε δυνατά.', 'In Volos. Do not say it out loud.'], [['Κατάλαβα. Ψιθυρίζω.', 'I understand. I am whispering.']], 1],
      [['Έχουμε ποτάμι. Και καφέ.', 'We have a river. And coffee.'], [['Με πείσατε από τον καφέ.', 'You had me at coffee.']], 1]] },
  ], volos: [
    { id: 't1', say: [['Συγγνώμη, το ξύλινο πλοίο στην παραλία… φεύγει για Σκιάθο;', 'Excuse me, the wooden ship on the seafront… does it leave for Skiathos?']], ask: [
      [['Για Κολχίδα. Έχει μια μικρή καθυστέρηση.', 'For Colchis. It is running a little late.'], [['Πόσο μικρή;', 'How little?']], 1],
      [['Μόνο αν τραβήξετε κουπί.', 'Only if you row.'], [['Στο πλοίο που ήρθαμε, ούτε καφέ δεν είχε. Το σκέφτομαι.', "The boat we came on didn't even have coffee. I'm thinking about it."]], 1]] },
  ], ioannina: [
    { id: 't1', say: [['Συγγνώμη, αυτή η θάλασσα πώς λέγεται;', 'Excuse me, what is this sea called?']], ask: [
      [['Λίμνη. Η θάλασσα θέλει μία ώρα ακόμα.', 'A lake. The sea is another hour away.'], [['Α! Γι’ αυτό δεν βρίσκαμε την παραλία.', "Oh! That's why we couldn't find the beach."]], 1],
      [['Παμβώτιδα. Έχει μέσα νησί, και το νησί δεν έχει όνομα.', 'Pamvotida. It has an island in it, and the island has no name.'], [['Δεν του βρήκαν; Ούτε ένα;', "They couldn't find one? Not a single one?"]], 1]] },
  ], chalcis: [
    { id: 't1', say: [['Συγγνώμη, πριν το νερό πήγαινε από την άλλη. Είμαι καλά;', 'Excuse me, the water was going the other way before. Am I all right?']], ask: [
      [['Μια χαρά. Αλλάζει κάθε έξι ώρες.', 'Perfectly. It turns every six hours.'], [['Και κανείς δεν το σταματάει;', 'And nobody stops it?']], 1],
      [['Εγώ δεν είδα τίποτα.', "I didn't see anything."], [['Αυτό ακριβώς είπε κι ο ξενοδόχος!', 'That is exactly what the hotel owner said!']], 1]] },
  ], serres: [
    { id: 't1', say: [['Συγγνώμη, αυτός ο πύργος στον λόφο… μένει κανείς;', 'Excuse me, that tower on the hill… does anybody live there?']], ask: [
      [['Μόνο κουκουβάγιες.', 'Only owls.'], [['Έχουν υπέροχη θέα.', 'They have a wonderful view.']], 1],
      [['Ο δήμαρχος, τα καλοκαίρια.', 'The mayor, in summer.'], [['Αλήθεια; Θα του στείλω κάρτα.', 'Really? I shall send him a postcard.']], 1]] },
  ], trikala: [
    { id: 't1', say: [['Συγγνώμη, τα Μετέωρα είναι κοντά; Μπορούμε να πάμε με τα πόδια;', 'Excuse me, is Meteora close? Could we walk there?']], ask: [
      [['Είκοσι χιλιόμετρα. Μέχρι το Πάσχα θα είστε εκεί.', "Twenty kilometres. You'll be there by Easter."], [['Τέλεια! Ποιο Πάσχα;', 'Perfect! Which Easter?']], 1],
      [['Κοντά είναι. Το πάνω πάνω είναι μακριά.', 'It is close. It is the top that is far.'], [['Καταλαβαίνω. Οι μοναχοί έχουν ασανσέρ;', 'I see. Do the monks have a lift?']], 1]] },
  ], alexandroupoli: [
    { id: 't1', say: [['Συγγνώμη, ο φάρος… δεν έπρεπε να είναι σε κάποιον βράχο, μακριά;', 'Excuse me, the lighthouse… should it not be on a rock, far away?']], ask: [
      [['Εδώ έχει καλύτερο καφέ.', 'The coffee is better here.'], [['Πολύ λογικό.', 'That makes perfect sense.']], 1],
      [['Τον φέραμε για να βρίσκουμε το σπίτι μας.', 'We brought it in so that we can find our way home.'], [['Χωρίς GPS! Καταπληκτικό.', 'Without a GPS! Amazing.']], 1]] },
  ], xanthi: [
    { id: 't1', say: [['Συγγνώμη, όλα αυτά τα σπίτια… ποιος διάλεξε τα χρώματα;', 'Excuse me, all these houses… who chose the colours?']], ask: [
      [['Οι καπνέμποροι. Με μεγάλο πορτοφόλι.', 'The tobacco merchants. With a big wallet.'], [['Και με μεγάλο κουτί μπογιές.', 'And a big box of paints.']], 1],
      [['Η πεθερά μου.', 'My mother-in-law.'], [['Χαχα! Έχει πολύ θάρρος η κυρία.', 'Haha! A very brave lady.']], 1]] },
  ], kalamata: [
    { id: 't1', say: [['Συγγνώμη, πού είναι οι ελιές; Στην Καλαμάτα ήρθαμε για τις ελιές.', 'Excuse me, where are the olives? We came to Kalamata for the olives.']], ask: [
      [['Σε κάθε λόφο που βλέπετε.', 'On every hill you can see.'], [['Και τρώγονται κατευθείαν από το δέντρο;', 'And can you eat them straight from the tree?']], 1],
      [['Τις έχουν στείλει όλες στα σούπερ μάρκετ σας.', 'They sent them all to your supermarkets.'], [['Χαχα! Τότε κάπου τις έχουμε προσπεράσει.', 'Haha! Then we must have flown right over them.']], 1]] },
  ], katerini: [
    { id: 't1', say: [['Συγγνώμη, αυτό το βουνό είναι ο Όλυμπος; Των θεών;', 'Excuse me, is that mountain Olympus? The one with the gods?']], ask: [
      [['Αυτός είναι. Δύο χιλιάδες εννιακόσια μέτρα.', "That's the one. Two thousand nine hundred metres."], [['Και πώς ανέβαιναν τα ψώνια;', 'And how did they get their shopping up there?']], 1],
      [['Ναι, αλλά τον χειμώνα κατεβαίνουν στην Παραλία.', 'Yes, but in winter they come down to the beach.'], [['Χαχα! Κι εγώ το ίδιο θα έκανα.', 'Haha! I would do the same.']], 1]] },
  ], agrinio: [
    { id: 't1', say: [['Συγγνώμη, αυτά τα τεράστια πέτρινα κτίρια είναι κάστρα;', 'Excuse me, these enormous stone buildings, are they castles?']], ask: [
      [['Καπναποθήκες. Εδώ ο καπνός ήταν βασιλιάς.', 'Tobacco warehouses. Tobacco was king here.'], [['Α! Και ο βασιλιάς πού μένει τώρα;', 'Ah! And where does the king live now?']], 1],
      [['Ναι, και κέρδισαν όλους τους πολέμους εκτός από το κάπνισμα.', 'Yes, and they won every war except the one on smoking.'], [['Θα το γράψω στην κάρτα.', 'I will write that on the postcard.']], 1]] },
  ], rhodes: [
    { id: 't1', say: [['Συγγνώμη, πού ακριβώς είναι ο Κολοσσός;', 'Excuse me, where exactly is the Colossus?']], ask: [
      [['Έπεσε σε σεισμό. Πριν από δύο χιλιάδες διακόσια χρόνια.', 'He fell in an earthquake. Two thousand two hundred years ago.'], [['Α. Στο φυλλάδιο δεν το έγραφε.', 'Oh. The brochure did not mention that.']], 1],
      [['Έχει ρεπό σήμερα.', 'It is his day off today.'], [['Δίκαιο. Στεκόταν πολλές ώρες.', 'Fair enough. He was on his feet a lot.']], 1]] },
  ], chania: [
    { id: 't1', say: [['Συγγνώμη, γιατί λέτε ότι ο φάρος είναι αιγυπτιακός;', 'Excuse me, why do they call it the Egyptian lighthouse?']], ask: [
      [['Τον ξανάχτισαν οι Αιγύπτιοι, πριν δύο αιώνες.', 'The Egyptians rebuilt it, two centuries ago.'], [['Και εγώ περίμενα πυραμίδα.', 'And here I was expecting a pyramid.']], 1],
      [['Γιατί κοιτάζει προς τα εκεί.', 'Because it looks that way.'], [['Μα… κοιτάζει βόρεια.', 'But… it looks north.']], 0]] },
  ], kavala: [
    { id: 't1', say: [['Συγγνώμη, αυτές οι καμάρες είναι ρωμαϊκές;', 'Excuse me, are those arches Roman?']], ask: [
      [['Οθωμανικές, του δέκατου έκτου αιώνα.', 'Ottoman, from the sixteenth century.'], [['Και τα αυτοκίνητα περνάνε από κάτω! Υπέροχο.', 'And cars drive right through! Wonderful.']], 1],
      [['Όχι, τις έφτιαξε ο κουνιάδος μου.', 'No, my brother-in-law built them.'], [['Χαχα! Να του πείτε ότι στέκουν ακόμα.', 'Haha! Tell him they are still standing.']], 1]] },
  ], komotini: [
    { id: 't1', say: [['Συγγνώμη, αυτό το ρολόι δίπλα στον μιναρέ… δείχνει τη σωστή ώρα;', 'Excuse me, that clock next to the minaret… is it right?']], ask: [
      [['Δύο φορές τη μέρα, σίγουρα.', 'Twice a day, definitely.'], [['Τέλεια. Θα έρθω τότε για φωτογραφία.', "Perfect. I'll come back then for a photo."]], 1],
      [['Εδώ η ώρα είναι σχετική.', 'Time is relative here.'], [['Τότε δεν έχω αργήσει!', 'Then I am not late!']], 1]] },
  ], lamia: [
    { id: 't1', say: [['Συγγνώμη, από πού πάνε για τις Θερμοπύλες;', 'Excuse me, which way is Thermopylae?']], ask: [
      [['Ένα τέταρτο δρόμος. Κλειστό στενό πια δεν έχει.', 'A quarter of an hour. There is no narrow pass any more.'], [['Δηλαδή τώρα θα περνούσαν όλοι;', 'So these days everybody would get through?']], 1],
      [['Τριακόσιοι πήγαν, κανείς δεν γύρισε.', 'Three hundred went, nobody came back.'], [['Τότε ας πιούμε πρώτα έναν καφέ.', 'Then let us have a coffee first.']], 1]] },
  ] }),
  { id: 't2', say: [['Γιατί κορνάρουν όλοι;', 'Why is everybody honking?']], ask: [
    [['Λένε καλημέρα.', "They're saying good morning."], [['Τι φιλικοί άνθρωποι!', 'Such friendly people!']], 1],
    [['Δεν ξέρει κανείς.', 'Nobody knows.'], [['Μου αρέσει αυτή η πόλη.', 'I like this city.']], 1]] },
  ...(CITY.id === 'ioannina' ? [] : [{ id: 't3', say: [['Μάζεψα ένα πορτοκάλι από το δέντρο στον δρόμο. Ήταν… φρικτό.', 'I picked an orange from a tree in the street. It was… horrible.'], ['Κανείς δεν μας το είπε!', 'Nobody warned us!']] }]), // it is too cold for them there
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
