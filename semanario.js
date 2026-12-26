/* Associações sensíveis das sete vogais segundo o Semanário das Sete Rosáceas (prova 9, 23/12/2026).
   Remissões: livro e capítulo do Semanário. [c] conferido no Semanário; T testemunho antigo; P proposta do sistema. */
const SEM_FONTE='Semanário das Sete Rosáceas';
const SEM={
  iota:{dia:'Domingo',cor:{nome:'amarelo',hex:'#F4C51C'},sabor:'picante',
    perfume:{nome:'olíbano',ident:'resina de Boswellia',desc:'forma gotas brancas e queima logo (Dioscórides)',subst:'breu-branco, resina de Protium, da mesma família'},
    incenso:{oferta:'incenso e maná',hino:8},
    essencia:{principal:'Ι calêndula · Κ alecrim · Ϙ açafrão · Χ canela',moderna:'Ι chá-verde · Κ dente-de-leão · Ϙ equinácea · Χ cúrcuma',aux:'casca de laranja seca: aroma claro e cor solar',silabas:'ΚΙ · ϘΙ · ΧΙ'}},
  alpha:{dia:'Segunda-feira',cor:{nome:'branco',hex:'#F8F5EA'},sabor:'salgado',
    perfume:{nome:'mirra',ident:'resina de Commiphora myrrha',desc:'lágrima de uma árvore da Arábia, de sabor picante (Dioscórides)',subst:'não é necessário'},
    incenso:{oferta:'aromas',hino:9},
    essencia:{principal:'Α camomila · Ζ gengibre · Ϡ melissa · Ξ malva',moderna:'Α linhaça · Ζ eucalipto · Ϡ guaco · Ξ barbatimão',aux:'arroz branco cru: cor branca; absorve umidade',silabas:'ΖΑ · ϠΑ · ΞΑ'}},
  omicron:{dia:'Terça-feira',cor:{nome:'vermelho',hex:'#C9261F'},sabor:'amargo',
    perfume:{nome:'costo',ident:'raiz de Dolomiaea costus, antes Saussurea',desc:'branco e leve; mordaz e ardente ao gosto (Dioscórides)',subst:'pimenta-da-jamaica, por ser também aromática e ardente. O costo está no Apêndice I da CITES e deve ser substituído'},
    incenso:{oferta:'incenso',hino:65},
    essencia:{principal:'Ο orégano · Ν folha de aipo · Ψ lavanda · Β raiz de alcaçuz',moderna:'Ο espinheiro-alvar · Ν erva-mate · Ψ maracujá · Β capim-limão',aux:'pimenta-do-reino: sabor e aroma picantes',silabas:'ΝΟ · ΨΟ · ΒΟ'}},
  epsilon:{dia:'Quarta-feira',cor:{nome:'laranja',hex:'#EC7A1C'},sabor:null,
    perfume:{nome:'cássia',ident:'casca de Cinnamomum cassia',desc:'picante, um pouco adstringente, de aroma vinoso (Dioscórides)',subst:'canela-cássia, a mais comum no comércio'},
    incenso:{oferta:'incenso',hino:28},
    essencia:{principal:'Ε folha de oliveira · Λ funcho · Θ tomilho · Δ louro',moderna:'Ε tanchagem · Λ hipérico · Θ agripalma · Δ hibisco',aux:'cardamomo: aroma penetrante',silabas:'ΛΕ · ΘΕ · ΔΕ'}},
  ypsilon:{dia:'Quinta-feira',cor:{nome:'azul',hex:'#1D55AE'},sabor:'doce',
    perfume:{nome:'malabatro',ident:'folha de Cinnamomum, provavelmente C. tamala (identificação discutida)',desc:'folha indiana de cheiro semelhante ao do nardo (Dioscórides)',subst:'folha de caneleira'},
    incenso:{oferta:'estoraque',hino:15},
    essencia:{principal:'Υ hissopo · Π cevada · Ϝ manjericão · Τ pimenta-rosa',moderna:'Υ guaraná · Π ginseng · Ϝ espinheira-santa · Τ boldo-do-chile',aux:'noz-moscada: aroma de mesa festiva',silabas:'ΠΥ · ϜΥ · ΤΥ'}},
  eta:{dia:'Sexta-feira',cor:{nome:'verde',hex:'#2F8F46'},sabor:'untuoso',
    perfume:{nome:'nardo',ident:'rizoma de Nardostachys jatamansi',desc:'espiga aromática e amarga, de perfume persistente (Dioscórides)',subst:'raiz de vetiver. O nardo está no Apêndice II da CITES e deve ser substituído'},
    incenso:{oferta:'não indicada no hino',hino:55},
    essencia:{principal:'Η hortelã · Μ manjerona · Φ pétalas de rosa · Γ maçã seca',moderna:'Η erva-doce (anis) · Μ aveia · Φ flor de laranjeira · Γ feno-grego',aux:'baunilha em fava: aroma doce',silabas:'ΜΗ · ΦΗ · ΓΗ'}},
  omega:{dia:'Sábado',cor:{nome:'marrom-escuro',hex:'#3B2417'},sabor:'adstringente',
    perfume:{nome:'estoraque',ident:'resina de Styrax',desc:'resina amarela e gordurosa, com umidade semelhante a mel (Dioscórides)',subst:'benjoim, resina do mesmo gênero'},
    incenso:{oferta:'estoraque',hino:13},
    essencia:{principal:'Ω benjoim · Ρ casca de romã · ͵Α raiz de lírio-florentino · Σ sálvia',moderna:'Ω ginkgo · Ρ cavalinha · ͵Α valeriana · Σ hamamélis',aux:'café torrado em grão: cor escura e aroma persistente',silabas:'ΡΩ · ͵ΑΩ · ΣΩ'}}
};
/* cartões fixos de cada secção, no formato {marca, termo, nota} aceito por secao() */
function semFixos(id,kind){
  const d=SEM[id];if(!d)return [];
  const m=SEM_FONTE;
  if(kind==='sabor')return [{marca:m+' · IV.4.9',termo:d.sabor||'não consta',nota:d.sabor?`Sabor do astro segundo Vétio Valente, Antologias I.1, pp. 1–5 Kroll. O sistema não o emprega no rito; pode orientar o alimento que se reparte no dia (${d.dia}).`:'No texto transmitido de Vétio Valente (Antologias I.1) falta o sabor de Mercúrio.'}];
  if(kind==='perfume')return [{marca:m+' · IV.5',termo:d.perfume.nome,nota:`${d.perfume.ident}. ${d.perfume.desc[0].toUpperCase()+d.perfume.desc.slice(1)}. Um dos sete perfumes dos astros, as “oferendas secretas” do papiro de Leiden (PGM XIII 15–19). Substituto: ${d.perfume.subst}.`}];
  if(kind==='incenso')return [{marca:m+' · III.6',termo:d.incenso.oferta,nota:`Oferenda indicada no título do Hino órfico ${d.incenso.hino}. Queimar um fragmento do tamanho de um grão de arroz, em fogo brando, com janela aberta; sem fumaça, o material seco numa tigela aberta também serve (IV.5.3–5.4).`}];
  if(kind==='essencia')return [
    {marca:m+' · IV.9 · proposta',termo:'Composição principal',nota:`${d.essencia.principal}. Plantas da vogal e das três letras que chegam a ela; a da vogal entra por último, para prevalecer. Ingrediente auxiliar: ${d.essencia.aux}.`},
    {marca:m+' · IV.9 · proposta',termo:'Composição moderna',nota:`${d.essencia.moderna}.`},
    {marca:m+' · IV.9 · proposta',termo:'Tintura ou óleo',nota:`Tintura: 5 g de cada planta seca em 200 ml de álcool de cereais a 70%; óleo: as mesmas plantas, bem secas, em 200 ml de azeite novo, na geladeira. Começar no ${d.dia.toLowerCase()}, macerar 21 dias agitando uma vez por dia com as sílabas ${d.essencia.silabas} (uma por semana) e coar no 22º dia. Uso exclusivo em objetos: não ingerir nem aplicar na pele. Proporções caseiras ainda não testadas.`}];
  return [];
}
function semCorHtml(id){
  const d=SEM[id];if(!d)return '';
  return `<div class="card sem-cor"><span class="marca-base">${SEM_FONTE} · IV.4</span><div class="t"><span class="sem-am" style="background:${d.cor.hex}"></span>${esc(d.cor.nome)} <small>${d.cor.hex}</small></div><p>Cor do astro no Semanário, cor autoral do sistema e não lista antiga. As vogais equidistantes do Sol têm cores opostas: verde e vermelho em Η e Ο, laranja e azul em Ε e Υ, branco e marrom em Α e Ω, com o amarelo no centro.</p><button type="button" class="btn mini" data-act="cor-am" data-tipo="sp" data-id="${id}" data-campo="fundo" data-cor="${d.cor.hex}">Usar como cor da spaira</button></div>`;
}
