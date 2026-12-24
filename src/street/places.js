// Everyday life: what stands, sits, sleeps and smokes where. Dressed once per chunk, when its details appear,
// and gone with them. All positions are tested against walls, trees, street furniture and the carriageway.
import * as THREE from 'three';
import { CITY, here } from '../../tools/cities.mjs';
import { CHUNK, X0, Z0 } from '../../tools/geo.mjs';
import { SHOUTS } from './lines.js';

const C = (h) => new THREE.Color(h);
const FURS = [0xc98a4e, 0x2b2927, 0x9b958b, 0xefe8da, 0x7b6a58, 0xb9a58a, 0x4a4643].map(C), COATS = [0xc8a26a, 0x8a5f3a, 0xe3d2ae, 0x4b3a2c].map(C);
const CLOTH = [0xe2d9c4, 0xc9b48c, 0x7d2a26, 0x2f5a46, 0xd8cfbb].map(C), SEATS = [0x8a5a32, 0x2c5e7a, 0xd8d2c4, 0x6b2f2a, 0x44584a].map(C);

const CAFES = here({
  athens: [[-27, -1201, 6], [568, -335, 5], [-1191, -208, 5], [-795, -139, 6], [720, 1109, 5], [1885, -799, 5], [-338, -466, 4], [-20, -20, 4], [-398, -1950, 5], [-136, -2950, 5], [-2106, -337, 6], [280, -2806, 4], [-1190, -1151, 4], [-676, -548, 3]],
  lamia: [[-20, -215, 7], [-30, -245, 6], [-135, -215, 7], [-140, -250, 5], [-195, -10, 6], [12, 0, 5], [-15, 45, 4], [-90, -100, 4], [-205, -245, 4], [-60, -160, 3], [-630, 1010, 4], [2594, 1241, 4]], // the grill houses of Laou, the coffee of Eleftherias
  thessaloniki: [[10, -30, 7], [120, -190, 6], [-336, -355, 6], [-300, -400, 5], [663, 176, 6], [200, -330, 5], [480, -90, 4], [1080, -113, 4], [806, -1086, 4], [1347, -670, 4], [2448, 3250, 5], [1499, 3731, 4], [838, 250, 3], [-233, -987, 3]],
  patras: [[-30, -5, 5], [12, 40, 6], [-60, -128, 6], [30, -200, 6], [115, -170, 6], [-110, -60, 5], [140, 135, 5], [-2, 561, 7], [-330, 380, 5], [185, 185, 4], [216, -328, 6], [424, 371, 4], [642, -142, 4], [-30, -270, 4], [2832, -4972, 4]],
  heraklion: [[-8, -20, 7], [30, -58, 6], [55, -40, 6], [150, -100, 6], [185, 150, 5], [215, 162, 5], [-8, 38, 4], [-180, -310, 5], [40, 300, 4], [570, 320, 4], [2280, -180, 4], [-355, -180, 4], [100, -140, 3]],
  larissa: [[20, 45, 7], [-30, -40, 6], [90, -170, 6], [180, 145, 7], [30, -170, 6], [130, 10, 5], [10, 140, 5], [62, 200, 5], [600, 90, 4], [-480, 60, 4], [1217, -334, 4], [-60, -170, 4]],
  volos: [[60, 100, 7], [148, 197, 6], [-120, 20, 6], [250, 250, 5], [-239, -119, 5], [40, -115, 5], [70, -360, 5], [-260, -430, 4], [-916, -248, 7], [-1000, -330, 4], [750, 530, 5], [-938, -1188, 4], [1284, 577, 4], [779, -947, 4]],
  ioannina: [[80, -10, 5], [60, 30, 4], [-60, 110, 5], [511, -370, 6], [540, -350, 6], [250, -850, 6], [300, -835, 6], [385, -545, 5], [150, -440, 4], [-90, -60, 5], [-20, -120, 4], [120, 470, 4], [-353, 130, 4], [302, 888, 3]],
  chalcis: [[-10, -150, 7], [-60, -80, 6], [70, -330, 6], [10, -215, 6], [100, -430, 5], [160, -200, 5], [250, -230, 5], [330, -300, 5], [-110, 190, 5], [-210, 130, 4], [440, -390, 4], [-440, -300, 4]],
  serres: [[28, -48, 7], [-40, -18, 6], [70, 20, 6], [-98, 40, 6], [-76, 200, 6], [-106, 280, 5], [217, 100, 5], [-88, 122, 4], [-148, 250, 5], [98, 13, 4], [-1335, 484, 3], [1227, -279, 3], [47, 683, 3]],
  trikala: [[14, -72, 7], [-24, 78, 6], [-46, 142, 6], [-70, 200, 5], [-88, -170, 6], [-60, -196, 5], [70, -128, 5], [35, 52, 5], [6, 118, 4], [-190, 262, 4], [-230, 205, 3], [-770, 1030, 4]],
  alexandroupoli: [[-150, 300, 7], [-100, 350, 6], [-53, 325, 6], [-85, 240, 5], [-185, 330, 6], [-200, 460, 6], [21, 252, 4], [165, 180, 4], [-283, 370, 4], [-481, -70, 4], [-366, -65, 4], [-240, 340, 4]],
  xanthi: [[-68, -286, 6], [-15, -629, 5], [-50, -368, 5], [-20, -430, 4], [-60, -12, 7], [-30, 40, 5], [8, 300, 6], [38, -150, 4], [-60, 95, 4], [254, 505, 4], [195, 373, 4], [-215, 690, 4], [540, 704, 3], [212, -516, 3]],
  kalamata: [[14, -40, 7], [-14, 60, 7], [-4, 10, 6], [40, -180, 5], [205, -548, 5], [180, -610, 4], [-128, 48, 5], [560, 1514, 6], [880, 1512, 6], [1180, 1530, 5], [1500, 1600, 5], [-95, 1090, 4], [308, -227, 4]],
  katerini: [[-60, 60, 7], [-30, 10, 6], [-75, 120, 6], [0, 100, 5], [74, 172, 5], [-180, -5, 5], [-300, -20, 5], [-410, -30, 5], [-600, 0, 3], [600, 240, 3], [1560, 180, 3], [-420, -840, 3], [-141, -90, 4]],
  agrinio: [[-10, -10, 7], [40, 25, 6], [4, 150, 5], [46, -122, 5], [-259, -39, 4], [-73, -210, 5], [-85, -395, 6], [75, -275, 5], [20, -330, 4], [212, 477, 4], [32, -1192, 3], [827, 222, 3], [-850, -865, 4]],
  rhodes: [[-85, 40, 7], [-110, 75, 5], [175, 580, 6], [-400, -300, 5], [-290, -140, 4], [345, 650, 5], [55, 625, 5], [140, 735, 4], [-560, -700, 4], [-330, 30, 4], [-70, -470, 3]],
  chania: [[-222, -240, 7], [-300, -300, 6], [-330, -340, 6], [-420, -440, 5], [105, -268, 7], [-60, -500, 5], [140, -485, 5], [-282, 77, 5], [570, -160, 6], [600, -140, 5], [-880, -110, 5], [-235, -135, 4], [300, 180, 4], [927, 415, 4]],
  kavala: [[30, -45, 6], [-22, -72, 4], [-185, -215, 5], [150, 40, 5], [120, 110, 5], [262, 520, 4], [-270, -130, 5], [-60, 0, 5], [-420, -120, 4], [-560, -160, 4], [250, -60, 3], [-1380, -40, 3], [-2170, 1290, 3], [-290, -430, 3]],
  komotini: [[-20, 22, 7], [40, 30, 7], [62, 40, 6], [-62, -30, 5], [-165, -103, 5], [46, -96, 4], [-250, -130, 4], [-363, -180, 3], [-450, -60, 3], [-874, -716, 4]],
});
const HAWKERS = here({
  athens: [[79, 1, 'koulouri'], [-610, -984, 'koulouri'], [-795, -139, 'koulouri'], [1078, -79, 'koulouri'], [-162, -535, 'koulouri'], [-398, -1950, 'koulouri'], [2010, -1298, 'koulouri'], [-61, 40, 'brazier'], [-770, -170, 'brazier'], [-300, -430, 'brazier'], [560, -120, 'brazier'], [-580, -960, 'lottery'], [-330, -490, 'lottery'], [-700, -500, 'lottery'], [30, 60, 'lottery'], [-2090, -330, 'brazier']],
  lamia: [[20, -20, 'koulouri'], [-150, -170, 'koulouri'], [0, -200, 'koulouri'], [92, 350, 'koulouri'], [1060, 1320, 'koulouri'], [-20, 60, 'brazier'], [-120, -180, 'brazier'], [-190, 30, 'brazier'], [30, 20, 'lottery'], [-40, -260, 'lottery'], [-60, -20, 'lottery']],
  thessaloniki: [[60, -20, 'koulouri'], [930, 20, 'koulouri'], [480, -130, 'koulouri'], [-960, -1380, 'koulouri'], [-540, -940, 'koulouri'], [1130, 150, 'koulouri'], [230, -500, 'koulouri'], [600, 560, 'koulouri'], [1674, 640, 'koulouri'], [30, -60, 'brazier'], [470, -60, 'brazier'], [660, 160, 'brazier'], [130, -480, 'lottery'], [-560, -760, 'lottery'], [300, -440, 'lottery'], [2374, 4300, 'lottery']],
  patras: [[-10, -55, 'koulouri'], [-20, -280, 'koulouri'], [20, -380, 'koulouri'], [216, -300, 'koulouri'], [-20, 520, 'koulouri'], [-600, 400, 'koulouri'], [240, -1040, 'koulouri'], [110, -165, 'brazier'], [30, 45, 'brazier'], [-60, 540, 'brazier'], [-330, 370, 'brazier'], [50, -235, 'lottery'], [-120, -60, 'lottery'], [150, 830, 'lottery']],
  heraklion: [[12, 4, 'koulouri'], [290, 100, 'koulouri'], [40, 312, 'koulouri'], [-735, 190, 'koulouri'], [120, -385, 'koulouri'], [700, -30, 'koulouri'], [-20, 30, 'brazier'], [330, 45, 'brazier'], [60, 290, 'brazier'], [80, 60, 'lottery'], [-320, 80, 'lottery'], [230, 100, 'lottery'], [570, 330, 'lottery']],
  larissa: [[10, -45, 'koulouri'], [262, 60, 'koulouri'], [590, 940, 'koulouri'], [255, -575, 'koulouri'], [-300, -395, 'koulouri'], [-60, 180, 'koulouri'], [64, 58, 'brazier'], [130, -60, 'brazier'], [230, -80, 'brazier'], [-55, -48, 'lottery'], [200, 120, 'lottery'], [-90, 310, 'lottery']],
  volos: [[20, 60, 'koulouri'], [-100, -205, 'koulouri'], [-790, -440, 'koulouri'], [-1192, -152, 'koulouri'], [60, -345, 'koulouri'], [150, -40, 'koulouri'], [1206, 740, 'koulouri'], [104, 122, 'brazier'], [-30, -160, 'brazier'], [230, 10, 'brazier'], [-229, -69, 'lottery'], [90, -350, 'lottery'], [-491, -408, 'lottery']],
  ioannina: [[100, -90, 'koulouri'], [-70, 130, 'koulouri'], [-350, 125, 'koulouri'], [170, -610, 'koulouri'], [400, -555, 'brazier'], [240, -840, 'brazier'], [520, -365, 'brazier'], [70, 0, 'brazier'], [150, -160, 'lottery'], [250, -440, 'lottery']],
  chalcis: [[-20, -110, 'koulouri'], [170, -150, 'koulouri'], [-240, 120, 'koulouri'], [330, -310, 'koulouri'], [90, 40, 'koulouri'], [40, -250, 'brazier'], [240, -220, 'brazier'], [60, -60, 'lottery'], [200, -170, 'lottery'], [-110, 210, 'lottery']],
  serres: [[50, 20, 'koulouri'], [-60, 60, 'koulouri'], [120, 100, 'koulouri'], [-310, 185, 'koulouri'], [-215, 455, 'koulouri'], [770, -140, 'koulouri'], [-20, -25, 'brazier'], [-110, 295, 'brazier'], [215, 95, 'lottery'], [-140, 160, 'lottery'], [-1335, 484, 'lottery']],
  trikala: [[-8, -36, 'koulouri'], [48, -96, 'koulouri'], [-20, 44, 'koulouri'], [230, 380, 'koulouri'], [360, -60, 'koulouri'], [-30, 60, 'brazier'], [20, -52, 'brazier'], [-110, -150, 'brazier'], [-740, 1050, 'brazier'], [60, -130, 'lottery'], [-60, 180, 'lottery']],
  alexandroupoli: [[-100, 200, 'koulouri'], [-75, 90, 'koulouri'], [215, 235, 'koulouri'], [60, 20, 'koulouri'], [-240, 290, 'koulouri'], [-120, 420, 'brazier'], [-230, 480, 'brazier'], [-145, 270, 'brazier'], [-20, 160, 'lottery'], [-170, 215, 'lottery'], [165, 165, 'lottery']],
  xanthi: [[-20, 20, 'koulouri'], [140, -170, 'koulouri'], [240, 510, 'koulouri'], [340, 640, 'koulouri'], [-160, 190, 'koulouri'], [120, -340, 'koulouri'], [-62, -270, 'brazier'], [-40, 5, 'brazier'], [0, 290, 'brazier'], [-90, 300, 'lottery'], [10, 60, 'lottery'], [400, 1690, 'lottery']],
  kalamata: [[8, 90, 'koulouri'], [24, -90, 'koulouri'], [60, -330, 'koulouri'], [330, -960, 'koulouri'], [300, -1000, 'koulouri'], [-100, 86, 'koulouri'], [22, -60, 'brazier'], [-8, 30, 'brazier'], [215, -545, 'brazier'], [560, 1510, 'brazier'], [30, -110, 'lottery'], [70, -260, 'lottery'], [-20, 110, 'lottery']],
  katerini: [[20, 60, 'koulouri'], [-410, -20, 'koulouri'], [497, -376, 'koulouri'], [1890, 339, 'koulouri'], [-141, -80, 'koulouri'], [-45, 30, 'brazier'], [-300, -10, 'brazier'], [70, 150, 'lottery'], [-60, 90, 'lottery'], [-700, 0, 'lottery']],
  agrinio: [[60, 20, 'koulouri'], [120, -180, 'koulouri'], [-60, -640, 'koulouri'], [-190, -110, 'koulouri'], [340, 1750, 'koulouri'], [20, 60, 'brazier'], [-20, -240, 'brazier'], [30, 140, 'lottery'], [-90, 90, 'lottery'], [240, -230, 'lottery']],
  rhodes: [[-95, -120, 'koulouri'], [-60, 40, 'koulouri'], [130, 200, 'koulouri'], [230, 540, 'koulouri'], [-160, -390, 'koulouri'], [-80, -200, 'brazier'], [-140, 60, 'brazier'], [-120, 180, 'lottery'], [-230, 40, 'lottery']],
  chania: [[-20, 8, 'koulouri'], [-282, 62, 'koulouri'], [-228, -30, 'koulouri'], [925, 420, 'koulouri'], [-150, 215, 'koulouri'], [-232, -245, 'brazier'], [10, -4, 'brazier'], [-262, -60, 'brazier'], [-40, 12, 'lottery'], [-290, 90, 'lottery'], [380, 140, 'lottery']],
  kavala: [[-10, -55, 'koulouri'], [-270, -110, 'koulouri'], [260, -40, 'koulouri'], [-600, 10, 'koulouri'], [120, 45, 'koulouri'], [-1390, -290, 'koulouri'], [-190, -210, 'brazier'], [20, -50, 'brazier'], [-420, -80, 'brazier'], [-50, -45, 'lottery'], [-300, -160, 'lottery'], [150, 30, 'lottery'], [-560, -120, 'lottery']],
  komotini: [[70, 50, 'koulouri'], [-100, -70, 'koulouri'], [-118, 410, 'koulouri'], [-480, 400, 'koulouri'], [20, 44, 'brazier'], [80, -80, 'brazier'], [-200, -112, 'brazier'], [-50, -30, 'lottery'], [-70, -255, 'lottery']],
});
const FLOCKS = here({
  athens: [[8, 26, 34], [-12, 14, 22], [-795, -100, 30], [-620, -700, 34], [-610, -984, 24], [-338, -466, 22], [-27, -1190, 24], [-398, -1950, 26], [-676, -548, 16], [-162, -535, 20], [720, 1109, 18], [-1191, -208, 18]],
  lamia: [[-10, 20, 32], [-20, -225, 28], [-135, -230, 28], [-195, 0, 22], [-205, -245, 14], [92, 360, 16], [-611, 551, 14]],
  thessaloniki: [[0, -15, 34], [30, -50, 24], [480, -90, 26], [230, -560, 24], [919, 0, 18], [1080, -113, 18], [-236, -142, 22], [641, 700, 18], [610, -640, 16], [663, 176, 16], [2448, 3250, 16]],
  patras: [[-32, -48, 30], [36, 40, 26], [-60, -285, 26], [-2, 561, 30], [216, -328, 20], [-640, 470, 22], [93, -100, 14], [424, 371, 14], [-354, 109, 14], [-340, 390, 18]],
  heraklion: [[8, 3, 26], [150, -88, 22], [310, 130, 30], [35, 305, 24], [185, 148, 20], [-180, 128, 20], [160, -400, 18], [-180, -310, 16], [570, 320, 16], [2280, -180, 18]],
  larissa: [[3, -5, 32], [30, 30, 20], [180, 145, 26], [-62, -190, 18], [600, 95, 18], [-360, -640, 24], [-478, 60, 16], [1217, -334, 16]],
  volos: [[-60, 45, 30], [116, 165, 26], [66, -356, 30], [-535, -385, 22], [-266, -433, 18], [215, -15, 18], [-916, -248, 24], [700, 460, 26], [-938, -1188, 18], [-420, -260, 20]],
  ioannina: [[110, -40, 28], [70, -5, 18], [-40, 110, 22], [240, -860, 24], [400, -550, 16], [530, -370, 18], [162, -613, 16], [302, 888, 14]],
  chalcis: [[-10, -130, 26], [50, -260, 26], [165, -215, 20], [-130, 200, 22], [60, -340, 18], [-90, 355, 14]],
  serres: [[20, 0, 34], [-15, 20, 24], [70, -20, 18], [217, 100, 20], [-110, 300, 18], [122, 495, 20], [340, -400, 14], [-150, 422, 16]],
  trikala: [[20, -70, 30], [36, 58, 24], [-100, -150, 18], [-190, 268, 18], [330, 500, 20], [270, 560, 16], [-24, 792, 16]],
  alexandroupoli: [[-190, 465, 30], [-250, 485, 22], [21, 252, 22], [168, 179, 18], [35, -52, 18], [-283, 370, 20], [-481, -70, 16], [180, 400, 20]],
  xanthi: [[-60, -8, 30], [5, 325, 28], [-15, -629, 18], [-68, -286, 18], [35, -535, 16], [254, 517, 18], [-100, 95, 20], [401, 185, 16], [-536, 1170, 16]],
  kalamata: [[4, 10, 34], [14, -50, 24], [-12, 80, 24], [200, -560, 24], [440, -640, 20], [-130, 46, 18], [308, -227, 14], [560, 1514, 16]],
  katerini: [[-12, 10, 34], [-20, -10, 20], [74, 172, 24], [-407, -29, 22], [-141, -70, 20], [-760, 20, 24], [110, 120, 18], [1890, 330, 14]],
  agrinio: [[10, -8, 30], [4, 150, 18], [46, -122, 20], [-259, -39, 16], [-93, -90, 16], [387, 270, 14], [-57, -820, 18]],
  rhodes: [[-80, -150, 26], [-75, -40, 24], [-90, -400, 20], [60, 200, 18], [175, 580, 22], [345, 650, 16], [-340, 230, 18]],
  chania: [[-236, -270, 34], [-190, -290, 18], [105, -272, 24], [-20, 6, 20], [-235, -140, 22], [-282, 77, 22], [-565, -530, 16], [925, 425, 14], [582, -150, 16]],
  kavala: [[55, -70, 30], [-20, -72, 14], [-185, -215, 22], [-275, -130, 26], [150, 40, 18], [262, 565, 16], [-280, -430, 14], [110, 130, 18], [-800, -100, 14]],
  komotini: [[-8, 30, 34], [30, 26, 26], [84, -84, 18], [-150, -180, 16], [210, 90, 22], [280, 80, 18]],
});
const DOGS = here({
  athens: [[30, 22], [-20, -30], [-40, -1190], [-330, -470], [-10, 300], [-780, -110], [-1180, -215]],
  lamia: [[0, 40], [-30, -210], [-130, -200], [-190, -20], [150, -480], [80, 350]],
  thessaloniki: [[20, -10], [470, -100], [650, 190], [1060, -90], [240, -580], [900, 10], [1700, -1250]],
  patras: [[-40, -40], [40, 50], [10, 540], [-330, 400], [-20, -390], [220, -340], [620, 60]],
  heraklion: [[14, -14], [300, 120], [50, 310], [170, -395], [-180, 130], [-700, 190], [2270, -170]],
  larissa: [[10, 10], [-30, -30], [185, 150], [-100, -330], [-350, -700], [590, 950], [600, 100]],
  volos: [[30, 80], [70, -340], [-530, -370], [-900, -255], [690, 470], [-280, -420], [1190, 1000]],
  ioannina: [[100, -30], [-50, 120], [250, -850], [395, -560], [520, -375], [160, -610], [760, -757]],
  chalcis: [[-5, -125], [45, -270], [-130, 210], [-400, 80], [150, -210]],
  serres: [[25, 15], [-30, -20], [215, 105], [-120, 310], [122, 480], [30, -680], [560, -760]],
  trikala: [[24, -60], [30, 70], [-100, -140], [250, 540], [-430, -300], [-740, 1040]],
  alexandroupoli: [[-160, 455], [25, 245], [170, 175], [-280, 375], [210, 235], [-475, -65]],
  xanthi: [[-45, 5], [-60, -290], [-20, -620], [10, 340], [260, 530], [400, 1700], [330, -590]],
  kalamata: [[6, 20], [-10, 70], [205, -555], [-125, 55], [-80, 1010], [430, -650], [900, 1514]],
  katerini: [[-20, 0], [80, 175], [-400, -20], [-770, 40], [-130, -70], [1885, 330]],
  agrinio: [[20, 15], [-143, 330], [60, -140], [-80, -390], [-230, 310], [-60, -800]],
  rhodes: [[-85, -90], [-70, 20], [60, 190], [180, 585], [-350, 210]],
  chania: [[-240, -250], [100, -262], [-30, 10], [-275, 90], [-560, -525], [930, 418]],
  kavala: [[45, -60], [-190, -215], [-280, -120], [130, 60], [262, 560], [350, -60], [100, 160]],
  komotini: [[-10, 28], [50, 36], [95, -80], [240, 100], [-300, -190], [-120, 400]],
});
const MARCH = here({ athens: [-162, -535], thessaloniki: [930, 10], patras: [-10, 60], heraklion: [300, 110], larissa: [0, -45], volos: [66, -362], ioannina: [-40, 95], chalcis: [60, 0], serres: [-196, 380], trikala: [20, -80], alexandroupoli: [-122, 200], xanthi: [-200, 130], kalamata: [36, -180], katerini: [20, 40], agrinio: [60, -130], rhodes: [-140, -260], chania: [-15, 8], kavala: [-185, -215], komotini: [60, 34], lamia: [0, 20] }); // Propylaia, Kamara, Georgiou Square, Eleftherias Square, before the seat of the region, the Government House, the square by the iron bridge, the town hall, the Dioikitirio, Aristomenous above the square, Irinis Square, Government House, the market, Eirinis Square, Parkou
const BOAT = here({ athens: [34, 10], thessaloniki: [-14, -14], patras: [-46, -46], heraklion: [290, 135], larissa: [178, 150], volos: [32, 88], ioannina: [75, 8], chalcis: [40, -250], serres: [-18, 6], trikala: [32, 56], alexandroupoli: [-240, 484], xanthi: [-28, 322], kalamata: [-6, 62], katerini: [-16, -2], agrinio: [36, 14], rhodes: [-82, -100], chania: [-236, -282], kavala: [40, -52], komotini: [-34, 4], lamia: [-135, -200] }); // the lit ship of December, in Syntagma, on Aristotelous Square and on Georgiou and on Eleftherias Square and across from the clock and on Eleftherias and on the one of Rigas Feraios and by the lighthouse and on Eleftherias Square in Xanthi and in the middle of Vasileos Georgiou and by Mandraki and on the harbour and on Eirinis Square and on Eleftherias in Lamia

function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Places {
  constructor(street) {
    this.st = street;
    Object.assign(this, { city: street.g.city, nav: street.g.nav });
    this.bags = new Map(); // detail of a chunk -> what was put there
    this.queue = [];
    this.ticks = new Set();
    this.dishes = new Set();
    this.cats = new Set();
    // heights of roof and bonnet of the parked cars, for whoever sleeps there
    const V = street.g.vehicles, ray = new THREE.Raycaster();
    this.tops = V.geo.map((g) => [-0.25, 1.35].map((x) => {
      ray.set(new THREE.Vector3(x, 3, 0.12), new THREE.Vector3(0, -1, 0));
      return [x, 3 - (ray.intersectObject(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })))[0]?.distance ?? 1.6)];
    }));
  }

  // ---------------------------------------------------------------- is there room?
  clear(x, z, r, wall = r) {
    for (const c of this.city.around(x, z, r + 3)) {
      for (const S of [c.solid, c.d?.spots]) if (S) for (let k = 0; k < S.length; k += 3) if (Math.hypot(S[k] - x, S[k + 1] - z) < S[k + 2] + r) return false;
      for (const w of c.walls.query(x - wall, z - wall, x + wall, z + wall)) {
        const dx = w[2] - w[0], dz = w[3] - w[1], t = Math.min(Math.max(((x - w[0]) * dx + (z - w[1]) * dz) / (dx * dx + dz * dz || 1), 0), 1);
        if (Math.hypot(w[0] + dx * t - x, w[1] + dz * t - z) < wall) return false;
      }
    }
    return CITY.id !== 'athens' || Math.hypot(x - 8, z + 7) > 16.5 + r; // the fountain of Syntagma
  }
  /** Which ground is here: 0 carriageway, 1 pavement, 2 paved square, 3 grass, 6 water, 8 the slabs of everything else. */
  floor(x, z) {
    for (const c of this.city.around(x, z, 0)) {
      const g = c.group.children[0]?.geometry;
      if (!g?.index || !g.attributes.layer) continue;
      const P = g.attributes.position.array, L = g.attributes.layer.array, I = g.index.array, px = x - c.group.position.x, pz = z - c.group.position.z;
      if (px < 0 || pz < 0 || px > 250 || pz > 250) continue;
      let best = -1;
      for (let k = 0; k < I.length; k += 3) {
        const a = I[k] * 3, b = I[k + 1] * 3, d = I[k + 2] * 3;
        const s = (P[b] - P[a]) * (pz - P[a + 2]) - (P[b + 2] - P[a + 2]) * (px - P[a]), t = (P[d] - P[b]) * (pz - P[b + 2]) - (P[d + 2] - P[b + 2]) * (px - P[b]);
        if (s * t < 0) continue;
        const u = (P[a] - P[d]) * (pz - P[d + 2]) - (P[a + 2] - P[d + 2]) * (px - P[d]);
        if (s * u < 0 || t * u < 0) continue;
        const l = L[I[k]];
        if (l < 9 && (best < 0 || best === 8 || (l && l !== 8 && l > best))) best = l;
      }
      return best;
    }
    return -1;
  }
  /** Can it be seen from a street, or is it a yard behind the houses? */
  seen(x, z, R = 42) {
    const hit = this.nav.nearest(x, z, R, (e) => e.main && e.cls < 6);
    return hit && (hit.d < 1 || !this.stage.walls(x, z, (hit.x - x) / hit.d, (hit.z - z) / hit.d, hit.d, () => true)) ? hit : null;
  }
  paved(x, z) { const f = this.floor(x, z); return f === 1 || f === 2 || f === 8; }
  y(x, z) { return this.city.walk(x, z); }

  /** Best place on a pavement near (ax, az), r wide, `back` metres behind the kerb; faces the street. */
  *kerb(ax, az, R, r, back, taken) {
    let best = null, bd = 1e9;
    const streets = new Set();
    for (const { e } of this.nav.hash.query(ax - R, az - R, ax + R, az + R)) streets.add(e);
    for (const e of streets) {
      if (!e.main || e.cls > 5 || e.len < 14 || e.deck) continue;
      for (let s = 7; s < e.len - 6; s += 4) for (const sgn of [1, -1]) {
        const [cx, cz, dx, dz] = this.nav.at(e, s, 1), o = sgn * (e.hw + back), x = cx - dz * o, z = cz + dx * o, d = Math.hypot(x - ax, z - az) + e.cls * 5;
        if (d > R || d >= bd || taken?.some((t) => Math.hypot(t.x - x, t.z - z) < 14) || !this.clear(x, z, r, r + 0.15) || !this.nav.offRoad(x, z) || !this.paved(x, z)) continue;
        (bd = d), (best = { x, z, h: Math.atan2(-dx * sgn, dz * sgn), e, s, sgn });
      }
      yield;
    }
    return best;
  }

  // ---------------------------------------------------------------- comings and goings
  update(dt, budget = 0.7) {
    const { city } = this;
    if (city.version !== this.version) {
      this.version = city.version;
      const now = new Set();
      for (const c of city.chunks.values()) if (c.detail === 'on') {
        now.add(c.d);
        if (!this.bags.has(c.d)) this.bags.set(c.d, { c, things: [], folk: [], flocks: [], puffs: [], ticks: [], cats: [], dishes: [] }), this.queue.push([c, c.d, this.dress(c, this.bags.get(c.d))]);
      }
      for (const [d, bag] of this.bags) if (!now.has(d)) this.clearOut(bag), this.bags.delete(d);
    }
    const until = performance.now() + budget;
    while (this.queue.length && performance.now() < until) {
      const [c, d, work] = this.queue[0];
      if (c.d !== d || work.next().done) this.queue.shift(); // the chunk may have gone in the meantime
    }
    for (const f of this.ticks) f(dt);
    this.watch(dt);
  }
  clearOut(bag) {
    const { things, folk, pigeons, puffs } = this.st;
    bag.things.forEach((t) => things.drop(t)), bag.folk.forEach((w) => folk.drop(w)), bag.flocks.forEach((f) => pigeons.drop(f)), bag.puffs.forEach((p) => puffs.drop(p));
    bag.ticks.forEach((f) => this.ticks.delete(f)), bag.cats.forEach((c) => this.cats.delete(c)), bag.dishes.forEach((d) => this.dishes.delete(d));
  }
  put(bag, name, x, y, z, h, o) {
    const t = this.st.things.put(name, x, y, z, h, o);
    if (t) bag.things.push(t);
    return t;
  }
  person(bag, pose, x, y, z, h, o) {
    const w = this.st.folk.add(pose, x, y, z, h, o);
    if (w) bag.folk.push(w);
    return w;
  }
  /** People walk round it and the cab bumps into it. */
  spot(c, ...xzr) {
    const S = new Float32Array(c.d.spots.length + xzr.length);
    S.set(c.d.spots), S.set(xzr, c.d.spots.length);
    c.d.spots = S;
  }

  *dress(c, bag) {
    const within = (x, z) => Math.floor((x - X0) / CHUNK) === c.i && Math.floor((z - Z0) / CHUNK) === c.j, r = random(c.i * 977 + c.j * 31), k = this.st.k;
    for (const [x, z, n] of CAFES) if (within(x, z)) yield* this.cafe(c, bag, x, z, Math.max(2, Math.round(n * k)), r);
    const taken = [];
    for (const [x, z, kind] of HAWKERS) if (within(x, z)) yield* this.hawker(c, bag, x, z, kind, taken, r);
    for (const [x, z, n] of FLOCKS) if (within(x, z)) yield* this.flock(bag, x, z, n * k, r);
    for (const [x, z] of DOGS) if (within(x, z)) yield* this.dog(bag, x, z, r);
    if (within(...MARCH)) yield* this.march(c, bag, ...MARCH);
    if (within(...BOAT) && this.st.december) yield* this.lights(c, bag);
    yield* this.sleepers(c, bag, r);
    yield* this.balconies(c, bag, r);
  }

  /** A few tables on the open part of a square, set out along the nearest house. */
  *cafe(c, bag, ax, az, n, r) {
    let best = null, bs = -1;
    for (let x = ax - 48; x <= ax + 48; x += 4) {
      for (let z = az - 48, i = 0; z <= az + 48; z += 4) {
        if (++i % 6 === 0) yield;
        if (!this.nav.offRoad(x, z) || !this.clear(x, z, 1.6, 2.4)) continue;
        let room = 0;
        for (const [u, v] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) if (this.nav.offRoad(x + u, z + v) && this.clear(x + u, z + v, 1.2, 1.4)) room++;
        if (room < 3) continue;
        const road = this.seen(x, z), wall = this.wallNear(x, z, 12);
        if (!road) continue;
        const s = room * 2 + 10 - Math.abs(road.d - road.e.hw - 7) * 0.5 + (wall ? 5 : 0) - Math.hypot(x - ax, z - az) * 0.05;
        if (s > bs && this.paved(x, z)) (bs = s), (best = { x, z, wall, road });
      }
      yield;
    }
    if (!best) return;
    const a = best.wall ? best.wall.h : best.road ? Math.atan2(best.road.z - best.z, best.road.x - best.x) : 0, cs = Math.cos(a), sn = Math.sin(a);
    const cloth = CLOTH[Math.floor(r() * CLOTH.length)], seat = SEATS[Math.floor(r() * SEATS.length)], spots = [];
    let made = 0, sum = [0, 0];
    for (let row = 0; row < 3 && made < n; row++) for (let i = -2; i < 3 && made < n; i++) {
      const u = (row - 0.5) * 2.5, v = i * 2.35 + (row % 2) * 0.5, x = best.x + cs * u - sn * v, z = best.z + sn * u + cs * v;
      if (!this.nav.offRoad(x + cs, z + sn) || !this.nav.offRoad(x, z) || !this.clear(x, z, 0.95, 1.1) || !this.paved(x, z)) continue;
      const turn = a + (r() - 0.5) * 0.5, tavli = r() < 0.3, y = this.y(x, z);
      this.put(bag, tavli ? 'tavli' : 'table', x, y, z, turn, { blob: [0.75, 0.75], far: 95 });
      const seats = tavli ? [0, Math.PI] : [[0.2, Math.PI + 0.2], [0.4, 2.3, 4.2], [0.1, 1.9]][Math.floor(r() * 3)], talk = 0.05 + r() * 0.08;
      for (const q of seats) {
        const b = turn + q, sx = x + Math.cos(b) * 0.66, sz = z + Math.sin(b) * 0.66, sy = this.y(sx, sz), h = b + Math.PI + (r() - 0.5) * 0.3;
        this.put(bag, 'chair', sx, sy, sz, h, { tint: seat, blob: [0.6, 0.6], far: 95 });
        if (r() < 0.8) this.person(bag, 'sit', sx, sy, sz, h, { talk });
      }
      if (made % 2 === 0 && this.clear(x + 0.9, z + 0.9, 0.4)) {
        const px = x - cs * 0.95 - sn * 0.95, pz = z - sn * 0.95 + cs * 0.95;
        if (this.nav.offRoad(px, pz) && this.clear(px, pz, 0.3, 1.5)) this.put(bag, 'parasol', px, this.y(px, pz), pz, turn, { tint: cloth, blob: [0.7, 0.7], far: 170 });
      }
      spots.push(x, z, 1.0);
      (sum[0] += x), (sum[1] += z), made++;
      yield;
    }
    if (!made) return;
    this.spot(c, ...spots);
    const [mx, mz] = [sum[0] / made, sum[1] / made];
    bag.cafe = [mx, mz];
    this.tick(bag, () => this.st.sounds.keep('crowd', mx, mz, 0.05, 9));
  }
  /** The outside of the nearest wall, and which way it looks. */
  wallNear(x, z, R) {
    let best = null, bd = R;
    for (const c of this.city.around(x, z, R)) for (const w of c.walls.query(x - R, z - R, x + R, z + R)) {
      const dx = w[2] - w[0], dz = w[3] - w[1], l = Math.hypot(dx, dz), t = Math.min(Math.max(((x - w[0]) * dx + (z - w[1]) * dz) / (l * l || 1), 0), 1), px = w[0] + dx * t, pz = w[1] + dz * t, d = Math.hypot(px - x, pz - z);
      if (d < bd && l > 3) (bd = d), (best = { x: px, z: pz, d, h: Math.atan2(z - pz, x - px) });
    }
    return best;
  }
  tick(bag, f) { this.ticks.add(f), bag.ticks.push(f); }
  /** Calls out now and then while the cab is near. */
  shout(bag, who, x, z, far = 26) {
    let wait = 2 + Math.random() * 5;
    this.tick(bag, (dt) => {
      const { car } = this.st.g, d = Math.hypot(car.x - x, car.z - z);
      if (d < far && (wait -= dt) < 0) (wait = 11 + Math.random() * 14), this.st.shout(who, 1 - (0.75 * d) / far);
    });
  }

  *hawker(c, bag, ax, az, kind, taken, r) {
    if (kind === 'brazier' && this.st.month > 1 && this.st.month < 9) return; // chestnuts are for the cold months
    const at = yield* this.kerb(ax, az, 60, kind === 'lottery' ? 0.6 : 1.0, 1.25, taken);
    if (!at) return;
    taken.push(at);
    const { x, z, h } = at, y = this.y(x, z), cs = Math.cos(h), sn = Math.sin(h), old = Math.random() < 0.6;
    const man = (u, v, turn, pose, o) => {
      const px = x + cs * u - sn * v, pz = z + sn * u + cs * v, w = this.person(bag, pose, px, this.y(px, pz), pz, h + turn, o);
      if (w) Object.assign(w.look, { kind: [1.02, 0, 0, 0] }), old && w.look.hair.set(0x9a958c);
      return w;
    };
    if (kind === 'koulouri') this.put(bag, 'koulouri', x, y, z, h, { blob: [0.95, 1.4], far: 130 }), man(-0.72, 0.15, 0, 'hold');
    if (kind === 'brazier') {
      this.put(bag, 'brazier', x, y, z, h, { blob: [1.1, 1.3], far: 150 }), man(-0.72, -0.1, 0.1, 'hold');
      bag.puffs.push(this.st.puffs.add(x, y + 0.72, z, 'smoke', 0.55));
      this.tick(bag, () => this.st.sounds.keep('sizzle', x, z, 0.022, 5));
    }
    if (kind === 'lottery') {
      const w = man(0, 0, 0, 'hold');
      if (w) this.put(bag, 'lottery', x + cs * 0.44, y, z + sn * 0.44, h, { far: 120 });
    }
    this.spot(c, x, z, kind === 'lottery' ? 0.5 : 0.95);
    this.shout(bag, kind === 'brazier' ? 'chestnut' : kind, x, z);
    void r;
  }

  *flock(bag, ax, az, n, r) {
    const homes = [];
    for (let k = 0; k < 40 && homes.length < 3; k++) {
      const a = r() * 6.28, d = k ? 4 + r() * 34 : 0, x = ax + Math.cos(a) * d, z = az + Math.sin(a) * d;
      if (homes.some((h) => Math.hypot(h[0] - x, h[1] - z) < 13)) continue;
      let ok = this.clear(x, z, 1.6, 4.4) && this.paved(x, z) && !!this.seen(x, z);
      for (let i = 0; ok && i < 6; i++) ok = this.nav.offRoad(x + Math.cos(i * 1.05) * 4.2, z + Math.sin(i * 1.05) * 4.2);
      if (ok) homes.push([x, z, 3.4]);
      yield;
    }
    if (homes.length) bag.flocks.push(this.st.pigeons.add(homes, n, { x: homes[0][0], z: homes[0][1] }));
  }

  *dog(bag, ax, az, r) {
    for (let k = 0; k < 40; k++) {
      const x = ax + (r() - 0.5) * 40, z = az + (r() - 0.5) * 40;
      if (this.nav.offRoad(x, z) && this.clear(x, z, 0.9, 1.0) && this.paved(x, z) && this.seen(x, z)) {
        this.put(bag, r() < 0.5 ? 'dog' : 'dogPlain', x, this.y(x, z), z, r() * 6.28, { tint: COATS[Math.floor(r() * COATS.length)], blob: [1.3, 0.62], far: 70, lean: true, s: 0.9 + r() * 0.2 });
        this.spot(bag.c, x, z, 0.4);
        return;
      }
      yield;
    }
  }

  /** Parked cars near a point, with the height of their roof. */
  *cars(x, z, R) {
    const V = this.st.g.vehicles, m = new THREE.Matrix4(), p = new THREE.Vector3();
    for (const c of this.city.around(x, z, R)) for (const mesh of c.d?.group.children || []) {
      const kind = mesh.isInstancedMesh ? V.material.indexOf(mesh.material) : -1;
      if (kind < 0) continue;
      const M = mesh.instanceMatrix.array, o = c.group.position;
      for (let k = 0; k < M.length; k += 16) if (Math.hypot(M[k + 12] + o.x - x, M[k + 14] + o.z - z) < R) {
        p.set(this.tops[kind][0][0], this.tops[kind][0][1], 0).applyMatrix4(m.fromArray(M, k)).add(o);
        yield { x: p.x, y: p.y, z: p.z, h: Math.atan2(M[k + 2], M[k]) };
      }
    }
  }

  /** Cats: on warm bonnets and roofs, and along the walls. */
  cat(bag, x, y, z, h, lie, tint, size = 1) {
    const plain = tint.r < 0.1 || tint.r > 0.7, s = size * (0.95 + Math.random() * 0.12);
    const body = this.st.things.put((lie ? 'catLie' : 'catSit') + (plain ? 'Plain' : ''), x, y, z, h, { tint, s, far: 55, blob: [0.5, 0.42] });
    const u = lie ? 0.165 : 0.078, v = lie ? 0.17 : 0.345;
    const head = body && this.st.things.put('catHead' + (plain ? 'Plain' : ''), x + Math.cos(h) * u * s, y + v * s, z + Math.sin(h) * u * s, h, { tint, s, far: 55 });
    if (!head) return this.st.things.drop(body), null;
    const cat = { x, y, z, h, body, head, turn: 0, idle: 0, lie };
    this.cats.add(cat);
    if (bag) bag.things.push(body, head), bag.cats.push(cat);
    return cat;
  }
  *sleepers(c, bag, r) {
    let n = 0;
    const V = this.st.g.vehicles, m = new THREE.Matrix4(), p = new THREE.Vector3();
    for (const mesh of c.d.group.children) {
      const kind = mesh.isInstancedMesh ? V.material.indexOf(mesh.material) : -1;
      if (kind < 0) continue;
      const M = mesh.instanceMatrix.array;
      for (let k = 0; k < M.length; k += 16) {
        if (r() > 0.07 || n > 4) continue;
        const [lx, ly] = this.tops[kind][r() < 0.45 ? 0 : 1];
        m.fromArray(M, k);
        p.set(lx + (r() - 0.5) * 0.15, ly, 0.12).applyMatrix4(m).add(c.group.position);
        this.cat(bag, p.x, p.y - 0.006, p.z, r() * 6.28, r() < 0.7, FURS[Math.floor(r() * FURS.length)]);
        n++;
      }
      yield;
    }
    for (let k = 0, made = 0; k < 14 && made < 3; k++) {
      const x = c.group.position.x + r() * 250, z = c.group.position.z + r() * 250, hit = this.nav.nearest(x, z, 40, (e) => e.main && e.cls < 5 && e.walk > 1.2);
      yield;
      if (!hit) continue;
      const [cx, cz, dx, dz] = this.nav.at(hit.e, hit.s, 1), g = r() < 0.5 ? 1 : -1, o = g * (hit.e.hw + hit.e.walk - 0.35), px = cx - dz * o, pz = cz + dx * o;
      if (!this.clear(px, pz, 0.35, 0.28) || !this.nav.offRoad(px, pz) || !this.paved(px, pz)) continue;
      this.cat(bag, px, this.y(px, pz), pz, Math.atan2(-dx * g, dz * g) + (r() - 0.5), r() < 0.3, FURS[Math.floor(r() * FURS.length)]);
      this.spot(c, px, pz, 0.28);
      made++;
    }
  }
  /** Heads turn after the cab when it is close, otherwise to whatever cats look at. */
  watch(dt) {
    const { car } = this.st.g, T = this.st.things;
    for (const c of this.cats) {
      const dx = car.x - c.x, dz = car.z - c.z, d2 = dx * dx + dz * dz;
      if (d2 > 2500) continue;
      let to = c.turn;
      if (c.stare || d2 < 260) to = Math.atan2(dz, dx) - c.h;
      else if ((c.idle -= dt) < 0) (c.idle = 1.5 + Math.random() * 5), (c.look = (Math.random() - 0.5) * 2);
      if (!c.stare && d2 >= 260) to = c.look || 0;
      to = Math.max(-1.75, Math.min(1.75, Math.atan2(Math.sin(to), Math.cos(to))));
      const go = (to - c.turn) * Math.min(1, dt * 5);
      if (Math.abs(go) < 0.0015) continue;
      c.turn += go;
      c.head.h = c.h + c.turn;
      T.set(c.head);
    }
  }

  /** Reads the balcony rails out of the chunk's own mesh: washing, dishes, and somebody who sees everything. */
  *balconies(c, bag, r) {
    const g = c.d.group.children[0]?.geometry, P = g?.attributes.position?.array, N = g?.attributes.normal?.array, k = this.st.k;
    if (!g?.attributes.layer) return;
    let wash = 0, dish = 0, gran = 0;
    // an awning in front hides everything on the rail
    const A = g.attributes.layer.array, shade = new Set(), key = (x, y, z) => `${Math.round(x / 2.4)},${Math.round(y / 2.4)},${Math.round(z / 2.4)}`;
    for (let v = 0; v < A.length; v += 4) {
      if (v % 8000 === 0 && v) yield;
      if (A[v] !== 3 && A[v] !== 4) continue;
      const q = v * 3;
      for (const t of [0, 0.5, 1]) for (const h of [0, -1.8]) shade.add(key(P[q] + (P[q + 3] - P[q]) * t, P[q + 1] + h, P[q + 2] + (P[q + 5] - P[q + 2]) * t));
    }
    yield;
    const ox = c.group.position.x, oz = c.group.position.z, rails = [];
    for (let v = 0, n = P.length / 3 - 3; v < n; v += 4) {
      if (v % 8000 === 0 && v) yield;
      const a = v * 3, b = a + 3, d = a + 6;
      if (Math.abs(P[d + 1] - P[b + 1] - 1.02) < 0.004 && Math.abs(P[a + 1] - P[b + 1]) < 0.004 && Math.hypot(P[b] - P[a], P[b + 2] - P[a + 2]) > 2.1) rails.push(v);
    }
    yield;
    // picked at random over the whole chunk, and only where a street can see them
    const W = Math.round(18 * k), D = Math.round(14 * k), G = Math.round(4 * k);
    for (let i = 0, left = Math.min(rails.length, 260); i < left && (wash < W || dish < D || gran < G); i++) {
      if (i % 6 === 5) yield;
      const j = i + Math.floor(r() * (rails.length - i)), v = rails[j], a = v * 3, b = a + 3;
      rails[j] = rails[i];
      const ux = P[b] - P[a], uz = P[b + 2] - P[a + 2], len = Math.hypot(ux, uz);
      const nx = N[v * 4] / 127, nz = N[v * 4 + 2] / 127, h = Math.atan2(nz, nx), y = P[a + 1], t = 1.05 / len + r() * (1 - 2.1 / len), x = ox + P[a] + ux * t, z = oz + P[a + 2] + uz * t, up = y - this.city.H(x, z);
      if (up > 26 || shade.has(key(x - ox, y + 1, z - oz)) || !this.nav.nearest(x + nx * 9, z + nz * 9, 13, (e) => e.main)) continue;
      if (i % 3 === 0) this.st.xmas?.rail(c.d, ox + (P[a] + P[b]) / 2 + nx * 0.05, y + 1.0, oz + (P[a + 2] + P[b + 2]) / 2 + nz * 0.05, h, len);
      const q = r();
      if (q < 0.45 && wash < W && up < 22) this.put(bag, 'wash' + Math.floor(r() * 3), x + nx * 0.15, y + 0.98, z + nz * 0.15, h, { far: 75 }), wash++;
      else if (q > 0.45 && q < 0.85 && dish < D && nx * 0.5 + nz * 0.87 > 0.15) {
        this.put(bag, 'post', x + nx * 0.05, y + 0.62, z + nz * 0.05, h, { far: 70 });
        const it = this.put(bag, 'dish', x + nx * 0.09, y + 1.42, z + nz * 0.09, 1.05, { far: 130 });
        if (it) it.home = 1.05, this.dishes.add(it), bag.dishes.push(it), dish++;
      } else if (q > 0.85 && gran < G && up < 14) {
        const w = this.person(bag, 'hold', x - nx * 0.46, y, z - nz * 0.46, h);
        if (w) w.look.hair.set(r() < 0.7 ? 0xb8b4ae : 0x24190f), (w.look.size *= 0.96), gran++;
      }
    }
  }

  // ---------------------------------------------------------------- the march for sleep, gathered where they always do
  *march(c, bag, ax, az) {
    if (this.st.clock.hour < 9.5 || this.st.clock.hour > 21) return;
    let at = null, bs = -1;
    for (let x = ax - 34; x < ax + 35; x += 3) {
      for (let z = az - 34, i = 0; z < az + 35; z += 3) {
        if (++i % 6 === 0) yield;
        const road = this.nav.nearest(x, z, 30, (e) => e.main && e.cls < 4);
        if (!road || road.d < road.e.hw + 2.4 || !this.clear(x, z, 2.2, 3)) continue;
        const h = Math.atan2(road.z - z, road.x - x), cs = Math.cos(h), sn = Math.sin(h);
        let room = 0;
        for (const u of [0, -2.6, -5]) for (const v of [-3.6, 0, 3.6]) if (this.clear(x + cs * u - sn * v, z + sn * u + cs * v, 1.1, 1.4) && this.nav.offRoad(x + cs * u - sn * v, z + sn * u + cs * v)) room++;
        const s = room - (road.d - road.e.hw) * 0.22;
        if (s > bs && room > 6 && this.paved(x, z)) (bs = s), (at = { x, z, h });
      }
      yield;
    }
    if (!at) return;
    const { x, z, h } = at, cs = Math.cos(h), sn = Math.sin(h), P = (u, v) => [x + cs * u - sn * v, z + sn * u + cs * v], spots = [];
    const stand = (u, v, o) => {
      const [px, pz] = P(u, v), py = this.y(px, pz), w = this.person(bag, 'hold', px, py, pz, h + (Math.random() - 0.5) * 0.12, { march: true, ...o });
      spots.push(px, pz, 0.4);
      return w && [px, py, pz, w];
    };
    for (const v of [-2.0, -0.65, 0.65, 2.0]) stand(0, v);
    const [bx, bz] = P(0.44, 0);
    this.put(bag, 'banner1', bx, this.y(bx, bz), bz, h, { far: 220 });
    for (const [u, v, sign] of [[-1.5, -2.6, 1], [-1.7, -0.9, 0], [-1.4, 0.8, 2], [-1.8, 2.4, 0], [-3.1, -1.9, 3], [-3.3, -0.2, 0], [-3.0, 1.6, 1], [-4.5, -2.6, 0], [-4.6, -0.8, 2], [-4.4, 0.9, 0], [-4.7, 2.5, 3], [-6, -1.6, 0], [-6.1, 1.2, 1]].slice(0, Math.round(14 * this.st.k + 1))) {
      const w = stand(u + (Math.random() - 0.5) * 0.4, v + (Math.random() - 0.5) * 0.5);
      if (w && sign) this.put(bag, 'placard' + sign, w[0] + cs * 0.42, w[1], w[2] + sn * 0.42, h + (Math.random() - 0.5) * 0.3, { far: 160, p: (Math.random() - 0.5) * 0.12 });
      yield;
    }
    const lead = stand(1.5, -3.1, { talk: 0.2 });
    if (lead) lead[3].h = h + Math.PI, this.put(bag, 'loudhailer', lead[0] - cs * 0.34, lead[1] + 1.52, lead[2] - sn * 0.34, h + Math.PI, { far: 60 });
    this.spot(c, ...spots);
    this.tick(bag, () => this.st.sounds.keep('march', x, z, 0.16, 26));
    this.shout(bag, 'march', x, z, 45);
    bag.march = [x, z];
  }

  // ---------------------------------------------------------------- December in the main square
  *lights(c, bag) {
    let at = null, bd = 1e9;
    for (let x = BOAT[0] - 64; x < BOAT[0] + 18; x += 2) {
      for (let z = BOAT[1] - 44; z < BOAT[1] + 36; z += 2) {
        const d = Math.hypot(x - BOAT[0], z - BOAT[1]);
        if (d < bd && this.clear(x, z, 3.4, 6) && this.paved(x + 2.4, z + 1) && this.paved(x - 2.4, z - 1)) (bd = d), (at = [x, z]);
      }
      yield;
    }
    if (at) {
      const [x, z] = at, y = this.y(x, z);
      this.put(bag, 'boat', x, y - 0.05, z, -0.35, { far: 420, blob: [6, 3.4], s: 1.25 });
      this.spot(c, x - 1.6, z + 0.6, 1.7, x + 1.6, z - 0.6, 1.7);
      if (!this.shone) this.city.dressing?.glows.push(x, y + 3, z, 7.5, 5, 3.3, 1.5), this.city.version++;
      this.shone = true;
    }
    // bulbs from lamp to lamp
    if (CITY.id !== 'athens') return;
    const posts = [[-42, -15], [-26, -15], [-42, 1], [-26, 1], [38, -15], [54, -15], [38, 1], [54, 1], [-30, -46], [-8, -46], [18, -46], [40, -46], [-30, 32], [-8, 32], [18, 32], [40, 32]];
    const pairs = [[0, 1], [2, 3], [0, 2], [1, 3], [4, 5], [6, 7], [4, 6], [5, 7], [8, 9], [9, 10], [10, 11], [12, 13], [13, 14], [14, 15], [3, 12], [7, 15], [4, 11], [1, 8]];
    for (const [a, b] of pairs) {
      const [ax, az] = posts[a], [bx, bz] = posts[b], len = Math.hypot(bx - ax, bz - az), y0 = this.y(ax, az) + 3.3, y1 = this.y(bx, bz) + 3.3;
      this.put(bag, 'garland', (ax + bx) / 2, (y0 + y1) / 2, (az + bz) / 2, Math.atan2(bz - az, bx - ax) - Math.PI / 2, { s: [10, 10, len], r: Math.atan2(y0 - y1, len), far: 260 });
    }
    yield;
  }
}
