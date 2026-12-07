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

function buildTrigger(data, cache, ctx) {
  const {
    AutoModerationRuleEventType,
    AutoModerationRuleTriggerType,
    AutoModerationRuleKeywordPresetType,
  } = require("discord.js");
  const triggerType =
    parseInt(data.triggerType, 10) || AutoModerationRuleTriggerType.Keyword;
  const keywords = splitList(ctx.evalMessage(data.keywords, cache));
  const regexPatterns = splitList(ctx.evalMessage(data.regexPatterns, cache));
  const triggerMetadata = {};
  let eventType = AutoModerationRuleEventType.MessageSend;

  if (
    triggerType === AutoModerationRuleTriggerType.Keyword ||
    triggerType === AutoModerationRuleTriggerType.MemberProfile
  ) {
    triggerMetadata.keywordFilter = keywords;
    triggerMetadata.regexPatterns = regexPatterns;
    if (triggerType === AutoModerationRuleTriggerType.MemberProfile) {
      eventType = AutoModerationRuleEventType.MemberUpdate;
    }
  } else if (triggerType === AutoModerationRuleTriggerType.KeywordPreset) {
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
    triggerMetadata.presets = presets;
    triggerMetadata.allowList = splitList(
      ctx.evalMessage(data.allowList, cache),
    );
  } else if (triggerType === AutoModerationRuleTriggerType.MentionSpam) {
    let mentionTotalLimit = parseInt(
      ctx.evalMessage(data.mentionLimit, cache),
      10,
    );
    if (Number.isNaN(mentionTotalLimit) || mentionTotalLimit < 1) {
      mentionTotalLimit = 5;
    }
    if (mentionTotalLimit > 50) mentionTotalLimit = 50;
    triggerMetadata.mentionTotalLimit = mentionTotalLimit;
    triggerMetadata.mentionRaidProtectionEnabled = isOn(data.mentionRaid);
  }

  return { triggerType, eventType, triggerMetadata, keywords, regexPatterns };
}

module.exports = {
  name: "Create AutoMod Rule",
  section: "Server Control",

  size() {
    return { width: 560, height: 860 };
  },

  subtitle(data) {
    const types = {
      1: "Keyword",
      3: "Spam",
      4: "Preset",
      5: "Mention Spam",
      6: "Member Profile",
    };
    return `${types[data.triggerType] || "Keyword"}: ${data.ruleName || "?"}`;
  },

  meta: {
    version: "4.0.0",
    modVersion: "1.2.0",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/create_automod_rule.js",
  },

  variableStorage(data, varType) {
    if (parseInt(data.storage, 10) !== varType) return;
    return [data.varName2, "AutoMod Rule"];
  },

  fields: [
    "server",
    "varName",
    "ruleName",
    "triggerType",
    "keywords",
    "regexPatterns",
    "allowList",
    "presetProfanity",
    "presetSexual",
    "presetSlurs",
    "mentionLimit",
    "mentionRaid",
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
    "storage",
    "varName2",
  ],

  html() {
    const m = this.meta;
    const mod = `<dbm-mod><info style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;left:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'">Author: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.authorUrl}')">${m.author}</a><br>Help: <a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.help}')">click here</a></info><version style="opacity:0.2;transition:opacity .3s;font-weight:900;font-size:16px;padding:5px;border-radius:5px;background:rgba(0,0,0,.49);border:1px solid rgba(132,132,132,1);position:fixed;bottom:0;right:0;z-index:999999" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'"><a href="#" style="color:#07f;text-decoration:none" onclick="require('electron').shell.openExternal('${m.downloadUrl}')">${m.modVersion}</a></version></dbm-mod>`;
    return (
      mod +
      `
<server-input dropdownLabel="Server" selectId="server" variableContainerId="varNameContainer" variableInputId="varName"></server-input>
<br><br><br>
<span class="dbminputlabel">Rule Name</span>
<input id="ruleName" class="round" type="text">
<br>
<span class="dbminputlabel">Trigger Type</span>
<select id="triggerType" class="round">
  <option value="1" selected>Keyword</option>
  <option value="4">Keyword Preset</option>
  <option value="5">Mention Spam</option>
  <option value="3">Spam</option>
  <option value="6">Member Profile</option>
</select>
<br>
<div id="keywordWrap">
  <span class="dbminputlabel">Keywords (comma or newline)</span>
  <textarea id="keywords" class="round" rows="2" placeholder="spam, scam"></textarea>
  <br>
  <span class="dbminputlabel">Regex (one per line, Rust regex)</span>
  <textarea id="regexPatterns" class="round" rows="2" placeholder="(?i)discord\\.gg\\/\\w+"></textarea>
  <br>
</div>
<div id="presetWrap" style="display:none">
  <span class="dbminputlabel">Presets</span>
  <dbm-checkbox id="presetProfanity" label="Profanity"></dbm-checkbox>
  <dbm-checkbox id="presetSexual" label="Sexual Content"></dbm-checkbox>
  <dbm-checkbox id="presetSlurs" label="Slurs"></dbm-checkbox>
  <span class="dbminputlabel">Allow List (comma or newline)</span>
  <textarea id="allowList" class="round" rows="2" placeholder="words that bypass presets"></textarea>
  <br>
</div>
<div id="mentionWrap" style="display:none">
  <span class="dbminputlabel">Mention Limit (1-50)</span>
  <input id="mentionLimit" class="round" type="text" value="5">
  <br>
  <dbm-checkbox id="mentionRaid" label="Mention Raid Protection"></dbm-checkbox>
  <br>
</div>
<span class="dbminputlabel">Actions</span>
<div id="blockWrap">
  <dbm-checkbox id="doBlock" label="Block Message" checked></dbm-checkbox>
  <div id="blockMsgWrap">
    <span class="dbminputlabel">Custom Block Message (optional)</span>
    <input id="blockMessage" class="round" type="text" maxlength="150">
    <br>
  </div>
</div>
<dbm-checkbox id="doAlert" label="Send Alert"></dbm-checkbox>
<div id="alertWrap" style="display:none">
  <channel-input dropdownLabel="Alert Channel" selectId="alertChannel" variableContainerId="varNameContainerAlert" variableInputId="alertVarName"></channel-input>
  <br><br><br>
</div>
<div id="timeoutOuter">
  <dbm-checkbox id="doTimeout" label="Timeout Member"></dbm-checkbox>
  <div id="timeoutWrap" style="display:none">
    <span class="dbminputlabel">Timeout Duration (seconds, max 2419200)</span>
    <input id="timeoutSeconds" class="round" type="text" value="600" placeholder="600">
    <br>
  </div>
</div>
<div id="blockMemberWrap" style="display:none">
  <dbm-checkbox id="doBlockMember" label="Block Member Interaction" checked></dbm-checkbox>
</div>
<span class="dbminputlabel">Exempt Role IDs (comma-separated)</span>
<input id="exemptRoles" class="round" type="text" placeholder="123, 456">
<br>
<span class="dbminputlabel">Exempt Channel IDs (comma-separated)</span>
<input id="exemptChannels" class="round" type="text" placeholder="123, 456">
<br>
<store-in-variable dropdownLabel="Store In" selectId="storage" variableContainerId="varNameContainer2" variableInputId="varName2"></store-in-variable>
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
      const type = document.getElementById("triggerType")?.value || "1";
      setVis("keywordWrap", type === "1" || type === "6");
      setVis("presetWrap", type === "4");
      setVis("mentionWrap", type === "5");
      setVis("blockWrap", type !== "6");
      setVis("timeoutOuter", type === "1" || type === "4" || type === "5");
      setVis("blockMemberWrap", type === "6");
      setVis("blockMsgWrap", type !== "6" && checked("doBlock"));
      setVis("alertWrap", checked("doAlert"));
      setVis("timeoutWrap", checked("doTimeout"));
    }
    function bind(id) {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("change", toggle);
      el.querySelector("input")?.addEventListener("change", toggle);
    }
    document.getElementById("triggerType")?.addEventListener("change", toggle);
    bind("doBlock");
    bind("doAlert");
    bind("doTimeout");
    toggle();
  },

  async action(cache) {
    const data = cache.actions[cache.index];
    const {
      AutoModerationActionType,
      AutoModerationRuleTriggerType,
    } = require("discord.js");
    const server = await this.getServerFromData(
      data.server,
      data.varName,
      cache,
    );
    const built = buildTrigger(data, cache, this);
    const isProfile =
      built.triggerType === AutoModerationRuleTriggerType.MemberProfile;
    const canTimeout =
      built.triggerType === AutoModerationRuleTriggerType.Keyword ||
      built.triggerType === AutoModerationRuleTriggerType.KeywordPreset ||
      built.triggerType === AutoModerationRuleTriggerType.MentionSpam;
    const doBlock =
      !isProfile && data.doBlock !== false && data.doBlock !== "false";
    const doAlert = isOn(data.doAlert);
    const doTimeout = canTimeout && isOn(data.doTimeout);
    const doBlockMember = isProfile && isOn(data.doBlockMember);
    const actions = [];
    if (doBlock) {
      const customMessage = this.evalMessage(data.blockMessage, cache);
      actions.push({
        type: AutoModerationActionType.BlockMessage,
        metadata: customMessage
          ? { customMessage: customMessage.slice(0, 150) }
          : undefined,
      });
    }
    if (doAlert) {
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
    if (doTimeout) {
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
    if (doBlockMember) {
      actions.push({
        type: AutoModerationActionType.BlockMemberInteraction,
      });
    }
    if (!actions.length) {
      this.displayError(
        data,
        cache,
        new Error("Select at least one action."),
      );
      this.callNextAction(cache);
      return;
    }
    if (
      (built.triggerType === AutoModerationRuleTriggerType.Keyword ||
        built.triggerType === AutoModerationRuleTriggerType.MemberProfile) &&
      !built.keywords.length &&
      !built.regexPatterns.length
    ) {
      this.displayError(
        data,
        cache,
        new Error("Provide at least one keyword or regex pattern."),
      );
      this.callNextAction(cache);
      return;
    }
    if (
      built.triggerType === AutoModerationRuleTriggerType.KeywordPreset &&
      !built.triggerMetadata.presets?.length
    ) {
      this.displayError(
        data,
        cache,
        new Error("Select at least one keyword preset."),
      );
      this.callNextAction(cache);
      return;
    }
    try {
      const rule = await server.autoModerationRules.create({
        name: this.evalMessage(data.ruleName, cache),
        eventType: built.eventType,
        triggerType: built.triggerType,
        triggerMetadata: built.triggerMetadata,
        actions,
        enabled: true,
        exemptRoles: parseIds(this.evalMessage(data.exemptRoles, cache)),
        exemptChannels: parseIds(
          this.evalMessage(data.exemptChannels, cache),
        ),
      });
      this.storeValue(
        rule,
        parseInt(data.storage, 10),
        this.evalMessage(data.varName2, cache),
        cache,
      );
    } catch (err) {
      this.displayError(data, cache, err);
    }
    this.callNextAction(cache);
  },

  mod() {},
};
