import { Environment } from './Environment.js';

export class Interpreter {
  constructor(printFunction = console.log) {
      this.printFunction = printFunction;
  }
  
  evaluate(node, env) {
    switch (node.type) {
      case "Program":
        let lastEvaluated = null;
        for (const statement of node.body) {
          lastEvaluated = this.evaluate(statement, env);
        }
        return lastEvaluated;

      case "WhileStatement":
        while (this.evaluate(node.condition, env) === true) {
            this.evaluate(node.body, env); 
        }
        return null;

      case "ForStatement":
        const forEnv = new Environment(env);
        this.evaluate(node.init, forEnv);
        while (this.evaluate(node.test, forEnv) === true) {
            this.evaluate(node.body, forEnv);
            this.evaluate(node.update, forEnv);
        }
        return null;

      case "BlockStatement":
        return this.executeBlock(node, env);

      case "VariableDeclaration":
        const val = this.evaluate(node.value, env);
        return env.declareVar(node.identifier, val);

      case "StructDeclaration":
        return env.declareVar(node.name, { 
            type: 'STRUCT_DEF', 
            properties: node.properties 
        });

      case "FunctionDeclaration":
        return env.declareVar(node.name, {
            type: 'FUNCTION',
            params: node.params,
            body: node.body,
            closure: env 
        });

      case "IfStatement":
        const condition = this.evaluate(node.condition, env);
        if (condition) {
            return this.evaluate(node.thenBranch, env);
        } else if (node.elseBranch) {
            return this.evaluate(node.elseBranch, env);
        }
        return null;

      case "ReturnStatement":
          throw new ReturnValue(node.value ? this.evaluate(node.value, env) : null);

      case "PrintStatement":
        const output = this.evaluate(node.expression, env);
        this.printFunction(output); 
        return output;

      case "AssignmentExpr":
        const assignValue = this.evaluate(node.value, env);
        if (node.assignee.type === 'Identifier') {
             const varName = node.assignee.symbol;
             const existingVar = env.lookupVar(varName);
             if (existingVar && existingVar.isRef) {
                 existingVar.refEnv.assignVar(existingVar.refName, assignValue);
             } else {
                 env.assignVar(varName, assignValue);
             }
             return assignValue;
        } 
        else if (node.assignee.type === 'MemberExpr') {
            const object = this.evaluate(node.assignee.object, env);
            const key = node.assignee.property;
            object[key] = assignValue;
            return assignValue;
        }
        throw "Nu se poate atribui valoare acestui tip de expresie.";

      case "InstantiationExpr":
        const structDef = env.lookupVar(node.className);
        if (structDef.type !== 'STRUCT_DEF') {
            throw `Eroare: '${node.className}' nu este o structura.`;
        }
        const instance = {};
        structDef.properties.forEach(prop => instance[prop] = null);
        return instance;

      case "MemberExpr":
        const obj = this.evaluate(node.object, env);
        if (!obj) throw "Eroare: Se incearca accesarea unei proprietati pe null.";
        return obj[node.property];

      case "CallExpr": 
        return this.handleCallExpr(node, env);

      case "Identifier":
        const value = env.lookupVar(node.symbol);
        if (value && value.isRef) {
            return value.refEnv.lookupVar(value.refName);
        }
        return value;

      case "NumericLiteral": return node.value;
      case "StringLiteral": return node.value;
      case "BooleanLiteral": return node.value;
      case "NullLiteral": return null;
      case "BinaryExpr": return this.evaluateBinaryExpr(node, env);
      case "ReferenceArgument": throw "Eroare interna: Argumentele referinta trebuie gestionate in CallExpr.";

      default:
        throw new Error(`Nod AST necunoscut: ${JSON.stringify(node)}`);
    }
  }

  executeBlock(node, env) {
      const scope = new Environment(env);
      let result = null;
      for (const stmt of node.body) {
          result = this.evaluate(stmt, scope);
      }
      return result;
  }

  handleCallExpr(node, env) {
      const func = this.evaluate(node.caller, env);
      if (func.type !== 'FUNCTION') {
          throw `Eroare: Se incearca apelarea a ceva ce nu e functie.`;
      }
      const scope = new Environment(func.closure);
      if (node.args.length !== func.params.length) {
          throw `Eroare: Functia asteapta ${func.params.length} argumente, dar a primit ${node.args.length}.`;
      }
      for (let i = 0; i < func.params.length; i++) {
          const paramDef = func.params[i];
          const argNode = node.args[i];
          if (paramDef.isRef) {
              if (argNode.type !== 'ReferenceArgument') {
                  throw `Eroare: Parametrul '${paramDef.name}' este referinta (&), trebuie apelat cu '&variabila'.`;
              }
              scope.declareVar(paramDef.name, {
                  isRef: true,
                  refEnv: env,
                  refName: argNode.value.symbol
              });
          } else {
              if (argNode.type === 'ReferenceArgument') {
                  throw `Eroare: Parametrul '${paramDef.name}' NU este referita, nu folosi '&'.`;
              }
              const val = this.evaluate(argNode, env);
              scope.declareVar(paramDef.name, val);
          }
      }
      try {
          return this.executeBlock(func.body, scope);
      } catch (e) {
          if (e instanceof ReturnValue) return e.value;
          throw e;
      }
  }

  evaluateBinaryExpr(node, env) {
      const lhs = this.evaluate(node.left, env);
      const rhs = this.evaluate(node.right, env);
      if (node.operator === '+') {
          if (typeof lhs === 'string' || typeof rhs === 'string') {
              return lhs.toString() + rhs.toString();
          }
          return lhs + rhs;
      }
      switch (node.operator) {
          case '-': return lhs - rhs;
          case '*': return lhs * rhs;
          case '/': return lhs / rhs;
          case '%': return lhs % rhs;
          case '<': return lhs < rhs;
          case '>': return lhs > rhs;
          case '<=': return lhs <= rhs;
          case '>=': return lhs >= rhs;
          case '==': return lhs === rhs;
          case '!=': return lhs !== rhs;
          case 'si': return lhs && rhs;
          case 'sau': return lhs || rhs;
      }
      return null;
  }
}

class ReturnValue extends Error {
    constructor(value) {
        super();
        this.value = value;
    }
}