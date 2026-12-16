#!/usr/bin/env python3
"""Assemble WESTHAVEN RIDGE LLC static pages from shared partials."""
import json, pathlib, datetime
ROOT = pathlib.Path(__file__).parent / "site"
DOMAIN = "https://www.westhavenridge.com"
EMAIL = "supportwhrllc@gmail.com"
ICONS = (ROOT / "partials-icons.html").read_text()
TODAY = "December 16, 2026"

def head(title, desc, path, extra=""):
    url = DOMAIN + path
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{title}</title>
  <meta name="description" content="{desc}">
  <link rel="canonical" href="{url}">
  <meta name="theme-color" content="#0B1220">
  <meta name="color-scheme" content="light">
  <meta name="robots" content="{'noindex' if path == '/404' else 'index, follow'}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Westhaven Ridge LLC">
  <meta property="og:url" content="{url}">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{desc}">
  <meta property="og:image" content="{DOMAIN}/assets/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Westhaven Ridge LLC — Custom Web Development and E-Commerce Solutions">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
  <link rel="preload" href="/assets/fonts/inter-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/manrope-latin-800-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/style.css">
{extra}</head>"""

def header(active=""):
    items = [("Home", "/#home"), ("About Us", "/#about"), ("Services", "/#services"), ("Solutions", "/#solutions"), ("Our Process", "/#process"), ("Contact", "/#contact")]
    links = "\n".join(f'        <a href="{h}"{" class=\"active\" aria-current=\"page\"" if l == active else ""}>{l}</a>' for l, h in items)
    return f"""<body>
  <a class="skip" href="#main">Skip to content</a>
{ICONS}
  <header class="site-header" id="top">
    <div class="container header-inner">
      <a class="brand" href="/" aria-label="Westhaven Ridge, home">
        <img src="/assets/logo.svg" alt="" width="38" height="38">
        <span class="brand-name">WESTHAVEN RIDGE<small>WEB DEVELOPMENT</small></span>
      </a>
      <button class="nav-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="site-nav"><span></span><span></span><span></span></button>
      <nav class="nav" id="site-nav" aria-label="Main">
{links}
        <a href="/#contact" class="btn btn-primary" data-quote>Request a Quote</a>
      </nav>
    </div>
  </header>
"""

FOOTER = f"""
  <footer class="site-footer">
    <div class="container">
      <div class="foot-grid">
        <div class="foot-brand">
          <a class="brand" href="/" aria-label="Westhaven Ridge, home"><img src="/assets/logo.svg" alt="" width="38" height="38"><span class="brand-name">WESTHAVEN RIDGE<small>WEB DEVELOPMENT</small></span></a>
          <p>Custom website development, e-commerce solutions and web applications for individual and business clients.</p>
        </div>
        <div><h2>Company</h2><ul><li><a href="/#about">About Us</a></li><li><a href="/#process">Our Process</a></li><li><a href="/#portfolio">Demonstrations</a></li><li><a href="/#contact">Contact</a></li></ul></div>
        <div><h2>Services</h2><ul>
          <li><a href="/services#custom-website-development">Website Development</a></li>
          <li><a href="/services#e-commerce-solutions">E-Commerce Solutions</a></li>
          <li><a href="/services#web-application-development">Web Applications</a></li>
          <li><a href="/services#website-maintenance-support">Website Maintenance</a></li>
          <li><a href="/services#ui-ux-design">UI/UX Design</a></li>
          <li><a href="/services#digital-platform-integration">Platform Integrations</a></li></ul></div>
        <div><h2>Legal</h2><ul><li><a href="/privacy">Privacy Policy</a></li><li><a href="/terms">Terms of Use</a></li><li><a href="/cookies">Cookie Policy</a></li><li><a href="/service-terms">Service Terms</a></li></ul></div>
        <div><h2>Business Information</h2>
          <address>WESTHAVEN RIDGE LLC<br>Wyoming, United States<br>525 Randall Ave, Ste 100-1542<br>Cheyenne, WY 82001<br><a href="mailto:{EMAIL}">{EMAIL}</a></address></div>
      </div>
      <div class="foot-bottom">
        <span>Copyright &copy; <span data-year>2026</span> WESTHAVEN RIDGE LLC. All rights reserved.</span>
        <span>A Wyoming limited liability company</span>
      </div>
    </div>
  </footer>

  <div class="cookie" id="cookie" role="region" aria-label="Cookie notice" hidden>
    <p>This website uses only essential browser storage to remember your preferences. It does not use advertising or analytics cookies. See our <a href="/cookies">Cookie Policy</a>.</p>
    <div class="cookie-actions">
      <button type="button" class="btn btn-ghost" data-cookie="reject">Reject</button>
      <button type="button" class="btn btn-primary" data-cookie="accept">Accept</button>
    </div>
  </div>

  <script src="/script.js" defer></script>
</body>
</html>
"""

SERVICES = [
  ("custom-website-development", "Custom Website Development", "Websites"),
  ("e-commerce-solutions", "E-Commerce Solutions", "E-Commerce"),
  ("web-application-development", "Web Application Development", "Web Applications"),
  ("website-maintenance-support", "Website Maintenance & Support", "Maintenance"),
  ("ui-ux-design", "User Interface & Experience Design", "UI/UX Design"),
  ("digital-platform-integration", "Digital Platform Integration", "Integrations"),
]

ORG = {
  "@context": "https://schema.org",
  "@graph": [
    {"@type": "Organization", "@id": DOMAIN + "/#org", "name": "WESTHAVEN RIDGE LLC", "alternateName": "Westhaven Ridge",
     "url": DOMAIN + "/", "logo": DOMAIN + "/assets/apple-touch-icon.png", "email": EMAIL,
     "description": "Custom website development, e-commerce solutions, web application development, website maintenance, user interface design and digital platform integration.",
     "address": {"@type": "PostalAddress", "streetAddress": "525 Randall Ave, Ste 100-1542", "addressLocality": "Cheyenne", "addressRegion": "WY", "postalCode": "82001", "addressCountry": "US"},
     "naics": "541511"},
    {"@type": "WebSite", "@id": DOMAIN + "/#site", "url": DOMAIN + "/", "name": "Westhaven Ridge LLC", "publisher": {"@id": DOMAIN + "/#org"}},
  ] + [
    {"@type": "Service", "name": name, "serviceType": name, "provider": {"@id": DOMAIN + "/#org"},
     "areaServed": "Worldwide", "url": f"{DOMAIN}/services#{slug}"} for slug, name, _ in SERVICES
  ],
}
LD = '  <script type="application/ld+json">' + json.dumps(ORG, ensure_ascii=False) + "</script>\n"

def write(name, html):
    (ROOT / name).write_text(html)

# ---------- index ----------
main = (ROOT / "src-index-main.html").read_text()
write("index.html", head("Westhaven Ridge LLC | Custom Web Development & E-Commerce Solutions",
  "Westhaven Ridge LLC provides custom website development, e-commerce solutions, web applications, website maintenance, UI/UX design and digital platform integrations.", "/", LD)
  + header("Home") + '\n  <main id="main">\n' + main + "  </main>\n" + FOOTER)

# ---------- inner page helper ----------
def inner(file, path, title, desc, h1, lead, body, crumb, extra=""):
    hero = f"""    <section class="page-hero">
      <div class="container">
        <p class="crumbs"><a href="/">Home</a> / {crumb}</p>
        <h1>{h1}</h1>
        <p>{lead}</p>
      </div>
    </section>
"""
    write(file, head(title, desc, path, extra) + header() + '\n  <main id="main">\n' + hero + body + "  </main>\n" + FOOTER)

# services page body comes from its own source file
inner("services.html", "/services", "Services | Westhaven Ridge LLC — Web Development & E-Commerce",
  "Custom website development, e-commerce solutions, web application development, website maintenance, UI/UX design and digital platform integration by Westhaven Ridge LLC.",
  "Services Built Around Your Requirements.",
  "Detailed information about each service provided by WESTHAVEN RIDGE LLC: what it includes, what you receive and how the work is organized.",
  (ROOT / "src-services.html").read_text(), "Services", LD)

for f, path, title, h1, lead in [
  ("privacy.html", "/privacy", "Privacy Policy | Westhaven Ridge LLC", "Privacy Policy", "How WESTHAVEN RIDGE LLC collects, uses and protects information submitted through this website."),
  ("terms.html", "/terms", "Terms of Use | Westhaven Ridge LLC", "Terms of Use", "The terms that apply to your use of the WESTHAVEN RIDGE LLC website."),
  ("cookies.html", "/cookies", "Cookie Policy | Westhaven Ridge LLC", "Cookie Policy", "How this website uses browser storage and cookies."),
  ("service-terms.html", "/service-terms", "Service Terms | Westhaven Ridge LLC", "Service Terms", "General terms describing how WESTHAVEN RIDGE LLC engages with clients for development services."),
]:
    body = (ROOT / f"src-{f}").read_text().replace("{TODAY}", TODAY)
    inner(f, path, title, f"{h1} for the WESTHAVEN RIDGE LLC website.", h1, lead,
          '    <section class="section"><div class="container legal">\n' + body + "    </div></section>\n", h1)

# ---------- 404 ----------
write("404.html", head("Page Not Found | Westhaven Ridge LLC", "The page you requested could not be found.", "/404") + header()
  + """
  <main id="main">
    <section class="err-page"><div>
      <p class="big-code">404</p>
      <h1>This page could not be found.</h1>
      <p>The link may be outdated or the address may contain a typo.</p>
      <div class="hero-actions"><a class="btn btn-primary" href="/">Back to home</a><a class="btn btn-outline" href="/#contact">Contact us</a></div>
    </div></section>
  </main>
""" + FOOTER)

# ---------- sitemap / robots ----------
pages = ["/", "/services", "/privacy", "/terms", "/cookies", "/service-terms"]
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(
  f"  <url><loc>{DOMAIN}{p}</loc><lastmod>2026-12-16</lastmod><priority>{'1.0' if p == '/' else '0.8' if p == '/services' else '0.3'}</priority></url>\n" for p in pages) + "</urlset>\n"
write("sitemap.xml", sm)
write("robots.txt", f"User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: {DOMAIN}/sitemap.xml\n")
print("built", [p.name for p in ROOT.glob("*.html") if not p.name.startswith(("src-", "partials"))])
