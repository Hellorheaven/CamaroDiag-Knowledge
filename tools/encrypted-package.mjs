// Offline reference tooling. Never uploads, persists, or logs key material.
import { randomBytes, createCipheriv, createDecipheriv, createHash, sign, verify,
    createPrivateKey, createPublicKey } from 'node:crypto';
import { zstdCompressSync, zstdDecompressSync } from 'node:zlib';
import { strict as assert } from 'node:assert';

const SCHEMA='camarodiag-knowledge-encrypted-manifest-v1';
const CORPUS='camarodiag-knowledge-seed-v1';
const MAX_PLAIN=32*1024*1024;
const MAX_ENCRYPTED=16*1024*1024;
const fields=['schema','sequence','release_tag','published_at','signing_key_id',
    'content_key_id','corpus_schema','corpus_revision','compression','cipher',
    'nonce','plaintext_size_bytes','compressed_size_bytes'];
const aad=m=>Buffer.from(JSON.stringify(fields.map(f=>m[f])),'utf8');
const sha=b=>createHash('sha256').update(b).digest('hex');
const keyId=x=>typeof x==='string' && /^[A-Za-z0-9._-]{1,80}$/.test(x);
function b64(text,length) {
    assert.equal(typeof text,'string');
    assert.equal(text.length,4*Math.ceil(length/3));
    const b=Buffer.from(text,'base64');
    assert.equal(b.length,length);
    assert.equal(b.toString('base64'),text);
    return b;
}
function validateHeader(m) {
    assert.equal(m.schema,SCHEMA);
    assert.ok(Number.isSafeInteger(m.sequence)&&m.sequence>0);
    assert.ok(typeof m.release_tag==='string'&&/^v[0-9]+\.[0-9]+\.[0-9]+$/.test(m.release_tag));
    assert.ok(typeof m.published_at==='string'&&Number.isFinite(Date.parse(m.published_at)));
    assert.ok(keyId(m.signing_key_id)&&keyId(m.content_key_id));
    assert.equal(m.corpus_schema,CORPUS);
    assert.ok(Number.isSafeInteger(m.corpus_revision)&&m.corpus_revision>0);
    assert.equal(m.compression,'zstd');
    assert.equal(m.cipher,'aes-256-gcm');
    b64(m.nonce,12);
    assert.ok(Number.isSafeInteger(m.plaintext_size_bytes)&&m.plaintext_size_bytes>0&&m.plaintext_size_bytes<=MAX_PLAIN);
    assert.ok(Number.isSafeInteger(m.compressed_size_bytes)&&m.compressed_size_bytes>0&&m.compressed_size_bytes+16<=MAX_ENCRYPTED);
}
function corpusHeader(bytes) {
    assert.ok(Buffer.isBuffer(bytes)&&bytes.length>0&&bytes.length<=MAX_PLAIN);
    const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
    assert.equal(data.schema,CORPUS);
    assert.ok(Number.isSafeInteger(data.revision)&&data.revision>0);
    assert.ok(Array.isArray(data.entries)&&Array.isArray(data.sources));
    return data.revision;
}
// The caller must separately complete source, rights, privacy and schema review.
// A new random key is returned ONLY in memory; no production key is generated here
// unless an authorized caller invokes this function with a real private signing key.
export function encryptCorpus(plaintext,{sequence,releaseTag,signingKeyId,signingPrivateKeyPem}) {
    const revision=corpusHeader(plaintext);
    const signingKey=createPrivateKey(signingPrivateKeyPem);
    assert.equal(signingKey.asymmetricKeyType,'ed25519');
    const compressed=zstdCompressSync(plaintext);
    const nonce=randomBytes(12);
    const contentKey=randomBytes(32);
    try {
        const manifest={schema:SCHEMA,sequence,release_tag:releaseTag,
            published_at:new Date().toISOString(),signing_key_id:signingKeyId,
            content_key_id:randomBytes(16).toString('hex'),corpus_schema:CORPUS,
            corpus_revision:revision,compression:'zstd',cipher:'aes-256-gcm',
            nonce:nonce.toString('base64'),plaintext_size_bytes:plaintext.length,
            compressed_size_bytes:compressed.length};
        validateHeader(manifest);
        const cipher=createCipheriv('aes-256-gcm',contentKey,nonce,{authTagLength:16});
        cipher.setAAD(aad(manifest));
        const artifact=Buffer.concat([cipher.update(compressed),cipher.final(),cipher.getAuthTag()]);
        manifest.artifact={name:'knowledge.enc',size_bytes:artifact.length,sha256:sha(artifact)};
        const manifestBytes=Buffer.from(JSON.stringify(manifest,null,2)+'\n','utf8');
        const signature=sign(null,manifestBytes,signingKey).toString('base64');
        return {manifestBytes,signature,artifact,contentKey,contentKeyId:manifest.content_key_id};
    } catch (error) {
        contentKey.fill(0);
        throw error;
    } finally { compressed.fill(0); }
}
// The caller must bind the delivered content key to this signed key ID and
// persist the maximum accepted sequence separately from the downloaded cache.
export function decryptCorpus({manifestBytes,signature,artifact,contentKey,contentKeyId},
    {trustedPublicKeyPem,trustedSigningKeyId,minimumSequence=0}) {
    assert.ok(Number.isSafeInteger(minimumSequence)&&minimumSequence>=0);
    assert.ok(Buffer.isBuffer(manifestBytes)&&manifestBytes.length>0&&manifestBytes.length<=65536);
    assert.ok(Buffer.isBuffer(artifact)&&artifact.length>16&&artifact.length<=MAX_ENCRYPTED);
    assert.ok(Buffer.isBuffer(contentKey)&&contentKey.length===32);
    const signingKey=createPublicKey(trustedPublicKeyPem);
    assert.equal(signingKey.asymmetricKeyType,'ed25519');
    assert.ok(verify(null,manifestBytes,signingKey,b64(signature,64)),'Invalid signature');
    const manifest=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(manifestBytes));
    validateHeader(manifest);
    assert.equal(manifest.signing_key_id,trustedSigningKeyId);
    assert.equal(manifest.content_key_id,contentKeyId);
    assert.ok(manifest.sequence>minimumSequence,'Rollback or unchanged release');
    assert.equal(manifest.artifact.name,'knowledge.enc');
    assert.equal(manifest.artifact.size_bytes,artifact.length);
    assert.equal(artifact.length,manifest.compressed_size_bytes+16);
    assert.equal(manifest.artifact.sha256,sha(artifact));
    const decipher=createDecipheriv('aes-256-gcm',contentKey,b64(manifest.nonce,12),{authTagLength:16});
    decipher.setAAD(aad(manifest));
    decipher.setAuthTag(artifact.subarray(-16));
    // Do not decompress or expose update() output until the tag authenticates.
    const prefix=decipher.update(artifact.subarray(0,-16));
    let compressed;
    try {
        compressed=Buffer.concat([prefix,decipher.final()]);
        const plaintext=zstdDecompressSync(compressed,{maxOutputLength:manifest.plaintext_size_bytes});
        try {
            assert.equal(plaintext.length,manifest.plaintext_size_bytes);
            assert.equal(corpusHeader(plaintext),manifest.corpus_revision);
            return {manifest,plaintext};
        } catch(error) { plaintext.fill(0); throw error; }
    } finally { prefix.fill(0); compressed?.fill(0); }
}
