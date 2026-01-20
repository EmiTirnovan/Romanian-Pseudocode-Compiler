import fs from 'fs';
import { Lexer } from './src/Lexer.js';
import { Parser } from './src/Parser.js';
import { Interpreter } from './src/Interpreter.js';
import { Environment } from './src/Environment.js';

//Preluam argumentul din linia de comanda
const args = process.argv.slice(2);

if (args.length === 0) {
    console.log("Utilizare: node index.js <nume_fisier.ro>");
    process.exit(1);
}

const filename = args[0];

if (!fs.existsSync(filename)) {
    console.error(`Eroare: Fisierul '${filename}' nu exista!`);
    process.exit(1);
}

const codSursa = fs.readFileSync(filename, 'utf-8');

try {
    //Lexer
    const lexer = new Lexer(codSursa);
    const tokens = lexer.tokenize();

    //Parser
    const parser = new Parser(tokens);
    const ast = parser.produceAST();

    //Interpreter
    const env = new Environment();
    const interpreter = new Interpreter();
    
    //Rulare
    interpreter.evaluate(ast, env);

} catch (err) {
    console.error("Eroare in timpul executiei:", err);
}