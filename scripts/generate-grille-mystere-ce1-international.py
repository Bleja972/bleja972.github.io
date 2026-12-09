from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
grids=[[8,4,5,10,4,7,4,6,24,5,2,2,2,8,16,3,9,8,10,20,7,16,7,3,3,9,8,4,10,40,90,4,2,20,2,10,7,8,9,9,4,4,8,18,5,10,10,4,8,4,10,6,10,10,2,70,2,9,18,3,4,4,6,5,8,7,2,5,10,9,6,60,4,8,32,10,6,4,5,20,24],[9,50,5,10,21,9,7,2,2,3,1,3,4,7,7,7,3,4,20,2,10,5,3,2,14,6,8,10,1,10,20,7,7,7,8,7,3,24,8,3,2,10,10,14,2,4,8,7,7,6,2,16,4,7,6,9,24,10,8,10,8,8,40,24,10,2,16,10,5,7,35,2,10,5,9,10,10,5,50,8,3],[7,5,8,15,4,9,36,8,12,90,9,10,5,7,4,5,8,4,8,100,4,3,5,5,4,1,3,5,3,10,7,5,20,3,24,5,12,10,5,10,25,5,4,6,6,2,3,4,45,15,3,10,4,2,25,14,20,9,14,6,12,6,2,2,5,7,5,7,18,10,3,2,7,9,5,2,2,4,9,36,10],[10,70,7,10,40,10,4,2,4,4,5,3,8,10,6,60,8,4,1,10,3,10,7,35,7,5,16,4,5,10,15,8,4,6,4,9,5,6,5,100,4,80,1,8,3,3,1,3,16,5,4,4,7,28,6,5,3,15,5,35,30,10,3,5,10,4,7,7,4,4,16,8,5,2,10,5,10,9,27,9,3],[10,3,2,3,6,3,4,7,28,4,9,10,5,50,6,1,5,4,4,3,90,4,8,32,1,3,9,16,8,100,10,10,5,4,6,24,10,24,90,9,8,7,6,7,2,3,9,9,8,8,10,4,40,6,30,5,10,40,10,4,2,9,18,5,8,40,5,3,70,7,10,3,9,7,2,70,7,10,5,4,3],[7,2,5,32,8,4,10,3,5,2,4,20,18,9,4,2,3,3,20,2,6,5,4,3,5,3,6,5,3,4,16,4,5,3,8,18,3,3,10,4,3,5,12,6,2,10,2,8,36,7,25,5,4,4,5,32,3,9,4,3,5,6,10,5,4,9,4,15,8,24,9,5,12,2,4,2,2,8,32,8,50],[2,5,2,8,8,8,10,6,5,7,4,30,3,10,4,3,20,18,14,6,5,1,5,2,4,9,30,6,24,2,10,3,5,2,12,6,6,3,7,8,9,7,9,6,5,10,4,2,3,7,90,21,2,9,5,80,2,8,16,10,7,70,4,2,3,8,35,7,5,2,8,3,4,1,4,10,4,3,16,4,4],[14,24,6,8,10,40,4,10,6,7,4,8,1,4,10,4,20,2,2,4,10,3,10,5,10,2,7,36,9,4,4,20,3,20,10,36,4,7,3,8,4,3,30,10,9,10,5,5,32,5,14,7,2,4,3,4,8,10,25,5,5,3,5,1,9,3,40,5,40,8,5,10,3,36,5,8,40,2,4,10,9]]
styles=getSampleStyleSheet()
styles.add(ParagraphStyle(name='Instruction',fontSize=12,leading=17,spaceAfter=12))
story=[]
for k,g in enumerate(grids,1):
 story.append(Paragraph('La grille mystère — CE1 • Fiche '+str(k),styles['Title']))
 story.append(Paragraph('Prénom : __________________________   Date : ______________',styles['Instruction']))
 story.append(Paragraph('Tables de 2, 3, 4, 5 et 10. Retrouve 20 multiplications. Entoure trois cases voisines et alignées : deux facteurs puis leur produit. Cherche horizontalement, verticalement ou en diagonale, dans les deux sens.',styles['Instruction']))
 t=Table([g[i:i+9] for i in range(0,81,9)],colWidths=[45]*9,rowHeights=[45]*9)
 t.setStyle(TableStyle([('GRID',(0,0),(-1,-1),.8,colors.black),('ALIGN',(0,0),(-1,-1),'CENTER'),('VALIGN',(0,0),(-1,-1),'MIDDLE'),('FONTNAME',(0,0),(-1,-1),'Helvetica-Bold'),('FONSIZE',(0,0),(-1,-1),20),('FONTSIZE',(0,0),(-1,-1),20)]))
 story.append(t);story.append(Spacer(1,12))
 story.append(Paragraph('Écris les égalités trouvées :',styles['Instruction']))
 story.append(Table([[f'{i+1}. __________________',f'{i+11}. __________________'] for i in range(10)],colWidths=[245,245],rowHeights=17))
 if k<8: story.append(PageBreak())
out=Path('pdf/grille-mystere-ce1.pdf');out.parent.mkdir(exist_ok=True)
SimpleDocTemplate(str(out),pagesize=A4,leftMargin=40,rightMargin=40,topMargin=25,bottomMargin=25,title='La grille mystère CE1 — 8 fiches').build(story)

from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
grids=[[8,4,5,10,4,7,4,6,24,5,2,2,2,8,16,3,9,8,10,20,7,16,7,3,3,9,8,4,10,40,90,4,2,20,2,10,7,8,9,9,4,4,8,18,5,10,10,4,8,4,10,6,10,10,2,70,2,9,18,3,4,4,6,5,8,7,2,5,10,9,6,60,4,8,32,10,6,4,5,20,24],[9,50,5,10,21,9,7,2,2,3,1,3,4,7,7,7,3,4,20,2,10,5,3,2,14,6,8,10,1,10,20,7,7,7,8,7,3,24,8,3,2,10,10,14,2,4,8,7,7,6,2,16,4,7,6,9,24,10,8,10,8,8,40,24,10,2,16,10,5,7,35,2,10,5,9,10,10,5,50,8,3],[7,5,8,15,4,9,36,8,12,90,9,10,5,7,4,5,8,4,8,100,4,3,5,5,4,1,3,5,3,10,7,5,20,3,24,5,12,10,5,10,25,5,4,6,6,2,3,4,45,15,3,10,4,2,25,14,20,9,14,6,12,6,2,2,5,7,5,7,18,10,3,2,7,9,5,2,2,4,9,36,10],[10,70,7,10,40,10,4,2,4,4,5,3,8,10,6,60,8,4,1,10,3,10,7,35,7,5,16,4,5,10,15,8,4,6,4,9,5,6,5,100,4,80,1,8,3,3,1,3,16,5,4,4,7,28,6,5,3,15,5,35,30,10,3,5,10,4,7,7,4,4,16,8,5,2,10,5,10,9,27,9,3],[10,3,2,3,6,3,4,7,28,4,9,10,5,50,6,1,5,4,4,3,90,4,8,32,1,3,9,16,8,100,10,10,5,4,6,24,10,24,90,9,8,7,6,7,2,3,9,9,8,8,10,4,40,6,30,5,10,40,10,4,2,9,18,5,8,40,5,3,70,7,10,3,9,7,2,70,7,10,5,4,3],[7,2,5,32,8,4,10,3,5,2,4,20,18,9,4,2,3,3,20,2,6,5,4,3,5,3,6,5,3,4,16,4,5,3,8,18,3,3,10,4,3,5,12,6,2,10,2,8,36,7,25,5,4,4,5,32,3,9,4,3,5,6,10,5,4,9,4,15,8,24,9,5,12,2,4,2,2,8,32,8,50],[2,5,2,8,8,8,10,6,5,7,4,30,3,10,4,3,20,18,14,6,5,1,5,2,4,9,30,6,24,2,10,3,5,2,12,6,6,3,7,8,9,7,9,6,5,10,4,2,3,7,90,21,2,9,5,80,2,8,16,10,7,70,4,2,3,8,35,7,5,2,8,3,4,1,4,10,4,3,16,4,4],[14,24,6,8,10,40,4,10,6,7,4,8,1,4,10,4,20,2,2,4,10,3,10,5,10,2,7,36,9,4,4,20,3,20,10,36,4,7,3,8,4,3,30,10,9,10,5,5,32,5,14,7,2,4,3,4,8,10,25,5,5,3,5,1,9,3,40,5,40,8,5,10,3,36,5,8,40,2,4,10,9]]
styles=getSampleStyleSheet()
styles.add(ParagraphStyle(name='Instruction',fontSize=12,leading=17,spaceAfter=12))
story=[]
for k,g in enumerate(grids,1):
 story.append(Paragraph('Mystery Grid — Grade 2 • Worksheet '+str(k),styles['Title']))
 story.append(Paragraph('Name: __________________________   Date: ______________',styles['Instruction']))
 story.append(Paragraph('Tables of 2, 3, 4, 5 and 10. Find 20 multiplications. Circle three adjacent cells in a straight line: two factors followed by their product. Search horizontally, vertically or diagonally, in either direction.',styles['Instruction']))
 t=Table([g[i:i+9] for i in range(0,81,9)],colWidths=[45]*9,rowHeights=[45]*9)
 t.setStyle(TableStyle([('GRID',(0,0),(-1,-1),.8,colors.black),('ALIGN',(0,0),(-1,-1),'CENTER'),('VALIGN',(0,0),(-1,-1),'MIDDLE'),('FONTNAME',(0,0),(-1,-1),'Helvetica-Bold'),('FONSIZE',(0,0),(-1,-1),20),('FONTSIZE',(0,0),(-1,-1),20)]))
 story.append(t);story.append(Spacer(1,12))
 story.append(Paragraph('Write the equations you found:',styles['Instruction']))
 story.append(Table([[f'{i+1}. __________________',f'{i+11}. __________________'] for i in range(10)],colWidths=[245,245],rowHeights=17))
 if k<8: story.append(PageBreak())
out=Path('pdf/grille-mystere-ce1-en.pdf');out.parent.mkdir(exist_ok=True)
SimpleDocTemplate(str(out),pagesize=A4,leftMargin=40,rightMargin=40,topMargin=25,bottomMargin=25,title='Mystery Grid — Grade 2 — PDF – 8 worksheets').build(story)

from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
grids=[[8,4,5,10,4,7,4,6,24,5,2,2,2,8,16,3,9,8,10,20,7,16,7,3,3,9,8,4,10,40,90,4,2,20,2,10,7,8,9,9,4,4,8,18,5,10,10,4,8,4,10,6,10,10,2,70,2,9,18,3,4,4,6,5,8,7,2,5,10,9,6,60,4,8,32,10,6,4,5,20,24],[9,50,5,10,21,9,7,2,2,3,1,3,4,7,7,7,3,4,20,2,10,5,3,2,14,6,8,10,1,10,20,7,7,7,8,7,3,24,8,3,2,10,10,14,2,4,8,7,7,6,2,16,4,7,6,9,24,10,8,10,8,8,40,24,10,2,16,10,5,7,35,2,10,5,9,10,10,5,50,8,3],[7,5,8,15,4,9,36,8,12,90,9,10,5,7,4,5,8,4,8,100,4,3,5,5,4,1,3,5,3,10,7,5,20,3,24,5,12,10,5,10,25,5,4,6,6,2,3,4,45,15,3,10,4,2,25,14,20,9,14,6,12,6,2,2,5,7,5,7,18,10,3,2,7,9,5,2,2,4,9,36,10],[10,70,7,10,40,10,4,2,4,4,5,3,8,10,6,60,8,4,1,10,3,10,7,35,7,5,16,4,5,10,15,8,4,6,4,9,5,6,5,100,4,80,1,8,3,3,1,3,16,5,4,4,7,28,6,5,3,15,5,35,30,10,3,5,10,4,7,7,4,4,16,8,5,2,10,5,10,9,27,9,3],[10,3,2,3,6,3,4,7,28,4,9,10,5,50,6,1,5,4,4,3,90,4,8,32,1,3,9,16,8,100,10,10,5,4,6,24,10,24,90,9,8,7,6,7,2,3,9,9,8,8,10,4,40,6,30,5,10,40,10,4,2,9,18,5,8,40,5,3,70,7,10,3,9,7,2,70,7,10,5,4,3],[7,2,5,32,8,4,10,3,5,2,4,20,18,9,4,2,3,3,20,2,6,5,4,3,5,3,6,5,3,4,16,4,5,3,8,18,3,3,10,4,3,5,12,6,2,10,2,8,36,7,25,5,4,4,5,32,3,9,4,3,5,6,10,5,4,9,4,15,8,24,9,5,12,2,4,2,2,8,32,8,50],[2,5,2,8,8,8,10,6,5,7,4,30,3,10,4,3,20,18,14,6,5,1,5,2,4,9,30,6,24,2,10,3,5,2,12,6,6,3,7,8,9,7,9,6,5,10,4,2,3,7,90,21,2,9,5,80,2,8,16,10,7,70,4,2,3,8,35,7,5,2,8,3,4,1,4,10,4,3,16,4,4],[14,24,6,8,10,40,4,10,6,7,4,8,1,4,10,4,20,2,2,4,10,3,10,5,10,2,7,36,9,4,4,20,3,20,10,36,4,7,3,8,4,3,30,10,9,10,5,5,32,5,14,7,2,4,3,4,8,10,25,5,5,3,5,1,9,3,40,5,40,8,5,10,3,36,5,8,40,2,4,10,9]]
styles=getSampleStyleSheet()
styles.add(ParagraphStyle(name='Instruction',fontSize=12,leading=17,spaceAfter=12))
story=[]
for k,g in enumerate(grids,1):
 story.append(Paragraph('Cuadrícula misteriosa — 2.º de Primaria • Ficha '+str(k),styles['Title']))
 story.append(Paragraph('Nombre: __________________________   Fecha: ______________',styles['Instruction']))
 story.append(Paragraph('Tablas del 2, 3, 4, 5 y 10. Encuentra 20 multiplicaciones. Rodea tres casillas contiguas y alineadas: dos factores y su producto. Busca en horizontal, vertical o diagonal, en ambos sentidos.',styles['Instruction']))
 t=Table([g[i:i+9] for i in range(0,81,9)],colWidths=[45]*9,rowHeights=[45]*9)
 t.setStyle(TableStyle([('GRID',(0,0),(-1,-1),.8,colors.black),('ALIGN',(0,0),(-1,-1),'CENTER'),('VALIGN',(0,0),(-1,-1),'MIDDLE'),('FONTNAME',(0,0),(-1,-1),'Helvetica-Bold'),('FONSIZE',(0,0),(-1,-1),20),('FONTSIZE',(0,0),(-1,-1),20)]))
 story.append(t);story.append(Spacer(1,12))
 story.append(Paragraph('Escribe las igualdades encontradas:',styles['Instruction']))
 story.append(Table([[f'{i+1}. __________________',f'{i+11}. __________________'] for i in range(10)],colWidths=[245,245],rowHeights=17))
 if k<8: story.append(PageBreak())
out=Path('pdf/grille-mystere-ce1-es.pdf');out.parent.mkdir(exist_ok=True)
SimpleDocTemplate(str(out),pagesize=A4,leftMargin=40,rightMargin=40,topMargin=25,bottomMargin=25,title='Cuadrícula misteriosa — 2.º de Primaria — PDF – 8 fichas').build(story)

from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
grids=[[8,4,5,10,4,7,4,6,24,5,2,2,2,8,16,3,9,8,10,20,7,16,7,3,3,9,8,4,10,40,90,4,2,20,2,10,7,8,9,9,4,4,8,18,5,10,10,4,8,4,10,6,10,10,2,70,2,9,18,3,4,4,6,5,8,7,2,5,10,9,6,60,4,8,32,10,6,4,5,20,24],[9,50,5,10,21,9,7,2,2,3,1,3,4,7,7,7,3,4,20,2,10,5,3,2,14,6,8,10,1,10,20,7,7,7,8,7,3,24,8,3,2,10,10,14,2,4,8,7,7,6,2,16,4,7,6,9,24,10,8,10,8,8,40,24,10,2,16,10,5,7,35,2,10,5,9,10,10,5,50,8,3],[7,5,8,15,4,9,36,8,12,90,9,10,5,7,4,5,8,4,8,100,4,3,5,5,4,1,3,5,3,10,7,5,20,3,24,5,12,10,5,10,25,5,4,6,6,2,3,4,45,15,3,10,4,2,25,14,20,9,14,6,12,6,2,2,5,7,5,7,18,10,3,2,7,9,5,2,2,4,9,36,10],[10,70,7,10,40,10,4,2,4,4,5,3,8,10,6,60,8,4,1,10,3,10,7,35,7,5,16,4,5,10,15,8,4,6,4,9,5,6,5,100,4,80,1,8,3,3,1,3,16,5,4,4,7,28,6,5,3,15,5,35,30,10,3,5,10,4,7,7,4,4,16,8,5,2,10,5,10,9,27,9,3],[10,3,2,3,6,3,4,7,28,4,9,10,5,50,6,1,5,4,4,3,90,4,8,32,1,3,9,16,8,100,10,10,5,4,6,24,10,24,90,9,8,7,6,7,2,3,9,9,8,8,10,4,40,6,30,5,10,40,10,4,2,9,18,5,8,40,5,3,70,7,10,3,9,7,2,70,7,10,5,4,3],[7,2,5,32,8,4,10,3,5,2,4,20,18,9,4,2,3,3,20,2,6,5,4,3,5,3,6,5,3,4,16,4,5,3,8,18,3,3,10,4,3,5,12,6,2,10,2,8,36,7,25,5,4,4,5,32,3,9,4,3,5,6,10,5,4,9,4,15,8,24,9,5,12,2,4,2,2,8,32,8,50],[2,5,2,8,8,8,10,6,5,7,4,30,3,10,4,3,20,18,14,6,5,1,5,2,4,9,30,6,24,2,10,3,5,2,12,6,6,3,7,8,9,7,9,6,5,10,4,2,3,7,90,21,2,9,5,80,2,8,16,10,7,70,4,2,3,8,35,7,5,2,8,3,4,1,4,10,4,3,16,4,4],[14,24,6,8,10,40,4,10,6,7,4,8,1,4,10,4,20,2,2,4,10,3,10,5,10,2,7,36,9,4,4,20,3,20,10,36,4,7,3,8,4,3,30,10,9,10,5,5,32,5,14,7,2,4,3,4,8,10,25,5,5,3,5,1,9,3,40,5,40,8,5,10,3,36,5,8,40,2,4,10,9]]
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.cidfonts import UnicodeCIDFont
pdfmetrics.registerFont(UnicodeCIDFont('STSong-Light'))
styles=getSampleStyleSheet()
styles['Title'].fontName='STSong-Light'
styles['Title'].wordWrap='CJK'
styles.add(ParagraphStyle(name='Instruction',fontName='STSong-Light',wordWrap='CJK',fontSize=12,leading=17,spaceAfter=12))
story=[]
for k,g in enumerate(grids,1):
 story.append(Paragraph('神秘乘法方格 — 二年级 • 练习 '+str(k),styles['Title']))
 story.append(Paragraph('姓名：__________________________   日期：______________',styles['Instruction']))
 story.append(Paragraph('练习2、3、4、5和10的乘法口诀。找出20个乘法算式。圈出三个相邻且在同一直线上的格子：先找两个因数，再找它们的积。可以沿横向、纵向或斜向双向寻找。',styles['Instruction']))
 t=Table([g[i:i+9] for i in range(0,81,9)],colWidths=[45]*9,rowHeights=[45]*9)
 t.setStyle(TableStyle([('GRID',(0,0),(-1,-1),.8,colors.black),('ALIGN',(0,0),(-1,-1),'CENTER'),('VALIGN',(0,0),(-1,-1),'MIDDLE'),('FONTNAME',(0,0),(-1,-1),'Helvetica-Bold'),('FONSIZE',(0,0),(-1,-1),20),('FONTSIZE',(0,0),(-1,-1),20)]))
 story.append(t);story.append(Spacer(1,12))
 story.append(Paragraph('写出你找到的算式：',styles['Instruction']))
 story.append(Table([[f'{i+1}. __________________',f'{i+11}. __________________'] for i in range(10)],colWidths=[245,245],rowHeights=17))
 if k<8: story.append(PageBreak())
out=Path('pdf/grille-mystere-ce1-zh.pdf');out.parent.mkdir(exist_ok=True)
SimpleDocTemplate(str(out),pagesize=A4,leftMargin=40,rightMargin=40,topMargin=25,bottomMargin=25,title='神秘乘法方格 — 二年级 — PDF – 8份练习').build(story)
