// Presentation and arithmetic shared by Pedidos, Momo and Mi negocio.
// `pending` from the QR API means a QR exists, not that a bank transfer began.
export function bankOrderStatus(order,now=Date.now()){
  const result=(key,label,tone=key,icon='●')=>({key,label,tone,icon});
  if(!order)return result('unavailable','Actualizar estado','unavailable');
  if(order.paymentStatus==='paid'||order.state==='paid')return result('paid',(order.bankMode==='operator-real-codi-test'?'Prueba de $0.01 confirmada':'Pago confirmado')+(order.hasIssue?' · otro movimiento por revisar':''),'paid','✓');
  if(order.hasIssue||['needs_review','creation_uncertain'].includes(order.state))return result('review','Revisar cobro');
  if(order.state==='creating')return result('creating','Preparando QR','pending');
  // Reserved for an explicit bank-processing signal; the current API does not
  // emit this state. Opening/sharing a QR must never imply a transfer began.
  if(order.state==='payment_pending'||order.paymentStatus==='processing')return result('pending','Confirmando pago');
  if(order.state==='expired'||Number.isFinite(order.qrExpiresAt)&&order.qrExpiresAt<=now)return result('expired','QR vencido');
  if(order.state==='pending'&&Number.isFinite(order.qrExpiresAt)&&order.qrExpiresAt>now)return result('active','QR activo');
  return result('review','Comprobar QR');
}

const cents=value=>Number.isFinite(value)&&value>0&&Number.isSafeInteger(Math.round(value*100))&&Math.abs(value*100-Math.round(value*100))<1e-7?Math.round(value*100):null;
const validTime=(value,order,now)=>Number.isSafeInteger(value)&&value>0&&value>=(order.createdAt||0)&&value<=now;
const confirmedTypes=new Set(['payment_confirmed','additional_payment_received']);

// The API emits one stable event ID per transfer. A retry of the same webhook
// is one payment; a second real transfer is money received, not a second order.
export function bankPayments(orders,{now=Date.now()}={}){
  const seen=new Set(),seenOrders=new Set(),payments=[];
  for(const order of Array.isArray(orders)?orders:[]){
    if(!order||typeof order.id!=='string'||seenOrders.has(order.id))continue;
    seenOrders.add(order.id);
    const events=(Array.isArray(order.paymentEvents)?order.paymentEvents:[]).filter(event=>
      event&&typeof event.id==='string'&&/^[A-Za-z0-9_-]{43}$/.test(event.id)&&confirmedTypes.has(event.type)&&event.currency==='MXN'&&cents(event.amount)!==null&&validTime(event.receivedAt,order,now));
    for(const event of events){
      if(seen.has(event.id))continue;seen.add(event.id);
      payments.push({orderId:order.id,id:event.id,cents:cents(event.amount),at:event.receivedAt});
    }
    if(!events.length&&(order.paymentStatus==='paid'||order.state==='paid')&&cents(order.amount)!==null){
      payments.push({orderId:order.id,id:null,cents:cents(order.amount),at:validTime(order.paidAt,order,now)?order.paidAt:null});
    }
  }
  return payments;
}

export function summarizeBankOrders(orders,{unavailable=0,now=Date.now()}={}){
  const unique=[...new Map((Array.isArray(orders)?orders:[]).filter(order=>order&&typeof order.id==='string').map(order=>[order.id,order])).values()];
  const counts={paid:0,active:0,pending:0,creating:0,expired:0,review:0,unavailable:Number.isSafeInteger(unavailable)&&unavailable>0?unavailable:0};
  let attentionCount=0;
  for(const order of unique){const status=bankOrderStatus(order,now);counts[status.key]++;if(order.hasIssue||status.key==='review')attentionCount++;}
  const payments=bankPayments(unique,{now});
  return {counts,paidCents:payments.reduce((sum,payment)=>sum+payment.cents,0),total:unique.length+counts.unavailable,
    confirmedPayments:payments.length,undatedPayments:payments.filter(payment=>payment.at===null).length,attentionCount};
}
