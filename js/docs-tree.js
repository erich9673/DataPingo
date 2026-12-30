/* ── Documentation page tree ──────────────────────────────────────────────────
   One manifest, rendered into every doc page: the left-hand tree, the
   breadcrumbs, the child-page cards on a parent, and prev/next along the
   bottom. Before this, the page list was hand-written markup duplicated
   verbatim in fifteen files — identical down to the byte, which is another way
   of saying fifteen places to forget when a page moves.

   Adding a page means adding one line below. Nothing else.

   Every app has the same shape (Eric, 2026-12-29). "Get started" is the only
   guide split into pages, one per step (`children`). "Before you start" and
   "App technical information" are one page each: their entries are `sections`,
   which jump to a heading on that page. A section's title must match its h2,
   because the menu marks the one being read by that text.

   Depth is capped at two on purpose (a top-level page, optionally with
   children). Appfire and Ricksoft both stop there, and a third level in a
   220px rail stops being a tree and starts being a wall.
   ────────────────────────────────────────────────────────────────────────── */
(function () {
  const DOCS_ROOT = '/resources/documentation';

  const TREE = {
    bulkcomments: {
      product: 'Bulk Comments for Jira',
      root: DOCS_ROOT + '/bulkcomments',
      pages: [
        { path: '', title: 'Documentation home', hidden: true },
        {
          path: 'before-you-start', title: 'Before you start',
          blurb: 'Installing it, where to open it, and what the app does.',
          sections: [
            { hash: 'installation', title: 'Installation', blurb: 'Installing on Jira Cloud, and uninstalling.' },
            { hash: 'where-to-open', title: 'Where to open it', blurb: 'The four ways into the app, and what each one does differently.' },
            { hash: 'about-the-app', title: 'About the app', blurb: 'What it does, the words it uses, keyboard and screen readers, and what is remembered.' }
          ]
        },
        {
          path: 'guide', title: 'Get started',
          blurb: 'Open the app, pick issues, write a comment on each, send the batch.',
          children: [
            { path: 'guide/step-1-select-issues', title: 'Step 1 \u2014 Select', blurb: 'Search, filter and sort the list, then pick up to 25 issues.' },
            { path: 'guide/step-2-write-comments', title: 'Step 2 \u2014 Comment', blurb: 'The cards, the details panel, and the controls that act on the whole batch.' },
            { path: 'guide/comment-editor', title: 'The comment editor', blurb: 'Every format and shortcut, tables, code, mentions and attachments.' },
            { path: 'guide/step-3-send-the-batch', title: 'Step 3 \u2014 Send', blurb: 'The check before anything posts, and what each result row means.' },
            { path: 'guide/service-management', title: 'Jira Service Management and Customer Service Management', blurb: 'Choosing the audience, sending both a reply and a note, and the batch controls that only requests have.' }
          ]
        },
        { path: 'admin', title: 'Admin guide', blurb: 'The Jira settings and space permissions that govern what the app can do.' },
        {
          path: 'technical', title: 'App technical information',
          blurb: 'Scopes, data handling, where it runs, and every ceiling it enforces.',
          sections: [
            { hash: 'how-it-works', title: 'How it works', blurb: 'Where it runs, and where unsent drafts wait.' },
            { hash: 'limits', title: 'Limits', blurb: 'Every ceiling in one place, and what happens at each.' },
            { hash: 'specs', title: 'Specs & security', blurb: 'Scopes, data handling, and where everything runs.' }
          ]
        },
        { path: 'faq', title: 'FAQ', blurb: 'The questions that come up before, during and after a batch.' },
        { path: 'troubleshooting', title: 'Help and support', blurb: 'Errors the app can show, and what to do about each.' },
        {
          path: 'release-notes', title: 'Release notes',
          blurb: 'Every version, newest first.',
          children: [
            { path: 'release-notes/v4-11-0', title: 'v4.11.0 \u2014 December 28, 2026', blurb: 'Clear comments keeps your internal notes internal. Requests set to Internal note stay that way when you clear a batch and write it again.' },
            { path: 'release-notes/v4-10-0', title: 'v4.10.0 \u2014 December 28, 2026', blurb: 'Bulk Comments now appears under Queues in Customer Service Management spaces, as it already does in Jira Service Management.' },
            { path: 'release-notes/v4-9-0', title: 'v4.9.0 \u2014 December 28, 2026', blurb: 'A new design that looks and works like Jira, built around service requests: reply to many at once, with each customer\u2019s details beside you.' },
            { path: 'release-notes/v4-8-0', title: 'v4.8.0 \u2014 September 22, 2026', blurb: 'Yellow now means internal everywhere in the app, matching Jira Service Management\u2019s own convention, and the comment history colours are fixed.' },
            { path: 'release-notes/v4-7-0', title: 'v4.7.0 \u2014 September 22, 2026', blurb: 'The Comment step rebuilt for batches of 25, plus fixes for an internal note that could reach a customer and a send that could post twice.' },
            { path: 'release-notes/v4-6-0', title: 'v4.6.0 \u2014 September 14, 2026', blurb: 'Jira Service Management and Customer Service Management support: each request gets a reply to the customer, an internal note, or both.' },
            { path: 'release-notes/v4-5-0', title: 'v4.5.0 \u2014 September 4, 2026', blurb: 'A refused send now says how to fix it: the app is free for teams of 10 or fewer, or renew on the Atlassian Marketplace.' },
            { path: 'release-notes/v4-4-0', title: 'v4.4.0 \u2014 September 3, 2026', blurb: 'Renew on Marketplace now opens the Pricing tab, and the app names the free tier for teams of 10 or fewer.' },
            { path: 'release-notes/v4-3-0', title: 'v4.3.0 \u2014 August 28, 2026', blurb: 'One comment flow for every batch: each issue gets its own comment, attachments and status, with its full detail beside the editor.' },
            { path: 'release-notes/v4-2-0', title: 'v4.2.0 \u2014 August 10, 2026', blurb: 'The license is checked only at send: an expired or cancelled license blocks sending, never browsing, drafts or undo.' },
            { path: 'release-notes/v4-1-0', title: 'v4.1.0 \u2014 August 4, 2026', blurb: 'Change each issue\u2019s status as you comment, see its full context beside the editor, and filter the list by status.' },
            { path: 'release-notes/v4-0-0', title: 'v4.0.0 \u2014 July 24, 2026', blurb: 'One page to write every comment, attachments up to 150 MB that upload while you write, and Undo on every screen.' },
            { path: 'release-notes/v3-7-0', title: 'v3.7.0 \u2014 July 17, 2026', blurb: 'Write a separate comment for each selected issue, open the app from an issue\u2019s actions menu or Activity tab, and confirm before large sends.' },
            { path: 'release-notes/v3-4-0', title: 'v3.4.0 \u2014 July 17, 2026', blurb: 'Drafts autosave per issue, so a half-written batch survives a reload, plus parallel posting and a faster editor.' },
            { path: 'release-notes/v3-3-0', title: 'v3.3.0 \u2014 July 9, 2026', blurb: 'Write a comment once and post it to up to 25 Jira issues, or copy an existing comment with its images, videos and attachments.' }
          ]
        }
      ]
    },

    bulkpagecloner: {
      product: 'Bulk Page Cloner for Confluence',
      root: DOCS_ROOT + '/bulkpagecloner',
      pages: [
        { path: '', title: 'Documentation home', hidden: true },
        {
          path: 'before-you-start', title: 'Before you start',
          blurb: 'Installing it, where to open it, and what the app does.',
          sections: [
            { hash: 'installation', title: 'Installation', blurb: 'Installing on Confluence Cloud, and uninstalling.' },
            { hash: 'where-to-open', title: 'Where to open it', blurb: 'The three ways into the app, and what each one does.' },
            { hash: 'about-the-app', title: 'About the app', blurb: 'What it does, what carries over to a copy, and a quick video guide.' }
          ]
        },
        {
          path: 'guide', title: 'Get started',
          blurb: 'Pick a source page, name the copies, choose where they land.',
          children: [
            { path: 'guide/step-1-source', title: 'Step 1 \u2014 Source', blurb: 'Pick the one page every copy is made from.' },
            { path: 'guide/step-2-copies', title: 'Step 2 \u2014 Copies', blurb: 'How many copies, and what each one is called.' },
            { path: 'guide/step-3-location', title: 'Step 3 \u2014 Location', blurb: 'Which space they land in, and where they sit in the tree.' },
            { path: 'guide/step-4-done', title: 'Step 4 \u2014 Done', blurb: 'Every copy, with a direct link to each.' }
          ]
        },
        { path: 'admin', title: 'Admin guide', blurb: 'The Confluence permissions that govern what the app can read and write.' },
        {
          path: 'technical', title: 'App technical information',
          blurb: 'Scopes, data handling, where it runs, and every ceiling it enforces.',
          sections: [
            { hash: 'how-it-works', title: 'How it works', blurb: 'Where it runs, and what it connects to.' },
            { hash: 'limits', title: 'Limits', blurb: 'Every ceiling in one place, and what happens at each.' },
            { hash: 'specs', title: 'Specs & security', blurb: 'Scopes, data handling, and where everything runs.' }
          ]
        },
        { path: 'faq', title: 'FAQ', blurb: 'The questions that come up before, during and after cloning.' },
        { path: 'troubleshooting', title: 'Help and support', blurb: 'Errors the app can show, and what to do about each.' },
        {
          path: 'release-notes', title: 'Release notes', blurb: 'Every version since 7.0.0, newest first.',
          children: [
            { path: 'release-notes/v10-3-0', title: 'v10.3.0 \u2014 November 11, 2026', blurb: 'A new app icon, redrawn so it reads clearly at the small sizes Confluence uses.' },
            { path: 'release-notes/v10-2-0', title: 'v10.2.0 \u2014 September 3, 2026', blurb: 'Copies now land where you chose, the parent list shows your newest pages first, and the lapsed-license notice links straight to pricing.' },
            { path: 'release-notes/v10-1-0', title: 'v10.1.0 \u2014 August 20, 2026', blurb: 'Runs now report exactly what didn\u2019t carry over, template snapshots are deleted after each run, and the license is checked at clone time.' },
            { path: 'release-notes/v10-0-0', title: 'v10.0.0 \u2014 July 23, 2026', blurb: 'A permissions-only release that removes the unused search:confluence scope. Cloning works exactly as in 9.0.0.' },
            { path: 'release-notes/v9-0-0', title: 'v9.0.0 \u2014 July 19, 2026', blurb: 'A maintenance release that drops the email-address permission and all external network access. Cloning and the interface are unchanged.' },
            { path: 'release-notes/v7-1-0', title: 'v7.1.0 \u2014 July 6, 2026', blurb: 'A ground-up redesign: a guided Source, Copies, Location, Done flow, search-first page picking, and full dark mode.' },
            { path: 'release-notes/v7-0-0', title: 'v7.0.0 \u2014 June 22, 2026', blurb: 'Images, files and embedded video now carry over to every copy, plus a searchable parent picker and faster loading in large spaces.' }
          ]
        }
      ]
    },

    // Page Order for Confluence (launched October 2026).
    pageorder: {
      product: 'Page Order for Confluence',
      root: DOCS_ROOT + '/pageorder',
      pages: [
        { path: '', title: 'Documentation home', hidden: true },
        {
          path: 'before-you-start', title: 'Before you start',
          blurb: 'Installing it, where to open it, and what the app does.',
          sections: [
            { hash: 'installation', title: "Installation", blurb: "Installing on Confluence Cloud, the free tier, and uninstalling." },
            { hash: 'where-to-open', title: "Where to open it", blurb: "The three ways into the app, and where each one starts." },
            { hash: 'about-the-app', title: "About the app", blurb: "What it does, the layout, the words this guide uses, keyboard support, and what the app stores." }
          ]
        },
        {
          path: 'guide', title: 'Get started',
          blurb: "How the organizer works: arrange pages, review every change, then save. Or keep a list sorted.",
          children: [
            { path: "guide/open-and-navigate", title: "Open a list of pages", blurb: "Choose a space, then open any page or folder to see its child pages." },
            { path: "guide/sort", title: "Sort pages", blurb: "Sort all or a selection: five orders, numbers by value, and every level below." },
            { path: "guide/select-and-drag", title: "Select and drag pages", blurb: "Tick pages by clicking or sweeping across them, then drag them as one: between pages, or into one." },
            { path: "guide/move-to", title: "Move to another parent or space", blurb: "Send ticked pages under another parent, in this space or another, with their child pages." },
            { path: "guide/review-and-save", title: "Review and save", blurb: "Check every change in the Save bar, save it as you, and read what the result means." },
            { path: "guide/keep-sorted", title: "Keep sorted", blurb: "Keep a list in order: new and renamed pages move into place on their own." }
          ]
        },
        { path: "admin", title: "Admin guide", blurb: "The Confluence permissions that decide who can change the order." },
        {
          path: 'technical', title: 'App technical information',
          blurb: "Where it runs, who acts, what it stores, how Keep sorted works, and how a save works.",
          sections: [
            { hash: 'how-it-works', title: 'How it works', blurb: 'Where it runs, who acts, what it stores, and how a save works.' },
            { hash: 'limits', title: "Limits", blurb: "Every ceiling in one place, and what happens at each." },
            { hash: 'specs', title: "Specs & security", blurb: "Scopes, data handling, and where everything runs." }
          ]
        },
        { path: "faq", title: "FAQ", blurb: "The questions that come up before, during and after a save." },
        { path: "troubleshooting", title: "Help and support", blurb: "Errors the app can show, and what to do about each." },
        {
          path: 'release-notes', title: 'Release notes', blurb: "Every version, newest first.",
          children: [
            { path: "release-notes/v4-2-0", title: "v4.2.0 \u2014 December 30, 2026", blurb: "Keep sorted is faster on big sections and catches up by itself." },
            { path: "release-notes/v4-1-0", title: "v4.1.0 \u2014 December 10, 2026", blurb: "Up to 500 pages per save, faster every-level sorting and title checks, and a Sort all menu fix." },
            { path: "release-notes/v4-0-0", title: "v4.0.0 \u2014 December 9, 2026", blurb: "Keep sorted, the Keep sorted tab, a green icon for kept lists, and two new permissions." },
            { path: "release-notes/v3-3-0", title: "v3.3.0 \u2014 October 4, 2026", blurb: "First release: sort child pages in one step, drag many pages into place, move them to another parent or space." }
          ]
        }
      ]
    },

    // Issue Order for Jira (launched October 2026).
    issueorder: {
      product: 'Issue Order for Jira',
      root: DOCS_ROOT + '/issueorder',
      pages: [
        { path: '', title: 'Documentation home', hidden: true },
        {
          path: 'before-you-start', title: 'Before you start',
          blurb: 'Installing it, where to open it, and what the app does.',
          sections: [
            { hash: 'installation', title: "Installation", blurb: "Installing from the Marketplace, the free tier, and uninstalling." },
            { hash: 'where-to-open', title: "Where to open it", blurb: "On an epic, from an issue\u2019s menu, or the Apps page for a whole space." },
            { hash: 'about-the-app', title: "About the app", blurb: "What it does, the layout, numbering, the toolbar, the keyboard, and what stays in your browser." }
          ]
        },
        {
          path: "guide", title: "Get started", blurb: "Arrange, review and save: drag, Move to, Sort, priority lanes and saving.",
          children: [
            { path: "guide/select-and-drag", title: "Select and drag issues", blurb: "Tick issues, drag them into place or onto another epic, and use the row menu or the keyboard." },
            { path: "guide/move-to", title: "Move to another epic", blurb: "Give ticked issues a new epic, in this space or another, or a new parent for sub-tasks." },
            { path: "guide/sort", title: "Sort issues", blurb: "Put an epic\u2019s child issues in priority or due date order, as a draft to drag from." },
            { path: "guide/priority-lanes", title: "Priority lanes", blurb: "Group child issues by priority, fix what\u2019s out of order, and place new issues, all as a draft." },
            { path: "guide/review-and-save", title: "Review and save", blurb: "The draft, Review, Discard and Save: what a save writes to Jira, in what order, and what if it can't." }
          ]
        },
        { path: "admin", title: "Admin guide", blurb: "Permissions, where it appears, space types, the Rank field, licensing and uninstalling." },
        {
          path: "technical", title: "App technical information", blurb: "Where it runs, what it stores, and how loading and saving work.",
          sections: [
            { hash: 'how-it-works', title: 'How it works', blurb: 'Where it runs, what it stores, and how loading and saving work.' },
            { hash: 'limits', title: "Limits", blurb: "Every ceiling in one place, and what happens at each." },
            { hash: 'specs', title: "Specs & security", blurb: "Scopes, data handling, hosting and authentication." }
          ]
        },
        { path: "faq", title: "FAQ", blurb: "Boards and backlogs, teammates, sub-tasks, team-managed spaces, permissions and data, in short answers." },
        { path: "troubleshooting", title: "Help and support", blurb: "Every message the app can show, with its cause and the fix, plus how to contact support." },
        {
          path: "release-notes", title: "Release notes", blurb: "Every version, newest first.",
          children: [
            { path: "release-notes/v2-2-0", title: "v2.2.0 \u2014 December 30, 2026", blurb: "Filters by status and assignee, due dates, an entry on the epic, \u2191 \u2193 buttons, and undo after a save." },
            { path: "release-notes/v2-1-0", title: "v2.1.0 \u2014 November 11, 2026", blurb: "First release: order an epic\u2019s child issues, move and sort them, and save in one go." }
          ]
        }
      ]
    }
  };

  const productKey = document.body.dataset.docProduct;
  const tree = TREE[productKey];
  if (!tree) return;

  const href = (p) => (p.path ? tree.root + '/' + p.path : tree.root);

  // Trailing slashes and the .html the file actually lives at both need to
  // resolve to the same node, or the current page highlights nothing.
  const here = location.pathname.replace(/\.html$/, '').replace(/\/$/, '');
  const isHere = (p) => href(p).replace(/\/$/, '') === here;

  // A section entry is a jump within its page, not a page of its own.
  const kidsOf = (p) => p.children || p.sections || [];
  const kidHref = (p, c) => (c.hash ? href(p) + '#' + c.hash : href(c));

  // Flat, depth-first — the reading order, which is what prev/next means.
  const flat = [];
  tree.pages.forEach((p) => {
    flat.push(p);
    (p.children || []).forEach((c) => flat.push(c));
  });

  const current = flat.find(isHere);
  const parent = current
    ? tree.pages.find((p) => (p.children || []).some((c) => c === current))
    : null;

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  // ── 1. The tree ───────────────────────────────────────────────────────────
  const nav = document.querySelector('.doc-toc--pages');
  if (nav) {
    nav.textContent = '';
    tree.pages.forEach((p) => {
      if (p.hidden) return;                                // the docs home: reached from the breadcrumb
      const kids = kidsOf(p);
      const onBranch = isHere(p) || p === parent
        || (p.path === 'before-you-start' && !!current && current.path === '');

      const row = el('div', 'doc-tree-row');
      const a = el('a', null, p.title);
      a.dataset.filter = p.title;
      a.href = href(p);
      if (isHere(p)) { a.className = 'is-current'; a.setAttribute('aria-current', 'page'); }

      if (kids.length) {
        // The chevron is a real button so it is reachable by keyboard and
        // announced as expandable; the link beside it still just navigates.
        const btn = el('button', 'doc-tree-toggle');
        btn.type = 'button';
        btn.setAttribute('aria-expanded', String(onBranch));
        btn.setAttribute('aria-label', (onBranch ? 'Collapse ' : 'Expand ') + p.title);
        btn.innerHTML = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>';
        row.appendChild(btn);
        row.appendChild(a);

        const sub = el('div', 'doc-tree-children');
        // Release notes grow by one every version. The rail shows the newest
        // three (plus the one you are reading, if it is older) and a link to
        // the full list, so the tree stays one screen tall on a phone.
        const RN_SHOWN = 3;
        const isRN = p.path === 'release-notes' && kids.length > RN_SHOWN + 1;
        kids.forEach((c, ci) => {
          if (isRN && ci >= RN_SHOWN && !isHere(c)) return;
          const ca = el('a', null, c.title);
          // "Step 2 — Write a different comment on each" is the page's name and
          // stays that in the breadcrumb and in prev/next. In a 236px rail the
          // prefix is a third of the line, repeated three times, so here the
          // number becomes a marker and the rest is the label. The numbering is
          // real — these are sequential steps — so it carries information.
          const step = /^Step (\d+)\s*[\u2014-]\s*(.+)$/.exec(c.title);
          if (step) {
            ca.textContent = step[2];
            ca.prepend(el('span', 'doc-tree-num', step[1]));
          }
          ca.dataset.filter = c.title;
          ca.href = kidHref(p, c);
          if (c.hash) { if (isHere(p)) ca.dataset.section = c.title; }
          else if (isHere(c)) { ca.className = 'is-current'; ca.setAttribute('aria-current', 'page'); }
          sub.appendChild(ca);
        });
        if (isRN) {
          const all = el('a', 'doc-tree-more', 'All ' + kids.length + ' versions \u2192');
          all.href = href(p);
          sub.appendChild(all);
        }

        nav.appendChild(row);
        nav.appendChild(sub);
        if (!onBranch) sub.hidden = true;

        btn.addEventListener('click', () => {
          sub.hidden = !sub.hidden;
          btn.setAttribute('aria-expanded', String(!sub.hidden));
          btn.setAttribute('aria-label', (sub.hidden ? 'Expand ' : 'Collapse ') + p.title);
        });
      } else {
        row.appendChild(a);
        nav.appendChild(row);
      }
    });
  }


  // On a page made of sections, mark the one being read. docs-toc.js watches the
  // scroll position and announces each section by its heading.
  if (nav) {
    document.addEventListener('docs:section', (e) => {
      nav.querySelectorAll('a[data-section]').forEach((a) => {
        const on = a.dataset.section === e.detail;
        a.classList.toggle('is-current', on);
        if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      });
    });
  }

  // ── 2. Breadcrumbs ────────────────────────────────────────────────────────
  // The header eyebrow used to be the product name in capitals on every page.
  // It now says where the page sits: Docs / product / section. The current
  // page is left out — it is the H1 directly underneath.
  const crumbHost = document.querySelector('.page-hero-eyebrow');
  if (crumbHost && current) {
    const trail = [{ title: 'Docs', href: DOCS_ROOT }, { title: tree.product, href: tree.root }];
    if (parent && parent.path) trail.push({ title: parent.title, href: href(parent) });
    crumbHost.textContent = '';
    const nav = el('nav');
    nav.setAttribute('aria-label', 'Breadcrumb');
    nav.style.display = 'contents';
    trail.forEach((c, i) => {
      if (i) nav.appendChild(el('span', 'doc-crumb-sep', '/')).setAttribute('aria-hidden', 'true');
      const a = el('a', null, c.title);
      a.href = c.href;
      nav.appendChild(a);
    });
    crumbHost.appendChild(nav);
  }

  // ── 2b. Search and the phone bar ──────────────────────────────────────────
  // Both live in docs-nav.js, loaded from here so no page needs another tag.
  if (!document.querySelector('script[src="/js/docs-nav.min.js"], script[src="/js/docs-nav.js"]')) {
    const sc = document.createElement('script');
    sc.src = '/js/docs-nav.min.js';
    sc.defer = true;
    document.head.appendChild(sc);
  }

  // ── 3. Child cards on a parent page ───────────────────────────────────────
  // A parent page has one host, [data-doc-children], filled with its children.
  // An app's docs home has three, one per group, in the same order as the tree:
  //   "before" the sections of Before you start
  //   "start"  two ways in: Get started with its pages listed under the card,
  //            then the Admin guide (Eric, 2026-12-29)
  //   "more"   every other section
  // Pages ship the same markup as static HTML (scripts/build-docs-static-nav.mjs)
  // for crawlers that skip JavaScript; the manifest wins whenever JS runs.
  const grid = (list, owner) => {
    const g = el('div', 'doc-hub');
    list.forEach((c) => {
      const card = el('a', 'doc-hub-card');
      card.href = owner ? kidHref(owner, c) : href(c);
      card.appendChild(el('span', 'doc-hub-card-title', c.title));
      if (c.blurb) card.appendChild(el('span', 'doc-hub-card-sub', c.blurb));
      g.appendChild(card);
    });
    return g;
  };
  const startCards = (p, admin) => {
    const box = el('div', 'doc-start');
    const a = el('a', 'doc-start-card');
    a.href = href(p);
    a.appendChild(el('span', 'doc-start-text', p.blurb));
    a.appendChild(el('span', 'doc-start-go', 'Start here \u2192'));
    box.appendChild(a);
    const list = el('ul', 'doc-start-links');
    (p.children || []).forEach((c) => {
      const step = c.title.match(/^Step (\d+)\s*[\u2014-]\s*(.*)$/);
      const li = el('li');
      const l = el('a', null, step ? step[1] + '. ' + step[2] : c.title);
      l.href = href(c);
      li.appendChild(l);
      list.appendChild(li);
    });
    box.appendChild(list);
    const second = el('a', 'doc-start-card doc-start-card--second');
    second.href = href(admin);
    const text = el('span', 'doc-start-text', admin.title);
    text.appendChild(el('span', 'doc-start-sub', admin.blurb));
    second.appendChild(text);
    second.appendChild(el('span', 'doc-start-go', '\u2192'));
    return [box, second];
  };
  document.querySelectorAll('[data-doc-children]').forEach((host) => {
    if (!current) return;
    const group = host.dataset.docChildren;
    const guide = tree.pages.find((x) => x.path === 'guide');
    const admin = tree.pages.find((x) => x.path === 'admin');
    if (group === 'start') { host.replaceChildren(...startCards(guide, admin)); return; }
    const before = tree.pages.find((x) => x.path === 'before-you-start');
    const owner = group === 'more' ? null : group === 'before' ? before : current;
    const list = owner ? kidsOf(owner) : tree.pages.filter((x) => !x.hidden && ![before, guide, admin].includes(x));
    if (list.length) host.replaceChildren(grid(list, owner));
  });

  // ── 4. Prev / next ────────────────────────────────────────────────────────
  const pnHost = document.querySelector('[data-doc-prevnext]');
  if (pnHost && current) {
    // The links are pre-rendered into the page (scripts/build-docs-static-nav.mjs)
    // so crawlers see them; clear them before drawing, or they appear twice.
    pnHost.textContent = '';
    const i = flat.indexOf(current);
    const make = (p, dir) => {
      const a = el('a', 'doc-prevnext-link doc-prevnext-link--' + dir);
      a.href = href(p);
      a.appendChild(el('span', 'doc-prevnext-dir', dir === 'prev' ? 'Previous' : 'Next'));
      a.appendChild(el('span', 'doc-prevnext-title', p.title));
      return a;
    };
    if (i > 0) pnHost.appendChild(make(flat[i - 1], 'prev'));
    if (i > -1 && i < flat.length - 1) pnHost.appendChild(make(flat[i + 1], 'next'));
    pnHost.setAttribute('aria-label', 'Page navigation');
  }


})();
