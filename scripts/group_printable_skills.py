"""Group printable cards by teaching skill without changing their PDF or preview links."""
from pathlib import Path
import re, unicodedata, html, collections
ROOT=Path(__file__).resolve().parents[1]
def norm(s):
    return ''.join(c for c in unicodedata.normalize('NFD',html.unescape(s).lower()) if unicodedata.category(c)!='Mn').replace('\xa0',' ')
rules={
'calcul-mental':[
('Doubles, presque doubles et moitiés',r'double|moitie'),
('Compléments à 1 000',r'complement.*1[\s_-]?000'),
('Compléments à 100',r'complement.*100'),
('Compléments à 10',r'complement.*10\b'),
('Tables de multiplication',r'table.*multiplication|tables enchant|mission multiplication|memoriser les tables'),
('Division et partage',r'division|groupement et partage'),
('Ajouter ou soustraire 9, 19, 29',r'sorcellerie|(?:ajouter|soustraire|enlever).{0,35}\b9\b|[+−-]9\b'),
('Ajouter ou soustraire 1, 10, 100',r'labo des calculs|poissons des nombres'),
('Franchir la dizaine',r'franchir|passage par 10'),
('Soustraire à 100 ou à 10',r'soustraire.*(?:100|10)\b'),
('Additions',r'addition'),
('Soustractions',r'soustraction|soustraire'),
('Calcul mental : entraînement et évaluations',r'.*')],
'numeration':[
('Droites graduées et repérage',r'droite|ligne gradue|popeye|t-rex'),
('Encadrer les nombres',r'encadr|fritz'),
('Pairs et impairs',r'pair|impair'),
('Suites numériques',r'suite numerique|kangourou'),
('Comparer et ranger les nombres',r'ordonner|ranger|comparer deux|bulles en duo|crabes des salines'),
('Composer, décomposer et représenter',r'montessori|composer|decomposer|representation'),
('Lire, écrire et réviser les nombres',r'.*')],
'calcul-pose':[
('Additions sans retenue',r'addition.*sans (?:echange|retenue)'),
('Additions avec retenue',r'addition.*(?:avec|retenue)'),
('Soustractions sans échange',r'soustraction.*sans'),
('Soustractions avec échanges',r'cassage|soustraction.*avec'),
('Calcul posé : entraînement',r'.*')],
'grammaire':[
('Genre et nombre des noms',r'genre|masculin|feminin|singulier|pluriel'),
('Pronoms personnels sujets',r'pronom'),
('Adjectifs qualificatifs',r'adjectif'),
('Accords dans le groupe nominal',r'accord'),
('Verbes et phrase',r'verbe'),
('Révisions de grammaire',r'.*')],
'conjugaison':[
('Imparfait',r'imparfait'),('Futur simple',r'futur'),('Passé composé',r'passe compose'),('Présent',r'.*')],
'vocabulaire':[
('Synonymes',r'synonyme'),('Antonymes',r'antonyme|contraire'),('Mots-étiquettes',r'etiquette'),('Ordre alphabétique et révisions',r'.*')],
'orthographe':[('Dictées',r'dictee'),('Orthographe et accords',r'.*')],
'problemes':[('Modèles en barres et résolution de problèmes',r'.*')],
'fractions':[('Fractions : lire, représenter et calculer',r'.*')],
'codage':[('Programmer des déplacements',r'.*')],
'lecture':[('Lecture et compréhension',r'.*')],
'cahiers-et-revisions':[('Cahiers et révisions',r'.*')]
}
card_re=re.compile(r'<article class="resource"[^>]*>[\s\S]*?</article>')
grid_re=re.compile(r'<div class="cards">((?:<article class="resource"[^>]*>[\s\S]*?</article>\s*)+)</div>')
total=0
for p in sorted((ROOT/'ressources-a-imprimer').glob('*/*/index.html')):
    domain=p.parent.name
    if domain not in rules: continue
    s=p.read_text(encoding='utf-8')
    if 'class="skill-section"' in s: continue
    m=grid_re.search(s)
    if not m: continue
    grouped=collections.defaultdict(list)
    for card in card_re.findall(m.group(1)):
        title=re.search(r'<h3>(.*?)</h3>',card,re.S)
        desc=re.search(r'</h3><p>(.*?)</p>',card,re.S)
        t=norm((title.group(1) if title else '')+' '+(desc.group(1) if desc else ''))
        name=next(label for label,pat in rules[domain] if re.search(pat,t))
        grouped[name].append(card)
    parts=[]
    nav=[]
    for i,(name,_) in enumerate(rules[domain]):
        if not grouped[name]: continue
        ident='competence-'+str(i+1)
        n=len(grouped[name])
        nav.append(f'<a class="tile" href="#{ident}">{html.escape(name)} · {n} PDF</a>')
        parts.append(f'<section class="skill-section" id="{ident}"><h2>{html.escape(name)}</h2><div class="cards">'+''.join(grouped[name])+'</div></section>')
    body='<nav class="tiles skill-navigation" aria-label="Compétences">'+''.join(nav)+'</nav>'+''.join(parts)
    s=s[:m.start()]+body+s[m.end():]
    s=s.replace(r'/[\\u0300-\\u036f]/g',r'/[\u0300-\u036f]/g')
    p.write_text(s,encoding='utf-8')
    total+=len(grouped)
    print(p.relative_to(ROOT),len(grouped),sum(map(len,grouped.values())))
print('Skill sections:',total)
