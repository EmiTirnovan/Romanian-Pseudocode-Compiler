export class Environment {
  constructor(parentEnv = null) {
    this.parent = parentEnv; 
    this.variables = new Map();
  }

  declareVar(varname, value) {
    if (this.variables.has(varname)) {
      throw `Eroare: Variabila '${varname}' este deja declarata in acest bloc.`;
    }
    this.variables.set(varname, value);
    return value;
  }

  assignVar(varname, value) {
    const env = this.resolve(varname);
    env.variables.set(varname, value);
    return value;
  }

  lookupVar(varname) {
    const env = this.resolve(varname);
    return env.variables.get(varname);
  }

  resolve(varname) {
    if (this.variables.has(varname)) return this;
    if (this.parent == null) throw `Eroare: Variabila '${varname}' nu a fost definita.`;
    return this.parent.resolve(varname);
  }
}