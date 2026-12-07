module.exports = {
  name: "Send Giveaway Message",
  section: "Giveaways",

  size() {
    return { width: 780, height: 780 };
  },

  subtitle(data) {
    return `GW ${data.giveawayId || "?"} → message`;
  },

  meta: {
    version: "4.0.0",
    modVersion: "1.1.7",
    preciseCheck: true,
    author: "ItzT0kyooFR",
    help: "https://dbm.t0kyoo.fr",
    authorUrl: "https://github.com/ItzT0kyooFR",
    downloadUrl:
      "https://github.com/ItzT0kyooFR/DBM-Reborn/blob/main/actions/send_giveaway_message.js",
  },

  variableStorage(data, varType) {
    if (parseInt(data.storage, 10) !== varType) return;
    return [data.varName2, "Message"];
  },

  fields: [
    "giveawayId",
    "channel",
    "varName",
    "message",
    "buttons",
    "selectMenus",
    "embeds",
    "endMessage",
    "endEmbeds",
    "endButtons",
    "endSelectMenus",
    "endSendMode",
    "endDisableButtons",
    "noParticipantsMessage",
    "cancelMessage",
    "cancelEmbeds",
    "cancelButtons",
    "cancelSelectMenus",
    "cancelSendMode",
    "cancelDisableButtons",
    "autoUpdate",
    "updateIfLinked",
    "storage",
    "varName2",
    "allowMentionUsers",
    "allowMentionRoles",
    "allowMentionEveryone",
    "suppressNotifications",
  ],

  html() {
    const m = this.meta;
    const mod = `<dbm-mod><info style="opacity: 0.2; transition: opacity 0.3s; font-weight: 900; font-size: 16px; padding: 5px; border-radius: 5px; background: rgba(0, 0, 0, 0.49); border:1px solid rgba(132, 132, 132, 1); position: fixed; bottom: 0; left: 0; z-index: 999999;" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'">Author: <a href="#" style="color:#07f;text-decoration:none;" onclick="require('electron').shell.openExternal('${m.authorUrl}')">${m.author}</a><br>Help: <a href="#" style="color:#07f;text-decoration:none;" onclick="require('electron').shell.openExternal('${m.help}')">click here</a></info><version style="opacity: 0.2; transition: opacity 0.3s; font-weight: 900; font-size: 16px; padding: 5px; border-radius: 5px; background: rgba(0, 0, 0, 0.49); border:1px solid rgba(132, 132, 132, 1); position: fixed; bottom: 0; right: 0; z-index: 999999;" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.2'"><a href="#" style="color:#07f;text-decoration:none;" onclick="require('electron').shell.openExternal('${m.downloadUrl}')">${m.modVersion}</a></version></dbm-mod>`;
    return (
      mod +
      `
<div style="margin-top: -10px;">
  <div style="float: left; width: calc(45% - 8px);">
    <span class="dbminputlabel">Giveaway ID
      <help-icon dialogTitle="Placeholders & Buttons" dialogWidth="480" dialogHeight="300">
        <div style="padding:8px;line-height:1.45;font-size:13px;">
          <b>Placeholders</b><br>
          {prize} {participants} {entrants} {ends} {endsFull} {endsUnix}<br>
            {winnerCount} {winners} {status} {id} {hostedBy} {totalEntries}<br><br>
          <b>Boutons</b> Unique ID: <code>gw:join</code> / <code>gw:leave</code> — mode <b>Persistent</b>
        </div>
      </help-icon>
    </span><br>
    <input id="giveawayId" class="round" type="text" placeholder="tempVars gwid">
  </div>
  <div style="float: right; width: calc(55% - 8px);">
    <send-reply-target-input selectId="channel" variableInputId="varName"></send-reply-target-input>
  </div>
  <br><br><br>
</div>

<tab-system style="margin-top: 20px;">

<tab label="Message" icon="comment">
  <div style="width: 100%; padding: 8px; height: calc(100vh - 290px); overflow: auto; box-sizing: border-box;">
    <textarea id="message" class="dbm_monospace" rows="10" placeholder="Optional content… e.g. Ends {ends} — {participants} entries" style="height: calc(100vh - 370px); width: 100%; white-space: nowrap; box-sizing: border-box;"></textarea>
  </div>
</tab>

<tab label="Embeds" icon="book image">
  <div style="padding: 8px;">
    <dialog-list id="embeds" fields='["title", "url", "color", "useTimestamp", "timestamp", "imageUrl", "thumbUrl", "description", "fields", "author", "authorUrl", "authorIcon", "footerText", "footerIconUrl"]' saveButtonText="Save Embed" dialogTitle="Embed Info" dialogWidth="540" dialogHeight="460" listLabel="Embeds" listStyle="height: calc(100vh - 370px);" itemName="Embed" itemCols="2" itemHeight="80px;" itemTextFunction="glob.formatItemEmbed(data)" itemStyle="text-align: left; line-height: 30px;">
      <div style="padding: 16px 16px 0px 16px;">
        <tab-system>
          <tab label="General" icon="certificate">
            <div style="padding: 8px">
              <div style="float: left; width: calc(50% - 12px);">
                <span class="dbminputlabel">Title</span><br>
                <input id="title" class="round" type="text" placeholder="{prize}">
                <br>
                <span class="dbminputlabel">Color</span><br>
                <input id="color" class="round" type="text" placeholder="#57F287">
              </div>
              <div style="float: right; width: calc(50% - 12px);">
                <span class="dbminputlabel">Title URL</span><br>
                <input id="url" class="round" type="text" placeholder="Leave blank…">
                <br>
                <dbm-checkbox id="useTimestamp" label="Use Timestamp"></dbm-checkbox>
                <input id="timestamp" class="round" type="text" placeholder="Leave blank for current…">
              </div>
              <br><br><br><br><br><br>
              <span class="dbminputlabel">Image URL</span><br>
              <input id="imageUrl" class="round" type="text" placeholder="Leave blank…">
              <br>
              <span class="dbminputlabel">Thumbnail URL</span><br>
              <input id="thumbUrl" class="round" type="text" placeholder="Leave blank…">
            </div>
          </tab>
          <tab label="Description" icon="file image">
            <div style="padding: 8px">
              <textarea id="description" class="dbm_monospace" rows="10" placeholder="Ends {ends}\\nParticipants: {participants}" style="height: calc(100vh - 180px); white-space: nowrap; resize: none;"></textarea>
            </div>
          </tab>
          <tab label="Fields" icon="list">
            <div style="padding: 8px">
              <dialog-list id="fields" fields='["name", "value", "inline"]' saveButtonText="Save Field" dialogTitle="Field Info" dialogWidth="540" dialogHeight="300" listLabel="Fields" listStyle="height: calc(100vh - 190px);" itemName="Field" itemCols="1" itemHeight="30px;" itemTextFunction="data.name + '<br>' + data.value" itemStyle="text-align: left; line-height: 30px;">
                <div style="padding: 16px;">
                  <div style="float: left; width: calc(50% - 12px);">
                    <span class="dbminputlabel">Field Name</span><br>
                    <input id="name" class="round" type="text">
                  </div>
                  <div style="float: right; width: calc(50% - 12px);">
                    <span class="dbminputlabel">Inline?</span><br>
                    <select id="inline" class="round">
                      <option value="true">Yes</option>
                      <option value="false" selected>No</option>
                    </select>
                  </div>
                  <br><br><br><br>
                  <span class="dbminputlabel">Field Value</span><br>
                  <textarea id="value" class="dbm_monospace" rows="8" style="height: calc(100vh - 220px); white-space: nowrap; resize: none;"></textarea>
                </div>
              </dialog-list>
            </div>
          </tab>
          <tab label="Author" icon="user circle">
            <div style="padding: 8px">
              <span class="dbminputlabel">Author Text</span><br>
              <input id="author" class="round" type="text" placeholder="Leave blank…">
              <br>
              <span class="dbminputlabel">Author URL</span><br>
              <input id="authorUrl" class="round" type="text" placeholder="Leave blank…">
              <br>
              <span class="dbminputlabel">Author Icon URL</span><br>
              <input id="authorIcon" class="round" type="text" placeholder="Leave blank…">
            </div>
          </tab>
          <tab label="Footer" icon="map outline">
            <div style="padding: 8px;">
              <span class="dbminputlabel">Footer Icon URL</span><br>
              <input id="footerIconUrl" class="round" type="text" placeholder="Leave blank…">
              <br>
              <span class="dbminputlabel">Footer Text</span><br>
              <textarea id="footerText" class="dbm_monospace" rows="6" placeholder="ID: {id}" style="height: calc(100vh - 240px); white-space: nowrap; resize: none;"></textarea>
            </div>
          </tab>
        </tab-system>
      </div>
    </dialog-list>
  </div>
</tab>

<tab label="Buttons" icon="clone">
  <div style="padding: 8px;">
    <dialog-list id="buttons" fields='["name", "type", "id", "row", "url", "emoji", "disabled", "mode"]' saveButtonText="Save Button" dialogTitle="Button Info" dialogWidth="560" dialogHeight="420" listLabel="Buttons" listStyle="height: calc(100vh - 370px);" itemName="Button" itemCols="4" itemHeight="40px;" itemTextFunction="glob.formatItemButton(data)" itemStyle="text-align: center; line-height: 40px;">
      <div style="padding: 16px;">
        <div style="width: calc(50% - 12px); float: left;">
          <span class="dbminputlabel">Name</span>
          <input id="name" class="round" type="text" placeholder="Join">
          <br>
          <span class="dbminputlabel">Type</span><br>
          <select id="type" class="round">
            <option value="1" selected>Primary</option>
            <option value="2">Secondary</option>
            <option value="3">Success</option>
            <option value="4">Danger</option>
            <option value="5">Link</option>
          </select>
          <br>
          <span class="dbminputlabel">Link URL (type Link)</span>
          <input id="url" class="round" type="text" placeholder="Leave blank…">
          <br>
          <span class="dbminputlabel">Mode</span><br>
          <select id="mode" class="round">
            <option value="PERSISTENT" selected>Persistent</option>
            <option value="MULTI">Multi, Anyone</option>
          </select>
        </div>
        <div style="width: calc(50% - 12px); float: right;">
          <span class="dbminputlabel">Unique ID</span>
          <input id="id" class="round" type="text" placeholder="gw:join or gw:leave">
          <br>
          <span class="dbminputlabel">Action Row (1-5)</span>
          <input id="row" class="round" type="text" placeholder="1">
          <br>
          <span class="dbminputlabel">Emoji</span>
          <input id="emoji" class="round" type="text" placeholder="🎉">
          <br>
          <span class="dbminputlabel">Disabled</span>
          <select id="disabled" class="round">
            <option value="false" selected>Enable</option>
            <option value="true">Disable</option>
          </select>
        </div>
      </div>
    </dialog-list>
  </div>
</tab>

<tab label="Selects" icon="list alternate">
  <div style="padding: 8px;">
    <dialog-list id="selectMenus" fields='["placeholder", "id", "row", "min", "max", "type", "disabled", "options"]' saveButtonText="Save Select" dialogTitle="Select Menu" dialogWidth="520" dialogHeight="520" listLabel="Select Menus" listStyle="height: calc(100vh - 370px);" itemName="Select" itemCols="1" itemHeight="36px;" itemTextFunction="(data.placeholder||data.id||'Select')" itemStyle="text-align: left; line-height: 36px;">
      <div style="padding: 16px;">
        <span class="dbminputlabel">Placeholder</span>
        <input id="placeholder" class="round" type="text">
        <br>
        <span class="dbminputlabel">Unique ID</span>
        <input id="id" class="round" type="text" placeholder="auto">
        <br>
        <span class="dbminputlabel">Type</span>
        <select id="type" class="round">
          <option value="StringSelectMenu" selected>String</option>
          <option value="UserSelectMenu">User</option>
          <option value="RoleSelectMenu">Role</option>
        </select>
        <br>
        <div style="float:left;width:48%;">
          <span class="dbminputlabel">Min</span>
          <input id="min" class="round" type="text" value="1">
        </div>
        <div style="float:right;width:48%;">
          <span class="dbminputlabel">Max</span>
          <input id="max" class="round" type="text" value="1">
        </div>
        <br><br><br>
        <span class="dbminputlabel">Row</span>
        <input id="row" class="round" type="text" placeholder="2">
        <br>
        <span class="dbminputlabel">Disabled</span>
        <select id="disabled" class="round">
          <option value="false" selected>Enable</option>
          <option value="true">Disable</option>
        </select>
        <br>
        <dialog-list id="options" fields='["label","description","value","emoji","default"]' saveButtonText="Save Option" dialogTitle="Option" dialogWidth="360" dialogHeight="360" listLabel="Options" listStyle="height: 160px;" itemName="Option" itemCols="1" itemHeight="22px;" itemTextFunction="data.label" itemStyle="text-align:left;line-height:22px;">
          <div style="padding:12px;">
            <span class="dbminputlabel">Label</span>
            <input id="label" class="round" type="text">
            <br>
            <span class="dbminputlabel">Value</span>
            <input id="value" class="round" type="text">
            <br>
            <span class="dbminputlabel">Description</span>
            <input id="description" class="round" type="text">
            <br>
            <span class="dbminputlabel">Emoji</span>
            <input id="emoji" class="round" type="text">
            <br>
            <span class="dbminputlabel">Default</span>
            <select id="default" class="round">
              <option value="false" selected>No</option>
              <option value="true">Yes</option>
            </select>
          </div>
        </dialog-list>
      </div>
    </dialog-list>
  </div>
</tab>

<tab label="End" icon="flag checkered">
  <div style="padding: 8px 10px 45px 10px; height: calc(100vh - 290px); max-height: calc(100vh - 290px); overflow-y: auto; box-sizing: border-box;">
    <div style="float:left; width: calc(55% - 8px);">
      <span class="dbminputlabel">Send mode</span><br>
      <select id="endSendMode" class="round">
        <option value="edit" selected>Edit linked message</option>
        <option value="new">Send as new message</option>
        <option value="none">Disabled</option>
      </select>
    </div>
    <div style="float:right; width: calc(45% - 8px); padding-top: 18px;">
      <dbm-checkbox id="endDisableButtons" label="Disable gw:join/leave" checked></dbm-checkbox>
    </div>
    <br><br><br>
    <span class="dbminputlabel">Content</span><br>
    <textarea id="endMessage" class="dbm_monospace" rows="3" placeholder="Optional… Congrats {winners}!" style="width:100%;box-sizing:border-box;"></textarea>
    <br>
    <span class="dbminputlabel">No Participants Message</span><br>
    <textarea id="noParticipantsMessage" class="dbm_monospace" rows="3" placeholder="There is no participant here... sad.." style="width:100%;box-sizing:border-box;"></textarea>
    <br>
    <dialog-list id="endEmbeds" fields='["title", "url", "color", "useTimestamp", "timestamp", "imageUrl", "thumbUrl", "description", "fields", "author", "authorUrl", "authorIcon", "footerText", "footerIconUrl"]' saveButtonText="Save Embed" dialogTitle="End Embed" dialogWidth="540" dialogHeight="460" listLabel="End Embeds" listStyle="height: 140px;" itemName="Embed" itemCols="2" itemHeight="60px;" itemTextFunction="glob.formatItemEmbed(data)" itemStyle="text-align: left; line-height: 24px;">
      <div style="padding: 16px;">
        <span class="dbminputlabel">Title</span>
        <input id="title" class="round" type="text" placeholder="Giveaway ended — {prize}">
        <br>
        <span class="dbminputlabel">Color</span>
        <input id="color" class="round" type="text" placeholder="#FEE75C">
        <br>
        <span class="dbminputlabel">Description</span>
        <textarea id="description" class="dbm_monospace" rows="6" placeholder="Winners: {winners}\nParticipants: {participants}" style="width:100%;"></textarea>
        <br>
        <dbm-checkbox id="useTimestamp" label="Use Timestamp"></dbm-checkbox>
        <input id="timestamp" class="round" type="text" style="display:none">
        <input id="url" class="round" type="text" style="display:none">
        <input id="imageUrl" class="round" type="text" style="display:none">
        <input id="thumbUrl" class="round" type="text" style="display:none">
        <input id="author" class="round" type="text" style="display:none">
        <input id="authorUrl" class="round" type="text" style="display:none">
        <input id="authorIcon" class="round" type="text" style="display:none">
        <br>
        <span class="dbminputlabel">Footer text</span>
        <input id="footerText" class="round" type="text" placeholder="ID: {id}">
        <input id="footerIconUrl" class="round" type="text" style="display:none">
        <dialog-list id="fields" fields='["name","value","inline"]' saveButtonText="Save" dialogTitle="Field" dialogWidth="400" dialogHeight="260" listLabel="Fields" listStyle="height:100px;" itemName="Field" itemCols="1" itemHeight="24px;" itemTextFunction="data.name" itemStyle="text-align:left;line-height:24px;">
          <div style="padding:12px;">
            <input id="name" class="round" type="text" placeholder="Name">
            <br>
            <textarea id="value" class="round" rows="3"></textarea>
            <br>
            <select id="inline" class="round"><option value="true">Inline</option><option value="false" selected>Not inline</option></select>
          </div>
        </dialog-list>
      </div>
    </dialog-list>
    <br>
    <dialog-list id="endButtons" fields='["name", "type", "id", "row", "url", "emoji", "disabled", "mode"]' saveButtonText="Save Button" dialogTitle="End Button" dialogWidth="520" dialogHeight="360" listLabel="End Buttons" listStyle="height: 110px;" itemName="Button" itemCols="3" itemHeight="36px;" itemTextFunction="glob.formatItemButton(data)" itemStyle="text-align:center;line-height:36px;">
      <div style="padding: 14px;">
        <input id="name" class="round" type="text" placeholder="Label">
        <br>
        <select id="type" class="round">
          <option value="2" selected>Secondary</option>
          <option value="1">Primary</option>
          <option value="3">Success</option>
          <option value="4">Danger</option>
          <option value="5">Link</option>
        </select>
        <br>
        <input id="id" class="round" type="text" placeholder="custom id">
        <input id="row" class="round" type="text" value="1">
        <input id="url" class="round" type="text">
        <input id="emoji" class="round" type="text">
        <select id="disabled" class="round"><option value="true" selected>Disabled</option><option value="false">Enabled</option></select>
        <select id="mode" class="round"><option value="PERSISTENT" selected>Persistent</option></select>
      </div>
    </dialog-list>
  </div>
</tab>

<tab label="Cancel" icon="ban">
  <div style="padding: 8px 10px 45px 10px; height: calc(100vh - 290px); max-height: calc(100vh - 290px); overflow-y: auto; box-sizing: border-box;">
    <div style="float:left; width: calc(55% - 8px);">
      <span class="dbminputlabel">Send mode</span><br>
      <select id="cancelSendMode" class="round">
        <option value="edit" selected>Edit linked message</option>
        <option value="new">Send as new message</option>
        <option value="none">Disabled</option>
      </select>
    </div>
    <div style="float:right; width: calc(45% - 8px); padding-top: 18px;">
      <dbm-checkbox id="cancelDisableButtons" label="Disable gw:join/leave" checked></dbm-checkbox>
    </div>
    <br><br><br>
    <span class="dbminputlabel">Content</span><br>
    <textarea id="cancelMessage" class="dbm_monospace" rows="3" placeholder="Optional… Giveaway cancelled." style="width:100%;box-sizing:border-box;"></textarea>
    <br>
    <dialog-list id="cancelEmbeds" fields='["title", "url", "color", "useTimestamp", "timestamp", "imageUrl", "thumbUrl", "description", "fields", "author", "authorUrl", "authorIcon", "footerText", "footerIconUrl"]' saveButtonText="Save Embed" dialogTitle="Cancel Embed" dialogWidth="540" dialogHeight="420" listLabel="Cancel Embeds" listStyle="height: 140px;" itemName="Embed" itemCols="2" itemHeight="60px;" itemTextFunction="glob.formatItemEmbed(data)" itemStyle="text-align: left; line-height: 24px;">
      <div style="padding: 16px;">
        <span class="dbminputlabel">Title</span>
        <input id="title" class="round" type="text" placeholder="Giveaway cancelled">
        <br>
        <span class="dbminputlabel">Color</span>
        <input id="color" class="round" type="text" placeholder="#ED4245">
        <br>
        <span class="dbminputlabel">Description</span>
        <textarea id="description" class="dbm_monospace" rows="6" placeholder="This giveaway for **{prize}** was cancelled." style="width:100%;"></textarea>
        <br>
        <dbm-checkbox id="useTimestamp" label="Use Timestamp"></dbm-checkbox>
        <input id="timestamp" class="round" type="text" style="display:none">
        <input id="url" class="round" type="text" style="display:none">
        <input id="imageUrl" class="round" type="text" style="display:none">
        <input id="thumbUrl" class="round" type="text" style="display:none">
        <input id="author" class="round" type="text" style="display:none">
        <input id="authorUrl" class="round" type="text" style="display:none">
        <input id="authorIcon" class="round" type="text" style="display:none">
        <br>
        <span class="dbminputlabel">Footer text</span>
        <input id="footerText" class="round" type="text" placeholder="ID: {id}">
        <input id="footerIconUrl" class="round" type="text" style="display:none">
        <dialog-list id="fields" fields='["name","value","inline"]' saveButtonText="Save" dialogTitle="Field" dialogWidth="400" dialogHeight="260" listLabel="Fields" listStyle="height:100px;" itemName="Field" itemCols="1" itemHeight="24px;" itemTextFunction="data.name" itemStyle="text-align:left;line-height:24px;">
          <div style="padding:12px;">
            <input id="name" class="round" type="text">
            <br>
            <textarea id="value" class="round" rows="3"></textarea>
            <br>
            <select id="inline" class="round"><option value="true">Inline</option><option value="false" selected>Not inline</option></select>
          </div>
        </dialog-list>
      </div>
    </dialog-list>
    <br>
    <dialog-list id="cancelButtons" fields='["name", "type", "id", "row", "url", "emoji", "disabled", "mode"]' saveButtonText="Save Button" dialogTitle="Cancel Button" dialogWidth="520" dialogHeight="360" listLabel="Cancel Buttons" listStyle="height: 110px;" itemName="Button" itemCols="3" itemHeight="36px;" itemTextFunction="glob.formatItemButton(data)" itemStyle="text-align:center;line-height:36px;">
      <div style="padding: 14px;">
        <input id="name" class="round" type="text" placeholder="Label">
        <br>
        <select id="type" class="round">
          <option value="2" selected>Secondary</option>
          <option value="4">Danger</option>
          <option value="5">Link</option>
        </select>
        <br>
        <input id="id" class="round" type="text" placeholder="custom id">
        <input id="row" class="round" type="text" value="1">
        <input id="url" class="round" type="text">
        <input id="emoji" class="round" type="text">
        <select id="disabled" class="round"><option value="true" selected>Disabled</option><option value="false">Enabled</option></select>
        <select id="mode" class="round"><option value="PERSISTENT" selected>Persistent</option></select>
      </div>
    </dialog-list>
  </div>
</tab>

<tab label="Settings" icon="cogs">
  <div style="padding: 12px 12px 45px 12px; height: calc(100vh - 290px); overflow: auto; box-sizing: border-box;">
    <dbm-checkbox id="autoUpdate" label="Auto-update live message on join/leave/…" checked></dbm-checkbox>
    <br>
    <dbm-checkbox id="updateIfLinked" label="If message already linked, edit it instead of sending a new one" checked></dbm-checkbox>
    <br><br>
    <div>
      <dbm-checkbox id="allowMentionUsers" label="Allow Mention Users" checked></dbm-checkbox>
      <dbm-checkbox id="allowMentionRoles" label="Allow Mention Roles" checked></dbm-checkbox>
      <dbm-checkbox id="allowMentionEveryone" label="Allow Mention Everyone" checked></dbm-checkbox>
      <dbm-checkbox id="suppressNotifications" label="Suppress Notifications"></dbm-checkbox>
    </div>
    <br><br>
    <store-in-variable dropdownLabel="Store Message In" allowNone selectId="storage" variableInputId="varName2" variableContainerId="varNameContainer2"></store-in-variable>
  </div>
</tab>

</tab-system>
`
    );
  },

  init() {
    const { glob } = this;
    glob.formatItemButton = function (data) {
      let setcor = "rgb(88,101,242)";
      if (data.type == "2" || data.type == "5") setcor = "rgb(78,80,88)";
      if (data.type == "3") setcor = "rgb(36,128,70)";
      if (data.type == "4") setcor = "rgb(218,55,60)";
      return (
        '<div style="display:inline-block;width:100%;"><div style="width:10px;background:' +
        setcor +
        ';float:left;margin-left:-10px"><br></div><table style="margin-left:10px"><tr><td>' +
        (data.emoji ? data.emoji + " " : "") +
        (data.name || data.id || "Button") +
        "</td></tr></table></div>"
      );
    };
    glob.formatItemEmbed = function (data) {
      const maxLength = 30;
      const desc = data.description || "";
      const firstLine = desc.substring(0, maxLength);
      const secondLine =
        desc.length > maxLength
          ? desc.substring(maxLength, maxLength * 2)
          : "";
      return (
        '<div style="margin-left:-10px; background:' +
        (data.color || "#000") +
        '; float:left; width:10px; overflow:hidden; height:80px;"><br></div>' +
        '<div style="float:left; width:70%; overflow:hidden; margin-left:5px; white-space: normal; line-height: 1.2;"><br><strong>' +
        (data.title || "(embed)") +
        "</strong><br>" +
        firstLine +
        "<br>" +
        secondLine +
        "</div>"
      );
    };
  },

  onSave(data, helpers) {
    data.buttons = data.buttons || [];
    data.selectMenus = data.selectMenus || [];
    data.embeds = data.embeds || [];
    data.endEmbeds = data.endEmbeds || [];
    data.endButtons = data.endButtons || [];
    data.endSelectMenus = data.endSelectMenus || [];
    data.cancelEmbeds = data.cancelEmbeds || [];
    data.cancelButtons = data.cancelButtons || [];
    data.cancelSelectMenus = data.cancelSelectMenus || [];
    const fixButtons = (list) => {
      for (let i = 0; i < list.length; i++) {
        if (!list[i].id) {
          list[i].id =
            "msg-button-" + helpers.generateUUID().substring(0, 7);
        }
        if (!list[i].mode) list[i].mode = "PERSISTENT";
      }
    };
    fixButtons(data.buttons);
    fixButtons(data.endButtons);
    fixButtons(data.cancelButtons);
    for (let i = 0; i < data.selectMenus.length; i++) {
      if (!data.selectMenus[i].id) {
        data.selectMenus[i].id =
          "msg-select-" + helpers.generateUUID().substring(0, 7);
      }
    }
    return data;
  },

  async action(cache) {
    const data = cache.actions[cache.index];
    const DBM = this.getDBM();
    const { Giveaways } = DBM;
    if (!Giveaways?.setMessageTemplate || !Giveaways.refreshMessage) {
      this.displayError(
        data,
        cache,
        new Error("Giveaways Engine message API not loaded"),
      );
      return this.callNextAction(cache);
    }

    const gwId = this.evalMessage(data.giveawayId, cache);
    const g = Giveaways.get(gwId);
    if (!g) {
      this.displayError(data, cache, new Error("Giveaway not found: " + gwId));
      return this.callNextAction(cache);
    }

    const target = await this.getSendReplyTarget(
      parseInt(data.channel, 10),
      this.evalMessage(data.varName, cache),
      cache,
    );
    const channelId =
      target?.id ||
      target?.channel?.id ||
      g.channelId ||
      cache.server?.id ||
      null;

    // Prefer a text-based channel id
    let resolvedChannelId = channelId;
    if (target?.isTextBased?.() || target?.send) {
      resolvedChannelId = target.id;
    } else if (target?.channel?.send) {
      resolvedChannelId = target.channel.id;
    }

    const mkTpl = (message, embeds, buttons, selectMenus) => ({
      message: message || "",
      embeds: Array.isArray(embeds) ? embeds : [],
      buttons: Array.isArray(buttons) ? buttons : [],
      selectMenus: Array.isArray(selectMenus) ? selectMenus : [],
      suppressNotifications: !!data.suppressNotifications,
      allowMentionUsers: data.allowMentionUsers !== false,
      allowMentionRoles: data.allowMentionRoles !== false,
      allowMentionEveryone: data.allowMentionEveryone !== false,
    });

    const template = mkTpl(
      data.message,
      data.embeds,
      data.buttons,
      data.selectMenus,
    );
    const endTemplate = mkTpl(
      data.endMessage,
      data.endEmbeds,
      data.endButtons,
      data.endSelectMenus,
    );
    const cancelTemplate = mkTpl(
      data.cancelMessage,
      data.cancelEmbeds,
      data.cancelButtons,
      data.cancelSelectMenus,
    );

    const autoUpdate =
      data.autoUpdate === true ||
      data.autoUpdate === "true" ||
      data.autoUpdate == null ||
      data.autoUpdate === "";

    const truthy = (v, def = true) => {
      if (v == null || v === "") return def;
      return v === true || v === "true";
    };

    Giveaways.setMessageTemplate(gwId, template, {
      channelId: resolvedChannelId,
      autoUpdate: !!autoUpdate,
      endTemplate,
      cancelTemplate,
      endSendMode: data.endSendMode || "edit",
      cancelSendMode: data.cancelSendMode || "edit",
      endDisableButtons: truthy(data.endDisableButtons, true),
      cancelDisableButtons: truthy(data.cancelDisableButtons, true),
      noParticipantsMessage: this.evalMessage(
        data.noParticipantsMessage || "",
        cache,
      ),
    });

    const updateIfLinked =
      data.updateIfLinked === true ||
      data.updateIfLinked === "true" ||
      data.updateIfLinked == null ||
      data.updateIfLinked === "";

    try {
      const forceNew = !(updateIfLinked && Giveaways.get(gwId)?.messageId);
      const res = await Giveaways.refreshMessage(gwId, {
        channelId: resolvedChannelId,
        forceNew,
      });
      if (!res?.ok) {
        this.displayError(
          data,
          cache,
          new Error("Send Giveaway Message failed: " + (res?.reason || "unknown")),
        );
      } else if (res.message && parseInt(data.storage, 10)) {
        this.storeValue(
          res.message,
          parseInt(data.storage, 10),
          this.evalMessage(data.varName2, cache),
          cache,
        );
      }
    } catch (e) {
      this.displayError(data, cache, e);
    }

    this.callNextAction(cache);
  },

  mod() {},
};
