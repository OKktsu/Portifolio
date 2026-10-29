from pathlib import Path
from shutil import copy2
from reportlab.platypus import SimpleDocTemplate, Paragraph, HRFlowable
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor

ROOT = Path(__file__).resolve().parents[1]
out = ROOT / 'output/pdf/Curriculo_Marcelo_Luan_Atualizado.pdf'
out.parent.mkdir(parents=True, exist_ok=True)
backup = ROOT / 'output/pdf/Curriculo_antes_AgendaPro.pdf'
previous = ROOT / 'output/pdf/Curriculo_antes_ajuste_CSharp_ATS_2026-10-29.pdf'
if not previous.exists() and out.exists():
    copy2(out, previous)
if not backup.exists():
    copy2(ROOT / 'public/curriculo-marcelo-luan.pdf', backup)
body = ParagraphStyle('body', fontName='Helvetica', fontSize=9, leading=12, textColor=HexColor('#25282c'), spaceAfter=4)
heading = ParagraphStyle('heading', parent=body, fontName='Helvetica-Bold', fontSize=10, spaceBefore=10, spaceAfter=4)
small = ParagraphStyle('small', parent=body, fontSize=8, leading=10, textColor=HexColor('#555b62'))
title = ParagraphStyle('title', parent=body, fontName='Helvetica-Bold', fontSize=19, leading=23)
story = []
def p(text, style=body): story.append(Paragraph(text, style))
def section(text):
    p(text, heading)
    story.append(HRFlowable(width='100%', thickness=.4, color=HexColor('#c6cbd1'), spaceAfter=5))
def link(url, label): return f'<link href="{url}" color="#333333">{label}</link>'
p('Marcelo Luan Pinheiro de Mello', title)
p('DESENVOLVEDOR FULL STACK JÚNIOR | C# / .NET E ANGULAR', heading)
p('Curitiba, PR | (41) 98482-1419 | marcelo.luan.dev@gmail.com', small)
p(' | '.join([link('https://www.linkedin.com/in/marcelo-luan/', 'LinkedIn'), link('https://github.com/OKktsu', 'GitHub'), link('https://portifolio-two-delta-16.vercel.app', 'Portfólio')]), small)
section('RESUMO PROFISSIONAL')
p('Desenvolvedor Full Stack Júnior com atuação em aplicações web com C#/.NET e Angular. Integro alertas em tempo real, desenvolvo comunicados no aplicativo e estou ampliando as interações proativas com a IA do sistema. Experiência em modernização de sistemas, consolidação de fluxos reutilizáveis e melhoria de consultas. Em projetos próprios, aprofundo processamento assíncrono e testes de integração com infraestrutura real.')
section('EXPERIÊNCIA PROFISSIONAL')
p('<b>Faso | Desenvolvedor Full Stack Júnior</b><br/>fev. 2025 - atual | Curitiba, PR')
p('Desenvolvimento e modernização de sistemas com Angular e C#/.NET; GitFlow e acompanhamento de entregas no Azure DevOps.', small)
for text in [
'Integrei alertas ao dashboard com SignalR, permitindo visualizar novos eventos sem recarregar a página ou aguardar notificações por e-mail e WhatsApp.',
'Desenvolvi o fluxo de criação de comunicados e recebimento de notificações no aplicativo, permitindo que contratantes informem seus clientes sobre novidades, com integração ao robô de envio existente.',
'Estou desenvolvendo interações proativas com a IA já integrada ao sistema, implementando o envio de contexto e tratamento das respostas para oferecer resumos e avisos na navegação, antes restritos a solicitações do usuário.',
'Consolidei cerca de 7 a 8 fluxos de alertas em C#/.NET, substituindo lógicas duplicadas por métodos curtos, descritivos e reutilizáveis.',
'Otimizei consultas em MongoDB ao revisar o fluxo de busca e limitar o retorno aos dados necessários, reduzindo processamento desnecessário nas telas.'
]: p('- ' + text)
section('PROJETOS EM DESTAQUE')
p('<b>MenuBuilder | Cardápios digitais</b><br/>Angular, C#/.NET e SQL Server. Desenvolvimento e manutenção de funcionalidades para gestão de cardápios.')
p(link('https://github.com/OKktsu/MenuBuilderBack', 'Repositório'), small)
p('<b>AgendaPro | Agendamento e qualidade automatizada</b><br/>Node.js, TypeScript, Fastify, React, PostgreSQL, Prisma, Redis, BullMQ e Vitest')
p('Implementei JWT, permissões por empresa, bancos dedicados e proteção contra reservas sobrepostas. Lembretes com outbox transacional e Redis/BullMQ, com processamento simulado. CI no GitHub Actions com testes de integração em PostgreSQL e Redis reais para isolamento e recuperação de falhas.')
p(link('https://github.com/OKktsu/AgendaPro', 'Repositório e documentação técnica'), small)
p('<b>Mensagens | Comunicação em tempo real</b><br/>React, TypeScript, Node.js, Express, PostgreSQL e Prisma')
p('Aplicação de mensagens com autenticação JWT, comunicação em tempo real via Socket.IO e chamadas via WebRTC; estudo de integração entre interface, API e persistência.')
p(link('https://frontend-beta-kohl-59.vercel.app/', 'Demonstração') + ' | ' + link('https://github.com/OKktsu/Mensagens', 'Repositório'), small)
section('COMPETÊNCIAS TÉCNICAS')
p('<b>Back-end:</b> C#, .NET, SignalR, APIs REST, Node.js, Fastify, Express e BullMQ.<br/><b>Front-end:</b> Angular, TypeScript, JavaScript, HTML, CSS e React.<br/><b>Dados:</b> SQL Server, MongoDB, PostgreSQL, Redis e Prisma.<br/><b>Qualidade e entrega:</b> Vitest, testes de integração, GitHub Actions (CI), Docker, Git, GitFlow, Azure DevOps, Clean Code e SOLID.')
section('FORMAÇÃO')
p('Análise e Desenvolvimento de Sistemas - PUCPR | 2024 - 2026 (em andamento)<br/>Técnico em Mecatrônica - SENAI | concluído')
SimpleDocTemplate(str(out), pagesize=(595.28,841.89), leftMargin=50,rightMargin=50,topMargin=38,bottomMargin=35).build(story)
copy2(out, ROOT / 'public/curriculo-marcelo-luan.pdf')
print(out)
