import test from 'node:test';
import { strict as assert } from 'node:assert';
import {findCharmReferences} from './charm-reference.mjs';
const vehicle={make:'Chevrolet',model:'Camaro',year:2012,engine:'LFX'};
test('exact scope and public source URLs only',()=>{
    const refs=findCharmReferences(vehicle);
    assert.equal(refs.length,15);
    assert.equal(new Set(refs.map(r=>r.id)).size,refs.length);
    assert.ok(refs.every(r=>new URL(r.url).hostname==='charm.li'&&
        !r.content_imported&&!r.vehicle_verified&&!r.execution_authorized));
    assert.deepEqual(findCharmReferences({...vehicle,year:2013}),[]);
    assert.deepEqual(findCharmReferences({...vehicle,engine:'LS3'}),[]);
    assert.deepEqual(findCharmReferences({...vehicle,engine:''}),[]);
});
test('DTC lookup uses observed references, not invented URLs',()=>{
    const refs=findCharmReferences({...vehicle,dtc:' p0017 '});
    assert.equal(refs.length,1);
    assert.equal(refs[0].dtc,'P0017');
    assert.deepEqual(findCharmReferences({...vehicle,dtc:'P9999'}),[]);
    assert.deepEqual(findCharmReferences({...vehicle,dtc:'P0300'}),[]);
    assert.deepEqual(findCharmReferences({...vehicle,dtc:'../../'}),[]);
    assert.equal(findCharmReferences({...vehicle,topic:'odometer'}).length,1);
});
