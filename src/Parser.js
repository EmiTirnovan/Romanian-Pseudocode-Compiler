import { TokenType } from './TokenType.js';

export class Parser {
  constructor(tokens) {
    this.tokens = tokens;
    this.current = 0;
  }

  produceAST() {
    const program = { type: "Program", body: [] };
    while (this.notEOF()) {
      program.body.push(this.parseStatement());
    }
    return program;
  }

  parseStatement() {
    const tk = this.at();

    if (tk.type === TokenType.KEYWORD) {
      switch (tk.value) {
        case 'fie': return this.parseVarDeclaration();
        case 'daca': return this.parseIfStatement();
        case 'cat_timp': return this.parseWhileStatement();
        case 'pentru': return this.parseForStatement();
        case 'scrie': return this.parsePrintStatement();
        case 'structura': return this.parseStructDeclaration();
        case 'functie': return this.parseFunctionDeclaration();
        case 'returneaza': return this.parseReturnStatement();
      }
    }
    return this.parseExpression();
  }

  parseWhileStatement() {
      this.eat();
      const condition = this.parseExpression();
      const body = this.parseBlock();
      return { type: "WhileStatement", condition, body };
  }

  parseForStatement() {
      this.eat();
      this.expect(TokenType.LPARANTEZA, "Astept '(' dupa 'pentru'");
      const init = this.parseVarDeclaration();
      this.expect(TokenType.PUNCT_SI_VIRGULA, "Astept ';' dupa initializare");
      const test = this.parseExpression();
      this.expect(TokenType.PUNCT_SI_VIRGULA, "Astept ';' dupa conditie");
      const update = this.parseAssignmentExpr();
      this.expect(TokenType.RPARANTEZA, "Astept ')' dupa update");
      const body = this.parseBlock();
      return { type: "ForStatement", init, test, update, body };
  }

  parseStructDeclaration() {
    this.eat();
    const name = this.expect(TokenType.IDENTIFICATOR, "Nume structura lipsa").value;
    this.expect(TokenType.LACOLADA, "Astept {");
    const properties = [];
    while (this.at().type !== TokenType.RACOLADA && this.at().type !== TokenType.EOF) {
        if (this.at().value === 'fie') this.eat();
        const propName = this.expect(TokenType.IDENTIFICATOR, "Nume proprietate lipsa").value;
        properties.push(propName);
        if (this.at().type === TokenType.VIRGULA) this.eat();
    }
    this.expect(TokenType.RACOLADA, "Astept }");
    return { type: "StructDeclaration", name, properties };
  }

  parseFunctionDeclaration() {
    this.eat();
    const name = this.expect(TokenType.IDENTIFICATOR, "Nume functie lipsa").value;
    this.expect(TokenType.LPARANTEZA, "Astept (");
    const params = [];
    if (this.at().type !== TokenType.RPARANTEZA) {
        do {
            let isRef = false;
            if (this.at().type === TokenType.AMPERSAND) {
                this.eat();
                isRef = true;
            }
            const paramName = this.expect(TokenType.IDENTIFICATOR, "Nume parametru lipsa").value;
            params.push({ name: paramName, isRef });
        } while (this.at().type === TokenType.VIRGULA && this.eat());
    }
    this.expect(TokenType.RPARANTEZA, "Astept )");
    const body = this.parseBlock();
    return { type: "FunctionDeclaration", name, params, body };
  }

  parseReturnStatement() {
      this.eat(); 
      const value = this.parseExpression();
      return { type: "ReturnStatement", value };
  }

  parseVarDeclaration() {
    this.eat();
    const identifier = this.expect(TokenType.IDENTIFICATOR, "Nume variabila lipsa").value;
    if (this.at().type === TokenType.ATRIBUIE) {
      this.eat();
      return { type: "VariableDeclaration", identifier, value: this.parseExpression() };
    } 
    return { type: "VariableDeclaration", identifier, value: { type: "NullLiteral", value: null } };
  }

  parsePrintStatement() {
      this.eat(); 
      return { type: "PrintStatement", expression: this.parseExpression() };
  }

  parseIfStatement() {
      this.eat(); 
      const condition = this.parseExpression(); 
      const thenBranch = this.parseBlock();
      let elseBranch = null;
      if (this.at().type === TokenType.KEYWORD && this.at().value === 'altfel') {
          this.eat(); 
          elseBranch = this.parseBlock();
      }
      return { type: "IfStatement", condition, thenBranch, elseBranch };
  }

  parseBlock() {
      this.expect(TokenType.LACOLADA, "Se asteapta '{'");
      const body = [];
      while (this.at().type !== TokenType.EOF && this.at().type !== TokenType.RACOLADA) {
          body.push(this.parseStatement());
      }
      this.expect(TokenType.RACOLADA, "Se asteapta '}'");
      return { type: "BlockStatement", body };
  }

  //expresii
  parseExpression() { return this.parseAssignmentExpr(); }

  parseAssignmentExpr() {
    const left = this.parseComparisonExpr();
    if (this.at().type === TokenType.ATRIBUIE) {
      this.eat(); 
      const value = this.parseAssignmentExpr();
      return { type: "AssignmentExpr", assignee: left, value: value };
    }
    return left;
  }

  // sau
  parseLogicalOrExpr() {
      let left = this.parseLogicalAndExpr();
      
      while (this.at().type === TokenType.SAU) {
          const operator = this.eat().value; // preia "sau"
          const right = this.parseLogicalAndExpr();
          left = { type: "BinaryExpr", left, right, operator };
      }
      return left;
  }

  //si
  parseLogicalAndExpr() {
      let left = this.parseComparisonExpr();
      
      while (this.at().type === TokenType.SI) {
          const operator = this.eat().value; // preia "si"
          const right = this.parseComparisonExpr();
          left = { type: "BinaryExpr", left, right, operator };
      }
      return left;
  }

  parseComparisonExpr() {
      let left = this.parseAdditiveExpr();
      while (['==', '!=', '<', '>', '<=', '>='].includes(this.at().value)) {
          const operator = this.eat().value;
          const right = this.parseAdditiveExpr();
          left = { type: "BinaryExpr", left, right, operator };
      }
      return left;
  }

  parseAdditiveExpr() {
    let left = this.parseMultiplicativeExpr();
    while (this.at().value === '+' || this.at().value === '-') {
      const operator = this.eat().value;
      const right = this.parseMultiplicativeExpr();
      left = { type: "BinaryExpr", left, right, operator };
    }
    return left;
  }

  parseMultiplicativeExpr() {
    let left = this.parseCallMemberExpr(); 
    while (['*', '/', '%'].includes(this.at().value)) {
      const operator = this.eat().value;
      const right = this.parseCallMemberExpr();
      left = { type: "BinaryExpr", left, right, operator };
    }
    return left;
  }

  parseCallMemberExpr() {
      const member = this.parseMemberExpr(); 
      if (this.at().type === TokenType.LPARANTEZA) {
          return this.parseCallExpr(member); 
      }
      return member;
  }

  parseCallExpr(caller) {
      let callExpr = { type: "CallExpr", caller, args: this.parseArgs() };
      if (this.at().type === TokenType.LPARANTEZA) {
          callExpr = this.parseCallExpr(callExpr);
      }
      return callExpr;
  }

  parseArgs() {
      this.expect(TokenType.LPARANTEZA, "Astept (");
      const args = [];
      if (this.at().type !== TokenType.RPARANTEZA) {
          do {
             if (this.at().type === TokenType.AMPERSAND) {
                 this.eat();
                 const val = this.parseExpression(); 
                 args.push({ type: "ReferenceArgument", value: val });
             } else {
                 args.push(this.parseExpression());
             }
          } while (this.at().type === TokenType.VIRGULA && this.eat());
      }
      this.expect(TokenType.RPARANTEZA, "Astept )");
      return args;
  }

  parseMemberExpr() {
      let object = this.parsePrimaryExpr();
      while (this.at().type === TokenType.PUNCT) {
          this.eat(); 
          const property = this.expect(TokenType.IDENTIFICATOR, "Astept proprietate dupa .").value;
          object = { type: "MemberExpr", object, property, computed: false };
      }
      return object;
  }

  parsePrimaryExpr() {
    const tk = this.at();
    switch (tk.type) {
      case TokenType.KEYWORD:
          if (tk.value === 'nou') {
               this.eat(); 
               const className = this.expect(TokenType.IDENTIFICATOR, "Nume structura lipsa").value;
               return { type: "InstantiationExpr", className };
          }
          break;
      case TokenType.IDENTIFICATOR: return { type: "Identifier", symbol: this.eat().value };
      case TokenType.NUMAR: return { type: "NumericLiteral", value: this.eat().value };
      case TokenType.SIR_CARACTERE: return { type: "StringLiteral", value: this.eat().value };
      case TokenType.ADEVARAT: this.eat(); return { type: "BooleanLiteral", value: true };
      case TokenType.FALS: this.eat(); return { type: "BooleanLiteral", value: false };
      case TokenType.LPARANTEZA:
        this.eat(); 
        const value = this.parseExpression();
        this.expect(TokenType.RPARANTEZA, "Se asteapta ')'");
        return value;
    }
    throw new Error(`Token neasteptat: ${JSON.stringify(tk)}`);
  }

  // Helpers
  at() { return this.tokens[this.current]; }
  eat() { return this.tokens[this.current++]; }
  notEOF() { return this.tokens[this.current].type !== TokenType.EOF; }
  
  expect(type, err) {
    const prev = this.tokens[this.current];
    if (!prev || prev.type !== type) {
      throw new Error(`Parser Error: ${err} - Am primit ${prev ? prev.type : "Nimic"}`);
    }
    return this.eat();
  }
}