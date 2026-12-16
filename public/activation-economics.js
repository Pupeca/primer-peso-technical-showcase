// Shared preview/server arithmetic. Money is calculated in integer centavos.
const MAX_MONEY=1_000_000;
export function moneyToCents(value,{positive=false}={}){
  if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>MAX_MONEY||(positive&&value===0))throw new Error('Escribe un importe válido en MXN.');
  const cents=Math.round(value*100);
  if(Math.abs(value*100-cents)>Number.EPSILON*Math.max(1,Math.abs(value*100))*2||(positive&&cents===0))throw new Error('Usa como máximo dos decimales.');
  return cents;
}
export function calculateEconomics({price,cost,quantity}={}){
  const priceCents=moneyToCents(price,{positive:true}),costCents=moneyToCents(cost);
  if(!Number.isInteger(quantity)||quantity<1||quantity>10_000)throw new Error('La cantidad debe ser un entero entre 1 y 10,000.');
  const marginCents=priceCents-costCents,batchCents=costCents*quantity;
  return {price:priceCents/100,cost:costCents/100,quantity,margin:marginCents/100,
    marginPercent:Math.round(marginCents/priceCents*1000)/10||0,
    batchCost:batchCents/100,recoveryUnits:Math.ceil(batchCents/priceCents)};
}
// New orders explicitly distinguish a line item's price from the order total.
// Legacy offers without pricingMode retain their historical planning semantics.
export function calculateItemOrder({unitPrice,unitCost,quantity}={}){
  const unitPriceCents=moneyToCents(unitPrice,{positive:true}),unitCostCents=moneyToCents(unitCost);
  if(!Number.isInteger(quantity)||quantity<1||quantity>10_000)throw new Error('La cantidad debe ser un entero entre 1 y 10,000.');
  const priceCents=unitPriceCents*quantity,costCents=unitCostCents*quantity;
  if(priceCents>100_000_000||costCents>100_000_000)throw new Error('El total del pedido no puede superar $1,000,000 MXN.');
  const marginCents=priceCents-costCents;
  return {pricingMode:'unit_items_v1',unitPrice:unitPriceCents/100,unitCost:unitCostCents/100,
    quantity,price:priceCents/100,cost:costCents/100,margin:marginCents/100,
    marginPercent:Math.round(marginCents/priceCents*1000)/10||0,batchCost:costCents/100,recoveryUnits:null};
}
export function validateOffer(offer){
  if(!offer||typeof offer!=='object'||Array.isArray(offer)||Object.keys(offer).some(key=>!['title','price','cost','quantity','pricingMode','unitPrice','unitCost'].includes(key)))throw new Error('Revisa los datos de tu oferta.');
  if(typeof offer.title!=='string'||!offer.title.trim()||offer.title.trim().length>140||/[\u0000-\u001f\u007f]/.test(offer.title))throw new Error('Escribe un nombre de hasta 140 caracteres.');
  if(offer.pricingMode!==undefined){
    if(offer.pricingMode!=='unit_items_v1'||!Object.hasOwn(offer,'unitPrice')||!Object.hasOwn(offer,'unitCost'))throw new Error('Revisa la cantidad y el precio por pieza.');
    const calculated=calculateItemOrder(offer);
    if(moneyToCents(offer.price,{positive:true})!==moneyToCents(calculated.price)||moneyToCents(offer.cost)!==moneyToCents(calculated.cost))throw new Error('El total del pedido no coincide con el precio por pieza.');
    return {title:offer.title.trim(),...calculated};
  }
  if(Object.hasOwn(offer,'unitPrice')||Object.hasOwn(offer,'unitCost'))throw new Error('Revisa el precio por pieza.');
  return {title:offer.title.trim(),...calculateEconomics(offer)};
}

// A quick bank invoice can omit economics. Unknown is never a zero cost.
export function validateBankOffer(offer){
  if(offer?.cost!==null)return validateOffer(offer);
  if(offer.pricingMode==='unit_items_v1'){
    if(offer.unitCost!==null)throw new Error('Revisa el costo por unidad.');
    const validated=validateOffer({...offer,unitCost:0,cost:0,price:calculateItemOrder({unitPrice:offer.unitPrice,unitCost:0,quantity:offer.quantity}).price});
    if(offer.price!==undefined&&moneyToCents(offer.price,{positive:true})!==moneyToCents(validated.price))throw new Error('El total del pedido no coincide con el precio por unidad.');
    return {...validated,unitCost:null,cost:null,margin:null,marginPercent:null,batchCost:null,recoveryUnits:null};
  }
  const validated=validateOffer({...offer,cost:0});
  return {...validated,cost:null,margin:null,marginPercent:null,batchCost:null,recoveryUnits:null};
}
