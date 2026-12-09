from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
grids=[[36,4,4,2,80,10,10,5,3,9,7,7,10,4,7,49,10,8,4,28,8,100,10,60,30,7,8,2,30,10,4,2,2,10,9,7,12,10,10,28,4,7,20,6,5,3,9,24,3,4,7,28,48,20,4,6,7,3,5,9,8,60,2,4,8,9,63,2,6,10,10,10,5,27,5,7,8,3,24,6,10],[9,6,4,7,7,6,4,1,4,42,10,7,14,40,8,5,9,7,6,5,7,2,4,7,28,6,24,7,4,49,7,2,45,42,2,4,10,1,3,2,63,9,8,80,6,6,4,4,7,5,5,10,8,4,12,1,9,6,5,15,7,10,4,5,2,6,8,2,8,3,6,7,6,8,6,7,56,3,24,5,7],[3,8,10,4,8,32,10,8,50,10,10,56,5,9,90,10,10,5,5,8,35,5,7,9,2,42,10,7,9,4,6,7,10,5,7,8,8,6,45,10,2,9,18,6,6,3,2,70,9,1,9,5,2,48,24,12,5,32,4,8,8,5,20,9,5,45,10,5,7,40,6,2,60,6,10,3,2,10,3,6,10],[48,8,6,3,9,6,5,4,8,18,3,7,5,35,8,5,6,8,3,3,8,3,32,48,25,1,10,14,7,6,8,6,3,8,8,7,3,2,4,6,7,18,1,3,70,9,5,7,80,5,9,5,3,7,4,6,10,8,20,15,8,3,12,36,8,3,10,10,6,1,4,8,3,48,30,9,2,3,3,7,7],[10,25,5,5,6,5,64,8,8,10,3,12,4,2,7,2,8,10,100,3,5,7,7,7,42,2,7,4,3,14,24,5,2,6,4,8,15,90,3,8,35,4,3,1,7,2,8,10,48,3,4,4,16,6,4,100,4,9,8,3,9,9,81,6,10,6,5,3,6,9,2,8,10,10,3,9,27,5,2,10,6],[3,9,2,6,72,3,8,80,40,30,5,6,4,36,8,8,7,5,54,4,50,24,4,10,9,7,8,6,4,36,5,9,6,3,10,48,9,3,7,4,10,21,30,6,6,3,4,7,4,9,10,8,3,6,28,5,3,4,3,20,18,9,5,9,12,10,6,10,9,6,54,30,8,7,8,2,4,10,18,6,3],[9,5,8,60,63,9,5,4,20,2,10,48,10,10,7,6,10,60,18,6,6,3,5,6,9,8,2,10,60,8,9,9,2,5,6,4,4,5,16,2,8,9,6,1,2,8,3,50,6,7,8,81,6,9,4,5,5,9,4,16,6,8,8,4,15,63,6,6,8,8,2,6,16,27,9,3,24,10,16,2,2],[5,10,3,30,4,6,4,4,3,1,9,49,2,27,12,4,7,5,5,16,7,8,3,9,56,10,15,2,4,7,4,7,56,3,8,40,48,4,8,5,7,6,9,54,7,8,10,9,8,20,5,60,4,2,6,9,35,5,2,28,3,10,12,81,5,5,7,10,4,10,3,6,3,8,7,35,6,7,4,9,5],[4,9,3,9,9,81,7,10,9,6,90,1,63,9,8,5,8,40,15,10,18,9,7,10,8,3,5,5,9,3,8,6,9,6,10,70,3,7,6,60,4,2,3,7,4,9,7,2,1,12,30,10,2,8,64,24,4,14,81,8,6,4,45,8,3,9,9,2,5,5,9,4,8,8,9,6,30,20,5,3,5],[9,4,2,2,20,7,6,6,4,25,7,14,5,9,15,3,8,24,3,5,4,7,5,56,3,5,10,3,10,5,3,2,8,7,9,10,12,6,2,6,24,3,90,8,8,7,5,9,8,6,3,18,9,10,10,6,4,9,48,8,6,4,5,10,2,42,18,3,6,8,36,5,6,63,9,7,7,10,9,90,25]]
styles=getSampleStyleSheet()
styles.add(ParagraphStyle(name='Instruction',fontSize=12,leading=17,spaceAfter=12))
story=[]
for correction in (False,True):
 for k,g in enumerate(grids,1):
  sol=[]
  for r in range(9):
   for c in range(9):
    for dr,dc in [(0,1),(1,0),(1,1),(1,-1)]:
     if 0<=r+2*dr<9 and 0<=c+2*dc<9:
      a,b,d=[(r+i*dr)*9+c+i*dc for i in range(3)]
      if g[a]*g[b]==g[d]: sol.append((a,b,d))
      elif g[d]*g[b]==g[a]: sol.append((d,b,a))
  assert len(sol)==20
  story.append(Paragraph(('Corrigé' if correction else 'La grille mystère')+' — CE2 • Grille '+str(k),styles['Title']))
  story.append(Paragraph('Les coordonnées sont données sous la forme (ligne, colonne).' if correction else 'Prénom : __________________________   Date : ______________',styles['Instruction']))
  story.append(Paragraph('Retrouve 20 multiplications. Entoure trois cases voisines et alignées : deux facteurs et leur produit. Tu peux lire dans les deux sens, horizontalement, verticalement ou en diagonale.' if not correction else 'Les 20 triplés sont repérés ci-dessous. Les cases utilisées sont grisées.',styles['Instruction']))
  data=[['']+list(range(1,10))]+[[r+1]+g[r*9:r*9+9] for r in range(9)]
  t=Table(data,colWidths=[24]+[42]*9,rowHeights=[22]+[42]*9)
  ts=[('GRID',(1,1),(-1,-1),.7,colors.black),('ALIGN',(0,0),(-1,-1),'CENTER'),('VALIGN',(0,0),(-1,-1),'MIDDLE'),('FONTNAME',(1,1),(-1,-1),'Helvetica-Bold'),('FONTSIZE',(1,1),(-1,-1),19),('TEXTCOLOR',(0,0),(-1,0),colors.HexColor('#475569')),('TEXTCOLOR',(0,0),(0,-1),colors.HexColor('#475569'))]
  if correction:
   for i in set(x for s in sol for x in s): ts.append(('BACKGROUND',(i%9+1,i//9+1),(i%9+1,i//9+1),colors.HexColor('#e2e8f0')))
  t.setStyle(TableStyle(ts));story.append(t);story.append(Spacer(1,12))
  if correction:
   def coord(i): return f'({i//9+1},{i%9+1})'
   entries=[f'{g[a]} × {g[b]} = {g[d]} : {coord(a)} {coord(b)} {coord(d)}' for a,b,d in sol]
   t=Table([[entries[i],entries[i+10]] for i in range(10)],colWidths=[250,250]);t.setStyle(TableStyle([('FONTSIZE',(0,0),(-1,-1),9),('BOTTOMPADDING',(0,0),(-1,-1),4)]));story.append(t)
  else:
   story.append(Paragraph('Écris les égalités que tu as trouvées :',styles['Instruction']))
   t=Table([[f'{i+1}. __________________',f'{i+11}. __________________'] for i in range(10)],colWidths=[245,245],rowHeights=17);story.append(t)
  story.append(PageBreak())
story.pop()
out=Path('pdf/grille-mystere-ce2.pdf');out.parent.mkdir(exist_ok=True)
SimpleDocTemplate(str(out),pagesize=A4,leftMargin=40,rightMargin=40,topMargin=30,bottomMargin=30,title='La grille mystère CE2 — Exercices et corrigés').build(story)

from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
grids=[[36,4,4,2,80,10,10,5,3,9,7,7,10,4,7,49,10,8,4,28,8,100,10,60,30,7,8,2,30,10,4,2,2,10,9,7,12,10,10,28,4,7,20,6,5,3,9,24,3,4,7,28,48,20,4,6,7,3,5,9,8,60,2,4,8,9,63,2,6,10,10,10,5,27,5,7,8,3,24,6,10],[9,6,4,7,7,6,4,1,4,42,10,7,14,40,8,5,9,7,6,5,7,2,4,7,28,6,24,7,4,49,7,2,45,42,2,4,10,1,3,2,63,9,8,80,6,6,4,4,7,5,5,10,8,4,12,1,9,6,5,15,7,10,4,5,2,6,8,2,8,3,6,7,6,8,6,7,56,3,24,5,7],[3,8,10,4,8,32,10,8,50,10,10,56,5,9,90,10,10,5,5,8,35,5,7,9,2,42,10,7,9,4,6,7,10,5,7,8,8,6,45,10,2,9,18,6,6,3,2,70,9,1,9,5,2,48,24,12,5,32,4,8,8,5,20,9,5,45,10,5,7,40,6,2,60,6,10,3,2,10,3,6,10],[48,8,6,3,9,6,5,4,8,18,3,7,5,35,8,5,6,8,3,3,8,3,32,48,25,1,10,14,7,6,8,6,3,8,8,7,3,2,4,6,7,18,1,3,70,9,5,7,80,5,9,5,3,7,4,6,10,8,20,15,8,3,12,36,8,3,10,10,6,1,4,8,3,48,30,9,2,3,3,7,7],[10,25,5,5,6,5,64,8,8,10,3,12,4,2,7,2,8,10,100,3,5,7,7,7,42,2,7,4,3,14,24,5,2,6,4,8,15,90,3,8,35,4,3,1,7,2,8,10,48,3,4,4,16,6,4,100,4,9,8,3,9,9,81,6,10,6,5,3,6,9,2,8,10,10,3,9,27,5,2,10,6],[3,9,2,6,72,3,8,80,40,30,5,6,4,36,8,8,7,5,54,4,50,24,4,10,9,7,8,6,4,36,5,9,6,3,10,48,9,3,7,4,10,21,30,6,6,3,4,7,4,9,10,8,3,6,28,5,3,4,3,20,18,9,5,9,12,10,6,10,9,6,54,30,8,7,8,2,4,10,18,6,3],[9,5,8,60,63,9,5,4,20,2,10,48,10,10,7,6,10,60,18,6,6,3,5,6,9,8,2,10,60,8,9,9,2,5,6,4,4,5,16,2,8,9,6,1,2,8,3,50,6,7,8,81,6,9,4,5,5,9,4,16,6,8,8,4,15,63,6,6,8,8,2,6,16,27,9,3,24,10,16,2,2],[5,10,3,30,4,6,4,4,3,1,9,49,2,27,12,4,7,5,5,16,7,8,3,9,56,10,15,2,4,7,4,7,56,3,8,40,48,4,8,5,7,6,9,54,7,8,10,9,8,20,5,60,4,2,6,9,35,5,2,28,3,10,12,81,5,5,7,10,4,10,3,6,3,8,7,35,6,7,4,9,5],[4,9,3,9,9,81,7,10,9,6,90,1,63,9,8,5,8,40,15,10,18,9,7,10,8,3,5,5,9,3,8,6,9,6,10,70,3,7,6,60,4,2,3,7,4,9,7,2,1,12,30,10,2,8,64,24,4,14,81,8,6,4,45,8,3,9,9,2,5,5,9,4,8,8,9,6,30,20,5,3,5],[9,4,2,2,20,7,6,6,4,25,7,14,5,9,15,3,8,24,3,5,4,7,5,56,3,5,10,3,10,5,3,2,8,7,9,10,12,6,2,6,24,3,90,8,8,7,5,9,8,6,3,18,9,10,10,6,4,9,48,8,6,4,5,10,2,42,18,3,6,8,36,5,6,63,9,7,7,10,9,90,25]]
styles=getSampleStyleSheet()
styles.add(ParagraphStyle(name='Instruction',fontSize=12,leading=17,spaceAfter=12))
story=[]
for correction in (False,True):
 for k,g in enumerate(grids,1):
  sol=[]
  for r in range(9):
   for c in range(9):
    for dr,dc in [(0,1),(1,0),(1,1),(1,-1)]:
     if 0<=r+2*dr<9 and 0<=c+2*dc<9:
      a,b,d=[(r+i*dr)*9+c+i*dc for i in range(3)]
      if g[a]*g[b]==g[d]: sol.append((a,b,d))
      elif g[d]*g[b]==g[a]: sol.append((d,b,a))
  assert len(sol)==20
  story.append(Paragraph(('Answer key' if correction else 'Mystery Grid')+' — Grade 3 • Grid '+str(k),styles['Title']))
  story.append(Paragraph('Coordinates are given as (row, column).' if correction else 'Name: __________________________   Date: ______________',styles['Instruction']))
  story.append(Paragraph('Find 20 multiplications. Circle three adjacent cells in a straight line: two factors and their product. Read in either direction, horizontally, vertically or diagonally.' if not correction else 'The 20 triples are listed below. The cells used are shaded.',styles['Instruction']))
  data=[['']+list(range(1,10))]+[[r+1]+g[r*9:r*9+9] for r in range(9)]
  t=Table(data,colWidths=[24]+[42]*9,rowHeights=[22]+[42]*9)
  ts=[('GRID',(1,1),(-1,-1),.7,colors.black),('ALIGN',(0,0),(-1,-1),'CENTER'),('VALIGN',(0,0),(-1,-1),'MIDDLE'),('FONTNAME',(1,1),(-1,-1),'Helvetica-Bold'),('FONTSIZE',(1,1),(-1,-1),19),('TEXTCOLOR',(0,0),(-1,0),colors.HexColor('#475569')),('TEXTCOLOR',(0,0),(0,-1),colors.HexColor('#475569'))]
  if correction:
   for i in set(x for s in sol for x in s): ts.append(('BACKGROUND',(i%9+1,i//9+1),(i%9+1,i//9+1),colors.HexColor('#e2e8f0')))
  t.setStyle(TableStyle(ts));story.append(t);story.append(Spacer(1,12))
  if correction:
   def coord(i): return f'({i//9+1},{i%9+1})'
   entries=[f'{g[a]} × {g[b]} = {g[d]} : {coord(a)} {coord(b)} {coord(d)}' for a,b,d in sol]
   t=Table([[entries[i],entries[i+10]] for i in range(10)],colWidths=[250,250]);t.setStyle(TableStyle([('FONTSIZE',(0,0),(-1,-1),9),('BOTTOMPADDING',(0,0),(-1,-1),4)]));story.append(t)
  else:
   story.append(Paragraph('Write the equations you found:',styles['Instruction']))
   t=Table([[f'{i+1}. __________________',f'{i+11}. __________________'] for i in range(10)],colWidths=[245,245],rowHeights=17);story.append(t)
  story.append(PageBreak())
story.pop()
out=Path('pdf/grille-mystere-ce2-en.pdf');out.parent.mkdir(exist_ok=True)
SimpleDocTemplate(str(out),pagesize=A4,leftMargin=40,rightMargin=40,topMargin=30,bottomMargin=30,title='Mystery Grid Grade 3 — Exercises and answers').build(story)

from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
grids=[[36,4,4,2,80,10,10,5,3,9,7,7,10,4,7,49,10,8,4,28,8,100,10,60,30,7,8,2,30,10,4,2,2,10,9,7,12,10,10,28,4,7,20,6,5,3,9,24,3,4,7,28,48,20,4,6,7,3,5,9,8,60,2,4,8,9,63,2,6,10,10,10,5,27,5,7,8,3,24,6,10],[9,6,4,7,7,6,4,1,4,42,10,7,14,40,8,5,9,7,6,5,7,2,4,7,28,6,24,7,4,49,7,2,45,42,2,4,10,1,3,2,63,9,8,80,6,6,4,4,7,5,5,10,8,4,12,1,9,6,5,15,7,10,4,5,2,6,8,2,8,3,6,7,6,8,6,7,56,3,24,5,7],[3,8,10,4,8,32,10,8,50,10,10,56,5,9,90,10,10,5,5,8,35,5,7,9,2,42,10,7,9,4,6,7,10,5,7,8,8,6,45,10,2,9,18,6,6,3,2,70,9,1,9,5,2,48,24,12,5,32,4,8,8,5,20,9,5,45,10,5,7,40,6,2,60,6,10,3,2,10,3,6,10],[48,8,6,3,9,6,5,4,8,18,3,7,5,35,8,5,6,8,3,3,8,3,32,48,25,1,10,14,7,6,8,6,3,8,8,7,3,2,4,6,7,18,1,3,70,9,5,7,80,5,9,5,3,7,4,6,10,8,20,15,8,3,12,36,8,3,10,10,6,1,4,8,3,48,30,9,2,3,3,7,7],[10,25,5,5,6,5,64,8,8,10,3,12,4,2,7,2,8,10,100,3,5,7,7,7,42,2,7,4,3,14,24,5,2,6,4,8,15,90,3,8,35,4,3,1,7,2,8,10,48,3,4,4,16,6,4,100,4,9,8,3,9,9,81,6,10,6,5,3,6,9,2,8,10,10,3,9,27,5,2,10,6],[3,9,2,6,72,3,8,80,40,30,5,6,4,36,8,8,7,5,54,4,50,24,4,10,9,7,8,6,4,36,5,9,6,3,10,48,9,3,7,4,10,21,30,6,6,3,4,7,4,9,10,8,3,6,28,5,3,4,3,20,18,9,5,9,12,10,6,10,9,6,54,30,8,7,8,2,4,10,18,6,3],[9,5,8,60,63,9,5,4,20,2,10,48,10,10,7,6,10,60,18,6,6,3,5,6,9,8,2,10,60,8,9,9,2,5,6,4,4,5,16,2,8,9,6,1,2,8,3,50,6,7,8,81,6,9,4,5,5,9,4,16,6,8,8,4,15,63,6,6,8,8,2,6,16,27,9,3,24,10,16,2,2],[5,10,3,30,4,6,4,4,3,1,9,49,2,27,12,4,7,5,5,16,7,8,3,9,56,10,15,2,4,7,4,7,56,3,8,40,48,4,8,5,7,6,9,54,7,8,10,9,8,20,5,60,4,2,6,9,35,5,2,28,3,10,12,81,5,5,7,10,4,10,3,6,3,8,7,35,6,7,4,9,5],[4,9,3,9,9,81,7,10,9,6,90,1,63,9,8,5,8,40,15,10,18,9,7,10,8,3,5,5,9,3,8,6,9,6,10,70,3,7,6,60,4,2,3,7,4,9,7,2,1,12,30,10,2,8,64,24,4,14,81,8,6,4,45,8,3,9,9,2,5,5,9,4,8,8,9,6,30,20,5,3,5],[9,4,2,2,20,7,6,6,4,25,7,14,5,9,15,3,8,24,3,5,4,7,5,56,3,5,10,3,10,5,3,2,8,7,9,10,12,6,2,6,24,3,90,8,8,7,5,9,8,6,3,18,9,10,10,6,4,9,48,8,6,4,5,10,2,42,18,3,6,8,36,5,6,63,9,7,7,10,9,90,25]]
styles=getSampleStyleSheet()
styles.add(ParagraphStyle(name='Instruction',fontSize=12,leading=17,spaceAfter=12))
story=[]
for correction in (False,True):
 for k,g in enumerate(grids,1):
  sol=[]
  for r in range(9):
   for c in range(9):
    for dr,dc in [(0,1),(1,0),(1,1),(1,-1)]:
     if 0<=r+2*dr<9 and 0<=c+2*dc<9:
      a,b,d=[(r+i*dr)*9+c+i*dc for i in range(3)]
      if g[a]*g[b]==g[d]: sol.append((a,b,d))
      elif g[d]*g[b]==g[a]: sol.append((d,b,a))
  assert len(sol)==20
  story.append(Paragraph(('Soluciones' if correction else 'Cuadrícula misteriosa')+' — 3.º de Primaria • Cuadrícula '+str(k),styles['Title']))
  story.append(Paragraph('Las coordenadas se indican como (fila, columna).' if correction else 'Nombre: __________________________   Fecha: ______________',styles['Instruction']))
  story.append(Paragraph('Encuentra 20 multiplicaciones. Rodea tres casillas contiguas y alineadas: dos factores y su producto. Lee en ambos sentidos, en horizontal, vertical o diagonal.' if not correction else 'Los 20 tríos se indican abajo. Las casillas utilizadas están sombreadas.',styles['Instruction']))
  data=[['']+list(range(1,10))]+[[r+1]+g[r*9:r*9+9] for r in range(9)]
  t=Table(data,colWidths=[24]+[42]*9,rowHeights=[22]+[42]*9)
  ts=[('GRID',(1,1),(-1,-1),.7,colors.black),('ALIGN',(0,0),(-1,-1),'CENTER'),('VALIGN',(0,0),(-1,-1),'MIDDLE'),('FONTNAME',(1,1),(-1,-1),'Helvetica-Bold'),('FONTSIZE',(1,1),(-1,-1),19),('TEXTCOLOR',(0,0),(-1,0),colors.HexColor('#475569')),('TEXTCOLOR',(0,0),(0,-1),colors.HexColor('#475569'))]
  if correction:
   for i in set(x for s in sol for x in s): ts.append(('BACKGROUND',(i%9+1,i//9+1),(i%9+1,i//9+1),colors.HexColor('#e2e8f0')))
  t.setStyle(TableStyle(ts));story.append(t);story.append(Spacer(1,12))
  if correction:
   def coord(i): return f'({i//9+1},{i%9+1})'
   entries=[f'{g[a]} × {g[b]} = {g[d]} : {coord(a)} {coord(b)} {coord(d)}' for a,b,d in sol]
   t=Table([[entries[i],entries[i+10]] for i in range(10)],colWidths=[250,250]);t.setStyle(TableStyle([('FONTSIZE',(0,0),(-1,-1),9),('BOTTOMPADDING',(0,0),(-1,-1),4)]));story.append(t)
  else:
   story.append(Paragraph('Escribe las igualdades que encontraste:',styles['Instruction']))
   t=Table([[f'{i+1}. __________________',f'{i+11}. __________________'] for i in range(10)],colWidths=[245,245],rowHeights=17);story.append(t)
  story.append(PageBreak())
story.pop()
out=Path('pdf/grille-mystere-ce2-es.pdf');out.parent.mkdir(exist_ok=True)
SimpleDocTemplate(str(out),pagesize=A4,leftMargin=40,rightMargin=40,topMargin=30,bottomMargin=30,title='Cuadrícula misteriosa — Ejercicios y soluciones').build(story)

from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
grids=[[36,4,4,2,80,10,10,5,3,9,7,7,10,4,7,49,10,8,4,28,8,100,10,60,30,7,8,2,30,10,4,2,2,10,9,7,12,10,10,28,4,7,20,6,5,3,9,24,3,4,7,28,48,20,4,6,7,3,5,9,8,60,2,4,8,9,63,2,6,10,10,10,5,27,5,7,8,3,24,6,10],[9,6,4,7,7,6,4,1,4,42,10,7,14,40,8,5,9,7,6,5,7,2,4,7,28,6,24,7,4,49,7,2,45,42,2,4,10,1,3,2,63,9,8,80,6,6,4,4,7,5,5,10,8,4,12,1,9,6,5,15,7,10,4,5,2,6,8,2,8,3,6,7,6,8,6,7,56,3,24,5,7],[3,8,10,4,8,32,10,8,50,10,10,56,5,9,90,10,10,5,5,8,35,5,7,9,2,42,10,7,9,4,6,7,10,5,7,8,8,6,45,10,2,9,18,6,6,3,2,70,9,1,9,5,2,48,24,12,5,32,4,8,8,5,20,9,5,45,10,5,7,40,6,2,60,6,10,3,2,10,3,6,10],[48,8,6,3,9,6,5,4,8,18,3,7,5,35,8,5,6,8,3,3,8,3,32,48,25,1,10,14,7,6,8,6,3,8,8,7,3,2,4,6,7,18,1,3,70,9,5,7,80,5,9,5,3,7,4,6,10,8,20,15,8,3,12,36,8,3,10,10,6,1,4,8,3,48,30,9,2,3,3,7,7],[10,25,5,5,6,5,64,8,8,10,3,12,4,2,7,2,8,10,100,3,5,7,7,7,42,2,7,4,3,14,24,5,2,6,4,8,15,90,3,8,35,4,3,1,7,2,8,10,48,3,4,4,16,6,4,100,4,9,8,3,9,9,81,6,10,6,5,3,6,9,2,8,10,10,3,9,27,5,2,10,6],[3,9,2,6,72,3,8,80,40,30,5,6,4,36,8,8,7,5,54,4,50,24,4,10,9,7,8,6,4,36,5,9,6,3,10,48,9,3,7,4,10,21,30,6,6,3,4,7,4,9,10,8,3,6,28,5,3,4,3,20,18,9,5,9,12,10,6,10,9,6,54,30,8,7,8,2,4,10,18,6,3],[9,5,8,60,63,9,5,4,20,2,10,48,10,10,7,6,10,60,18,6,6,3,5,6,9,8,2,10,60,8,9,9,2,5,6,4,4,5,16,2,8,9,6,1,2,8,3,50,6,7,8,81,6,9,4,5,5,9,4,16,6,8,8,4,15,63,6,6,8,8,2,6,16,27,9,3,24,10,16,2,2],[5,10,3,30,4,6,4,4,3,1,9,49,2,27,12,4,7,5,5,16,7,8,3,9,56,10,15,2,4,7,4,7,56,3,8,40,48,4,8,5,7,6,9,54,7,8,10,9,8,20,5,60,4,2,6,9,35,5,2,28,3,10,12,81,5,5,7,10,4,10,3,6,3,8,7,35,6,7,4,9,5],[4,9,3,9,9,81,7,10,9,6,90,1,63,9,8,5,8,40,15,10,18,9,7,10,8,3,5,5,9,3,8,6,9,6,10,70,3,7,6,60,4,2,3,7,4,9,7,2,1,12,30,10,2,8,64,24,4,14,81,8,6,4,45,8,3,9,9,2,5,5,9,4,8,8,9,6,30,20,5,3,5],[9,4,2,2,20,7,6,6,4,25,7,14,5,9,15,3,8,24,3,5,4,7,5,56,3,5,10,3,10,5,3,2,8,7,9,10,12,6,2,6,24,3,90,8,8,7,5,9,8,6,3,18,9,10,10,6,4,9,48,8,6,4,5,10,2,42,18,3,6,8,36,5,6,63,9,7,7,10,9,90,25]]
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.cidfonts import UnicodeCIDFont
pdfmetrics.registerFont(UnicodeCIDFont('STSong-Light'))
styles=getSampleStyleSheet()
styles['Title'].fontName='STSong-Light'
styles['Title'].wordWrap='CJK'
styles.add(ParagraphStyle(name='Instruction',fontName='STSong-Light',wordWrap='CJK',fontSize=12,leading=17,spaceAfter=12))
story=[]
for correction in (False,True):
 for k,g in enumerate(grids,1):
  sol=[]
  for r in range(9):
   for c in range(9):
    for dr,dc in [(0,1),(1,0),(1,1),(1,-1)]:
     if 0<=r+2*dr<9 and 0<=c+2*dc<9:
      a,b,d=[(r+i*dr)*9+c+i*dc for i in range(3)]
      if g[a]*g[b]==g[d]: sol.append((a,b,d))
      elif g[d]*g[b]==g[a]: sol.append((d,b,a))
  assert len(sol)==20
  story.append(Paragraph(('答案' if correction else '神秘乘法方格')+' — 三年级 · 方格 '+str(k),styles['Title']))
  story.append(Paragraph('坐标按（行，列）的顺序标注。' if correction else '姓名：__________________________   日期：______________',styles['Instruction']))
  story.append(Paragraph('找出20个乘法算式。圈出三个相邻且在同一直线上的格子：两个因数和它们的积。可以沿横向、纵向或斜向双向寻找。' if not correction else '下方列出20组算式。用到的格子已标灰。',styles['Instruction']))
  data=[['']+list(range(1,10))]+[[r+1]+g[r*9:r*9+9] for r in range(9)]
  t=Table(data,colWidths=[24]+[42]*9,rowHeights=[22]+[42]*9)
  ts=[('GRID',(1,1),(-1,-1),.7,colors.black),('ALIGN',(0,0),(-1,-1),'CENTER'),('VALIGN',(0,0),(-1,-1),'MIDDLE'),('FONTNAME',(1,1),(-1,-1),'Helvetica-Bold'),('FONTSIZE',(1,1),(-1,-1),19),('TEXTCOLOR',(0,0),(-1,0),colors.HexColor('#475569')),('TEXTCOLOR',(0,0),(0,-1),colors.HexColor('#475569'))]
  if correction:
   for i in set(x for s in sol for x in s): ts.append(('BACKGROUND',(i%9+1,i//9+1),(i%9+1,i//9+1),colors.HexColor('#e2e8f0')))
  t.setStyle(TableStyle(ts));story.append(t);story.append(Spacer(1,12))
  if correction:
   def coord(i): return f'({i//9+1},{i%9+1})'
   entries=[f'{g[a]} × {g[b]} = {g[d]} : {coord(a)} {coord(b)} {coord(d)}' for a,b,d in sol]
   t=Table([[entries[i],entries[i+10]] for i in range(10)],colWidths=[250,250]);t.setStyle(TableStyle([('FONTSIZE',(0,0),(-1,-1),9),('BOTTOMPADDING',(0,0),(-1,-1),4)]));story.append(t)
  else:
   story.append(Paragraph('写出你找到的算式：',styles['Instruction']))
   t=Table([[f'{i+1}. __________________',f'{i+11}. __________________'] for i in range(10)],colWidths=[245,245],rowHeights=17);story.append(t)
  story.append(PageBreak())
story.pop()
out=Path('pdf/grille-mystere-ce2-zh.pdf');out.parent.mkdir(exist_ok=True)
SimpleDocTemplate(str(out),pagesize=A4,leftMargin=40,rightMargin=40,topMargin=30,bottomMargin=30,title='神秘乘法方格 — 三年级练习与答案').build(story)
