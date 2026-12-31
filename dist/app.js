const $ = id => document.getElementById(id);
const input = $("input");
const fields = {entity:"Entity",listing:"Listing",state:"State / UT",year:"Year",type:"Type"};
const size = 25;
let rows = [], visible = [], page = 0;

function add(parent, tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  parent.append(node);
  return node;
}

function refresh() {
  const lines = input.value.split(/\r\n?|\n/);
  const count = lines.filter(line => line.trim()).length;
  $("count").textContent = count + (count === 1 ? " identifier" : " identifiers");
  $("lines").textContent = Array.from({length: input.value ? lines.length : 3}, (_,i)=>i+1).join("\n");
  input.onscroll();
  $("error").textContent = "";
  rows = visible = [];
  $("csv").hidden = true;
  for (const key of ["filters","list","pager"]) $(key).replaceChildren();
}

function render() {
  $("list").replaceChildren();
  for (const row of visible.slice(page*size,(page+1)*size)) {
    const card = add($("list"),"article","");
    const header = add(card,"div","");
    header.className = "bar";
    const displayId = row.id.length > 64 ? row.id.slice(0, 64) + "…" : row.id;
    add(header,"code",displayId);
    add(header,"b",row.status).className = row.status.split(" ").pop().toLowerCase();
    add(card,"p","Line " + row.line + (row.duplicate ? " · Duplicate of line " + row.duplicate : "")).className = "row-meta";
    for (const message of row.errors) add(card,"p",message).className = "msg-error";
    for (const message of row.warnings) add(card,"p",message).className = "msg-warning";
    const details = add(card,"dl","");
    for (const [key,label] of Object.entries(fields)) {
      const group = add(details,"div","");
      add(group,"dt",label);
      add(group,"dd",row[key] || "—");
    }
  }
  const pager = $("pager");
  pager.replaceChildren();
  const pages = Math.ceil(visible.length/size);
  if (pages > 1) {
    if (page) { const prev = add(pager,"button","← Previous"); prev.type = "button"; prev.onclick = () => changePage(page-1); }
    add(pager,"span","Page " + (page+1) + " of " + pages);
    if (page+1 < pages) { const next = add(pager,"button","Next →"); next.type = "button"; next.onclick = () => changePage(page+1); }
  }
}

function changePage(index) {
  page = index;
  render();
  $("results").focus();
  $("results").scrollIntoView();
}

$("check").onclick = () => {
  rows = checkBatch(input.value);
  if (!rows.length) {
    $("error").textContent = "Enter at least one CIN or LLPIN, or try sample data.";
    return input.focus();
  }
  $("csv").hidden = false;
  $("filters").replaceChildren();
  for (const status of ["All","Valid","Invalid","Needs review"]) {
    const group = status === "All" ? rows : rows.filter(row => row.status === status);
    if (!group.length) continue;
    const button = add($("filters"),"button",status + " (" + group.length + ")");
    button.type = "button";
    button.onclick = () => {
      for (const tab of $("filters").children) {
        tab.classList.toggle("active",tab === button);
        tab.setAttribute("aria-pressed",String(tab === button));
      }
      visible = group;
      $("csv").textContent = "↓ Export CSV (" + visible.length + ")";
      changePage(0);
    };
  }
  $("filters").firstChild.click();
};

function csvCell(value) {
  const text = String(value ?? "");
  const safe = /^[=+@\t\r-]/.test(text) ? "'" + text : text;
  return '"' + safe.replaceAll('"','""') + '"';
}
$("csv").onclick = () => {
  const records = [["Line","Identifier","Format status",...Object.values(fields),"Duplicate of","Notes"]];
  for (const r of visible) records.push([r.line,r.id,r.status,...Object.keys(fields).map(k=>r[k]),r.duplicate,
    [...r.errors,...r.warnings].join(" ")]);
  const csv = records.map(record=>record.map(csvCell).join(",")).join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\uFEFF",csv],{type:"text/csv;charset=utf-8"}));
  link.download = "identifier-results.csv";
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
input.onscroll = () => { $("lines").scrollTop = input.scrollTop; };
input.oninput = refresh;
$("sample").onclick = () => {
  input.value += (input.value ? "\n" : "") + "L17110MH1973PLC019786\nAAA-1234\nU72200TZ2008PTC014173\nAAA-12B4\nU12345ZZ2020PTC123456";
  refresh();
};
$("clear").onclick = () => { input.value = ""; refresh(); input.focus(); };
const dialog = document.querySelector("dialog");
$("help").onclick = () => dialog.showModal();
dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
