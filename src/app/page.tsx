"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Bag = string;
type Item = { id: string; name: string; packed: boolean; bag: Bag };
type Section = { id: string; title: string; icon: string; bag: Bag; items: Item[] };
type Suitcase = { id: string; name: string; color: string; kind?: "bag" | "suitcase" };
type Theme = "indigo" | "citrus" | "midnight";

const starter: Section[] = [
  { id: "big-clothes", title: "Clothes", icon: "👕", bag: "big", items: [
    { id: "c1", name: "Warm jackets", packed: false, bag: "big" },
    { id: "c2", name: "Everyday outfits", packed: false, bag: "big" },
    { id: "c4", name: "Comfy sneakers", packed: false, bag: "big" },
  ]},
  { id: "big-extras", title: "Winter extras", icon: "🧣", bag: "big", items: [
    { id: "b1", name: "Sweaters", packed: false, bag: "big" },
    { id: "b2", name: "Scarf & gloves", packed: false, bag: "big" },
  ]},
  { id: "small-comfort", title: "Comfort", icon: "☁️", bag: "small", items: [
    { id: "c3", name: "Pajamas", packed: false, bag: "small" },
    { id: "e3", name: "Toiletries", packed: false, bag: "small" },
  ]},
  { id: "small-fun", title: "Little extras", icon: "🎁", bag: "small", items: [
    { id: "s1", name: "Gifts from home", packed: false, bag: "small" },
  ]},
  { id: "carry-essentials", title: "Travel essentials", icon: "✨", bag: "carry", items: [
    { id: "e1", name: "Passport & documents", packed: false, bag: "carry" },
    { id: "e2", name: "Medicines", packed: false, bag: "carry" },
  ]},
  { id: "carry-tech", title: "Tech for the flight", icon: "🎧", bag: "carry", items: [
    { id: "t1", name: "Laptop & charger", packed: false, bag: "carry" },
    { id: "t2", name: "Travel adapter", packed: false, bag: "carry" },
    { id: "t3", name: "Headphones", packed: false, bag: "small" },
  ]},
  { id: "fanny-documents", title: "Documents", icon: "📄", bag: "fanny", items: [
    { id: "d1", name: "Passport", packed: false, bag: "fanny" },
    { id: "d2", name: "Visa & approval letters", packed: false, bag: "fanny" },
    { id: "d3", name: "Flight tickets", packed: false, bag: "fanny" },
    { id: "d4", name: "Travel insurance", packed: false, bag: "fanny" },
  ]},
];

const bagNames: Record<string, string> = { big: "Big suitcase", small: "Small suitcase", carry: "Carry-on bag", fanny: "Fanny pack" };

export default function Home() {
  const [sections, setSections] = useState<Section[]>(starter);
  const [hydrated, setHydrated] = useState(false);
  const [newSections, setNewSections] = useState<Record<Bag, string>>({ big: "", small: "", carry: "", fanny: "" });
  const [addingTo, setAddingTo] = useState<string | null>(null);
  const [newItem, setNewItem] = useState("");
  const [justPacked, setJustPacked] = useState<string | null>(null);
  const [customSuitcases, setCustomSuitcases] = useState<Suitcase[]>([]);
  const [newSuitcase, setNewSuitcase] = useState("");
  const [newSuitcaseColor, setNewSuitcaseColor] = useState("#8fb8d8");
  const [newLuggageKind, setNewLuggageKind] = useState<"bag" | "suitcase">("bag");
  const [route, setRoute] = useState({ departure: "India", destination: "Seattle" });
  const [backupStatus, setBackupStatus] = useState("");
  const [luggageOrder, setLuggageOrder] = useState<string[]>(["big", "small", "carry", "fanny"]);
  const [collapsedLuggage, setCollapsedLuggage] = useState<Record<string, boolean>>({});
  const [theme, setTheme] = useState<Theme>("indigo");
  const [luggageNames, setLuggageNames] = useState<Record<string, string>>({});
  const [deletedLuggage, setDeletedLuggage] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("pack-pal-list");
    if (saved) { try {
      const parsed = JSON.parse(saved) as Array<Section & { bag?: Bag }>;
      const normalized = parsed.map((section) => {
        const bag = section.bag ?? section.items[0]?.bag ?? "big";
        return { ...section, bag, items: section.items.map((item) => ({ ...item, bag })) };
      });
      const fannyStarter = starter.find((section) => section.bag === "fanny");
      setSections(normalized.some((section) => section.bag === "fanny") || !fannyStarter ? normalized : [...normalized, fannyStarter]);
    } catch {} }
    const savedSuitcases = localStorage.getItem("pack-pal-suitcases");
    if (savedSuitcases) { try { setCustomSuitcases(JSON.parse(savedSuitcases)); } catch {} }
    const savedRoute = localStorage.getItem("pack-pal-route");
    if (savedRoute) { try { setRoute(JSON.parse(savedRoute)); } catch {} }
    const savedOrder = localStorage.getItem("pack-pal-luggage-order");
    if (savedOrder) { try { setLuggageOrder(JSON.parse(savedOrder)); } catch {} }
    const savedCollapsed = localStorage.getItem("pack-pal-collapsed");
    if (savedCollapsed) { try { setCollapsedLuggage(JSON.parse(savedCollapsed)); } catch {} }
    const savedTheme = localStorage.getItem("pack-pal-theme") as Theme | null;
    if (savedTheme === "indigo" || savedTheme === "citrus" || savedTheme === "midnight") setTheme(savedTheme);
    const savedNames = localStorage.getItem("pack-pal-luggage-names");
    if (savedNames) { try { setLuggageNames(JSON.parse(savedNames)); } catch {} }
    const savedDeleted = localStorage.getItem("pack-pal-deleted-luggage");
    if (savedDeleted) { try { setDeletedLuggage(JSON.parse(savedDeleted)); } catch {} }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem("pack-pal-list", JSON.stringify(sections));
  }, [sections, hydrated]);

  useEffect(() => {
    if (hydrated) {
      localStorage.setItem("pack-pal-suitcases", JSON.stringify(customSuitcases));
      localStorage.setItem("pack-pal-route", JSON.stringify(route));
      localStorage.setItem("pack-pal-luggage-order", JSON.stringify(luggageOrder));
      localStorage.setItem("pack-pal-collapsed", JSON.stringify(collapsedLuggage));
      localStorage.setItem("pack-pal-theme", theme);
      localStorage.setItem("pack-pal-luggage-names", JSON.stringify(luggageNames));
      localStorage.setItem("pack-pal-deleted-luggage", JSON.stringify(deletedLuggage));
    }
  }, [customSuitcases, route, luggageOrder, collapsedLuggage, theme, luggageNames, deletedLuggage, hydrated]);

  const items = useMemo(() => sections.flatMap((s) => s.items), [sections]);
  const packed = items.filter((item) => item.packed).length;
  const progress = items.length ? Math.round((packed / items.length) * 100) : 0;
  const complete = items.length > 0 && packed === items.length;
  const carrySections = sections.filter((section) => section.bag === "carry");
  const extraCarrySections = carrySections.slice(2);
  const availableLuggage = ["big", "small", "carry", "fanny", ...customSuitcases.map((suitcase) => suitcase.id)].filter((id) => !deletedLuggage.includes(id));
  const luggageIds = [...luggageOrder.filter((id) => availableLuggage.includes(id)), ...availableLuggage.filter((id) => !luggageOrder.includes(id))];
  const getBagName = (bag: Bag) => luggageNames[bag] ?? customSuitcases.find((suitcase) => suitcase.id === bag)?.name ?? bagNames[bag] ?? "Suitcase";

  function toggle(sectionId: string, itemId: string) {
    const item = sections.flatMap((s) => s.items).find((i) => i.id === itemId);
    if (item && !item.packed) {
      setJustPacked(itemId);
      window.setTimeout(() => setJustPacked(null), 850);
    }
    setSections((all) => all.map((section) => section.id === sectionId ? {
      ...section,
      items: section.items.map((item) => item.id === itemId ? { ...item, packed: !item.packed } : item)
    } : section));
  }

  function addItem(event: FormEvent, sectionId: string) {
    event.preventDefault();
    if (!newItem.trim()) return;
    setSections((all) => all.map((section) => section.id === sectionId ? {
      ...section,
      items: [...section.items, { id: crypto.randomUUID(), name: newItem.trim(), packed: false, bag: section.bag }]
    } : section));
    setNewItem(""); setAddingTo(null);
  }

  function addSection(event: FormEvent, bag: Bag) {
    event.preventDefault();
    const title = newSections[bag].trim();
    if (!title) return;
    setSections((all) => [...all, { id: crypto.randomUUID(), title, icon: "🌼", bag, items: [] }]);
    setNewSections((values) => ({ ...values, [bag]: "" }));
  }

  function removeItem(sectionId: string, itemId: string) {
    setSections((all) => all.map((section) => section.id === sectionId ? { ...section, items: section.items.filter((item) => item.id !== itemId) } : section));
  }

  function removeSection(sectionId: string) {
    setSections((all) => all.filter((section) => section.id !== sectionId));
  }

  function addSuitcase(event: FormEvent) {
    event.preventDefault();
    if (!newSuitcase.trim()) return;
    const id = `luggage-${crypto.randomUUID()}`;
    setCustomSuitcases((all) => [...all, { id, name: newSuitcase.trim(), color: newSuitcaseColor, kind: newLuggageKind }]);
    setLuggageOrder((order) => [...order, id]);
    setNewSections((values) => ({ ...values, [id]: "" }));
    setNewSuitcase("");
  }

  function removeSuitcase(id: string) {
    if (!window.confirm(`Delete ${getBagName(id)} and all of its sections?`)) return;
    setCustomSuitcases((all) => all.filter((suitcase) => suitcase.id !== id));
    if (!customSuitcases.some((suitcase) => suitcase.id === id)) setDeletedLuggage((all) => [...all, id]);
    setSections((all) => all.filter((section) => section.bag !== id));
    setLuggageOrder((order) => order.filter((bag) => bag !== id));
  }

  function renameLuggage(id: string, name: string) {
    setLuggageNames((all) => ({ ...all, [id]: name }));
  }

  function commitLuggageName(id: string) {
    // An emptied name would leave the bag blank (and its controls unlabeled): fall back to the default.
    setLuggageNames((all) => {
      if (all[id] === undefined || all[id].trim()) return all;
      const { [id]: _removed, ...rest } = all;
      return rest;
    });
  }

  function moveLuggage(id: string, direction: -1 | 1) {
    setLuggageOrder((current) => {
      const normalized = [...current.filter((bag) => availableLuggage.includes(bag)), ...availableLuggage.filter((bag) => !current.includes(bag))];
      const from = normalized.indexOf(id);
      const to = from + direction;
      if (from < 0 || to < 0 || to >= normalized.length) return normalized;
      const next = [...normalized];
      [next[from], next[to]] = [next[to], next[from]];
      return next;
    });
  }

  function exportBackup() {
    const backup = { version: 4, exportedAt: new Date().toISOString(), sections, customSuitcases, route, luggageOrder, collapsedLuggage, luggageNames, deletedLuggage };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `pack-pal-${route.destination.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "backup"}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setBackupStatus("Backup downloaded ✓");
  }

  async function importBackup(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const backup = JSON.parse(await file.text()) as { sections?: Section[]; customSuitcases?: Suitcase[]; route?: { departure?: string; destination?: string }; luggageOrder?: string[]; collapsedLuggage?: Record<string, boolean>; luggageNames?: Record<string, string>; deletedLuggage?: string[] };
      if (!Array.isArray(backup.sections) || !backup.sections.every((section) => section && typeof section.id === "string" && typeof section.title === "string" && typeof section.bag === "string" && Array.isArray(section.items) && section.items.every((item) => item && typeof item.id === "string" && typeof item.name === "string" && typeof item.packed === "boolean" && typeof item.bag === "string"))) throw new Error("Invalid sections");
      if (!Array.isArray(backup.customSuitcases) || !backup.route || typeof backup.route.departure !== "string" || typeof backup.route.destination !== "string") throw new Error("Invalid backup");
      setSections(backup.sections);
      setCustomSuitcases(backup.customSuitcases);
      setRoute({ departure: backup.route.departure, destination: backup.route.destination });
      // Fields missing from older backups reset to defaults so state from the current session (e.g. a deleted bag) doesn't leak into the restore.
      setLuggageOrder(Array.isArray(backup.luggageOrder) ? backup.luggageOrder : ["big", "small", "carry", "fanny"]);
      setCollapsedLuggage(backup.collapsedLuggage && typeof backup.collapsedLuggage === "object" ? backup.collapsedLuggage : {});
      setLuggageNames(backup.luggageNames && typeof backup.luggageNames === "object" ? backup.luggageNames : {});
      setDeletedLuggage(Array.isArray(backup.deletedLuggage) ? backup.deletedLuggage : []);
      setBackupStatus("Backup restored ✓");
    } catch {
      setBackupStatus("That file isn’t a valid Pack Pal backup.");
    }
    event.target.value = "";
  }

  return (
    <main className="app-shell" data-theme={theme}>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Pack Pal home"><span>✈</span> Pack Pal</a>
        <div className="route-pill"><span>🛫 {route.departure}</span><b>→</b><span>{route.destination} 🛬</span></div>
        <label className="theme-picker"><span>Palette</span><select value={theme} onChange={(event) => setTheme(event.target.value as Theme)} aria-label="Choose colour scheme"><option value="indigo">Indigo Journey</option><option value="citrus">Citrus Pop</option><option value="midnight">Midnight Flight</option></select></label>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="kicker">NAMASTE, TRAVELLER! 👋</p>
          <h1>Let&apos;s pack for<br/><em>{route.destination}!</em></h1>
          <p>Tick things off as they go in. Your tiny travel buddy will take care of the rest.</p>
          <div className="progress-card">
            <div><b>{complete ? "All packed!" : `${packed} of ${items.length} packed`}</b><span>{progress}%</span></div>
            <div className="progress-track"><i style={{ width: `${progress}%` }} /></div>
          </div>
        </div>

        <div className={`travel-scene ${complete ? "complete" : ""}`} aria-label="Animated packing scene">
          <div className="cloud cloud-one">☁</div><div className="cloud cloud-two">☁</div>
          <div className="india-map"><span>{route.departure.toUpperCase()}</span><i className="map-heart">♥</i></div>
          <div className="america-map"><span>USA</span><i>📍</i><b>{route.destination}</b></div>
          {complete && <><div className="flight-path"/><div className="flying-plane">✈</div><div className="seattle-pin">📍 <b>{route.destination}!</b></div></>}
          <div className="boy"><div className="hair"/><div className="head">•‿•</div><div className="body"/><div className="legs"/></div>
          {availableLuggage.includes("big") && <BagVisual type="big" label="1" count={items.filter((i) => i.bag === "big" && i.packed).length} total={items.filter((i) => i.bag === "big").length} />}
          {availableLuggage.includes("small") && <BagVisual type="small" label="2" count={items.filter((i) => i.bag === "small" && i.packed).length} total={items.filter((i) => i.bag === "small").length} />}
          {availableLuggage.includes("carry") && <BagVisual type="carry" label="★" count={items.filter((i) => i.bag === "carry" && i.packed).length} total={items.filter((i) => i.bag === "carry").length} />}
          {availableLuggage.includes("fanny") && <BagVisual type="fanny" label="📄" count={items.filter((i) => i.bag === "fanny" && i.packed).length} total={items.filter((i) => i.bag === "fanny").length} />}
          {extraCarrySections.map((section, index) => {
            const sectionPacked = section.items.filter((item) => item.packed).length;
            const fill = section.items.length ? Math.round((sectionPacked / section.items.length) * 100) : 0;
            return <div className="extra-carry" key={section.id} style={{ "--extra-index": index, "--fill": `${fill}%` } as React.CSSProperties}><div className="handle"/><div className="bag-fill"/><b>＋</b></div>;
          })}
          {customSuitcases.map((suitcase, index) => <div className={`custom-scene-suitcase ${suitcase.kind === "bag" ? "custom-scene-bag" : ""}`} key={suitcase.id} style={{ background: suitcase.color, "--custom-index": index } as React.CSSProperties}><div className="handle"/><b>{suitcase.kind === "bag" ? "★" : index + 3}</b></div>)}
          {justPacked && <div className="flying-item">✨</div>}
          <p className="scene-caption">{complete ? `Wheels up — ${route.destination}, here we come!` : progress ? "Looking good! Keep packing." : "Ready when you are!"}</p>
        </div>
      </section>

      <section className="packing-section">
        <div className="section-heading"><div><p className="kicker">YOUR PACKING LIST</p><h2>Everything for the journey</h2></div><span>{items.length - packed} things left</span></div>
        <div className="luggage-groups">
          {luggageIds.map((bag) => <section className={`luggage-group luggage-${bag}`} key={bag} style={customSuitcases.some((suitcase) => suitcase.id === bag) ? { borderTopColor: customSuitcases.find((suitcase) => suitcase.id === bag)?.color } : undefined}>
            <div className="luggage-heading"><span>{bag === "big" || bag === "small" || customSuitcases.find((item) => item.id === bag)?.kind !== "bag" && bag.startsWith("luggage-") ? "🧳" : bag === "carry" ? "🎒" : "👝"}</span><div className="luggage-name"><p>PACKING INTO</p><input value={getBagName(bag)} onChange={(event) => renameLuggage(bag, event.target.value)} onBlur={() => commitLuggageName(bag)} aria-label={`Rename ${getBagName(bag)}`} /></div><div className="luggage-controls"><button onClick={() => moveLuggage(bag, -1)} disabled={luggageIds.indexOf(bag) === 0} aria-label={`Move ${getBagName(bag)} up`}>↑</button><button onClick={() => moveLuggage(bag, 1)} disabled={luggageIds.indexOf(bag) === luggageIds.length - 1} aria-label={`Move ${getBagName(bag)} down`}>↓</button><button className="collapse-button" onClick={() => setCollapsedLuggage((all) => ({ ...all, [bag]: !all[bag] }))} aria-expanded={!collapsedLuggage[bag]}>{collapsedLuggage[bag] ? "Open" : "Close"}</button><button className="delete-suitcase" onClick={() => removeSuitcase(bag)}>Delete</button></div></div>
            {!collapsedLuggage[bag] && <div className="lists-grid">
          {sections.filter((section) => section.bag === bag).map((section) => (
            <article className="list-card" key={section.id}>
              <div className="list-title"><span>{section.icon}</span><div><h3>{section.title}</h3><p>{section.items.filter((i) => i.packed).length}/{section.items.length} packed</p></div><button className="delete-section" onClick={() => removeSection(section.id)} aria-label={`Delete ${section.title} section`}>Delete</button></div>
              <div className="item-list">
                {section.items.map((item) => (
                  <div className={`packing-item ${item.packed ? "packed" : ""}`} key={item.id}>
                    <button className="check" onClick={() => toggle(section.id, item.id)} aria-label={`${item.packed ? "Unpack" : "Pack"} ${item.name}`}>{item.packed ? "✓" : ""}</button>
                    <span>{item.name}<small>{getBagName(item.bag)}</small></span>
                    <button className="delete" onClick={() => removeItem(section.id, item.id)} aria-label={`Remove ${item.name}`}>×</button>
                  </div>
                ))}
                {!section.items.length && <p className="empty-state">A fresh little list — add your first thing!</p>}
              </div>
              {addingTo === section.id ? (
                <form className="add-form" onSubmit={(e) => addItem(e, section.id)}>
                  <input autoFocus value={newItem} onChange={(e) => setNewItem(e.target.value)} placeholder="What are we packing?" aria-label="New item" />
                  <div><button type="submit">Add item</button><button type="button" className="cancel" onClick={() => { setAddingTo(null); setNewItem(""); }}>Cancel</button></div>
                </form>
              ) : <button className="add-button" onClick={() => { setNewItem(""); setAddingTo(section.id); }}>＋ Add an item</button>}
            </article>
          ))}
              <form className="new-section-card inline-section-card" onSubmit={(event) => addSection(event, bag)}>
                <span>＋</span><h3>Add section to {getBagName(bag)}</h3><p>Create another category inside this bag.</p>
                <input value={newSections[bag] ?? ""} onChange={(e) => setNewSections((values) => ({ ...values, [bag]: e.target.value }))} placeholder="Section name" aria-label={`New section for ${getBagName(bag)}`} />
                <button type="submit">Create section</button>
              </form>
            </div>}
          </section>)}
        </div>
      </section>
      <section className="trip-tools">
        <div><p className="kicker">REUSE PACK PAL</p><h2>Plan the next adventure</h2><p>Change the route or add as many bags and suitcases as you need.</p></div>
        <form className="route-form" onSubmit={(event) => event.preventDefault()}><label>Departure<input value={route.departure} onChange={(event) => setRoute((value) => ({ ...value, departure: event.target.value }))}/></label><span>→</span><label>Destination<input value={route.destination} onChange={(event) => setRoute((value) => ({ ...value, destination: event.target.value }))}/></label></form>
        <form className="suitcase-form" onSubmit={addSuitcase}><label>New luggage name<input value={newSuitcase} onChange={(event) => setNewSuitcase(event.target.value)} placeholder="e.g. Day bag"/></label><label>Type<select value={newLuggageKind} onChange={(event) => setNewLuggageKind(event.target.value as "bag" | "suitcase")}><option value="bag">Bag</option><option value="suitcase">Suitcase</option></select></label><label>Colour<input type="color" value={newSuitcaseColor} onChange={(event) => setNewSuitcaseColor(event.target.value)}/></label><button type="submit">＋ Add luggage</button></form>
      </section>
      <section className="backup-tools">
        <div><span>☁️</span><div><h2>Keep your packing data safe</h2><p>Download a private backup, then import it here whenever you need to restore Pack Pal.</p></div></div>
        <div className="backup-actions"><button onClick={exportBackup}>↓ Export backup</button><label>↑ Import backup<input type="file" accept="application/json,.json" onChange={importBackup}/></label></div>
        {backupStatus && <p className="backup-status" role="status">{backupStatus}</p>}
      </section>
      <footer>Made with a little sunshine & lots of excitement ☀️</footer>
    </main>
  );
}

function BagVisual({ type, label, count, total }: { type: Bag; label: string; count: number; total: number }) {
  const fill = total ? Math.round((count / total) * 100) : 0;
  return <div className={`bag bag-${type} ${fill === 100 && total ? "bag-full" : ""}`} style={{ "--fill": `${fill}%` } as React.CSSProperties}><div className="handle"/><div className="bag-fill"/><b>{label}</b><small>{count}/{total}</small></div>;
}
