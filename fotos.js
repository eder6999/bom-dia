/* Banco de fotos gratuitas (Unsplash License: uso livre, sem necessidade de crédito) */
window.BD_FOTOS = {
  rosas: ['photo-1712258091854-ac9460506a76', 'photo-1629829648364-29f5c88b1809', 'photo-1602755656801-8b88180f7b4c', 'photo-1787255402894-4d871a27fb39', 'photo-1778683093237-672ad64a4dc3', 'photo-1685838053158-efabe8adf5e1', 'photo-1705735777179-2731fc647f3a', 'photo-1714283576947-ee6808545c87', 'photo-1696372356757-fd8612797a7a', 'photo-1725042318264-c8494cf7edca', 'photo-1711815692422-cbc14b748562', 'photo-1787255402537-fbfa649f2f17', 'photo-1626520384131-06849a4f70b3', 'photo-1560628213-fe65b6a6d4dd'],
  flores: ['photo-1582794543139-8ac9cb0f7b11', 'photo-1762969217496-32d784e7e557', 'photo-1572454591674-2739f30d8c40', 'photo-1763073064881-9bf81eadd3e2', 'photo-1561848355-890d054dc55a', 'photo-1776193550326-fb87ffba0442', 'photo-1587317996237-eddd7e834d84', 'photo-1523694576729-dc99e9c0f9b4', 'photo-1579783900882-c0d3dad7b119', 'photo-1523693916903-027d144a2b7d', 'photo-1457089328109-e5d9bd499191', 'photo-1561181286-d3fee7d55364'],
  girassois: ['photo-1540039906769-84cf3d448bc1', 'photo-1764484636506-cf6398999671', 'photo-1601612654262-53eab71cbf1a', 'photo-1698311188164-b31f37930fdc', 'photo-1721059050925-1bcf0a93c81f', 'photo-1696342689755-fea6fbd4c122', 'photo-1663151861683-c1ee9668219b', 'photo-1701351066459-ffd4127a2f21', 'photo-1698311188139-82965653e87e', 'photo-1698311188134-835ce67fa436', 'photo-1659736092349-ff64bb056505', 'photo-1642822232418-8fb2d4b20b85', 'photo-1599497701116-a2b6eadf7343'],
  amanhecer: ['photo-1540979388789-6cee28a1cdc9', 'photo-1574726252024-83b799196f99', 'photo-1498278854500-7c206daa073b', 'photo-1516748797119-1456fdcc3201', 'photo-1542662565-7e4b66bae529', 'photo-1500389783522-18c9d0d14cbc', 'photo-1624896569272-2fdd8944fa24', 'photo-1692626972467-16047b8694a6', 'photo-1638305883913-ba9dbe651f70', 'photo-1638180198901-7e09512f841f', 'photo-1545717603-7eee1b49c4f3', 'photo-1548853879-e3135725174c', 'photo-1694507482314-a429436d4a0a', 'photo-1610381872523-8de23c88fa65'],
  paisagens: ['photo-1604715686140-d5bef96c8b9d', 'photo-1568190538421-53523065d4b8', 'photo-1602526798976-ff581a4d66df', 'photo-1763257434725-1cd1327f2185', 'photo-1729799618381-808e444dc4c4', 'photo-1650647526156-ba82b0142686', 'photo-1764167447343-b59bd9110fba', 'photo-1579847667278-e426babb2a6d', 'photo-1684929954083-f10c179ed96d', 'photo-1600257729950-13a634d32697', 'photo-1784889821435-388c5c6e9f49', 'photo-1719776461482-5c4b8ac38e45', 'photo-1621773734965-3bb03377ecef', 'photo-1773596300860-a638aff54686'],
  natal: ['photo-1510798831971-661eb04b3739', 'photo-1607196707151-2db8b71294ba', 'photo-1606589122601-c20330ddbd90', 'photo-1768209911426-48cadde4b9c9', 'photo-1606940630684-175ee6cca725', 'photo-1765723822143-6820604c22cc', 'photo-1699726745884-47a490caf4f9', 'photo-1734800548139-df9b9751e5c8', 'photo-1670914125693-1c8fb2498e12', 'photo-1699726745928-f624f64d28b9', 'photo-1766391374856-eccaa085b661', 'photo-1639610778379-2ee7856f422d', 'photo-1607196804955-829a5a0a4292'],
  noite: ['photo-1507502707541-f369a3b18502', 'photo-1581886573745-4487c55d95f8', 'photo-1628029799784-50d803e64ea0', 'photo-1590005510163-dec35d52ddcd', 'photo-1609668233461-019a1e3188ec', 'photo-1762496991966-584520e6ff1a', 'photo-1605776502818-8d2103f63a25', 'photo-1669764721666-915960e73e0d', 'photo-1507499739999-097706ad8914', 'photo-1693418777220-e94f65d4cd4d', 'photo-1622017911841-393419c24e58', 'photo-1762710940358-e3351cc9ff34', 'photo-1592542453915-2fd2322f1751', 'photo-1620055374842-145f66ec4652']
};
window.bankBg = async function (theme, per) {
  const map = { 'Rosas': 'rosas', 'Flores': 'flores', 'Girassóis': 'girassois', 'Nascer do sol': 'amanhecer', 'Paisagens': 'paisagens', 'Natal': 'natal' };
  const k = per === 'noite' && theme !== 'Natal' ? 'noite' : (map[theme] || 'flores');
  const list = window.BD_FOTOS[k];
  let used = [];
  try { used = JSON.parse(localStorage.getItem('bd_fu') || '[]'); } catch (e) {}
  const fresh = list.filter((x) => !used.includes(x));
  const pool = fresh.length ? fresh : list;
  const id = pool[Math.floor(Math.random() * pool.length)];
  used.push(id);
  try { localStorage.setItem('bd_fu', JSON.stringify(used.slice(-70))); } catch (e) {}
  const r = await fetch('https://images.unsplash.com/' + id + '?w=1080&h=1350&fit=crop&q=80', { mode: 'cors' });
  if (!r.ok) throw new Error('foto ' + r.status);
  return await createImageBitmap(await r.blob());
};
