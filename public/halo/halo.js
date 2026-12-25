/* Halo Garden Cafe · concept demo by Navanta Studio.
   Shared menu, tables and a tiny order store. In this demo the store lives in the browser
   (localStorage + BroadcastChannel), so a guest tab and a staff tab on the same device stay in sync.
   A live version swaps HALO.store for a small server (or a POS such as Petpooja) without changing the screens. */
(function () {
  const v = 'v', n = 'n', h = 'h'; // veg, non-veg, halal non-veg
  // Menu transcribed from the cafe's printed menu (undated). Prices exclude GST. Owner to confirm.
  const MENU = [
    { c: 'Starters', img: 'wings', note: 'Handcrafted in-house', items: [
      ['Soup of the day', '', [['Veg', 150, v], ['Chicken', 180, h]]],
      ['Stuffed Mushroom', '', 165, v], ['Jalapeño Cheese Poppers', '', 175, v],
      ['Cheese Stuffed Mushroom', 'Tossed in butter garlic sauce', 220, v],
      ['Bruschetta', '', [['Tomato', 190, v], ['Chicken', 230, h]]],
      ['Butter Garlic Chicken', '', 250, h],
      ['Crispy Chicken Wings', '', [['BBQ', 195, h], ['Peri-peri', 195, h], ['Hot & spicy', 195, h]]],
      ['Glazed Spicy BBQ Wings', '', 220, h], ['Devil’s Wings', 'Tossed in ghost pepper sauce', 250, h],
      ['Cheese Stuffed Chicken Ball', '', 215, h], ['Cajun Fish Goujons', '', 220, n]] },
    { c: 'Burgers', img: 'burger', items: [
      ['Funghi Mangi Burger', 'Chopped mushrooms & cottage cheese with mixed herbs, topped with cheese', 215, v],
      ['Popeye’s Burger', 'Spinach & corn with cottage cheese, topped with cheese', 200, v],
      ['Red Indian', 'Cumin-infused beetroot & potato, topped with cheese', 200, v, 1],
      ['Crispy Grilled Paneer Burger', 'Marinated in homemade spices, panko-coated, with cheese', 210, v],
      ['Moroccan Chicken', 'Chicken mince with Moroccan spices & cheese', 220, h],
      ['Chicken Italiano', 'Minced chicken with homemade Italian herbs & cheese', 220, h],
      ['The Ghee Roast', 'Their own ghee roast chicken patty with cheese', 220, h],
      ['BBQ Chicken Burger', 'Chicken mince with BBQ spices, cheese & BBQ sauce', 250, h],
      ['Zinger Chicken Burger', 'Chicken in homemade spices, deep-fried, with cheese', 240, h, 1],
      ['Thunder Thighs', 'Herb-marinated, pan-seared chicken with cheese', 240, h],
      ['Halo Special Burger', 'Minced chicken with cheese, caramelised onions & a cheese slice', 240, h],
      ['Crispy Chicken Jalapeño', 'Spiced, deep-fried chicken with jalapeño & cheese', 250, h],
      ['Double Trouble', 'Two house patties, double cheese, fried egg, tomato & onion', 310, h],
      ['Fish in a Bun', 'Battered crispy fish, cucumber, onion, tomato, jalapeño, garlic mayo', 310, n, 1]] },
    { c: 'Paninis', img: 'panini', note: 'Italian long bread, grilled & served hot', items: [
      ['Egg & Cheese', 'Mashed egg & cheese sauce with fresh vegetables', 200, n, 1],
      ['Chicken Chilly Salami & Egg', 'Salami, fried egg & cheese with fresh vegetables', 200, h],
      ['Cajun-Style', 'Homemade Cajun spices, bell peppers, onions & cheese', [['Paneer', 210, v], ['Chicken', 210, h]]],
      ['Honey Mustard', 'Homemade honey mustard sauce with vegetables', [['Paneer', 210, v], ['Chicken', 210, h]]],
      ['Chicken Coleslaw', 'Chicken in creamy coleslaw', 210, h, 1]] },
    { c: 'Club sandwiches', img: 'club', items: [
      ['Veg Club Sandwich', 'Mayo, onion, tomato, cucumber over coleslaw & cheese', 170, v],
      ['Beetroot Club Sandwich', 'Spiced beetroot patty, coleslaw & cheese', 180, v],
      ['Pesto Mushroom', 'Mushroom in basil pesto with cheese', 210, v],
      ['Chicken Club Sandwich', 'Cheese, fried egg & diced chicken in mayo', 210, h],
      ['Pesto Chicken', 'Pesto chicken, cheese & fried egg', 230, h],
      ['BBQ Club', 'In BBQ sauce with cheese & fried egg', [['Paneer', 230, v], ['Mushroom', 230, v], ['Chicken', 230, h]]]] },
    { c: 'Steaks', note: 'With farm-fresh salad, your choice of sauce and rice', items: [
      ['Paneer Steak', '', 270, v], ['Chicken Steak', '', 315, h], ['Fish Steak', '', 370, n],
      ['Chicken Cordon Bleu', 'Stuffed with chicken salami & cheese, breaded & deep-fried', 370, h, 1],
      ['Stuffed Chicken Breast', 'Stuffed with herb chicken mince, grilled', 360, h]] },
    { c: 'Pasta', img: 'pasta', items: [
      ['Aglio Olio Peperoncino', 'Garlic, olive oil, chilli flakes, spaghetti & parmesan', [['Veg', 200, v], ['Chicken', 230, h], ['Fish', 230, n]]],
      ['Pasta Arrabiata', 'Tomato sauce, mixed veg & red chilli flakes', [['Veg', 220, v], ['Chicken', 260, h], ['Fish', 260, n]]],
      ['Pink Sauce Pasta', 'White & arrabiata sauce with penne & parmesan', [['Veg', 230, v], ['Chicken', 290, h], ['Fish', 290, n]]],
      ['Pasta Alfredo', 'Creamy Italian white sauce, penne & parmesan', [['Veg', 230, v], ['Chicken', 290, h], ['Fish', 290, n]]],
      ['Mushroom Alfredo', 'Mushroom & penne in creamy white sauce', [['Veg', 280, v], ['Chicken', 320, h], ['Fish', 330, n]]],
      ['Basil Pesto Pasta', 'Basil pesto, sautéed veg, penne & parmesan', [['Veg', 260, v], ['Chicken', 300, h], ['Fish', 300, n]]],
      ['Creamy Basil Pesto', 'Alfredo & basil pesto with veg, penne & parmesan', [['Veg', 280, v], ['Chicken', 330, h], ['Fish', 330, n]]],
      ['Lasagna Veg', 'Baked layers with mixed veg & cheese on creamy basil pesto', 290, v],
      ['Lasagna Chicken', 'Chicken bolognese & cheese on creamy basil pesto', 330, h]] },
    { c: 'Salads', note: 'Every salad comes with garlic bread', items: [
      ['Creamy Pesto', 'Zucchini, bell pepper, lettuce, olive, broccoli, super seeds, parmesan', 'SALAD'],
      ['Balsamic', 'Tomato, carrot, cucumber, bell pepper, olive, zucchini, lettuce', 'SALAD'],
      ['Honey Mustard', 'Lettuce, broccoli, zucchini, tomato, carrot, super seeds, parmesan', 'SALAD'],
      ['Creamy Italian', 'Bell pepper, tomato, olive, carrot, cucumber, onion, zucchini', 'SALAD'],
      ['Sweet Chilly', 'Olive, lettuce, broccoli, zucchini, carrot, super seeds, parmesan', 'SALAD']] },
    { c: 'Fries & dips', img: 'fries', items: [
      ['Plain Fries', '', [['Half', 80, v], ['Full', 130, v]]], ['Masala Fries', '', [['Half', 90, v], ['Full', 140, v]]],
      ['Peri Peri Fries', '', [['Half', 90, v], ['Full', 140, v]]], ['BBQ Fries', '', [['Half', 90, v], ['Full', 140, v]]],
      ['Dip', '', [['Cocktail', 25, v], ['Cheese', 25, v], ['Garlic aioli', 25, v], ['Honey mustard', 25, v]]]] },
    { c: 'Desserts', img: 'dessert', items: [
      ['Blueberry Cream Cheese Delight', '', 115, v, 1], ['Chocolate Hazelnut Mousse', '', 100, v],
      ['Toffee Cookie Crumble', '', 100, v], ['Panna Cotta', 'Weekly flavours', 150, v, 1]] },
    { c: 'Cold-pressed juices', img: 'juices', note: '250 ml. No added sugar or preservatives, as stated by Halo', items: [
      ['Watermelon & Mint', '', 110, v], ['Pomegranate, Watermelon, Beetroot, Mint', '', 110, v],
      ['Cucumber, Pineapple, Mint, Celery', '', 110, v], ['Aloe Vera, Lime, Honey', '', 110, v], ['Hibiscus, Honey, Basil Seeds', '', 110, v]] },
    { c: 'Cold drinks', items: [
      ['Home-brewed Iced Tea', '', [['Lemon', 90, v], ['Lemon grass', 90, v], ['Peach', 110, v]]],
      ['Pink Lady', '', 110, v], ['Green Apple Fizz', '', 110, v], ['Cold Coffee', '', 120, v],
      ['Flavoured Cold Coffee', '', [['Hazelnut', 150, v], ['Caramel', 150, v], ['Vanilla', 150, v]]],
      ['Fresh Lime Soda', '', 60, v], ['Water Bottle', '', 30, v]] },
    { c: 'Hot drinks', items: [
      ['Coffee', '', 70, v], ['Tea', '', 50, v], ['Green Tea', '', 60, v], ['Blood Orange', '', 90, v],
      ['Strawberry Lime', '', 90, v], ['Korean Ginseng Tea', '', 90, v], ['Butterfly Pea Mystery Tea', '', 90, v]] }];
  const SALAD = [['Veg', 230, v], ['Paneer', 260, v], ['Egg', 250, n], ['Chicken', 260, h], ['Fish', 260, n]];
  let k = 0; const ITEMS = [];
  MENU.forEach(cat => { cat.items = cat.items.map(([nm, d, p, t, sp]) => {
    const it = { id: 'm' + (k++), n: nm, d, c: cat.c, sp: !!sp };
    if (p === 'SALAD') p = SALAD;
    if (Array.isArray(p)) { it.opts = p.map(([l, pr, ty]) => ({ l, p: pr, t: ty })); it.p = Math.min(...p.map(x => x[1])); it.t = p.some(x => x[2] === v) ? (p.every(x => x[2] === v) ? v : 'both') : n; }
    else { it.p = p; it.t = t; }
    ITEMS.push(it); return it; }); });

  // Tables: a garden map. Positions are % of the map box. Layout and seats: owner to confirm.
  const TABLES = [
    { id: 'G1', z: 'Garden', s: 6, x: 14, y: 30 }, { id: 'G2', z: 'Garden', s: 6, x: 34, y: 30 }, { id: 'G3', z: 'Garden', s: 4, x: 54, y: 30 },
    { id: 'G4', z: 'Garden', s: 4, x: 14, y: 56 }, { id: 'G5', z: 'Garden', s: 6, x: 34, y: 56 }, { id: 'G6', z: 'Garden', s: 4, x: 54, y: 56 },
    { id: 'S1', z: 'By the steps', s: 2, x: 16, y: 84 }, { id: 'S2', z: 'By the steps', s: 2, x: 34, y: 84 },
    { id: 'C1', z: 'Covered, by the house', s: 8, x: 82, y: 22 }, { id: 'C2', z: 'Covered, by the house', s: 8, x: 82, y: 44 },
    { id: 'C3', z: 'Covered, by the house', s: 6, x: 82, y: 66 }, { id: 'C4', z: 'Covered, by the house', s: 4, x: 82, y: 86 }];

  // ---------- store ----------
  const KEY = 'halo-demo-v1', bc = 'BroadcastChannel' in window ? new BroadcastChannel('halo-demo') : null, subs = [];
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { orders: [], tables: {}, seq: 100 }; } catch (e) { return { orders: [], tables: {}, seq: 100 }; } };
  const save = s => { localStorage.setItem(KEY, JSON.stringify(s)); bc && bc.postMessage(1); subs.forEach(f => f(s)); };
  const notify = () => { const s = load(); subs.forEach(f => f(s)); };
  addEventListener('storage', e => { if (e.key === KEY) notify(); });
  bc && (bc.onmessage = notify);
  const store = {
    get: load, on: f => { subs.push(f); f(load()); },
    place(table, lines, name) { const s = load(); const id = ++s.seq; s.orders.push({ id, table, lines, name: name || '', st: 'new', t: Date.now() }); s.tables[table] = Object.assign(s.tables[table] || {}, { open: true }); save(s); return id; },
    set(id, st) { const s = load(); const o = s.orders.find(x => x.id === id); if (o) { o.st = st; o['t_' + st] = Date.now(); } save(s); },
    askBill(table) { const s = load(); s.tables[table] = Object.assign(s.tables[table] || {}, { bill: Date.now() }); save(s); },
    pay(table, mode) { const s = load(); const b = bill(s, table); s.orders.forEach(o => { if (o.table === table && o.st !== 'paid' && o.st !== 'void') { o.st = 'paid'; o.paid = Date.now(); o.mode = mode; } });
      (s.paidLog = s.paidLog || []).push({ table, total: b.total, mode, t: Date.now() }); s.tables[table] = { open: false, lastPaid: Date.now() }; save(s); },
    reset() { save({ orders: [], tables: {}, seq: 100 }); } };
  const GST = 0.05; // Restaurant service, 2.5% CGST + 2.5% SGST. Confirm with the café's accountant.
  function bill(s, table) { const lines = {}; s.orders.filter(o => o.table === table && !['paid', 'void'].includes(o.st)).forEach(o => o.lines.forEach(l => { const key = l.id + '|' + (l.o || ''); lines[key] = lines[key] || Object.assign({}, l, { q: 0 }); lines[key].q += l.q; }));
    const L = Object.values(lines), sub = L.reduce((a, l) => a + l.q * l.p, 0), cg = Math.round(sub * GST / 2 * 100) / 100, raw = sub + cg * 2, total = Math.round(raw);
    return { lines: L, sub, cgst: cg, sgst: cg, round: Math.round((total - raw) * 100) / 100, total }; }
  const rs = x => '₹' + Number(x).toLocaleString('en-IN', { minimumFractionDigits: x % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m + ' min ago'; };
  window.HALO = { MENU, ITEMS, TABLES, store, bill, rs, ago, GST, phone: ['84848 56270', '96111 33423'] };
})();
