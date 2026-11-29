// llms-full.txt: catálogo completo de precios y preguntas frecuentes, para asistentes de IA.
// Se genera desde los mismos datos que el sitio.
import type { APIRoute } from 'astro';
import { PAGINAS } from '../data/paginas';
import { FAQ_PUBLICADA } from '../data/faq';
import { CATEGORIAS, EXAMENES, precioPagina } from '../lib/catalogo';
import { SITE, precio } from '../lib/site';

const U = SITE.url;

export const GET: APIRoute = () => {
  const lista = CATEGORIAS.map((c) => {
    const filas = EXAMENES.filter((e) => e.categoria === c.slug)
      .map((e) => `- ${e.nombre}${e.sinonimos.length ? ` (${e.sinonimos.join(', ')})` : ''}: ${precio(e.precio)}`)
      .join('\n');
    return `### ${c.nombre}\n\n${filas}`;
  }).join('\n\n');

  const fichas = PAGINAS.map((p) => {
    const pr = precioPagina(p);
    const faqs = p.faqs.map((f) => `- ${f.p} ${f.r}`).join('\n');
    return `### ${p.h1} en Cuenca\n\nURL: ${U}/examenes/${p.slug}\nPrecio: ${pr.desde ? 'desde ' : ''}${precio(pr.valor)}\nMuestra: ${p.muestra}\nPreparación: ${p.resumenPrep}\nEntrega: ${p.entrega}\n\n${faqs}`;
  }).join('\n\n');

  const txt = `# Accu-Lab — precios y preguntas frecuentes

> Laboratorio clínico en Cuenca, Ecuador. ${SITE.direccion.linea1}, ${SITE.direccion.linea2}.
> WhatsApp ${SITE.telefonos[0].visible}. Horario: ${SITE.horarios.map((h) => `${h.dias} ${h.horas}`).join('; ')}. Domingos cerrado.
> Precios referenciales en dólares estadounidenses; se confirman al agendar. Resumen: ${U}/llms.txt

## Precios de todos los exámenes

${lista}

## Preguntas frecuentes del laboratorio

${FAQ_PUBLICADA.map((f) => `- ${f.p} ${f.r}`).join('\n')}

## Fichas de examen

${fichas}
`;

  return new Response(txt, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
