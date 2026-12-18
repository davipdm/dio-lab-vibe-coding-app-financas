import { z } from 'zod';
export const categories = ['Alimentação','Transporte','Moradia','Saúde','Lazer','Educação','Receitas','Outros'] as const;
export function validDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value;
}
export const transactionSchema = z.object({
  requestId: z.uuid(), type: z.enum(['expense','income']), amountCents: z.number().int().positive().max(100000000),
  description: z.string().trim().min(1).max(160), category: z.enum(categories), date: z.string().refine(validDate,'Data inválida')
});
export function parseMessage(message: string, today: string) {
  const text = message.trim();
  if (/(\be\s+(?:gastei|paguei|recebi)|\bmais\s+\d)/i.test(text)) throw new Error('Envie uma movimentação por mensagem.');
  const amountText = text.replace(/\b\d{1,2}\/\d{1,2}(?:\/\d{4})?\b/g,'');
  const explicit = amountText.match(/(?:r\$\s*)(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)/i);
  const simple = amountText.match(/\b(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)\b/);
  const raw = explicit?.[1] ?? simple?.[1];
  if (!raw) throw new Error('Qual foi o valor? Exemplo: gastei R$ 35 no almoço hoje.');
  const value = raw.includes(',') ? raw.replaceAll('.','').replace(',','.') : /^\d{1,3}(\.\d{3})+$/.test(raw) ? raw.replaceAll('.','') : raw;
  const amountCents = Math.round(Number(value) * 100);
  if (!amountCents || amountCents > 100000000) throw new Error('Informe um valor entre R$ 0,01 e R$ 1.000.000.');
  const income = /\b(recebi|salário|salario|ganhei|entrada)\b/i.test(text);
  if (!income && !/\b(gastei|paguei|comprei|despesa|gasto)\b/i.test(text)) throw new Error('Foi receita ou despesa? Use “recebi” ou “gastei” na mensagem.');
  let category: typeof categories[number] = income ? 'Receitas' : 'Outros';
  const rules: [RegExp, (typeof categories)[number]][] = [[/almoço|almoco|jantar|mercado|café|cafe|comida|restaurante/i,'Alimentação'],[/uber|ônibus|onibus|gasolina|transporte/i,'Transporte'],[/aluguel|luz|água|agua|internet/i,'Moradia'],[/farmácia|farmacia|médico|medico|remédio/i,'Saúde'],[/cinema|jogo|show/i,'Lazer'],[/curso|livro|escola/i,'Educação']];
  if (!income) category = rules.find(([rule]) => rule.test(text))?.[1] ?? 'Outros';
  let date = today;
  const fullDate = text.match(/\b(\d{2})\/(\d{2})\/(\d{4})\b/);
  if (fullDate) date = `${fullDate[3]}-${fullDate[2]}-${fullDate[1]}`;
  else if (/ontem/i.test(text)) { const d = new Date(`${today}T12:00:00Z`); d.setUTCDate(d.getUTCDate()-1); date = d.toISOString().slice(0,10); }
  else if (/amanhã|amanha|semana|segunda|terça|terca|quarta|quinta|sexta|sábado|sabado|domingo|\b\d{1,2}\/\d{1,2}\b/i.test(text)) throw new Error('Informe a data como DD/MM/AAAA, hoje ou ontem.');
  if (!validDate(date)) throw new Error('A data informada não existe.');
  return { type: income ? 'income' as const : 'expense' as const, amountCents, category, date, description: text.slice(0,160) };
}
export function summarize(rows: { type: string; amountCents: number }[]) {
  const income = rows.filter(r=>r.type==='income').reduce((sum,r)=>sum+r.amountCents,0);
  const expense = rows.filter(r=>r.type==='expense').reduce((sum,r)=>sum+r.amountCents,0);
  return { income, expense, result: income-expense };
}
