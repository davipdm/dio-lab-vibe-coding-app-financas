import Fastify from 'fastify';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { parseMessage, transactionSchema } from './finance.js';
export const app = Fastify({ logger: true, bodyLimit: 16384 });
const db = new PrismaClient();
app.setErrorHandler((error, _request, reply) => {
  if (error instanceof z.ZodError) return reply.code(400).send({error:'Confira os campos da movimentação.'});
  app.log.error(error); return reply.code(500).send({error:'Não foi possível concluir. Verifique o banco de dados e tente novamente.'});
});
app.get('/api/health', async ()=>({status:'ok',mode:'local-single-user'}));
app.post('/api/parse', async (request, reply)=>{
  const body = z.object({message:z.string().trim().min(1).max(500),today:z.string()}).parse(request.body);
  try { return parseMessage(body.message,body.today); }
  catch(error) { return reply.code(422).send({error:(error as Error).message}); }
});
app.get('/api/transactions', async ()=> db.transaction.findMany({orderBy:[{date:'desc'},{createdAt:'desc'}]}));
app.post('/api/transactions', async (request,reply)=>{
  const data = transactionSchema.parse(request.body);
  const row = await db.transaction.upsert({where:{requestId:data.requestId},create:data,update:{}});
  return reply.code(201).send(row);
});
app.put('/api/transactions/:id', async(request,reply)=>{
  const {id} = z.object({id:z.uuid()}).parse(request.params);
  const data = transactionSchema.omit({requestId:true}).parse(request.body);
  if (!(await db.transaction.findUnique({where:{id}}))) return reply.code(404).send({error:'Registro não encontrado.'});
  return db.transaction.update({where:{id},data});
});
app.delete('/api/transactions/:id', async(request,reply)=>{
  const {id} = z.object({id:z.uuid()}).parse(request.params);
  await db.transaction.deleteMany({where:{id}}); return reply.code(204).send();
});
app.addHook('onClose',async()=>{await db.$disconnect();});

