import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculateEconomics,calculateItemOrder,validateOffer,validateBankOffer} from '../public/activation-economics.js';

test('six pieces are one order total, calculated in centavos and validated against unit prices',()=>{
  const six=calculateItemOrder({unitPrice:90,unitCost:60,quantity:6});
  assert.equal(six.price,540);assert.equal(six.cost,360);assert.equal(six.margin,180);
  assert.equal(calculateItemOrder({unitPrice:.3,unitCost:.1,quantity:6}).price,1.8);
  assert.equal(calculateItemOrder({unitPrice:.3,unitCost:.1,quantity:6}).margin,1.2);
  assert.equal(calculateItemOrder({unitPrice:30,unitCost:60,quantity:6}).margin,-180);
  const offer={title:'Galletas',price:540,cost:360,quantity:6,pricingMode:'unit_items_v1',unitPrice:90,unitCost:60};
  assert.equal(validateOffer(offer).price,540);
  for(const wrong of [{...offer,price:90},{...offer,cost:60},{...offer,unitPrice:91},{...offer,quantity:0}])assert.throws(()=>validateOffer(wrong));
  assert.throws(()=>calculateItemOrder({unitPrice:1_000_000,unitCost:0,quantity:6}));
});

test('activation economics uses centavos and distinguishes one sale from batch recovery',()=>{
  assert.deepEqual(calculateEconomics({price:90,cost:60,quantity:6}),{price:90,cost:60,quantity:6,margin:30,marginPercent:33.3,batchCost:360,recoveryUnits:4});
  assert.deepEqual(calculateEconomics({price:0.3,cost:0.1,quantity:3}),{price:0.3,cost:0.1,quantity:3,margin:0.2,marginPercent:66.7,batchCost:0.3,recoveryUnits:1});
  assert.equal(calculateEconomics({price:60,cost:90,quantity:6}).margin,-30);
  assert.equal(calculateEconomics({price:90,cost:0,quantity:6}).recoveryUnits,0);
});
test('activation economics refuses coercion, fractional quantities and excessive precision',()=>{
  const valid={title:'Oferta',price:90,cost:60,quantity:6};
  for(const value of [null,[],{}, {...valid,price:'90'},{...valid,price:NaN},{...valid,price:Infinity},{...valid,price:0},{...valid,price:-1},{...valid,price:1.001},{...valid,cost:-1},{...valid,cost:'60'},{...valid,quantity:1.5},{...valid,quantity:0},{...valid,quantity:10001},{...valid,price:1000001},{...valid,title:' '},{...valid,title:'a\nb'},{...valid,title:'a'.repeat(141)},{...valid,amount:5}])assert.throws(()=>validateOffer(value));
  assert.equal(validateOffer({...valid,title:'  Oferta  '}).title,'Oferta');
  assert.throws(()=>validateOffer({...valid,price:1e-10}));
  assert.throws(()=>validateOffer({...valid,cost:1e-10}));
});

test('a bank test may keep direct cost unknown without inventing margin or changing the order total',()=>{
 const offer={title:'Galletas',pricingMode:'unit_items_v1',unitPrice:90,unitCost:null,quantity:6,price:540,cost:null};
 const checked=validateBankOffer(offer);
 assert.equal(checked.price,540);assert.equal(checked.cost,null);assert.equal(checked.margin,null);assert.equal(checked.unitCost,null);
 assert.throws(()=>validateBankOffer({...offer,price:90}));
 assert.throws(()=>validateBankOffer({...offer,unitCost:60}));
});
