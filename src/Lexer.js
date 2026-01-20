import { TokenType, KEYWORDS } from './TokenType.js';

export class Lexer {
  constructor(sourceCode) {
    this.sourceCode = sourceCode;
    this.tokens = [];
    this.current = 0;
  }

  tokenize() {
    while (this.current < this.sourceCode.length) {
      const char = this.sourceCode[this.current];

      if (/\s/.test(char)) { this.current++; continue; }
      if (char === '/') {
          if (this.peek() === '/') {
              while (this.peek() !== '\n' && this.current < this.sourceCode.length) this.current++;
              this.current++; continue;
          } else {
              this.pushToken(TokenType.IMPARTIT, '/'); continue;
          }
      }

      if (char === '(') { this.pushToken(TokenType.LPARANTEZA, '('); continue; }
      if (char === ')') { this.pushToken(TokenType.RPARANTEZA, ')'); continue; }
      if (char === '{') { this.pushToken(TokenType.LACOLADA, '{'); continue; }
      if (char === '}') { this.pushToken(TokenType.RACOLADA, '}'); continue; }
      if (char === ',') { this.pushToken(TokenType.VIRGULA, ','); continue; }
      if (char === ';') { this.pushToken(TokenType.PUNCT_SI_VIRGULA, ';'); continue; }
      if (char === '.') { this.pushToken(TokenType.PUNCT, '.'); continue; }
      if (char === '&') { this.pushToken(TokenType.AMPERSAND, '&'); continue; }
      
      if (char === '+') { this.pushToken(TokenType.PLUS, '+'); continue; }
      if (char === '-') { this.pushToken(TokenType.MINUS, '-'); continue; }
      if (char === '*') { this.pushToken(TokenType.ORI, '*'); continue; }
      if (char === '%') { this.pushToken(TokenType.MODULO, '%'); continue; }

      if (char === '=') {
        if (this.peek() === '=') {
          this.current++; this.pushToken(TokenType.ESTE_EGAL, '==');
        } else {
          this.pushToken(TokenType.ATRIBUIE, '=');
        }
        continue;
      }

      if (char === '!') {
         if (this.peek() === '=') {
            this.current++; this.pushToken(TokenType.ESTE_DIFERIT, '!=');
         } else {
             console.error("Caracter neasteptat: !"); this.current++;
         }
         continue;
      }

      if (char === '<') { 
          if (this.peek() === '=') {
              this.current++; this.pushToken(TokenType.MAI_MIC_EGAL, '<=');
          } else {
              this.pushToken(TokenType.MAI_MIC, '<'); 
          }
          continue; 
      }
      if (char === '>') { 
          if (this.peek() === '=') {
              this.current++; this.pushToken(TokenType.MAI_MARE_EGAL, '>=');
          } else {
              this.pushToken(TokenType.MAI_MARE, '>'); 
          }
          continue; 
      }
      if (/[0-9]/.test(char)) {
        let numarStr = "";
        let hasDot = false;
        while (this.current < this.sourceCode.length) {
            const c = this.sourceCode[this.current];
            if (/[0-9]/.test(c)) { numarStr += c; } 
            else if (c === '.' && !hasDot) { hasDot = true; numarStr += c; } 
            else { break; }
            this.current++;
        }
        this.tokens.push({ type: TokenType.NUMAR, value: parseFloat(numarStr) });
        continue;
      }

      if (/[a-zA-Z_]/.test(char)) {
        let ident = "";
        while (this.current < this.sourceCode.length && /[a-zA-Z0-9_]/.test(this.sourceCode[this.current])) {
          ident += this.sourceCode[this.current];
          this.current++;
        }
        const reservedType = KEYWORDS[ident];
        if (reservedType) this.tokens.push({ type: reservedType, value: ident });
        else this.tokens.push({ type: TokenType.IDENTIFICATOR, value: ident });
        continue;
      }
      
       if (char === '"') {
            let strVal = "";
            this.current++; 
            while (this.current < this.sourceCode.length && this.sourceCode[this.current] !== '"') {
                strVal += this.sourceCode[this.current];
                this.current++;
            }
            this.current++; 
            this.tokens.push({ type: TokenType.SIR_CARACTERE, value: strVal });
            continue;
       }

      console.error(`Caracter necunoscut: '${char}'`);
      this.current++;
    }
    this.tokens.push({ type: TokenType.EOF, value: 'EOF' });
    return this.tokens;
  }

  pushToken(type, value) {
    this.tokens.push({ type, value });
    this.current++;
  }
  peek() {
    if (this.current + 1 >= this.sourceCode.length) return '\0';
    return this.sourceCode[this.current + 1];
  }
}