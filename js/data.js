// ---------- Collection database (procedurally generated, deterministic) ----------
const RAR = [
  { name: 'Common', s: 'C', col: '#b8b8c0', base: 0.05, fig: 10 },
  { name: 'Uncommon', s: 'U', col: '#6fd36f', base: 0.15, fig: 18 },
  { name: 'Rare', s: 'R', col: '#4fa3ff', base: 0.5, fig: 30 },
  { name: 'Super Rare', s: 'SR', col: '#b46bff', base: 1.5, fig: 55 },
  { name: 'Ultra Rare', s: 'UR', col: '#ffcc33', base: 5, fig: 100 },
  { name: 'Secret Rare', s: 'SEC', col: '#ff6ad5', base: 12, fig: 180 },
  { name: 'Legendary', s: 'LEG', col: '#ff8c1a', base: 35, fig: 350 },
  { name: 'Mythical', s: 'MYT', col: '#ff3344', base: 100, fig: 700 },
  { name: 'Limited Edition', s: 'LTD', col: '#33ffee', base: 300, fig: 1400 },
  { name: 'One of a Kind', s: '1/1', col: '#ffffff', base: 2000, fig: 4000 },
];
const COND = ['Poor', 'Good', 'Very Good', 'Near Mint', 'Mint', 'Gem Mint'];
const COND_MULT = [0.3, 0.55, 0.75, 0.92, 1.0, 1.15];
const VARIANT = ['Normal', 'Foil', 'Holo'];
const VAR_MULT = [1, 1.5, 2.5];
const ELEMENTS = ['Fire', 'Water', 'Wind', 'Earth', 'Light', 'Dark', 'Thunder', 'Void'];
const ELEM_COL = { Fire: '#ff5a2a', Water: '#2a8aff', Wind: '#5ad88a', Earth: '#b08a4a', Light: '#ffe87a', Dark: '#5a3a8a', Thunder: '#ffd82a', Void: '#3a3a5a' };

// key, name, color, popularity, characters (ordered by popularity)
const FEATURED_RAW = [
  ['rezero', 'Re:Zero', '#5a7cff', 1.0, ['Rem', 'Emilia', 'Subaru Natsuki', 'Ram', 'Beatrice', 'Echidna', 'Puck', 'Roswaal', 'Reinhard', 'Crusch', 'Felix', 'Otto', 'Garfiel', 'Petra', 'Elsa', 'Satella', 'Priscilla', 'Anastasia', 'Frederica', 'Wilhelm']],
  ['demonslayer', 'Demon Slayer', '#2f9a6a', 0.95, ['Tanjiro Kamado', 'Nezuko Kamado', 'Zenitsu Agatsuma', 'Inosuke Hashibira', 'Kyojuro Rengoku', 'Giyu Tomioka', 'Shinobu Kocho', 'Tengen Uzui', 'Mitsuri Kanroji', 'Muichiro Tokito', 'Muzan Kibutsuji', 'Akaza', 'Kanao Tsuyuri']],
  ['naruto', 'Naruto', '#ff8a1a', 0.95, ['Naruto Uzumaki', 'Sasuke Uchiha', 'Kakashi Hatake', 'Sakura Haruno', 'Itachi Uchiha', 'Hinata Hyuga', 'Gaara', 'Jiraiya', 'Shikamaru Nara', 'Madara Uchiha', 'Minato Namikaze', 'Rock Lee']],
  ['onepiece', 'One Piece', '#e8302a', 0.97, ['Monkey D. Luffy', 'Roronoa Zoro', 'Nami', 'Sanji', 'Nico Robin', 'Tony Tony Chopper', 'Usopp', 'Franky', 'Brook', 'Jinbe', 'Shanks', 'Portgas D. Ace', 'Boa Hancock', 'Trafalgar Law', 'Yamato']],
  ['dragonball', 'Dragon Ball', '#ffb21a', 0.93, ['Goku', 'Vegeta', 'Gohan', 'Piccolo', 'Frieza', 'Future Trunks', 'Bulma', 'Krillin', 'Cell', 'Broly', 'Beerus', 'Android 18']],
  ['aot', 'Attack on Titan', '#8a6a4a', 0.9, ['Levi Ackerman', 'Eren Yeager', 'Mikasa Ackerman', 'Armin Arlert', 'Erwin Smith', 'Hange Zoe', 'Reiner Braun', 'Annie Leonhart', 'Historia Reiss', 'Zeke Yeager', 'Sasha Blouse', 'Jean Kirstein']],
  ['jjk', 'Jujutsu Kaisen', '#4a3ac8', 0.95, ['Satoru Gojo', 'Yuji Itadori', 'Megumi Fushiguro', 'Nobara Kugisaki', 'Ryomen Sukuna', 'Kento Nanami', 'Maki Zenin', 'Toge Inumaki', 'Panda', 'Yuta Okkotsu', 'Suguru Geto', 'Toji Fushiguro']],
  ['bleach', 'Bleach', '#ff6a2a', 0.85, ['Ichigo Kurosaki', 'Rukia Kuchiki', 'Orihime Inoue', 'Uryu Ishida', 'Byakuya Kuchiki', 'Kenpachi Zaraki', 'Toshiro Hitsugaya', 'Sosuke Aizen', 'Kisuke Urahara', 'Yoruichi Shihoin', 'Renji Abarai', 'Grimmjow']],
  ['jojo', "JoJo's Bizarre Adventure", '#c83ab0', 0.88, ['Jotaro Kujo', 'Dio Brando', 'Giorno Giovanna', 'Joseph Joestar', 'Josuke Higashikata', 'Jonathan Joestar', 'Jolyne Cujoh', 'Noriaki Kakyoin', 'Jean Pierre Polnareff', 'Yoshikage Kira', 'Bruno Bucciarati']],
  ['csm', 'Chainsaw Man', '#ff4a2a', 0.92, ['Denji', 'Power', 'Makima', 'Aki Hayakawa', 'Pochita', 'Reze', 'Kobeni', 'Himeno', 'Kishibe', 'Asa Mitaka']],
  ['mha', 'My Hero Academia', '#2a8a4a', 0.88, ['Izuku Midoriya', 'Katsuki Bakugo', 'Shoto Todoroki', 'Ochaco Uraraka', 'All Might', 'Tenya Iida', 'Tsuyu Asui', 'Eijiro Kirishima', 'Endeavor', 'Tomura Shigaraki', 'Himiko Toga', 'Hawks']],
  ['frieren', 'Frieren', '#6ac8a8', 0.92, ['Frieren', 'Fern', 'Stark', 'Himmel', 'Heiter', 'Eisen', 'Ubel', 'Serie', 'Aura', 'Sein', 'Land', 'Methode']],
  ['sao', 'Sword Art Online', '#3a6ad8', 0.82, ['Kirito', 'Asuna', 'Sinon', 'Leafa', 'Alice', 'Eugeo', 'Klein', 'Yui', 'Silica', 'Lisbeth']],
  ['hxh', 'Hunter x Hunter', '#3aaa3a', 0.9, ['Gon Freecss', 'Killua Zoldyck', 'Kurapika', 'Leorio', 'Hisoka', 'Chrollo Lucilfer', 'Isaac Netero', 'Meruem', 'Biscuit Krueger', 'Illumi Zoldyck']],
  ['deathnote', 'Death Note', '#4a4a4a', 0.85, ['Light Yagami', 'L', 'Misa Amane', 'Ryuk', 'Near', 'Mello', 'Rem (Shinigami)', 'Teru Mikami', 'Touta Matsuda']],
  ['tokyoghoul', 'Tokyo Ghoul', '#9a1a2a', 0.8, ['Ken Kaneki', 'Touka Kirishima', 'Juuzou Suzuya', 'Rize Kamishiro', 'Shuu Tsukiyama', 'Kishou Arima', 'Hideyoshi Nagachika', 'Koutarou Amon']],
  ['konosuba', 'Konosuba', '#ff7ac8', 0.85, ['Megumin', 'Aqua', 'Kazuma Satou', 'Darkness', 'Wiz', 'Yunyun', 'Vanir', 'Chris', 'Iris']],
  ['steinsgate', 'Steins;Gate', '#8a8a3a', 0.8, ['Kurisu Makise', 'Rintaro Okabe', 'Mayuri Shiina', 'Itaru Hashida', 'Suzuha Amane', 'Faris Nyannyan', 'Luka Urushibara', 'Moeka Kiryu']],
  ['fma', 'Fullmetal Alchemist', '#c8302a', 0.9, ['Edward Elric', 'Alphonse Elric', 'Roy Mustang', 'Riza Hawkeye', 'Winry Rockbell', 'Scar', 'Envy', 'Greed', 'Maes Hughes', 'Olivier Armstrong', 'King Bradley']],
  ['eva', 'Evangelion', '#7a3ad8', 0.9, ['Rei Ayanami', 'Asuka Langley', 'Shinji Ikari', 'Kaworu Nagisa', 'Misato Katsuragi', 'Mari Makinami', 'Gendo Ikari', 'Ritsuko Akagi']],
  ['spyfamily', 'Spy x Family', '#e8508a', 0.88, ['Anya Forger', 'Yor Forger', 'Loid Forger', 'Bond Forger', 'Damian Desmond', 'Yuri Briar', 'Fiona Frost', 'Becky Blackbell']],
  ['sailormoon', 'Sailor Moon', '#ff8ad8', 0.85, ['Usagi Tsukino', 'Ami Mizuno', 'Rei Hino', 'Makoto Kino', 'Minako Aino', 'Chibiusa', 'Mamoru Chiba', 'Setsuna Meioh', 'Haruka Tenoh', 'Michiru Kaioh']],
  ['bebop', 'Cowboy Bebop', '#2a5ac8', 0.82, ['Spike Spiegel', 'Faye Valentine', 'Jet Black', 'Edward Wong', 'Ein', 'Vicious', 'Julia']],
  ['haikyu', 'Haikyu!!', '#ff8a2a', 0.82, ['Shoyo Hinata', 'Tobio Kageyama', 'Toru Oikawa', 'Kenma Kozume', 'Kotaro Bokuto', 'Yu Nishinoya', 'Tetsuro Kuroo', 'Kei Tsukishima']],
  ['mob', 'Mob Psycho 100', '#8a5ad8', 0.78, ['Shigeo Kageyama', 'Arataka Reigen', 'Dimple', 'Ritsu Kageyama', 'Teruki Hanazawa', 'Sho Suzuki']],
  ['opm', 'One Punch Man', '#ffd81a', 0.84, ['Saitama', 'Genos', 'Tatsumaki', 'Fubuki', 'Garou', 'King', 'Bang', 'Sonic']],
  ['codegeass', 'Code Geass', '#8a2ad8', 0.82, ['Lelouch Lamperouge', 'C.C.', 'Suzaku Kururugi', 'Kallen Kozuki', 'Nunnally', 'Cornelia', 'Schneizel']],
  ['fate', 'Fate/stay night', '#3a5aa8', 0.86, ['Saber', 'Rin Tohsaka', 'Archer', 'Gilgamesh', 'Shirou Emiya', 'Sakura Matou', 'Illyasviel', 'Rider']],
  ['gurren', 'Gurren Lagann', '#ff3a3a', 0.78, ['Kamina', 'Simon', 'Yoko Littner', 'Nia Teppelin', 'Viral', 'Kittan']],
  ['killlakill', 'Kill la Kill', '#d82a3a', 0.76, ['Ryuko Matoi', 'Satsuki Kiryuin', 'Mako Mankanshoku', 'Senketsu', 'Nui Harime', 'Ira Gamagoori']],
  ['edgerunners', 'Cyberpunk: Edgerunners', '#d8d83a', 0.8, ['Lucy', 'David Martinez', 'Rebecca', 'Maine', 'Kiwi', 'Faraday']],
  ['oshinoko', 'Oshi no Ko', '#ff5aa8', 0.86, ['Ai Hoshino', 'Ruby Hoshino', 'Aqua Hoshino', 'Kana Arima', 'Akane Kurokawa', 'MEM-cho']],
  ['bocchi', 'Bocchi the Rock!', '#ff8ab8', 0.82, ['Hitori Gotoh', 'Nijika Ijichi', 'Ryo Yamada', 'Ikuyo Kita', 'Seika Ijichi', 'Kikuri Hiroi']],
  ['dandadan', 'Dandadan', '#3ac8d8', 0.84, ['Momo Ayase', 'Okarun', 'Aira Shiratori', 'Turbo Granny', 'Jiji', 'Seiko Ayase']],
  ['sololeveling', 'Solo Leveling', '#3a3ad8', 0.86, ['Sung Jinwoo', 'Cha Hae-In', 'Igris', 'Beru', 'Go Gunhee', 'Yoo Jinho']],
  ['vinland', 'Vinland Saga', '#8a6a3a', 0.78, ['Thorfinn', 'Askeladd', 'Canute', 'Thorkell', 'Einar', 'Thors']],
  ['abyss', 'Made in Abyss', '#c89a3a', 0.76, ['Riko', 'Reg', 'Nanachi', 'Faputa', 'Ozen', 'Bondrewd', 'Prushka']],
  ['toradora', 'Toradora!', '#ff6a6a', 0.72, ['Taiga Aisaka', 'Ryuji Takasu', 'Ami Kawashima', 'Minori Kushieda', 'Yusaku Kitamura']],
  ['overlord', 'Overlord', '#5a3a7a', 0.78, ['Ainz Ooal Gown', 'Albedo', 'Shalltear', 'Demiurge', 'Cocytus', 'Aura Bella Fiora', 'Narberal Gamma']],
  ['mushoku', 'Mushoku Tensei', '#5aa8d8', 0.78, ['Rudeus Greyrat', 'Roxy Migurdia', 'Eris Boreas', 'Sylphiette', 'Ruijerd', 'Paul Greyrat']],
  ['slime', 'That Time I Got Reincarnated as a Slime', '#3ac8ff', 0.8, ['Rimuru Tempest', 'Milim Nava', 'Shion', 'Benimaru', 'Shuna', 'Veldora', 'Diablo']],
  ['blackclover', 'Black Clover', '#3a3a3a', 0.78, ['Asta', 'Yuno', 'Noelle Silva', 'Yami Sukehiro', 'Mimosa', 'Luck Voltia']],
  ['drstone', 'Dr. Stone', '#5ad85a', 0.76, ['Senku Ishigami', 'Chrome', 'Kohaku', 'Gen Asagiri', 'Tsukasa Shishio', 'Taiju Oki']],
  ['ccs', 'Cardcaptor Sakura', '#ff8ab0', 0.8, ['Sakura Kinomoto', 'Syaoran Li', 'Tomoyo Daidouji', 'Kero', 'Yue', 'Touya Kinomoto']],
  ['inuyasha', 'Inuyasha', '#d83a3a', 0.8, ['Inuyasha', 'Kagome Higurashi', 'Sesshomaru', 'Miroku', 'Sango', 'Shippo', 'Kikyo', 'Naraku']],
  ['yyh', 'Yu Yu Hakusho', '#3a8a3a', 0.78, ['Yusuke Urameshi', 'Hiei', 'Kurama', 'Kazuma Kuwabara', 'Genkai', 'Toguro', 'Botan']],
  ['kenshin', 'Rurouni Kenshin', '#a83a3a', 0.74, ['Kenshin Himura', 'Kaoru Kamiya', 'Sanosuke Sagara', 'Hajime Saito', 'Makoto Shishio', 'Megumi Takani']],
  ['trigun', 'Trigun', '#d82a2a', 0.74, ['Vash the Stampede', 'Nicholas D. Wolfwood', 'Meryl Stryfe', 'Milly Thompson', 'Knives']],
  ['hellsing', 'Hellsing', '#8a1a1a', 0.74, ['Alucard', 'Seras Victoria', 'Integra Hellsing', 'Alexander Anderson', 'Walter']],
  ['madoka', 'Madoka Magica', '#ff8ad8', 0.82, ['Madoka Kaname', 'Homura Akemi', 'Sayaka Miki', 'Kyoko Sakura', 'Mami Tomoe', 'Kyubey']],
  ['lycoris', 'Lycoris Recoil', '#d83a5a', 0.76, ['Chisato Nishikigi', 'Takina Inoue', 'Kurumi', 'Mizuki', 'Mika']],
  ['kaguya', 'Kaguya-sama: Love Is War', '#d85a8a', 0.78, ['Kaguya Shinomiya', 'Miyuki Shirogane', 'Chika Fujiwara', 'Yu Ishigami', 'Miko Iino', 'Ai Hayasaka']],
  ['violet', 'Violet Evergarden', '#3a6ab8', 0.8, ['Violet Evergarden', 'Gilbert Bougainvillea', 'Claudia Hodgins', 'Cattleya Baudelaire', 'Benedict Blue']],
];

// Visual overrides for well-known characters: [hair, style, eyes]
const LOOKS = {
  'Rem': ['#5a8cff', 'bob', '#3a5aff'], 'Ram': ['#ff8fb8', 'bob', '#ff4080'], 'Emilia': ['#e8e4ff', 'long', '#a050ff'], 'Subaru Natsuki': ['#222', 'short', '#333'], 'Beatrice': ['#ffe07a', 'twin', '#5ac'], 'Echidna': ['#f4f4f4', 'long', '#222'], 'Puck': ['#bbb', 'bald', '#222'], 'Roswaal': ['#3a3aa8', 'long', '#f3a'], 'Reinhard': ['#ff4a3a', 'short', '#38f'], 'Satella': ['#e8e4ff', 'long', '#a050ff'], 'Felix': ['#c8a07a', 'short', '#38f'],
  'Naruto Uzumaki': ['#ffd23a', 'spiky', '#3aa0ff'], 'Sasuke Uchiha': ['#202040', 'spiky', '#222'], 'Sakura Haruno': ['#ff9ec8', 'bob', '#3c8'], 'Kakashi Hatake': ['#ddd', 'spiky', '#222'], 'Hinata Hyuga': ['#2a2a5a', 'long', '#ddf'], 'Gaara': ['#c83a2a', 'short', '#5c8'],
  'Goku': ['#111', 'spiky', '#222'], 'Vegeta': ['#111', 'spiky', '#222'], 'Bulma': ['#3ac8c8', 'bob', '#38f'], 'Future Trunks': ['#b8a8ff', 'short', '#38f'], 'Frieza': ['#eee', 'bald', '#f22'], 'Piccolo': ['#3a8a3a', 'bald', '#222'],
  'Monkey D. Luffy': ['#111', 'short', '#222'], 'Roronoa Zoro': ['#4ac84a', 'short', '#222'], 'Nami': ['#ff8a2a', 'long', '#a64'], 'Sanji': ['#ffd23a', 'short', '#38f'], 'Nico Robin': ['#111', 'long', '#38f'], 'Shanks': ['#c8202a', 'short', '#222'],
  'Tanjiro Kamado': ['#7a2020', 'short', '#c33'], 'Nezuko Kamado': ['#222', 'long', '#ff6ab0'], 'Zenitsu Agatsuma': ['#ffd23a', 'short', '#a64'], 'Kyojuro Rengoku': ['#ffb21a', 'spiky', '#f62'], 'Shinobu Kocho': ['#2a1a4a', 'bob', '#a6f'], 'Mitsuri Kanroji': ['#ff8ac8', 'twin', '#3c8'],
  'Satoru Gojo': ['#f0f0ff', 'spiky', '#5af'], 'Yuji Itadori': ['#ff9ab0', 'spiky', '#a64'], 'Megumi Fushiguro': ['#1a1a3a', 'spiky', '#38f'], 'Nobara Kugisaki': ['#c86a3a', 'bob', '#a64'], 'Ryomen Sukuna': ['#ff9ab0', 'spiky', '#f22'],
  'Frieren': ['#eef', 'twin', '#4c8'], 'Fern': ['#7a4ab0', 'long', '#a6f'], 'Stark': ['#a83a2a', 'short', '#38f'], 'Himmel': ['#a8d8ff', 'short', '#38f'],
  'Megumin': ['#3a2a2a', 'short', '#f22'], 'Aqua': ['#5ac8ff', 'long', '#38f'], 'Darkness': ['#ffd87a', 'pony', '#38f'], 'Kazuma Satou': ['#6a4a2a', 'short', '#4a3'],
  'Asuka Langley': ['#ff7a3a', 'twin', '#38f'], 'Rei Ayanami': ['#bcd8ff', 'bob', '#f33'], 'Shinji Ikari': ['#3a2a1a', 'short', '#38f'], 'Kaworu Nagisa': ['#eee', 'short', '#f22'], 'Misato Katsuragi': ['#4a2a6a', 'long', '#a64'],
  'Power': ['#ff9ec8', 'long', '#fc3'], 'Makima': ['#d8806a', 'pony', '#fc3'], 'Denji': ['#ffd23a', 'spiky', '#a64'], 'Reze': ['#5a3a5a', 'bob', '#3c8'],
  'Levi Ackerman': ['#111', 'short', '#557'], 'Mikasa Ackerman': ['#111', 'bob', '#557'], 'Eren Yeager': ['#4a2a1a', 'short', '#3c8'], 'Armin Arlert': ['#ffe07a', 'bob', '#38f'],
  'Kirito': ['#111', 'short', '#222'], 'Asuna': ['#e89a50', 'long', '#a64'], 'Sinon': ['#5ac8c8', 'bob', '#38f'], 'Alice': ['#ffe07a', 'long', '#38f'],
  'Killua Zoldyck': ['#eef', 'spiky', '#38f'], 'Gon Freecss': ['#1a3a1a', 'spiky', '#a64'], 'Hisoka': ['#ff5a2a', 'spiky', '#fc3'], 'Kurapika': ['#ffd87a', 'bob', '#f22'],
  'Edward Elric': ['#ffd55a', 'pony', '#fc3'], 'Roy Mustang': ['#111', 'short', '#222'], 'Winry Rockbell': ['#ffe07a', 'pony', '#38f'],
  'Light Yagami': ['#a8643a', 'short', '#a64'], 'L': ['#111', 'spiky', '#222'], 'Misa Amane': ['#ffe07a', 'twin', '#a64'],
  'Ken Kaneki': ['#eee', 'short', '#f22'], 'Touka Kirishima': ['#3a3a6a', 'bob', '#f22'],
  'Anya Forger': ['#ffa8c8', 'bob', '#3c8'], 'Yor Forger': ['#111', 'long', '#f22'], 'Loid Forger': ['#ffe07a', 'short', '#38f'],
  'Usagi Tsukino': ['#ffe55a', 'twin', '#38f'], 'Rei Hino': ['#111', 'long', '#a3f'], 'Ami Mizuno': ['#3a6ad8', 'bob', '#38f'],
  'Ichigo Kurosaki': ['#ff8a2a', 'spiky', '#a64'], 'Rukia Kuchiki': ['#111', 'bob', '#a6f'], 'Orihime Inoue': ['#ff8a3a', 'long', '#a64'], 'Toshiro Hitsugaya': ['#eef', 'spiky', '#3c8'],
  'Izuku Midoriya': ['#1a6a3a', 'spiky', '#3c8'], 'Katsuki Bakugo': ['#ffe8a8', 'spiky', '#f22'], 'Shoto Todoroki': ['#eee', 'short', '#38f'], 'Ochaco Uraraka': ['#7a4a2a', 'bob', '#a64'],
  'Kurisu Makise': ['#c8643a', 'long', '#38f'], 'Saber': ['#ffe07a', 'pony', '#3c8'], 'Rin Tohsaka': ['#2a1a1a', 'twin', '#38f'], 'Hitori Gotoh': ['#ff9ec8', 'long', '#38f'],
  'Ai Hoshino': ['#a84ab8', 'long', '#f3a'], 'Ruby Hoshino': ['#ffe07a', 'long', '#f3a'], 'Momo Ayase': ['#7a4a2a', 'pony', '#a64'], 'Rimuru Tempest': ['#5ac8ff', 'long', '#fc3'],
  'Sung Jinwoo': ['#111', 'short', '#a6f'], 'Madoka Kaname': ['#ff8ac8', 'twin', '#f3a'], 'Homura Akemi': ['#111', 'long', '#a6f'], 'Violet Evergarden': ['#ffe07a', 'pony', '#38f'],
  'Lelouch Lamperouge': ['#111', 'short', '#a3f'], 'C.C.': ['#5ad85a', 'long', '#fc3'], 'Spike Spiegel': ['#1a3a3a', 'spiky', '#a64'], 'Faye Valentine': ['#5a2a8a', 'bob', '#3c8'],
  'Saitama': ['#e8c8a8', 'bald', '#222'], 'Genos': ['#ffe07a', 'short', '#fc3'], 'Tatsumaki': ['#3ad85a', 'bob', '#3c8'], 'Kaguya Shinomiya': ['#111', 'long', '#f22'], 'Chika Fujiwara': ['#ff9ec8', 'long', '#38f'],
  'Sakura Kinomoto': ['#a8643a', 'bob', '#3c8'], 'Inuyasha': ['#eee', 'long', '#fc3'], 'Sesshomaru': ['#eee', 'long', '#fc3'], 'Kagome Higurashi': ['#111', 'long', '#a64'],
  'Chisato Nishikigi': ['#ffe8a8', 'bob', '#f22'], 'Takina Inoue': ['#111', 'long', '#a6f'], 'Lucy': ['#eef', 'bob', '#a6f'], 'Rebecca': ['#3ad8c8', 'twin', '#f3a'], 'Ryuko Matoi': ['#111', 'bob', '#38f'],
  'Albedo': ['#111', 'long', '#fc3'], 'Roxy Migurdia': ['#3a6ad8', 'twin', '#38f'], 'Eris Boreas': ['#d83a2a', 'long', '#38f'], 'Milim Nava': ['#ff9ec8', 'twin', '#38f'], 'Nanachi': ['#f0e8d8', 'bob', '#fc3'], 'Riko': ['#ffd87a', 'twin', '#a64'],
};
const HAIR_PAL = ['#111', '#2a1a1a', '#4a2a1a', '#7a4a2a', '#a8643a', '#ffd23a', '#ffe8a8', '#eee', '#c8202a', '#ff8a2a', '#ff9ec8', '#a84ab8', '#5a8cff', '#3ac8c8', '#4ac84a', '#3a3aa8'];
const EYE_PAL = ['#222', '#38f', '#3c8', '#a64', '#f22', '#a6f', '#fc3', '#f3a'];
const STYLES = ['short', 'spiky', 'long', 'bob', 'twin', 'pony'];

// --- franchise name generator ---
const GEN = {
  A: ['Crimson', 'Starlight', 'Neon', 'Eternal', 'Phantom', 'Silver', 'Midnight', 'Celestial', 'Iron', 'Sakura', 'Thunder', 'Azure', 'Golden', 'Shadow', 'Lunar', 'Solar', 'Velvet', 'Crystal', 'Hollow', 'Scarlet', 'Emerald', 'Frozen', 'Burning', 'Silent', 'Wandering', 'Forgotten', 'Infinite', 'Wild', 'Gentle', 'Savage', 'Cosmic', 'Electric', 'Paper', 'Clockwork', 'Ghost', 'Dragon', 'Spirit', 'Mecha', 'Magical', 'Samurai', 'Twilight', 'Cyber', 'Blossom', 'Steel', 'Arcane'],
  B: ['Ronin', 'Academy', 'Blade', 'Shrine', 'Requiem', 'Odyssey', 'Frontier', 'Chronicle', 'Kingdom', 'Rhapsody', 'Overdrive', 'Covenant', 'Paradox', 'Garden', 'Horizon', 'Saga', 'Protocol', 'Lullaby', 'Carnival', 'Legion', 'Express', 'Witches', 'Knights', 'Idols', 'Detectives', 'Pilots', 'Hunters', 'Alchemist', 'Familiar', 'Dynasty', 'Arc', 'Rebellion'],
  C: ['Moon', 'Sea', 'Sky', 'Flame', 'Storm', 'Star', 'Abyss', 'Dawn', 'Dusk', 'Rain', 'Petal', 'Gate', 'Tower', 'Lotus'],
  X: ['Classmate', 'Roommate', 'Little Sister', 'Butler', 'Familiar', 'Sword', 'Cafe', 'Neighbor', 'Homeroom Teacher', 'Rival', 'Fiancee', 'Landlord'],
  Y: ['a Demon Lord', 'Secretly a Dragon', 'Way Too Powerful', 'an Android', 'from Another World', 'a Retired Hero', 'Cursed', 'a Vampire', 'a Fox Spirit', 'a Space Pirate'],
  Z: ['Slime', 'Vending Machine', 'Spider', 'Sword', 'Bakery Owner', 'Lighthouse Keeper', 'Villainess', 'Librarian', 'Dungeon', 'Cat', 'Golem', 'Shopkeeper', 'Tea Kettle'],
  S: ['', '', '', ' II', ' Zero', ': Origins', ' Z', ' R', ' Next', ': Reborn', ' Kai'],
  given: ['Akira', 'Hikari', 'Ren', 'Yuki', 'Sora', 'Haru', 'Kaito', 'Mio', 'Rin', 'Aoi', 'Kenta', 'Mei', 'Riku', 'Hana', 'Daichi', 'Nao', 'Kaede', 'Shin', 'Yume', 'Takeru', 'Asahi', 'Noa', 'Hotaru', 'Ryo', 'Miku', 'Tsubasa', 'Kira', 'Rui', 'Sena', 'Hayate', 'Koharu', 'Izumi', 'Jin', 'Natsu', 'Ayame', 'Kou', 'Suzu', 'Tomo', 'Raiden', 'Akane', 'Hibiki', 'Chiyo', 'Makoto', 'Shiro', 'Kuro', 'Leon', 'Luna', 'Iris', 'Zero', 'Nova', 'Ash', 'Lilith', 'Vega', 'Kei', 'Mana', 'Ichika', 'Tsukasa', 'Shion', 'Ran', 'Kotone'],
  family: ['Amagi', 'Kurosawa', 'Hoshino', 'Tachibana', 'Shirogane', 'Kagura', 'Mizushima', 'Aizawa', 'Kirishima', 'Fujimoto', 'Yamabuki', 'Takamori', 'Sakuraba', 'Kanzaki', 'Hayami', 'Tsukimi', 'Asakura', 'Kisaragi', 'Minase', 'Otonashi', 'Himura', 'Shinonome', 'Akatsuki', 'Kujou', 'Ichinose', 'Morino', 'Hanazono', 'Yukimura', 'Kamiya', 'Sumeragi'],
  epithet: ['Morning Star', 'Crimson Oath', 'Silent Vow', 'Moonlit Duel', 'Festival Night', 'Last Stand', 'Summer Break', 'Awakening', 'Twilight Pact', 'First Encounter', 'Rainy Day', 'Final Form', 'Battle Ready', 'Starry Wish', 'Hidden Blade', 'School Days', 'Winter Promise', 'Rebirth', 'Shattered Mirror', 'Royal Guard', 'Midnight Train', 'Cherry Blossom', 'Spirit Bond', 'Ember Heart', 'Unbroken', 'Daydream', 'Thunderclap', 'Golden Hour', 'Masquerade', 'Homecoming', 'Requiem', 'Overdrive', 'Lucky Charm', 'Sea Breeze', 'Lantern Walk', 'Stargazer', 'Iron Will', 'Wild Card', 'Tea Time', 'Beach Day', 'Training Arc', 'Tournament', 'Showdown', 'Old Memories', 'New Dawn', 'Fated Meeting', 'Crossroads', 'Holy Light', 'Abyss Gaze', 'Lightning Step', 'Shadow Dance', 'Blue Flame', 'White Lotus', 'Black Rose', 'Silver Wind', 'Red Moon', 'Eternal Spring', 'Fallen Star', 'Rising Sun', 'Ninth Gate', 'Snow Globe', 'Paper Crane'],
  flavor: ['A moment fans still talk about.', 'Printed with a deep-ink retro process.', 'Its border shimmers under shop lights.', 'Collectors say this art captures the true spirit of the scene.', 'An iconic pose from a fan-favorite episode.', 'Artwork drawn for the anniversary print run.', 'Few copies survived the original print.', 'Rumored to bring luck to whoever holds it.', 'The calm before the storm.', 'A rare glimpse of a quiet moment.', 'Sought after by tournament players.', 'Features alternate colors from the concept sketches.'],
  artists: ['Pixel Moku', 'R. Tsukishiro', 'Hoshi-kun', 'M. Kurogane', 'Studio Penguin', 'A. Mizuho', 'Nanaka', 'T. Haruno', 'Yorunoko', 'S. Kaede', 'Polygon Fox', 'K. Ibara'],
  figTypes: [['Chibi Figure', 0, 7, 'PVC'], ['Prize Figure', 0, 18, 'PVC'], ['Acrylic Stand', 0, 15, 'Acrylic'], ['Action Figure', 1, 15, 'ABS/PVC'], ['1/8 Scale Figure', 2, 21, 'PVC'], ['1/7 Scale Figure', 3, 24, 'PVC/ABS'], ['Resin Garage Kit', 4, 28, 'Resin'], ['1/4 Scale Statue', 5, 42, 'PVC'], ['Diorama Statue', 6, 35, 'Polystone']],
  figVer: ['Standard', 'Summer Ver.', 'Battle Ver.', 'Winter Ver.', 'Kimono Ver.', 'Idol Ver.', 'School Uniform Ver.', 'Maid Ver.', 'Pajama Ver.', 'Armor Ver.', 'Anniversary Ver.', 'Casual Ver.'],
  makers: ['Moonbeam Works', 'Hoshizora Hobby', 'Kitsune Craft', 'Sakuraya Toys', 'Pixel Forge', 'Neko Atelier', 'Blue Comet', 'Tanuki Models'],
  series: ['Series 1: Origins', 'Series 2: Rising', 'Series 3: Clash', 'Series 4: Finale'],
};

const DB = (() => {
  const rng = mulberry32(1337);
  const pk = a => a[Math.floor(rng() * a.length)];
  const FR = [];
  for (const [key, name, col, pop, chars] of FEATURED_RAW) FR.push({ i: FR.length, key, name, col, pop, chars, feat: true });
  const FRkey = {}; FR.forEach(f => FRkey[f.key] = f);

  // --- cards ---  Every card belongs to a real character with a real picture.
  const CARDS = []; const byFR = FR.map(() => Array.from({ length: 10 }, () => [])); const byR = Array.from({ length: 10 }, () => []);
  const FEAT_PAT = [9, 8, 7, 6, 5, 5, 4, 4, 4, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, ...Array(9).fill(1), ...Array(13).fill(0)];
  const EXTRA = [28, 34, 32, 26, 16, 10, 6, 3, 1, 0]; // extra cards per rarity (0..9) for a show with 8 characters
  const extraRar = f => { const out = []; EXTRA.forEach((n, r) => { for (let i = 0; i < Math.round(n * f.chars.length / 8); i++) out.push(r); }); return out; };
  const mkCard = (f, ch, r, k, total, ep) => {
    const hv = hashStr(f.key + ':' + k); const el = ELEMENTS[(hv >>> 6) % ELEMENTS.length];
    const fm = 0.7 + f.pop * 0.8; const cm = f.chars.indexOf(ch) < 3 ? 1.35 : 1; const jit = 0.85 + ((hv >>> 12) % 100) / 333;
    const series = r === 9 ? 'Grail Collection' : r === 8 ? 'Limited Print Run' : GEN.series[(k * 7 + (hv >>> 3)) % 4];
    const atk = 200 + ((hv >>> 4) % 9 + r * 2) * 100, def = 100 + ((hv >>> 9) % 9 + r * 2) * 100;
    const c = {
      i: CARDS.length, uid: 'C' + U.pad(CARDS.length + 1, 5), name: `${ch} · ${ep}`, char: ch, ep, fr: f.i, r, series,
      num: `${U.pad(total - k, 3)}/${U.pad(total, 3)}`, el, kind: ['Character', 'Character', 'Character', 'Scene', 'Duo', 'Alt-Art'][(hv >>> 15) % 6],
      atk, def, artist: GEN.artists[(hv >>> 18) % GEN.artists.length], base: U.r2(Math.max(0.05, RAR[r].base * fm * cm * jit)),
      desc: `"${ep}" — ${ch} from ${f.name}. ${GEN.flavor[(hv >>> 20) % GEN.flavor.length]}`,
      print: r === 9 ? 1 : r === 8 ? 250 + (hv % 4) * 250 : 0,
    };
    CARDS.push(c); byFR[f.i][r].push(c.i); byR[r].push(c.i); return c;
  };
  const usedNames = new Set();
  for (const f of FR) { const total = FEAT_PAT.length + extraRar(f).length; FEAT_PAT.forEach((r, k) => { const ch = f.chars[k % f.chars.length]; const hv = hashStr(f.key + ':' + k); let e = hv % GEN.epithet.length, g = 0; while (usedNames.has(f.key + '|' + ch + '|' + GEN.epithet[e]) && g++ < 70) e = (e + 1) % GEN.epithet.length; const ep = GEN.epithet[e]; usedNames.add(f.key + '|' + ch + '|' + ep); mkCard(f, ch, r, k, total, ep); }); }
  for (const f of FR) { // extra cards appended after the originals so older saves keep working
    const rars = extraRar(f); const total = FEAT_PAT.length + rars.length; const r0 = mulberry32(hashStr('x' + f.key)); for (let i = rars.length - 1; i > 0; i--) { const j = Math.floor(r0() * (i + 1)); [rars[i], rars[j]] = [rars[j], rars[i]]; }
    const n = f.chars.length, vc = {};
    rars.forEach((r, j) => {
      const ch = f.chars[r >= 7 ? j % Math.min(3, n) : r >= 5 ? j % Math.min(5, n) : j % n]; vc[ch] = (vc[ch] || 0) + 1; let e = (hashStr(ch) + vc[ch] * 7) % GEN.epithet.length, guard = 0;
      while (usedNames.has(f.key + '|' + ch + '|' + GEN.epithet[e]) && guard++ < 70) e = (e + 1) % GEN.epithet.length; const ep = GEN.epithet[e]; usedNames.add(f.key + '|' + ch + '|' + ep);
      mkCard(f, ch, r, FEAT_PAT.length + j, total, ep);
    });
  }
  // --- figurines ---
  const FIGS = []; const figByFR = FR.map(() => []); const figByR = Array.from({ length: 10 }, () => []);
  const mkFig = (f, k) => {
    const ch = f.chars[k % f.chars.length]; const hv = hashStr('fig:' + f.key + ':' + k); const ti = [0, 1, 4, 5, 7, 8][(k + hv) % 6];
    const [type, rb, ht, mat] = GEN.figTypes[ti]; let r = U.clamp(rb + ((hv >>> 5) % 3) + (k === 0 ? 1 : 0), 0, 9);
    if (k === 0 && (hv >>> 9) % 3 === 0) r = Math.max(r, 8);
    const ver = GEN.figVer[(hv >>> 8) % GEN.figVer.length]; const fm = 0.7 + f.pop * 0.8;
    const fg = {
      i: FIGS.length, uid: 'F' + U.pad(FIGS.length + 1, 4), name: `${ch} ${type}${ver === 'Standard' ? '' : ' — ' + ver}`, char: ch, fr: f.i, r, type, ver,
      series: `${f.name} ${['Pop-Up Line', 'Prize Line', 'Premium Scale Series', 'Masterwork Series', 'Collector Archive'][Math.min(4, Math.floor(r / 2))]}`,
      maker: GEN.makers[(hv >>> 13) % GEN.makers.length], height: ht + ((hv >>> 3) % 6), mat,
      base: U.r2(RAR[r].fig * fm * (0.85 + ((hv >>> 16) % 100) / 333)),
      desc: `${ch} in a ${ver.toLowerCase()} pose by ${GEN.makers[(hv >>> 13) % GEN.makers.length]}. ${GEN.flavor[(hv >>> 19) % GEN.flavor.length]}`,
    };
    FIGS.push(fg); figByFR[f.i].push(fg.i); figByR[r].push(fg.i);
  };
  for (const f of FR) for (let k = 0; k < 6; k++) mkFig(f, k);
  for (const f of FR) for (let k = 6; k < f.chars.length * 3; k++) mkFig(f, k);
  return { FR, FRkey, CARDS, byFR, byR, FIGS, figByFR, figByR, nFeat: FEATURED_RAW.length };
})();

// franchises that can be picked right now (mods add to this list; franchises of a switched-off mod leave it)
DB.FRA = DB.FR.filter(f => f.feat);
DB.rndFr = (r = Math.random) => DB.FRA[Math.floor(r() * DB.FRA.length)].i;
DB.favFr = () => { const mods = DB.FRA.filter(f => f.mod), base = DB.FRA.filter(f => !f.mod); if (!base.length) return DB.rndFr(); if (mods.length && Math.random() < Math.min(0.4, 1.5 * mods.length / DB.FRA.length)) return mods[Math.floor(Math.random() * mods.length)].i; return Math.random() < 0.15 ? base[0].i : base[Math.floor(Math.pow(Math.random(), 1.4) * base.length)].i; };

function charLook(name) {
  if (LOOKS[name]) return LOOKS[name];
  const h = hashStr(name);
  return [HAIR_PAL[h % HAIR_PAL.length], STYLES[(h >>> 5) % STYLES.length], EYE_PAL[(h >>> 9) % EYE_PAL.length]];
}

// ---------- Packs ----------
const SLOT = {
  COM: [78, 20, 2, 0, 0, 0, 0, 0, 0, 0],
  UNC: [0, 75, 20, 4, 1, 0, 0, 0, 0, 0],
  RARE: [0, 0, 62, 22, 9, 4, 2, 0.7, 0.25, 0.05],
  HIGH: [0, 0, 0, 60, 24, 10, 4, 1.4, 0.5, 0.1],
  ELITE: [0, 0, 0, 0, 50, 28, 14, 5, 2.5, 0.5],
};
const PACKS = {};
(function buildPacks() {
  PACKS.mix = { sku: 'mix', name: 'Anime Mix Booster', cost: 2.0, msrp: 3.99, slots: ['COM', 'COM', 'COM', 'UNC', 'RARE'], foil: 0.12, holo: 0.03, sp: 0.02, lvl: 1, pool: -1, col: '#e0408a', col2: '#ffd23a' };
  DB.FR.filter(f => f.feat).forEach((f, idx) => {
    const lvl = idx < 8 ? 1 : idx < 14 ? 2 : idx < 20 ? 3 : idx < 28 ? 4 : idx < 36 ? 5 : idx < 44 ? 6 : 7;
    PACKS['f:' + f.key] = { sku: 'f:' + f.key, name: `${f.name} Booster`, cost: 2.6, msrp: 4.99, slots: ['COM', 'COM', 'UNC', 'UNC', 'RARE'], foil: 0.14, holo: 0.04, sp: 0.03, lvl, pool: f.i, col: f.col, col2: '#ffffff' };
  });
  PACKS.premium = { sku: 'premium', name: 'Premium Collector Pack', cost: 16, msrp: 24.99, slots: ['UNC', 'UNC', 'UNC', 'RARE', 'RARE', 'HIGH', 'HIGH'], foil: 0.25, holo: 0.1, sp: 0.06, lvl: 3, pool: -1, col: '#2a2a4a', col2: '#ffd23a' };
  PACKS.rzdx = { sku: 'rzdx', name: 'Re:Zero Deluxe Pack', cost: 18, msrp: 27.99, slots: ['UNC', 'UNC', 'RARE', 'RARE', 'HIGH', 'HIGH'], foil: 0.25, holo: 0.1, sp: 0.08, lvl: 3, pool: DB.FRkey.rezero.i, col: '#3a4ab8', col2: '#e8e4ff' };
  PACKS.legends = { sku: 'legends', name: 'Legends Vault Pack', cost: 55, msrp: 79.99, slots: ['RARE', 'RARE', 'HIGH', 'HIGH', 'ELITE'], foil: 0.35, holo: 0.18, sp: 0.1, lvl: 5, pool: -1, col: '#1a1a1a', col2: '#ff8c1a', rare: true };
  PACKS.mythic = { sku: 'mythic', name: 'Mythic Relic Pack', cost: 220, msrp: 299.99, slots: ['HIGH', 'ELITE', 'ELITE'], foil: 0.5, holo: 0.3, sp: 0.15, lvl: 7, pool: -1, col: '#3a0a1a', col2: '#ff3344', rare: true };
})();
