import type { LegalTheme } from '../types';

export const VINTAGE_LEGAL_THEMES: LegalTheme[] = [
  {
    id: 'gentleman-1920',
    order: '01',
    name: 'Gentleman Law',
    era: '1920',
    subtitle: 'Walnussholz, Cognac & Messinggold',
    description:
      'Dunkles Walnussholz, feines Cognac-Leder, gebürstetes Messinggold und zurückhaltende Art-déco-Rahmungen für diskrete Persönlichkeits- und Wirtschaftsberatung.',
    idealFor: 'Traditions- & Privatkanzleien',
    mode: 'dark',
    frameCharacter: 'art-deco',
    heroImage: '/src/assets/images/hero_gentleman_1920_1797773901943.jpg',
    heroAlt:
      'Repräsentatives Kanzleizimmer im Stil der 1920er-Jahre mit dunkler Walnussvertäfelung, Cognac-Ledersesseln und Messingleuchte',
    swatches: ['#120E0B', '#241C16', '#8B4A27', '#C8A253'],
  },
  {
    id: 'victorian-1890',
    order: '02',
    name: 'Victorian Legal',
    era: '1890',
    subtitle: 'Dunkelgrün, Mahagoni & Bibliothek',
    description:
      'Britische Bibliotheksästhetik mit tiefgrünen Wandtäfelungen, poliertem Mahagoni und historischer Rechtsliteratur für traditionsbewusste Sozietäten.',
    idealFor: 'Erb-, Stiftungs- & Traditionskanzleien',
    mode: 'dark',
    frameCharacter: 'victorian',
    heroImage: '/src/assets/images/hero_victorian_1890_1797773899573.jpg',
    heroAlt:
      'Historische juristische Bibliothek im viktorianischen Stil mit dunkelgrünen Wänden, Mahagoniregalen und Messinglampen',
    swatches: ['#0D1914', '#14241D', '#5D291E', '#C4A462'],
  },
  {
    id: 'metropolitan-1930',
    order: '03',
    name: 'Metropolitan Law',
    era: '1930',
    subtitle: 'Schwarzer Marmor, Gold & Art déco',
    description:
      'Geäderter schwarzer Marmor, Champagnergold und gestufte New Yorker Art-déco-Architektur mit klarer Symmetrie für komplexe wirtschaftsrechtliche Mandate.',
    idealFor: 'Wirtschafts- & Gesellschaftsrecht',
    mode: 'dark',
    frameCharacter: 'stepped-deco',
    heroImage: '/src/assets/images/hero_metropolitan_1930_1797773901022.jpg',
    heroAlt:
      'Konferenzsaal einer Wirtschaftskanzlei im New Yorker Art-déco-Stil mit schwarzem Marmor, Messingintarsien und Blick über die Abendstadt',
    swatches: ['#090A0D', '#191D26', '#323743', '#D4B36A'],
  },
  {
    id: 'avvocato-classico',
    order: '04',
    name: 'Avvocato Classico',
    era: 'Klassik',
    subtitle: 'Naturstein, Travertin & warme Erdtöne',
    description:
      'Italienische Raumkultur aus geschliffenem Travertin, warmen Erdtönen und klassischer Bogenarchitektur — hell, kultiviert und unaufdringlich repräsentativ.',
    idealFor: 'Internationale & Zivilrechtskanzleien',
    mode: 'light',
    frameCharacter: 'classical',
    heroImage: '/src/assets/images/hero_avvocato_classico_1797773900957.jpg',
    heroAlt:
      'Klassisches Kanzleistudio mit hellen Travertinwänden, hohen Bogenfenstern, warmem Tageslicht und dunklem Walnussschreibtisch',
    swatches: ['#F5F1E9', '#ECE6DA', '#86532D', '#1D1814'],
  },
  {
    id: 'noir-1940',
    order: '05',
    name: 'Noir Legal',
    era: '1940',
    subtitle: 'Schwarz-Weiß, Kontrast & Klarheit',
    description:
      'Dramatische Lichtführung, hochkontrastige Schwarz-Weiß-Fotografie und minimalistische Typografie für kompromisslose Klarheit und strafrechtliche Diskretion.',
    idealFor: 'Strafverteidigung & Litigation',
    mode: 'dark',
    frameCharacter: 'noir-minimal',
    heroImage: '/src/assets/images/hero_noir_1940_1797773903135.jpg',
    heroAlt:
      'Kontrastreiche Schwarz-Weiß-Aufnahme eines Kanzleibüros im 1940er-Jahre-Stil mit Jalousieschatten und einzelner Schreibtischlampe',
    swatches: ['#09090B', '#1A1A1F', '#52525B', '#E4E4E7'],
  },
  {
    id: 'heritage-1950',
    order: '06',
    name: 'Heritage Law',
    era: '1950',
    subtitle: 'Nussbaum, Creme & Mid-Century',
    description:
      'Dezente Nachkriegsmoderne mit warmem amerikanischem Nussbaum, ruhigen Cremefarben und klaren horizontalen Linien für zeitlose hanseatische oder süddeutsche Kanzleikultur.',
    idealFor: 'Mittelstands- & Familienrecht',
    mode: 'light',
    frameCharacter: 'mid-century',
    heroImage: '/src/assets/images/hero_heritage_1950_1797773903356.jpg',
    heroAlt:
      'Ruhige Mid-Century-Kanzlei der 1950er-Jahre mit Nussbaumwand, cremefarbenem Travertin, cognacfarbenen Sesseln und Tageslicht',
    swatches: ['#F6F3EB', '#ECE6D9', '#5C3D28', '#8E7045'],
  },
];

export function getThemeById(id: string): LegalTheme {
  return VINTAGE_LEGAL_THEMES.find((t) => t.id === id) ?? VINTAGE_LEGAL_THEMES[0];
}
