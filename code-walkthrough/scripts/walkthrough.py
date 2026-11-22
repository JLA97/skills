#!/usr/bin/env python3
"""Bind model-authored flow diagrams to repo snapshots and render an offline viewer."""

import argparse
import difflib
import hashlib
import html
import io
import json
import os
from pathlib import Path, PurePosixPath
import re
import subprocess
import sys
import tempfile
import tokenize


ASSETS = Path(__file__).resolve().parents[1] / "assets"
COMMIT = re.compile(r"(?:[0-9a-f]{40}|[0-9a-f]{64})\Z")
ID = re.compile(r"[A-Za-z0-9_.-]+\Z")
WORKTREE = "worktree"


class WalkthroughError(Exception):
    pass


def git(root, *arguments):
    result = subprocess.run(
        ["git", "--literal-pathspecs", "-C", str(root), *arguments],
        capture_output=True,
        check=False,
    )
    if result.returncode:
        message = result.stderr.decode("utf-8", errors="replace").strip()
        raise WalkthroughError(message or f"git {arguments[0]} failed ({result.returncode})")
    return result.stdout


def source_path(value, where):
    if (
        not isinstance(value, str)
        or not value
        or "\\" in value
        or any(ord(char) < 32 or ord(char) == 127 for char in value)
        or any(part in {"", ".", "..", ".git"} for part in value.split("/"))
    ):
        raise WalkthroughError(f"{where} requires a repository-relative path")
    return value


def decode_lines(raw, filename):
    try:
        encoding = "utf-8-sig"
        if PurePosixPath(filename).suffix in {".py", ".pyi"}:
            encoding, _ = tokenize.detect_encoding(io.BytesIO(raw).readline)
        source = raw.decode(encoding).replace("\r\n", "\n").replace("\r", "\n")
    except (SyntaxError, UnicodeError, LookupError) as error:
        raise WalkthroughError(f"{filename}: cannot decode source ({error})") from error
    if "\x00" in source:
        raise WalkthroughError(f"{filename}: the cited source must be a text file")
    return (source[:-1] if source.endswith("\n") else source).split("\n") if source else []


class Repository:
    def __init__(self, directory, head, base=None):
        self.root = Path(directory).resolve(strict=True)
        if not self.root.is_dir():
            raise WalkthroughError(f"{self.root}: expected a directory")
        if base is not None or head != WORKTREE:
            self.root = Path(os.fsdecode(git(self.root, "rev-parse", "--show-toplevel").rstrip(b"\n")))
        if base is not None and head == WORKTREE:
            raise WalkthroughError("a change report requires two commits; use --head HEAD or a branch name")
        self.head = head if head == WORKTREE else self.resolve(head)
        self.base = self.resolve(base) if base is not None else None
        self.sources = {}

    def resolve(self, revision):
        if not isinstance(revision, str) or not revision or "\x00" in revision:
            raise WalkthroughError("expected a Git revision")
        return git(self.root, "rev-parse", "--verify", "--end-of-options", revision + "^{commit}").decode().strip()

    def read(self, side, filename):
        snapshot = self.head if side == "head" else self.base
        key = (snapshot, filename)
        if key in self.sources:
            return self.sources[key]
        if snapshot == WORKTREE:
            candidate = (self.root / filename).resolve(strict=True)
            if (
                not candidate.is_relative_to(self.root)
                or ".git" in candidate.relative_to(self.root).parts
                or not candidate.is_file()
            ):
                raise WalkthroughError(f"{filename}: expected a file inside {self.root}")
            raw = candidate.read_bytes()
        else:
            raw = git(self.root, "cat-file", "blob", f"{snapshot}:{filename}")
        value = (decode_lines(raw, filename), hashlib.sha256(raw).hexdigest())
        self.sources[key] = value
        return value

    def changes(self):
        if self.base is None:
            return []
        raw = git(
            self.root, "diff", "--name-status", "-z", "--find-renames",
            "--no-ext-diff", self.base, self.head, "--",
        ).decode("utf-8")
        fields = iter(raw.rstrip("\0").split("\0")) if raw else iter(())
        changes = []
        for status in fields:
            filename = next(fields)
            kind = status[0]
            before = filename if kind != "A" else None
            after = next(fields) if kind in {"R", "C"} else filename if kind != "D" else None
            changes.append({"status": status, "before": before, "after": after})
        return changes

    def context(self):
        return {"repo": str(self.root), "head": self.head, "base": self.base, "changes": self.changes()}


def read_mapping(value, where):
    if not isinstance(value, dict):
        raise WalkthroughError(f"{where} must be an object")
    return value


def read_list(value, where):
    if not isinstance(value, list):
        raise WalkthroughError(f"{where} must be an array")
    return value


def read_text(value, where, required=True):
    if not isinstance(value, str) or (required and not value.strip()):
        raise WalkthroughError(f"{where} must be {'non-empty ' if required else ''}text")
    return value.strip()


def read_id(value, where):
    if not isinstance(value, str) or not ID.fullmatch(value):
        raise WalkthroughError(f"{where} needs an ID with letters, digits, dots, underscores, or hyphens")
    return value


def read_revision(value, where, allow_worktree=False):
    value = read_text(value, where)
    if not COMMIT.fullmatch(value) and not (allow_worktree and value == WORKTREE):
        raise WalkthroughError(f"{where} must use a full commit ID from context" + (" or worktree" if allow_worktree else ""))
    return value


def read_source(item, where, repo, references):
    item = read_mapping(item, where)
    side = item.get("side", "head")
    if side not in ("head", "base") or (side == "base" and repo.base is None):
        raise WalkthroughError(f"{where}.side must specify an available version")
    filename = source_path(item.get("path"), where)
    start = item.get("start")
    end = item.get("end", start)
    if type(start) is not int or type(end) is not int or not 1 <= start <= end:
        raise WalkthroughError(f"{where} requires 1-based inclusive start/end lines")
    anchor = read_text(item.get("anchor"), f"{where}.anchor")
    try:
        lines, digest = repo.read(side, filename)
    except (OSError, WalkthroughError) as error:
        raise WalkthroughError(f"{where} ({side}:{filename}): {error}") from error
    if end > len(lines):
        raise WalkthroughError(f"{where} ({side}:{filename}): line {end} exceeds {len(lines)} lines")
    matching_lines = [index + start for index, line in enumerate(lines[start - 1:end]) if line.strip() == anchor]
    if len(matching_lines) != 1:
        detail = "does not match" if not matching_lines else "matches more than one line"
        raise WalkthroughError(f"{where} ({side}:{filename}:{start}-{end}): anchor {detail}; reread or narrow the range")
    key = (side, filename, start, end, matching_lines[0])
    if key not in references:
        first = max(1, start - 3)
        references[key] = {
            "id": f"ref-{len(references) + 1}",
            "side": side, "path": filename, "start": start, "end": end,
            "line": matching_lines[0], "first": first,
            "lines": lines[first - 1:end + 3], "digest": digest,
        }
    return references[key]["id"]


def read_elements(data, kind, repo, references):
    elements = {}
    for index, item in enumerate(read_list(data, kind)):
        where = f"{kind}[{index}]"
        item = read_mapping(item, where)
        item_id = read_id(item.get("id"), f"{where}.id")
        if item_id in elements:
            raise WalkthroughError(f"{where}: duplicate ID {item_id!r}")
        detail = read_text(item.get("detail", ""), f"{where}.detail", required=False)
        status = item.get("status", "source")
        if status not in ("source", "unresolved") or (status == "unresolved" and not detail):
            raise WalkthroughError(f"{where} needs status source or unresolved, with detail for unresolved items")
        evidence = read_list(item.get("sources", []), f"{where}.sources")
        if status == "source" and not evidence:
            raise WalkthroughError(f"{where}: add a source or describe the unresolved claim")
        entry = {
            "id": item_id, "label": read_text(item.get("label"), f"{where}.label"),
            "detail": detail, "status": status, "refs": list(dict.fromkeys(
                read_source(ref, f"{where}.sources[{i}]", repo, references)
                for i, ref in enumerate(evidence)
            )),
        }
        if kind == "edges":
            for field in ("from", "to"):
                entry[field] = read_id(item.get(field), f"{where}.{field}")
        elements[item_id] = entry
    return elements


def read_paths(value, nodes, edges):
    paths = {}
    for index, path in enumerate(read_list(value, "paths")):
        where = f"paths[{index}]"
        path = read_mapping(path, where)
        path_id = read_id(path.get("id"), f"{where}.id")
        if path_id in paths:
            raise WalkthroughError(f"{where}: duplicate ID {path_id!r}")
        start = read_id(path.get("start"), f"{where}.start")
        if start not in nodes:
            raise WalkthroughError(f"{where}: unknown start node {start!r}")
        current = start
        edge_ids = read_list(path.get("edges", []), f"{where}.edges")
        for edge_id in edge_ids:
            edge = edges.get(read_id(edge_id, f"{where}.edges"))
            if edge is None or edge["from"] != current:
                raise WalkthroughError(f"{where}: {edge_id!r} must be an edge leaving {current!r}")
            current = edge["to"]
        paths[path_id] = {
            "id": path_id, "label": read_text(path.get("label"), f"{where}.label"),
            "detail": read_text(path.get("detail", ""), f"{where}.detail", required=False),
            "start": start, "edges": edge_ids,
        }
    return list(paths.values())


def selected_diffs(repo, references):
    selected = {(entry["side"], entry["path"]) for entry in references.values()}
    diffs = []
    for change in repo.changes():
        before, after = change["before"], change["after"]
        if ("base", before) not in selected and ("head", after) not in selected:
            continue
        for name in (before, after):
            if name is not None:
                source_path(name, "changed file")
        old_lines, old_digest = repo.read("base", before) if before else ([], None)
        new_lines, new_digest = repo.read("head", after) if after else ([], None)
        patch = list(difflib.unified_diff(
            old_lines, new_lines, f"base/{before}" if before else "/dev/null",
            f"head/{after}" if after else "/dev/null", lineterm="",
        ))
        diffs.append({**change, "patch": patch, "bytes_changed": old_digest != new_digest})
    return diffs


def selected_files(repo, references, diffs):
    groups = {}
    paired = set()
    for diff in diffs:
        versions = {
            side: filename
            for side, filename in (("base", diff["before"]), ("head", diff["after"]))
            if filename is not None
        }
        groups[diff["after"] or diff["before"]] = versions
        paired.update(versions.items())
    for ref in references.values():
        side, filename = ref["side"], ref["path"]
        if (side, filename) not in paired:
            groups.setdefault(filename, {})[side] = filename

    files = []
    for filename, versions in sorted(groups.items()):
        documents = {}
        for side, source in versions.items():
            lines, digest = repo.read(side, source)
            documents[side] = {"path": source, "lines": lines, "digest": digest}
        files.append({"path": filename, "versions": documents})
    return files


def validate_default_coverage(path, nodes, edges, references, files):
    visible_nodes, visible_edges = nodes.values(), edges.values()
    if path is not None:
        visible_edges = [edges[edge_id] for edge_id in path["edges"]]
        node_ids = {path["start"]}
        for edge in visible_edges:
            node_ids.update((edge["from"], edge["to"]))
        visible_nodes = [nodes[node_id] for node_id in node_ids]

    locations = {ref["id"]: (ref["side"], ref["path"]) for ref in references.values()}
    linked = {
        locations[item["refs"][0]]
        for item in [*visible_nodes, *visible_edges]
        if item["refs"]
    }
    missing = [
        file["path"] for file in files
        if not any((side, source["path"]) in linked for side, source in file["versions"].items())
    ]
    if missing:
        names = ", ".join(repr(filename) for filename in missing)
        raise WalkthroughError(
            f"default graph has no direct source link for {names}. "
            "Use each file as the first source of a visible node or transition. "
            "Set default_path to null if its step is on another path."
        )


def compile_report(manifest, repo):
    references = {}
    nodes = read_elements(manifest.get("nodes"), "nodes", repo, references)
    if not nodes:
        raise WalkthroughError("nodes must contain at least one step")
    edges = read_elements(manifest.get("edges", []), "edges", repo, references)
    for edge in edges.values():
        for field in ("from", "to"):
            if edge[field] not in nodes:
                raise WalkthroughError(f"edge {edge['id']!r}: unknown {field} node {edge[field]!r}")
    if not references:
        raise WalkthroughError("at least one source reference is needed to build a walkthrough")
    paths = read_paths(manifest.get("paths", []), nodes, edges)
    default_path = manifest.get("default_path", paths[0]["id"] if paths else None)
    initial = None
    if default_path is not None:
        default_path = read_id(default_path, "default_path")
        initial = next((path for path in paths if path["id"] == default_path), None)
        if initial is None:
            raise WalkthroughError(f"default_path references unknown path {default_path!r}")
    diffs = selected_diffs(repo, references)
    files = selected_files(repo, references, diffs)
    validate_default_coverage(initial, nodes, edges, references, files)
    return {
        **{field: read_text(manifest.get(field), field) for field in ("title", "question", "summary")},
        "project": repo.root.name, "head": repo.head, "base": repo.base,
        "nodes": list(nodes.values()), "edges": list(edges.values()),
        "paths": paths, "default_path": default_path,
        "refs": list(references.values()), "diffs": diffs,
        "files": files,
    }


def render_html(report):
    slots = {
        "TITLE": html.escape(report["title"]),
        "STYLE": (ASSETS / "viewer.css").read_text(encoding="utf-8"),
        "SCRIPT": (ASSETS / "viewer.js").read_text(encoding="utf-8"),
        "DATA": json.dumps(report, ensure_ascii=True, separators=(",", ":")).replace("<", r"\u003c"),
    }
    template = (ASSETS / "viewer.html").read_text(encoding="utf-8")
    return re.sub(r"%%([A-Z]+)%%", lambda match: slots[match.group(1)], template)


def write_report(output, body):
    output = Path(output).absolute()
    if output.suffix.lower() != ".html":
        raise WalkthroughError("--output must end in .html")
    output.parent.mkdir(parents=True, exist_ok=True)
    temporary = None
    try:
        with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=output.parent, delete=False) as file:
            temporary = Path(file.name)
            file.write(body)
        temporary.replace(output)
    finally:
        if temporary is not None:
            temporary.unlink(missing_ok=True)
    return output


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    context = commands.add_parser("context", help="resolve snapshots and list changed files")
    context.add_argument("--repo", required=True, type=Path)
    context.add_argument("--base", help="baseline revision for a comparison")
    context.add_argument("--head", help="target revision, or worktree for current code")
    render = commands.add_parser("render", help="validate and render a model-authored walkthrough")
    render.add_argument("--repo", required=True, type=Path)
    render.add_argument("--manifest", required=True, type=Path)
    render.add_argument("--output", required=True, type=Path)
    args = parser.parse_args(argv)
    try:
        if args.command == "context":
            head = args.head or ("HEAD" if args.base is not None else WORKTREE)
            result = Repository(args.repo, head, args.base).context()
        else:
            manifest = read_mapping(json.loads(args.manifest.read_text(encoding="utf-8")), "manifest")
            head = read_revision(manifest.get("head"), "head", allow_worktree=True)
            base = read_revision(manifest["base"], "base") if manifest.get("base") is not None else None
            report = compile_report(manifest, Repository(args.repo, head, base))
            target = write_report(args.output, render_html(report))
            result = {
                "output": str(target), "nodes": len(report["nodes"]), "edges": len(report["edges"]),
                "source_references": len(report["refs"]), "paths": len(report["paths"]),
                "diff_files": len(report["diffs"]),
            }
    except (WalkthroughError, OSError, ValueError) as error:
        print(f"walkthrough: {error}", file=sys.stderr)
        return 2
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
