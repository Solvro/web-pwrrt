/**
 * Globe points for partners on /partners: partner name (as in the admin panel) → town and "lat, lng".
 * Production had no locations when the globe was added, so `backfillPartnerLocations` fills them in on
 * start – only for partners whose location is still empty, so edits made in the panel are kept.
 * Foreign brands point to the brand's headquarters, not the Polish branch or distributor – except where
 * the team works with the Polish branch itself (3M Poland).
 */
export const PARTNER_LOCATIONS: Record<
  string,
  { city: string; coordinates: string }
> = {
  "0_Crave 3D": { city: "Toruń", coordinates: "53.01380, 18.59840" },
  "0_MiBM": { city: "Przygodzice", coordinates: "51.59660, 17.80740" },
  "1 MAN": { city: "Monachium (Niemcy)", coordinates: "48.13510, 11.58200" },
  "2 Kaufland": {
    city: "Neckarsulm (Niemcy)",
    coordinates: "49.19160, 9.22470",
  },
  "2_Konrad Composite Technology": {
    city: "Nysa",
    coordinates: "50.49070, 17.25130",
  },
  "3D Connection": {
    city: "Monachium (Niemcy)",
    coordinates: "48.13510, 11.58200",
  },
  "3Design Lab": { city: "Wrocław", coordinates: "51.10790, 17.03850" },
  // the Polish branch the team works with is in Wrocław (team testers, 5.12.2026)
  "3M Poland": { city: "Wrocław", coordinates: "51.10790, 17.03850" },
  Aboutenergy: {
    city: "Londyn (Wielka Brytania)",
    coordinates: "51.50740, -0.12780",
  },
  Airtech: {
    city: "Huntington Beach (USA)",
    coordinates: "33.66030, -117.99920",
  },
  Albeco: { city: "Plewiska", coordinates: "52.36400, 16.81000" },
  albeco_Fluro: {
    city: "Rosenfeld (Niemcy)",
    coordinates: "48.28710, 8.72380",
  },
  "AMS Świdnica": { city: "Świdnica", coordinates: "50.84300, 16.48800" },
  "Analog Devices": {
    city: "Wilmington (USA)",
    coordinates: "42.54650, -71.17370",
  },
  Anodal: { city: "Warszawa", coordinates: "52.22970, 21.01220" },
  "Apex one": { city: "Wrocław", coordinates: "51.10790, 17.03850" },
  ARMES: { city: "Nisko", coordinates: "50.52000, 22.14000" },
  BETIS: { city: "Radom", coordinates: "51.40270, 21.14710" },
  Bollhoff: { city: "Bielefeld (Niemcy)", coordinates: "52.03020, 8.53250" },
  "Brose Sitech": { city: "Polkowice", coordinates: "51.50360, 16.07260" },
  "Carbon Center": { city: "Posada", coordinates: "51.68000, 19.64000" },
  "Centrum Przyczep": { city: "Wrocław", coordinates: "51.10790, 17.03850" },
  "Chem-Trend Polska": {
    city: "Howell (USA)",
    coordinates: "42.60730, -83.92940",
  },
  "Computer Controls": {
    city: "Bielsko-Biała",
    coordinates: "49.82240, 19.04440",
  },
  "Czekała S.C.": { city: "Leszno", coordinates: "51.84000, 16.57400" },
  "Dolny Śląsk": { city: "Wrocław", coordinates: "51.10790, 17.03850" },
  Dremat: { city: "Jelcz-Laskowice", coordinates: "51.04000, 17.35000" },
  "Easy Composites": {
    city: "Stoke-on-Trent (Wielka Brytania)",
    coordinates: "53.00270, -2.17940",
  },
  "Elesa+Ganter": { city: "Monza (Włochy)", coordinates: "45.58450, 9.27440" },
  Ellagro: { city: "Byków", coordinates: "51.18300, 17.12700" },
  EMTech: { city: "Polkowice", coordinates: "51.50360, 16.07260" },
  Endego: { city: "Kraków", coordinates: "50.06470, 19.94500" },
  "Eurocircuits N.V.": {
    city: "Mechelen (Belgia)",
    coordinates: "51.02590, 4.47760",
  },
  Euromill: { city: "Wrocław", coordinates: "51.10790, 17.03850" },
  Flexlean: { city: "Wrocław", coordinates: "51.10790, 17.03850" },
  Frezamet: { city: "Orzesze", coordinates: "50.15300, 18.77660" },
  "Good Stuff": { city: "Palędzie", coordinates: "52.42000, 16.78000" },
  Hexcel: { city: "Stamford (USA)", coordinates: "41.05340, -73.53870" },
  "HL Mando": {
    city: "Pyeongtaek (Korea Południowa)",
    coordinates: "36.99210, 127.11290",
  },
  Igus: { city: "Kolonia (Niemcy)", coordinates: "50.93750, 6.96030" },
  Indasa: { city: "Aveiro (Portugalia)", coordinates: "40.64050, -8.65380" },
  Infineon: { city: "Neubiberg (Niemcy)", coordinates: "48.07700, 11.65800" },
  "Instytut Techniki Górniczej KOMAG": {
    city: "Gliwice",
    coordinates: "50.29450, 18.67140",
  },
  "Inter Metal": { city: "Radom", coordinates: "51.40270, 21.14710" },
  "iTool management": { city: "Smardzów", coordinates: "51.05000, 17.15000" },
  "JBC Soldering": {
    city: "Sant Esteve Sesrovires (Hiszpania)",
    coordinates: "41.49390, 1.87230",
  },
  "Jusky S.C.": { city: "Wrocław", coordinates: "51.10790, 17.03850" },
  "KGHM zanam": { city: "Polkowice", coordinates: "51.50360, 16.07260" },
  KIMLA: { city: "Częstochowa", coordinates: "50.81180, 19.12030" },
  "KISSsoft AG": {
    city: "Bubikon (Szwajcaria)",
    coordinates: "47.26700, 8.81700",
  },
  "Kluber Lubrication Polska": {
    city: "Monachium (Niemcy)",
    coordinates: "48.13510, 11.58200",
  },
  Konmet: { city: "Wrocław", coordinates: "51.10790, 17.03850" },
  "Lange Łukaszuk": { city: "Byków", coordinates: "51.18300, 17.12700" },
  "Lapp Kabel": {
    city: "Stuttgart (Niemcy)",
    coordinates: "48.77580, 9.18290",
  },
  Litelfuse: { city: "Chicago (USA)", coordinates: "41.87810, -87.62980" },
  MAHLE: { city: "Stuttgart (Niemcy)", coordinates: "48.77580, 9.18290" },
  manus: { city: "Wrocław", coordinates: "51.10790, 17.03850" },
  Melasta: { city: "Shenzhen (Chiny)", coordinates: "22.54310, 114.05790" },
  Metalpol: { city: "Węgierska Górka", coordinates: "49.61000, 19.12000" },
  Mitutoyo: { city: "Kawasaki (Japonia)", coordinates: "35.53080, 139.70290" },
  "Modele i Prototypy Bartosz Polak": {
    city: "Tczów",
    coordinates: "51.33000, 21.43000",
  },
  "Narzędzia Skrawające Tools": {
    city: "Siechnice",
    coordinates: "51.03300, 17.15000",
  },
  NewTechnology: { city: "Bydgoszcz", coordinates: "53.12350, 18.00840" },
  Norelem: { city: "Markgröningen (Niemcy)", coordinates: "48.90490, 9.08080" },
  "NTN Polska": { city: "Osaka (Japonia)", coordinates: "34.69370, 135.50230" },
  "Opon Express/JKM": { city: "Wrocław", coordinates: "51.10790, 17.03850" },
  Pagero: { city: "Wrocław", coordinates: "51.10790, 17.03850" },
  "Politechnika Wrocławska": {
    city: "Wrocław",
    coordinates: "51.10790, 17.03850",
  },
  PPG: { city: "Pittsburgh (USA)", coordinates: "40.44060, -79.99590" },
  ProMac: { city: "Łódź", coordinates: "51.75920, 19.45600" },
  "Przedsiębiorstwo Filipowicz Paweł": {
    city: "Chojnów",
    coordinates: "51.27300, 15.93500",
  },
  Quay: { city: "Poznań", coordinates: "52.40640, 16.92520" },
  "Radiotechnika Marketing": {
    city: "Pietrzykowice",
    coordinates: "51.09800, 16.90500",
  },
  RS: { city: "Londyn (Wielka Brytania)", coordinates: "51.50740, -0.12780" },
  Schaeffler: {
    city: "Herzogenaurach (Niemcy)",
    coordinates: "49.56760, 10.88430",
  },
  Siemens: { city: "Monachium (Niemcy)", coordinates: "48.13510, 11.58200" },
  Solvec: { city: "Oleśnica", coordinates: "51.20940, 17.38000" },
  "Speedfloor Sp. z.o.o.": {
    city: "Smardzów",
    coordinates: "51.05000, 17.15000",
  },
  "Speedgoat GmbH": {
    city: "Liebefeld (Szwajcaria)",
    coordinates: "46.93030, 7.41820",
  },
  SSAB: { city: "Sztokholm (Szwecja)", coordinates: "59.32930, 18.06860" },
  Stelweld: { city: "Jelcz-Laskowice", coordinates: "51.04000, 17.35000" },
  "Tadex S.C.": { city: "Częstochowa", coordinates: "50.81180, 19.12030" },
  Tenneco: { city: "Northville (USA)", coordinates: "42.43110, -83.48330" },
  "Texas Instruments GmbH": {
    city: "Dallas (USA)",
    coordinates: "32.77670, -96.79700",
  },
  "Top1 Karting": { city: "Wrocław", coordinates: "51.10790, 17.03850" },
  Vector: { city: "Stuttgart (Niemcy)", coordinates: "48.77580, 9.18290" },
  Wamtechnik: { city: "Piaseczno", coordinates: "52.08100, 21.02400" },
  "WAŚ - Producent lamp samochodowych": {
    city: "Oława",
    coordinates: "50.92300, 17.31100",
  },
  Wimarol: { city: "Wrocław", coordinates: "51.10790, 17.03850" },
  Wolfratech: { city: "Olkusz", coordinates: "50.28100, 19.56500" },
  Wolften: { city: "Wrocław", coordinates: "51.10790, 17.03850" },
  wydzial_mechaniczny: { city: "Wrocław", coordinates: "51.10790, 17.03850" },
  XSENS: { city: "Enschede (Holandia)", coordinates: "52.22150, 6.89370" },
  z_Ministerstwo: { city: "Warszawa", coordinates: "52.22970, 21.01220" },
  "ZKZ Gears": { city: "Oleśnica", coordinates: "51.20940, 17.38000" },
};

/**
 * Automatic locations that turned out wrong. On start, a partner whose location is still exactly `from`
 * (so nobody changed it in the panel) gets the one from `PARTNER_LOCATIONS`.
 */
export const PARTNER_LOCATION_CORRECTIONS: Record<
  string,
  { from: { city: string; coordinates: string } }
> = {
  "3M Poland": {
    from: { city: "Saint Paul (USA)", coordinates: "44.95370, -93.09000" },
  },
};
