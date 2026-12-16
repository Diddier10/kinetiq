"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../js/responsible-use.js"), "utf8");
const sandbox = { window: {} };
vm.runInNewContext(source, sandbox);
const rules = sandbox.window.KinetiqResponsibleUse;

test("oculta correos electrónicos", () => {
  assert.equal(rules.hidePersonalData("Escríbeme a ana.perez@gmail.com"), "Escríbeme a [correo]");
});

test("oculta celulares colombianos", () => {
  assert.equal(rules.hidePersonalData("Mi celular es 3001234567"), "Mi celular es [celular]");
});

test("oculta documentos de 6 a 10 dígitos", () => {
  assert.equal(rules.hidePersonalData("Documento 1234567890"), "Documento [documento]");
});

test("conserva números cortos", () => {
  assert.equal(rules.hidePersonalData("Tengo 20 años y entreno 2 días"), "Tengo 20 años y entreno 2 días");
});

test("anonimiza correo, celular y documento en el mismo texto", () => {
  assert.equal(
    rules.hidePersonalData("ana@gmail.com, 3001234567, CC 12345678"),
    "[correo], [celular], CC [documento]"
  );
});

test("detecta términos de alto impacto sin distinguir mayúsculas ni tildes", () => {
  assert.equal(rules.isHighImpact("Tengo DOLOR muscular"), true);
  assert.equal(rules.isHighImpact("Necesito un medicamento"), true);
  assert.equal(rules.isHighImpact("Tengo una lesión"), true);
});

test("no detecta coincidencias parciales", () => {
  assert.equal(rules.isHighImpact("El doloroso entrenamiento terminó"), false);
});

test("conserva los términos indicados por la actividad", () => {
  assert.equal(rules.isHighImpact("Mis notas bajaron"), true);
  assert.equal(rules.isHighImpact("Necesito sacar dinero"), true);
});

test("nombra y cuenta las fuentes", () => {
  assert.equal(
    rules.buildSourcesNotice(["Fuente A", "Fuente B"]),
    "Esta respuesta utiliza 2 fuente(s): Fuente A, Fuente B. Verifica los recursos originales."
  );
});

test("advierte cuando no hay fuentes", () => {
  assert.match(rules.buildSourcesNotice([]), /No se encontraron fuentes verificables/);
  assert.match(rules.buildSourcesNotice([" ", null]), /No se encontraron fuentes verificables/);
});
