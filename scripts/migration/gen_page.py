"""Healthy Paws: generate src/pages/<route>.astro from a live Webflow page (petnest template).
Usage (repo root): python -I scripts/migration/gen_page.py <live-file-name-without-.html> [<route>]
  route defaults to the file name with "__" -> "/". Runs _tools/astroize.py (ASTROIZE_KEEP_IX=1,
  --selector main-wrapper), wraps the markup in BaseLayout with the live <title> (titleTemplate="full"),
  meta description and Webflow page id, and points the practice phone's tel links at phoneHref().
"""
import sys, os, re, subprocess, html as H
name = sys.argv[1]
route = sys.argv[2] if len(sys.argv) > 2 else name.replace("__", "/")
live = f"client-docs/live/pages/{name}.html"
s = open(live, encoding="utf8").read()
title = H.unescape(re.search(r"<title>(.*?)</title>", s, re.S).group(1)).strip()
m = re.search(r'<meta content="([^"]*)" name="description"', s)
desc = H.unescape(m.group(1)).strip() if m else ""
wf = re.search(r'data-wf-page="([^"]+)"', s).group(1)
slug = route.replace("/", "-")
env = dict(os.environ, ASTROIZE_KEEP_IX="1")
out = subprocess.run([sys.executable, "-I", "../_tools/astroize.py", live, ".", slug, "--selector", "main-wrapper"], capture_output=True, text=True, encoding="utf8", env=env)
if out.returncode: sys.exit(out.stderr)
a = out.stdout
imports = a.split("---IMPORTS---")[1].split("---BODY---")[0].strip()
body = a.split("---BODY---")[1].strip()
depth = route.count("/") + 1
up = "../" * depth
imports = imports.replace('from "../assets/', f'from "{up}assets/')
body = re.sub(r'href="tel:\s*\(305\)\s*709-6380"', "href={tel}", body)
body = body.replace('href="tel:+13057096380"', "href={tel}")
body = body.replace('src="//cdn.embedly.com', 'src="https://cdn.embedly.com').replace('src="//onboarding.', 'src="https://onboarding.')
h1 = re.search(r"<h1[^>]*>(.*?)</h1>", body, re.S)
crumb = H.unescape(re.sub(r"<[^>]+>|\{[^}]*\}", "", h1.group(1))).strip() if h1 else title
q = lambda v: "{" + __import__("json").dumps(v, ensure_ascii=False) + "}"
head = f'''---
// /{route} — the live Webflow page (div.main-wrapper) converted by webflow-migrations/_tools/astroize.py
// with ASTROIZE_KEEP_IX=1 (Healthy Paws, 2026-11-29; scripts/migration/gen_page.py): markup, copy,
// data-w-id and inline IX start styles are Webflow's; styles/site.css styles it and
// src/scripts/ix2-lite.ts replays the interactions. SEO title/description are live's.
import BaseLayout from "{up}layouts/BaseLayout.astro";
import {{ Image }} from "astro:assets";
import {{ getSiteInfo }} from "{up}lib/data/site";
import {{ phoneHref }} from "{up}lib/utils/phone";
{imports}

const site = await getSiteInfo();
const tel = phoneHref(site);
---

<BaseLayout title={q(title)} titleTemplate="full" description={q(desc)} breadcrumb={q(crumb)} wfPage="{wf}">
'''
dst = f"src/pages/{route}.astro"
os.makedirs(os.path.dirname(dst), exist_ok=True)
open(dst, "w", encoding="utf8").write(head + body + "\n</BaseLayout>\n")
left = sorted(set(re.findall(r'(https?://cdn\.prod\.website-files\.com/[^"\s)&]+|https?://[a-z0-9.-]*webflow\.[a-z]+[^"\s]*)', body)))
forms = re.findall(r'<form [^>]*id="([^"]+)"', body)
print(f"{dst}  h1={crumb!r}  forms={forms}  cdn-left={len(left)}", *left[:5], sep="\n  " if left else " ")
