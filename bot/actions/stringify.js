function stringifyValue(value, pretty) {
  if (value === undefined) return "undefined";
  const seen = new WeakSet();
  const skip = new Set(["client", "manager"]);
  try {
    return JSON.stringify(
      value,
      (key, val) => {
        if (skip.has(key) || (typeof key === "string" && key.startsWith("_"))) {
          return undefined;
        }
        if (typeof val === "bigint") return String(val);
        if (typeof val === "function") return undefined;
        if (val && typeof val === "object") {
          if (seen.has(val)) return "[Circular]";
          seen.add(val);
          if (val instanceof Map) {
            if (val.constructor?.name === "Collection") {
              return [...val.values()];
            }
            return Object.fromEntries(val);
          }
          if (val instanceof Set) return [...val];
        }
        return val;
      },
      pretty ? 2 : undefined,
    );
  } catch {
    return String(value);
  }
}

module.exports = {
  name: "Stringify",
  section: "Other Stuff",

  subtitle(data) {
    const pretty = data.pretty === "true" || data.pretty === true;
    return `JSON.stringify ${data.varName}${pretty ? " (pretty)" : ""}`;
  },

  meta: {
    version: "4.0.0",
    modVersion: "1.0.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/stringify.js",
  },

  variableStorage(data, varType) {
    if (parseInt(data.storage2, 10) !== varType) return;
    return [data.varName2, "JSON"];
  },

  fields: ["storage", "varName", "pretty", "storage2", "varName2"],

  html() {
    const m = this.meta;
    const mod = `<dbm-mod><info style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;left:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'">Author: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.authorUrl}')">${m.author}</a><br>Help: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.help}')">click here</a></info><version style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;right:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'"><a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.downloadUrl}')">${m.modVersion}</a></version></dbm-mod>`;
    return (
      mod +
      `
<retrieve-from-variable allowSlashParams dropdownLabel="Source Variable" selectId="storage" variableContainerId="varNameContainer" variableInputId="varName"></retrieve-from-variable>
<br><br><br>
<dbm-checkbox id="pretty" label="Pretty print"></dbm-checkbox>
<br>
<store-in-variable dropdownLabel="Store In" selectId="storage2" variableContainerId="varNameContainer2" variableInputId="varName2"></store-in-variable>
`
    );
  },

  init() {},

  action(cache) {
    const data = cache.actions[cache.index];
    const value = this.getVariable(
      parseInt(data.storage, 10),
      this.evalMessage(data.varName, cache),
      cache,
    );
    const pretty = data.pretty === true || data.pretty === "true";
    const result = stringifyValue(value, pretty);
    this.storeValue(
      result,
      parseInt(data.storage2, 10),
      this.evalMessage(data.varName2, cache),
      cache,
    );
    this.callNextAction(cache);
  },

  mod() {},
};
