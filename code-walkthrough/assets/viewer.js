(() => {
  "use strict";
  const report = JSON.parse(document.querySelector("#walkthrough-data").textContent);
  const find = id => document.getElementById(id);
  const nodeKey = id => "node:" + id;
  const edgeKey = id => "edge:" + id;
  const documentKey = (side, path) => side + ":" + path;
  const items = new Map([
    ...report.nodes.map(node => [nodeKey(node.id), node]),
    ...report.edges.map(edge => [edgeKey(edge.id), edge]),
  ]);
  const refs = new Map(report.refs.map(ref => [ref.id, ref]));
  const paths = new Map(report.paths.map(path => [path.id, path]));
  const files = new Map(report.files.map(file => [file.path, file]));
  const fileByDocument = new Map();
  const evidenceByDocument = new Map();
  for (const file of files.values()) {
    for (const [side, source] of Object.entries(file.versions)) {
      fileByDocument.set(documentKey(side, source.path), file);
    }
  }
  for (const [key, item] of items) {
    for (const refId of item.refs) {
      const ref = refs.get(refId);
      const keyForFile = documentKey(ref.side, ref.path);
      if (!evidenceByDocument.has(keyForFile)) evidenceByDocument.set(keyForFile, []);
      evidenceByDocument.get(keyForFile).push({ key, ref });
    }
  }

  const fileButtons = new Map();
  const tree = find("files");
  const pathSelect = find("paths");
  const versionSelect = find("version");
  const graph = find("graph");
  const stepDetail = find("step-detail");
  const code = find("code");
  const diffButton = find("diff-toggle");
  let activePath = report.default_path ?? "";
  let shownKeys = new Set();
  let selected = "";
  let detailOpen = false;
  let activeRef = "";
  let activeFile = report.files[0];
  let side = activeFile.versions.head ? "head" : "base";
  let view = "source";
  let matches = [];
  let renderKey = "";
  let displayedLines = [];
  let highlighted = [];
  let graphWidth = 0;

  function element(tag, className, value) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (value !== undefined) el.textContent = value;
    return el;
  }

  function button(label, key, value) {
    const el = element("button", "", label);
    el.type = "button";
    el.dataset[key] = value;
    return el;
  }

  function option(label, value) {
    const el = element("option", "", label);
    el.value = value;
    return el;
  }

  function svgElement(tag, attrs) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    return el;
  }

  const sideName = value => value === "base" ? "变更前" : report.base ? "变更后" : "源码";
  const basename = name => name.split("/").pop();
  const rangeLabel = ref => ref.start === ref.end ? String(ref.start) : ref.start + "–" + ref.end;

  function buildFileTree() {
    const folders = new Map([["", tree]]);
    for (const filename of files.keys()) {
      const parts = filename.split("/");
      let current = tree;
      let prefix = "";
      for (const directory of parts.slice(0, -1)) {
        prefix += directory + "/";
        if (!folders.has(prefix)) {
          const folder = element("details", "directory");
          folder.open = true;
          const summary = element("summary");
          summary.append(element("span", "", directory));
          const children = element("div", "tree-children");
          folder.append(summary, children);
          current.append(folder);
          folders.set(prefix, children);
        }
        current = folders.get(prefix);
      }
      const control = button(basename(filename), "file", filename);
      control.className = "file";
      control.title = filename;
      current.append(control);
      fileButtons.set(filename, control);
    }
  }

  const NODE = { width: 192, height: 52 };
  const GAP = { x: 22, y: 55 };
  const OFFSET = 23;

  function layers(nodes, edges) {
    const incoming = new Set(edges.map(edge => edge.to));
    const outgoing = new Map(nodes.map(node => [node.id, []]));
    for (const edge of edges) outgoing.get(edge.from).push(edge.to);
    const levels = new Map();
    const groups = [];
    for (const root of [...nodes.filter(node => !incoming.has(node.id)), ...nodes]) {
      if (levels.has(root.id)) continue;
      const queue = [root.id];
      levels.set(root.id, 0);
      for (let i = 0; i < queue.length; i++) {
        const id = queue[i];
        const depth = levels.get(id);
        (groups[depth] ??= []).push(id);
        for (const target of outgoing.get(id)) {
          if (levels.has(target)) continue;
          levels.set(target, depth + 1);
          queue.push(target);
        }
      }
    }
    return groups;
  }

  function drawGraph() {
    const path = paths.get(activePath);
    const edgeIds = path ? new Set(path.edges) : null;
    const edges = report.edges.filter(edge => !edgeIds || edgeIds.has(edge.id));
    const nodeIds = path ? new Set([path.start, ...edges.flatMap(edge => [edge.from, edge.to])]) : null;
    const nodes = report.nodes.filter(node => !nodeIds || nodeIds.has(node.id));
    shownKeys = new Set([...nodes.map(node => nodeKey(node.id)), ...edges.map(edge => edgeKey(edge.id))]);
    find("path-detail").hidden = !path?.detail;
    find("path-detail").textContent = path?.detail ?? "";
    pathSelect.value = activePath;

    const groups = layers(nodes, edges);
    const widest = Math.max(...groups.map(group => group.length));
    graphWidth = graph.clientWidth;
    const fit = Math.floor((graphWidth - OFFSET * 2 - 18 - (widest - 1) * GAP.x) / widest);
    const nodeWidth = Math.min(NODE.width, Math.max(132, fit));
    const innerWidth = widest * (nodeWidth + GAP.x) - GAP.x;
    const boardWidth = innerWidth + OFFSET * 2 + 18;
    const boardHeight = OFFSET * 2 + groups.length * (NODE.height + GAP.y) - GAP.y;
    const board = element("div", "graph-board");
    board.style.width = boardWidth + "px";
    board.style.height = boardHeight + "px";
    const coordinates = new Map();
    groups.forEach((group, row) => {
      const groupWidth = group.length * (nodeWidth + GAP.x) - GAP.x;
      group.forEach((id, column) => coordinates.set(id, {
        x: OFFSET + (innerWidth - groupWidth) / 2 + column * (nodeWidth + GAP.x),
        y: OFFSET + row * (NODE.height + GAP.y),
      }));
    });

    const svg = svgElement("svg", { width: boardWidth, height: boardHeight, "aria-hidden": "true" });
    const defs = svgElement("defs", {});
    const marker = svgElement("marker", {
      id: "arrowhead", viewBox: "0 0 9 8", refX: 8, refY: 4,
      markerWidth: 8, markerHeight: 8, markerUnits: "userSpaceOnUse", orient: "auto",
    });
    marker.append(svgElement("path", { d: "M0 0 L8 4 L0 8 Z", fill: "context-stroke" }));
    defs.append(marker);
    svg.append(defs);
    board.append(svg);

    const exits = new Map(nodes.map(node => [node.id, edges.filter(edge => edge.from === node.id)]));
    const entries = new Map(nodes.map(node => [node.id, edges.filter(edge => edge.to === node.id)]));
    const labels = [];
    let detours = 0;
    for (const edge of edges) {
      const a = coordinates.get(edge.from);
      const b = coordinates.get(edge.to);
      const port = (list, edge) => nodeWidth * (list.indexOf(edge) + 1) / (list.length + 1);
      const x = a.x + port(exits.get(edge.from), edge);
      const endX = b.x + port(entries.get(edge.to), edge);
      const y = a.y + NODE.height;
      const endY = b.y - 2;
      const middle = (y + endY) / 2;
      let curve;
      let labelX = (x + endX) / 2;
      let labelY = middle;
      if (b.y - a.y === NODE.height + GAP.y) {
        curve = ["M", x, y, "C", x, middle, endX, middle, endX, endY];
      } else {
        const rail = boardWidth - 8 - (detours++ % 4) * 8;
        const turn = Math.min(19, GAP.y / 3);
        curve = ["M", x, y, "V", y + turn, "H", rail, "V", endY - turn, "H", endX, "V", endY];
        labelX = (x + rail) / 2;
        labelY = y + turn;
      }
      const d = curve.join(" ");
      const key = edgeKey(edge.id);
      const tone = edge.status === "unresolved" ? " uncertain" : "";
      svg.append(svgElement("path", { d, class: "connector" + tone, "data-connector": key, "marker-end": "url(#arrowhead)" }));
      const hit = svgElement("path", { d, class: "connector-hit", "data-select": key });
      const tip = svgElement("title", {});
      tip.textContent = edge.label;
      hit.append(tip);
      svg.append(hit);
      const control = button(edge.label, "select", key);
      control.className = "graph-edge" + tone;
      control.setAttribute("aria-controls", stepDetail.id);
      control.title = edge.label;
      const labelWidth = Math.min(nodeWidth - 10, edge.label.length * 11 + 14);
      const center = Math.max(labelWidth / 2 + 5, Math.min(boardWidth - labelWidth / 2 - 5, labelX));
      const shifts = [0, 23, -23, 37, -37];
      const shift = shifts.find(delta => {
        const at = labelY + delta;
        const aboveNode = [...coordinates.values()].some(pos =>
          Math.abs(center - (pos.x + nodeWidth / 2)) < (nodeWidth + labelWidth) / 2 + 4 &&
          at > pos.y - 13 && at < pos.y + NODE.height + 13);
        return !aboveNode && at >= 12 && at <= boardHeight - 12 && !labels.some(other =>
          Math.abs(other.x - center) < (other.width + labelWidth) / 2 + 5 && Math.abs(other.y - at) <= 22);
      });
      const at = labelY + (shift ?? 0);
      if (shift === undefined) control.classList.add("sr-only");
      else labels.push({ x: center, y: at, width: labelWidth });
      Object.assign(control.style, { left: center + "px", top: at + "px", maxWidth: labelWidth + "px" });
      board.append(control);
    }

    for (const node of nodes) {
      const pos = coordinates.get(node.id);
      const control = button("", "select", nodeKey(node.id));
      control.className = "graph-node" + (node.status === "unresolved" ? " uncertain" : "");
      control.setAttribute("aria-controls", stepDetail.id);
      control.title = node.label;
      Object.assign(control.style, {
        left: pos.x + "px", top: pos.y + "px", width: nodeWidth + "px", height: NODE.height + "px",
      });
      control.append(element("span", "node-label", node.label));
      if (node.refs.length) control.append(element("span", "node-source", basename(refs.get(node.refs[0]).path)));
      board.append(control);
    }
    find("graph-content").replaceChildren(board);
  }

  function lineMatches(positions) {
    const candidates = [];
    for (const pos of positions) {
      const refsForFile = evidenceByDocument.get(documentKey(pos.side, pos.path)) ?? [];
      for (const candidate of refsForFile) {
        const { ref } = candidate;
        if (ref.start <= pos.line && pos.line <= ref.end) {
          candidates.push({ ...candidate, exact: ref.line === pos.line });
        }
      }
    }
    const exact = candidates.filter(item => item.exact);
    return (exact.length ? exact : candidates)
      .sort((a, b) => Number(b.key === selected) - Number(a.key === selected) ||
        (a.ref.end - a.ref.start) - (b.ref.end - b.ref.start))
      .filter((item, index, array) => array.findIndex(other => other.key === item.key) === index);
  }

  function diffFor(file) {
    return report.diffs.find(diff => (diff.after ?? diff.before) === file.path);
  }

  function codeRows() {
    const source = activeFile.versions[side];
    if (view === "source") return source.lines.map((text, index) => ({
      text, positions: [{ side, path: source.path, line: index + 1 }],
    }));
    const diff = diffFor(activeFile);
    let before = 0;
    let after = 0;
    let hunk = false;
    return diff.patch.map(text => {
      const range = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(text);
      if (range) {
        before = Number(range[1]);
        after = Number(range[2]);
        hunk = true;
        return { text, positions: [], old: "", next: "" };
      }
      const tag = text[0];
      if (!hunk || ![" ", "-", "+"].includes(tag)) return { text, positions: [], old: "", next: "" };
      const old = tag === "+" ? "" : before++;
      const next = tag === "-" ? "" : after++;
      const positions = [];
      if (old) positions.push({ side: "base", path: diff.before, line: old });
      if (next) positions.push({ side: "head", path: diff.after, line: next });
      return { text, positions, old, next, tone: tag === "+" ? "added" : tag === "-" ? "removed" : "" };
    });
  }

  function buildCode() {
    const key = JSON.stringify([activeFile.path, view, view === "source" ? side : null]);
    if (renderKey === key) return;
    renderKey = key;
    code.replaceChildren();
    code.scrollTop = 0;
    code.scrollLeft = 0;
    displayedLines = [];
    highlighted = [];
    const rows = codeRows();
    if (!rows.length) {
      const changed = diffFor(activeFile)?.bytes_changed;
      const message = view === "source" ? "空文件" : changed ? "代码行一致，文件字节有变化。" : "两版代码行一致。";
      code.append(element("p", "plain-message", message));
      return;
    }
    const container = element("div", "code-lines");
    for (const [index, row] of rows.entries()) {
      const mapped = lineMatches(row.positions).length > 0;
      const line = mapped ? button("", "line", String(index)) : element("div");
      line.className = "code-line" + (view === "diff" ? " diff-line" : "");
      if (row.tone) line.classList.add(row.tone);
      const numbers = view === "diff" ? [row.old, row.next] : [row.positions[0].line];
      for (const number of numbers) {
        const gutter = element("span", "line-number", number);
        gutter.setAttribute("aria-hidden", "true");
        line.append(gutter);
      }
      line.append(element("code", "", row.text));
      if (mapped) {
        const position = row.positions.map(pos => sideName(pos.side) + "第 " + pos.line + " 行").join("，");
        line.setAttribute("aria-label", position + " · " + row.text.trim());
      }
      displayedLines.push({ line, positions: row.positions });
      container.append(line);
    }
    code.append(container);
  }

  function updateLocation(ref) {
    const source = activeFile.versions[side];
    const diff = diffFor(activeFile);
    const place = find("file-location");
    const fileLabel = view === "diff" && diff.before && diff.after && diff.before !== diff.after
      ? diff.before + " → " + diff.after : source.path;
    place.textContent = fileLabel + (ref ? ":" + ref.line : "");
    place.title = place.textContent + (report.head === "worktree" ? " · " + source.digest : "");
    diffButton.hidden = !diff;
    diffButton.setAttribute("aria-pressed", String(view === "diff"));
    versionSelect.hidden = Object.keys(activeFile.versions).length < 2;
    versionSelect.replaceChildren(...Object.keys(activeFile.versions).reverse().map(id => option(sideName(id), id)));
    versionSelect.value = side;
  }

  function renderSource(seek) {
    const ref = refs.get(activeRef);
    updateLocation(ref);
    buildCode();
    for (const entry of highlighted) entry.classList.remove("in-range", "at-anchor");
    highlighted = [];
    let anchor;
    if (ref) {
      for (const { line, positions } of displayedLines) {
        const point = positions.find(pos => pos.side === ref.side && pos.path === ref.path);
        if (!point || point.line < ref.start || point.line > ref.end) continue;
        highlighted.push(line);
        line.classList.add("in-range");
        if (point.line === ref.line) {
          line.classList.add("at-anchor");
          anchor = line;
        }
      }
    }
    if (seek && anchor) code.scrollTop = Math.max(0, anchor.offsetTop - 48);
    for (const [name, control] of fileButtons) {
      if (name !== activeFile.path) {
        control.removeAttribute("aria-current");
        continue;
      }
      control.setAttribute("aria-current", "true");
      for (let parent = control.parentElement; parent !== tree; parent = parent.parentElement) {
        if (parent.tagName === "DETAILS") parent.open = true;
      }
    }
  }

  function renderStepDetail(item) {
    stepDetail.hidden = !item || !detailOpen;
    if (stepDetail.hidden) return;
    const uncertainty = item.status === "unresolved" ? " · 待核对" : "";
    find("step-title").textContent = item.label + uncertainty;
    const detail = find("selection-detail");
    detail.hidden = !item.detail;
    detail.textContent = item.detail;
    const references = find("references");
    references.hidden = !item.refs.length;
    references.replaceChildren(...item.refs.map(refId => {
      const ref = refs.get(refId);
      const label = (report.base ? sideName(ref.side) + " · " : "") + ref.path + ":" + rangeLabel(ref);
      const control = button(label, "reference", refId);
      control.setAttribute("aria-pressed", String(refId === activeRef));
      return control;
    }));
    find("line-choices").hidden = matches.length < 2;
    find("line-targets").replaceChildren(...matches.map(match => {
      const control = button(items.get(match.key).label, "match", match.key);
      control.setAttribute("aria-pressed", String(match.key === selected));
      return control;
    }));
  }

  function renderSelection(seek = false) {
    const item = items.get(selected);
    find("selected-step").textContent = item?.label ?? "";
    renderStepDetail(item);
    for (const control of graph.querySelectorAll("button[data-select]")) {
      control.setAttribute("aria-pressed", String(control.dataset.select === selected));
    }
    for (const path of graph.querySelectorAll("[data-connector]")) {
      path.classList.toggle("selected", path.dataset.connector === selected);
    }
    renderSource(seek);
  }

  function choose(key, refId, options = {}) {
    const item = items.get(key);
    if (!item) return;
    if (!shownKeys.has(key)) {
      activePath = "";
      drawGraph();
    }
    const resetDetails = key !== selected || !detailOpen;
    selected = key;
    detailOpen = options.openDetail !== false;
    activeRef = item.refs.includes(refId) ? refId : item.refs[0] ?? "";
    if (!options.keepMatches) matches = [];
    const ref = refs.get(activeRef);
    if (ref) {
      activeFile = fileByDocument.get(documentKey(ref.side, ref.path));
      side = ref.side;
      if (!options.keepView || !diffFor(activeFile)) view = "source";
    }
    renderSelection(options.seek !== false);
    if (resetDetails) stepDetail.scrollTop = 0;
    if (options.reveal) {
      const control = [...graph.querySelectorAll("button[data-select]")].find(el => el.dataset.select === key);
      if (control && !control.classList.contains("sr-only")) {
        control.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    }
  }

  function selectDocument(file, version) {
    activeFile = file;
    side = version;
    view = "source";
    matches = [];
    const source = file.versions[version];
    activeRef = items.get(selected)?.refs.find(id => {
      const ref = refs.get(id);
      return ref.side === version && ref.path === source.path;
    }) ?? "";
    if (!activeRef) selected = "";
    renderSelection(Boolean(activeRef));
  }

  function closeStepDetail() {
    const restoreFocus = stepDetail.contains(document.activeElement);
    detailOpen = false;
    stepDetail.hidden = true;
    if (restoreFocus) graph.focus({ preventScroll: true });
  }

  find("close-step").addEventListener("click", closeStepDetail);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !stepDetail.hidden) closeStepDetail();
  });

  document.addEventListener("click", event => {
    const target = event.target.closest("[data-file], [data-select], [data-reference], [data-line], [data-match], #diff-toggle");
    if (!target) return;
    const { file, select, reference, line, match } = target.dataset;
    if (file) {
      const document = files.get(file);
      selectDocument(document, document.versions.head ? "head" : "base");
    } else if (select) {
      choose(select, undefined, { reveal: true });
    } else if (reference) {
      choose(selected, reference);
      if (event.detail === 0) {
        [...find("references").querySelectorAll("button")].find(button => button.dataset.reference === reference)?.focus();
      }
    } else if (line !== undefined) {
      matches = lineMatches(displayedLines[Number(line)].positions);
      const chosen = matches[0];
      choose(chosen.key, chosen.ref.id, { keepMatches: true, keepView: true, seek: false, reveal: true });
      if (event.detail === 0) code.querySelector("[data-line='" + line + "']")?.focus();
    } else if (match) {
      choose(match, matches.find(item => item.key === match).ref.id, {
        keepMatches: true, keepView: true, seek: false, reveal: true,
      });
      if (event.detail === 0) {
        [...find("line-targets").querySelectorAll("button")].find(button => button.dataset.match === match)?.focus();
      }
    } else {
      view = view === "source" ? "diff" : "source";
      renderSelection(true);
    }
  });

  versionSelect.addEventListener("change", () => selectDocument(activeFile, versionSelect.value));
  pathSelect.addEventListener("change", () => {
    activePath = pathSelect.value;
    drawGraph();
    const start = paths.get(activePath)?.start;
    if (start) choose(nodeKey(start), undefined, { openDetail: false });
    else {
      matches = [];
      renderSelection();
    }
  });

  find("title").textContent = report.title;
  const question = report.title === report.question ? "" : report.question;
  find("title").title = question ? report.title + "\n" + question : report.title;
  find("question").textContent = question;
  find("summary").textContent = report.summary;
  find("project").textContent = report.project;
  const short = value => value.slice(0, 9);
  find("revision").textContent = report.base ? short(report.base) + " → " + short(report.head)
    : report.head === "worktree" ? "工作区快照" : short(report.head);
  find("revision").title = [report.base, report.head].filter(Boolean).join(" → ");
  if (report.paths.length) {
    pathSelect.hidden = false;
    pathSelect.append(option("全部路径", ""), ...report.paths.map(path => option(path.label, path.id)));
  }
  buildFileTree();
  drawGraph();
  choose(nodeKey(paths.get(activePath)?.start ?? report.nodes[0].id), undefined, { openDetail: false });
  new ResizeObserver(() => {
    if (graph.clientWidth !== graphWidth) {
      drawGraph();
      renderSelection();
    }
  }).observe(graph);
})();
