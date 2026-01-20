export const TokenType = {
  // Literali
  NUMAR: 'NUMAR',
  IDENTIFICATOR: 'IDENTIFICATOR',
  SIR_CARACTERE: 'SIR_CARACTERE',
  ADEVARAT: 'ADEVARAT', 
  FALS: 'FALS',

  // Operatori
  PLUS: 'PLUS', MINUS: 'MINUS', ORI: 'ORI', IMPARTIT: 'IMPARTIT', MODULO: 'MODULO',
  ATRIBUIE: 'ATRIBUIE', 
  ESTE_EGAL: 'ESTE_EGAL', ESTE_DIFERIT: 'ESTE_DIFERIT',
  MAI_MIC: 'MAI_MIC', MAI_MARE: 'MAI_MARE',
  MAI_MIC_EGAL: 'MAI_MIC_EGAL',
  MAI_MARE_EGAL: 'MAI_MARE_EGAL',
  SI: 'SI',
  SAU: 'SAU',

  // Structuri si referinte
  PUNCT: 'PUNCT',
  AMPERSAND: 'AMPERSAND',

  // Separatori
  LPARANTEZA: 'LPARANTEZA', RPARANTEZA: 'RPARANTEZA',
  LACOLADA: 'LACOLADA', RACOLADA: 'RACOLADA',
  VIRGULA: 'VIRGULA',
  PUNCT_SI_VIRGULA: 'PUNCT_SI_VIRGULA',

  KEYWORD: 'KEYWORD',
  EOF: 'EOF'
};

export const KEYWORDS = {
  'fie': TokenType.KEYWORD,
  'daca': TokenType.KEYWORD,
  'atunci': TokenType.KEYWORD,
  'altfel': TokenType.KEYWORD,
  'cat_timp': TokenType.KEYWORD,
  'pentru': TokenType.KEYWORD,
  'scrie': TokenType.KEYWORD,
  'structura': TokenType.KEYWORD,
  'nou': TokenType.KEYWORD,
  'functie': TokenType.KEYWORD,
  'returneaza': TokenType.KEYWORD,
  'adevarat': TokenType.ADEVARAT,
  'fals': TokenType.FALS,
  'si': TokenType.SI,
  'sau': TokenType.SAU
};