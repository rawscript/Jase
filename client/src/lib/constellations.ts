export interface ConstellationStar {
  id: string;
  /** J2000 Right Ascension in decimal hours (0..24) */
  ra: number;
  /** J2000 Declination in decimal degrees (-90..+90) */
  dec: number;
  /** Apparent visual magnitude */
  mag: number;
  /** Spectral tint hex */
  color?: string;
}

export interface Constellation {
  name: string;
  stars: ConstellationStar[];
  /** Pairs of star IDs forming the traditional constellation lines */
  lines: [string, string][];
}

export const CONSTELLATIONS: Constellation[] = [
  {
    name: "Orion",
    stars: [
      { id: "betelgeuse", ra: 5.9195, dec: 7.407, mag: 0.42, color: "#FFD2A1" },
      { id: "rigel", ra: 5.2423, dec: -8.202, mag: 0.13, color: "#CAD7FF" },
      { id: "bellatrix", ra: 5.4189, dec: 6.35, mag: 1.64, color: "#CAD7FF" },
      { id: "mintaka", ra: 5.5334, dec: -0.299, mag: 2.23, color: "#CAD7FF" },
      { id: "alnilam", ra: 5.6036, dec: -1.202, mag: 1.69, color: "#CAD7FF" },
      { id: "alnitak", ra: 5.6793, dec: -1.943, mag: 1.77, color: "#CAD7FF" },
      { id: "saiph", ra: 5.7959, dec: -9.67, mag: 2.09, color: "#CAD7FF" },
      { id: "meissa", ra: 5.5856, dec: 9.934, mag: 3.33, color: "#DCE6FF" },
    ],
    lines: [
      ["meissa", "betelgeuse"],
      ["meissa", "bellatrix"],
      ["betelgeuse", "bellatrix"],
      ["betelgeuse", "alnitak"],
      ["bellatrix", "mintaka"],
      ["mintaka", "alnilam"],
      ["alnilam", "alnitak"],
      ["alnitak", "saiph"],
      ["mintaka", "rigel"],
      ["saiph", "rigel"],
    ],
  },
  {
    name: "Ursa Major",
    stars: [
      { id: "dubhe", ra: 11.0621, dec: 61.751, mag: 1.79, color: "#FFE4B5" },
      { id: "merak", ra: 11.0307, dec: 56.382, mag: 2.37, color: "#F8F7FF" },
      { id: "phecda", ra: 11.8972, dec: 53.695, mag: 2.44, color: "#F8F7FF" },
      { id: "megrez", ra: 12.257, dec: 57.033, mag: 3.31, color: "#F8F7FF" },
      { id: "alioth", ra: 12.9005, dec: 55.96, mag: 1.77, color: "#F8F7FF" },
      { id: "mizar", ra: 13.3988, dec: 54.925, mag: 2.27, color: "#F8F7FF" },
      { id: "alkaid", ra: 13.7923, dec: 49.313, mag: 1.86, color: "#CAD7FF" },
    ],
    lines: [
      ["dubhe", "merak"],
      ["merak", "phecda"],
      ["phecda", "megrez"],
      ["megrez", "dubhe"],
      ["megrez", "alioth"],
      ["alioth", "mizar"],
      ["mizar", "alkaid"],
    ],
  },
  {
    name: "Ursa Minor",
    stars: [
      { id: "polaris", ra: 2.5303, dec: 89.264, mag: 1.98, color: "#FFF4D2" },
      { id: "yildun", ra: 17.5369, dec: 86.586, mag: 4.36, color: "#F8F7FF" },
      { id: "eps_umi", ra: 16.7662, dec: 82.037, mag: 4.23, color: "#FFE4B5" },
      { id: "zeta_umi", ra: 15.7343, dec: 77.794, mag: 4.32, color: "#F8F7FF" },
      { id: "eta_umi", ra: 16.2918, dec: 75.755, mag: 4.95, color: "#FFF4D2" },
      { id: "pherkad", ra: 15.3455, dec: 71.834, mag: 3.05, color: "#F8F7FF" },
      { id: "kochab", ra: 14.8451, dec: 74.156, mag: 2.08, color: "#FFD2A1" },
    ],
    lines: [
      ["polaris", "yildun"],
      ["yildun", "eps_umi"],
      ["eps_umi", "zeta_umi"],
      ["zeta_umi", "eta_umi"],
      ["eta_umi", "pherkad"],
      ["pherkad", "kochab"],
      ["kochab", "zeta_umi"],
    ],
  },
  {
    name: "Cassiopeia",
    stars: [
      { id: "caph", ra: 0.1529, dec: 59.15, mag: 2.27, color: "#FFF4D2" },
      { id: "schedar", ra: 0.6751, dec: 56.537, mag: 2.23, color: "#FFD2A1" },
      { id: "gamma_cas", ra: 0.9451, dec: 60.717, mag: 2.47, color: "#CAD7FF" },
      { id: "ruchbah", ra: 1.4303, dec: 60.235, mag: 2.68, color: "#F8F7FF" },
      { id: "segin", ra: 1.9066, dec: 63.67, mag: 3.37, color: "#CAD7FF" },
    ],
    lines: [
      ["caph", "schedar"],
      ["schedar", "gamma_cas"],
      ["gamma_cas", "ruchbah"],
      ["ruchbah", "segin"],
    ],
  },
  {
    name: "Crux",
    stars: [
      { id: "acrux", ra: 12.4433, dec: -63.099, mag: 0.76, color: "#CAD7FF" },
      { id: "mimosa", ra: 12.7953, dec: -59.689, mag: 1.25, color: "#CAD7FF" },
      { id: "gacrux", ra: 12.5194, dec: -57.113, mag: 1.63, color: "#FFB88C" },
      { id: "imai", ra: 12.2524, dec: -58.749, mag: 2.8, color: "#CAD7FF" },
    ],
    lines: [
      ["gacrux", "acrux"],
      ["imai", "mimosa"],
    ],
  },
  {
    name: "Cygnus",
    stars: [
      { id: "deneb", ra: 20.6905, dec: 45.28, mag: 1.25, color: "#F8F7FF" },
      { id: "sadr", ra: 20.3705, dec: 40.257, mag: 2.2, color: "#FFF4D2" },
      { id: "gienah_cyg", ra: 20.7702, dec: 33.97, mag: 2.46, color: "#FFE4B5" },
      { id: "delta_cyg", ra: 19.7496, dec: 45.131, mag: 2.87, color: "#DCE6FF" },
      { id: "albireo", ra: 19.512, dec: 27.96, mag: 3.08, color: "#FFD2A1" },
    ],
    lines: [
      ["deneb", "sadr"],
      ["sadr", "albireo"],
      ["delta_cyg", "sadr"],
      ["sadr", "gienah_cyg"],
    ],
  },
  {
    name: "Scorpius",
    stars: [
      { id: "graffias", ra: 16.0906, dec: -19.805, mag: 2.62, color: "#CAD7FF" },
      { id: "dschubba", ra: 16.0056, dec: -22.622, mag: 2.32, color: "#CAD7FF" },
      { id: "pi_sco", ra: 15.9809, dec: -26.114, mag: 2.89, color: "#CAD7FF" },
      { id: "antares", ra: 16.4901, dec: -26.432, mag: 0.96, color: "#FFB88C" },
      { id: "tau_sco", ra: 16.598, dec: -28.216, mag: 2.82, color: "#CAD7FF" },
      { id: "eps_sco", ra: 16.8361, dec: -34.293, mag: 2.29, color: "#FFD2A1" },
      { id: "mu1_sco", ra: 16.8648, dec: -38.047, mag: 3.04, color: "#CAD7FF" },
      { id: "zeta2_sco", ra: 16.9096, dec: -42.362, mag: 3.62, color: "#FFD2A1" },
      { id: "eta_sco", ra: 17.2026, dec: -43.239, mag: 3.33, color: "#FFF4D2" },
      { id: "sargas", ra: 17.622, dec: -42.998, mag: 1.87, color: "#FFF4D2" },
      { id: "kappa_sco", ra: 17.7082, dec: -39.03, mag: 2.41, color: "#CAD7FF" },
      { id: "shaula", ra: 17.5601, dec: -37.104, mag: 1.63, color: "#CAD7FF" },
    ],
    lines: [
      ["graffias", "dschubba"],
      ["dschubba", "pi_sco"],
      ["dschubba", "antares"],
      ["antares", "tau_sco"],
      ["tau_sco", "eps_sco"],
      ["eps_sco", "mu1_sco"],
      ["mu1_sco", "zeta2_sco"],
      ["zeta2_sco", "eta_sco"],
      ["eta_sco", "sargas"],
      ["sargas", "kappa_sco"],
      ["kappa_sco", "shaula"],
    ],
  },
  {
    name: "Leo",
    stars: [
      { id: "regulus", ra: 10.1395, dec: 11.967, mag: 1.35, color: "#CAD7FF" },
      { id: "eta_leo", ra: 10.1222, dec: 16.763, mag: 3.52, color: "#F8F7FF" },
      { id: "algieba", ra: 10.3329, dec: 19.841, mag: 2.28, color: "#FFD2A1" },
      { id: "adhafera", ra: 10.2782, dec: 23.417, mag: 3.44, color: "#FFF4D2" },
      { id: "rasalas", ra: 9.8794, dec: 26.007, mag: 3.88, color: "#FFD2A1" },
      { id: "eps_leo", ra: 9.7642, dec: 23.774, mag: 2.98, color: "#FFE4B5" },
      { id: "zosma", ra: 11.2351, dec: 20.524, mag: 2.56, color: "#F8F7FF" },
      { id: "chertan", ra: 11.2373, dec: 15.43, mag: 3.34, color: "#F8F7FF" },
      { id: "denebola", ra: 11.8177, dec: 14.572, mag: 2.14, color: "#F8F7FF" },
    ],
    lines: [
      ["regulus", "eta_leo"],
      ["eta_leo", "algieba"],
      ["algieba", "adhafera"],
      ["adhafera", "rasalas"],
      ["rasalas", "eps_leo"],
      ["algieba", "zosma"],
      ["zosma", "denebola"],
      ["denebola", "chertan"],
      ["chertan", "regulus"],
      ["zosma", "chertan"],
    ],
  },
  {
    name: "Canis Major",
    stars: [
      { id: "sirius", ra: 6.7525, dec: -16.716, mag: -1.46, color: "#E6F0FF" },
      { id: "mirzam", ra: 6.3783, dec: -17.956, mag: 1.98, color: "#CAD7FF" },
      { id: "wezen", ra: 7.1399, dec: -26.393, mag: 1.84, color: "#FFF4D2" },
      { id: "adhara", ra: 6.9771, dec: -28.972, mag: 1.5, color: "#CAD7FF" },
      { id: "aludra", ra: 7.4016, dec: -29.303, mag: 2.45, color: "#CAD7FF" },
      { id: "furud", ra: 6.3381, dec: -30.063, mag: 3.02, color: "#CAD7FF" },
    ],
    lines: [
      ["mirzam", "sirius"],
      ["sirius", "wezen"],
      ["wezen", "adhara"],
      ["wezen", "aludra"],
      ["adhara", "furud"],
    ],
  },
  {
    name: "Lyra",
    stars: [
      { id: "vega", ra: 18.6156, dec: 38.784, mag: 0.03, color: "#DCE6FF" },
      { id: "sheliak", ra: 18.8347, dec: 33.363, mag: 3.52, color: "#CAD7FF" },
      { id: "sulafat", ra: 18.9824, dec: 32.69, mag: 3.24, color: "#DCE6FF" },
      { id: "delta2_lyr", ra: 18.9084, dec: 36.899, mag: 4.22, color: "#FFB88C" },
      { id: "zeta1_lyr", ra: 18.7462, dec: 37.605, mag: 4.34, color: "#F8F7FF" },
    ],
    lines: [
      ["vega", "zeta1_lyr"],
      ["zeta1_lyr", "sheliak"],
      ["sheliak", "sulafat"],
      ["sulafat", "delta2_lyr"],
      ["delta2_lyr", "zeta1_lyr"],
    ],
  },
  {
    name: "Aquila",
    stars: [
      { id: "altair", ra: 19.8464, dec: 8.868, mag: 0.77, color: "#F8F7FF" },
      { id: "tarazed", ra: 19.771, dec: 10.613, mag: 2.72, color: "#FFD2A1" },
      { id: "alshain", ra: 19.9219, dec: 6.407, mag: 3.71, color: "#FFE4B5" },
      { id: "zeta_aql", ra: 19.0902, dec: 13.863, mag: 2.99, color: "#F8F7FF" },
      { id: "theta_aql", ra: 20.1883, dec: -0.821, mag: 3.24, color: "#DCE6FF" },
    ],
    lines: [
      ["tarazed", "altair"],
      ["altair", "alshain"],
      ["tarazed", "zeta_aql"],
      ["alshain", "theta_aql"],
    ],
  },
  {
    name: "Taurus",
    stars: [
      { id: "aldebaran", ra: 4.5987, dec: 16.509, mag: 0.85, color: "#FFB88C" },
      { id: "elnath", ra: 5.4382, dec: 28.608, mag: 1.65, color: "#CAD7FF" },
      { id: "zeta_tau", ra: 5.6274, dec: 21.143, mag: 3.0, color: "#CAD7FF" },
      { id: "ain", ra: 4.4777, dec: 19.18, mag: 3.53, color: "#FFD2A1" },
      { id: "gamma_tau", ra: 4.3299, dec: 15.628, mag: 3.65, color: "#FFD2A1" },
    ],
    lines: [
      ["elnath", "ain"],
      ["ain", "gamma_tau"],
      ["gamma_tau", "aldebaran"],
      ["aldebaran", "zeta_tau"],
    ],
  },
  {
    name: "Gemini",
    stars: [
      { id: "castor", ra: 7.5767, dec: 31.888, mag: 1.58, color: "#F8F7FF" },
      { id: "pollux", ra: 7.7553, dec: 28.026, mag: 1.14, color: "#FFD2A1" },
      { id: "alhena", ra: 6.6285, dec: 16.399, mag: 1.93, color: "#F8F7FF" },
      { id: "wasat", ra: 7.3354, dec: 21.982, mag: 3.53, color: "#FFF4D2" },
      { id: "mebsuta", ra: 6.7322, dec: 25.131, mag: 2.98, color: "#FFE4B5" },
    ],
    lines: [
      ["castor", "pollux"],
      ["castor", "mebsuta"],
      ["pollux", "wasat"],
      ["wasat", "alhena"],
    ],
  },
  {
    name: "Pegasus",
    stars: [
      { id: "markab", ra: 23.0793, dec: 15.205, mag: 2.49, color: "#DCE6FF" },
      { id: "scheat", ra: 23.0629, dec: 28.083, mag: 2.42, color: "#FFB88C" },
      { id: "algenib", ra: 0.2206, dec: 15.184, mag: 2.83, color: "#CAD7FF" },
      { id: "alpheratz", ra: 0.1398, dec: 29.091, mag: 2.06, color: "#DCE6FF" },
      { id: "enif", ra: 21.7364, dec: 9.875, mag: 2.39, color: "#FFD2A1" },
    ],
    lines: [
      ["markab", "scheat"],
      ["scheat", "alpheratz"],
      ["alpheratz", "algenib"],
      ["algenib", "markab"],
      ["markab", "enif"],
    ],
  },
  {
    name: "Centaurus",
    stars: [
      { id: "rigil_kent", ra: 14.6601, dec: -60.834, mag: -0.01, color: "#FFF4D2" },
      { id: "hadar", ra: 14.0637, dec: -60.373, mag: 0.61, color: "#CAD7FF" },
      { id: "eps_cen", ra: 13.6648, dec: -53.466, mag: 2.3, color: "#CAD7FF" },
      { id: "gamma_cen", ra: 12.6919, dec: -48.96, mag: 2.17, color: "#F8F7FF" },
      { id: "menkent", ra: 14.1114, dec: -36.37, mag: 2.06, color: "#FFD2A1" },
    ],
    lines: [
      ["rigil_kent", "hadar"],
      ["hadar", "eps_cen"],
      ["eps_cen", "gamma_cen"],
      ["eps_cen", "menkent"],
    ],
  },
];

export function raDecToVector3(raHours: number, decDeg: number, radius: number): [number, number, number] {
  const ra = (raHours * 15 * Math.PI) / 180;
  const dec = (decDeg * Math.PI) / 180;
  return [
    radius * Math.cos(dec) * Math.cos(ra),
    radius * Math.sin(dec),
    -radius * Math.cos(dec) * Math.sin(ra),
  ];
}
