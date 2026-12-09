const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const path = require("node:path");
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const core = html.match(/<script id="haar-core">([\s\S]*?)<\/script>/)[1];
const Haar = vm.runInNewContext(core + "\nHaar");
const plain = (value) => JSON.parse(JSON.stringify(value));
const close = (a, b, tolerance = 1e-10) => assert.ok(Math.abs(a - b) <= tolerance, `${a} != ${b}`);
const equal = (a, b) => assert.deepEqual(plain(a), b);
const example = [9, 7, 3, 5],
  t = Haar.decompose(example);
equal(t.coefficients, [6, 2, 1, -1]);
equal(Haar.reconstruct(t).values, example);
equal(Haar.reconstruct(t, 1).values, example);
equal(Haar.reconstruct(t, 1.5).values, [8, 8, 4, 4]);
close(Haar.errors(example, Haar.reconstruct(t, 1.5).values).rmse, 1);
equal(Haar.reconstruct(t, 2).values, [8, 8, 4, 4]);
equal(Haar.reconstruct(t, 2.1).values, [6, 6, 6, 6]);
close(Haar.errors(example, Haar.reconstruct(t, 2.1).values).rmse, Math.sqrt(5));
equal(example, [9, 7, 3, 5]);
for (const kind of ["smooth", "irregular"]) {
  for (const n of [2, 4, 8, 32, 128, 1024, 4096]) {
    const x = Haar.generate(kind, n),
      transform = Haar.decompose(x),
      y = Haar.reconstruct(transform).values;
    assert.equal(transform.coefficients.length, n);
    assert.equal(transform.levels.length, Math.log2(n));
    x.forEach((value, i) => close(value, y[i]));
    for (const level of transform.levels) {
      const prev = Haar.reconstructStep(level.averages, level.details);
      const again = Haar.decomposeStep(prev);
      level.details.forEach((d, i) => close(d, again.details[i]));
    }
    const max = Math.max(...transform.coefficients.slice(1).map(Math.abs));
    let previous = -1;
    for (const ratio of [0, 0.01, 0.1, 0.3, 0.5, 0.9, 1, 1.1]) {
      const reconstructed = Haar.reconstruct(transform, max * ratio).values;
      const error = Haar.errors(x, reconstructed).rmse;
      assert.ok(error + 1e-10 >= previous);
      previous = error;
      close(reconstructed.reduce((a, b) => a + b, 0) / n, transform.mean);
    }
    Haar.reconstruct(transform, max + 1).values.forEach((v) => close(v, transform.mean));
  }
}
const constant = Array(16).fill(3),
  ct = Haar.decompose(constant);
equal(ct.coefficients, [3, ...Array(15).fill(0)]);
equal(Haar.reconstruct(ct, 10).values, constant);
Haar.errorCurve(constant, ct).points.forEach((p) => close(p[1], 0));
equal(Haar.generate("irregular", 16), plain(Haar.generate("irregular", 16)));
equal(Haar.parse("9,7;3\n5"), example);
equal(Haar.parse("[9,7,3,5]"), example);
for (const invalid of ["", "[1,2,3]", '[1,"2"]', "[1,null]", "[1,[2]]", "1 NaN", "1 Infinity"])
  assert.throws(() => Haar.parse(invalid));
for (const threshold of [-1, NaN, Infinity]) assert.throws(() => Haar.reconstruct(t, threshold));
const curve = Haar.errorCurve(example, t);
equal(curve.points, [
  [0, 0],
  [1, 0],
  [1, 1],
  [2, 1],
  [2, Math.sqrt(5)],
  [2.1, Math.sqrt(5)],
]);
for (const name of ["donnees-lisses.txt", "donnees-irregulieres.txt"]) {
  const values = Haar.parse(fs.readFileSync(path.join(__dirname, name), "utf8"));
  assert.equal(values.length, 16);
  equal(Haar.reconstruct(Haar.decompose(values)).values, plain(values));
}
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)];
scripts.forEach((script) => new vm.Script(script[1]));
console.log(
  "Tous les tests passent : Haar, seuils, erreurs, 14 signaux/tailles, imports et syntaxe.",
);

// Extension 2D: same mean/detail convention as the signal transform.
const imageCore = html.match(/<script id="haar-image-core">([\s\S]*?)<\/script>/)[1];
const HaarImage = vm.runInNewContext(imageCore + '\nHaarImage');
const c2 = HaarImage.decompose([9,7,3,5],2);
equal(Array.from(c2),[6,0,2,1]);
equal(Array.from(HaarImage.reconstruct(c2,2,0).values),[9,7,3,5]);
equal(Array.from(HaarImage.reconstruct(c2,2,1).values),[9,7,3,5]);
equal(Array.from(HaarImage.reconstruct(c2,2,1.5).values),[8,8,4,4]);
equal(Array.from(HaarImage.reconstruct(c2,2,128).values),[6,6,6,6]);
for(const n of [2,4,8,16,128,256]) {
  const pixels=Array.from({length:n*n},(_,i)=>(i*31+Math.floor(i/n)*7)%256);
  const c=HaarImage.decompose(pixels,n), copy=Array.from(c);
  const mean=pixels.reduce((a,b)=>a+b,0)/pixels.length;
  close(c[0],mean);
  const exact=HaarImage.reconstruct(c,n,0);
  pixels.forEach((v,i)=>close(v,exact.values[i]));
  let previous=-1,previousCount=Infinity;
  for(const t of [0,1,4,8,16,32,64,128]) {
    const r=HaarImage.reconstruct(c,n,t), err=Haar.errors(pixels,r.values).rmse;
    assert.ok(err+1e-10>=previous); assert.ok(r.nonzero<=previousCount);
    close(r.values.reduce((a,b)=>a+b,0)/r.values.length,mean);
    previous=err; previousCount=r.nonzero;
  }
  HaarImage.reconstruct(c,n,128).values.forEach(v=>close(v,mean));
  equal(Array.from(c),copy);
}
assert.throws(()=>HaarImage.decompose([1,2,3],2));
assert.throws(()=>HaarImage.reconstruct(c2,2,-1));
console.log('Tous les tests 2D passent : exemple, 6 tailles, seuil strict, moyenne, monotonie, non-mutation.');
