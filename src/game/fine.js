// The finer of the two passes: its name, its price, how long it lasts, what comes with it, and the picture on the packet that lies on its dash. All of it stands here and nowhere else.
// Only lib/ reads this, and the part of the cab that comes with the pass (src/cab/fine.js): a browser without one receives neither the words nor the picture.
export const NAME = 'Ταρίφας Excellence';
export const CENTS = 550, HOURS = 48;
export const MORE = 'Καλύτερο και πιο γρήγορο ταξί, χρυσό κομπολόι στον καθρέφτη, και στο ταμπλό ένα πακέτο τσιγάρα που δεν ανοίγει.'; // what the other one does not have
export const WITH = 'με καλύτερο ταξί, χρυσό κομπολόι και τσιγάρα στο ταμπλό', BRIEF = 'με καλύτερο ταξί'; // the same on its ticket, and on a small screen
export const PICTURE = '/cab/box.webp';
