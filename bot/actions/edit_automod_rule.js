function splitList(raw) {
  return String(raw || "")
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseIds(raw) {
  return [...String(raw || "").matchAll(/\d{17,20}/g)].map((m) => m[0]);
}

function isOn(v) {
  return v === true || v === "true";
}

function filled(v) {
  return Boolean(String(v || "").trim());
}

module.exports = {
  name: "Edit AutoMod Rule",
  section: "Server Control",

  size() {
    return { width: 560, height: 860 };
  },

  subtitle(data) {
    return `Edit AutoMod ${data.ruleId}`;
  },

  meta: {
    version: "4.0.0",
    modVersion: "1.1.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/edit_automod_rule.js",
  },

  fields: [
    "server",
    "varName",
    "ruleId",
    "ruleName",
    "keywords",
    "regexPatterns",
    "allowList",
    "presetProfanity",
    "presetSexual",
    "presetSlurs",
    "mentionLimit",
    "mentionRaid",
    "replaceActions",
    "doBlock",
    "blockMessage",
    "doAlert",
    "alertChannel",
    "alertVarName",
    "doTimeout",
    "timeoutSeconds",
    "doBlockMember",
    "exemptRoles",
    "exemptChannels",
    "enabled",
  ],

  html() {
    const m = this.meta;
    const mod = `<dbm-mod><info style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;left:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'">Author: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.authorUrl}')">${m.author}</a><br>Help: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.help}')">click here</a></info><version style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;right:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'"><a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.downloadUrl}')">${m.modVersion}</a></version></dbm-mod>`;
    return (
      mod +
      `
<server-input dropdownLabel="Server" selectId="server" variableContainerId="varNameContainer" variableInputId="varName"></server-input>
<br><br><br>
<span class="dbminputlabel">Rule ID</span>
<input id="ruleId" class="round" type="text">
<br>
<span class="dbminputlabel">New Name (blank = keep)</span>
<input id="ruleName" class="round" type="text">
<br>
<span class="dbminputlabel">Keywords (blank = keep)</span>
<textarea id="keywords" class="round" rows="2" placeholder="spam, scam"></textarea>
<br>
<span class="dbminputlabel">Regex (blank = keep)</span>
<textarea id="regexPatterns" class="round" rows="2" placeholder="(?i)discord\\.gg\\/\\w+"></textarea>
<br>
<span class="dbminputlabel">Presets (all off = keep)</span>
<dbm-checkbox id="presetProfanity" label="Profanity"></dbm-checkbox>
<dbm-checkbox id="presetSexual" label="Sexual Content"></dbm-checkbox>
<dbm-checkbox id="presetSlurs" label="Slurs"></dbm-checkbox>
<span class="dbminputlabel">Allow List (blank = keep)</span>
<textarea id="allowList" class="round" rows="2"></textarea>
<br>
<span class="dbminputlabel">Mention Limit (blank = keep)</span>
<input id="mentionLimit" class="round" type="text" placeholder="1-50">
<br>
<span class="dbminputlabel">Mention Raid Protection</span>
<select id="mentionRaid" class="round">
  <option value="" selected>Keep</option>
  <option value="true">Enabled</option>
  <option value="false">Disabled</option>
</select>
<br>
<dbm-checkbox id="replaceActions" label="Replace actions"></dbm-checkbox>
<div id="actionsWrap" style="display:none">
  <dbm-checkbox id="doBlock" label="Block Message"></dbm-checkbox>
  <div id="blockMsgWrap" style="display:none">
    <span class="dbminputlabel">Custom Block Message (optional)</span>
    <input id="blockMessage" class="round" type="text" maxlength="150">
    <br>
  </div>
  <dbm-checkbox id="doAlert" label="Send Alert"></dbm-checkbox>
  <div id="alertWrap" style="display:none">
    <channel-input dropdownLabel="Alert Channel" selectId="alertChannel" variableContainerId="varNameContainerAlert" variableInputId="alertVarName"></channel-input>
    <br><br><br>
  </div>
  <dbm-checkbox id="doTimeout" label="Timeout Member"></dbm-checkbox>
  <div id="timeoutWrap" style="display:none">
    <span class="dbminputlabel">Timeout Duration (seconds, max 2419200)</span>
    <input id="timeoutSeconds" class="round" type="text" value="600">
    <br>
  </div>
  <dbm-checkbox id="doBlockMember" label="Block Member Interaction"></dbm-checkbox>
</div>
<br>
<span class="dbminputlabel">Exempt Role IDs (blank = keep)</span>
<input id="exemptRoles" class="round" type="text" placeholder="123, 456">
<br>
<span class="dbminputlabel">Exempt Channel IDs (blank = keep)</span>
<input id="exemptChannels" class="round" type="text" placeholder="123, 456">
<br>
<span class="dbminputlabel">Enabled</span>
<select id="enabled" class="round">
  <option value="" selected>Keep</option>
  <option value="true">Enabled</option>
  <option value="false">Disabled</option>
</select>
`
    );
  },

  init() {
    const { document } = this;
    function setVis(id, show) {
      const el = document.getElementById(id);
      if (el) el.style.display = show ? "block" : "none";
    }
    function checked(id) {
      const el = document.getElementById(id);
      if (!el) return false;
      if (typeof el.checked === "boolean") return el.checked;
      return Boolean(el.querySelector("input")?.checked);
    }
    function toggle() {
      setVis("actionsWrap", checked("replaceActions"));
      setVis("blockMsgWrap", checked("doBlock"));
      setVis("alertWrap", checked("doAlert"));
      setVis("timeoutWrap", checked("doTimeout"));
    }
    function bind(id) {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("change", toggle);
      el.querySelector("input")?.addEventListener("change", toggle);
    }
    bind("replaceActions");
    bind("doBlock");
    bind("doAlert");
    bind("doTimeout");
    toggle();
  },

  async action(cache) {
    const data = cache.actions[cache.index];
    const {
      AutoModerationActionType,
      AutoModerationRuleKeywordPresetType,
    } = require("discord.js");
    const server = await this.getServerFromData(
      data.server,
      data.varName,
      cache,
    );
    const ruleId = this.evalMessage(data.ruleId, cache);
    try {
      const rule = await server.autoModerationRules.fetch(ruleId);
      const patch = {};
      const name = this.evalMessage(data.ruleName, cache);
      if (name) patch.name = name;
      if (data.enabled === "true") patch.enabled = true;
      if (data.enabled === "false") patch.enabled = false;

      const keywordsRaw = this.evalMessage(data.keywords, cache);
      const regexRaw = this.evalMessage(data.regexPatterns, cache);
      const allowRaw = this.evalMessage(data.allowList, cache);
      const mentionRaw = this.evalMessage(data.mentionLimit, cache);
      const presetsTouched =
        isOn(data.presetProfanity) ||
        isOn(data.presetSexual) ||
        isOn(data.presetSlurs);
      const meta = {
        keywordFilter: [...(rule.triggerMetadata?.keywordFilter ?? [])],
        regexPatterns: [...(rule.triggerMetadata?.regexPatterns ?? [])],
        presets: [...(rule.triggerMetadata?.presets ?? [])],
        allowList: [...(rule.triggerMetadata?.allowList ?? [])],
        mentionTotalLimit: rule.triggerMetadata?.mentionTotalLimit,
        mentionRaidProtectionEnabled:
          rule.triggerMetadata?.mentionRaidProtectionEnabled,
      };
      let metaChanged = false;
      if (filled(keywordsRaw)) {
        meta.keywordFilter = splitList(keywordsRaw);
        metaChanged = true;
      }
      if (filled(regexRaw)) {
        meta.regexPatterns = splitList(regexRaw);
        metaChanged = true;
      }
      if (filled(allowRaw)) {
        meta.allowList = splitList(allowRaw);
        metaChanged = true;
      }
      if (presetsTouched) {
        const presets = [];
        if (isOn(data.presetProfanity)) {
          presets.push(AutoModerationRuleKeywordPresetType.Profanity);
        }
        if (isOn(data.presetSexual)) {
          presets.push(AutoModerationRuleKeywordPresetType.SexualContent);
        }
        if (isOn(data.presetSlurs)) {
          presets.push(AutoModerationRuleKeywordPresetType.Slurs);
        }
        meta.presets = presets;
        metaChanged = true;
      }
      if (filled(mentionRaw)) {
        let mentionTotalLimit = parseInt(mentionRaw, 10);
        if (Number.isNaN(mentionTotalLimit) || mentionTotalLimit < 1) {
          mentionTotalLimit = 5;
        }
        if (mentionTotalLimit > 50) mentionTotalLimit = 50;
        meta.mentionTotalLimit = mentionTotalLimit;
        metaChanged = true;
      }
      if (data.mentionRaid === "true") {
        meta.mentionRaidProtectionEnabled = true;
        metaChanged = true;
      }
      if (data.mentionRaid === "false") {
        meta.mentionRaidProtectionEnabled = false;
        metaChanged = true;
      }
      if (metaChanged) patch.triggerMetadata = meta;

      const rolesRaw = this.evalMessage(data.exemptRoles, cache);
      const channelsRaw = this.evalMessage(data.exemptChannels, cache);
      if (filled(rolesRaw)) patch.exemptRoles = parseIds(rolesRaw);
      if (filled(channelsRaw)) patch.exemptChannels = parseIds(channelsRaw);

      if (isOn(data.replaceActions)) {
        const actions = [];
        if (isOn(data.doBlock)) {
          const customMessage = this.evalMessage(data.blockMessage, cache);
          actions.push({
            type: AutoModerationActionType.BlockMessage,
            metadata: customMessage
              ? { customMessage: customMessage.slice(0, 150) }
              : undefined,
          });
        }
        if (isOn(data.doAlert)) {
          const alertChannel = await this.getChannelFromData(
            data.alertChannel,
            data.alertVarName,
            cache,
          );
          if (!alertChannel) {
            this.displayError(
              data,
              cache,
              new Error("Send Alert requires an alert channel."),
            );
            this.callNextAction(cache);
            return;
          }
          actions.push({
            type: AutoModerationActionType.SendAlertMessage,
            metadata: { channel: alertChannel },
          });
        }
        if (isOn(data.doTimeout)) {
          let durationSeconds = parseInt(
            this.evalMessage(data.timeoutSeconds, cache),
            10,
          );
          if (Number.isNaN(durationSeconds) || durationSeconds < 1) {
            durationSeconds = 60;
          }
          if (durationSeconds > 2419200) durationSeconds = 2419200;
          actions.push({
            type: AutoModerationActionType.Timeout,
            metadata: { durationSeconds },
          });
        }
        if (isOn(data.doBlockMember)) {
          actions.push({
            type: AutoModerationActionType.BlockMemberInteraction,
          });
        }
        if (!actions.length) {
          this.displayError(
            data,
            cache,
            new Error("Select at least one action to replace with."),
          );
          this.callNextAction(cache);
          return;
        }
        patch.actions = actions;
      }

      await rule.edit(patch);
    } catch (err) {
      this.displayError(data, cache, err);
    }
    this.callNextAction(cache);
  },

  mod() {},
};
