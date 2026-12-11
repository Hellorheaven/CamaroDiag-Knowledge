// Synthetic data only. Ephemeral keys never leave process memory.
import test from 'node:test';
import { strict as assert } from 'node:assert';
import { generateKeyPairSync, randomBytes, createHash, sign } from 'node:crypto';
import { encryptCorpus, decryptCorpus } from './encrypted-package.mjs';

const pair=generateKeyPairSync('ed25519');
const privatePem=pair.privateKey.export({format:'pem',type:'pkcs8'});
const publicPem=pair.publicKey.export({format:'pem',type:'spki'});
const fixture=Buffer.from(JSON.stringify({schema:'camarodiag-knowledge-seed-v1',revision:1,
    sources:[],entries:[{id:'synthetic-fixture',text:'not a real technical fact'}]}));
const options={sequence:3,releaseTag:'v0.0.3',signingKeyId:'test-only',signingPrivateKeyPem:privatePem};
const trusted={trustedPublicKeyPem:publicPem,trustedSigningKeyId:'test-only',minimumSequence:2};
test('encrypted round trip and distinct release keys/nonces',()=>{
    const a=encryptCorpus(fixture,options);
    const b=encryptCorpus(fixture,options);
    try {
        assert.notDeepEqual(a.contentKey,b.contentKey);
        assert.notEqual(a.contentKeyId,b.contentKeyId);
        assert.notDeepEqual(a.artifact,b.artifact);
        assert.equal(a.artifact.includes(fixture),false);
        const result=decryptCorpus(a,trusted);
        assert.deepEqual(result.plaintext,fixture);
        result.plaintext.fill(0);
    } finally { a.contentKey.fill(0); b.contentKey.fill(0); }
});
test('reject incorrect key, key ID, rollback, altered manifest and payload',()=>{
    const a=encryptCorpus(fixture,options);
    const wrong=randomBytes(32);
    try {
        assert.throws(()=>decryptCorpus({...a,contentKey:wrong},trusted));
        assert.throws(()=>decryptCorpus({...a,contentKeyId:'not-the-key-id'},trusted));
        assert.throws(()=>decryptCorpus(a,{...trusted,minimumSequence:3}));
        assert.throws(()=>decryptCorpus(a,{...trusted,trustedSigningKeyId:'wrong'}));
        const corrupted=Buffer.from(a.artifact); corrupted[0]^=1;
        assert.throws(()=>decryptCorpus({...a,artifact:corrupted},trusted));
        const modified=Buffer.concat([a.manifestBytes,Buffer.from(' ')]);
        assert.throws(()=>decryptCorpus({...a,manifestBytes:modified},trusted));
        // Even a freshly signed manifest/hash cannot bypass AEAD authentication.
        const m=JSON.parse(a.manifestBytes);
        m.artifact.sha256=createHash('sha256').update(corrupted).digest('hex');
        const manifestBytes=Buffer.from(JSON.stringify(m));
        const signature=sign(null,manifestBytes,pair.privateKey).toString('base64');
        assert.throws(()=>decryptCorpus({...a,artifact:corrupted,manifestBytes,signature},trusted));
    } finally { wrong.fill(0);a.contentKey.fill(0); }
});
